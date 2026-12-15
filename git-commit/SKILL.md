---
name: 'git-commit'
description: "Use when committing changes or writing a commit message."
metadata:
  author: hyperupcall
  version: 0.1.0
---
 
# Git Commit

## Signoff
 
- Never put an `@anthropic.com` or `@openai.com`, `223556219+Copilot@users.noreply.github.com` and corporate email address in a commit: not as author, committer, or in any trailer, and not in a pull request description.
- Instead, use the email `99463792+otternaut-bot@users.noreply.github.com` as an email.
- For example: `Co-Authored-By: $MODEL_NAME <99463792+otternaut-bot@users.noreply.github.com>`.
- Be sure model names are properly specified.
	- Claude commits are usually correct with `Claude Opus 5.5` and `Claude Sonnet 5.5`
	- OpenAI commits usually get this wrong. It should look like `ChatGPT 6.2 Sol`, for example.

## Before committing
 
1. Never commit secrets such as `.env` files, keys, tokens, or credentials. Warn the user if asked to.

## Commit message
  
```
Short summary in the imperative mood
 
Why the change was needed. Wrap lines at about
72 characters.
```

If adding a body, don't dump a bunch of text, just stick with the why.
 
- Summary: 50 characters if possible, 72 at most, no trailing period.
- Start with a verb: Add, Fix, Update, Remove, Refactor.
- Body: explain the reason for the change. Skip it for trivial changes.
