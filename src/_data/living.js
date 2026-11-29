const fs=require("node:fs");
module.exports=()=>JSON.parse(fs.readFileSync("_site/assets/living/world.json","utf8"));
