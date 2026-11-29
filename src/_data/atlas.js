// These editorial paths point to stable Bible records; they carry no geometry.
const { entries } = require("./records.js");
const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
const link = (entry) => ({ ...entry, url: `/lore/${entry.category}/#${entry.slug}` });

function collect(slugs) {
  return slugs.map((slug) => bySlug.get(slug)).filter(Boolean).map(link);
}

const landmarks = [
  { slug: "great-continent-and-eastern-ocean", title: "The Great Continent", type: "Landmass", icon: "mountains" },
  { slug: "eastern-gulf-arrangement-and-dimensions", title: "The Eastern Gulf", type: "Sea & coastline", icon: "waves" },
  { slug: "old-lands-and-the-gate-division", title: "The Old Lands", type: "Region", icon: "compass" }
].flatMap(({ slug, ...presentation }) => {
  const entry = bySlug.get(slug);
  return entry ? [{ ...link(entry), ...presentation }] : [];
});

module.exports = {
  landmarks,
  routes: [
    { title: "Coasts & passages", entries: collect(["coastal-order", "eastern-shore-option-2-orientation", "narrows-axis-and-gulf-position", "southern-coast-and-fringe-connections"]) },
    { title: "Waters & watersheds", entries: collect(["three-system-watershed-separation", "inner-sea-water-balance", "gate-two-layer-exchange", "gulf-head-river-and-watershed-constraint"]) },
    { title: "Ports & land routes", entries: collect(["deepwater-harbor-geometry", "northern-river-port-and-side-basin", "gate-islands-and-channel-roles", "narrows-ports"]) }
  ].filter((route) => route.entries.length),
  pairedMap: collect(["paired-map-project-goal-and-possible-geographical-change"])[0]
};
