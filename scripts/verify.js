const fs = require("node:fs");
const path = require("node:path");

function validateMaster() {
  const home = require("../src/_data/home.js");
  const records = require("../src/_data/records.js");
  const masterPath = path.join(__dirname, "..", "world-bible", "Osmerra_World_Bible_Master.md");
  const markdown = fs.readFileSync(masterPath, "utf8");

  // Update these expected values in the same commit as any master status-count change.
  // The build fails rather than allowing stale dashboard counts or incomplete entries.
  const expected = {
    WORKING: 43,
    PROPOSAL: 32,
    HYPOTHESIS: 6,
    OPEN: 20,
    CANON: 3,
    REJECTED: 0,
    total: 104
  };

  const allowed = new Set(["CANON", "WORKING", "PROPOSAL", "HYPOTHESIS", "OPEN", "REJECTED"]);
  const lines = markdown.split(/\r?\n/);
  const headingPattern = /^#{1,6}\s+(.+?)\s*#*\s*$/;
  const statusPattern = /^\*\*Status:\*\*\s*(.*?)\s*$/;
  const labels = ["**Depends on:**", "**Reasoning:**", "**Provenance:**"];
  const entries = [];
  const headings = [];
  let currentHeading = null;

  function slugify(value) {
    return value.toLowerCase().normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim().replace(/\s+/g, "-").replace(/-+/g, "-");
  }

  for (let i = 0; i < lines.length; i += 1) {
    const headingMatch = lines[i].match(headingPattern);
    if (headingMatch) {
      currentHeading = { title: headingMatch[1], line: i + 1, block: [] };
      headings.push(currentHeading);
      continue;
    }
    if (currentHeading) currentHeading.block.push(lines[i]);

    if (lines[i].startsWith("**Status:**")) {
      const statusMatch = lines[i].match(statusPattern);
      const status = statusMatch ? statusMatch[1] : "";
      if (!statusMatch || !allowed.has(status)) {
        throw new Error("Unknown or malformed Status field at master line " + (i + 1) + ": " + lines[i]);
      }
      if (!currentHeading) throw new Error("Status field without a preceding heading at line " + (i + 1));

      const block = [];
      for (let j = i + 1; j < lines.length && !headingPattern.test(lines[j]); j += 1) block.push(lines[j]);
      for (const label of labels) {
        if (!block.some((line) => line.startsWith(label))) {
          throw new Error("Missing " + label + " for entry '" + currentHeading.title + "' near line " + (i + 1));
        }
      }
      entries.push({ title: currentHeading.title, status });
    }
  }

  // This research note is deliberately retained outside the status-bearing entry system.
  // If it is renamed, removed, or promoted, update this exact allowlist in the same master-data review.
  const statuslessHeadingAllowlist = new Set([
    "Recovered Gate, Narrows, and river details — unverified source notes"
  ]);
  const seenStatuslessHeadings = new Set();

  for (const heading of headings) {
    const text = heading.block.join("\n");
    const hasMetadata = labels.some((label) => text.includes(label));
    const hasStatus = text.split("\n").some((line) => line.startsWith("**Status:**"));

    if (statuslessHeadingAllowlist.has(heading.title)) {
      if (hasStatus) {
        throw new Error("Allowlisted research note unexpectedly has Status: '" + heading.title + "'");
      }
      if (!text.split("\n").some((line) => line.startsWith("**Provenance:**"))) {
        throw new Error("Allowlisted research note is missing Provenance: '" + heading.title + "'");
      }
      seenStatuslessHeadings.add(heading.title);
      continue;
    }

    if (hasMetadata && !hasStatus) {
      throw new Error("Entry heading is missing Status: '" + heading.title + "' at line " + heading.line);
    }
  }

  for (const title of statuslessHeadingAllowlist) {
    if (!seenStatuslessHeadings.has(title)) {
      throw new Error("Expected statusless research-note heading was not found: '" + title + "'");
    }
  }

  const slugs = new Map();
  for (const entry of entries) {
    const slug = slugify(entry.title);
    if (slugs.has(slug)) throw new Error("Duplicate generated anchor '" + slug + "' for '" + slugs.get(slug) + "' and '" + entry.title + "'");
    slugs.set(slug, entry.title);
  }

  const actual = Object.fromEntries([...allowed].map((status) => [status, 0]));
  for (const entry of entries) actual[entry.status] += 1;
  if (entries.length !== expected.total || home.entryCount !== entries.length) {
    throw new Error("Status-bearing total mismatch: expected " + expected.total + ", master " + entries.length + ", Home " + home.entryCount);
  }
  for (const status of allowed) {
    if (actual[status] !== expected[status]) throw new Error(status + " count mismatch: expected " + expected[status] + ", found " + actual[status]);
    const homeCount = home.statusCounts.find((item) => item.title === status);
    if (!homeCount || homeCount.value !== actual[status]) throw new Error("Home count mismatch for " + status);
  }

  if (records.entries.length !== entries.length) throw new Error("Parsed archive count mismatch: expected " + entries.length + ", found " + records.entries.length);
  for (const status of allowed) {
    const parsedCount = records.statusCounts.find((item) => item.title === status);
    if (!parsedCount || parsedCount.value !== actual[status]) throw new Error("Parsed archive " + status + " count does not match the master.");
  }
  if (records.openQuestions.length !== actual.OPEN) throw new Error("Open Questions must contain every OPEN entry.");
  const assignedCount = records.primaryCategoryKeys.reduce((sum, key) => sum + records.categories[key].length, 0);
  if (assignedCount !== entries.length) throw new Error("One or more master entries have not been assigned to a subject archive or Other records.");
  const areas = home.progressGroups.flatMap((group) => group.areas);
  if (areas.length !== 11) throw new Error("Expected 11 progress areas, found " + areas.length);
  if (home.recentAdditions.some((item) => item.status !== "PROPOSAL")) throw new Error("A recent addition is not marked PROPOSAL.");

  console.log("PASS — " + entries.length + " status-bearing entries; six status counts match master and the derived Home data.");
  console.log("PASS — each status-bearing entry has Status, Depends on, Reasoning, and Provenance.");
  console.log("PASS — " + slugs.size + " generated entry anchors are unique.");
  console.log("PASS — all 11 progress areas retained; recent additions remain PROPOSAL.");
}

