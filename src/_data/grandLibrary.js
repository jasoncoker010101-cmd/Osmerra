const { entries } = require("./records");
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
  ["bestiary","creature-records","Creature & Evolution Records","The recovered story case and what it does not establish.",0,0,
    ["magic-creatures-and-evolution-system"]],
  ["bestiary","non-person-bearers","Potential Magic Bearers","A source record on possibilities, not a species registry.",1,0,
    ["potential-non-person-magic-bearers"]],
  ["history","ancient-history","Cosmology & Ancient History","Historical evidence and the limits of the earlier-world model.",0,0,
    ["cosmology-and-ancient-history","earlier-world-connectivity-model"]],
  ["peoples","regional-societies","Peoples & Regional Societies","Open questions on cultures, politics and regional societies.",0,0,
    ["politics-cultures-history-and-regional-societies"]],
  ["peoples","coastal-settlements","Coastal Settlements","Selected documented ports and their geographic context.",1,0,
    ["northern-river-port-and-side-basin","eastern-anchorage"]],
  ["magic","forms-of-magic","Innate & Learned Magic","The established distinction and the unresolved mechanisms.",0,0,
    ["magic-innate-and-learned-forms","potential-non-person-magic-bearers"]],
  ["magic","reference-form","The Reference Form","The source record behind the instinctive gloss.",1,0,
    ["instinctive-reference-form-phenomenon"]],
  ["archives","coastal-proposals","Coastal Planning Papers","Working distances and proposals that remain open to revision.",0,0,
    ["provisional-coastal-distances","alternative-bay-spacing-reconciliation","eastern-shore-allocation-and-orientation"]]
];

const books = manifest.map(([section,id,title,description,caseIndex,slot,slugs]) => {
  const shelf = sections.find(item => item.id === section);
  const sources = slugs.map(slug => {
    if (!bySlug.has(slug)) throw new Error(`Grand Library ${id}: missing Bible entry ${slug}`);
    return bySlug.get(slug);
  });
  return { id, section, title, description, caseIndex, slot, shelfId: `${section}-${caseIndex+1}`,
    coverStyle: "gilt leather", coverColor: shelf.color, location: shelf.location, sectionTitle: shelf.title,
    statuses: [...new Set(sources.map(entry => entry.status))], entries: sources };
});
module.exports = { sections, books };
