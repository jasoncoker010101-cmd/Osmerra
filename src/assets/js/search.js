const searchRoot = document.getElementById("pagefind-search");

if (searchRoot && window.PagefindUI) {
  const search = new window.PagefindUI({
    element: "#pagefind-search",
    bundlePath: searchRoot.dataset.bundlePath,
    baseUrl: searchRoot.dataset.baseUrl,
    showSubResults: true,
    showImages: false,
    pageSize: 6
  });
  document.getElementById("search-unavailable").hidden = true;
  const query = new URLSearchParams(window.location.search).get("q")?.trim();
  if (query) search.triggerSearch(query);
}
