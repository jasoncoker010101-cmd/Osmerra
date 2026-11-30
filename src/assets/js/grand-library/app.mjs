import {createVisitor,people} from "./visitor.mjs";
import {buildLeaves,renderLeaf} from "./edition-reader.mjs";
import {DEFAULT_CONTROLLER_BINDINGS,controllerButtonName} from "./controller.mjs";
import {createAmbience} from "./grounds-audio.mjs";
import {clockPresets,weatherProfiles,weatherLabels} from "./world-clock.mjs";
const $ = id => document.getElementById(id);
const touchQuery=matchMedia("(pointer: coarse)"), wide=matchMedia("(min-width: 760px)");
const defaultSettings={sound:true,look:1,speed:1,quality:touchQuery.matches?"low":"medium",
  master:.75,environment:.75,footsteps:.74,effects:.78,crowd:.63,music:0,invertY:false,bob:.62,
  reduce:matchMedia("(prefers-reduced-motion: reduce)").matches,tutorial:false,dayRate:"normal",weather:"auto",
  controllerEnabled:true,controllerDeadzone:.18,controllerLook:1,controllerInvertY:false,controllerSwapSticks:false,
  controllerBindings:{...DEFAULT_CONTROLLER_BINDINGS}};
let saved={};
try { saved=JSON.parse(localStorage.getItem("osmerra-grand-library-v1")||"{}")||{}; } catch { /* previews may disable storage */ }
const prefs={...defaultSettings,...saved};
for(const k of ["sound","reduce","tutorial","invertY","controllerEnabled","controllerInvertY","controllerSwapSticks"])prefs[k]=!!prefs[k];
for(const k of ["look","speed","controllerLook"])if(!Number.isFinite(prefs[k])||prefs[k]<.4||prefs[k]>2)prefs[k]=1;
for(const k of ["master","environment","footsteps","effects","crowd","music","bob"])if(!Number.isFinite(prefs[k])||prefs[k]<0||prefs[k]>1)prefs[k]=defaultSettings[k];
if(!Number.isFinite(prefs.controllerDeadzone)||prefs.controllerDeadzone<.08||prefs.controllerDeadzone>.35)prefs.controllerDeadzone=.18;
prefs.controllerBindings={...DEFAULT_CONTROLLER_BINDINGS,...(saved.controllerBindings&&typeof saved.controllerBindings==="object"?saved.controllerBindings:{})};
for(const [action,index] of Object.entries(DEFAULT_CONTROLLER_BINDINGS))if(!Number.isInteger(prefs.controllerBindings[action])||prefs.controllerBindings[action]<0||prefs.controllerBindings[action]>31)prefs.controllerBindings[action]=index;
prefs.remapAction=null;
if(!["low","medium","high"].includes(prefs.quality))prefs.quality=defaultSettings.quality;
if(!["hold","gentle","normal","fast"].includes(prefs.dayRate))prefs.dayRate="normal";
if(!Object.hasOwn(weatherProfiles,prefs.weather))prefs.weather="auto";
const save=()=>{try{localStorage.setItem("osmerra-grand-library-v1",JSON.stringify(prefs));}catch{/* defaults still work */}};
let data,world,entered=false,isTouch=touchQuery.matches,aim=null,guide=null,reading=null,audio=null,ambience=null,modalOrigin=null,seated=false,controllerInfo=null;
const fallbackRows=$("results").cloneNode(true), enter=$("enter"), browse=$("browse"), hud=$("hud");
const state=()=>JSON.stringify({...world?.state(),entered,dialog:document.querySelector("dialog[open]")?.id??null,
  reader:reading?{id:reading.book.id,page:reading.index,physical:reading.physical}:null,guide,quality:prefs.quality,touch:isTouch});
