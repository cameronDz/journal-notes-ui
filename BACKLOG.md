# Backlog

Every known bug and every planned change that isn't done yet, in one place. It replaces `docs/known-bugs.md`, `docs/future-features-backlog.md`, the README's TODO list and the open items of the completed upgrade and TypeScript plans (all in git history).

- **One PR per item, or per group of closely related items** (the same code, or one fix that needs the other). A bug fix is a patch version. The PR that finishes an item removes its entry here.
- **Bugs found but not fixed go here**, under their area: where it is, what goes wrong, and when it was found. A refactor or conversion never fixes a bug on the side: a PR that only restructures code must not change behaviour.
- **Until a bug is fixed, the code is marked** with `// @ts-expect-error -- <reason>` (the reason ends with `(BACKLOG.md)`), or typed as it behaves.
- `docs/quick-wins-plan.md` picks the small items to do first.

## Bugs

### Libraries (`src/libs/`)

- **`isValidDate(null)` throws** (`libs/date.ts`). `typeof null` is `"object"`, so it calls `null.getTime()`, though its default argument is `null`. Every caller passes a `Date`. Found in T-B.
- **`latestArticle` throws on `null` entries** (`libs/latestArticle.ts`). When both notes compared are falsy, it reads `prev.createdDate`. It is typed to take notes, not `null`. Found in T-B.
- **`journalForms[journalTypes.NONE]` is `undefined`** (`libs/types.ts`). `journalTypes.NONE` is `""`, but the matching form's key is `NONE`. The editors read it with `?.`. Indexing `journalForms` with a `JournalType` is a type error until it is narrowed to a `NoteJournalType`, so the editors' `journalForms?.[type]` is marked with `@ts-expect-error` (E2). Found in T-B.
- **Video game notes are saved as articles** (`libs/types.ts`). The VIDEO_GAME form's `journalType` input defaults to `ARTICLE`. Notes already saved this way stay `ARTICLE` after the fix; finding and correcting them in storage is a separate decision. Found in T-B.
- **The PERSONAL_INTERVIEW form is named "Online Video"** (`libs/types.ts`). Found in T-B.
- **`sortByCreatedDate` uses `""` for missing notes** (`libs/sorts.ts`). It works (`"".createdDate` is `undefined`) but doesn't fit the type. Found in T-B.

### Redux state (`src/state/`)

- **`isProcessingNote` is never `true`** (`state/editor/actions.ts`, `upsertNote`). Nothing dispatches `UPSERT_NOTE_START`. When an existing note is saved (no index update), the editors clear the form as soon as saving starts instead of when the upload finishes, and don't disable the form during the upload. Found in T-C.
- **`state.editor.isLoadingIndex` doesn't exist** (`mapStateToProps` in `sections/editor/editorSection.tsx`, `editorSectionV2.tsx` and `sections/tabs/navTabs.tsx`). The editor state has no `isLoadingIndex`, so these reads are always `undefined`. The editor's `GET_INDEX_*` action types are neither dispatched nor reduced. The three reads are marked with `@ts-expect-error` (E1, E2). Found in T-C.
- **Aborting the notes fetch does nothing** (`state/notes/actions.ts`, `fetchArticles`). It never passes its `signal` to `fetch`, nor to `fetchEntireListPayload`, so `appContainer`'s `abortCtrlFetchAll.abort()` cancels nothing. Found in T-C.
- **`GET_NOTES_ALL_ERROR` loses its error** (`state/notes/actions.ts` and `reducer.ts`). The action carries the error as `err`, but the reducer reads `action.error`, so `errorNotes` would always be `"GENERAL ERROR"`. That outer `catch` runs only if a `dispatch` throws: each batch's fetch errors are caught and logged inside the loop. Found in T-C.
- **The `UPSERT_NOTE_*` action types start with a space** (`state/editor/types.ts`, for example `" UPSERT_NOTE_COMPLETED"`). Harmless, since they are still unique. Found in T-C.
- **Data from the storage API isn't checked.** Notes and note IDs are trusted to have the right shape, though stored notes keep the shape of the `_version` they were saved with. The three places where they enter typed state (`getNote`'s note in `state/editor/actions.ts`, and `fetchArticles`' index and `fetchEntireListPayload`'s list in `state/notes/actions.ts`) are marked with `@ts-expect-error`. Found in T-C.

### Components (`src/components/`)

