const fs = require("node:fs");
const path = require("node:path");
const masterPath = path.join(__dirname, "..", "..", "world-bible", "Osmerra_World_Bible_Master.md");
const lines = fs.readFileSync(masterPath, "utf8").split(/\r?\n/);
const headingPattern = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const allowedStatuses = new Set(["CANON", "WORKING", "PROPOSAL", "HYPOTHESIS", "OPEN", "REJECTED"]);
const primaryCategoryKeys = ["atlas", "climate-waters", "settlements", "history", "peoples", "other-records"];
const categoryKeys = primaryCategoryKeys.concat(["open-questions"]);

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
function categoryFor(rootTitle, title) {
  const root = rootTitle || "";
  const value = title.toLowerCase();
  if (root.startsWith("1.")) {
    if (/cosmology|history/.test(value)) return "history";
    if (/politic|culture|societ|people/.test(value)) return "peoples";
    return "other-records";
  }
  if (root.startsWith("2.") || root.startsWith("A.")) return "atlas";
  if (root.startsWith("B.")) {
    if (/river|watershed|water balance|circulation|tide|salinity/.test(value)) return "climate-waters";
    return "atlas";
  }
  if (root.startsWith("3.")) {
    if (/stream/.test(value)) return "climate-waters";
    if (/harbor|port|road|dredging|authority|navigation|dues/.test(value)) return "settlements";
    if (/wind|estuary|tide|river|flood|snowmelt|salinity|water balance|sediment drift|circulation/.test(value)) return "climate-waters";
    return "atlas";
  }
  if (root.startsWith("4.") || root.startsWith("C.")) return "climate-waters";
  if (root.startsWith("5.")) {
    if (/seasonal exposure|wind|current|tide|water|shelter ratings/.test(value)) return "climate-waters";
    return "settlements";
  }
  if (root.startsWith("6.")) {
    if (/eastern shore|southern shore|southern basin|inner sea isles|frostlands|southern delta|northern ridges|eastern ocean coast/.test(value)) return "atlas";
    if (/politic|culture|societ|people/.test(value)) return "peoples";
    if (/history|cosmology/.test(value)) return "history";
    return "other-records";
  }
  if (root.startsWith("G.")) {
    if (/wind|flood|river|watershed|water balance|tide|exchange|shelter by season/.test(value)) return "climate-waters";
    if (/port|harbor|dredging|road|navigation/.test(value)) return "settlements";
    return "atlas";
  }
  return "other-records";
}

const headings = [];
for (let index = 0; index < lines.length; index += 1) {
  const match = lines[index].match(headingPattern);
  if (match) headings.push({ lineIndex: index, level: match[1].length, title: match[2] });
}
const entries = [];
for (let index = 0; index < headings.length; index += 1) {
  const heading = headings[index];
  const end = headings[index + 1] ? headings[index + 1].lineIndex : lines.length;
  let statusLine = -1;
  let status = "";
  for (let lineIndex = heading.lineIndex + 1; lineIndex < end; lineIndex += 1) {
    if (lines[lineIndex].startsWith("**Status:**")) {
      statusLine = lineIndex;
      const match = lines[lineIndex].match(/^\*\*Status:\*\*\s*(.*?)\s*$/);
      status = match ? match[1] : "";
      break;
    }
  }
  if (statusLine < 0) continue;
  if (!allowedStatuses.has(status)) throw new Error("Unknown or malformed Status field under heading: " + heading.title);
  const bodyLines = lines.slice(statusLine + 1, end);
  for (const label of ["**Depends on:**", "**Reasoning:**", "**Provenance:**"]) {
    if (!bodyLines.some((line) => line.startsWith(label))) throw new Error("Entry '" + heading.title + "' is missing " + label);
  }
  const rootHeading = headings.slice(0, index).reverse().find((item) => item.level === 1);
  const category = categoryFor(rootHeading ? rootHeading.title : "", heading.title);
  if (!primaryCategoryKeys.includes(category)) throw new Error("Entry '" + heading.title + "' has an invalid primary category: " + category);
  entries.push({
    title: heading.title, slug: slugify(heading.title), status, category,
    rootSection: rootHeading ? rootHeading.title : "", sourceHeadingLevel: heading.level,
    sourceLine: statusLine + 1, bodyMarkdown: bodyLines.join("\n").trim()
  });
}
const seenSlugs = new Set();
for (const entry of entries) {
  if (!entry.slug) throw new Error("Entry has an empty generated anchor: " + entry.title);
  if (seenSlugs.has(entry.slug)) throw new Error("Duplicate generated anchor: " + entry.slug);
  seenSlugs.add(entry.slug);
}
// In the Master the research-method paragraphs resume the parent record
// after the nested CANON subsection, without a heading to close the subsection.
const refForm = entries.find(entry => entry.slug === "instinctive-reference-form-phenomenon");
const systems = entries.find(entry => entry.slug === "magic-creatures-and-evolution-system");
const methodStart = refForm?.bodyMarkdown.indexOf("\nInvestigate only bounded historical claims");
if (methodStart > 0 && systems) {
  systems.bodyMarkdown += "\n\n" + refForm.bodyMarkdown.slice(methodStart).trim();
  refForm.bodyMarkdown = refForm.bodyMarkdown.slice(0, methodStart).trim();
}
for (const target of entries) {
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const title = new RegExp(`(?<![\\p{L}\\p{N}])${escape(target.title)}(?![\\p{L}\\p{N}])`, "u");
  target.mentionedIn = entries.filter(entry => entry !== target && title.test(entry.bodyMarkdown)).map(entry => ({
    title: entry.title, url: `/lore/${entry.category}/#${entry.slug}`
  }));
}
const openQuestions = entries.filter((entry) => entry.status === "OPEN");
const categories = Object.fromEntries(primaryCategoryKeys.map((key) => [key, entries.filter((entry) => entry.category === key)]));
categories["open-questions"] = openQuestions;
const statusCounts = ["WORKING", "PROPOSAL", "HYPOTHESIS", "OPEN", "CANON", "REJECTED"].map((status) => ({
  title: status, value: entries.filter((entry) => entry.status === status).length
}));
module.exports = {
  entries, categories, openQuestions, statusCounts, entryCount: entries.length,
  primaryCategoryKeys, categoryKeys
};
