document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-entry-browser]").forEach(function (browser) {
    const search = browser.querySelector("[data-entry-search]");
    const status = browser.querySelector("[data-entry-status]");
    const count = browser.querySelector("[data-entry-count]");
    const empty = browser.querySelector("[data-entry-empty]");
    const cards = Array.from(browser.querySelectorAll("[data-entry-card]"));
    const total = cards.length;
    function applyFilters() {
      const query = (search ? search.value : "").trim().toLocaleLowerCase();
      const selectedStatus = status ? status.value : "";
      let visible = 0;
      cards.forEach(function (card) {
        const matchesText = !query || card.textContent.toLocaleLowerCase().includes(query);
        const matchesStatus = !selectedStatus || card.dataset.status === selectedStatus;
        const show = matchesText && matchesStatus;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = "Showing " + visible + " of " + total + " entries";
      if (empty) empty.hidden = visible !== 0;
    }
    if (search) search.addEventListener("input", applyFilters);
    if (status) status.addEventListener("change", applyFilters);
    applyFilters();
  });
});
