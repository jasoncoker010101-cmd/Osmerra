import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {canStep, landing, stairCenters, stairFoot, upperY, shelfPosition, spawn, vestibuleEnd} from "../src/assets/js/grand-library/plan.mjs";
import {bookPose,damp} from "../src/assets/js/grand-library/animation.mjs";
import {archiveClearance,archiveZone,route as scholarRoute,cast,screenBarrier} from "../src/assets/js/grand-library/library-life.mjs";
import {buildLeaves} from "../src/assets/js/grand-library/edition-reader.mjs";
import {journalStore} from "../src/assets/js/grand-library/visitor.mjs";
import {DEFAULT_CONTROLLER_BINDINGS,shapeStick,createControllerInput} from "../src/assets/js/grand-library/controller.mjs";
import {fence,ground,inVestibule,isOutside,outdoorStep,outdoorZone,pathDistance,surfaceAt} from "../src/assets/js/grand-library/grounds-plan.mjs";
import {townLots,frontageProps} from "../src/assets/js/grand-library/grounds-town.mjs";
import {makeFootprints} from "../src/assets/js/grand-library/ground-footprints.mjs";
import {outdoorKeepsakes} from "../src/assets/js/grand-library/grounds-stories.mjs";
import {outsideProfiles} from "../src/assets/js/grand-library/grounds-life.mjs";
import {makeFace} from "../src/assets/js/grand-library/character-detail.mjs";
import {dogRoute,wildlife} from "../src/assets/js/grand-library/grounds-wildlife.mjs";
import {createWorldClock,dayState,clockPresets} from "../src/assets/js/grand-library/world-clock.mjs";
import {townRoutine,townWeatherReply} from "../src/assets/js/grand-library/town-routines.mjs";
import {underCover} from "../src/assets/js/grand-library/grounds-weather.mjs";
import * as T from "three";

const head=new T.Group(), face=makeFace(head,{id:"test-courier",skin:"#b57751",hair:"#382c26",style:"braid"});
const steps=(seconds,cb)=>{for(let i=0;i<seconds*60;i++)cb(1/60,i/60);};
assert.deepEqual(Object.values(clockPresets).map(h=>dayState(h).period),["Morning","Midday","Afternoon","Evening","Night"]);
assert(dayState(7.5).sun[0]>0&&dayState(17).sun[0]<0);
const patterns=createWorldClock(),sampled=new Set();
for(let second=0;second<290;second++)sampled.add(patterns.step(1,"normal","auto",true).weather);
assert.deepEqual([...sampled],["clear","clouds","drizzle","rain","mist"]);
const clock=createWorldClock();
let env=clock.step(0,"normal","clear",true),initial=env.hour;
env=clock.step(1/60,"normal","rain",false);
assert(env.rain>0&&env.rain<.02,"switching weather blends instead of snapping");
assert.equal(env.hour,initial,"pause freezes the clock");
steps(12,dt=>env=clock.step(dt,"hold","rain",true));
assert(env.rain>.9&&env.wet>.5&&env.hour===initial);
const before=env.wet;steps(8,dt=>env=clock.step(dt,"hold","clear",true));
assert(env.rain<.02&&env.wet<before&&env.wet>.35,"surfaces dry slower than the sky clears");
clock.setHour(22);env=clock.step(0,"hold","clear",true);
assert(env.lamps>.95&&env.daylight===0&&townRoutine("merchant",env).mode==="late");
assert.equal(townRoutine("courier",{hour:10,rain:.8}).stop,5);
assert.equal(townRoutine("gardener",{hour:8,rain:0}).mode,"day");
assert.equal(townRoutine("town-customer",{hour:8,rain:0}).mode,"late");
assert.notEqual(townWeatherReply("baker",{rain:.8}),townWeatherReply("baker",{rain:0}));
assert(underCover(-10.8,68)&&underCover(-.82,18.88)&&!underCover(0,36));
assert.equal(outdoorStep(-10.8,67,0,[]),.094,"interior walking height matches the bakehouse boards");
steps(1,(dt,t)=>face.update(dt,t,{dist:1.5,engaged:true,talking:true,quality:"high"}));
assert(face.state()[0]>.45&&face.state()[1]>.4&&face.state()[2]>.18,"conversation drives distinct smile, brows, and jaw");
steps(1,(dt,t)=>face.update(dt,t,{dist:1.5,reading:true,reduce:true,quality:"low"}));
assert(face.state()[2]<.01&&face.state()[3]===1,"reduced motion stops frequent blinks and settles the speech pose");
const animalScene=new T.Group(), noOp=()=>{}, mkGroup=(x,y,z,ry=0,parent=animalScene)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g;
};
const wild=wildlife({group:mkGroup,cyl:noOp,orb:noOp,put:noOp},{m:()=>null},{add:()=>({}),blocked:()=>false});
const visitor={x:0,z:21};
wild.call();
steps(1,(dt,t)=>wild.step(dt,t,visitor,"walk",false,.4,"high"));
assert.equal(wild.state().dog[4],1,"calling schedules exactly one initial bark");
assert(wild.state().dog[5]>0,"dog acknowledges the visitor");
steps(35,(dt,t)=>wild.step(dt,t+1,visitor,"walk",false,.4,"high"));
assert(wild.state().dog[3]>23&&wild.state().dog[4]>=3,"dog resumes its route and barks at the alert stop");
assert(dogRoute.every(([x,z])=>isOutside(x,z)&&outdoorStep(x,z,ground(x,z),[])!==null));
wild.step(1/60,37,visitor,"walk",true,.4,"low");
assert.deepEqual(wild.state().wildlife,[0,0],"reduced motion skips ambient flying decorations");

