# Backlog

Every known bug and every planned change that isn't done yet, in one place. It replaces `docs/known-bugs.md`, `docs/future-features-backlog.md`, the README's TODO list and the open items of the completed upgrade and TypeScript plans (all in git history).

- **One PR per item, or per group of closely related items** (the same code, or one fix that needs the other). A bug fix is a patch version. The PR that finishes an item removes its entry here.
- **Bugs found but not fixed go here**, under their area: where it is, what goes wrong, and when it was found. A refactor or conversion never fixes a bug on the side: a PR that only restructures code must not change behaviour.
- **Until a bug is fixed, the code is marked** with `// @ts-expect-error -- <reason>` (the reason ends with `(BACKLOG.md)`), or typed as it behaves.

## Bugs

### Libraries (`src/libs/`)

- **`journalForms[journalTypes.NONE]` is `undefined`** (`libs/types.ts`). `journalTypes.NONE` is `""`, but the matching form's key is `NONE`. The editor reads it with `?.`. Indexing `journalForms` with a `JournalType` is a type error until it is narrowed to a `NoteJournalType`, so the editor's `journalForms?.[type]` is marked with `@ts-expect-error` (E2). Found in T-B.
- **Old video game notes are stored as articles.** Until 4.3.2 the VIDEO_GAME form saved its notes with `journalType: "ARTICLE"`, and those notes stay that way. Decide whether to find and correct them in storage; they can be recognised by fields only that form has (`system`, `playedDate`, `plotSynopsis`). Found in T-B.
- **`sortByCreatedDate` uses `""` for missing notes** (`libs/sorts.ts`). It works (`"".createdDate` is `undefined`) but doesn't fit the type. Found in T-B.

### Redux state (`src/state/`)

- **An index update that fails after leaving the editor isn't reported** (`libs/saveNote.ts`, `sections/editor/editorSectionV2.tsx`). Leaving during the upload cancels it, but once a new note is stored its index update continues in the background. If that fails, the note is stored but not listed, and nothing says so. The downloaded JSON copy has its ID. Found 2026-12-31.
- **Retrying an upload whose response was lost may not work** (`libs/saveNote.ts`). If the note was stored but the response never arrived, the retry sends `POST /upload/:id` with an ID that already exists. Check in the storage API whether it accepts that; if not, the retry should check for the note first (`GET /object/:id`) and update it. Found 2026-12-31.
- **`state.editor.isLoadingIndex` doesn't exist** (`mapStateToProps` in `sections/editor/editorSectionV2.tsx` and `sections/tabs/navTabs.tsx`). The editor state has no `isLoadingIndex`, so these reads are always `undefined`. The editor's `GET_INDEX_*` action types are neither dispatched nor reduced. Both reads are marked with `@ts-expect-error` (E1, E2). Found in T-C.
- **Aborting the notes fetch does nothing** (`state/notes/actions.ts`, `fetchArticles`). It never passes its `signal` to `fetch`, nor to `fetchEntireListPayload`, so `appContainer`'s `abortCtrlFetchAll.abort()` cancels nothing. Found in T-C.
- **Data from the storage API isn't checked.** Notes and note IDs are trusted to have the right shape, though stored notes keep the shape of the `_version` they were saved with. The three places where they enter typed state (`getNote`'s note in `state/editor/actions.ts`, and `fetchArticles`' index and `fetchEntireListPayload`'s list in `state/notes/actions.ts`) are marked with `@ts-expect-error`. Found in T-C.

### Components (`src/components/`)

