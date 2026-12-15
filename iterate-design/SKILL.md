---
name: 'iterate-design'
description: 'Use when iterating a visual design.'
metadata:
  author: hyperupcall
  version: 0.1.0
---

# Prototype Design

Your job is to help me arrive at very small set of final designs. I'll give you a description of the current design, with images. I'll tell you what elements or groups of elements or general things to change and vary in the interface. You will create several revisions and iterations of those elements, showing me what they look like in context of the whole screen.

Given the design I showed you, You must think deeply about the fundamental aspects of the design and the orthogonalities that are embedded within it. Based on that thinking, create several new design iterations that improve on it, in different dimensions. Create the maximum amount of variations that make sense. It is important that for each meta-variation, you create subvariations, but not too many.

Be sure to follow best practices for UI and UX.

## HTML Page

Your output is an HTML page that shows all the information in a useful way. Show the information in the context of the existing app, but don't spent too many tokens and perfectly represent it, just do a good enough job so that I can see the design elements. 

I want you to add controls at the top and maybe the left side so that I can parameterize what is shown. But, only let me change higher level, or abstract details of the design, never small things like width or font size, you need to make those choices yourself. Let me select one or more (or all) metadata designs to show side-by-side. Same with subvariations, let me see one or more (or all) of them side-by-side. Use `Alt+h`, `Alt+l`, `Alt+j`, `Alt+k`, `Enter`, `Tab`, etc. to do some basic keyboard navigation with the controls.

Consider that the application has domain-specific state. I want you to be able to change the state at a high-level so I can see the user interface throughout the whole lifecycle of the human interaction.

The output HTML should go in `.hidden/prototypes/`. Print to the user a high-level description of what you did, then at the bottom, where the HTML file was written to, and a clickable link to open it in the default browser.

In the interface, have some way to go through each metavariation at once, checking off which variation that I like. At the end of that, I want text to copy and paste as prompt, specifying what elements I want to keep.

## Iterating

The user should tell you what design or designs they prefer, and elements of other designs they want to reuse in the iteration step. After the human tells you their thoughts, return a similar HTML page, but only show variations of the design(s) they liked and elements they liked. You can still add in new variations in this step, but they should generally be a bit smaller.

Keep going until the user it satisfied with the results.

## Implementing

When implementing the prototype design in code, it is absolutely paramount that the design fits into the already existing design patterns, design tokens, and design philosophy of the existing app. It must fit in.