window.render_game_to_text=state;
window.advanceTime=ms=>world?.advance(ms);
const samplesByType=new Map();
const steps={
  grass:[.19,1120,.47,.54,0],dirt:[.15,510,.56,.31,103],stone:[.10,1040,.42,.61,147],
  cobbles:[.124,1430,.48,.59,179],wood:[.15,840,.51,.46,220],interior:[.112,645,.39,.49,132]
};
function sound(type,surface="interior"){
  if(!prefs.sound)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  // Create/resume only after an interaction; saved mute preferences remain intact.
  try{
    audio ||= new Audio();
    ambience ||= createAmbience(audio);
    if(audio.state==="suspended")void audio.resume().catch(()=>{});
    const step=type==="step",spec=steps[surface]||steps.interior,key=step?`step:${surface}`:type;
    if(!samplesByType.has(key)){
      const variants=[];
      for(let j=0;j<(step?3:1);j++){
        const duration=step?spec[0]:({door:.61,gate:.68,paper:.23,pick:.31}[type]||.18);
        const n=Math.round(audio.sampleRate*duration),buffer=audio.createBuffer(1,n,audio.sampleRate),samples=buffer.getChannelData(0);
        let smooth=0;
        for(let i=0;i<n;i++){
          const t=i/n,sec=i/audio.sampleRate,noise=Math.random()*2-1;
          smooth=smooth*.79+noise*.21;
          const tone=type==="door"?Math.sin(sec*(105+t*121)*Math.PI*2)*Math.sin(t*Math.PI)*.18:type==="gate"?
            Math.sin(sec*(177+t*47)*Math.PI*2)*Math.sin(t*Math.PI)*.25+Math.sin(sec*519*Math.PI*2)*Math.exp(-192*(t-.72)**2)*.20:0;
          const heel=step?Math.sin(sec*spec[4]*Math.PI*2)*Math.exp(-13*t)*spec[3]*.49:0;
          const brush=step?smooth*(.72+.28*Math.sin(t*(j+4)*12))+noise*(surface==="grass"?.29:.09):type==="paper"?noise:smooth;
          samples[i]=(tone+heel+brush)*(1-t)**1.75*Math.min(1,t*22);
        }
        variants.push(buffer);
      }
      samplesByType.set(key,variants);
    }
    ambience.mix({},entered?"walk":"entry",prefs,true);
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    filter.type=type==="paper"?"bandpass":"lowpass";filter.frequency.value=step?spec[1]:({paper:1840,door:680,gate:1500}[type]??440);
    gain.gain.value=step?spec[2]:.41;
    const variants=samplesByType.get(key);
    source.buffer=variants[Math.floor(Math.random()*variants.length)];
    source.playbackRate.value=step?.93+Math.random()*.14:1;
    source.connect(filter).connect(gain).connect(step?ambience.footsteps:ambience.effects);source.start();
  }catch{/* Silent exploration still works. */}
}
function el(tag,cls,text){
  const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;
}
function button(label,cb,cls){
  const b=el("button",cls,label);b.type="button";b.addEventListener("click",cb);return b;
}
function externalRecord(label,href){
  const a=el("a",null,label);a.href=href;a.target="_blank";a.rel="noopener";return a;
}
const visitor=createVisitor({$,el,button,external:externalRecord,open:show,close:closeDialog,library:()=>data,visitConditions:()=>world?.conditions(),canGuide:()=>entered,controllerActive:()=>!!controllerInfo?.connected,
  guide:guideTo,catalogue:openCatalogue,readBook:id=>{const book=data?.books.find(b=>b.id===id);if(book)beginReading(book,false);},
  spin:()=>world?.examine("globe"),stand:standUp});
