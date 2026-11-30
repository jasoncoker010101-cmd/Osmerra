const { entries } = require("./records");
const { createHash } = require("node:crypto");
const editions = require("./libraryEditions");
const discoveries = require("./libraryDiscoveries");
const cartography = require("./cartography");
const bySlug = new Map(entries.map(entry => [entry.slug, entry]));

const sections = [
  { id: "geography", title: "Geography & Atlas", location: "West gallery", color: "#3b5645" },
  { id: "bestiary", title: "The Bestiary", location: "East gallery", color: "#65383d" },
  { id: "history", title: "History & Civilizations", location: "Northwest alcove", color: "#633a31" },
  { id: "peoples", title: "Peoples & Cultures", location: "Northeast alcove", color: "#36585a" },
  { id: "magic", title: "Magic & Knowledge", location: "North central alcove", color: "#303f62" },
  { id: "archives", title: "Upper Archives", location: "North balcony", color: "#584963" }
];

// This is a shelf manifest, not a lore database. The chapter bodies and all statuses
// come from the same parser used by the existing Lore Library.
const manifest = [
  ["geography","continental-records","The Great Continent","Land, coastline and the regional foundations of the atlas.",0,0,
    ["great-continent-and-eastern-ocean","old-lands-and-the-gate-division","northern-ridges"]],
  ["geography","waterways","Rivers & Waterways","An estuary, seasonal floods and the snowmelt hypothesis.",1,0,
    ["northern-river-estuary-character","northern-river-four-stage-flood-cycle","snowmelt-dependency"]],
  ["bestiary","creature-records","Creature & Evolution Records","River-margin animals and a separate story case.",0,0,
    ["northern-river-reedstitchers","magic-creatures-and-evolution-system"]],
  ["bestiary","non-person-bearers","Potential Magic Bearers","A source record on possibilities, not a species registry.",1,0,
    ["potential-non-person-magic-bearers"]],
  ["history","ancient-history","Cosmology & Ancient History","Historical evidence and the limits of the earlier-world model.",0,0,
    ["cosmology-and-ancient-history","earlier-world-connectivity-model"]],
  ["peoples","regional-societies","Peoples & Regional Societies","Northern Shore customs and the limits of the wider social record.",0,0,
    ["politics-cultures-history-and-regional-societies","northern-shore-mutual-carry"]],
  ["peoples","coastal-settlements","Coastal Settlements","Selected documented ports and their geographic context.",1,0,
    ["northern-river-port-and-side-basin","eastern-anchorage"]],
  ["magic","forms-of-magic","Innate & Learned Magic","The established distinction and the unresolved mechanisms.",0,0,
    ["magic-innate-and-learned-forms","potential-non-person-magic-bearers"]],
  ["magic","reference-form","The Reference Form","The source record behind the instinctive gloss.",1,0,
    ["instinctive-reference-form-phenomenon"]],
  ["archives","coastal-proposals","Coastal Planning Papers","Working distances and proposals that remain open to revision.",0,0,
    ["provisional-coastal-distances","alternative-bay-spacing-reconciliation","eastern-shore-allocation-and-orientation"]],
  ["history","western-ledgers-chronicle","The Western Ledgers Chronicle","Three political systems, their historical turning points, and the communities that remember them.",1,0,
    ["western-ledgers-sable-march","western-ledgers-amber-crown","western-ledgers-stillwater-league",
     "western-ledgers-alenren-meeting-and-the-killing-of-eren-ii","western-ledgers-varkelan-crown-and-march-compact",
     "western-ledgers-treaty-of-witnesses","western-ledgers-charter-of-measures","western-ledgers-first-berth-accord",
     "western-ledgers-broken-charter-and-high-cairn-reopening","western-ledgers-merethan-succession-of-sera-i"]]
];

const books = manifest.map(([section,id,title,description,caseIndex,slot,slugs]) => {
  const shelf = sections.find(item => item.id === section);
  const sources = slugs.map(slug => {
    if (!bySlug.has(slug)) throw new Error(`Grand Library ${id}: missing Bible entry ${slug}`);
    return bySlug.get(slug);
  });
  const [subtitle,preface,ending,relatedBook]=editions.books[id];
  return { id, section, title, description, edition:{subtitle,preface,ending,relatedBook}, caseIndex, slot, shelfId: `${section}-${caseIndex+1}`,
    coverStyle: "gilt leather", coverColor: shelf.color, location: shelf.location, sectionTitle: shelf.title,
    statuses: [...new Set(sources.map(entry => entry.status))], entries: sources };
});
const sourceKey=e=>createHash("sha256").update(e.status+"\n"+e.bodyMarkdown).digest("hex").slice(0,16);
const [xmin,ymin,xmax,ymax]=cartography.plate.bounds;
const exhibit={status:"PROPOSAL",places:cartography.list.filter(p=>p.at).map(p=>({
  id:p.id,name:p.name,position:[(p.at[0]-xmin)/(xmax-xmin),(ymax-p.at[1])/(ymax-ymin)],
  status:p.status,geometry:p.geometry_status??"PROPOSAL",url:`..${p.url.replace("/#","/index.html#")}`
}))};
module.exports = { sections, books, chapters:editions.chapters, sourceKey,exhibit,
  discoveries: discoveries.map(d=>{
    if(d.kind==="experience")return d;
    const e=bySlug.get(d.source);
    if(!e||!editions.chapters[e.slug])throw new Error(`Missing discovery source ${d.source}`);
    const current=e.status===d.status&&sourceKey(e)===editions.chapters[e.slug][0];
    return {...d,current,status:e.status,url:`../lore/${e.category}/index.html#${e.slug}`,
      ...(!current?{label:"AWAITING EDITORIAL REVIEW",note:"The underlying record has changed. Consult the current record rather than this exhibit."}:{})};
  }) };