- **`ListBulletpoints` keys entries by an `id` they never have** (`components/displays/listBulletpoints.tsx`, and `bookSection`'s resource list in `sections/books/bookSection.tsx`). The list fields save entries as `{ createDate, [elementName] }`, so `point.id || index` (`res.id || idx` in `bookSection`) is always the index. The editor forms (`journalForm`, `journalFormV2`) key their inputs the same way, by `input.id || index`, and form inputs have no `id` either. Harmless. Found in D1 (`bookSection` in E1, the forms in E2).
- **A list field's Add button stays disabled while typing** (`components/inputs/listFieldV2.tsx`, and V1's `listField.tsx`). `SimpleTextField` reports its value (`onUpdate`) only on blur, so Add is enabled only after the text field loses focus.

### Pages (`src/auth/`, `src/sections/`)

- **The landing page's overview and "no articles" texts are never shown** (`sections/landing/landingSection.tsx`). It reads `landingText.overview` and `landingText.noArticles`, but `libs/text.ts` names them `textOverview` and `textNoArticles`, so both are `undefined`. Found in E1.
- **The landing page shows an empty card when there are no notes** (`sections/landing/landingSection.tsx`). The "no articles" text shows only when `!notes`, which is false for the store's `[]`, so with no notes it renders an `ArticleCard` for `{}` (the `latestArticle(notes) || {}` fallback). Found in E1.
- **Book titles never show a publish date** (`sections/books/bookSection.tsx`). The effect that groups notes by `bookId` doesn't copy `publishDate` into `meta`, so `BookTitleSection` always gets `publishDate={undefined}`. Found in E1.
- **`bookSection`'s misc button never shows** (`sections/books/bookSection.tsx`). `isButtonMisc` needs `data.bookId !== meta[bookId].bookId`, but every entry under a book has that `bookId`, and `updatedNotesKeys` is never filled. Found in E1, by reading, not by tsc.
- **Form values aren't checked** (`libs/generateFormValues.ts`, `sections/editor/`). The editors' values are a `Record<string, unknown>` built from the form schema, and are trusted to make a `Note`. The places where they are used as one are marked with `@ts-expect-error`: in each editor, the clone's values, the saved note (`upsertNote`), its `id` (`upsertIndex`, `downloadJson`) and the card previews; and the values `inputContainer` passes to its fields (D2). Found in E2.
- **The sign-in dialog's first render has no alert severity** (`auth/requestTokenDialog.tsx`). `dialogSeverity` starts as `""`, which isn't an MUI `Alert` severity, until the first effect sets it. The dialog is closed on the first render in the app, so it isn't seen. Harmless. Found in E1.
- **Sort options don't work properly on mobile and tablet.** From the README's TODO list.

### Type checking