function updateControlHints(){
  const basic=isTouch?"Touch: left joystick moves; drag the right side to look; tap the action prompt.":"Keyboard: WASD moves; mouse or drag looks; E interacts; Esc opens settings or releases the mouse.";
  const pad=controllerInfo?.connected?"  ·  Controller: left stick moves, right stick looks, A/Cross interacts, B/Circle backs out, Y/Triangle opens the catalogue, View opens the journal, X/Square opens archival notes while reading, LB/RB turn pages, Menu opens settings, L3 moves faster.":"";
  $("controls-hint").textContent=basic+pad;
  $("tutorial-controls").textContent=basic+(controllerInfo?.connected?" Controller support is active; button assignments are listed in Settings.":" A compatible wired or Bluetooth controller can also be connected at any time.");
}
function updateControllerStatus(status){
  controllerInfo=status;
  document.body.classList.toggle("controller-connected",!!status.connected);
  const line=!status.available?"Controller input is not available in this browser.":!status.enabled?"Controller support is turned off.":status.connected
    ?"Connected: "+status.id+" · "+(status.standard?"standard console layout":"generic layout; button remapping is available")
    :"No controller detected. Connect a wired or Bluetooth controller, then press a button.";
  $("controller-status").textContent=line;
  $("controller-entry-status").textContent=status.connected?"Controller ready · Press A / Cross to enter.":!status.available?"Gamepad input is unavailable in this browser.":"";
  updateControlHints();
  updateControllerBindingLabels();
  if(aim)aimed(aim);
}
function updateControllerBindingLabels(){
  document.querySelectorAll("[data-binding-label]").forEach(node=>{
    const action=node.dataset.bindingLabel;
    node.textContent=controllerButtonName(prefs.controllerBindings[action],controllerInfo?.standard!==false);
  });
}
function assignControllerButton(index){
  const action=prefs.remapAction;if(!action)return;
  const previous=prefs.controllerBindings[action];
  for(const [other,value] of Object.entries(prefs.controllerBindings))if(other!==action&&value===index)prefs.controllerBindings[other]=previous;
  prefs.controllerBindings[action]=index;prefs.remapAction=null;save();updateControllerBindingLabels();
  $("controller-remap-status").textContent=action+" assigned to "+controllerButtonName(index,controllerInfo?.standard!==false)+". Duplicate assignments are swapped where necessary.";
}
function device(touch){
  isTouch=touch;document.body.classList.toggle("touch",touch);world?.setTouch(touch);updateControlHints();
}
device(isTouch);
touchQuery.addEventListener("change",e=>device(e.matches));
updateControllerBindingLabels();
for(const remapButton of document.querySelectorAll("[data-remap]"))remapButton.addEventListener("click",()=>{
  prefs.remapAction=remapButton.dataset.remap;
  $("controller-remap-status").textContent="Press the controller button you want to assign to "+remapButton.dataset.remap+".";
});
$("reset-controller-bindings").addEventListener("click",()=>{
  prefs.controllerBindings={...DEFAULT_CONTROLLER_BINDINGS};prefs.remapAction=null;save();updateControllerBindingLabels();
  $("controller-remap-status").textContent="Default controller assignments restored.";
});
$("controller-rescan").addEventListener("click",()=>{
  $("controller-status").textContent="Scanning for connected controllers…";world?.refreshController();
});

function show(id){
  const d=$(id);
  if(d.open)return;
  modalOrigin=document.activeElement;
  if(entered)world?.setMode("paused");d.showModal();
  if(controllerInfo?.connected){
    const preferred=id==="catalogue"?"#open-controller-keyboard":id==="settings"?"#controllerEnabled":id==="tutorial"?"[data-dismiss]":id==="parlour"?"#parlour-body .visitor-choice":null;
    const target=preferred?d.querySelector(preferred):null;
    target?.focus({preventScroll:true});target?.scrollIntoView?.({block:"nearest"});
  }
}
function returnToWalk(lock=false){
  if(!entered || !world) return;
  if(seated){world.setMode("seated");return;}
  world.setMode("walk");
  if(lock)world.pointerLock();
}
function closeDialog(d,{resume=true}={}){
  if(!d.open)return;
  d.close();
  if(resume){returnToWalk();if(modalOrigin instanceof HTMLElement && !modalOrigin.hidden && modalOrigin.offsetParent)modalOrigin.focus({preventScroll:true});}
}
for(const d of document.querySelectorAll("dialog:not(#reader)")){
  d.querySelector("[data-dismiss]").addEventListener("click",()=>{
    if(d.id==="tutorial"){prefs.tutorial=true;save();closeDialog(d,{resume:false});returnToWalk(true);}
    else closeDialog(d);
  });
  d.addEventListener("cancel",e=>{
    e.preventDefault();if(d.id==="tutorial"){prefs.tutorial=true;save();}closeDialog(d);
  });
}
enter.addEventListener("click",()=>{
  if(!world)return;
  if(prefs.sound)sound("pick");
  entered=true;$("entrance").hidden=true;hud.hidden=false;hud.inert=false;
  if(!prefs.tutorial)show("tutorial");else returnToWalk(true);
});
browse.addEventListener("click",()=>{renderCatalogue();show("catalogue");});
$("catalogue-button").addEventListener("click",()=>openCatalogue());
$("journal-button").addEventListener("click",visitor.journal);
$("entry-journal").addEventListener("click",visitor.journal);
$("entry-librarian").addEventListener("click",()=>visitor.speak("librarian"));
$("entry-map").addEventListener("click",()=>visitor.map("map"));
$("entry-exhibits").addEventListener("click",visitor.fallback);
$("settings-button").addEventListener("click",()=>show("settings"));
$("reset-position").addEventListener("click",()=>{seated=false;$("stand-up").hidden=true;world?.reset();guide=null;updateGuide();closeDialog($("settings"));});
$("interact").addEventListener("click",()=>world?.act());
$("stand-up").addEventListener("click",standUp);
document.addEventListener("keydown",e=>{
  if($("parlour").open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-9]$/.test(e.key)&&!e.target.matches?.("input,select")){
    const choice=$("parlour-body").querySelector(`[data-option="${e.key}"]`);if(choice){e.preventDefault();choice.click();}
  }
});

