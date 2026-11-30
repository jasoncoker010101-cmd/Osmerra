const MarkdownIt = require("markdown-it");
const records = require("./src/_data/records.js");
const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false });
const titleTargets = records.entries.map((entry) => ({ title: entry.title, slug: entry.slug, category: entry.category }))
  .sort((a, b) => b.title.length - a.title.length);
function isWordCharacter(value) { return Boolean(value) && /[\p{L}\p{N}]/u.test(value); }
function findNextTitle(text, start, currentSlug) {
  let best = null;
  for (const target of titleTargets) {
    if (target.slug === currentSlug) continue;
    let position = text.indexOf(target.title, start);
    while (position >= 0) {
      const before = position > 0 ? text[position - 1] : "";
      const afterIndex = position + target.title.length;
      const after = afterIndex < text.length ? text[afterIndex] : "";
      if (!isWordCharacter(before) && !isWordCharacter(after)) {
        if (!best || position < best.position || (position === best.position && target.title.length > best.target.title.length)) best = { position, target };
        break;
      }
      position = text.indexOf(target.title, position + 1);
    }
  }
  return best;
}
markdown.core.ruler.after("inline", "osmerra-exact-title-crosslinks", function (state) {
  const current = state.env.currentEntry || {};
  for (const token of state.tokens) {
    if (token.type !== "inline" || !token.children) continue;
    const rebuilt = [];
    let insideLink = false;
    for (const child of token.children) {
      if (child.type === "link_open") insideLink = true;
      if (child.type !== "text" || insideLink) {
        rebuilt.push(child);
        if (child.type === "link_close") insideLink = false;
        continue;
      }
      let cursor = 0;
      let match = findNextTitle(child.content, cursor, current.slug);
      if (!match) { rebuilt.push(child); continue; }
      while (match) {
        if (match.position > cursor) {
          const plain = new state.Token("text", "", 0);
          plain.content = child.content.slice(cursor, match.position);
          rebuilt.push(plain);
        }
        const open = new state.Token("link_open", "a", 1);
        open.attrSet("href", "/Osmerra/lore/" + match.target.category + "/#" + match.target.slug);
        open.attrSet("class", "entry-crosslink");
        const linkedText = new state.Token("text", "", 0);
        linkedText.content = match.target.title;
        const close = new state.Token("link_close", "a", -1);
        rebuilt.push(open, linkedText, close);
        cursor = match.position + match.target.title.length;
        match = findNextTitle(child.content, cursor, current.slug);
      }
      if (cursor < child.content.length) {
        const plain = new state.Token("text", "", 0);
        plain.content = child.content.slice(cursor);
        rebuilt.push(plain);
      }
    }
    token.children = rebuilt;
  }
});
module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });
  eleventyConfig.addFilter("renderEntryMarkdown", function (source, entry) {
    return markdown.render(source || "", { currentEntry: entry || {} });
  });
  eleventyConfig.addFilter("libraryCatalogue", function (catalogue) {
    const books = catalogue.books.map(({ entries, ...book }) => ({
      ...book,
      chapters: entries.map(entry => {
        const [key,heading,prose]=catalogue.chapters[entry.slug]||[];
        if(!key)throw new Error(`Missing library edition: ${entry.slug}`);
        const current=catalogue.sourceKey(entry)===key;
        const narrative=current?markdown.render(prose):"";
        const env = { currentEntry: entry };
        const tokens = markdown.parse(entry.bodyMarkdown, env);
        const pages = [];
        let pending = [], weight = 0;
        for (let i = 0; i < tokens.length;) {
          const start = i++;
          if (tokens[start].nesting === 1) {
            while (i < tokens.length && !(tokens[i].level === 0 && tokens[i].nesting === -1)) i++;
            if (i < tokens.length) i++;
          }
          const block = tokens.slice(start, i);
          const size = block.reduce((sum, t) => sum + (t.content?.length || 0), 0) + 80;
          if (pending.length && weight + size > 1550) {
            pages.push(markdown.renderer.render(pending, markdown.options, env));
            pending = []; weight = 0;
          }
          pending.push(...block);
          weight += size;
        }
        if (pending.length) pages.push(markdown.renderer.render(pending, markdown.options, env));
        return {
          id: entry.slug, title: entry.title, status: entry.status,
          url: `../lore/${entry.category}/index.html#${entry.slug}`, sourceLine: entry.sourceLine,
          text: entry.bodyMarkdown, pages, related: entry.mentionedIn, edition:{heading,narrative,current}
        };
      })
    }));
    return JSON.stringify({ sections: catalogue.sections, books, discoveries: catalogue.discoveries, exhibit:catalogue.exhibit });
  });
  return {
    pathPrefix: "/Osmerra/",
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
};
