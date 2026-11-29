const atlas = document.querySelector("[data-atlas]");
if (atlas) {
  const [xmin,ymin,xmax,ymax]=atlas.dataset.bounds.split(",").map(Number);
  const chart=atlas.querySelector(".chart-window"), paper=atlas.querySelector(".chart-paper");
  const marks=[...atlas.querySelectorAll("[data-map-target]")], leaders=atlas.querySelector(".chart-leaders");
  const search=atlas.querySelector("input"), choices=[...atlas.querySelectorAll(".map-results li")];
  const templates=document.querySelector("#feature-records").content;
  const detail=atlas.querySelector(".feature-detail");
  const notice=atlas.querySelector("[data-chart-note]"), modeButton=atlas.querySelector("[data-point-mode]");
  const catchmentKey=atlas.querySelector("[data-catchment-key]");
  let scale=1,x=0,y=0,dragged=false, gesture;
  let measure=false,extra="";
  const pointers=new Map();
  const pos=at=>{const [a,b]=at.split(",").map(Number);return [(a-xmin)/(xmax-xmin),(ymax-b)/(ymax-ymin)];};
  for (const m of marks) {
    const [a,b]=pos(m.dataset.at),[c,d]=pos(m.dataset.label||m.dataset.at);
    m.style.left=`${100*c}%`;m.style.top=`${100*d}%`;
    if(m.dataset.label){
      const line=document.createElementNS("http://www.w3.org/2000/svg","line");
      for(const [name,value] of Object.entries({x1:1000*a,y1:1000*b,x2:1000*c,y2:1000*d,"data-tier":m.dataset.tier}))line.setAttribute(name,value);
      leaders.append(line);
    }
  }
  function render(){
    const w=chart.clientWidth,h=chart.clientHeight;
    const ratio=(xmax-xmin)/(ymax-ymin), bw=Math.min(w,h*ratio),bh=bw/ratio;
    const W=bw*scale,H=bh*scale;
    x=Math.max(-Math.max(0,(W-w)/2),Math.min(Math.max(0,(W-w)/2),x));
    y=Math.max(-Math.max(0,(H-h)/2),Math.min(Math.max(0,(H-h)/2),y));
    Object.assign(paper.style,{width:`${W}px`,height:`${H}px`,left:`${(w-W)/2+x}px`,top:`${(h-H)/2+y}px`});
    chart.classList.toggle("close-view",scale>1.55 || w>720);
    chart.classList.toggle("compact-view",w<530 && scale<1.25);
  }
  function zoom(next,px=chart.clientWidth/2,py=chart.clientHeight/2, deltaX=0, deltaY=0){
    const k=Math.max(1,Math.min(5,next)); const r=k/scale;
    x=(x+chart.clientWidth/2-px)*r-chart.clientWidth/2+px+deltaX;
    y=(y+chart.clientHeight/2-py)*r-chart.clientHeight/2+py+deltaY;
    scale=k;render();
  }
  function select(id,move){
    const target=[...templates.children].find(n=>n.dataset.detail===id);
    if(!target)return;
    for(const b of atlas.querySelectorAll(".map-results button, .chart-marker")) {
      const active=b.dataset.feature===id||b.dataset.mapTarget===id;
      b.setAttribute("aria-pressed",String(active));
    }
    detail.replaceChildren(target.cloneNode(true));
    const mark=marks.find(m=>m.dataset.mapTarget===id);
    if(mark&&move){
      scale=Math.max(1.7,scale);render();
      const [a,b]=pos(mark.dataset.at);
      x=(.5-a)*paper.clientWidth;y=(.5-b)*paper.clientHeight;render();
    }
  }
  function sample(px,py){
    const r=paper.getBoundingClientRect(),u=(px-r.left)/r.width,v=(py-r.top)/r.height;
    if(u<0||u>1||v<0||v>1)return;
    const meters=+chart.dataset.extent/(xmax-xmin);
    document.dispatchEvent(new CustomEvent("foundation-point",{detail:[(xmin+u*(xmax-xmin))*meters,(ymax-v*(ymax-ymin))*meters]}));
    notice.hidden=false;notice.textContent="Point recorded. Pick a second point for a profile, or view measurements below the map.";
  }
  function layer(mode){
    extra=mode===extra?"":mode;
    for(const button of atlas.querySelectorAll("[data-extra-layer]"))button.setAttribute("aria-pressed",String(extra===button.dataset.extraLayer));
    for(const image of chart.querySelectorAll("[data-model-layer]")){
      const active=extra===image.dataset.modelLayer;
      if(active&&!image.src)image.src=image.dataset.src;
      image.hidden=!active;
    }
    catchmentKey.hidden=extra!=="drainage";
    note();
  }
  function note(){
    notice.hidden=!measure&&!extra;
    notice.textContent=measure?"Pick a point on the map. Use Enter to sample the center with a keyboard."
      :extra==="drainage"?"Colors show anonymous drainage destinations, not named watersheds or surveyed divides."
      :extra==="bathymetry"?"Paler water is shallower. Depth shading and 250 m depth bands are provisional; use Measure for a value.":"";
  }
  chart.addEventListener("click",e=>{
    if(!measure||dragged)return;
    e.stopPropagation();sample(e.clientX,e.clientY);
  });
  atlas.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.zoom==="reset"){scale=1;x=0;y=0;render();}
    if(b===modeButton){
      measure=!measure;b.setAttribute("aria-pressed",String(measure));
      chart.classList.toggle("point-mode",measure);note();
    }
    if(b.dataset.extraLayer)layer(b.dataset.extraLayer);
    if(b.dataset.zoom==="in")zoom(scale*1.38);
    if(b.dataset.zoom==="out")zoom(scale/1.38);
    if(b.dataset.layer){
      const visible=b.getAttribute("aria-pressed")==="true";
      b.setAttribute("aria-pressed",String(!visible));
      if(b.dataset.layer==="relief"&&visible){
        const flat=chart.querySelector(".chart-flat");
        if(!flat.src)flat.src=flat.dataset.image;
        flat.hidden=false;
      }
      chart.classList.toggle(`no-${b.dataset.layer}`,visible);
      if(b.dataset.layer==="relief"&&extra)layer(extra);
    }
    if(b.dataset.mapTarget&&!dragged)select(b.dataset.mapTarget,false);
    if(b.dataset.feature)select(b.dataset.feature,true);
  });
  search.addEventListener("input",()=>{
    const q=search.value.trim().toLocaleLowerCase();
    for(const node of choices)node.hidden=!node.firstElementChild.textContent.trim().toLocaleLowerCase().includes(q);
    atlas.querySelector(".feature-empty").hidden=choices.some(node=>!node.hidden);
  });
  chart.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const box=chart.getBoundingClientRect();zoom(scale*(e.deltaY<0?1.18:1/1.18),e.clientX-box.left,e.clientY-box.top);},{passive:false});
  chart.addEventListener("keydown",e=>{
    if(e.target!==chart)return;
    if(["+","=","-"].includes(e.key)){e.preventDefault();zoom(scale*(e.key==="-"?1/1.38:1.38));}
    const d={ArrowLeft:[32,0],ArrowRight:[-32,0],ArrowUp:[0,32],ArrowDown:[0,-32]}[e.key];
    if(d){e.preventDefault();x+=d[0];y+=d[1];render();}
    if(e.key==="Enter"&&measure){
      e.preventDefault();const r=chart.getBoundingClientRect();sample(r.left+r.width/2,r.top+r.height/2);
    }
  });
  function metrics(){
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:Math.hypot(a.x-b.x,a.y-b.y)}:a;
  }
  chart.addEventListener("pointerdown",e=>{
    const marker=e.target.closest("button");
    if(e.button!==0||(marker&&e.pointerType!=="touch"))return;
    // Touch pointers already capture to their initial target. Keep marker taps
    // clickable while still letting two fingers start a pinch on their labels.
    if(!marker)chart.setPointerCapture(e.pointerId);
    if(!pointers.size)dragged=false;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=metrics();
  });
  chart.addEventListener("pointermove",e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const next=metrics(),box=chart.getBoundingClientRect();
    if(!dragged&&!next.len&&Math.hypot(next.x-gesture.x,next.y-gesture.y)<4)return;
    if(next.len&&gesture.len)zoom(scale*next.len/gesture.len,gesture.x-box.left,gesture.y-box.top,next.x-gesture.x,next.y-gesture.y);
    else{x+=next.x-gesture.x;y+=next.y-gesture.y;render();}
    dragged=true;gesture=next;
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"])chart.addEventListener(event,e=>{pointers.delete(e.pointerId);gesture=metrics();setTimeout(()=>{dragged=false;},0);});
  new ResizeObserver(render).observe(chart);
  render();
}