for(const id of ["sound","master","environment","footsteps","effects","crowd","music","look","invertY","speed","bob","quality","reduce","dayRate","weather","controllerEnabled","controllerDeadzone","controllerLook","controllerInvertY","controllerSwapSticks"]){
  const input=$(id), check=input.type==="checkbox";
  if(check)input.checked=prefs[id];else input.value=prefs[id];
  input.addEventListener("input",()=>{
    prefs[id]=check?input.checked:input.type==="range"?+input.value:input.value;
    document.body.classList.toggle("reduced",prefs.reduce);save();
    if(id==="quality")world?.applyQuality();
    if(id==="controllerEnabled")world?.refreshController();
    if(id==="sound"&&prefs.sound)sound("pick");
  });
}
$("day-preset").addEventListener("change",e=>{
  const value=clockPresets[e.target.value];if(value!==undefined)world?.setHour(value);
});
document.body.classList.toggle("reduced",prefs.reduce);

function controllerFocusables(root){
  const selector="button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex=\"-1\"])";
  return [...root.querySelectorAll(selector)].filter(node=>node.getClientRects().length&&!node.closest("[hidden]")&&!node.closest("[inert]"));
}
function controllerNavigate(direction){
  const dialog=document.querySelector("dialog[open]");
  if(dialog?.id==="catalogue"&&!$("controller-keyboard").hidden){
    const items=controllerFocusables($("controller-keyboard"));if(!items.length)return;
    const forward=direction==="down"||direction==="right",at=items.indexOf(document.activeElement);
    const next=at<0?(forward?0:items.length-1):(at+(forward?1:-1)+items.length)%items.length;
    items[next].focus({preventScroll:true});items[next].scrollIntoView?.({block:"nearest"});return;
  }
  if(dialog?.id==="reader"){
    if(direction==="left"){turn(-1);return;}
    if(direction==="right"){turn(1);return;}
    const page=document.activeElement?.closest("#left-page,#right-page")||$("left-page");
    page.scrollBy({top:direction==="up"?-150:150,behavior:prefs.reduce?"auto":"smooth"});return;
  }
  const root=dialog||(!entered?$("entrance"):hud),active=document.activeElement;
  if(active instanceof HTMLSelectElement&&(direction==="left"||direction==="right")){
    const step=direction==="left"?-1:1;
    const next=Math.max(0,Math.min(active.options.length-1,active.selectedIndex+step));
    if(next!==active.selectedIndex){active.selectedIndex=next;for(const type of ["input","change"])active.dispatchEvent(new Event(type,{bubbles:true}));}
    return;
  }
  if(active instanceof HTMLInputElement&&active.type==="range"&&(direction==="left"||direction==="right")){
    const step=Number(active.step)||.05;active.value=String(Math.max(Number(active.min),Math.min(Number(active.max),Number(active.value)+(direction==="right"?step:-step))));
    active.dispatchEvent(new Event("input",{bubbles:true}));return;
  }
  const items=controllerFocusables(root);if(!items.length)return;
  const forward=direction==="down"||direction==="right",at=items.indexOf(active);
  const next=at<0?(forward?0:items.length-1):(at+(forward?1:-1)+items.length)%items.length;
  items[next].focus({preventScroll:true});items[next].scrollIntoView?.({block:"nearest"});
}
function controllerConfirm(root){
  if(root?.id==="reader"){
    const active=document.activeElement;
    if(active?.closest("#left-page,#right-page")&&active.matches("a[href],button:not(:disabled)"))active.click();
    else turn(1);
    return;
  }
  const active=document.activeElement;
  if(root?.id==="catalogue"&&active?.id==="query"){openControllerKeyboard();return;}
  if(root&&root.contains(active)&&active instanceof HTMLInputElement&&active.type==="checkbox"){
    active.checked=!active.checked;active.dispatchEvent(new Event("input",{bubbles:true}));return;
  }
  if(root&&root.contains(active)&&active instanceof HTMLInputElement)return;
  if(root&&root.contains(active)&&active.matches("button:not(:disabled),a[href]")){active.click();return;}
  if(root&&root.contains(active)&&active instanceof HTMLSelectElement){
    controllerNavigate(active.selectedIndex===active.options.length-1?"left":"right");return;
  }
  const first=controllerFocusables(root||document.body).find(node=>node.id!=="query")||controllerFocusables(root||document.body)[0];
  if(first){first.focus({preventScroll:true});if(first.matches("button:not(:disabled),a[href]"))first.click();}
}
function handleControllerAction(action,direction){
  if(action==="navigate"){controllerNavigate(direction);return;}
  const dialog=document.querySelector("dialog[open]");
  if(dialog?.id==="reader"){
    if(action==="back"){finishReading();return;}
    if(action==="previous"){turn(-1);return;}
    if(action==="next"){turn(1);return;}
    if(action==="catalogue"){go(2);return;}
    if(action==="notes"){$("archive-notes").click();return;}
    if(action==="confirm"){controllerConfirm(dialog);return;}
    return;
  }
  if(dialog){
    if(action==="back"&&dialog.id==="catalogue"&&!$("controller-keyboard").hidden){closeControllerKeyboard();return;}
    if(action==="back"){if(dialog.id==="tutorial"){prefs.tutorial=true;save();}closeDialog(dialog);return;}
    if(action==="confirm"){controllerConfirm(dialog);return;}
    if(action==="previous"){controllerNavigate("left");return;}
    if(action==="next"){controllerNavigate("right");return;}
    return;
  }
  if(!entered){
    if(action==="confirm"){
      const active=document.activeElement;
      if(active?.closest("#entrance")&&active.matches("button:not(:disabled),a[href]"))active.click();else enter.click();
    }else if(action==="catalogue")browse.click();
    else if(action==="journal"&&!$("entry-journal").hidden)visitor.journal();
    return;
  }
  if(action==="confirm")world?.act();
  else if(action==="catalogue")openCatalogue();
  else if(action==="journal")visitor.journal();
  else if(action==="settings")show("settings");
  else if(action==="back"&&seated)standUp();
}

