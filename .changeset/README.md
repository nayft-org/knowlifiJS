# Changesets

This directory contains [Changesets](https://github.com/changesets/changesets) for KnowlifiJS.

When you make a change that should be released, run:

```bash
npm run changeset
```

and follow the prompts to describe your change and pick a semver bump
(`patch`, `minor`, or `major`). Commit the generated file alongside your
change — the release workflow will use it to version the package and update
`CHANGELOG.md` automatically.