- **`ListBulletpoints` keys entries by an `id` they never have** (`components/displays/listBulletpoints.tsx`, and `bookSection`'s resource list in `sections/books/bookSection.tsx`). The list fields save entries as `{ createDate, [elementName] }`, so `point.id || index` (`res.id || idx` in `bookSection`) is always the index. The editor form (`journalFormV2`) keys its inputs the same way, by `input.id || index`, and form inputs have no `id` either. Harmless. Found in D1 (`bookSection` in E1, the form in E2).
- **A list field's Add button stays disabled while typing** (`components/inputs/listFieldV2.tsx`). `SimpleTextField` reports its value (`onUpdate`) only on blur, so Add is enabled only after the text field loses focus.

### Pages (`src/auth/`, `src/sections/`)

- **`bookSection`'s misc button never shows** (`sections/books/bookSection.tsx`). `isButtonMisc` needs `data.bookId !== meta[bookId].bookId`, but every entry under a book has that `bookId`, and `updatedNotesKeys` is never filled. Found in E1, by reading, not by tsc.
- **Going from the edit page to `create-v2` keeps the note** (`sections/editor/editorSectionV2.tsx`). Both routes render the same component, so React keeps its state: the form still holds the edited note with its ID, and saving uploads it as new (`POST /upload/:id` with an existing ID). Confirmed with a test, 2026-12-31.
- **Form values aren't checked** (`libs/generateFormValues.ts`, `sections/editor/`). The editor's values are a `Record<string, unknown>` built from the form schema, and are trusted to make a `Note`. The places where they are used as one are marked with `@ts-expect-error`: the clone's values, the saved note (`handleUploadClick`) and the card previews; and the values `inputContainerV2` passes to its fields (D2). Found in E2.
- **The sign-in dialog's first render has no alert severity** (`auth/requestTokenDialog.tsx`). `dialogSeverity` starts as `""`, which isn't an MUI `Alert` severity, until the first effect sets it. The dialog is closed on the first render in the app, so it isn't seen. Harmless. Found in E1.
- **Sort options don't work properly on mobile and tablet.** From the README's TODO list.

### Type checking

- **`Array.isArray` turns `readonly` arrays into `any[]`** (TypeScript issue #17002). TypeScript declares `Array.isArray(arg: any): arg is any[]`, so narrowing a `readonly T[] | null` gives `any[]`, and a callback over it gets `any` with no error. This is a type gap, not a runtime bug. The editor form annotates the `map` callback's parameter (`journalFormV2`: `(input: FormInput, index) => ...`); `ListBulletpoints`' `points.map` callback still gets `any`. `tagsDisplay`, `generateFormValues` and `generateTagList` narrow `readonly` arrays too, but read only `.length`. The likely fix: a type-only global overload in a `.d.ts` (`interface ArrayConstructor { isArray(arg: unknown): arg is readonly unknown[]; }`), then removing the per-site annotations. Found in E2.

## Features and improvements

- [ ] **Explore the UI with Playwright** and suggest improvements. Best after the visible bugs above are fixed.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.
- [ ] **Shrink the bundle** (570 KiB; `bundle.js` 583,508 bytes at 4.4.1), which triggers webpack's size warnings. Split the code by route (`React.lazy` for the editor and the books page). The README's older idea, serving React and MUI from an S3 assets bucket, is the alternative.

## Tooling and code health

- [ ] **Resolve every `@ts-expect-error`.** Check each against the bugs above, then fix the bug or document it. Some suppressions in tests cover deliberately invalid inputs; keep those tests' intent.
- [ ] **Fix the lint warnings** (`pnpm lint`: 33 warnings across 17 files, no errors), then **add `pnpm lint` and `prettier --check .` to CI** so the backlog doesn't come back.
- [ ] **Remove Redux and move state management to React context.** Replace the `auth`, `editor` and `notes` slices (`src/state/`) with context providers, the 7 `connect`ed components with hooks that read them, and the thunks with functions the providers expose, then drop `redux`, `react-redux` and `redux-thunk`. Context re-renders every consumer when its value changes, so keep one context per slice rather than a single store. It needs its own plan. The Redux bugs above (`isLoadingIndex`, aborting the notes fetch) should be fixed first or designed out, not carried over.
- [ ] **Remove guards the types made unnecessary.** Typed as generics, `handleFunction` and the `default*` helpers show calls that can't fail. Removing them changes code, so it is its own PR. Candidates: `defaultEventEmptyString(event)` in `simpleTextField` and in the editor's radio handler (the value is always a string); `defaultDuplicateArray(safeItems)` in `listFieldV2` and `defaultUniqueArray(clone)` in it too (always arrays); `?.` on module constants (`genericText` and `overviewText` in `articleOverview`); `Array.isArray(icons)` and `icon &&` on `leftNavBar`'s constant list; `handleFunction(getAllNotes, ...)` in `appContainer` (connect always passes it); `availableTypes?.length` in `journalFormRadioSelect` (a required prop); `?.` on `event` in the sign-in dialog's handlers and `displayAllSection`'s `handleChangeOrderType`, and on `data` in the pages' `handleClickBtn` and `handleClickV2Btn`; `notes || []`, `clonedNotes?.length || 0` and `entryIds.length || 0` in `bookSection`; `Array.isArray(tagsFilter)` and `!!filterTagAvailable` in `displayAllSection`; and in the editor, `?.` on `location`, `parsedHash` and `journalForms`. Keep the `default*` calls on `editNote`'s fields: the note comes from the API unchecked. Every `handleFunction` call in `components/` takes an optional prop, so those stay.
- [ ] **Simplify the `test` command** (`package.json`). It starts Jest through `node` with `--experimental-vm-modules`, only because the editor save tests render the whole app and so load `react-router`, which ships only ES modules. Running `jest` directly fails on those three files, and the flag is experimental in Node. This may mean refactoring the tests so they don't load `react-router` (render the editor alone, with the router mocked), at the cost of not testing navigation there; the smoke test covers some of it. Converting `react-router` with Babel isn't enough by itself: one of its files uses `import.meta`.
- [ ] **Screenshot baselines in the smoke test** (`toHaveScreenshot`), generated in CI because Windows and Linux render differently. Would protect the lint cleanup.

## To watch

Recheck these in every PR that changes dependencies.

- **TypeScript 7.** Held at 6.0 (`typescript ~6.0.3`) because `typescript-eslint` supports 7 only through experimental native backends, still with 6 installed beside it (typescript-eslint#13496). At 2026-12-30, `typescript-eslint` 8.79.0 requires `typescript >=4.8.4 <6.1.0`. When it supports 7 alone, moving is its own PR: 7 removes every option 6.0 deprecates, and none is used here.
- **Dev-only audit advisories, none in the bundle.** `pnpm audit` reports 21 (2026-12-30); GitHub's Dependabot shows 14 open alerts.
  - `html-minifier-terser` 6.1.0 (8 advisories, 2 high), through `html-webpack-plugin` and webpack's minimizer: no patched version (8.0.0 is the latest). It runs at build time, on the project's own `index.html`.
  - `glob` and `minimatch` through Jest (`babel-plugin-istanbul`, `jest-runtime`, `@jest/reporters`), and `parse5` through jsdom 26: fixed only in ESM-only majors, so overriding them could break Jest. Jest 30.5.2 is still the latest.
  - `domutils` 2.8.0 (1 high, 1 moderate) and `css-what` 6.2.2 (moderate), through `html-webpack-plugin` → `pretty-error` → `renderkid`, which only formats build errors: fixed in `domutils` 4.1.0 and `css-what` 8.1.0, two majors up. Try overrides, or accept them as above.
- **Jest keeps its own Babel 7.** `jest-config` and `jest-snapshot` depend on `@babel/core` 7. `jest.config.js` loads the project's `babel-jest` (Babel 8) instead, and `pnpm peers check` reports Babel 7 syntax plugins (through `babel-preset-jest`) as unmet peers; they are harmless. Drop this when Jest moves to Babel 8.

## Considered, not planned

Migrations, not fixes. Each would need its own plan: the React Compiler, Vite or Rspack instead of webpack, Vitest instead of Jest, type-aware lint rules, typed SCSS class names, and runtime validation of API data (zod or similar).
