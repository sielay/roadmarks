# Roadmarks

Roadmarks writes and updates the tables of contents and navigation in
your Markdown documentation. You mark a place with an HTML comment.
Roadmarks fills it with links to the headings in the file, to the other
Markdown files in the project, or to both.

Website: [sielay.github.io/roadmarks](https://sielay.github.io/roadmarks/).

This README uses Roadmarks for its own table of contents.

<!-- RM-IGNORE -->
## Contents
<!-- /RM-IGNORE -->

<!-- RM(tree:doc) -->

* [Why Roadmarks](#why-roadmarks)
* [Features](#features)
* [Example](#example)
* [Installation](#installation)
* [Usage](#usage)
  * [Markup](#markup)
  * [Rules](#rules)
* [Related projects](#related-projects)
* [Changelog](#changelog)
* [Made by](#made-by)
* [Credits](#credits)
* [Licence](#licence)
****

* [Documentation](./doc)
  * [Command line](./doc/cli.md)
  * [Installation](./doc/installation.md)
  * [Markup](./doc/markup)
    * [Headings](./doc/markup/contents.md)
    * [Ignore blocks](./doc/markup/ignore.md)
    * [Images and definitions](./doc/markup/indexes.md)
    * [Trees of files](./doc/markup/tree.md)



<!-- /RM -->

## Why Roadmarks

Many tools write a table of contents for one Markdown file. Roadmarks
also lists the files in your documentation folders, so a project with
many pages gets navigation that stays up to date. Run it from your build
or before each commit, and the links follow your files.

## Features

* Lists the headings of a file, with links to their anchors.
* Lists the Markdown files in a folder tree, by title.
* Adds links to the parent, top, previous, and next page.
* Indexes images and definitions across files, as a list or a table.
* Leaves code blocks and `RM-IGNORE` blocks alone.
* Skips files that `.gitignore` lists, and folders with their own `.git`
  or `.hg` repository.
* Writes plain Markdown, so GitHub, npm, and other viewers show it.

## Example

Before you run Roadmarks, `README.md` holds an empty comment pair:

```markdown
# My project

<!-- RM(tree:docs) -->
<!-- /RM -->

## Install

## Usage
```

After you run `roadmarks`, the comments hold the links:

```markdown
# My project

<!-- RM(tree:docs) -->

* [Install](#install)
* [Usage](#usage)
****

* [docs](./docs)
  * [Configuration](./docs/configuration.md)
  * [Deployment](./docs/deployment.md)



<!-- /RM -->

## Install

## Usage
```

Run it again after you change a heading or add a file, and Roadmarks
rewrites the links between the comments.

## Installation

Roadmarks needs Node.js 18.3 or later.

```bash
npm install --save-dev roadmarks
```

To use the command in any folder, install it globally with
`npm install --global roadmarks`. See [Installation](./doc/installation.md).

## Usage

To process every Markdown file in the current folder and its
subfolders, run:

```bash
roadmarks
```

To process another folder, run:

```bash
roadmarks -d /path/to/my/project
```

To process one file, run:

```bash
roadmarks -f /path/to/my/file.md
```

See [Command line](./doc/cli.md) for every option and for the
`.roadmarksignore` file.

### Markup

A Roadmarks comment pair marks the place for the links. Options go in
brackets:

```html
<!-- RM -->
<!-- /RM -->

<!-- RM(depth:1) -->
<!-- /RM -->

<!-- RM(tree:*,nocontent,noparent,notop) -->
<!-- /RM -->
```

To keep a part of a file out of the table of contents, wrap it in an
ignore block:

```html
<!-- RM-IGNORE -->
<!-- /RM-IGNORE -->
```

See [Markup](./doc/markup/README.md) for every option.

### Rules

* The level 1 heading names the file in lists. If the file has none,
  Roadmarks uses the file name.
* A `README.md`, in any letter case, stands for its folder.
* Lists of files are in alphabetical order of their titles.
* A table of contents that has both headings and files lists the
  headings first.

## Related projects

These tools write a table of contents for a single file:

* [markdown-toc](https://www.npmjs.com/package/markdown-toc)
* [marked-toc](https://www.npmjs.com/package/marked-toc)
* [md2toc](https://www.npmjs.com/package/md2toc)
* [md-toc](https://www.npmjs.com/package/md-toc)

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## Made by

Made by [Lukasz Sielski](https://sielay.com). I build small products and
help businesses run themselves. See what else I make at
[sielay.com](https://sielay.com).

If Roadmarks saves you time, you can
[support me on Ko-fi](https://ko-fi.com/K3E32BRVZQ).

## Credits

Thanks to [Patrick Polloni](https://github.com/kimu) for comments that
improved Roadmarks. Roadmarks reads Markdown with
[Marked](https://github.com/markedjs/marked).

This project was first called [tocmd](https://github.com/sielay/tocmd).

## Licence

MIT. See [LICENSE](./LICENSE).
