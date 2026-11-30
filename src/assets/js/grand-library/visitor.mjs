import {outdoorKeepsakes} from "./grounds-stories.mjs";
import {townWeatherReply} from "./town-routines.mjs";
export const people={
  librarian:["Head Librarian","Reception","#584058","Welcome to the Grand Library of Osmerra. Its shelves contain records of the known world, from the shape of its lands to the creatures and peoples recorded within them. There is much to discover, though not every question has an answer.","Welcome back. What would you like to find?"],
  archivist:["Archivist","Unanswered Archive","#3b544c","An archive is not only a collection of answers. It is also a record of the questions that remain.","Back to the unfinished shelves? Leave yourself time to look."],
  cartographer:["Cartographer","West map table","#536777","Read a chart with one eye on the shore and one on its legend. The relief here is a candidate, not a final survey.","Which part of the chart would you like to examine?"],
  scholar:["Wandering Scholar","Central reading aisle","#6b4531","If you want a short book with a long question, try The Reference Form.","I’m between shelves again. Looking for something to read?"],
  researcher:["Junior Researcher","East reading desks","#526240","I’m looking for the volume that sets the Northern River’s estuary beside its seasonal floods. Would you help me find it?","Have you had a chance to look through the index?"]
};
const key="osmerra-library-journal-v2";
const periods=["Morning","Midday","Afternoon","Evening","Night"];
const fresh=()=>({books:{},read:{},finished:{},sections:{},people:{},discoveries:{},activities:{},outdoor:{},outdoorPeople:{},discoveryPeriods:{},quest:false});
export function journalStore(storage){
  let data=fresh();
  try{
    const saved=JSON.parse(storage()?.getItem(key)||"null");
    if(saved&&typeof saved==="object")for(const k of Object.keys(data)){
      if(k==="quest")data[k]=saved[k]===true;
      else if(k==="discoveryPeriods"&&saved[k]&&typeof saved[k]==="object"&&!Array.isArray(saved[k]))data[k]=Object.fromEntries(Object.entries(saved[k]).filter(([id,period])=>id.length<120&&periods.includes(period)));
      else if(saved[k]&&typeof saved[k]==="object"&&!Array.isArray(saved[k]))data[k]=Object.fromEntries(Object.entries(saved[k]).filter(([id,date])=>id.length<120&&typeof date==="string"&&/^\d{4}-\d\d-\d\dT/.test(date)));
    }
  }catch{}
  function save(){try{storage()?.setItem(key,JSON.stringify(data));}catch{}}
  return {get data(){return data;},has(group,id){return Object.hasOwn(data[group],id);},
    add(group,id){if(!id||this.has(group,id))return false;Object.defineProperty(data[group],id,{value:new Date().toISOString(),enumerable:true});save();return true;},
    discover(group,id,period){
      if(!id||this.has(group,id))return false;
      if(periods.includes(period))Object.defineProperty(data.discoveryPeriods,id,{value:period,enumerable:true,configurable:true});
      return this.add(group,id);
    },
    start(){data.quest=true;if(this.has("books","waterways"))this.add("activities","river-index");save();},
    find(id){this.add("books",id);if(data.quest&&id==="waterways")this.add("activities","river-index");},
    reset(){data=fresh();save();}};
}

