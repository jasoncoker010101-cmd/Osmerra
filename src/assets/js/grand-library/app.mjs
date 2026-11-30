const $ = id => document.getElementById(id);
const touchQuery=matchMedia("(pointer: coarse)"), wide=matchMedia("(min-width: 760px)");
const defaultSettings={sound:false,look:1,speed:1,quality:touchQuery.matches?"low":"medium",
  reduce:matchMedia("(prefers-reduced-motion: reduce)").matches,tutorial:false};
let saved={};
try { saved=JSON.parse(localStorage.getItem("osmerra-grand-library-v1")||"{}")||{}; } catch { /* previews may disable storage */ }
const prefs={...defaultSettings,...saved};
for(const k of ["sound","reduce","tutorial"])prefs[k]=!!prefs[k];
for(const k of ["look","speed"])if(!Number.isFinite(prefs[k])||prefs[k]<.4||prefs[k]>2)prefs[k]=1;
if(!["low","medium","high"].includes(prefs.quality))prefs.quality=defaultSettings.quality;
const save=()=>{try{localStorage.setItem("osmerra-grand-library-v1",JSON.stringify(prefs));}catch{/* defaults still work */}};
let data,world,entered=false,isTouch=touchQuery.matches,aim=null,guide=null,reading=null,audio=null,modalOrigin=null;
const fallbackRows=$("results").cloneNode(true), enter=$("enter"), browse=$("browse"), hud=$("hud");
const state=()=>JSON.stringify({...world?.state(),entered,dialog:document.querySelector("dialog[open]")?.id??null,
  reader:reading?{id:reading.book.id,page:reading.index,physical:reading.physical}:null,guide,quality:prefs.quality,touch:isTouch});