function updateGuide(){
  const box=$("guidance");box.hidden=!guide;
  box.replaceChildren();
  world?.mark(typeof guide==="string"?guide:null,guide?.point);
  if(!guide)return;
  const b=data.books.find(item=>item.id===guide);
  const base=b?`${b.title} · ${b.location} · Case ${b.caseIndex+1}`:guide.label;
  const title=el("span",null,base);title.id="guide-title";box.append(title,el("span","guide-direction"),button("Clear",()=>{guide=null;updateGuide();}));
}
function guideTo(id,point,label){
  if(!entered){
    if(id){openCatalogue("");$("query").value=data?.books.find(b=>b.id===id)?.title??"";renderCatalogue();}
    else window.location.assign("../lore/open-questions/index.html");
    return;
  }
  guide=id||{point,label};updateGuide();
}
function standUp(){seated=false;$("stand-up").hidden=true;world?.stand();}
function openCatalogue(section){
  if(section!==undefined){$("category").value=section;$("query").value="";$("source-status").value="";}
  renderCatalogue();show("catalogue");
}
function renderCatalogue(){
  const q=$("query").value.trim().toLowerCase().split(/\s+/).filter(Boolean), category=$("category").value, status=$("source-status").value;
  if(!data){
    const matching=[...fallbackRows.children].filter(n=>q.every(term=>n.textContent.toLowerCase().includes(term))&&(!category||n.dataset.section===category)&&(!status||n.dataset.statuses.split(" ").includes(status)));
    $("results").replaceChildren(...matching.map(n=>n.cloneNode(true)));
    $("result-count").textContent=`${matching.length} ${matching.length===1?"volume":"volumes"}`;
    return;
  }
  const matches=data.books.filter(b=>{
    const haystack=[b.title,b.edition.subtitle,b.sectionTitle,b.location,b.description,...b.chapters.flatMap(c=>[c.title,c.text,c.status,...c.related.map(r=>r.title)])].join(" ").toLowerCase();
    return (!category||b.section===category)&&(!status||b.statuses.includes(status))&&q.every(term=>haystack.includes(term));
  });
  $("result-count").textContent=matches.length===0?"No volumes match. Try another term or section.":`${matches.length} ${matches.length===1?"volume":"volumes"}`;
  $("results").replaceChildren(...matches.map(b=>{
    const a=el("article","catalogue-row"), text=el("div"), actions=el("div","row-actions");
    a.style.setProperty("--cover",b.coverColor);
    text.append(el("p","eyebrow",`${b.location} / Case ${b.caseIndex+1}`),el("h3",null,b.title),
      el("p",null,b.description),el("p","statuses",b.statuses.join(" · ")));
    actions.append(button("Read now",()=>{closeDialog($("catalogue"),{resume:false});beginReading(b,false,true);},"primary"));
    if(world&&entered)actions.append(button("Mark shelf",()=>{guide=b.id;updateGuide();closeDialog($("catalogue"));}));
    a.append(text,actions);return a;
  }));
}
function typeCatalogueText(value){
  const input=$("query"),start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;
  input.value=input.value.slice(0,start)+value+input.value.slice(end);
  const cursor=start+value.length;input.setSelectionRange?.(cursor,cursor);
  input.dispatchEvent(new Event("input",{bubbles:true}));
}
function openControllerKeyboard(){
  const panel=$("controller-keyboard");if(!panel.hidden)return;
  panel.hidden=false;
  const first=panel.querySelector("button");first?.focus({preventScroll:true});
  first?.scrollIntoView?.({block:"nearest"});
}
function closeControllerKeyboard(){
  $("controller-keyboard").hidden=true;
  $("open-controller-keyboard").focus({preventScroll:true});
}
for(const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-".split("")){
  const b=button(key,()=>typeCatalogueText(key.toLowerCase()),"keyboard-key");
  b.setAttribute("aria-label","Type "+key);$("controller-keyboard-keys").append(b);
}
$("open-controller-keyboard").addEventListener("click",openControllerKeyboard);
$("keyboard-space").addEventListener("click",()=>typeCatalogueText(" "));
$("keyboard-backspace").addEventListener("click",()=>{
  const input=$("query"),start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;
  if(start===end&&start>0)input.value=input.value.slice(0,start-1)+input.value.slice(end);
  else input.value=input.value.slice(0,start)+input.value.slice(end);
  const cursor=start===end?Math.max(0,start-1):start;input.setSelectionRange?.(cursor,cursor);
  input.dispatchEvent(new Event("input",{bubbles:true}));
});
$("keyboard-clear").addEventListener("click",()=>{$("query").value="";$("query").dispatchEvent(new Event("input",{bubbles:true}));});
$("keyboard-done").addEventListener("click",closeControllerKeyboard);
$("query").addEventListener("input",renderCatalogue);
$("category").addEventListener("change",renderCatalogue);
$("source-status").addEventListener("change",renderCatalogue);

