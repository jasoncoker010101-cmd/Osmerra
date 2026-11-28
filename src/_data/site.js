const loreSections = [
  { key: "atlas", title: "Atlas", url: "/lore/atlas/", description: "The landforms, coastlines, regions, and physical geography of Osmerra." },
  { key: "climate-waters", title: "Climate & Waters", url: "/lore/climate-waters/", description: "Seasonal patterns, winds, currents, rivers, and the movement of water." },
  { key: "settlements", title: "Settlements", url: "/lore/settlements/", description: "Ports, towns, routes, and the places where people make their homes." },
  { key: "history", title: "History", url: "/lore/history/", description: "The recorded past, historical eras, and events still being reconstructed.", emptyMessage: "No non-OPEN entries are currently filed in History. Unresolved historical and cosmological material remains in Open Questions until its status changes." },
  { key: "peoples", title: "Peoples", url: "/lore/peoples/", description: "The peoples, societies, cultures, and living communities of Osmerra.", emptyMessage: "No non-OPEN entries are currently filed in Peoples. Unresolved cultural and social material remains in Open Questions until its status changes." }
];
const additionalArchives = [
  { key: "open-questions", title: "Open Questions", url: "/lore/open-questions/", description: "All unresolved entries, kept separate from accepted working material." },
  { key: "other-records", title: "Other records", url: "/lore/other-records/", description: "A review shelf for entries that do not clearly fit another subject.", emptyMessage: "No entries currently need this review shelf. If a future entry does not clearly fit a subject, it will be placed here rather than forced into a category." }
];
module.exports = {
  title: "Osmerra", subtitle: "A Worldbuilding Atlas",
  description: "A developing encyclopedia of Osmerra's geography, climate, settlements, history, peoples, and world systems.",
  basePath: "/Osmerra/",
  navigation: [{ title: "Home", url: "/" }, { title: "Lore Library", url: "/lore/" }, { title: "Search", url: "/search/" }, { title: "Records", url: "/records/" }],
  loreSections, archiveSections: loreSections.concat(additionalArchives), additionalArchives,
  footerText: "Osmerra — a developing worldbuilding project"
};
