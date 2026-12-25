---
name: 'iterate-design'
description: 'Use when iterating a visual design.'
license: MPL-2.0
metadata:
  author: hyperupcall
  version: 1.0.0
---

# Iterate Design

Your job is to help me arrive at very small set of final designs. You'll either iterate on the existing design, or be told to create a new design, but inspired by some other thing.

I'll tell you what elements or groups of elements or general things to change and vary in the interface; if not, decide on your own. You will create several revisions/variations/changes of those elements, showing me what they look like in context of the whole screen.

Given the design and concepts, You must think deeply about the fundamental aspects of the design and the orthogonalities that are embedded within it. Based on that thinking, your designs should improve on it, in different dimensions. Create the maximum amount of metavariations/variations that make sense. It is important that for each meta-variation, you create subvariations, but not too many. But, only let me change higher level, or abstract details of the design, never small things like width or font size, you need to make those choices yourself.

Be sure to follow best practices for UI and UX. Do plenty of research of how things should look like, but strive to show me outside-the-box things because that's what I'm looking for. If something is directly inspired by researching a thing, mention that in the final output.

Show the specific design variations that the user wants in the context of the existing app, but don't spent too many tokens and perfectly represent it, just do a good enough job so that I can identify the design elements.

Consider that the application has domain-specific state that can change what the interface looks like. Such as, the user interface throughout the whole lifecycle of the human interaction. Remember this state and allow for parameterizing the look of the interface based on these values.

When implementing the design in code, it is absolutely paramount that the design fits into the already existing design patterns, design tokens, and design philosophy of the existing app. It must fit in.

## HTML Page

You will generate an id for the current design and write an HTML file for it at `.hidden/designs/$ID.html`. After each iteration, append a `-N` to the leaf of the path.

Each HTML is special and has the following format:

```html
<script id="design-metadata" type="application/json">...</script>

<template id="A1">...</template>
<template id="A2">...</template>
<template id="B1">...</template>
...
```

And so on, where `A` is a metavariation and that metavariation has variations `A` and `A2`. You can validate the `design-metadata` schema with `pnpx ajv-cli validate -s schema.json -d data.json`, be sure its ids match the ids in the templates.

Previously, I recommended considering parameterizing the interface based on values. Use the schema to embed that within the artifact.

The review page in `assets/page.html` uses compact spacing around the previews and Notes. Design parameters appear in the top bar and above the controls beside each metavariation’s Notes. The sidebar separates metavariation groups with dividers and uses compact, indented variant rows with bold IDs. Select a metavariation to focus it and select it again to return to the full board. A checkmark appears beside a metavariation whenever any of its variants has a thumbs-up or thumbs-down rating.

When done, give the user the `node` command to run the server, or have option to automatically start it.