- **`Array.isArray` turns `readonly` arrays into `any[]`** (TypeScript issue #17002). TypeScript declares `Array.isArray(arg: any): arg is any[]`, so narrowing a `readonly T[] | null` gives `any[]`, and a callback over it gets `any` with no error. This is a type gap, not a runtime bug. The editor forms annotate the `map` callback's parameter (`journalForm`, `journalFormV2`: `(input: FormInput, index) => ...`); `ListBulletpoints`' `points.map` callback still gets `any`. `tagsDisplay`, `generateFormValues` and `generateTagList` narrow `readonly` arrays too, but read only `.length`. The likely fix: a type-only global overload in a `.d.ts` (`interface ArrayConstructor { isArray(arg: unknown): arg is readonly unknown[]; }`), then removing the per-site annotations. Found in E2.

## Features and improvements

- [ ] **Footer year.** The footer shows a hardcoded `© 2023` (`components/footer/appFooter.tsx`).
- [ ] **Remove editor V1** (`editorSection`, `journalForm`, `inputContainer`, `listField`) and its exclusive routes (`/create`, `/edit`, `/clone`). Check shared dependencies and existing links first: V2 already reads the legacy `/clone?id=` link, and `/create` and `/edit` links should redirect to V2. Removes several lint warnings, and V1's copies of the bugs above.
- [ ] **Explore the UI with Playwright** and suggest improvements. Best after the visible bugs above are fixed.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.
- [ ] **Shrink the bundle** (583 KiB; `bundle.js` 592,769 bytes at 4.3.0), which triggers webpack's size warnings. Split the code by route (`React.lazy` for the editors and the books page). The README's older idea, serving React and MUI from an S3 assets bucket, is the alternative.

## Tooling and code health

- [ ] **Stop bundling all of `package.json`.** `appFooter` imports it whole, so every field ships in `bundle.js`, the author's email included. It reads only `version` and `author.name`.
- [ ] **Resolve every `@ts-expect-error`.** Check each against the bugs above, then fix the bug or document it. Some suppressions in tests cover deliberately invalid inputs; keep those tests' intent.
- [ ] **Fix the lint warnings** (`pnpm lint`: 49 warnings across 19 files, no errors), then **add `pnpm lint` and `prettier --check .` to CI** so the backlog doesn't come back.
- [ ] **Lint the whole repo.** The `lint` script (`eslint ./src/**/* ./webpack`) skips `scripts/`, `smoke/` and the root config files, though `eslint.config.mjs` configures them. `eslint .` covers everything once `coverage/`, `playwright-report/` and `test-results/` are in its `ignores`.
- [ ] **`jest.config.js`'s `collectCoverageFrom` still lists `js` and `jsx`.** No JavaScript is left in `src/`.
- [ ] **Remove guards the types made unnecessary.** Typed as generics, `handleFunction` and the `default*` helpers show calls that can't fail. Removing them changes code, so it is its own PR. Candidates: `defaultEventEmptyString(event)` in `simpleTextField` and in both editors' radio handlers (the value is always a string); `defaultDuplicateArray(safeItems)` in `listFieldV2` and `defaultUniqueArray(clone)` in both list fields (always arrays); `?.` on module constants (`genericText` and `overviewText` in `articleOverview`, the `package.json` import in `appFooter`); `Array.isArray(icons)` and `icon &&` on `leftNavBar`'s constant list; `handleFunction(getAllNotes, ...)` in `appContainer` (connect always passes it); `availableTypes?.length` in `journalFormRadioSelect` (a required prop); `?.` on `event` in the sign-in dialog's handlers and `displayAllSection`'s `handleChangeOrderType`, and on `data` in the pages' `handleClickBtn` and `handleClickV2Btn`; `notes || []`, `clonedNotes?.length || 0` and `entryIds.length || 0` in `bookSection`; `Array.isArray(tagsFilter)` and `!!filterTagAvailable` in `displayAllSection`; and in both editors, `?.` on `location`, `parsedHash` and `journalForms`. Keep the `default*` calls on `editNote`'s fields: the note comes from the API unchecked. Every `handleFunction` call in `components/` takes an optional prop, so those stay.
- [ ] **Screenshot baselines in the smoke test** (`toHaveScreenshot`), generated in CI because Windows and Linux render differently. Would protect the V1 removal and the lint cleanup.
- [ ] **Protect `master`.** Merging to it deploys to production, and it has no branch protection. Requiring the CI build to pass before merging would stop a broken PR from deploying.

## To watch

Recheck these in every PR that changes dependencies.

- **TypeScript 7.** Held at 6.0 (`typescript ~6.0.3`) because `typescript-eslint` supports 7 only through experimental native backends, still with 6 installed beside it (typescript-eslint#13496). At 2026-12-30, `typescript-eslint` 8.79.0 requires `typescript >=4.8.4 <6.1.0`. When it supports 7 alone, moving is its own PR: 7 removes every option 6.0 deprecates, and none is used here.
- **Dev-only audit advisories, none in the bundle.** `pnpm audit` reports 21 (2026-12-30); GitHub's Dependabot shows 14 open alerts.
  - `html-minifier-terser` 6.1.0 (8 advisories, 2 high), through `html-webpack-plugin` and webpack's minimizer: no patched version (8.0.0 is the latest). It runs at build time, on the project's own `index.html`.
  - `glob` and `minimatch` through Jest (`babel-plugin-istanbul`, `jest-runtime`, `@jest/reporters`), and `parse5` through jsdom 26: fixed only in ESM-only majors, so overriding them could break Jest. Jest 30.5.2 is still the latest.
  - `domutils` 2.8.0 (1 high, 1 moderate) and `css-what` 6.2.2 (moderate), through `html-webpack-plugin` → `pretty-error` → `renderkid`, which only formats build errors: fixed in `domutils` 4.1.0 and `css-what` 8.1.0, two majors up. Try overrides, or accept them as above.
- **Jest keeps its own Babel 7.** `jest-config` and `jest-snapshot` depend on `@babel/core` 7. `jest.config.js` loads the project's `babel-jest` (Babel 8) instead, and `pnpm peers check` reports Babel 7 syntax plugins (through `babel-preset-jest`) as unmet peers; they are harmless. Drop this when Jest moves to Babel 8.

## Considered, not planned

Migrations, not fixes. Each would need its own plan: Redux Toolkit or hooks instead of `connect`, the React Compiler, Vite or Rspack instead of webpack, Vitest instead of Jest, type-aware lint rules, typed SCSS class names, and runtime validation of API data (zod or similar).
