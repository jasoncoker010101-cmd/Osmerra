// The 11 progress areas and estimates are retained from the existing public dashboard.
// Entry totals and status counts are derived from the master world bible by records.js.
const records = require("./records.js");
module.exports = {
  overallProgress: 34,
  overallDisclaimer: "Approximate checklist estimate from the project records.",
  progressDisclaimer: "All area figures are rough planning estimates, not measured completion scores.",
  progressGroups: [
    {
      title: "Physical World",
      areas: [
        { title: "Geography", value: 50, description: "Broad land and sea relationships are recorded. Detailed coastlines and the Gate–Narrows relationship remain open." },
        { title: "Hydrology & drainage", value: 45, description: "Several drainage arrangements are established; watershed divides and river details remain unresolved." },
        { title: "Climate, winds & currents", value: 25, description: "Basic seasonal wind patterns are recorded; circulation and harbor exposure need further work." },
        { title: "Settlements, ports & trade", value: 40, description: "Some ports and coastal order are established; Gate harbor restoration and routes remain proposals or open work." }
      ]
    },
    {
      title: "Civilization & Lore",
      areas: [
        { title: "Cosmology & ancient history", value: 22, description: "Core world, portal, ancient-period, earlier-map, and Shoma-game premises are now separated as canon; detailed cosmology and chronology remain open." },
        { title: "Politics & government", value: 10, description: "Major political structures and relationships need to be developed." },
        { title: "Cultures & societies", value: 14, description: "Four bounded Northern Shore customs, practices, and local history are now canon; broad regional societies remain unfinished." }
      ]
    },
    {
      title: "World Systems",
      areas: [
        { title: "Magic", value: 10, description: "The existence of magic is established in the record; its systems and rules need restoration." },
        { title: "Creatures & evolution", value: 14, description: "The older-system ancestry boundary is canon; present-day mechanics and most creature lineages remain undeveloped." }
      ]
    },
    {
      title: "Documentation",
      areas: [
        { title: "Maps & atlas", value: 15, description: "The paired map project and detailed geography remain unfinished." },
        { title: "Continuity & records", value: 85, description: "The master record, status system, provenance, and change history are well established." }
      ]
    }
  ],
  statusCounts: records.statusCounts,
  entryCount: records.entryCount,
  currentPriorities: [
    {
      title: "Physical-world constraint model",
      label: "Current priority",
      description: "Consolidate established map, geography, geology, hydrology, planetary, and seasonal-climate constraints. Resolve dependencies only where evidence permits. Do not assume Earth-like planetary parameters, invent map geometry, or establish a geographical transformation."
    },
    {
      title: "Ecology and first creature lineage",
      label: "Parallel development",
      description: "Use the existing creature ecology framework to develop biome and food-web foundations, then design the first lineage in a geographically and ecologically grounded way. Keep biological ancestry, individual transformation, and system-driven evolution separate."
    },
    {
      title: "Descendant traditions and special systems",
      label: "Parallel research",
      description: "Develop magic, murim, and cultivation independently while preserving their established shared historical descent. Keep dungeon/hunter practices, RPG-like structures, creature evolution, portals, Earth contact, and the game connection distinct. Do not reconstruct the older system or assume a shared present-day mechanism."
    }
  ],
  // The five entries highlighted in the Project State. Resolve current titles and
  // statuses from the Bible whenever the site builds.
  recentAdditions: [
    "regional-wind-system-framework",
    "seasonal-wind-behavior-by-annual-stage",
    "seasonal-surface-current-and-tidal-framework",
    "gate-peninsula-coastline-and-harbor-restoration",
    "gate-harbor-seasonal-exposure-assessment"
  ].map((slug) => records.entries.find((entry) => entry.slug === slug))
    .filter(Boolean)
    .map((entry) => ({ ...entry, url: `/lore/${entry.category}/#${entry.slug}` }))
};
