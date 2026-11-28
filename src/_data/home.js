// TEMPORARY PHASE 2 REVIEW DATA.
// Phase 3 replaces status counts, recent additions, and the update date with
// data parsed directly from the master world bible. scripts/verify.js checks
// these temporary counts against the master on every build.
// Area descriptions below are copied from the existing public dashboard;
// they are not newly generated lore summaries.
module.exports = {
  updated: "28 November 2026",
  overallProgress: 30,
  overallDisclaimer: "This is an approximate checklist-based planning estimate, not a measured completion score.",
  progressDisclaimer: "All area figures are rough planning estimates, not measured completion scores.",
  progressGroups: [
    {
      title: "Physical World",
      areas: [
        { title: "Geography", value: 50, description: "Major land and sea arrangements exist; detailed coastlines and the Gate–Narrows route remain open." },
        { title: "Hydrology & drainage", value: 45, description: "Several drainage arrangements are established; watershed divides and river details remain unresolved." },
        { title: "Climate, winds & currents", value: 25, description: "Basic seasonal wind patterns are recorded; circulation and harbor exposure need further work." },
        { title: "Settlements, ports & trade", value: 40, description: "Some ports and coastal order are established; Gate harbor restoration and routes remain proposals or open work." }
      ]
    },
    {
      title: "Civilization & Lore",
      areas: [
        { title: "Cosmology & ancient history", value: 15, description: "A few foundational facts survive; the larger account still needs restoration and development." },
        { title: "Politics & government", value: 10, description: "Major political structures and relationships need to be developed." },
        { title: "Cultures & societies", value: 10, description: "Regional cultures, customs, and social structures need substantial development." }
      ]
    },
    {
      title: "World Systems",
      areas: [
        { title: "Magic", value: 10, description: "The existence of magic is established in the record; its systems and rules need restoration." },
        { title: "Creatures & evolution", value: 10, description: "The broad system is known to exist; its mechanics and creature records remain largely undeveloped." }
      ]
    },
    {
      title: "Documentation",
      areas: [
        { title: "Maps & atlas", value: 15, description: "The map project is planned; detailed geography and the before/after planetary-shift maps remain unfinished." },
        { title: "Continuity & records", value: 85, description: "The master record, status system, provenance, and change history are well established." }
      ]
    }
  ],
  statusCounts: [
    { title: "WORKING", value: 47 },
    { title: "PROPOSAL", value: 29 },
    { title: "HYPOTHESIS", value: 6 },
    { title: "OPEN", value: 19 },
    { title: "CANON", value: 0 },
    { title: "REJECTED", value: 0 }
  ],
  entryCount: 101,
  currentPriorities: [
    {
      title: "Seasonal winds & currents",
      label: "Current priority",
      description: "Review regional wind behavior, seasonal patterns, surface currents, and tidal influences. New conclusions remain proposals until reviewed."
    },
    {
      title: "Gate harbor exposure",
      label: "Following priority",
      description: "Assess harbor entrances, seasonal exposure, island shelter, and coastline geometry without assigning unsupported shelter ratings."
    }
  ],
  recentAdditions: [
    { title: "Regional wind-system framework", status: "PROPOSAL" },
    { title: "Seasonal wind behavior by annual stage", status: "PROPOSAL" },
    { title: "Seasonal surface-current and tidal framework", status: "PROPOSAL" },
    { title: "Gate peninsula, coastline, and harbor restoration", status: "PROPOSAL" },
    { title: "Gate harbor seasonal exposure assessment", status: "PROPOSAL" }
  ],
  mapProject: [
    { title: "Before the shift", status: "Map state not assigned", description: "The current map has not been designated as the pre-shift version. Its status remains unresolved." },
    { title: "After the shift", status: "Shift undefined", description: "The planetary shift and its consequences must be defined before the second map can be produced." }
  ]
};
