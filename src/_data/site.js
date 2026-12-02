const loreSections = [
  { key: "atlas", title: "Atlas", url: "/lore/atlas/", icon: "compass", description: "Continents, coastlines, regions, and connections between land and sea." },
  { key: "climate-waters", title: "Climate & Waters", url: "/lore/climate-waters/", icon: "waves", description: "Follow the seasons, prevailing winds, river basins, and currents." },
  { key: "settlements", title: "Settlements", url: "/lore/settlements/", icon: "anchor", description: "Explore documented ports, anchorages, and trade routes." },
  { key: "history", title: "History", url: "/lore/history/", icon: "book", description: "Cosmology, ancient history, and the evidence still being recovered." },
  { key: "peoples", title: "Peoples", url: "/lore/peoples/", icon: "people", description: "Unresolved records on politics, cultures, and regional societies." }
];
const additionalArchives = [
  { key: "open-questions", title: "Open Questions", url: "/lore/open-questions/", icon: "compass", description: "Unresolved entries from every subject, gathered in one register." },
  { key: "other-records", title: "Other Records", url: "/lore/other-records/", icon: "book", description: "World systems and other subjects awaiting a dedicated archive." }
];
module.exports = {
  title: "Osmerra",
  description: "Explore the geography and working lore of Osmerra, a fantasy world in the making.",
  navigation: [
    { title: "The World", url: "/overview/" },
    { title: "Map Room", url: "/maps/" },
    { title: "Living Atlas", url: "/living/" },
    { title: "Lore Library", url: "/lore/" },
    { title: "Bestiary", url: "/bestiary/" },
    { title: "Source Records", url: "/records/" }
  ],
  loreSections, additionalArchives, archiveSections: loreSections.concat(additionalArchives),
  repository: "https://github.com/jasoncoker010101-cmd/Osmerra",
  sourceBase: "https://github.com/jasoncoker010101-cmd/Osmerra/blob/main/"
};