export function createVisitor({$,el,button,external,open,close,catalogue,guide,library,readBook,spin,stand,canGuide=()=>false,visitConditions=()=>null,controllerActive=()=>false}){
  const store=journalStore(()=>window.localStorage);
  const day=value=>new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
  const sourceLink=(title,url)=>external(title+" ↗",url);
  function panel(kicker,title,view="notes"){
    $("parlour").dataset.view=view;
    $("parlour-kicker").textContent=kicker;$("parlour-title").textContent=title;
    const body=$("parlour-body");body.replaceChildren();open("parlour");
    if(controllerActive())requestAnimationFrame(()=>{
      if(!$("parlour").open||!controllerActive())return;
      const target=body.querySelector("button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)");
      target?.focus({preventScroll:true});target?.scrollIntoView?.({block:"nearest"});
    });
    return body;
  }
  function action(text,fn){return button(text,fn,"visitor-choice");}
  const closeThen=fn=>()=>{close($("parlour"));fn();};
  function card(d,full=false){
    const a=el("article","journal-card"), marked=(d.outdoors?store.data.outdoor:store.data.discoveries)[d.id];
    const when=store.data.discoveryPeriods[d.id];
    a.append(el("span","status-label",d.label),el("h3",null,d.title),el("p","fine-print",[d.location,when,marked?day(marked):null].filter(Boolean).join(" · ")),el("p",null,d.note));
    if(d.kind==="record"){
      a.append(el("p","fine-print","Documented question · source status: "+d.status),sourceLink("Read the source record",d.url));
      if(full&&d.book)a.append(action("Read the related edition",closeThen(()=>readBook(d.book))));
    }
    if(d.point&&canGuide())a.append(action("Mark the location",closeThen(()=>guide(null,d.point,d.location))));
    return a;
  }
  function discover(id,{overlay=false}={}){
    const d=library()?.discoveries.find(x=>x.id===id);if(!d)return false;
    store.discover("discoveries",id,visitConditions()?.period);
    if(!overlay){const p=panel(d.kind==="record"?"DOCUMENTED QUESTION":"LIBRARY-ONLY SECRET",d.title);p.append(card(d,true));}
    return true;
  }
  function journal(){
    const p=panel("PRIVATE TO THIS BROWSER","Visitor Journal"),d=store.data,lib=library();
    p.append(el("p",null,"A record of places visited and things noticed. Finding a question does not answer it."));
    const stats=el("div","journal-stats");
    for(const [id,text] of [["books","Books found"],["finished","Books finished"],["sections","Sections visited"],["people","People met"]]){
      const a=el("span");a.append(el("strong",null,String(Object.keys(d[id]).length)),document.createTextNode(text));stats.append(a);
    }
    p.append(stats);
    const sections=[["Things We Do Not Yet Know","record"],["Library Keepsakes","experience"]];
    for(const [title,kind] of sections){
      p.append(el("h3",null,title));
      const found=Object.keys(d.discoveries).map(id=>lib?.discoveries.find(x=>x.id===id)).filter(x=>x?.kind===kind);
      if(!found.length)p.append(el("p","fine-print",kind==="record"?"No documented questions recorded yet.":"No library-only secrets recorded yet."));
      for(const entry of found)p.append(card(entry,true));
    }
    const outside=Object.keys(d.outdoor).filter(id=>outdoorKeepsakes[id]).map(id=>({id,...outdoorKeepsakes[id]}));
    if(outside.length){
      p.append(el("h3",null,"Grounds & Town Keepsakes"));
      for(const o of outside)p.append(card({...o,note:o.text,kind:"experience",outdoors:true},false));
    }
    const list=(title,values)=>{if(values.length){p.append(el("h3",null,title));const ul=el("ul","journal-list");for(const v of values)ul.append(el("li",null,v));p.append(ul);}};
    list("Shelf ledger",Object.keys(d.books).map(id=>lib?.books.find(b=>b.id===id)?.title).filter(Boolean));
    list("Finished volumes",Object.keys(d.finished).map(id=>lib?.books.find(b=>b.id===id)?.title).filter(Boolean));
    list("Sections visited",Object.keys(d.sections));
    list("Conversations",[...Object.keys(d.people).map(id=>people[id]?.[0]).filter(Boolean),...Object.keys(d.outdoorPeople)]);
    if(d.quest)p.append(el("h3",null,"Research desk"),el("p",null,store.has("activities","river-index")?"Completed · Northern River index card.":"Find Rivers & Waterways. The catalogue or the physical shelf both count."));
    if(store.has("activities","spoon-noticed")||store.has("outdoor","lost-spoon")){
      const result=store.has("activities","spoon-returned")?"Completed · Shared the spoon’s whereabouts with the fruit seller.":
        store.has("outdoor","lost-spoon")?"Found · Mention the spoon to the fruit seller.":"Open · Look around the market stalls for the missing spoon.";
      p.append(el("h3",null,"One good spoon"),el("p",null,result));
    }
    p.append(action("Reset journal progress",()=>{
      const body=panel("LOCAL PROGRESS","Reset visitor journal?");
      body.append(el("p",null,"This clears this browser’s discoveries, reading, visits and activities. Audio and movement settings are not affected."),
        action("Keep progress",journal),action("Reset progress",()=>{store.reset();journal();}));
    }));
  }
  function portrait(id,color){
    const bust=el("div",`portrait portrait-${id}`);bust.setAttribute("aria-hidden","true");bust.style.setProperty("--coat",color);
    bust.append(el("i"),el("i"),el("i"),el("i"));return bust;
  }
  function speak(id){
    const [title,location,color,first,again]=people[id],seen=store.has("people",id);store.add("people",id);
    let current=null;
    const response=(label,text,fn)=>[label,()=>({text,fn})];
    const archive=()=>guide(null,[12.35,1.98,-.8],"The Unanswered Archive · east gallery");
    const directs=(section)=>()=>catalogue(section);
    const opts={
      librarian:[
        response("Where should I begin?","Look for a gilt spine, or start with The Great Continent in the west gallery.",()=>guide("continental-records")),
        response("How is the library organised?","Geography lies to the west, the bestiary to the east. History, peoples and magic line the north wall; the upper stairs lead to the balcony."),
        response("Where are the unresolved records?","The Unanswered Archive is a darker reading alcove on the east side. Its drawers distinguish source questions from library keepsakes.",archive),
        response("Can you help me find a book?","Of course. Look up a title, topic or source passage in the shelf index.",directs(""))],
      archivist:[
        response("What belongs in this archive?","There is a difference between material that is incomplete and a claim for which there is no confirmation. The labels say which kind of limit applies."),
        response("Is there anything easy to overlook?",store.has("discoveries","brass-bookmark")?"You saw the low drawer. Keep its little bookmark separate from the questions on the index.":"Look low. One brass pull has a brighter edge than the others."),
        response("What remains unresolved?","The Northern Ridges still lack exact contours. Finding the card will not supply a position.",()=>guide("continental-records"))],
      cartographer:[
        response("How do I read the table?","Use the pins to compare a feature’s record with its position on the candidate plate. Unplaced things have no pin."),
        ["Show me the candidate plate",()=>({text:"Here is the study chart. Zoom or rotate it, and follow the source of a pin.",fn:()=>map("map"),keep:true})],
        response("Where are the geography books?","West gallery, along the outer wall.",()=>guide("continental-records")),
        response("Open the Map Room","The full Map Room has the gazetteer, layers and measurements.",()=>locationAssign("../maps/index.html"))],
      scholar:[
        response("What should I read?",store.has("books","reference-form")?"You’ve found The Reference Form. The older-world history is a good companion, if read with care.":"Try The Reference Form. A familiar-sounding word can still leave its referent blank.",()=>guide(store.has("books","reference-form")?"ancient-history":"reference-form")),
        response("Anything I might have missed?","Try looking past the writing tools on a west reading desk. Not everything in the library belongs to history.")],
      researcher:[
        ["I’ll help find the volume.",()=>{store.start();return {text:store.has("activities","river-index")?"That’s it: Rivers & Waterways. Thank you. I’ll mark the index card.":"Start with Rivers & Waterways. It’s in the west gallery, or try searching the index for “estuary.”",fn:directs("geography")};}],
        response("How does the index work?","Search a word or narrow the shelves by section and source status. Mark Shelf gives you a destination; Read Now opens the edition.",directs(""))]
    }[id];
    function draw(){
      const p=panel("NON-CANON LIBRARY GUIDE · "+location,title,"talk"),speech=el("div","speech");
      speech.append(portrait(id,color),el("p",null,current?.text||(seen?again:first)));p.append(speech);
      const group=el("div","visitor-options");p.append(group);
      if(current){
        if(current.fn)group.append(action("Show me",current.keep?current.fn:closeThen(current.fn)));
        group.append(action("Back to questions",()=>{current=null;draw();}));
      }else for(const [i,[label,choose]] of opts.entries()){
        const b=action(label,()=>{current=choose();draw();});b.dataset.option=String(i+1);group.append(b);
      }
    }
    draw();
  }
  function locationAssign(path){window.location.assign(path);}
  function map(type){
    const l=library(),arm=type==="globe";
    const p=panel("CANDIDATE GEOGRAPHY · PROPOSAL",arm?"The Central Armillary":"The Cartographer’s Table","map");
    p.append(el("p",null,arm?"The brass armillary is illustrative and has no authoritative geography. Spin it in the hall, or examine the separate candidate plate below.":"This is the Map Room’s proposed relief. Its geometry and pins are not an authoritative survey."));
    let angle=0,zoom=1;
    const windowEl=el("div","exhibit-window"),plate=el("div","exhibit-plate"),img=el("img"),detail=el("div","exhibit-detail");
    img.src="../assets/maps/candidate-relief.png";img.alt="Proposed relief plate of Osmerra from the Map Room.";plate.append(img);windowEl.append(plate);
    detail.setAttribute("aria-live","polite");detail.append(el("p",null,"Choose a pin or a named feature to inspect its record."));
    const choices=el("select");choices.setAttribute("aria-label","Mapped feature");const opt=el("option",null,"Choose a mapped feature");opt.value="";choices.append(opt);
    const update=()=>{plate.style.transform=`scale(${zoom}) rotate(${angle}deg)`;for(const n of plate.querySelectorAll("button"))n.style.rotate=`${-angle}deg`;};
    const select=item=>{
      choices.value=item.id;detail.replaceChildren(el("h3",null,item.name),el("p",null,`Record: ${item.status} · Geometry: ${item.geometry} · Pin on candidate plate`),sourceLink("Open feature record",item.url));
      for(const k of plate.querySelectorAll("button"))k.setAttribute("aria-pressed",String(k.dataset.feature===item.id));
    };
    for(const item of l?.exhibit.places??[]){
      const b=button("·",()=>select(item),"exhibit-pin");b.dataset.feature=item.id;b.setAttribute("aria-label",`Inspect ${item.name}`);b.setAttribute("aria-pressed","false");
      [b.style.left,b.style.top]=item.position.map(n=>`${n*100}%`);plate.append(b);
      const o=el("option",null,item.name);o.value=item.id;choices.append(o);
    }
    choices.onchange=()=>{const item=l.exhibit.places.find(i=>i.id===choices.value);if(item)select(item);};
    const tools=el("div","exhibit-controls");
    tools.append(action("Zoom in",()=>{zoom=Math.min(2.25,zoom+.25);update();}),action("Zoom out",()=>{zoom=Math.max(.75,zoom-.25);update();}),
      action("Rotate chart",()=>{angle+=30;update();}),action("Reset chart",()=>{angle=0;zoom=1;update();}));
    if(arm)tools.append(action("Spin the armillary again",closeThen(spin)));
    p.append(tools,choices,windowEl,detail,sourceLink("Open the full Map Room","../maps/index.html"));
  }
  function desk(){
    const p=panel("WEST READING DESK","Take a Seat");
    p.append(el("p",null,"Choose an edition to read at the desk. You can keep your seat after closing the volume."),
      action("Choose a volume",closeThen(()=>catalogue(""))),action("Stand up",closeThen(stand)));
  }
  function outdoors(item,conditions){
    if(item.type==="outdoorSecret"){
      const o=outdoorKeepsakes[item.id];if(!o)return;
      store.discover("outdoor",item.id,conditions?.period??visitConditions()?.period);
      const p=panel("OUTDOOR KEEPSAKE · NOT A SOURCE RECORD",o.title);p.append(card({...o,id:item.id,note:o.text,kind:"experience",outdoors:true}));return;
    }
    if(item.type==="townNpc"){
      const seen=store.has("outdoorPeople",item.label);store.add("outdoorPeople",item.label);
      let reply=null;
      function draw(){
        const p=panel("LOCAL CONVERSATION · VISITOR EXPERIENCE",item.label,"talk");
        if(item.routine)p.append(el("p","fine-print",item.routine.activity));
        p.append(el("p",null,reply??(seen?item.repeat:item.text)));
        const group=el("div","visitor-options");p.append(group);
        const choose=(label,fn,n)=>{const b=action(label,()=>{reply=fn();draw();});if(n)b.dataset.option=String(n);group.append(b);};
        if(reply!==null)choose("Back to topics",()=>null,1);
        else{
          choose("Ask about this place",()=>item.reply,1);
          choose("Talk about the weather",()=>townWeatherReply(item.actor,conditions??{rain:0,mist:0})??"It’s a good day to take the long way.",2);
          if(item.actor==="merchant"){
            if(store.has("outdoor","lost-spoon"))choose(store.has("activities","spoon-returned")?"Ask about the spoon again":"Tell them where the spoon is",()=>{
              const already=store.has("activities","spoon-returned");store.add("activities","spoon-returned");
              return already?"I promised to bring the proper paperweights tomorrow. Let’s see if I remember.":"That’s mine. Let it weigh the seeds for today. The wind would do more damage than a missing spoon.";},3);
            else if(store.has("activities","spoon-noticed"))choose("Ask about the lost spoon",()=> "Try where they sell the seeds. That’s the only place my name would be a pear instead of a word.",3);
          }
        }
        group.append(action("Leave",()=>close($("parlour"))));
      }
      draw();return;
    }
    if(item.type==="gardenSeat"){
      const p=panel("A PLACE TO REST",item.label);
      p.append(el("p",null,"Stay a little while, or get back to the path."),action("Stay seated",()=>close($("parlour"))),action("Stand up",closeThen(stand)));return;
    }
    const p=panel("CLOSE LOOK",item.label);p.append(el("p",null,item.text));
    if(item.discovery)p.append(action("Look beneath the seed envelopes",()=>outdoors({type:"outdoorSecret",id:item.discovery},conditions)));
    if(item.id==="spoon-notice"){
      store.add("activities","spoon-noticed");p.append(el("p","fine-print","Optional errand recorded in the Visitor Journal."));
    }
    p.append(action("Continue exploring",()=>close($("parlour"))));
  }
  function fallback(){
    const l=library();if(!l)return;
    const p=panel("FOOTNOTES TO THE HALL","Explore without 3D");
    p.append(el("p",null,"Visit the guides and examine the exhibits in text. The journal works here too. Walking, moving furniture and spinning the armillary require 3D."));
    const group=(title,entries)=>{
      const options=el("div","visitor-options");
      for(const [label,fn] of entries)options.append(action(label,fn));
      p.append(el("h3",null,title),options);
    };
    group("Library guides",Object.entries(people).map(([id,[name]])=>[name,()=>speak(id)]));
    group("Reading and geography",[
      ["Open the candidate chart",()=>map("map")],
      ["Choose a book",closeThen(()=>catalogue(""))]
    ]);
    for(const [kind,title] of [["record","Things We Do Not Yet Know"],["experience","Library Keepsakes"]]){
      group(title,l.discoveries.filter(d=>d.kind===kind).map(d=>[d.location,()=>discover(d.id)]));
    }
  }
  return {store,discover,journal,speak,map,desk,fallback,outdoors};
}
