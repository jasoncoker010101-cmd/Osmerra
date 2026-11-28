module.exports = {
  title: "Osmerra",
  subtitle: "A Worldbuilding Atlas",
  description: "A developing encyclopedia of Osmerra's geography, climate, settlements, history, peoples, and world systems.",
  basePath: "/Osmerra/",
  navigation: [
    { title: "Home", url: "/" },
    { title: "Lore Library", url: "/lore/" },
    { title: "Search", url: "/search/" },
    { title: "Records", url: "/records/" }
  ],
  loreSections: [
    { key: "atlas", title: "Atlas", url: "/lore/atlas/", description: "The landforms, coastlines, regions, and physical geography of Osmerra." },
    { key: "climate-waters", title: "Climate & Waters", url: "/lore/climate-waters/", description: "Seasonal patterns, winds, currents, rivers, and the movement of water." },
    { key: "settlements", title: "Settlements", url: "/lore/settlements/", description: "Ports, towns, routes, and the places where people make their homes." },
    { key: "history", title: "History", url: "/lore/history/", description: "The recorded past, historical eras, and events still being reconstructed." },
    { key: "peoples", title: "Peoples", url: "/lore/peoples/", description: "The peoples, societies, cultures, and living communities of Osmerra." }
  ],
  footerText: "Osmerra — a developing worldbuilding project"
};
