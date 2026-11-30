export const DEFAULT_CONTROLLER_BINDINGS = Object.freeze({
  confirm: 0, back: 1, notes: 2, catalogue: 3, previous: 4,
  next: 5, journal: 8, settings: 9, sprint: 10
});

const browserGamepads = () => {
  if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return [];
  return navigator.getGamepads();
};

export function shapeStick(x, y, deadzone = .18) {
  const zone = Math.max(0, Math.min(.9, Number(deadzone) || 0));
  const magnitude = Math.min(1, Math.hypot(Number(x) || 0, Number(y) || 0));
  if (magnitude <= zone || magnitude === 0) return {x: 0, y: 0};
  const strength = (magnitude - zone) / (1 - zone);
  return {x: (x / magnitude) * strength, y: (y / magnitude) * strength};
}

export function controllerButtonName(index, standard = true) {
  if (!Number.isInteger(index) || index < 0) return "Unassigned";
  if (!standard) return "Button " + (index + 1);
  const names = [
    "A / Cross", "B / Circle", "X / Square", "Y / Triangle",
    "LB / L1", "RB / R1", "LT / L2", "RT / R2",
    "View / Share", "Menu / Options", "L3", "R3",
    "D-pad Up", "D-pad Down", "D-pad Left", "D-pad Right", "Home"
  ];
  return names[index] || ("Button " + (index + 1));
}

function isDown(button) {
  return !!button && (button.pressed === true || Number(button.value) >= .55);
}

const zeroInput = () => ({moveX:0,moveY:0,lookX:0,lookY:0,sprinting:false});

export function createControllerInput({
  preferences = {},
  getGamepads = browserGamepads,
  onStatus = () => {},
  onAction = () => {},
  onRemap = () => {}
} = {}) {
  const customGetter = getGamepads !== browserGamepads;
  const supported = customGetter || (
    typeof navigator !== "undefined" && typeof navigator.getGamepads === "function"
  );
  let activeIndex = null, lastSignature = "", previousDown = new Set();
  let navDirection = "", navElapsed = 0;
  let currentStatus = {available:supported,enabled:true,connected:false,id:"",mapping:"",standard:false};

  function report(pad, enabled = true) {
    const status = pad ? {
      available:supported, enabled, connected:true, id:pad.id || "Game controller",
      index:Number.isInteger(pad.index)?pad.index:0, mapping:pad.mapping || "",
      standard:pad.mapping === "standard"
    } : {
      available:supported, enabled, connected:false, id:"", index:null, mapping:"", standard:false
    };
    const signature = JSON.stringify(status);
    if (signature !== lastSignature) {
      lastSignature = signature;
      currentStatus = status;
      onStatus(status);
    }
  }

  function poll(dt = 0, uiActive = false) {
    if (preferences.controllerEnabled === false) {
      activeIndex = null; previousDown.clear(); navDirection = ""; navElapsed = 0;
      report(null, false);
      return zeroInput();
    }

    let pads = [];
    try { pads = Array.from(getGamepads() || []).filter(pad => pad && pad.connected !== false); }
    catch { pads = []; }
    const pad = pads.find(candidate => candidate.index === activeIndex) || pads[0] || null;
    if (!pad) {
      activeIndex = null; previousDown.clear(); navDirection = ""; navElapsed = 0;
      report(null, true);
      return zeroInput();
    }

    const nextIndex = Number.isInteger(pad.index) ? pad.index : 0;
    if (activeIndex !== nextIndex) previousDown.clear();
    activeIndex = nextIndex;
    report(pad, true);

    const buttons = pad.buttons || [], down = new Set();
    for (let i=0;i<buttons.length;i++) if (isDown(buttons[i])) down.add(i);
    const justPressed = [...down].filter(index => !previousDown.has(index));
    previousDown = down;

    if (preferences.remapAction) {
      const selected = justPressed.find(index => index !== 16);
      if (selected !== undefined) onRemap(selected);
      navDirection = ""; navElapsed = 0;
      return zeroInput();
    }

    const bindings = {...DEFAULT_CONTROLLER_BINDINGS, ...(preferences.controllerBindings || {})};
    for (const [action,index] of Object.entries(bindings)) {
      if (Number.isInteger(index) && justPressed.includes(index)) onAction(action);
    }

    const axes = pad.axes || [];
    const physicalLeft = shapeStick(axes[0] || 0, axes[1] || 0, preferences.controllerDeadzone ?? .18);
    const physicalRight = shapeStick(axes[2] || 0, axes[3] || 0, preferences.controllerDeadzone ?? .18);

    if (uiActive) {
      let direction = "";
      if (down.has(12)) direction = "up";
      else if (down.has(13)) direction = "down";
      else if (down.has(14)) direction = "left";
      else if (down.has(15)) direction = "right";
      else if (Math.abs(physicalLeft.x) > .62 || Math.abs(physicalLeft.y) > .62) {
        direction = Math.abs(physicalLeft.x) > Math.abs(physicalLeft.y)
          ? (physicalLeft.x < 0 ? "left" : "right")
          : (physicalLeft.y < 0 ? "up" : "down");
      }
      if (direction !== navDirection) {
        navDirection = direction; navElapsed = 0;
        if (direction) onAction("navigate",direction);
      } else if (direction) {
        navElapsed += Math.max(0,dt);
        if (navElapsed >= .36) { navElapsed = .12; onAction("navigate",direction); }
      }
      return zeroInput();
    }

    navDirection = ""; navElapsed = 0;
    const move = preferences.controllerSwapSticks ? physicalRight : physicalLeft;
    const look = preferences.controllerSwapSticks ? physicalLeft : physicalRight;
    const sprintIndex = bindings.sprint;
    return {
      moveX:move.x, moveY:move.y, lookX:look.x, lookY:look.y,
      sprinting:Number.isInteger(sprintIndex) && down.has(sprintIndex)
    };
  }

  return {
    poll,
    status:() => ({...currentStatus}),
    refresh(dt=0,uiActive=false) { return poll(dt,uiActive); }
  };
}
