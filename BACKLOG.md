# Backlog

Every known bug and every planned change that isn't done yet, in one place. It replaces `docs/known-bugs.md`, `docs/future-features-backlog.md`, the README's TODO list and the open items of the completed upgrade and TypeScript plans (all in git history).

- **One PR per item, or per group of closely related items** (the same code, or one fix that needs the other). A bug fix is a patch version. The PR that finishes an item removes its entry here.
- **Bugs found but not fixed go here**, under their area: where it is, what goes wrong, and when it was found. A refactor or conversion never fixes a bug on the side: a PR that only restructures code must not change behaviour.
- **Until a bug is fixed, the code is marked** with `// @ts-expect-error -- <reason>` (the reason ends with `(BACKLOG.md)`), or typed as it behaves.

## Next up

The details are in the sections below.

1. Explore the UI with Playwright.

## Bugs

### Libraries (`src/libs/`)

- **Old video game notes are stored as articles.** Until 4.3.2 the VIDEO_GAME form saved its notes with `journalType: "ARTICLE"`, and those notes stay that way. Decide whether to find and correct them in storage; they can be recognised by fields only that form has (`system`, `playedDate`, `plotSynopsis`). Found in T-B.

### Pages (`src/auth/`, `src/sections/`)

- **A note saved from the edit page without an ID is never listed** (`sections/editor/editorSectionV2.tsx`). The nav bar's "edit-v2" icon opens `/edit-v2` with no `?id=`, where the form is empty and enabled. Saving sends `PUT /update/<new id>` and reports success, but the ID is never added to the index. Found while fixing the edit page's load errors.
- **Notes without a type open as an empty form** (`sections/editor/editorSectionV2.tsx`). 97 of the 1,318 stored notes (2026-12-31) have no `journalType`. The pages show them as articles, but the edit page has no form for them. Decide whether to give them a type in storage or to edit them as articles. Found while checking the data from the storage API.

## Features and improvements

- [ ] **Explore the UI with Playwright** and suggest improvements.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.

## Tooling and code health

- [ ] **Separate files for large packages** (React, React DOM, MUI), from our own minified build or a CDN. On GitHub Pages this saves visitors no download: every deploy changes the ETag of every file, so browsers fetch unchanged ones again. It pays off only if the files come from a CDN at runtime (jsDelivr lets browsers keep them for a year, and can serve files from this repo), which makes the app depend on that CDN, or if the site moves to a host with configurable cache headers. Measured 2026-12-31 (4.5.8):
  - React 19 and MUI 9 publish no minified browser files. jsDelivr's generated ones for MUI are 108 files (1.2 MB) and pull in three more versions of React, which can break hooks. `umd-react` on npm is an unofficial rebuild.
  - Our own webpack build of only React and React DOM works best: a 221 KB file next to a 419 KB `bundle.js`, with the same total download. The rest of the app uses it through `externals`. Adding the MUI parts in use makes it 484 KB, and it needs a rebuild for each new MUI component. Both pass the smoke tests.
  - If the file is committed, CI must check that it matches `package.json`, and the build must fail if React also ends up in `bundle.js`.

## To watch

Recheck these in every PR that changes dependencies.

- **TypeScript 7.** Held at 6.0 (`typescript ~6.0.3`) because `typescript-eslint` supports 7 only through experimental native backends, still with 6 installed beside it (typescript-eslint#13496). At 2026-12-31, `typescript-eslint` 8.79.0 requires `typescript >=4.8.4 <6.1.0`. When it supports 7 alone, moving is its own PR: 7 removes every option 6.0 deprecates, and none is used here.
- **Overrides for audit advisories** (`pnpm-workspace.yaml`). `glob` 15, `minimatch` 11 and `parse5` 8 replace the older versions that Jest 30.5.2 and jsdom 26 ask for, which have advisories. They are ESM-only, and work because Node 24 can `require()` ES modules. Remove each one when Jest and jsdom ask for a patched version themselves. With them, `pnpm audit` reports nothing (2026-12-31).
- **Jest keeps its own Babel 7.** `jest-config` and `jest-snapshot` depend on `@babel/core` 7. `jest.config.js` loads the project's `babel-jest` (Babel 8) instead, and `pnpm peers check` reports Babel 7 syntax plugins (through `babel-preset-jest`) as unmet peers; they are harmless. Drop this when Jest moves to Babel 8.

## Considered, not planned

Migrations, not fixes. Each would need its own plan: the React Compiler, Vite or Rspack instead of webpack, Vitest instead of Jest, type-aware lint rules, typed SCSS class names, and runtime validation of API data (zod or similar).
