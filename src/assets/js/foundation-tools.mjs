import {frame,terrainAt,profile,scaleBar,encodePoint} from "./terrain-math.mjs";

const root=document.querySelector("[data-foundation]");
if(root){
  const select=s=>root.querySelector(s);
  const form=select("[data-probe-form]"), summary=select("[data-probe-summary]");
  const chart=document.querySelector(".chart-window"),paper=chart?.querySelector(".chart-paper");
  const metricUrl=new URL("candidate-metrics.json",new URL(root.dataset.bed,document.baseURI));
  const fetchData=async url=>{
    const r=await fetch(url);if(!r.ok)throw Error(`Model data unavailable (${r.status})`);return r;
  };
  const fieldPromise=()=>bedRequest??=(fetchData(root.dataset.bed).then(r=>r.json()).catch(e=>{bedRequest=null;throw e;}));
  const metricPromise=()=>metricsRequest??=fetchData(metricUrl).then(r=>r.json());
  let bedRequest,metricsRequest,flowRequest,anchors=[],current,version=0;
  const number=(x,d=0)=>x.toLocaleString(undefined,{maximumFractionDigits:d});
  const km=(x,d=1)=>number(x/1000,d)+" km";
  const maps=select("[data-other-map]");
  const other=maps.getAttribute("href");
  const drainage=select("[data-drainage-output]"),drainButton=select("[data-drainage-sample]");
  function renderLine(f){
    const line=paper?.querySelector("[data-measure-line]");
    if(!line)return;
    const points=anchors.map(p=>f.enToUV(...p).map(x=>x*1000).join(","));
    line.setAttribute("points",points.join(" "));
    paper.querySelectorAll("[data-measure-dot]").forEach((dot,i)=>{
      dot.style.display=points[i]?"":"none";
      if(points[i]){const [x,y]=points[i].split(",");dot.setAttribute("cx",x);dot.setAttribute("cy",y);}
    });
  }
  async function sample(e,n,{plot=true}={}){
    const token=++version;
    try{
      const f=await fieldPromise();
      if(token!==version)return;
      const coords=frame(f), z=terrainAt(f,e,n,coords);
      if(!z){
        summary.textContent="That coordinate is outside the candidate model.";
        current=null;drainage.hidden=drainButton.hidden=maps.hidden=true;
        return;
      }
      const p=[e,n];current=p;
      form.elements.east.value=(e/1000).toFixed(3);
      form.elements.north.value=(n/1000).toFixed(3);
      if(plot)anchors=anchors.length===2?[p]:[...anchors,p];
      summary.textContent=`E ${km(e,3)} · N ${km(n,3)} · ${number(Math.abs(z.z))} m ${z.z<0?"below":"above"} datum`
        +(z.slopeDeg===null?" · derivatives unavailable at grid edge.":` · slope ${number(z.slopeDeg,2)}°${z.aspectDeg===null?"":` · downslope bearing ${number(z.aspectDeg,1)}°`} · curvature ${z.curvature.toExponential(2)} m⁻¹.`);
      drainage.hidden=true;drainButton.hidden=false;
      maps.href=`${other}?${encodePoint(p)}`;maps.hidden=false;
      const profileBox=select("[data-profile-details]");
      profileBox.hidden=anchors.length!==2;
      renderLine(coords);
      if(anchors.length===2){
        const r=profile(f,...anchors,coords);
        select("[data-profile-summary]").textContent=`Plan distance ${km(r.horizontalM,3)} · terrain distance ${km(r.surfaceM,3)} · relief ${number(r.reliefM)} m · maximum depth below endpoint chord ${number(r.troughDepthM)} m.`;
        const lo=Math.min(0,...r.points.map(p=>p.z)),hi=Math.max(0,...r.points.map(p=>p.z));
        const yp=z=>106-100*(z-lo)/Math.max(1,hi-lo);
        select("[data-profile-line]").setAttribute("points",r.points.map(p=>`${p.m/(r.horizontalM||1)*340},${yp(p.z)}`).join(" "));
        const zero=select("[data-profile-zero]");zero.setAttribute("y1",yp(0));zero.setAttribute("y2",yp(0));
      }
    }catch{if(token===version)summary.textContent="Terrain samples are unavailable. The rendered plates remain usable.";}
  }
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const a=form.elements.east.valueAsNumber,b=form.elements.north.valueAsNumber;
    if(Number.isFinite(a)&&Number.isFinite(b))sample(a*1000,b*1000);
  });
  document.addEventListener("foundation-point",e=>sample(e.detail[0],e.detail[1]));
  select("[data-profile-clear]").addEventListener("click",async()=>{
    ++version;anchors=[];current=null;select("[data-profile-details]").hidden=true;
    drainage.hidden=drainButton.hidden=maps.hidden=true;
    if(bedRequest)try{renderLine(frame(await bedRequest));}catch{}
    summary.textContent="Profile cleared. Sample a point to start again.";
  });
  drainButton.addEventListener("click",async()=>{
    if(!current)return;
    const token=version;drainage.hidden=false;drainage.textContent="Loading the computational catchment…";
    try{
      const [f,meta,raw]=await Promise.all([fieldPromise(),metricPromise(),flowRequest??=fetchData(new URL("candidate-drainage.bin",metricUrl)).then(r=>r.arrayBuffer()).catch(e=>{flowRequest=null;throw e;})]);
      if(token!==version)return;
      const coords=frame(f),[i,j]=coords.enToGrid(...current).map(Math.round),d=new DataView(raw);
      const k=(j*(f.nx+1)+i)*meta.binary.bytesPerSample;
      const id=d.getUint8(k+16),c=d.getUint32(k+8,true),g=d.getFloat32(k+12,true);
      const group=meta.targets.find(t=>t.id===id);
      drainage.textContent=group?`Nearest grid sample drains to ${group.name}. Contributing area: ${number(c*coords.dx*coords.dy/1e6)} km². Conditioned downhill grade: ${number(g*100,3)}%. This is not a named river or verified catchment.`:"The nearest grid sample is wet. Dry-land routing ends at the shoreline.";
    }catch{if(token===version)drainage.textContent="The computational drainage grid is unavailable.";}
  });
  if(chart){
    const bar=chart.querySelector("[data-scale-bar]");
    const drawScale=()=>{
      const w=paper.getBoundingClientRect().width;
      if(w<1)return;
      const r=scaleBar(w,+chart.dataset.extent,chart.clientWidth<460?75:112);
      bar.style.setProperty("--scale-width",`${r.pixels}px`);
      bar.textContent=`${km(r.meters)} · candidate`;
    };
    new ResizeObserver(drawScale).observe(paper);
    drawScale();
  }
  root.querySelector("details").addEventListener("toggle",async e=>{
    if(!e.target.open)return;
    try{
      const m=await metricPromise();
      select("[data-metrics]").textContent=`${number(m.widthM/1000)} × ${number(m.heightM/1000)} km model window; ${km(m.dxM)} fine grid; ${number(m.metrics.landAreaM2/1e6)} km² plan land area; ${km(m.metrics.exteriorCoastM)} exterior coastline at fine resolution. Coast length changes with grid spacing.`;
    }catch{select("[data-metrics]").textContent="The generated metrics could not be loaded.";}
  });
  const params=new URLSearchParams(location.search);
  if(params.has("e")&&params.has("n")){
    const e=Number(params.get("e")),n=Number(params.get("n"));
    if(Number.isFinite(e)&&Number.isFinite(n))sample(e,n);
  }
}
