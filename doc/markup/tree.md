# Trees of files

<!-- RM(noparent,notop) -->

* [List the files in subfolders](#list-the-files-in-subfolders)
* [Choose a path](#choose-a-path)
* [Limit the depth](#limit-the-depth)
* [Navigation links](#navigation-links)


<!-- /RM -->

## List the files in subfolders

To list the Markdown files in the subfolders of the current folder, set
`tree` to `*`:

```html
<!-- RM(tree:*) -->
<!-- /RM -->
```

Roadmarks links each file by its title. A folder with a `README.md`
takes the title of that file.

## Choose a path

The `tree` path is relative to the folder of the file. Some examples:

Value | Lists
----- | -----
`tree:/` | Files in the current folder and its subfolders.
`tree:*` | Files in the subfolders of the current folder.
`tree:doc` | Files in the `doc` folder.
`tree:./../*` | Files in the subfolders of the parent folder.

## Limit the depth

To list fewer levels of folders, set `depth`:

```html
<!-- RM(tree:*,depth:1) -->
<!-- /RM -->
```

## Navigation links

In a file below the top folder, Roadmarks also writes links to the
parent `README.md` and to the top `README.md`, when they exist:

```markdown
[Go to parent](./README.md) | [Go to top](/README.md)
```

To leave them out, add `noparent` or `notop`. To add links to the
previous and next file in the folder, add `nosiblings:false`.