function sourcePath(href){
  if(href.startsWith("/Osmerra/lore/")){
    const [path,anchor]=href.slice(9).split("#");
    return `../${path.replace(/\/?$/,"/")}index.html${anchor?"#"+anchor:""}`;
  }
  return href;
}
function lockHallMenus(locked){
  // A second dialog must not replace the active book while it is in flight.
  $("catalogue-button").disabled=locked;
  $("settings-button").disabled=locked;
  $("journal-button").disabled=locked;
  $("crosshair").hidden=locked;
}
function showReader(){
  const b=reading.book;
  $("book-section").textContent=`${b.sectionTitle} / ${b.location}`;
  $("book-title").textContent=b.title;
  $("reader").style.setProperty("--cover",b.coverColor);
  renderSpread(false);
  show("reader");lockHallMenus(false);$("close-book").focus({preventScroll:true});
}
function beginReading(book,physical,fromCatalogue=false){
  visitor.store.find(book.id);
  reading={book,physical,fromCatalogue,...buildLeaves(book),index:0,noteOrigin:null};
  if(physical){lockHallMenus(true);world.pick(book.id,showReader);}else showReader();
  sound("pick");
}
function leaf(node,item,index){
  renderLeaf(node,item,index,reading,{data,el,button,go,externalRecord,sourcePath,visitor,checkPageOverflow,
    nextBook:book=>{reading.nextBook=book;finishReading();}});
}
function pagesPerView(){return wide.matches?2:1;}
function renderSpread(direction=0){
  if(!reading)return;
  const {all,index}=reading, step=pagesPerView();
  $("spread").classList.toggle("single",step===1);
  leaf($("left-page"),all[index],index);
  leaf($("right-page"),step===2?all[index+1]:null,index+1);
  $("prev").disabled=index===0;$("next").disabled=index+step>=all.length;
  $("pagination").textContent=`${index+1}${step===2&&index+1<all.length?"–"+(index+2):""} / ${all.length}`;
  requestAnimationFrame(checkPageOverflow);
  const turning=$("turning-leaf");
  for(const animation of turning.getAnimations())animation.cancel();
  turning.hidden=!direction||prefs.reduce;
  if(!turning.hidden){
    turning.classList.toggle("reverse",direction<0);
    const sign=direction>0?-1:1, single=step===1;
    const animation=turning.animate([
      {transform:"rotateY(0deg)",opacity:.83},
      {transform:`rotateY(${sign*(single?42:77)}deg)`,opacity:.68,offset:.46},
      {transform:`rotateY(${sign*(single?82:166)}deg)`,opacity:0}
    ],{duration:single?270:390,easing:"cubic-bezier(.32,.13,.23,1)",fill:"forwards"});
    animation.onfinish=()=>{turning.hidden=true;animation.cancel();};
  }
}
function checkPageOverflow(){
  if(!$("reader").open)return;
  const note=$("scroll-note");
  // Evaluate with the note hidden first so its own height cannot trigger it.
  note.hidden=true;
  note.hidden=!["left-page","right-page"].some(id=>{
    const page=$(id);return !page.hidden&&page.scrollHeight>page.clientHeight+2;
  });
}
function go(index){
  const active=document.activeElement;
  const fromPage=$("spread").contains(active);
  const previous=reading.index;
  reading.index=Math.max(0,Math.min(index,reading.all.length-1));
  renderSpread(Math.sign(reading.index-previous));
  if(fromPage||active?.disabled)$("left-page").focus({preventScroll:true});
  sound("paper");
}
function turn(n){if(!reading)return;const page=reading.index+pagesPerView()*n;if(n<0&&reading.index>0||n>0&&page<reading.all.length)go(page);}
function finishReading(){
  if(!reading)return;
  const {physical,fromCatalogue,nextBook}=reading;reading=null;
  if(physical)lockHallMenus(true);
  closeDialog($("reader"),{resume:false});
  const done=()=>{
    lockHallMenus(false);
    if(nextBook)beginReading(nextBook,false,fromCatalogue);
    else if(fromCatalogue){renderCatalogue();show("catalogue");$("query").focus();}
    else {returnToWalk();$("catalogue-button").focus({preventScroll:true});}
  };
  if(physical){sound("paper");world.returnBook(done);}else done();
}
$("close-book").addEventListener("click",finishReading);
$("reader").addEventListener("cancel",e=>{e.preventDefault();finishReading();});
document.addEventListener("keydown",e=>{
  if(!$("reader").open)return;
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||window.getSelection()?.isCollapsed===false||e.target.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(e.key==="ArrowLeft"?-1:1);}
  if(e.key==="Home"){e.preventDefault();go(0);}
});
$("prev").addEventListener("click",()=>turn(-1));
$("next").addEventListener("click",()=>turn(1));
$("contents").addEventListener("click",()=>go(2));
$("archive-notes").addEventListener("click",()=>{
  if(!reading)return;
  const last=reading.all.length-1;
  if(reading.noteOrigin!==null&&reading.index+(pagesPerView()-1)>=last){
    const at=reading.noteOrigin;reading.noteOrigin=null;go(at);return;
  }
  reading.noteOrigin=reading.index;go(last);
});
wide.addEventListener("change",()=>renderSpread(false));
window.addEventListener("resize",checkPageOverflow);
document.fonts.ready.then(checkPageOverflow);