window.render_game_to_text=state;
window.advanceTime=ms=>world?.advance(ms);
function sound(type){
  if(!prefs.sound)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  // Audio is opt-in and never creates an AudioContext before visitor interaction.
  try{
    audio ||= new Audio();
    if(audio.state==="suspended")void audio.resume().catch(()=>{});
    const duration={door:.61,step:.12,paper:.23,pick:.31}[type]||.18;
    const n=Math.round(audio.sampleRate*duration), buffer=audio.createBuffer(1,n,audio.sampleRate), samples=buffer.getChannelData(0);
    let smooth=0;
    for(let i=0;i<n;i++){
      const t=i/n, noise=Math.random()*2-1;
      smooth=smooth*.83+noise*.17;
      const creak=type==="door"?Math.sin(i/audio.sampleRate*(105+t*121)*Math.PI*2)*Math.sin(t*Math.PI)*.12:0;
      samples[i]=(creak+(type==="paper"?noise:smooth))*(1-t)**1.85*Math.min(1,t*17);
    }
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    filter.type=type==="paper"?"bandpass":"lowpass";filter.frequency.value=type==="paper"?1840:type==="door"?680:255;
    gain.gain.value=type==="step"?.15:.28;
    source.buffer=buffer;source.connect(filter).connect(gain).connect(audio.destination);source.start();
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
function device(touch){
  isTouch=touch;document.body.classList.toggle("touch",touch);world?.setTouch(touch);
  $("controls-hint").textContent=touch?"LEFT STICK TO WALK  ·  DRAG RIGHT TO LOOK":"WASD WALK  ·  MOUSE / DRAG LOOK  ·  E INTERACT  ·  ESC RELEASE";
  $("tutorial-controls").textContent=touch?"Use the left joystick to move. Drag on the right to look and tap the action button to interact."
    :"Use WASD to walk and the mouse to look. Press E to interact and Esc to release the mouse. You can also drag to look.";
}
device(isTouch);
touchQuery.addEventListener("change",e=>device(e.matches));

function show(id){
  const d=$(id);
  if(d.open)return;
  modalOrigin=document.activeElement;
  world?.setMode("paused");d.showModal();
}
function returnToWalk(lock=false){
  if(!entered || !world) return;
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
  entered=true;$("entrance").hidden=true;hud.hidden=false;hud.inert=false;
  if(!prefs.tutorial)show("tutorial");else returnToWalk(true);
});
browse.addEventListener("click",()=>{renderCatalogue();show("catalogue");});
$("catalogue-button").addEventListener("click",()=>{renderCatalogue();show("catalogue");});
$("settings-button").addEventListener("click",()=>show("settings"));
$("reset-position").addEventListener("click",()=>{world?.reset();guide=null;updateGuide();closeDialog($("settings"));});
$("interact").addEventListener("click",()=>world?.act());

for(const id of ["sound","look","speed","quality","reduce"]){
  const input=$(id), check=input.type==="checkbox";
  if(check)input.checked=prefs[id];else input.value=prefs[id];
  input.addEventListener("input",()=>{
    prefs[id]=check?input.checked:input.type==="range"?+input.value:input.value;
    document.body.classList.toggle("reduced",prefs.reduce);save();
    if(id==="quality")world?.applyQuality();
    if(id==="sound"&&prefs.sound)sound("pick");
  });
}
document.body.classList.toggle("reduced",prefs.reduce);

function updateGuide(){
  const box=$("guidance");box.hidden=!guide;
  box.replaceChildren();
  world?.mark(guide);
  if(!guide)return;
  const b=data.books.find(item=>item.id===guide);
  box.append(el("span",null,`${b.title} · ${b.location} · Case ${b.caseIndex+1}`),button("Clear",()=>{guide=null;updateGuide();}));
}
function renderCatalogue(){
  const q=$("query").value.trim().toLowerCase().split(/\s+/).filter(Boolean), category=$("category").value;
  if(!data){
    const matching=[...fallbackRows.children].filter(n=>q.every(term=>n.textContent.toLowerCase().includes(term))&&(!category||n.dataset.section===category));
    $("results").replaceChildren(...matching.map(n=>n.cloneNode(true)));
    $("result-count").textContent=`${matching.length} ${matching.length===1?"volume":"volumes"}`;
    return;
  }
  const matches=data.books.filter(b=>{
    const haystack=[b.title,b.sectionTitle,b.location,b.description,...b.chapters.flatMap(c=>[c.title,c.text,c.status])].join(" ").toLowerCase();
    return (!category||b.section===category)&&q.every(term=>haystack.includes(term));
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
$("query").addEventListener("input",renderCatalogue);
$("category").addEventListener("change",renderCatalogue);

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
  const all=[{contents:true}];
  const chapters=book.chapters.map(chapter=>{
    const index=all.length;
    chapter.pages.forEach((html,i)=>all.push({chapter,html,i}));
    return {chapter,index};
  });
  reading={book,physical,fromCatalogue,all,chapters,index:0};
  if(physical){lockHallMenus(true);world.pick(book.id,showReader);}else showReader();
  sound("pick");
}
function leaf(node,item,index){
  node.replaceChildren();node.scrollTop=0;node.hidden=!item;
  if(!item)return;
  const colophon=el("p","folio",index===0?"SHELF EDITION / CONTENTS":`${String(index+1).padStart(2,"0")} / MASTER WORLD BIBLE`);
  node.append(colophon);
  if(item.contents){
    node.append(el("h3",null,"Table of contents"),el("p","book-description",reading.book.description));
    const list=el("ol","chapters");
    for(const {chapter,index} of reading.chapters){
      const li=el("li");li.append(button(chapter.title,()=>go(index),"chapter"),el("span","status",chapter.status));list.append(li);
    }
    node.append(list,externalRecord("How to read source statuses ↗","../records/index.html#status-key"));
    if(reading.book.section==="geography")node.append(el("br"),externalRecord("Map Room ↗","../maps/index.html"));
    return;
  }
  const {chapter,html,i}=item;
  const heading=el("h3",null,chapter.title+(i?" (continued)":""));
  const text=el("div","source-text");
  // Generated exclusively by the site's existing Markdown renderer, with raw HTML disabled.
  text.innerHTML=html;
  for(const a of text.querySelectorAll("a[href]")){
    a.setAttribute("href",sourcePath(a.getAttribute("href")));a.target="_blank";a.rel="noopener";
  }
  node.append(el("p","status",chapter.status),heading,text);
  if(i===chapter.pages.length-1){
    const links=el("p","source-links");
    links.append(externalRecord("Open the website record ↗",chapter.url)," · ",
      externalRecord("Master Bible passage ↗",`https://github.com/jasoncoker010101-cmd/Osmerra/blob/main/world-bible/Osmerra_World_Bible_Master.md#L${chapter.sourceLine}`));
    node.append(links);
    if(chapter.related.length){
      const related=el("details","related");related.append(el("summary",null,"Related records"));
      const list=el("ul");
      for(const r of chapter.related){
        const li=el("li");li.append(externalRecord(r.title+" ↗",sourcePath("/Osmerra"+r.url)));list.append(li);
      }
      related.append(list);node.append(related);
    }
  }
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
  const {physical,fromCatalogue}=reading;reading=null;
  if(physical)lockHallMenus(true);
  closeDialog($("reader"),{resume:false});
  const done=()=>{
    lockHallMenus(false);
    if(fromCatalogue){renderCatalogue();show("catalogue");$("query").focus();}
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
$("contents").addEventListener("click",()=>go(0));
wide.addEventListener("change",()=>renderSpread(false));
window.addEventListener("resize",checkPageOverflow);
document.fonts.ready.then(checkPageOverflow);

function aimed(item){
  aim=item;$("context").hidden=!item;
  if(!item)return;
  const names={door:["South entrance","Open the doors"],map:["Geography & Atlas · Candidate chart","Open Map Room"],
    globe:["Illustrative armillary · Not a world map","Open Map Room"],catalogue:["Catalogue station","Browse catalogue"]};
  const b=item.type==="book"?data.books.find(b=>b.id===item.id):null;
  const [label,action]=b?[`${b.title} · ${b.sectionTitle}`,"Pick up and read"]:names[item.type];
  $("target-label").textContent=label;
  $("interact").textContent=isTouch?action:`[E] ${action}`;
}
function onInteract(item){
  if(item.type==="door"){world.openDoor();sound("door");}
  if(item.type==="book"){if(guide===item.id){guide=null;updateGuide();}beginReading(data.books.find(b=>b.id===item.id),true);}
  if(item.type==="map"||item.type==="globe")location.assign("../maps/index.html");
  if(item.type==="catalogue"){renderCatalogue();show("catalogue");}
}
function unavailable(){
  if(entered){world?.setMode("paused");entered=false;hud.hidden=true;hud.inert=true;$("entrance").hidden=false;}
  enter.disabled=true;enter.hidden=true;
  $("load-status").textContent="3D is unavailable in this browser. You can still browse the catalogue and read its records.";
  browse.hidden=false;
}
async function boot(){
  browse.hidden=false;
  try{
    const r=await fetch("./catalogue.json",{signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error(`Catalogue HTTP ${r.status}`);
    data=await r.json();renderCatalogue();
  }catch(error){console.warn("Grand Library: using source links instead of generated catalogue",error);unavailable();return;}
  try{
    const {createWorld}=await import("./world.mjs");
    world=createWorld($("viewport"),data,{
      preferences:prefs,onAim:aimed,onZone:label=>{$("location").textContent=label;},onInteract,
      onPause:()=>show("settings"),onDevice:v=>{device(v);if(aim)aimed(aim);},onError:unavailable,onStep:()=>sound("step")
    });
    world.setTouch(isTouch);
    enter.disabled=false;
    $("load-status").textContent=isTouch?"Touch controls available · landscape gives a wider view":"First-person exploration · keyboard and mouse";
    document.body.classList.add("ready");
  }catch(error){console.warn("Grand Library: unable to start WebGL",error);unavailable();}
}
void boot();
