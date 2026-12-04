# Images and definitions

<!-- RM(noparent,notop) -->

* [List images](#list-images)
* [List definitions](#list-definitions)
* [Write a table](#write-a-table)


<!-- /RM -->

## List images

To list the images in each file of a tree, add `list-images`:

```html
<!-- RM(tree:*,list-images,nocontent) -->
<!-- /RM -->
```

Roadmarks lists each image by its alternative text, under the file that
shows it.

## List definitions

Roadmarks treats text in double underscores, such as `__webhook__`, as a
definition. To list the definitions in each file, add
`list-definitions`:

```html
<!-- RM(tree:*,list-definitions,nofiles,nocontent) -->
<!-- /RM -->
```

## Write a table

To write an index as a table, add `table`. Each row names a definition,
an image, or a title, and links to the pages that use it:

```html
<!-- RM(tree:*,list-definitions,nofiles,nocontent,table) -->
<!-- /RM -->
```

Roadmarks writes:

```markdown
Name | Page
---- | -------------
 webhook | [Events](docs/events.md), [Setup](docs/setup.md)
```
