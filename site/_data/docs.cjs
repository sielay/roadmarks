// Reads the Markdown pages in doc/ so the website shows the same text as
// the repository. Each page gets a URL under /docs/.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "../..");

// Pages in reading order. Pages not listed here follow, by path.
const ORDER = [
  "doc/README.md",
  "doc/installation.md",
  "doc/cli.md",
  "doc/markup/README.md",
  "doc/markup/contents.md",
  "doc/markup/tree.md",
  "doc/markup/indexes.md",
  "doc/markup/ignore.md",
];

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.md$/i.test(entry.name)) out.push(full);
  }
  return out;
}

function urlFor(rel) {
  const slug = rel
    .replace(/^doc\/?/, "")
    .replace(/(^|\/)readme\.md$/i, "")
    .replace(/\.md$/i, "");
  return "/docs/" + (slug ? slug + "/" : "");
}

module.exports = () => {
  const rank = (rel) => {
    const i = ORDER.indexOf(rel);
    return i === -1 ? ORDER.length : i;
  };
  return walk(path.join(ROOT, "doc"), [])
    .map((full) => {
      const rel = path.relative(ROOT, full).split(path.sep).join("/");
      const source = fs.readFileSync(full, "utf8");
      const heading = source.match(/^# (.+)$/m);
      const parts = rel.split("/").length - 2;
      return {
        rel,
        // Indent level in the docs menu. A folder's README sits at the
        // level of the folder.
        depth: /readme\.md$/i.test(rel) && parts > 0 ? parts - 1 : parts,
        url: urlFor(rel),
        title: heading ? heading[1].trim() : path.basename(rel, ".md"),
        source,
      };
    })
    .sort((a, b) => rank(a.rel) - rank(b.rel) || a.rel.localeCompare(b.rel));
};

module.exports.urlFor = urlFor;
