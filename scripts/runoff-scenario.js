const {parseArgs}=require("node:util");
const {bucket}=require("./lib/drainage.js");
const report=require("../_site/assets/maps/candidate-metrics.json");
const args=parseArgs({options:Object.fromEntries(["rain","evaporation","infiltration","storage","seconds","initial"].map(k=>[k,{type:"string"}]))}).values;
const f=report.runoffFixture;
const scenario={
  rainMm:Number(args.rain??f.rainMm),evaporationMm:Number(args.evaporation??f.evaporationMm),
  infiltrationMm:Number(args.infiltration??f.infiltrationMm),surfaceStorageMm:Number(args.storage??f.surfaceStorageMm),
  durationS:Number(args.seconds??f.durationS)
};
const initialMm=Number(args.initial??0);
console.log(JSON.stringify({id:report.id,status:"SYNTHETIC_SCENARIO_NOT_WORLD_CLIMATE",scenario,initialMm,
  receivingAreas:report.targets.map(t=>({id:t.id,name:t.name,areaM2:t.areaM2,...bucket(scenario,t.areaM2,initialMm)}))},null,2));
