// The project website. Run `npm run site` from the repository root, or
// `npm run site:serve` to preview it.
import path from "node:path";
import { createRequire } from "node:module";
import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";

const require = createRequire(import.meta.url);
const { urlFor } = require("./_data/docs.cjs");
const RoadMarks = require("../src/RoadMarks.js");

const SITE_URL = "https://sielay.github.io/roadmarks";
const REPO = "https://github.com/sielay/roadmarks";

// Turns a link in a Markdown file into a website link. Links to doc/
// pages go to their page on this site, the top README goes to the home
// page, and other repository files go to GitHub.
function siteHref(href, fromRel) {
  if (/^([a-z]+:|#)/i.test(href)) return href;
  const [file, hash] = href.split("#");
  const anchor = hash ? "#" + hash : "";
  let target = file.startsWith("/")
    ? file.slice(1)
    : path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), file));
  target = target.replace(/\/$/, "");
  if (target === "" || target === "." || /^readme\.md$/i.test(target)) return "/" + anchor;
  if (target === "doc" || target.startsWith("doc/")) {
    if (/\.md$/i.test(target)) return urlFor(target) + anchor;
    if (!path.posix.extname(target)) return urlFor(target + "/README.md") + anchor;
  }
  return REPO + "/blob/master/" + target + anchor;
}

export default function (eleventyConfig) {
  // GitHub Pages serves the site under /roadmarks/. This rewrites every
  // root link.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "site/assets": "assets" });

  const md = markdownIt({ html: true, linkify: true });

  // Give each heading the same anchor that Roadmarks links to.
  md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
    tokens[idx].attrSet("id", RoadMarks.prototype.linkize(tokens[idx + 1].content));
    return self.renderToken(tokens, idx, options);
  };

  // Renders a Markdown file from the repository without its level 1
  // heading, because the page template shows the title.
  eleventyConfig.addFilter("markdown", (source, fromRel) =>
    md
      .render(source.replace(/^# .*\n/m, ""))
      .replace(/href="([^"]+)"/g, (_, href) => `href="${siteHref(href, fromRel)}"`)
  );

  eleventyConfig.addGlobalData("site", { url: SITE_URL, repo: REPO });

  return {
    dir: { input: "site", output: "site/_site" },
    pathPrefix: "/roadmarks/",
  };
}
