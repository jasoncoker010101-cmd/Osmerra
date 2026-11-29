import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {canStep, landing, stairCenters, stairFoot, upperY, shelfPosition, spawn} from "../src/assets/js/grand-library/plan.mjs";
import {bookPose,damp} from "../src/assets/js/grand-library/animation.mjs";

const require=createRequire(import.meta.url);
const {entries}=require("../src/_data/records.js");
const read=path=>readFileSync(new URL(`../_site/${path}`,import.meta.url),"utf8");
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
const landingPage=read("lore/index.html");
assert(landingPage.includes("/Osmerra/grand-library/"));
assert(route.includes('href="../index.html"'));
assert.equal(library.sections.length,6);
const allIds=new Set(), slots=new Set();
for(const book of library.books){
  assert(!allIds.has(book.id)&&!slots.has(book.shelfId));
  allIds.add(book.id);slots.add(book.shelfId);
  const pos=shelfPosition(book.section,book.caseIndex);
  assert(Math.abs(pos.x)<18&&Math.abs(pos.z)<15);
  assert(book.chapters.length>0);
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
  }
}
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
