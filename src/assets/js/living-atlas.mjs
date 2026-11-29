import {bedAt,profile,scaleBar} from "./terrain-math.mjs";
import {isActive,patchBed} from "./living-model.mjs";

const root=document.querySelector("[data-living]");
const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
const base=root.dataset.base, arg=new URLSearchParams(location.search);
const json=async path=>{const response=await fetch(path);if(!response.ok)throw Error(`Atlas data: ${response.status}`);return response.json();};
const ns="http://www.w3.org/2000/svg";
const node=(tag,attr={},text)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))el.setAttribute(k,v);if(text!=null)el.textContent=text;return el;};
const html=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el;};
const fmt=(n,d=0)=>n.toLocaleString("en",{maximumFractionDigits:d});
const b=(text,fn)=>{const button=html("button",text);button.type="button";button.addEventListener("click",fn);return button;};
const link=(text,url)=>{const a=html("a",text);a.href=url;return a;};
const cartoBounds=[-1800000,-900000,1300000,1200000];
let world,byId,climate,water,local,dem,extent,drawPending,measured=[],measure=false,reading=0;
let selected=null,mode="history",era=5,savedEra=5,other=1,season=0,t=0,compare=false,timer,view={x:0,y:0,w:3100,h:2100};
try{world=await json(root.dataset.world);}catch{$("[data-living-error]").hidden=false;throw Error("Living atlas registry unavailable");}
byId=new Map(world.records.map(r=>[r.id,r]));
const [west,south,east,north]=world.bounds??cartoBounds,W=(east-west)/1000,H=(north-south)/1000;
extent={x:0,y:0,w:W,h:H};view={...extent};
const plate=$("[data-plate=a]"), plateB=$("[data-plate=b]"), time=$("#history-slider");
const layers=new Map($$(".living-layers input").map(x=>[x.dataset.layer,x]));
const shown=n=>layers.get(n)?.checked;
const toXY=([e,n])=>[(e-west)/1000,(north-n)/1000];
const toEN=(x,y)=>[west+x*1000,north-y*1000];
const link3D=r=>`${base}maps/3d/?living=1&era=${era}${r?.en?`&place=${encodeURIComponent(r.id)}`:""}`;
const path=line=>line.map((m,i)=>(i?"L":"M")+toXY(m).join(",")).join("");
const lineStyle={"stroke-linejoin":"round","stroke-linecap":"round",fill:"none","vector-effect":"non-scaling-stroke"};
const zoom=()=>W/view.w;
const swatch={alpine:"#e1e2ce",woodland:"#287248","dry grassland":"#c3a760","open grassland":"#81a758"};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function recordGroups(svg,i){
  const s=plate.clientWidth/plate.getBoundingClientRect().width || 1;
  const u=svg.getBoundingClientRect().width/view.w*s||.3,z=zoom();
  const group=node("g");
  const isLandscape=mode==="physical", politicalMode=mode==="political"||mode==="history";
  if(politicalMode&&shown("politics")&&z<120){
    for(const territory of world.political[i]){
      const r=byId.get(territory.id);
      const d=territory.runs.map(([e,n,len])=>{const [x,y]=toXY([e,n]);return `M${x-5},${y-5}h${10*len}v10h-${10*len}z`;}).join("");
      if(d)group.append(node("path",{d,fill:r.color,"fill-opacity":mode==="political"?.74:.47,"data-id":r.id}));
    }
  }
  for(const r of world.records){
    if(!r.line||!isActive(r,i)||!shown(r.layer))continue;
    if(r.layer==="buildings"&&z<120)continue;
    if(r.layer==="roads"&&(isLandscape||mode==="season"||mode==="water"||z>=120))continue;
    if(r.layer==="waters"&&mode==="water")continue;
    const color={roads:"#ffe5ae",waters:"#7bd9e2",buildings:"#f3d1a0"}[r.layer];
    group.append(node("path",{...lineStyle,d:path(r.line),stroke:color,"stroke-width":r.layer==="buildings"?Math.max(2,r.widthM/1000*u):r.id===selected?3:1.6,
      "stroke-dasharray":r.layer==="roads"?"4 3":"none","data-id":r.id}));
  }
  if(z>120&&shown("buildings")){
    for(const r of world.records.filter(r=>r.polygon&&isActive(r,i))){
      group.append(node("path",{...lineStyle,d:path(r.polygon)+"Z",fill:"#b8a361","fill-opacity":.74,stroke:"#dbbf79","stroke-width":1,"data-id":r.id}));
    }
    for(const r of world.records.filter(r=>r.footprint&&isActive(r,i))){
      const color={stone:"#b4bbc0",timber:"#8c5138",plaster:"#d3a36c"}[r.skin];
      group.append(node("path",{...lineStyle,d:path(r.footprint)+"Z",fill:color,stroke:r.id===selected?"white":"#4d3a2f","stroke-width":r.id===selected?2:1,"data-id":r.id,tabindex:r.id===selected?0:-1,"aria-label":r.name}));
    }
  }
  const always=new Set(["great_continent","inner_sea","eastern_gulf","eastern_ocean","narrows"]);
  const sorted=world.records.filter(r=>r.en&&isActive(r,i)&&!r.line&&!r.footprint&&
    !r.polygon&&((r.sourceRecord&&(always.has(r.id)||z>2))||(!r.sourceRecord&&shown(r.layer)&&
      ((r.layer==="places"&&(!isLandscape||z>3)&&mode!=="water")||(r.layer==="nature"&&(isLandscape||z>1.65))))));
  sorted.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||Number(/capital/.test(b.type))-Number(/capital/.test(a.type)));
  const labels=[];
  for(const r of sorted){
    const [x,y]=toXY(r.en);
    if(x<view.x||x>view.x+view.w||y<view.y||y>view.y+view.h)continue;
    if(z>=120&&r.id!=="alder-crossing")continue;
    const major=always.has(r.id)||/capital/.test(r.type)||r.id===selected;
    if(!major&&z<1.5)continue;
    const p=node("g",{"data-id":r.id,role:"button",tabindex:0,"aria-label":r.name,transform:`translate(${x} ${y}) scale(${1/u})`});
    const rr=major?5:3.3;
    p.append(node("circle",{r:10,fill:"transparent"}),node("circle",{r:rr,fill:r.id===selected?"#fff":r.sourceRecord?"#8bd1cd":"#ffdfa2",stroke:"#1a2c29","stroke-width":1.4}));
    const textW=Math.min(144,r.name.length*6.0),rect=[x*u+9,y*u-8,x*u+textW+10,y*u+9];
    if((major||z>2.6)&&!labels.some(r=>rect[0]<r[2]&&rect[2]>r[0]&&rect[1]<r[3]&&rect[3]>r[1])){
      labels.push(rect);
      p.append(node("text",{x:8,y:4,"font-size":major?12:10,fill:"#fff2cb",stroke:"#263731","stroke-width":3,"paint-order":"stroke","stroke-linejoin":"round","font-weight":major?700:550},r.name));
    }
    group.append(p);
  }
  return group;
}
function heat(){
  const g=node("g");
  if(mode==="season"&&climate){
    const s=climate.seasons[season],k=+ $("[data-climate-view]").value,stroke=climate.stride*world.gridM/1000;
    const classes=new Map();
    for(let j=0;j<climate.height;j++)for(let i=0;i<climate.width;i++){
      const cell=s.cells[j*climate.width+i];if(!cell)continue;
      const x=i*stroke,y=H-j*stroke;
      if(k===4){
        if(i%4===1&&j%4===1){
          const [dx,dy]=[s.wind[0]*30,-s.wind[1]*30],X=x+dx,Y=y+dy;
          g.append(node("path",{...lineStyle,d:`M${x},${y}L${X},${Y}m${-dx*.25+dy*.23},${-dy*.25-dx*.23}L${X},${Y}l${-dx*.25-dy*.23},${-dy*.25+dx*.23}`,stroke:"#fef0bd","stroke-width":1.35}));
        }
        continue;
      }
      const v=cell[k], color=k===3?swatch[v]:k===0?`hsl(${Math.round((205-clamp(v+10,0,36)*5)/10)*10} 67% 54%)`:k===1?`hsl(${Math.round((62+clamp(v,0,110)*1.27)/10)*10} 56% 48%)`:`hsl(${Math.round((54-clamp(v,0,45))/8)*8} 66% 54%)`;
      if(!classes.has(color))classes.set(color,[]);
      classes.get(color).push(`M${x-stroke/2},${y-stroke/2}h${stroke}v${stroke}h-${stroke}z`);
    }
    for(const [fill,tiles] of classes)g.append(node("path",{d:tiles.join(""),fill,opacity:.61}));
  }
  if(mode==="water"&&water){
    const f=water.frames[t];
    for(let j=0;j<water.height;j++)for(let i=0;i<water.width;i++){
      const ix=j*water.width+i,h=f.h[ix],e=water.origin[0]+i*water.dx,n=water.origin[1]+(j+1)*water.dy,[x,y]=toXY([e,n]);
      const r=node("rect",{x,y,width:water.dx/1000,height:water.dy/1000,fill:h<.006?"#bbaa7e":`hsl(${203-h*42} 80% ${38+Math.min(20,16*h)}%)`,opacity:h<.006?.34:.86,"data-water-cell":ix});
      g.append(r);
      const u=f.u[ix],v=f.v[ix],m=Math.hypot(u,v);
      if(m>.075&&i%2===0&&j%2===0){
        const cx=x+.015,cy=y+.015,L=Math.min(.029,.006+m*.013),xx=cx+u/m*L,yy=cy-v/m*L;
        g.append(node("path",{...lineStyle,d:`M${cx},${cy}L${xx},${yy}`,stroke:"#e4fbff","stroke-width":1.25,"pointer-events":"none"}));
        g.append(node("circle",{cx:xx,cy:yy,r:.0026,fill:"#eefbff","pointer-events":"none"}));
      }
    }
  }
  return g;
}
function grid(){
  const g=node("g",{"pointer-events":"none"});if(!shown("grid"))return g;
  const k=zoom()<3?200:zoom()<25?50:zoom()<400?1:.1;
  for(let x=Math.max(0,Math.ceil(view.x/k)*k);x<=Math.min(W,view.x+view.w);x+=k)g.append(node("path",{...lineStyle,d:`M${x},0V${H}`,stroke:"#f3e5b4","stroke-width":.7,opacity:.35}));
  for(let y=Math.max(0,Math.ceil(view.y/k)*k);y<=Math.min(H,view.y+view.h);y+=k)g.append(node("path",{...lineStyle,d:`M0,${y}H${W}`,stroke:"#f3e5b4","stroke-width":.7,opacity:.35}));
  return g;
}
function draw(svg,i){
  svg.setAttribute("viewBox",`${view.x} ${view.y} ${view.w} ${view.h}`);
  const content=[node("image",{href:root.dataset.relief,width:W,height:H,preserveAspectRatio:"none"})];
  if(zoom()>110){
    const [x,y]=toXY([world.local.center[0]-1200,world.local.center[1]+1200]);
    content.push(node("image",{href:`${base}assets/living/alder-relief.png`,x,y,width:2.4,height:2.4}));
  }
  svg.replaceChildren(...content,heat(),grid(),recordGroups(svg,i));
  if(measured.length===2)svg.append(node("path",{...lineStyle,d:path(measured),stroke:"#fff2a5","stroke-width":2}));
  for(const point of measured){const [cx,cy]=toXY(point);svg.append(node("circle",{cx,cy,r:view.w/(svg.clientWidth||650)*4,fill:"#fff2a5"}));}
}
function redraw(){
  if(drawPending)return;
  drawPending=requestAnimationFrame(()=>{
    drawPending=null;draw(plate,era);if(compare&&mode==="history")draw(plateB,other);
    const d=scaleBar(plate.clientWidth||650,view.w*1000,95);
    const mark=html("i");mark.className="living-scale";mark.style.width=`${d.pixels}px`;
    $("[data-scale]").replaceChildren(mark,` ${d.meters>=1000?`${d.meters/1000} km`:`${d.meters} m`} · ↑ N`);
  });
}
function move(x,y,w=view.w){const h=w*H/W;view={x:clamp(x,-w*.125,W-w*.875),y:clamp(y,-h*.125,H-h*.875),w,h};redraw();}
function focus(r,w){
  if(!r?.en)return;const [x,y]=toXY(r.en),near=w??(r.footprint||r.parent==="alder-crossing"?1.1:r.id==="alder-crossing"?2.6:540);
  move(x-near/2,y-near*H/W/2,near);
}
function zoomOn(x,y,k){const w=clamp(view.w*k,.18,W),dx=(x-view.x)/view.w,dy=(y-view.y)/view.h;move(x-w*dx,y-w*H/W*dy,w);}
function report(x){$("[data-probe]").textContent=x;}
function measureAt(p){
  const key=++reading;measured=measured.length===1?[measured[0],p]:[p];redraw();
  if(measured.length===1){report("First point set; choose an endpoint.");return;}
  const [a,b]=measured, area=Math.abs((a[0]-b[0])*(a[1]-b[1]));
  const dist=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const short=`${fmt(dist/1000,3)} km · ${fmt(area/1e6,4)} km² (bounding box)`;
  report(short);
  Promise.all([dem??=json(`${base}assets/maps/heightfield.json`),local??=json(`${base}assets/living/local.json`)]).then(([field,patch])=>{
    if(key!==reading)return;
    const A=patchBed(patch,...a)??bedAt(field,...a),B=patchBed(patch,...b)??bedAt(field,...b);
    const r=profile(field,a,b);
    if(A!=null&&B!=null)report(`${short} · Δz ${fmt(B-A,1)} m${r?` · ${fmt(r.surfaceM/1000,3)} km survey surface`:""}`);
  }).catch(()=>{});
}
function pickWater(ix){
  if(!water||!Number.isInteger(ix))return;
  const {h,u,v}=water.frames[t],heading=(Math.atan2(u[ix],v[ix])*180/Math.PI+360)%360;
  report(`Cell ${ix} · depth ${fmt(h[ix],3)} m · ${fmt(Math.hypot(u[ix],v[ix]),3)} m/s${u[ix]||v[ix]?` · bearing ${fmt(heading)}°`:""}`);
}
function inspect(r,center=false){
  if(!r)return;
  selected=r.id;
  if(center&&r.en&&(!isActive(r,era)||r.footprint&&mode!=="history")){
    if(mode==="history")setEra(world.eras.findIndex((_,i)=>isActive(r,i)));
    else if(r.footprint)setMode("history");
  }
  if(center&&r.en)focus(r);
  const pane=$("[data-location-detail]");
  const sub=html("p",`${r.type} · ${r.status}${r.geometryStatus?` · geometry ${r.geometryStatus}`:""}`);sub.className="eyebrow";
  pane.replaceChildren(sub,html("h3",r.name),html("p",r.text));
  const rows={Position:r.en?`${fmt(r.en[0]/1000,3)} km E · ${fmt(r.en[1]/1000,3)} km N`:"Unplaced",
    Elevation:r.z!=null?`${fmt(r.z,2)} m to candidate datum`:null,Population:r.population,Government:r.government,Economy:r.economy,Identity:r.culture,Neighbors:r.neighbors,Defense:r.defense,Distance:r.distanceKm?`${fmt(r.distanceKm,1)} km`:null,
    Travel:r.travelHours?`${fmt(r.travelHours,1)} walking hours (scenario)`:null,Catchment:r.catchmentKm2?`${fmt(r.catchmentKm2)} km² raw-bed model`:null,Claim:r.layer==="politics"?`${fmt(world.political[era].find(x=>x.id===r.id).areaKm2)} km² in this state`:null,Footprint:r.footprint?`${r.length} × ${r.width} m`:null};
  const list=html("dl");for(const [k,v] of Object.entries(rows))if(v)list.append(html("dt",k),html("dd",v));pane.append(list);
  if(r.en)pane.append(link("Find in 3D ↗",link3D(r)),link("Share this record",`?place=${encodeURIComponent(r.id)}&era=${era}`));
  const ids=[r.parent,r.territory,...(r.related??[])].filter(id=>byId.has(id));for(const id of ids)pane.append(b(byId.get(id).name,()=>inspect(byId.get(id),true)));
  if(r.id==="alder-crossing")pane.append(b("Open runoff experiment",()=>setMode("water")));
  const note=html("p",r.provenance);pane.append(note);
  results();redraw();
}
function results(){
  const q=$("#living-search").value.trim().toLowerCase(), list=$("[data-location-results]");
  const found=q?world.records.filter(r=>`${r.name} ${r.type} ${r.status}`.toLowerCase().includes(q)):["alder-crossing","sable-march","bent-quay","stream-larchwater","inner_sea","gate"].map(id=>byId.get(id)).filter(Boolean);
  list.replaceChildren(...found.slice(0,60).map(r=>{
    const item=html("li"),button=b(r.name,()=>inspect(r,true));button.append(html("small",r.type));button.setAttribute("aria-current",String(r.id===selected));item.append(button);return item;
  }));
  if(!found.length)list.append(html("li","No matching locations."));
}
function setEra(i){
  era=clamp(i,0,world.eras.length-1);
  if(mode==="history")savedEra=era;
  const now=world.eras[era];time.value=era;time.setAttribute("aria-valuetext",now.name);
  $("[data-caption=a]").textContent=mode==="history"?now.name:({physical:"Physical geography",political:"Territorial claims",season:"Seasonal sensitivity",water:"Runoff plot"})[mode];
  $("[data-caption=b]").textContent=world.eras[other].name;
  $("#era-output").textContent=now.name;$("[data-era-note]").textContent=now.note;
  $("[data-era-places]").replaceChildren(...now.places.map(id=>byId.get(id)).filter(Boolean).map(r=>b(r.name,()=>inspect(r,true))));
  $$("[data-era-ticks] button").forEach((x,k)=>x.setAttribute("aria-current",String(era===k)));
  if(selected&&mode==="history")inspect(byId.get(selected),false);
  redraw();
}
function paintEnvironment(){
  if(mode==="season"&&climate){
    const s=climate.seasons[season],k=+$("[data-climate-view]").value;
    $("#season-output").textContent=s.name;$("#season-slider").setAttribute("aria-valuetext",s.name);
    $("[data-legend]").textContent=["Cool blue → warm red","Ochre (drier) → blue (wetter)","Pale yellow → orange, rising evaporative demand","Woodland green · grassland lime/ochre · alpine stone","Arrows: prescribed sensitivity directions, not winds solved by physics"][k];
    $("[data-season-note]").textContent=`${s.name} · west-to-east moisture experiment, with terrain lift and rain shadow. Relative phase only; no assumed year length.`;
  }
  if(mode==="water"&&water){
    const f=water.frames[t];$("#water-output").textContent=`${f.t} s`;$("#water-slider").value=t;
    $("[data-legend]").textContent="Blue: water depth · white vectors: calculated flow · tap a cell";
    $("[data-water-note]").textContent=`${fmt(f.volumeM3,2)} m³ stored · ${fmt(f.sourceM3,2)} m³ rain added · CFL ${f.cfl.toFixed(3)}. 30 m cells, closed sides, synthetic g = ${water.gravity} m/s².`;
  }
  redraw();
}
function stop(){clearInterval(timer);timer=undefined;for(const [sel,label] of [["[data-season-play]","Play cycle"],["[data-water-play]","Play water"]])$(sel).textContent=label;}
function setMode(name){
  stop();mode=name;report("");measured=[];reading++;
  for(const x of $$("[data-lmode]"))x.setAttribute("aria-pressed",String(x.dataset.lmode===name));
  for(const x of $$("[data-time]"))x.hidden=x.dataset.time!==name;
  $("[data-comparison]").hidden=!(compare&&name==="history");
  $("[data-legend]").textContent={physical:"Relief · registry landforms · western sample streams",political:"Colored travel-cost claims · blank = not assigned",history:"◈ Seats · dotted roads · colored claim areas",season:"Loading seasonal fields…",water:"Loading calculated water…"}[name];
  if(name==="water"){
    focus(byId.get("alder-crossing"),1.21);
    if(!water)json(`${base}assets/living/water.json`).then(x=>{water=x;paintEnvironment();}).catch(()=>{$("[data-water-note]").textContent="The numerical water asset did not load.";});
  }else if(name==="season"){
    if(zoom()>8)view={...extent};
    if(!climate)json(`${base}assets/living/climate.json`).then(x=>{climate=x;paintEnvironment();}).catch(()=>{$("[data-season-note]").textContent="The climate asset did not load.";});
  }
  setEra(name==="history"?savedEra:world.eras.length-1);paintEnvironment();
}
for(const svg of [plate,plateB]){
  const pointers=new Map();let dragged=false;
  const xy=(x,y)=>{const r=svg.getBoundingClientRect();return [view.x+(x-r.left)/r.width*view.w,view.y+(y-r.top)/r.height*view.h];};
  svg.addEventListener("wheel",e=>{e.preventDefault();zoomOn(...xy(e.clientX,e.clientY),e.deltaY>0?1.16:.86);},{passive:false});
  svg.addEventListener("contextmenu",e=>e.preventDefault());
  svg.addEventListener("pointerdown",e=>{
    if(!pointers.size)dragged=false;else dragged=true;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,target:e.target,sx:e.clientX,sy:e.clientY});
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove",e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const next={...prev,x:e.clientX,y:e.clientY};pointers.set(e.pointerId,next);
    if(pointers.size===2){
      const pair=[...pointers.entries()].find(([key])=>key!==e.pointerId)[1];
      const a=Math.hypot(prev.x-pair.x,prev.y-pair.y),b=Math.hypot(next.x-pair.x,next.y-pair.y);
      if(a>5&&b>5)zoomOn(...xy((next.x+pair.x)/2,(next.y+pair.y)/2),a/b);
    }else if(dragged||Math.hypot(next.x-next.sx,next.y-next.sy)>4){
      dragged=true;const [a,b]=xy(prev.x,prev.y),[c,d]=xy(next.x,next.y);move(view.x+a-c,view.y+b-d);
    }
  });
  svg.addEventListener("pointerup",e=>{
    const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
    if(!p||dragged||pointers.size)return;
    if(measure){measureAt(toEN(...xy(e.clientX,e.clientY)));return;}
    const target=p.target.closest("[data-id],[data-water-cell]");
    if(target?.dataset.waterCell!=null){pickWater(+target.dataset.waterCell);return;}
    if(target?.dataset.id)inspect(byId.get(target.dataset.id));
  });
  svg.addEventListener("pointercancel",e=>pointers.delete(e.pointerId));
  svg.addEventListener("keydown",e=>{
    if(e.key==="Enter"){
      const id=e.target.closest("[data-id]")?.dataset.id;if(id)inspect(byId.get(id));else if(measure)measureAt(toEN(view.x+view.w/2,view.y+view.h/2));return;
    }
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(e.key))return;e.preventDefault();
    if(e.key.startsWith("Arrow"))move(view.x+({ArrowLeft:-.12,ArrowRight:.12}[e.key]??0)*view.w,view.y+({ArrowUp:-.12,ArrowDown:.12}[e.key]??0)*view.h);
    else zoomOn(view.x+view.w/2,view.y+view.h/2,e.key==="-"?1.25:.8);
  });
}
new ResizeObserver(redraw).observe($(".living-maps"));
time.addEventListener("input",()=>{stop();setEra(+time.value);});
world.eras.forEach((e,i)=>{
  const tick=b(i+1,()=>{stop();setEra(i);});tick.setAttribute("aria-label",`Era ${i+1}: ${e.name}`);tick.title=e.name;$("[data-era-ticks]").append(tick);
  const opt=html("option",e.name);opt.value=i;$("[data-other-era]").append(opt);
});
$("[data-other-era]").value=other;
$("[data-other-era]").addEventListener("change",e=>{other=+e.target.value;setEra(era);});
$("[data-compare]").addEventListener("change",e=>{compare=e.target.checked;$("[data-compare-pick]").hidden=!compare;$("[data-comparison]").hidden=!compare;redraw();});
for(const x of $$("[data-lmode]"))x.addEventListener("click",()=>setMode(x.dataset.lmode));
for(const x of $$("[data-play]"))x.addEventListener("click",()=>{
  stop();const c=x.dataset.play;if(c==="pause")return;
  if(c==="rewind"||c==="end"){setEra(c==="rewind"?0:world.eras.length-1);return;}
  const d=c==="reverse"?-1:1;
  if(era+d<0||era+d>=world.eras.length)setEra(d>0?0:world.eras.length-1);
  timer=setInterval(()=>{if(era+d<0||era+d>=world.eras.length)stop();else setEra(era+d);},1500/(+$("[data-speed]").value));
});
for(const x of $$("[data-nav]"))x.addEventListener("click",()=>{
  const k=x.dataset.nav;
  if(k==="measure"){measure=!measure;x.setAttribute("aria-pressed",String(measure));reading++;measured=[];report(measure?"Select two points.":"");redraw();}
  else if(k==="reset"){view={...extent};redraw();}
  else if(k==="local"){if(mode!=="history"&&mode!=="political")setMode("history");inspect(byId.get("alder-crossing"),true);}
  else zoomOn(view.x+view.w/2,view.y+view.h/2,k==="in"?.7:1.43);
});
layers.forEach(x=>x.addEventListener("change",redraw));
$("#living-search").addEventListener("input",results);
for(const x of $$("[data-location]"))x.addEventListener("click",e=>{e.preventDefault();inspect(byId.get(x.dataset.location),true);$("[data-location-detail]").scrollIntoView({block:"nearest"});});
$("#season-slider").addEventListener("input",e=>{stop();season=+e.target.value;paintEnvironment();});
$("[data-climate-view]").addEventListener("change",paintEnvironment);
$("[data-season-play]").addEventListener("click",e=>{if(timer){stop();return;}e.target.textContent="Pause cycle";timer=setInterval(()=>{season=(season+1)%4;$("#season-slider").value=season;paintEnvironment();},1050);});
$("#water-slider").addEventListener("input",e=>{stop();t=+e.target.value;report("");paintEnvironment();});
$("[data-water-play]").addEventListener("click",e=>{
  if(timer){stop();return;}if(!water)return;
  if(t>=water.frames.length-1)t=0;e.target.textContent="Pause water";
  timer=setInterval(()=>{if(t>=water.frames.length-1){stop();return;}t++;paintEnvironment();},170);
});
$("[data-water-reset]").addEventListener("click",()=>{stop();t=0;report("");paintEnvironment();});
if(arg.has("era")&&Number.isInteger(+arg.get("era")))setEra(+arg.get("era"));else setEra(era);
if(byId.has(arg.get("place")))inspect(byId.get(arg.get("place")),true);else results();
if(["political","physical","season","water"].includes(arg.get("mode")))setMode(arg.get("mode"));