function checkGeneratedLinks() {
  const siteDir = path.resolve(__dirname, "..", "_site");
  const basePath = "/Osmerra/";
  if (!fs.existsSync(siteDir)) throw new Error("_site/ does not exist. Run the build first.");

  function collectHtml(directory) {
    const found = [];
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) found.push(...collectHtml(full));
      else if (entry.isFile() && entry.name.endsWith(".html")) found.push(full);
    }
    return found;
  }

  const htmlFiles = collectHtml(siteDir);
  const pages = new Map(htmlFiles.map((file) => [file, fs.readFileSync(file, "utf8")]));
  const anchors = new Map([...pages].map(([file, html]) => [
    file, new Set([...html.matchAll(/\s(?:id|name)\s*=\s*(["'])(.*?)\1/gi)].map((match) => match[2]))
  ]));

  function resolveTarget(raw, htmlFile) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return null;
    const hash = raw.indexOf("#");
    let target = raw.split(/[?#]/, 1)[0];
    let fragment = hash < 0 ? "" : raw.slice(hash + 1);
    try {
      target = decodeURIComponent(target);
      fragment = decodeURIComponent(fragment);
    } catch { return { error: "invalid URL encoding" }; }

    let targetPath;
    if (target.startsWith("/")) {
      if (!target.startsWith(basePath)) return { error: "missing base path " + basePath };
      targetPath = path.join(siteDir, target.slice(basePath.length));
    } else if (target) {
      targetPath = path.resolve(path.dirname(htmlFile), target);
    } else {
      targetPath = htmlFile;
    }

    const candidates = [targetPath];
    if (!path.extname(targetPath)) {
      candidates.push(targetPath + ".html", path.join(targetPath, "index.html"));
    }
    const file = candidates.find((candidate) => {
      try { return fs.statSync(candidate).isFile(); } catch { return false; }
    });
    if (!file) return { error: "target file does not exist" };
    if (fragment && anchors.has(file) && !anchors.get(file).has(fragment)) {
      return { error: "target anchor does not exist" };
    }
    return { ok: true };
  }

  const failures = [];
  let checked = 0;
  const attributes = /\b(?:href|src|data-image)\s*=\s*(["'])(.*?)\1/gi;
  for (const [htmlFile, html] of pages) {
    let match;
    while ((match = attributes.exec(html)) !== null) {
      const target = match[2].trim();
      if (process.argv.includes("--static-only") && /^\/Osmerra\/assets\/models\/osmerra-terrain\.(?:glb|blend)$/.test(target)) continue;
      const result = resolveTarget(target, htmlFile);
      if (result === null) continue;
      checked += 1;
      if (result.error) failures.push(path.relative(siteDir, htmlFile) + " -> " + target + " (" + result.error + ")");
    }
  }
  if (failures.length) {
    console.error("FAIL — " + failures.length + " broken internal href/src references:");
    for (const failure of failures) console.error("  " + failure);
    process.exit(1);
  }
  console.log("PASS — checked " + checked + " internal href/src references across " + htmlFiles.length + " generated HTML files; no missing targets.");
}

function checkGeneratedEntries() {
  const records = require("../src/_data/records.js");
  const siteDir = path.resolve(__dirname, "..", "_site");
  if (!fs.existsSync(siteDir)) throw new Error("_site/ does not exist. Run the build first.");
  const archiveKeys = ["atlas", "climate-waters", "settlements", "history", "peoples", "open-questions", "other-records"];
  for (const key of archiveKeys) {
    const page = path.join(siteDir, "lore", key, "index.html");
    if (!fs.existsSync(page)) throw new Error("Missing generated archive page: " + page);
  }
  function collectHtml(directory) {
    const found = [];
    for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, item.name);
      if (item.isDirectory()) found.push(...collectHtml(full));
      else if (item.isFile() && item.name.endsWith(".html")) found.push(full);
    }
    return found;
  }
  const htmlFiles = collectHtml(siteDir);
  const primaryRendered = new Map();
  const openRendered = new Map();
  const renderedStatuses = Object.fromEntries(["WORKING", "PROPOSAL", "HYPOTHESIS", "OPEN", "CANON", "REJECTED"].map((status) => [status, 0]));
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const isOpenRegister = file.endsWith(path.join("lore", "open-questions", "index.html"));
    const destination = isOpenRegister ? openRendered : primaryRendered;
    const cards = html.matchAll(/<article\b(?=[^>]*\bdata-entry-card\b)([^>]*)>/g);
    for (const match of cards) {
      const attributes = match[1];
      const id = (attributes.match(/\bid="([^"]+)"/) || [])[1];
      const status = (attributes.match(/\bdata-status="([^"]+)"/) || [])[1];
      if (!id || !status) throw new Error("Generated entry card is missing its id or status in " + file);
      if (destination.has(id)) throw new Error("Duplicate generated entry card in its archive: " + id);
      destination.set(id, status);
      if (!isOpenRegister) {
        if (Object.prototype.hasOwnProperty.call(renderedStatuses, status)) renderedStatuses[status] += 1;
        else throw new Error("Unknown generated entry status: " + status);
      }
    }
  }
  if (primaryRendered.size !== records.entries.length) throw new Error("Primary archive count mismatch: expected " + records.entries.length + ", found " + primaryRendered.size);
  for (const entry of records.entries) {
    if (primaryRendered.get(entry.slug) !== entry.status) throw new Error("Missing or status-mismatched subject entry: " + entry.title);
  }
  const publication = {
    "northern-shore-storm-boards": ["settlements", "WORKING"],
    "northern-shore-mutual-carry": ["peoples", "WORKING"],
    "northern-river-two-marks-flood": ["history", "WORKING"],
    "northern-river-reedstitchers": ["other-records", "WORKING", "lore/creatures"],
    "western-ledgers-sable-march": ["peoples", "PROPOSAL", "living"],
    "western-ledgers-amber-crown": ["peoples", "PROPOSAL", "living"],
    "western-ledgers-stillwater-league": ["peoples", "PROPOSAL", "living"],
    "western-ledgers-pass-ledger": ["peoples", "PROPOSAL", "living"],
    "northern-river-witness-tiles": ["other-records", "PROPOSAL"]
  };
  for (const [id, [category, status, guide]] of Object.entries(publication)) {
    const html = fs.readFileSync(path.join(siteDir, "lore", category, "index.html"), "utf8");
    if (!html.includes(`id="${id}"`) || primaryRendered.get(id) !== status) {
      throw new Error("Master lore publication mismatch: " + id);
    }
    if (guide && !fs.readFileSync(path.join(siteDir, guide, "index.html"), "utf8").includes(`href="/Osmerra/lore/${category}/#${id}"`)) {
      throw new Error("Missing master lore guide link: " + id);
    }
  }
  if (openRendered.size !== records.openQuestions.length) throw new Error("Open Questions count mismatch: expected " + records.openQuestions.length + ", found " + openRendered.size);
  for (const entry of records.openQuestions) {
    if (openRendered.get(entry.slug) !== "OPEN") throw new Error("Missing OPEN entry from the Open Questions register: " + entry.title);
  }
  for (const item of records.statusCounts) {
    if (renderedStatuses[item.title] !== item.value) throw new Error("Subject archive " + item.title + " count mismatch: expected " + item.value + ", found " + renderedStatuses[item.title]);
  }
  let crosslinkCount = 0;
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    for (const match of html.matchAll(/<a\b([^>]*)>/g)) {
      const attributes = match[1];
      if (!/\bclass="[^"]*\bentry-crosslink\b[^"]*"/.test(attributes)) continue;
      const href = (attributes.match(/\bhref="([^"]+)"/) || [])[1];
      if (!href) throw new Error("Generated title cross-link is missing href in " + file);
      const parts = href.split("#");
      const fragment = parts[1] || "";
      const targetPath = parts[0];
      if (!fragment || !targetPath.startsWith("/Osmerra/")) throw new Error("Invalid generated title cross-link: " + href);
      const relative = targetPath.slice("/Osmerra/".length);
      let targetFile = path.join(siteDir, relative);
      if (targetPath.endsWith("/")) targetFile = path.join(targetFile, "index.html");
      if (!path.extname(targetFile)) targetFile = path.join(targetFile, "index.html");
      if (!fs.existsSync(targetFile)) throw new Error("Title cross-link target page is missing: " + href);
      const targetHtml = fs.readFileSync(targetFile, "utf8");
      if (!targetHtml.includes('id="' + fragment + '"') && !targetHtml.includes("id='" + fragment + "'")) {
        throw new Error("Title cross-link target anchor is missing: " + href);
      }
      crosslinkCount += 1;
    }
  }
  console.log("PASS — all " + primaryRendered.size + " entries appear once in their subject archive or Other records.");
  console.log("PASS — all " + openRendered.size + " OPEN entries also appear in the separate Open Questions register.");
  console.log("PASS — all seven archive pages generated; status totals and exact-title cross-links match.");
}
if (process.argv[2] === "master") validateMaster();
else if (process.argv[2] === "links") checkGeneratedLinks();
else if (process.argv[2] === "generated") checkGeneratedEntries();
else throw new Error("Usage: node scripts/verify.js master|links|generated");
