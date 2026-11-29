const browser = document.querySelector("[data-entry-browser]");
const filters = browser?.querySelector("[data-entry-filters]");

if (filters) {
  const search = filters.querySelector("[data-entry-search]");
  const status = filters.querySelector("[data-entry-status]");
  const count = browser.querySelector("[data-entry-count]");
  const empty = browser.querySelector("[data-entry-empty]");
  const entries = Array.from(browser.querySelectorAll("[data-entry-card]"), (card) => ({
    card,
    text: (card.querySelector("h3").textContent + " " + card.querySelector(".entry-body").textContent).toLowerCase()
  }));

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const { card, text } of entries) {
      const show = text.includes(query) && (!status.value || card.dataset.status === status.value);
      card.hidden = !show;
      if (show) visible++;
    }
    const noun = entries.length === 1 ? "entry" : "entries";
    count.textContent = "Showing " + visible + " of " + entries.length + " " + noun;
    empty.hidden = visible !== 0;
  }

  function clearFilters() {
    search.value = "";
    status.value = "";
    applyFilters();
  }

  function revealEntry() {
    let fragment;
    try { fragment = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(fragment);
    const card = target?.closest("[data-entry-card]");
    if (!card) return;
    if (card.hidden) clearFilters();
    card.querySelector("details").open = true;
    target.scrollIntoView({ block: "start" });
  }

  filters.hidden = false;
  search.addEventListener("input", applyFilters);
  status.addEventListener("change", applyFilters);
  filters.querySelector("[data-entry-clear]").addEventListener("click", () => {
    clearFilters();
    search.focus();
  });
  window.addEventListener("hashchange", revealEntry);
  applyFilters();
  revealEntry();
}
