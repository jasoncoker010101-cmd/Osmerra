// Visitor simulation only. These are not Osmerra's climate or calendar.
const mix=(a,b,t)=>a+(b-a)*t;
const fraction=n=>((n%1)+1)%1;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const hourRate={gentle:24/840,normal:24/420,fast:24/168};
export const weatherProfiles={
  auto:null,clear:[.10,0,0,.29],clouds:[.74,0,.06,.53],
  drizzle:[.82,.35,.13,.46],rain:[.99,.93,.52,.84],mist:[.51,0,.91,.16]
};
const patterns=[
  [[0,"clear"],[32,"clouds"],[84,"drizzle"],[136,"rain"],[184,"mist"],[230,"clear"],[290,"clear"]],
  [[0,"clear"],[47,"mist"],[122,"clear"],[197,"clouds"],[248,"clear"],[290,"clear"]],
  [[0,"clear"],[59,"clouds"],[112,"drizzle"],[151,"clouds"],[232,"clear"],[290,"clear"]]
];
function forecast(t){
  const fronts=patterns[Math.floor(t/290)%patterns.length];
  t=fraction(t/290)*290;
  const i=fronts.findIndex(([at])=>at>t),[a,from]=fronts[i-1],[b,to]=fronts[i];
  const w=smooth(.23,.94,(t-a)/(b-a));
  return {name:w<.5?from:to,values:weatherProfiles[from].map((n,j)=>mix(n,weatherProfiles[to][j],w))};
}
export function dayState(hour){
  hour=fraction(hour/24)*24;
  const az=(hour-6)*Math.PI/12,alt=Math.sin(az);
  return {hour,period:hour<5.5?"Night":hour<10?"Morning":hour<13.5?"Midday":hour<17.5?"Afternoon":hour<20?"Evening":"Night",
    daylight:smooth(-.20,.37,alt),twilight:1-smooth(.03,.49,Math.abs(alt)),
    lamps:1-smooth(-.13,.27,alt),sun:[.88*Math.cos(az),.77*alt,.45]};
}
export const clockPresets={morning:7.5,midday:12,afternoon:15,evening:18.2,night:22};
export const weatherLabels={clear:"Clear",clouds:"Cloudy",drizzle:"Light rain",rain:"Heavy rain",mist:"Mist"};
export function createWorldClock(){
  let hour=10.4,time=0,cloud=.10,rain=0,mist=0,wind=.29,wet=0,windTime=0;
  function step(dt,rate,weather,active){
    if(active){hour=fraction((hour+dt*(hourRate[rate]||0))/24)*24;time+=dt;windTime+=dt;}
    const next=weatherProfiles[weather]?{name:weather,values:weatherProfiles[weather]}:forecast(time);
    const settle=1-Math.exp(-dt*.55),[c,r,m,w]=next.values;
    cloud=mix(cloud,c,settle);rain=mix(rain,r,settle);mist=mix(mist,m,settle);wind=mix(wind,w,settle);
    wet=mix(wet,Math.min(1,rain*1.8),1-Math.exp(-dt*(rain>.12?.095:.022)));
    const gust=Math.min(1,wind*(.72+.19*Math.sin(windTime*.44)+.42*((1+Math.sin(windTime*.15+.4))*.5)**7));
    return {...dayState(hour),weather:next.name,cloud,rain,mist,wet,wind:gust,dir:.30+.47*Math.sin(windTime*.12)+.12*Math.sin(windTime*.61)};
  }
  return {step,setHour(value){if(Number.isFinite(value))hour=fraction(value/24)*24;}};
}
