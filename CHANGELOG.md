# Changelog

## 2.0.0

 * BREAKING CHANGE needs Node.js 18.3 or later. Version 1.6.3 still works
   on older Node.js versions
 * The markup is unchanged: `<!-- RM(...) -->`, `RM-IGNORE`, and
   `.roadmarksignore` work as before. So do the `-d`, `-f`, `-v`, and
   `-h` flags
 * `npm audit --omit=dev` reports no vulnerabilities. Marked 15 replaces
   Marked 0.3. A small built-in file finder replaces `glob`, `slash`, and
   `wildglob`. Node.js `util.parseArgs` replaces `command-line-args`.
   `lodash` and `each-async` are gone
 * `README.md` counts as the directory index in any letter case, such as
   `README.MD`, on every operating system. Links to it use the file name
   as it is on disk
 * The top `README.md` no longer links to itself as its own parent or top
 * Navigation links read "Go to parent" and "Go to top", not "Got to"
 * `.gitignore` rules now apply, as the documentation says. Before, the
   parser ignored them unless the file held a `!` rule
 * A directory that holds only a `README.md` appears in the file tree
   (#7)
 * Files come back in the same order on every system (#11)
 * An `RM-IGNORE` block closes even when no blank line follows the
   heading inside it
 * `roadmarks -d <dir>` works from any working directory. Before, it
   read the files relative to the working directory
 * `-vv` and `-vvv` raise the log level; `-h` prints usage
 * `require('roadmarks')` works: `main` points at `src/RoadMarks.js`
 * Fix a crash with `list-images` or `list-definitions` when a
   directory has no `README.md`
 * A new README and documentation in `doc/`, a `LICENSE` file, and
   Ko-fi links in `funding`
 * A website at https://sielay.github.io/roadmarks/, built from the
   README and `doc/`, with `llms.txt`
 * Tests run on the Node.js test runner, against a fixture project in
   `test/fixture`, on Node.js 18, 20, and 22 in GitHub Actions