const require=createRequire(import.meta.url);
const {entries}=require("../src/_data/records.js");
const read=path=>readFileSync(new URL(`../_site/${path}`,import.meta.url),"utf8");

assert.equal(DEFAULT_CONTROLLER_BINDINGS.confirm,0);
assert.deepEqual(shapeStick(.1,.1,.2),{x:0,y:0});
assert.equal(shapeStick(1,0,.2).x,1);
const controllerPrefs={controllerEnabled:true,controllerDeadzone:.2,controllerLook:1,controllerInvertY:false,controllerSwapSticks:false,controllerBindings:{...DEFAULT_CONTROLLER_BINDINGS}};
const fakePad={index:0,id:"QA Standard Controller",mapping:"standard",connected:true,axes:[.65,0,.45,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
let pads=[fakePad],actions=[],remapped=[],statuses=[];
const controller=createControllerInput({preferences:controllerPrefs,getGamepads:()=>pads,onAction:(action,direction)=>actions.push([action,direction]),onRemap:index=>remapped.push(index),onStatus:status=>statuses.push(status)});
const padMove=controller.poll(1/60,false);
assert(padMove.moveX>.5&&padMove.lookX>.25);
fakePad.buttons[0]={pressed:true,value:1};controller.poll(1/60,false);controller.poll(1/60,false);
assert.equal(actions.filter(a=>a[0]==="confirm").length,1,"controller actions fire once per press");
fakePad.buttons[0]={pressed:false,value:0};controller.poll(1/60,false);fakePad.buttons[0]={pressed:true,value:1};controller.poll(1/60,false);
assert.equal(actions.filter(a=>a[0]==="confirm").length,2,"a new press fires again after release");
fakePad.buttons[0]={pressed:false,value:0};fakePad.buttons[12]={pressed:true,value:1};controller.poll(1/60,true);
assert(actions.some(a=>a[0]==="navigate"&&a[1]==="up"),"D-pad navigates open interfaces");
fakePad.buttons[12]={pressed:false,value:0};controllerPrefs.remapAction="confirm";fakePad.buttons[7]={pressed:true,value:1};controller.poll(1/60,false);
assert.equal(remapped.at(-1),7,"button remapping captures the next pressed control");
controllerPrefs.remapAction=null;controllerPrefs.controllerBindings.confirm=7;fakePad.buttons[7]={pressed:false,value:0};controller.poll(1/60,false);
fakePad.buttons[7]={pressed:true,value:1};controller.poll(1/60,false);
assert.equal(actions.filter(a=>a[0]==="confirm").length,3,"remapped control triggers its new action");
controllerPrefs.controllerSwapSticks=true;fakePad.axes=[0,0,.72,0];const swapped=controller.poll(1/60,false);
assert(swapped.moveX>.6&&Math.abs(swapped.lookX)<.001,"stick swapping changes movement and camera axes");
const blocked=controller.poll(1/60,true);
assert.equal(blocked.moveX,0,"controller axes must not move the visitor while a dialog is active");
assert.equal(blocked.lookX,0,"controller camera input must pause while a dialog is active");
controllerPrefs.controllerEnabled=false;const disabled=controller.poll(1/60,false);
assert.equal(disabled.moveX,0);assert.equal(controller.status().enabled,false,"controller can be disabled in settings");
assert.equal(controller.status().connected,true,"the gamepad stays detected while movement input is disabled");
fakePad.buttons[9]={pressed:true,value:1};controller.poll(1/60,false);
assert(actions.some(a=>a[0]==="settings"),"the settings button remains available so controller support can be re-enabled");
fakePad.buttons[9]={pressed:false,value:0};controller.poll(1/60,true);
fakePad.buttons[12]={pressed:true,value:1};controller.poll(1/60,true);
assert(actions.some(a=>a[0]==="navigate"&&a[1]==="up"),"controller navigation remains available while controller movement is disabled");
controllerPrefs.controllerEnabled=true;
pads=[];controller.poll(1/60,false);assert.equal(controller.status().connected,false,"disconnect clears controller state");
assert(statuses.some(s=>s.connected)&&statuses.some(s=>!s.connected),"connection changes are reported");

const library=JSON.parse(read("grand-library/catalogue.json"));
const exhibit=JSON.parse(read("assets/library/candidate-exhibit.json"));
const field=JSON.parse(read("assets/maps/heightfield.json"));
assert.equal(exhibit.id,field.id);
assert.equal(exhibit.status,"PROPOSAL");
assert.equal(exhibit.samples.length,exhibit.width*exhibit.height);
for(const [i,value] of exhibit.samples.entries()){
  const x=Math.round((i%exhibit.width)*field.nx/(exhibit.width-1));
  const y=Math.round((1-Math.floor(i/exhibit.width)/(exhibit.height-1))*field.ny);
  assert.equal(value,Math.round(Math.max(0,field.values[y*(field.nx+1)+x])*100));
}
const route=read("grand-library/index.html");
assert(route.includes('id="open-controller-keyboard"'));
assert(route.includes('id="controller-keyboard-keys"'));
assert(route.includes('id="keyboard-backspace"'));
assert(route.includes('id="keyboard-done"'));
for(const id of ["master","environment","footsteps","effects","crowd","music","invertY","bob"])assert(route.includes(`id="${id}"`));
assert(inVestibule(0,spawn.z)&&!isOutside(0,spawn.z));
assert(isOutside(0,18.55));
// Match world.mjs's movement handoff, including increments small enough
// to land inside the former 2 cm gap from either direction.
for(const x of [-1.15,0,1.15])for(const direction of [-1,1]){
  let y=0;
  for(let n=-40;n<=40;n++){
    const z=vestibuleEnd+direction*n*.005;
    y=isOutside(x,z)?outdoorStep(x,z,y,[]):canStep(x,z,y,[],false);
    assert.notEqual(y,null,`walkable portico handoff at x=${x}, z=${z}, direction=${direction}`);
  }
}
let yApproach=0;
for(let z=18.50;z<91;z+=.055){
  const x=z>62?1.7:0,y=outdoorStep(x,z,yApproach,[]);
  assert.notEqual(y,null,`continuous terrain approach at ${z.toFixed(2)}`);yApproach=y;
}
assert.equal(outdoorStep(9,15.53,0,[]),null,"front masonry has no side entrance");
assert.equal(outdoorStep(1.45,18.51,0,[]),null,"vestibule sides are solid");
assert.equal(outdoorStep(0,-15.56,0,[]),null,"north masonry has no outside entrance");
assert.equal(outdoorStep(0,60,4.2,[]),null,"upper floor cannot drop to the exterior");
assert.equal(outdoorStep(fence.east,20,ground(fence.east,20),[[36,20,.42,4.1,-1,3]]),null);
assert.equal(outdoorZone(10,31),"Fountain court");
assert.equal(outdoorZone(14,71),"Market square");
assert.equal(surfaceAt(0,28),"stone");
assert.equal(surfaceAt(0,58),"cobbles");
assert.equal(surfaceAt(-16,24),"grass");
assert.equal(surfaceAt(-10.8,68),"wood");
for(const {x,z,w,d,front=-1,awning} of townLots){
  for(let i=0;i<=Math.ceil((w+.12)/.19);i++){
    for(let j=0;j<=Math.ceil((d+.10)/.19);j++){
      const xx=x+(i/Math.ceil((w+.12)/.19)-.5)*(w+.12),zz=z+(j/Math.ceil((d+.10)/.19)-.5)*(d+.10);
      assert(pathDistance(xx,zz)>.36,`building clearance at ${x},${z}`);
    }
  }
  if(awning)for(const s of [-1,1])assert(pathDistance(x-w*.23+s*w*.22,z+front*(d/2+1.73))>.42,`canopy post at ${x},${z}`);
}
for(const [x,z] of frontageProps)for(const xx of [-1.13,0,1.13])for(const zz of [-.86,0,1.57])
  assert(pathDistance(x+xx,z+zz)>.28,`cart and shafts at ${x},${z}`);
const testFootprints=makeFootprints(2);
testFootprints.add([0,0,4,.5,-.2,1,Math.PI/4,"box"]);
testFootprints.add([5,0,1,1,-.2,1,0,"round"]);
assert(testFootprints.overlaps(1, -1,0,.2));
assert(!testFootprints.overlaps(1, 1,0,.2));
assert(!testFootprints.overlaps(5,0,1.1,.2));
assert(testFootprints.occluded({x:3,y:.6,z:0},{x:1,y:0,z:0},3));
assert(!testFootprints.occluded({x:3,y:1.4,z:0},{x:1,y:0,z:0},3));
console.log("PASS: all 24 building bases, awning posts and cart shafts clear road surfaces; rotated and round footprints share physical and optical boundaries.");
assert.equal(outdoorKeepsakes["seed-ledger"].label,"UNVERIFIED");
assert.equal(Object.keys(outdoorKeepsakes).length,4);
for(const entry of Object.values(outdoorKeepsakes))assert(entry.point?.length===3&&entry.point.every(Number.isFinite));
assert(new Set(outsideProfiles.map(p=>p.role)).size>=5);
console.log("PASS: continuous exterior grade, original shell boundaries, garden/market zones, surface-specific steps, separated outdoor keepsakes, and outdoor role diversity.");
const landingPage=read("lore/index.html");
assert(landingPage.includes("/Osmerra/grand-library/"));
assert(route.includes('href="../index.html"'));
assert.equal(library.sections.length,6);
const allIds=new Set(), slots=new Set();
const administrative=/\b(?:provenance|owner(?:'s)? (?:decision|approval)|assistant|documentation update|continuity review|open question #\d|working status|master bible)\b/i;
for(const book of library.books){
  assert(!allIds.has(book.id)&&!slots.has(book.shelfId));
  allIds.add(book.id);slots.add(book.shelfId);
  const pos=shelfPosition(book.section,book.caseIndex);
  assert(Math.abs(pos.x)<18&&Math.abs(pos.z)<15);
  assert(book.chapters.length>0);
  const {all}=buildLeaves(book);
  assert.deepEqual(all.map(i=>i.kind),["title","preface","contents",...book.chapters.map(()=>"chapter"),"ending","archive"]);
  for(const k of ["subtitle","preface","ending"])assert(book.edition[k].length>12&&!administrative.test(book.edition[k]),`${book.id}/${k}`);
  assert(library.books.some(b=>b.id===book.edition.relatedBook&&b!==book));
  assert.deepEqual(book.statuses,[...new Set(book.chapters.map(c=>c.status))]);
  for(const chapter of book.chapters){
    const source=entries.find(x=>x.slug===chapter.id);
    assert(source,chapter.id);
    assert.equal(chapter.text,source.bodyMarkdown);
    assert.equal(chapter.status,source.status);
    assert.equal(chapter.sourceLine,source.sourceLine);
    assert.equal(chapter.url,`../lore/${source.category}/index.html#${source.slug}`);
    assert(read(`lore/${source.category}/index.html`).includes(`id="${source.slug}"`));
    assert(chapter.pages.length>0);
    assert(chapter.pages.some(page=>page.includes("<strong>Provenance:</strong>")));
    assert(chapter.edition.current,`${chapter.id}: source changed; check this chapter and refresh its fingerprint before release.`);
    assert(chapter.edition.heading&&!administrative.test(chapter.edition.heading));
    assert((chapter.edition.narrative.match(/<p>/g)||[]).length>=2);
    assert(!administrative.test(chapter.edition.narrative));
  }
}
assert.equal(new Set(library.discoveries.map(i=>i.id)).size,library.discoveries.length);
for(const d of library.discoveries){
  if(d.kind==="record"){
    const source=entries.find(e=>e.slug===d.source);
    assert(d.current&&source.status===d.status&&d.url.endsWith(`#${source.slug}`));
    assert(library.books.find(b=>b.id===d.book).chapters.some(c=>c.id===d.source));
  }else{assert.equal(d.kind,"experience");assert.match(d.label,/NON-CANON/);assert(!d.url&&!d.status&&!d.source);}
}
const map=require("../src/_data/cartography.js");
assert.equal(library.exhibit.status,"PROPOSAL");
assert.deepEqual(library.exhibit.places.map(p=>p.id),map.list.filter(p=>p.at).map(p=>p.id));
assert(!library.exhibit.places.some(p=>p.id==="northern_river"));
assert.equal(Object.keys(cast).length,5);
assert(archiveZone(13,0,-2.2)&&!archiveZone(13,4.2,-2.2));
assert.equal(canStep(13,-2.2,0,archiveClearance,true),0);
assert.equal(canStep(16.7,-2.2,0,archiveClearance,true),null);
assert.equal(canStep(16.75,6.86,4.2,[screenBarrier],true),null);
assert.equal(canStep(16.75,6.86,4.2,[],true),4.2);
const fixture=[[0,0,2.7,2.7,0,1.06],[6,5.8,2.91,1.27,0,.91],[6,-5,2.91,1.27,0,.91],...archiveClearance];
for(const [i,[x,z]] of scholarRoute.entries()){
  const [nx,nz]=scholarRoute[(i+1)%scholarRoute.length];
  for(let j=0;j<=100;j++)assert.equal(canStep(x+(nx-x)*j/100,z+(nz-z)*j/100,0,fixture,true),0);
}
const storage=new Map(), memory=()=>({getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)});
const progress=journalStore(memory);progress.start();progress.find("waterways");progress.add("discoveries","ridge-card");
assert(progress.discover("outdoor","lost-spoon","Evening"));
assert(!progress.discover("outdoor","lost-spoon","Morning"));
progress.add("activities","spoon-returned");
assert.equal(journalStore(memory).data.discoveryPeriods["lost-spoon"],"Evening");
assert(journalStore(memory).has("activities","spoon-returned"));
assert(journalStore(memory).has("activities","river-index")&&journalStore(memory).has("discoveries","ridge-card"));
progress.reset();assert(!journalStore(memory).has("discoveries","ridge-card"));
for(const section of library.sections)assert(library.books.some(b=>b.section===section.id),section.id);
assert.equal(canStep(spawn.x,spawn.z,0,[],false),0);
assert.equal(canStep(0,15,0,[],false),null);
assert.equal(canStep(0,15,0,[],true),0);
assert.equal(canStep(2,15,0,[],true),null);
assert.equal(canStep(17.9,0,0,[],true),null);
for(const x of stairCenters){
  let y=0;
  for(let z=stairFoot+.1;z>landing-.5;z-=.04){
    y=canStep(x,z,y,[],true);assert.notEqual(y,null,`ascending ${x}, ${z}`);
  }
  assert.equal(y,upperY);
  assert.equal(canStep(x+1,landing+.4,upperY,[],true),null);
  for(let z=landing-.45;z<stairFoot+.5;z+=.04){
    y=canStep(x,z,y,[],true);assert.notEqual(y,null,`descending ${x}, ${z}`);
  }
  assert.equal(y,0);
}
assert.equal(canStep(0,0,0,[[0,0,2.7,2.7,0,1.06]],true),null);
assert.equal(canStep(0,-12.4,upperY,[],true),null);
assert.equal(canStep(16,0,upperY,[],true),upperY);
assert.equal(canStep(15.6,0,upperY,[],true),null);
const phases=["extract","travel","turn","cover","leaves"];
for(const returning of [false,true]){
  const start=returning?1:0,end=returning?0:1;
  for(const phase of phases){
    assert.equal(bookPose(0,returning)[phase],start);
    assert.equal(bookPose(1,returning)[phase],end);
    let previous=start;
    for(let i=1;i<101;i++){
      const value=bookPose(i/100,returning)[phase];
      assert(value>=0&&value<=1);
      assert(returning?value<=previous:value>=previous);
      previous=value;
    }
  }
}
assert.equal(bookPose(.22).turn,0);
assert.equal(bookPose(.28).extract,1);
assert.equal(bookPose(.55).cover,0);
assert.equal(bookPose(.5,true).cover,0);
assert.equal(bookPose(.5,true).extract,1);
assert(damp(0,3.05,15,1/60)<1&&damp(3.05,0,23,.25)<.012);
console.log(`PASS: ${library.books.length} unique shelf volumes in ${library.sections.length} sections; all chapter bodies, statuses, provenance, and generated record links match the current Master Bible.`);
console.log("PASS: entrance, walls, furniture, both stairs in both directions, and balcony edges enforce the expected movement constraints.");
console.log("PASS: pickup and return stages are continuous, finish at exact shelf/camera limits, and open or close at the intended phase.");
console.log("PASS: release fingerprints, edition narrative/notes separation, mystery authority, candidate-only map pins, journal reset and model clearance fixtures.");
