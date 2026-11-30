export function createAmbience(ctx){
  const world=ctx.createGain(),music=ctx.createGain(),master=ctx.createGain(),footsteps=ctx.createGain(),effects=ctx.createGain(),crowd=ctx.createGain(),channels={};
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-14;limiter.knee.value=12;limiter.ratio.value=6;limiter.attack.value=.006;limiter.release.value=.17;
  world.gain.value=0;music.gain.value=0;master.gain.value=0;
  for(const bus of [world,music,footsteps,effects,crowd])bus.connect(master);
  master.connect(limiter).connect(ctx.destination);
  const len=ctx.sampleRate*4,noise=ctx.createBuffer(1,len,ctx.sampleRate),raw=noise.getChannelData(0);
  let brown=0;
  for(let i=0;i<len;i++){brown=brown*.87+(Math.random()*2-1)*.13;raw[i]=brown;}
  const channel=(id,freq,type,amp,loop)=>{
    const dry=ctx.createGain(),pan=typeof ctx.createStereoPanner==="function"?ctx.createStereoPanner():ctx.createGain();
    dry.gain.value=0;dry.connect(pan).connect(id==="market"?crowd:world);channels[id]={dry,pan,amp,next:0};
    if(loop){
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();
      s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=type==="bandpass"?.84:.48;
      s.connect(f).connect(dry);s.start(0,Math.random()*3.8);
    }
  };
  channel("wind",620,"lowpass",.48,true);channel("water",1580,"bandpass",.88,true);
  channel("rain",2240,"bandpass",.66,true);
  channel("market",390,"bandpass",.52,true);channel("birds",0,"lowpass",.48,false);channel("forge",0,"lowpass",.65,false);
  channel("dog",0,"lowpass",.68,false);
  for(const hz of [110,164.81,220,261.63]){
    const sine=ctx.createOscillator(),amp=ctx.createGain(),lfo=ctx.createOscillator(),w=ctx.createGain();
    sine.type="sine";sine.frequency.value=hz;amp.gain.value=.013;lfo.frequency.value=.055+Math.random()*.08;w.gain.value=.009;
    lfo.connect(w).connect(amp.gain);sine.connect(amp).connect(music);lfo.start();sine.start();
  }
  function note(output,at,from,to,duration,amp,type="sine"){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;
    o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+duration*.8);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+duration*.17);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    o.connect(g).connect(output);o.start(at);o.stop(at+duration+.02);
  }
  function bark(output,at){
    const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),burst=ctx.createGain(),hz=177+Math.random()*39;
    n.buffer=noise;filter.type="bandpass";filter.Q.value=.81;
    filter.frequency.setValueAtTime(1100,at);filter.frequency.exponentialRampToValueAtTime(610,at+.16);
    burst.gain.setValueAtTime(.001,at);burst.gain.linearRampToValueAtTime(.52,at+.024);
    burst.gain.exponentialRampToValueAtTime(.001,at+.18);
    n.connect(filter).connect(burst).connect(output);n.start(at,Math.random()*3.7,.19);
    note(output,at,hz*1.13,hz*.66,.16,.17,"sawtooth");
  }
  function mix(emitters,mode,prefs,levelsOnly=false){
    const at=ctx.currentTime,active=prefs.sound&&mode!=="intro";
    master.gain.setTargetAtTime(active?prefs.master:0,at,.065);
    footsteps.gain.setTargetAtTime(prefs.footsteps,at,.045);
    effects.gain.setTargetAtTime(prefs.effects,at,.045);
    crowd.gain.setTargetAtTime(prefs.crowd*(mode==="paused"?.20:1),at,.18);
    if(levelsOnly)return;
    world.gain.setTargetAtTime(prefs.environment*(mode==="paused"?.24:1),at,.18);
    music.gain.setTargetAtTime(prefs.music,at,.35);
    for(const [id,c] of Object.entries(channels)){
      const [weight,pan,serial]=emitters[id]??[0,0];
      c.dry.gain.setTargetAtTime(c.amp*weight,at,id==="dog"?.035:.22);
      c.pan.pan?.setTargetAtTime(pan,at,.21);
      if(id==="dog"&&serial!==undefined&&serial!==c.last){c.last=serial;if(active&&weight>.03)bark(c.dry,at);}
      if(active&&weight>.035&&c.next<at){
        if(id==="birds"){
          const base=1550+Math.random()*850;
          note(c.dry,at,base,base*1.43,.15,.14);
          note(c.dry,at+.18,base*.95,base*1.28,.13,.12);
          c.next=at+2.4+Math.random()*4.5;
        }
        if(id==="forge"){
          const base=490+Math.random()*40;
          note(c.dry,at,base,base*.99,.30,.12,"triangle");
          note(c.dry,at,base*2.71,base*2.70,.17,.068);
          c.next=at+1.2+Math.random()*3.6;
        }
        if(id==="market"){
          // Soft formant-like chatter, not intelligible speech or narration.
          const v=94+Math.random()*130;
          for(let i=0;i<3;i++)note(c.dry,at+i*.16,v+13*i,v*.88,.17,.015,"triangle");
          c.next=at+.67+Math.random()*2.0;
        }
      }
    }
  }
  return {mix,footsteps,effects};
}
