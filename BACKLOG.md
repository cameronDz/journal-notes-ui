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

### State (`src/state/`)

- **Data from the storage API isn't checked.** Notes and note IDs are trusted to have the right shape, though stored notes keep the shape of the `_version` they were saved with. The four places where they enter typed code (`getNote`'s note in `state/editor/useEditorActions.ts`, `fetchArticles`' index and `fetchEntireListPayload`'s list in `state/notes/useNotesActions.ts`, and `addToIndex`'s list in `libs/saveNote.ts`) are marked with `@ts-expect-error`. Found in T-C.
- **Notes that fail to load are missing without a word** (`state/notes/useNotesActions.ts`). Nothing shows `errorIndex` or `errorNotes`: if the index request fails, the home page says there are no articles. A batch that fails is only logged, and `isLoadedAll` is still set after "load-all", which disables the nav bar's button, so the notes can't be loaded again without a reload. Found by reading the code while moving the notes to context.
- **A note saved while the notes are loading can disappear from the pages** (`fetchEntireListPayload` in `state/notes/useNotesActions.ts`). The load replaces the whole list when it ends, so a new or edited note goes back to what the load had fetched until the next load. Storage isn't affected. Found by reading the code while moving the notes to context.
- **A second sign-in can leave two refresh timers running** (`fetchToken` in `state/auth/useAuthActions.ts`). It starts a timer without stopping the previous one, and `clearToken` stops only the newest. The dialog offers "Signin" only without a token, so this takes a reply with no token in it, to the sign-in or to a refresh: it is stored as `""`, with the timer running and no error shown. The next sign-in aborts the old timer's signal, so that timer only logs an error every 5 minutes until the page is reloaded. Found while moving the sign-in state to context.
- **Clearing the credentials during a refresh signs the user in again** (`clearToken` in `state/auth/useAuthActions.ts`). It stops the timer but not a refresh request already sent, whose token is stored when it arrives. Found while moving the sign-in state to context.

### Pages (`src/auth/`, `src/sections/`)

- **A note that fails to load leaves an empty, enabled edit form** (`sections/editor/editorSectionV2.tsx`). Nothing shows `errorLoadNote`. The form has a new ID, so saving it sends `PUT /update/<new id>` and reports success, but the ID is never added to the index. Found by reading the code while moving the editor to context.
- **Opening another note while one is loading ends the loading state early** (`getNote` in `state/editor/useEditorActions.ts`). The aborted request sets `isLoadingNote` to false while the new one is still running, so the form is enabled and text typed then is replaced by the note. Found by reading the code while moving the editor to context.
- **Form values aren't checked** (`libs/generateFormValues.ts`, `sections/editor/`). The editor's values are a `Record<string, unknown>` built from the form schema, and are trusted to make a `Note`. The places where they are used as one are marked with `@ts-expect-error`: the clone's values, the saved note (`handleUploadClick`) and the card previews; and the values `inputContainerV2` passes to its fields (D2). Found in E2.

## Features and improvements

- [ ] **Explore the UI with Playwright** and suggest improvements.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.

## Tooling and code health

- [ ] **Resolve every `@ts-expect-error`.** Check each against the bugs above, then fix the bug or document it. Some suppressions in tests cover deliberately invalid inputs; keep those tests' intent.
- [ ] **Move the note-loading state into the editor page.** `note`, `isLoadingNote` and `errorLoadNote` (`state/editor/editorContext.tsx`) are only about the note being opened, so they don't need to be shared. `navTabs` reads `isLoadingNote` for the progress bar, which has to be solved first.
- [ ] **Remove guards the types made unnecessary.** Typed as generics, `handleFunction` and the `default*` helpers show calls that can't fail. Removing them changes code, so it is its own PR. Candidates: `defaultEventEmptyString(event)` in `simpleTextField` and in the editor's radio handler (the value is always a string); `defaultDuplicateArray(safeItems)` in `listFieldV2` and `defaultUniqueArray(clone)` in it too (always arrays); `?.` on module constants (`genericText` and `overviewText` in `articleOverview`); `Array.isArray(icons)` and `icon &&` on `leftNavBar`'s constant list; `availableTypes?.length` in `journalFormRadioSelect` (a required prop); `?.` on `event` in the sign-in dialog's handlers and `displayAllSection`'s `handleChangeOrderType`, and on `data` in the pages' `handleClickBtn` and `handleClickV2Btn`; `notes || []`, `clonedNotes?.length || 0` and `entryIds.length || 0` in `bookSection`; `Array.isArray(tagsFilter)` and `!!filterTagAvailable` in `displayAllSection`; and in the editor, `?.` on `location`, `parsedHash` and `journalForms`. Keep the `default*` calls on `editNote`'s fields: the note comes from the API unchecked. Every `handleFunction` call in `components/` takes an optional prop, so those stay.
- [ ] **Simplify the `test` command** (`package.json`). It starts Jest through `node` with `--experimental-vm-modules`, only because the editor save tests render the whole app and so load `react-router`, which ships only ES modules. Running `jest` directly fails on those files, and the flag is experimental in Node. This may mean refactoring the tests so they don't load `react-router` (render the editor alone, with the router mocked), at the cost of not testing navigation there; the smoke test covers some of it. Converting `react-router` with Babel isn't enough by itself: one of its files uses `import.meta`.
- [ ] **Screenshot baselines in the smoke test** (`toHaveScreenshot`), generated in CI because Windows and Linux render differently.

## To watch

Recheck these in every PR that changes dependencies.

- **TypeScript 7.** Held at 6.0 (`typescript ~6.0.3`) because `typescript-eslint` supports 7 only through experimental native backends, still with 6 installed beside it (typescript-eslint#13496). At 2026-12-31, `typescript-eslint` 8.79.0 requires `typescript >=4.8.4 <6.1.0`. When it supports 7 alone, moving is its own PR: 7 removes every option 6.0 deprecates, and none is used here.
- **Dev-only audit advisories, none in the bundle.** `pnpm audit` reports 23 (2026-12-31); GitHub's Dependabot shows 16 open alerts.
  - `html-minifier-terser` 6.1.0 (8 advisories, 2 high), through `html-webpack-plugin` and webpack's minimizer: no patched version (8.0.0 is the latest). It runs at build time, on the project's own `index.html`.
  - `glob` and `minimatch` through Jest (`babel-plugin-istanbul`, `jest-runtime`, `@jest/reporters`), and `parse5` through jsdom 26: fixed only in ESM-only majors, so overriding them could break Jest. Jest 30.5.2 is still the latest.
  - `domutils` 2.8.0 (5 advisories, 2 high) and `css-what` 6.2.2 (3, moderate), through `html-webpack-plugin` → `pretty-error` → `renderkid`, which only formats build errors: fixed in `domutils` 4.1.0 and `css-what` 8.1.0, two majors up. Try overrides, or accept them as above.
- **Jest keeps its own Babel 7.** `jest-config` and `jest-snapshot` depend on `@babel/core` 7. `jest.config.js` loads the project's `babel-jest` (Babel 8) instead, and `pnpm peers check` reports Babel 7 syntax plugins (through `babel-preset-jest`) as unmet peers; they are harmless. Drop this when Jest moves to Babel 8.

## Considered, not planned

Migrations, not fixes. Each would need its own plan: the React Compiler, Vite or Rspack instead of webpack, Vitest instead of Jest, type-aware lint rules, typed SCSS class names, and runtime validation of API data (zod or similar).
