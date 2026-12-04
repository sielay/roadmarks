'use strict';

// File system helpers: a small synchronous glob, README lookup, and
// .gitignore checks. They replace the old glob, slash, and
// gitignore-parser dependencies.

var fs        = require('fs'),
    path      = require('path'),
    picomatch = require('picomatch');

var README = /^readme\.md$/i;

/**
 * Converts Windows path separators to forward slashes.
 * @param {String} p
 * @returns {String}
 */
function toPosix(p) {
    return p.replace(/\\/g, '/');
}

/**
 * Escapes a string for use inside a regular expression.
 * @param {String} string
 * @returns {String}
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isMagic(segment) {
    return /[*?[\]{}]|[+@!]\(/.test(segment);
}

/**
 * Lists every entry under a directory. It does not descend into .git or
 * .hg directories, or into directories reached through a symbolic link.
 * Directories it cannot read are skipped.
 *
 * @param {String} dir - absolute directory
 * @param {String} rel - path of dir relative to the walk root
 * @param {Array} out - receives {rel, dir} entries
 */
function walk(dir, rel, out) {
    var entries;
    try {
        entries = fs.readdirSync(dir, {withFileTypes: true});
    } catch (error) {
        return;
    }
    entries.forEach(function (entry) {
        var full = path.join(dir, entry.name),
            entryRel = rel ? rel + '/' + entry.name : entry.name,
            isDir = entry.isDirectory(),
            linked = entry.isSymbolicLink();

        if (linked) {
            try {
                isDir = fs.statSync(full).isDirectory();
            } catch (error) {
                return;
            }
        }
        out.push({rel: entryRel, dir: isDir});
        if (isDir && !linked && entry.name !== '.git' && entry.name !== '.hg') {
            walk(full, entryRel, out);
        }
    });
}

/**
 * Finds files and directories that match a glob pattern. Supports the
 * same syntax as the glob package, including `**` and extglobs such as
 * `+(a|b)`. The leading part of the pattern without glob characters is
 * taken literally.
 *
 * @param {String} pattern - absolute glob pattern
 * @param {Object} [options] - `dot: true` matches names that start with a dot
 * @returns {String[]} absolute paths with forward slashes
 */
function globSync(pattern, options) {
    var parts, i = 0, base, rest, isMatch, entries = [];

    options = options || {};
    pattern = path.posix.normalize(toPosix(pattern));
    parts = pattern.split('/');

    while (i < parts.length && !isMagic(parts[i])) i++;

    if (i === parts.length) {
        return fs.existsSync(pattern) ? [pattern] : [];
    }

    base = parts.slice(0, i).join('/');
    if (base === '') base = '/';
    if (/^[A-Za-z]:$/.test(base)) base += '/';
    rest = parts.slice(i).join('/');
    isMatch = picomatch(rest, {dot: !!options.dot});

    walk(base, '', entries);

    return entries.filter(function (entry) {
        return isMatch(entry.rel);
    }).map(function (entry) {
        return (base.slice(-1) === '/' ? base : base + '/') + entry.rel;
    });
}

/**
 * Tells whether a path is ignored by a .gitignore in the base directory.
 * @param {Object} gi - an `ignore` instance
 * @param {String} base - directory that holds the .gitignore
 * @param {String} item - absolute path to check
 * @returns {Boolean}
 */
function gitignored(gi, base, item) {
    var rel = toPosix(path.relative(base, item));
    if (rel === '' || rel.indexOf('../') === 0 || rel === '..' || path.isAbsolute(rel)) {
        return false;
    }
    try {
        return gi.ignores(rel);
    } catch (error) {
        return false;
    }
}

/**
 * Tells whether a file name is a README.md, in any letter case.
 * @param {String} name
 * @returns {Boolean}
 */
function isReadme(name) {
    return README.test(name);
}

/**
 * Finds the README.md of a directory, in any letter case.
 * @param {String} dir
 * @returns {String|null} the file name as it is on disk
 */
function findReadme(dir) {
    var names;
    try {
        names = fs.readdirSync(dir);
    } catch (error) {
        return null;
    }
    if (names.indexOf('README.md') >= 0) return 'README.md';
    names.sort();
    for (var i = 0; i < names.length; i++) {
        if (isReadme(names[i])) return names[i];
    }
    return null;
}

module.exports = {
    toPosix     : toPosix,
    escapeRegExp: escapeRegExp,
    globSync    : globSync,
    gitignored  : gitignored,
    isReadme    : isReadme,
    findReadme  : findReadme
};