function aimed(item){
  aim=item;$("context").hidden=!item;
  if(!item)return;
  const names={door:["South entrance","Open the doors"],map:["Geography & Atlas · Candidate chart","Inspect chart"],
    globe:["Illustrative armillary · Not a world map","Spin & inspect"],catalogue:["Catalogue station","Browse catalogue"],
    npc:[people[item.id]?.[0],"Speak"],drawer:["Archive cabinet",item.open?"Close drawer":"Open drawer"],
    discovery:[item.id==="desk-message"?"A folded corner":item.id==="balcony-token"?"An open-book token":"Loose archival leaf","Examine"],seat:["West reading desk","Sit at desk"],
    screen:["A brass catch in the balcony screen",(item.master||item).open?"Lower screen":"Raise screen"],
    lamp:["Archive reading lamp",item.on?"Dim the lamp":"Light the lamp"]};
  const b=item.type==="book"?data.books.find(b=>b.id===item.id):null;
  const [label,action]=b?[`${b.title} · ${b.sectionTitle}`,"Pick up and read"]:names[item.type]||
    [item.label,typeof item.action==="function"?item.action():item.action||"Inspect"];
  $("target-label").textContent=label;
  $("interact").textContent=isTouch?action:controllerInfo?.connected?`[${controllerButtonName(prefs.controllerBindings.confirm,controllerInfo.standard)}] ${action}`:`[E] ${action}`;
}
function onInteract(item){
  if(item.type==="door"){world.openDoor();sound("door");}
  if(item.type==="book"){if(guide===item.id){guide=null;updateGuide();}beginReading(data.books.find(b=>b.id===item.id),true);}
  if(item.type==="map"||item.type==="globe"){if(item.type==="globe")world.examine("globe");visitor.map(item.type);}
  if(item.type==="catalogue"){renderCatalogue();show("catalogue");}
  if(item.type==="npc"){world.examine("npc",item);visitor.speak(item.id);}
  if(item.type==="drawer"){
    if(world.examine("drawer",item)===false){$("target-label").textContent="Step back to clear the drawer.";return;}
    if(item.open)visitor.discover(item.id);else aimed(item);
  }
  if(item.type==="discovery")visitor.discover(item.id);
  if(item.type==="lamp"){world.examine("lamp",item);aimed(item);}
  if(item.type==="screen"){
    if(world.examine("screen",item)===false){$("target-label").textContent="Step clear of the screen before lowering it.";return;}
    aimed(item);sound("door");
  }
  if(item.type==="seat"){seated=true;world.sit(item);$("stand-up").hidden=false;visitor.desk();}
  if(item.type==="gate"){
    if(!world.examine("gate",item)){$("target-label").textContent="Step clear of the swing before moving this.";return;}
    sound("gate");aimed(item);
  }
  if(item.type==="gardenSeat"){seated=true;world.sit(item);$("stand-up").hidden=false;visitor.outdoors(item);}
  if(item.type==="townNpc")world.examine("townNpc",item);
  if(item.type==="dog")world.examine("dog",item);
  if(["inspect","townNpc","outdoorSecret"].includes(item.type))visitor.outdoors(item,world?.conditions());
}
function unavailable(){
  if(entered){world?.setMode("paused");entered=false;hud.hidden=true;hud.inert=true;$("entrance").hidden=false;}
  enter.disabled=true;enter.hidden=true;
  $("load-status").textContent="3D is unavailable in this browser. Read the books, explore the exhibits in text, or study the chart.";
  browse.hidden=false;
  $("no-3d-guide").hidden=!data;
  $("entry-journal").hidden=!data;
}
async function boot(){
  browse.hidden=false;
  try{
    const r=await fetch("./catalogue.json",{signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error(`Catalogue HTTP ${r.status}`);
    data=await r.json();renderCatalogue();
    $("entry-journal").hidden=false;
  }catch(error){console.warn("Grand Library: using source links instead of generated catalogue",error);unavailable();return;}
  try{
    const {createWorld}=await import("./world.mjs");
    world=createWorld($("viewport"),data,{
      preferences:prefs,onAim:aimed,onZone:label=>{$("location").textContent=label;visitor.store.add("sections",label);},onInteract,
      onPause:()=>show("settings"),onDevice:v=>{device(v);if(aim)aimed(aim);},onError:unavailable,onStep:surface=>sound("step",surface),
      onAmbience:(emitters,mode)=>{
        ambience?.mix(emitters,mode,prefs);
        const conditions=world?.conditions();
        if(conditions){
          const label=`${conditions.period} · ${weatherLabels[conditions.weather]}`;
          if($("world-conditions").textContent!==label)$("world-conditions").textContent=label;
        }
        const direction=$("guidance").querySelector(".guide-direction"),path=direction&&world?.direction();
        if(path&&direction.textContent!==path)direction.textContent=path;
      },
      onControllerAction:handleControllerAction,onControllerStatus:updateControllerStatus,onControllerRemap:assignControllerButton
    });
    world.setTouch(isTouch);
    enter.disabled=false;
    $("load-status").textContent=isTouch?"Touch controls available · landscape gives a wider view":"First-person exploration · keyboard and mouse";
    document.body.classList.add("ready");
  }catch(error){console.warn("Grand Library: unable to start WebGL",error);unavailable();}
}
void boot();
