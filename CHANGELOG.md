# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [4.7.2 2027-01-01]

### Added

- `utils/set-note-types.mjs`: shows the notes without a type one by one, and saves the type you confirm

### Changed

- `utils/delete-notes.mjs` reads the IDs from a file, shows each note, and takes the notes out of the index before it deletes them
- `docs/data-plan.md`: the book index is on hold

### Removed

- `utils/upgrade-articles.mjs` and its list of IDs: `set-note-types.mjs` replaces them

## [4.7.1 2027-01-01]

### Changed

- `docs/data-plan.md`: how an index of the books would look, the ways to make it (among them, books as a note type of their own), and the scripts and form changes each needs

## [4.7.0 2027-01-01]

### Added

- The Notes List and Search show 50 notes at first, with "Show more" for the next 50 and a count such as "Showing 50 of 1,318 notes". Sorting and filtering still use all loaded notes
- `BACKLOG.md`: Search's tag filter also hides notes on the Notes List

### Changed

- With all 1,318 notes loaded, opening either page takes under 0.1 s instead of 0.6 to 0.7 s, and changing the sort order 0.03 to 0.06 s instead of 0.5 s
- `bundle.js` is 639,770 bytes (was 639,375)

## [4.6.1 2027-01-01]

### Added

- `docs/data-plan.md`: an analysis of the stored notes, the S3 bucket and how long the notes take to load, with a recommendation and proposed steps
- `utils/check-bucket.mjs`: compares the S3 bucket with the index
- `utils/delete-notes.mjs`: backs up and deletes notes that aren't in the index
- `utils/upgrade-articles.mjs`: gives the 87 untyped articles the current ARTICLE format
- `BACKLOG.md`: book details that differ, tags with more than one spelling, small corrections to single notes, and old notes that an edit upgrades by only one version

### Changed

- `docs/ui-plan.md`: long lists come before loading all notes, with new measurements

### Removed

- `BACKLOG.md`: the finished data analysis, the finished check of the bucket against the index, and the old video game notes saved as articles. No stored note has the fields of that form

## [4.6.0 2027-01-01]

### Added

- The top bar shows the page's title and whether you are signed in
- The nav bar marks the current page
- `docs/ui-plan.md`: proposed UI improvements and what is left to explore
- `BACKLOG.md`: analyse the data in the app, and remove needless `classNames()` calls and index files

### Changed

- No text in the app shows "V2". The addresses keep it, so saved links work
- The nav bar's "create-v2" tooltip is now "create"

### Fixed

- The arrow on a book says "expand" when the book is closed and "collapse" when it is open. They were the wrong way round
- An unknown address opens the home page. Before, the page was blank

### Removed

- The nav bar's edit icon, which opened the edit page with no note. Notes are edited from their cards

`bundle.js` goes from 639,600 to 639,375 bytes

## [4.5.10 2027-01-01]

### Added

- `BACKLOG.md`: check that every note in the S3 bucket is listed in the index

### Fixed

- The edit page without a note's ID disables its form and says that no note is open. Before, the empty form could be saved as a new note that was never listed

`bundle.js` goes from 639,466 to 639,600 bytes

## [4.5.9 2026-12-31]

### Added

- The smoke test compares screenshots of five pages at two widths. They are created and compared only in CI, on Linux
- `BACKLOG.md`: separate files for large packages (React, React DOM, MUI), notes without a type open as an empty form, giving the untyped interview its type, upgrading the 87 untyped articles, and removing nine test entries from storage

### Changed

- `pnpm test` runs plain `jest`: Babel converts `react-router` and its ESM-only dependencies for the tests, so Node's experimental VM modules flag is gone
- The state of the note being loaded moves from the editor's context to the editor page (`useLoadNote`), with no change in behaviour
- Guards that the types made unnecessary are removed, and so are all `@ts-expect-error` comments outside the tests

### Fixed

- Notes and IDs from the storage API are checked before use. Invalid notes are skipped and logged, and opening one shows the error with a "Retry" button
- The editor checks that its values make a valid note before saving or previewing it

`bundle.js` goes from 639,137 to 639,466 bytes

## [4.5.8 2026-12-31]

### Added

- `BACKLOG.md`: a note saved from the edit page without an ID is never listed

### Fixed

- A note that fails to load into the editor shows an error with a "Retry" button, and the form stays disabled until the note arrives. Before, the empty form could be saved as a new note that was never listed
- Opening another note while one is loading no longer ends the loading state early
- Notes that fail to load show an error with a "Retry" button on every page, and "load-all" stays available. Notes that were already loaded are kept. Before, the home page said there were no articles, and only a reload could load the rest
- A note saved while the notes are loading stays on the pages when the load ends
- Signing in again no longer leaves the old refresh timer running, and a sign-in reply without a token shows an error
- Clearing the credentials during a token refresh no longer signs the user in again

`bundle.js` goes from 638,078 to 639,137 bytes

## [4.5.7 2026-12-31]

### Changed

- `copy-webpack-plugin` copies `index.html` into the build. The page names `bundle.js` and `bundle.css` itself, and is no longer minified. `bundle.js` stays at 638,078 bytes

### Fixed

- All 23 `pnpm audit` advisories, which were only in build and test tools. Removing `html-webpack-plugin` clears 16, and overriding `glob`, `minimatch` and `parse5` with patched versions clears 7

### Removed

- `html-webpack-plugin`

## [4.5.6 2026-12-31]

### Added

- `BACKLOG.md`: two bugs in refreshing the token, and an item to move the note-loading state into the editor page

### Changed

- The sign-in state moves from Redux to a React context (`AuthProvider`, `useAuth`, `useAuthActions`), with no change in behaviour. `bundle.js` goes from 650,355 to 638,078 bytes

### Removed

- Redux: the store, and the `redux`, `react-redux` and `redux-thunk` packages. All shared state is now in React context. This completes the plan, so it is deleted

## [4.5.5 2026-12-31]

### Added

- `BACKLOG.md`: two bugs in loading the notes

### Changed

- The notes' state moves from Redux to a React context (`NotesProvider`, `useNotes`, `useNotesActions`), with no change in behaviour. Only `auth` is still in Redux. `bundle.js` goes from 651,193 to 650,355 bytes

## [4.5.4 2026-12-31]

### Added

- `docs/redux-to-context-plan.md`: the plan to replace Redux with React context, one slice per PR
- `BACKLOG.md`: two bugs in loading a note into the editor

### Changed

- The editor's state moves from Redux to a React context (`EditorProvider`, `useEditor`, `useEditorActions`), with no change in behaviour. `bundle.js` goes from 651,187 to 651,193 bytes

## [4.5.3 2026-12-31]

### Changed

- Type cleanups, with no change in behaviour: `journalForms` has a form for `journalTypes.NONE`, `sortByCreatedDate` defaults to `{}`, and `Array.isArray` no longer turns `readonly` arrays into `any[]`. That removes two `@ts-expect-error` comments and shows one more place where API data isn't checked

### Fixed

- Leaving the editor while a new note is added to the index no longer hides a failure. An alert on any page names the note and offers "Retry" and "Dismiss". Before, the note was stored but not listed, and nothing said so. MUI's `Snackbar` is most of why `bundle.js` goes from 643,452 to 651,187 bytes

### Removed

- The books page's "Align Book ID" button, which could never show

## [4.5.2 2026-12-31]

### Added

- `BACKLOG.md`: a "Next up" list with the order of the next changes. Moving from Redux to React context comes after three small fixes, and exploring the UI with Playwright comes after that

### Fixed

- The sort switch on the search page says what it shows: "Newest first" or "Oldest first" for the dates, "A to Z" or "Z to A" for the title. It said "Ascending" when the newest note was first, and "Desending" was misspelled. `bundle.js` goes from 643,402 to 643,452 bytes

## [4.5.1 2026-12-31]

### Changed

- `CLAUDE.md` limits code comments to significant context, in 2 lines at most. Existing comments that didn't add any are removed, and longer ones are shortened
- Test titles no longer start with `#` marks and numbers

## [4.5.0 2026-12-31]

### Added

- A warning before leaving the editor with unsaved changes, with "Keep editing" and "Discard changes". It covers the nav bar and the browser's Back and Forward buttons. Reloading or closing the page shows the browser's own message. List entries that are typed but not added yet count as changes
- CI runs `pnpm lint` and `prettier --check .`

### Changed

- The app uses `createHashRouter` instead of `HashRouter`, because react-router's `useBlocker` needs a data router. Addresses stay the same. This is most of why `bundle.js` goes from 583,508 to 643,402 bytes
- State that can be computed from props or the store no longer goes through an effect, and the editor holds the form's values instead of copying them to and from the form
- `pnpm lint` fails on warnings. All 33 are fixed, and the rules that were turned down to warnings are errors again

### Removed

- `BACKLOG.md`: splitting the bundle, which isn't needed
- `isLoadingIndex` of the editor state, which was read but never existed, and the unused `GET_INDEX_*` action types

### Fixed

- Going from the edit page to the create page kept the old note and its ID in the form, so saving failed. Each editor address now gets its own form, also when going from a clone to a blank note or from one note to another
- Saving again after a failed upload sends the note as an update (`PUT /update/:id`). If the first upload was stored but its response was lost, a second upload was refused and the note never reached the index
- Text typed into a field that the edited note was stored without, such as one added to the form later, was dropped when saving
- A list field's Add and Update buttons work while typing, not only after leaving the text field. Text fields now report each change instead of keeping their own copy until they lose focus
- The app fits phones and tablets. Every page was at least 864 px wide, so on a small screen the sort options were partly out of view, and on a narrow phone the sort switch couldn't be tapped. Phones show only the switch of the selected order
- Starting a new load of the notes cancels the previous one. The abort signal was never passed to `fetch`
- Resetting or saving a note also clears a list entry that was typed but not added

## [4.4.2 2026-12-31]

### Added

- `BACKLOG.md`: simplify the `test` command

### Changed

- The test helper `writes` is renamed `writeRequests`: it lists the requests sent and doesn't write anything

## [4.4.1 2026-12-31]

Fixes how the editor saves notes.

### Added

- An error when a save fails. It says whether the note itself or only its place in the index wasn't saved, and the form keeps its text for a retry
- Tests that render the whole app against a fake API (`src/testUtils/editorApp.tsx`), and a smoke test for a failed save
- `BACKLOG.md`: three bugs found on the way (a failed index update after leaving the editor, a retry after a lost response, and going from edit to create)

### Changed

- The save sequence is one function without Redux, `saveNote` in `libs/saveNote.ts`. `SAVE_NOTE_START` and `SAVE_NOTE_COMPLETED` replace the `UPSERT_*` actions
- After a failed index update, saving again updates only the index. If the note has changed since, it is sent as an update (`PUT /update/:id`), not a second upload
- Leaving the editor cancels an upload, but not the index update of a note already stored, which would leave it unlisted
- Icons are imported one by one, not from the `@mui/icons-material` index, which is slow to load in Jest
- `pnpm test` runs Jest with `--experimental-vm-modules`, so tests can load `react-router`, which ships only ES modules
- `bundle.js` goes from 583,792 to 583,508 bytes, and `pnpm lint` from 36 to 33 warnings

### Fixed

- Saving a new note could replace the whole index with only its ID, if the index hadn't loaded. The index is now fetched just before it is updated, and never written if that fails
- A new note whose upload failed could leave its ID in the index. The index is updated only after the upload worked
- A failed save looked like a success and cleared the form
- The form wasn't disabled during the upload, and an edited note's form was cleared before its upload finished
- An edited note was listed twice until a reload
- Signing in again on the edit page replaced unsaved text with the stored note
- `state.notes.errorIndex` is cleared when the index loads

### Removed

- `getFullTimeStampString` (`libs/date.ts`), no longer used

## [4.4.0 2026-12-31]

The V1 editor is removed. V2 is the only editor.

### Added

- `BACKLOG.md`: three bugs in how notes are saved (failed saves look successful, a failed new note can leave its ID in the index, an edited note is listed twice until a reload)

### Changed

- `/create`, `/edit?id=` and `/clone?id=` redirect to `/create-v2` and `/edit-v2` with their `id`, so saved links keep working
- `bundle.js` goes from 590,236 to 583,792 bytes, and `pnpm lint` from 49 to 36 warnings
- `master` is protected by a GitHub ruleset: a PR with a passing `build` check is required

### Removed

- The V1 editor: `editorSection`, `journalForm`, `inputContainer` and `listField`. Its list field could copy the text being typed to the clipboard while clearing it; V2's doesn't
- The "Edit Note" and "Clone Note" buttons on the cards, and the `create` icon in the nav bar, which opened V1

## [4.3.2 2026-12-31]

Quick wins: 12 small backlog items, in one PR instead of the 8 planned.

### Added

- Tests for `AppFooter`, `latestArticle`, `isValidDate`, the journal forms, the notes reducer and the editor action types; smoke tests for the landing page without notes and for book publish dates
- `BACKLOG.md`: remove Redux and move state management to React context

### Changed

- The footer imports only `author` and `version` from `package.json`, so webpack drops every other field, the author's email included. `bundle.js` goes from 592,769 to 590,236 bytes
- The landing page's overview text, now that it is shown, describes every kind of note and not only articles
- `lint` and `lint:fix` run `eslint .`, which adds `scripts/`, `smoke/` and the root config files. `coverage/`, `playwright-report/` and `test-results/` are ignored. Still 49 warnings and no errors
- `jest.config.js`: `collectCoverageFrom` drops `js` and `jsx`

### Fixed

- Video game notes are saved as `VIDEO_GAME`, not `ARTICLE` (VIDEO_GAME form 1.0.2). Notes already saved keep `ARTICLE` (`BACKLOG.md`)
- The PERSONAL_INTERVIEW form is named "Personal Interview", not "Online Video"
- The footer shows the current year instead of 2023
- The landing page shows its overview text, and "No articles found to display." instead of an empty card when there are no notes
- Book titles on the books page show their publish date
- `GET_NOTES_ALL_ERROR` keeps the error it carries in `errorNotes`
- `isValidDate(null)` returns `false`, and `latestArticle` skips `null` entries, instead of throwing
- The `UPSERT_NOTE_*` action types no longer start with a space

### Removed

- `docs/quick-wins-plan.md`, complete (in git history)

## [4.3.1 2026-12-30]

Docs cleanup: one backlog, a quick-wins plan, and the finished plans removed.

### Added

- `BACKLOG.md`, at the root next to `CHANGELOG.md`: every known bug and planned change in one place, from `docs/known-bugs.md`, `docs/future-features-backlog.md`, the README's TODO list and the open items of the finished plans (TypeScript 7, the dev-only audit advisories, Jest's Babel 7, the type-redundant guard calls, the `package.json` import in `appFooter`, screenshot baselines). It also records items that weren't tracked anywhere: the `domutils` and `css-what` Dependabot alerts, lint scope and coverage globs, and branch protection for `master`
- `docs/quick-wins-plan.md`: 12 small backlog items in 8 PRs, starting with video game notes being saved as articles
- `docs/.gitkeep`

### Changed

- README: rewritten. It drops the TODO list (now in the backlog) and the manual `pnpm run deploy` instructions (the script and the `gh-pages` branch are gone), and adds the development commands and links to the docs
- CLAUDE.md: "Plans" and "Known debt" become "Backlog and plans", which points to the backlog and the quick-wins plan and says to delete a plan once it is complete. The bug-fix rule is relaxed: closely related fixes (the same code, or one that needs the other) may share a PR, while a refactor still never fixes a bug on the side. References to the removed docs and the TypeScript plan's step names (T-C to T-F) are gone
- The 27 `@ts-expect-error` and other comments in `src/` that pointed to `docs/known-bugs.md` point to `BACKLOG.md`. Comments only: the bundle doesn't change

### Removed

- `docs/upgrade-plan.md`, `docs/upgrade-plan-v2.md` and `docs/typescript-plan.md`, all complete (in git history), and `docs/known-bugs.md` and `docs/future-features-backlog.md`, merged into the backlog

## [4.3.0 2026-12-30]

TypeScript plan, PR T-F (cleanup), the last PR of the plan. `src/` is all TypeScript, and the plan is complete.

### Added

- `docs/future-features-backlog.md`: planned work, including enabling a list field's Add button as soon as its text field has text

### Changed

- F1: `tsconfig.json` turns off `allowJs`. The lint config drops the `no-restricted-syntax` block that flagged JSX in `.js` and `.mjs` files, and the `.jsx` extensions (only `src/` had `.jsx` files). espree now parses `.js` and `.mjs` without JSX, so JSX there is a parse error. `pnpm lint` is unchanged at 49 warnings and 0 errors, with the same problems in each file, and passes; `scripts/`, `smoke/` and the root config files lint clean
- F1: `docs/known-bugs.md` records a type gap found in E2: `Array.isArray` narrows `readonly` arrays to `any[]`, so `ListBulletpoints`' `points.map` callback still gets `any`
- CLAUDE.md drops the `propTypes` rule and the `allowJs` mentions, makes `.tsx` the only place for JSX, and records that no plan is in progress. "Known debt" drops the TypeScript conversion
- `bundle.css` and `bundle.js.LICENSE.txt` are byte-identical. `bundle.js` is 45 bytes smaller (592,814 to 592,769), all in the bundled `package.json` (`appFooter` imports it whole): 23 bytes for the `prop-types` entry (F1) and 22 for `main` (F2). Built with `master`'s `package.json`, F1's bundle is byte-identical to `master`'s. Over the whole plan, `bundle.js` went from 602,731 bytes (4.2.2) to 592,769
- `pnpm audit` is unchanged at 21 advisories (same IDs), and `pnpm peers check` still reports only Jest's Babel 7 syntax plugins. TypeScript stays at 6.0.3 (`typescript-eslint` 8.79.0 still requires `<6.1.0`, typescript-eslint#13496 still open), and Jest 30.5.2 is still the latest

### Removed

- F1: `prop-types` from `devDependencies`. No file imports it since E2, and MUI still installs it for itself, so its modules stay in webpack's graph with no chunks
- F2: `"main": "src/index.js"` from `package.json`. This is an app, not a library, webpack has its own entry, and the file no longer exists

## [4.2.4 2026-12-30]

TypeScript plan, PR T-E (`auth/`, `sections/` and the entry). Types only: no runtime value changes. No JavaScript is left in `src/`.

### Changed

- E1: `auth/` and `sections/` except the editors to `.tsx` (the barrels to `.ts`), with each component's `Props` type, exported with `export type { Props }`, in place of its `propTypes`. The 6 connected components there follow CLAUDE.md's "Typing connect": `const connector = connect(...)`, props `ConnectedProps<typeof connector>` plus own props. `ArticleCard`'s `minHeight` accepts `null`, as `displayAllSection` passes it and `NoteCard` takes it
- E2: `sections/editor/` to `.tsx`, the V2 editor and `journalFormRadioSelect` first, then V1's `editorSection` and `journalForm` mechanically. The `reloadValues` handshake and the `abortCtrl...` module variables are unchanged. With the editors' `propTypes` gone, no file imports `prop-types`, so the package's code leaves the bundle (it stays in `devDependencies` until T-F)
- E3: `app.jsx` and `index.js` to `app.tsx` and `index.tsx`, which is the webpack entry (`webpack/common.mjs`)
- `auth/`'s test moves to `.test.tsx`. CLAUDE.md records the conventions for connected components and the `Array.isArray` narrowing of `readonly` arrays
- The types found more bugs, each for its own PR (`docs/known-bugs.md`): the landing page's overview and "no articles" texts read the wrong keys, it shows an empty card when there are no notes, book titles never get a publish date, `bookSection`'s misc button never shows, the sign-in alert starts with no severity, and the editor forms key inputs by an `id` they never have. Form values aren't checked where the editors use them as a `Note`. The existing `isLoadingIndex`, `journalForms[journalTypes.NONE]` and dead-key bugs are marked where these files hit them
- The converted files are lint-clean. `pnpm lint` goes from 52 problems (3 errors, 49 warnings) to 49 warnings and passes: `src/index.js`'s `no-restricted-syntax` error is gone, and V1 `journalForm`'s two `no-unused-vars` errors (the rest pattern that drops `journalType` and `_version`) have a reasoned `eslint-disable-next-line`. The converted files keep 38 warnings that only a behaviour change would remove: 33 React Compiler (27 `set-state-in-effect`, 4 `globals` on the `abortCtrl...` variables, 2 `immutability`), 4 array-index keys and `app`'s uncleared `setInterval`
- `bundle.css` and `bundle.js.LICENSE.txt` are byte-identical. `bundle.js` is 3,203 bytes smaller (596,017 to 592,814: E1 1,063, E2 2,140, E3 0): 2,407 from removed `propTypes` and 796 from the `prop-types` package. Every converted module compiles to the same code as before once comments and `propTypes` are dropped, apart from `const connector = connect(...)`, which terser inlines (the bundle is byte-identical with it inlined)
- `pnpm audit` is unchanged at 21 advisories (same IDs), and `pnpm peers check` still reports only Jest's Babel 7 syntax plugins. TypeScript stays at 6.0.3 (`typescript-eslint` 8.79.0 still requires `<6.1.0`, typescript-eslint#13496 still open), and Jest 30.5.2 is still the latest

## [4.2.3 2026-12-30]

TypeScript plan, PR T-D (`components/`). Types only: no runtime value changes.

### Changed

- D1: `components/displays/` to `.tsx`. Each component has a `Props` type, exported with `export type { Props }`, in place of its `propTypes`. `ArticleCard` takes a `Note`, and `BookCard` and `BookView` a `BookNote` (they are only given BOOK notes). `ListBulletpoints` is generic over its entries' key
- D2: `components/inputs/` and `components/filters/` to `.tsx`, V1's `listField` and `inputContainer` mechanically. Event handlers are typed from React and MUI (`ChangeEvent`, `MouseEvent`, `SelectChangeEvent`). A list field's items are `ListItem`: strings in a simple list, entries with an `elementName`. The places that read one or the other, the unchecked form values `inputContainer` passes on, and `filterSortOrder`'s `getSwitch` (which returns `false` only for an empty name) are marked with `@ts-expect-error`. `standardButton` moves here from D3, since the list fields import it
- D3: `components/navbar/`, `components/footer/` and `routeTitle` to `.tsx`, and the five barrel `index.js` files in `components/` to `index.ts`. `appFooter` still imports `package.json` whole
- The component tests move to `.test.tsx`. CLAUDE.md records the `Props` conventions
- The types found one more bug, for its own PR: `ListBulletpoints` keys list entries by an `id` they never have (`docs/known-bugs.md`)
- The converted files are lint-clean. `pnpm lint` goes from 56 problems (7 errors, 49 warnings) to 52 (3 errors, 49 warnings): `filterTagSelector`'s 4 `indent` errors are gone. The converted files keep 7 React Compiler and array-key warnings that only a behaviour change would remove
- `bundle.css` and `bundle.js.LICENSE.txt` are byte-identical. `bundle.js` is 6,714 bytes smaller (602,731 to 596,017: D1 2,782, D2 3,685, D3 247), all from removed `propTypes` and the propTypes-only `displays/book/types.js`. Every converted module compiles to the same code as before once comments and `propTypes` are dropped
- `pnpm audit` is unchanged at 21 advisories (same IDs), and `pnpm peers check` still reports only Jest's Babel 7 syntax plugins. TypeScript stays at 6.0.3 (`typescript-eslint` 8.79.0 still requires `<6.1.0`, typescript-eslint#13496 still open), and Jest 30.5.2 is still the latest

### Removed

- `components/displays/book/types.js`, which held only a `propTypes` shape

## [4.2.2 2026-12-30]

TypeScript plan, PR T-C (`state/`). Types only: no runtime value changes.

### Changed

- C1: `state/` to TypeScript. Each `types.ts` keeps its action type constants and exports an action union (`AuthAction`, `EditorAction`, `NotesAction`). Each reducer is a Redux `Reducer<State, Action>` with a state type (`AuthState`, `EditorState`, `NotesState`), so its `switch` is checked. Thunk creators return `AppThunk<R>` (redux-thunk's `ThunkAction`). `state/store.ts` exports `RootState`, `AppAction`, `AppDispatch` (`ThunkDispatch`) and `AppThunk`
- API responses are typed as envelopes with `unknown` leaves and narrowed by the existing checks. The three places where an unchecked note, list of notes or list of IDs enters typed state are marked with `@ts-expect-error`, as are the reducers' unused `null` defaults and the `{}` fallback for a `null` state
- The types found more bugs: `isProcessingNote` is never set, the editors read a missing `state.editor.isLoadingIndex`, `fetchArticles` ignores its abort `signal`, and `GET_NOTES_ALL_ERROR` sends `err` where the reducer reads `error`. Each is for its own PR. CLAUDE.md records how T-D will type `connect` with `ConnectedProps` and `RootState`
- Known bugs move from `docs/typescript-plan.md` item 13 to a new `docs/known-bugs.md`, grouped by area, which outlives the plan. CLAUDE.md's "Known debt" and the README TODO list point to it
- ESLint: `no-undef` is off for `.ts` and `.tsx`. tsc reports undefined names, and the rule doesn't know DOM types such as `RequestInit`
- The converted files are lint-clean: their 139 `indent` errors (Prettier's indented `switch` bodies) are gone. `pnpm lint` goes from 195 problems (146 errors, 49 warnings) to 56 (7 errors, 49 warnings)
- `bundle.js`, `bundle.css` and `bundle.js.LICENSE.txt` are byte-identical to 4.2.1 apart from the version string. Every `state/` module compiles to the same code as before once comments are dropped
- `pnpm audit` is unchanged at 21 advisories (same IDs), and `pnpm peers check` still reports only Jest's Babel 7 syntax plugins. TypeScript stays at 6.0.3 (`typescript-eslint` 8.79.0 still requires `<6.1.0`, typescript-eslint#13496 still open), and Jest 30.5.2 is still the latest

## [4.2.1 2026-12-29]

TypeScript plan, PR T-B (`libs/`). Types only: no runtime value changes.

### Changed

- B1: `libs/types.js` to `types.ts`. The type constants are `as const` objects, each with a union type (`JournalType`, `InputType`, `GenerationType`, `GenerateOnType`, `DateType`). The form schema is typed (`FormInput`, `JournalForm`), and `Note` is a union of one type per journal type, with every field optional but `id` and `journalType`, since stored notes keep older shapes. `libs/generateFormValues.js` to `.ts`, typed by the schema
- B2: the rest of `libs/` and its 7 tests to TypeScript. `defaultDuplicateArray`, `defaultUniqueArray`, `defaultEmptyObject` and `handleFunction` are generic. JavaScript defaults that don't fit a type (`new Date(null)`, `""` for a missing note) are marked with `@ts-expect-error` and a reason rather than changed. `generateId.test` uses jsdom's `window.crypto` instead of Node's `crypto`, which would need `@types/node`
- The converted files are lint-clean: their `quotes`, `prefer-template` and `prefer-const` errors are fixed. `pnpm lint` goes from 254 problems (205 errors, 49 warnings) to 195 (146 errors, 49 warnings)
- ESLint: `indent` is off for `.ts` and `.tsx`. Its `SwitchCase: 0` rejects Prettier's indented `case` lines, and `prettier/prettier` already checks indentation
- `bundle.css` is byte-identical. B1's `bundle.js` is byte-identical. B2's is 106 bytes smaller (602,837 to 602,731): with `text.ts`'s template literals now plain strings, terser's single compress pass can hoist the text objects' properties and drop unused ones (98 bytes), and `transformer.ts`'s `let` to `const` lets it merge declarations (8 bytes). Every other module compiles to the same code apart from comments. The entry module's id changes (238 to 271) because it hashes its inner modules' paths, which now end in `.ts`; the id isn't in `bundle.js`

- `pnpm audit` goes from 13 to 21 advisories with an unchanged lockfile: 8 new ones for `html-minifier-terser` 6.1.0 (through `html-webpack-plugin` and webpack's `minimizer-webpack-plugin`), with no fixed version yet. It runs at build time only, on the project's own `index.html`. The 5 Jest ones (`docs/upgrade-plan-v2.md`, item 15) are unchanged, and Jest 30.5.2 is still the latest. `pnpm peers check` still reports only Jest's Babel 7 syntax plugins. TypeScript stays at 6.0.3: `typescript-eslint` 8.79.0 is still the latest and still requires `typescript <6.1.0`, and typescript-eslint#13496 is still open

### Fixed

- `.babelrc` applies `@babel/preset-react` to every file except `.ts`. Babel 8's JSX syntax plugin turned on JSX parsing in `.ts` files, so a generic arrow function there failed to compile in webpack and Jest, while `tsc` accepted it

### Removed

- `minimumReleaseAgeExclude` (`webpack@5.114.5`) from `pnpm-workspace.yaml`. The version is more than a day old, and `pnpm install --frozen-lockfile` passes without it

## [4.2.0 2026-12-29]

TypeScript plan, PR T-A (TypeScript tooling). No `src/` file is converted yet.

### Added

- `typescript-eslint` 8.79.0, `@babel/preset-typescript` 8.1.8, `@types/react` 19.3.4 (now a direct dependency; it was already installed as a peer), `@types/react-dom` 19.3.0 and `@types/jest` 30.0.0. `typescript` stays at 6.0.3: `typescript-eslint` 8.79.0 still requires `typescript <6.1.0`, its TypeScript 7 support is still experimental, and typescript-eslint#13496 (TypeScript 7 without TypeScript 6) is still open
- `tsconfig.json`: `noEmit`, `allowJs` without `checkJs` (only converted files are checked), `jsx: "react-jsx"`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `lib: ["es2023", "dom"]`, `types: ["jest", "@testing-library/jest-dom"]` and `include: ["src"]`. Everything else is TypeScript 6.0's default: `strict`, `module: "esnext"` with `Bundler` resolution and `resolveJsonModule`, and `isolatedModules` (implied by `verbatimModuleSyntax`). `lib` is es2023, not the plan's es2025, because Babel doesn't polyfill and the `browserslist` (Chrome 117, Safari 17) lacks ES2024 and ES2025 APIs such as `Promise.withResolvers`, `Object.groupBy` and the new `Set` methods
- `src/types/assets.d.ts` declares `*.module.scss` imports as a read-only map of class names
- `pnpm typecheck` (`tsc --noEmit`). CI runs it after `pnpm install`, before the tests

### Changed

- Babel compiles `.ts` and `.tsx` with `@babel/preset-typescript`: webpack's Babel rule and `resolve.extensions` accept them, and Jest's `collectCoverageFrom` includes them (declaration files excluded). The webpack entry stays `src/index.js`
- ESLint lints `.ts` and `.tsx` with typescript-eslint's parser, `@eslint-react`'s `recommended-typescript` rules (with its react-hooks copies still off) and `@typescript-eslint/no-unused-vars` instead of `no-unused-vars`. `import-x/named` is off for them, since `tsc` checks named imports. import-x resolves and parses `.ts` and `.tsx` files from any file, so a `.js` file that imports a converted file is still checked. The JSX rule's message now names `.tsx`; JSX in a `.ts` file is already a parse error. Type-aware rules stay out of scope
- Checked with throwaway `.ts`, `.tsx`, `.test.tsx` and `.js` files, not committed: `tsc` reported the deliberate type error in each TypeScript file, webpack and Jest compiled them, and ESLint reported an unused import, an undefined JSX component and a missing named export, but not a JSX-only import or type names
- `bundle.css` is byte-identical. `bundle.js` grows by 171 bytes (602,666 to 602,837), which webpack's module stats trace to the bundled `package.json` (new `devDependencies`) alone. The entry module's id changes from 644 to 238 (same length): it hashes the paths of the modules concatenated into it, and react-router's pnpm folder name now includes its `@types/react-dom` peer. Every other module is identical
- `pnpm audit` is unchanged at 13 advisories, the same ones as on `master` (`docs/upgrade-plan-v2.md`, item 15: Jest 30.5.2 is still the latest). `pnpm peers check` still reports only Jest's Babel 7 syntax plugins; the new packages add no peer issue. `pnpm lint` is unchanged at 254 problems (205 errors, 49 warnings)

## [4.1.1 2026-12-29]

Upgrade plan v2, PR F (ESLint 10).

### Added

- `docs/typescript-plan.md`, the proposed plan for converting `src/` to TypeScript (6 PRs, T-A to T-F): Babel keeps compiling and `tsc --noEmit` checks, on TypeScript 6.0 until typescript-eslint supports TypeScript 7 without it. `CLAUDE.md` and `docs/upgrade-plan-v2.md` point to it

### Changed

- `eslint` 9.39.5 to 10.17.0, `@eslint/js` 9.39.5 to 10.0.1 and `eslint-plugin-react-hooks` 5.2.0 to 7.1.1. `eslint-plugin-react` and `eslint-plugin-import` still don't support ESLint 10, so they are replaced: `eslint-plugin-react` by `@eslint-react/eslint-plugin` 5.30.10, and `eslint-plugin-import` by `eslint-plugin-import-x` 4.20.5. `@eslint-react` needs `typescript` as a peer, added at 6.0.3 because `typescript-eslint` doesn't accept TypeScript 7 yet. import-x's resolver reads `exports`, which fixes the 8 `import/no-unresolved` errors on `react-router` imports
- `eslint.config.js` is renamed `eslint.config.mjs`, which removes Node's `MODULE_TYPELESS_PACKAGE_JSON` warning. Globals come from the `globals` package (browser in `src/`, Jest in tests, Node in `webpack/`, `scripts/`, `smoke/` and the root configs), so the 8 per-file `/* global ... */` comments are removed
- Lint parses with ESLint's default parser (espree), which tracks JSX references, so `no-unused-vars` and `no-undef` cover JSX without eslint-plugin-react's `jsx-uses-vars` and `jsx-no-undef`
- `propTypes` are no longer linted: `@eslint-react` has no `prop-types` rule. They stay in the code until the TypeScript conversion replaces them. `react/jsx-no-duplicate-props`, `react/no-unescaped-entities` and `react/display-name` have no replacement, and the JSX layout rules are left to Prettier. `react/jsx-filename-extension` becomes a `no-restricted-syntax` rule for `.js` and `.mjs` files
- React Compiler rules from react-hooks 7 (`set-state-in-effect`, `globals`, `immutability`) and `@eslint/js` 10's `no-useless-assignment` are warnings, because existing code breaks them. `pnpm lint` goes from 219 problems (216 errors, 3 warnings) to 254 (205 errors, 49 warnings)
- `bundle.css` is byte-identical. `bundle.js` grows by 23 bytes, which webpack's module stats trace to the bundled `package.json` (the footer imports it whole) alone; every source module minifies to the same output
- `pnpm audit` is unchanged at 13 advisories, the same ones as on `master` (Things to watch, item 15). `pnpm peers check` still reports only Jest's Babel 7 syntax plugins (item 17); the new plugins add no peer issues

### Removed

- `@babel/eslint-parser`: lint no longer uses it

## [4.1.0 2026-12-29]

Upgrade plan v2, PR E (MUI v9).

### Changed

- `@mui/material` and `@mui/icons-material` 5.18.0 to 7.3.11. Their peer ranges accept React 19, and React 19 makes the `react-is` override the plan mentions unnecessary. MUI's `v6.0.0/all` and `v7.0.0/all` codemods changed nothing; `v7.0.0/grid-props` moved the 6 files that use `Grid` to Grid v2 (`item` dropped, `xs`, `sm` and `md` moved into `size`), frozen V1 files included as a mechanical edit. `simpleTextField.jsx` passes `slotProps.inputLabel` instead of the deprecated `InputLabelProps`. The tests that click MUI buttons pass without `act` changes and log no warnings. Screenshots match `master` apart from the footer version and sub-pixel anti-aliasing on Switch thumbs, and a development build logs no React or MUI warnings on the screenshot pages. `bundle.js` goes from 569,193 to 586,905 bytes; `bundle.css` is unchanged at 4,648
- The smoke test opens a book's entries by the arrow button's title instead of `getByTestId("ArrowDropDownIcon")`: since v6, MUI sets an icon's `data-testid` only in development builds
- `@mui/material` and `@mui/icons-material` 7.3.11 to 9.6.0. MUI 9 accepts `@babel/runtime` 8, so it shares the project's 8.1.8 (Emotion still pulls in 7.29.20, as on `master`). The `deprecations/all` codemod changed nothing. `libs/theme.js` moves the `inputMultiline` override, a class v9 removes, to the `MuiInputBase` `root` as `&.MuiInputBase-multiline > .MuiInputBase-input` (built from `inputBaseClasses`), with a new theme test. Select's `inputProps`, LinearProgress `classes.bar` and FormControlLabel `classes.label` are still supported. No ancestor of a nav icon or card button has a click or key handler, so v9's ButtonBase Enter and Space click bubbling changes nothing. Screenshots match E1 apart from 16 sub-pixel anti-aliased pixels on a Switch track, so the multiline inputs keep their height; a development build logs no React or MUI warnings. `bundle.js` goes from 586,905 to 602,643 bytes; `bundle.css` is unchanged at 4,648
- `pnpm audit` is unchanged at 13 advisories, the same ones as on `master`, and Jest 30.5.2 and jest-environment-jsdom 30.5.2 are still the latest releases (Things to watch, item 15). `pnpm peers check` still reports only Jest's Babel 7 syntax plugins (item 17)

### Removed

- `serialize-javascript@7.1.7` from `minimumReleaseAgeExclude`: it is more than a day old, and `pnpm install --frozen-lockfile` passes without it. `webpack@5.114.5` stays: on 2026-12-29 at 15:33 UTC it was 14.7 hours old, and the install still fails without it. It can go after 2026-12-30 00:53 UTC. No package added in this release needed an entry

## [4.0.0 2026-12-29]

Upgrade plan v2, PR D (React 19).

### Changed

- Redux 4.2 to 5.0.1, react-redux 7.2.9 to 9.3.3 and redux-thunk 2.4 to 3.1.0, still on React 18 (react-redux 7's peer range stops at React 18). `state/store.js` imports `{ thunk }` (redux-thunk 3 has no default export) and `legacy_createStore as createStore`, which marks the deprecated `createStore` as a deliberate choice: Redux Toolkit is out of scope. `connect` is unchanged. Redux 5 requires string action types; all 30 dispatched types in `state/*/types.js` are defined strings. `bundle.js` goes from 492,785 to 490,208 bytes; `bundle.css` is unchanged
- React and React DOM 18.3.1 to 19.3.1. MUI 5.18, Emotion 11, react-redux 9, react-router 7 and Testing Library 16 already accept React 19, and `pnpm peers check` reports no new issue. React's migration recipe (`react-19-migration-recipe` in codemod CLI 2) found nothing to change for `ReactDOM.render`, string refs, the `act` import or `useFormState`. Its last step, "Convert PropTypes to TypeScript props", would only delete the `propTypes` assignments in 38 files, so it was not applied: the plan keeps `propTypes` until the TypeScript conversion. React 19 no longer checks them at runtime, which `CLAUDE.md` now notes. The smoke test (Edit and Clone flows included) logs no errors, and neither does a development build on the same pages. Screenshots are pixel-identical to D1. `bundle.js` goes from 490,208 to 569,346 bytes (React 19's `react-dom-client` production build is larger than React 18's); `bundle.css` is unchanged
- react-router 7.18.8 to 8.5.5 (needs React 19.2.7+ and Node 22.22+, and is ESM only). The app uses only declarative mode (`HashRouter`, `Routes`, `Route`, `useLocation`, `useNavigate`), which v8 keeps unchanged. The production bundle now includes react-router's production build: v7's package exports pointed every condition at its development build. Jest passes unchanged, so no `transformIgnorePatterns` was needed. Screenshots are pixel-identical to D2. `bundle.js` goes from 569,346 to 569,193 bytes; `bundle.css` is unchanged
- `pnpm audit` is unchanged at 13 advisories, the same ones as on master (Things to watch, item 15). The only `pnpm peers check` issue is still Jest's Babel 7 syntax plugins wanting `@babel/core ^7` (item 17); no package's React 18 peer range broke
- `minimumReleaseAgeExclude` keeps `serialize-javascript@7.1.7` and `webpack@5.114.5`: on 2026-12-29 at 08:58 UTC they were 20.4 and 8.1 hours old, and `pnpm install --frozen-lockfile` still fails without them. No package added in this release needed an entry

## [3.7.0 2026-12-29]

Upgrade plan v2, PR C (Babel 8).

### Added

- A `browserslist` in `package.json` with MUI v9's browsers (`chrome >= 117`, `edge >= 121`, `firefox >= 121`, `safari >= 17`, `ios_saf >= 17`). Babel compiled for every browser before (ES5), and now leaves modern syntax alone: `bundle.js` goes from 525,363 to 492,791 bytes (513 to 481 KiB), and the regenerator-runtime helper is gone. `bundle.css` is byte-identical

### Changed

- `@babel/preset-react` uses the automatic JSX runtime (`runtime: "automatic"`, Babel 8's default), and `eslint.config.js` adds eslint-plugin-react's `jsx-runtime` rules. The `import React` lines in the 46 files that used `React` only for JSX are removed (no file uses `React.` APIs), the frozen V1 editor files included as a mechanical edit
- Babel 7.29 to 8.1: `@babel/core` 8.1.9, `@babel/preset-env` 8.1.5, `@babel/preset-react` 8.1.5, `@babel/plugin-transform-runtime` 8.1.6, `@babel/runtime` 8.1.8 and `@babel/eslint-parser` 8.1.8. `.babelrc` carries over unchanged. Compiled with the options `babel-loader` passes, 79 of the 81 source files compile byte-identically to Babel 7. In the other 2, Babel 8 writes `•` and `©` as characters instead of `•` and `\xA9` escapes. `bundle.js` shrinks by 6 bytes, which is the shorter Babel ranges in the bundled `package.json`. It has no `jsxDEV` calls: it bundles only `react/jsx-runtime`'s production build. Lint results are identical under the new parser
- `jest.config.js` sets `transform` to the project's `babel-jest` (`require.resolve("babel-jest")`). Jest's default, and the bare name `"babel-jest"`, load the copy under `jest-config`, which runs `jest-config`'s own `@babel/core` 7, so the tests were still compiled by Babel 7. They now compile with Babel 8 and still get CommonJS. The full suite takes 9.0 s with a cold cache (9.5 s on master)
- `babel-preset-jest`'s Babel 7 syntax plugins (through `babel-preset-current-node-syntax` 1.2.0, the latest) declare an `@babel/core ^7` peer, which `pnpm peers check` reports as unmet. They run under Babel 8, where that syntax is on by default, so the warning is accepted
- `pnpm audit` is unchanged: 13 advisories, the same as on master
- `minimumReleaseAgeExclude` keeps `serialize-javascript@7.1.7` and `webpack@5.114.5`: on 2026-12-29 at 08:24 UTC they were 19.8 and 7.5 hours old, and `pnpm install --frozen-lockfile` still fails without them. No Babel 8 package needed an entry (the newest, `@babel/core` 8.1.9, was published on 2026-12-18)

### Fixed

- `/#/view` and `/#/search` crashed with "Cannot access 'collectTagList' before initialization" once Babel stopped compiling `const` to `var`. `displayAllSection.jsx` listed `collectTagList` in an effect's dependencies before declaring it; under ES5 output it was `undefined` there. It is now declared first. The effect still runs at the same times: the only action that replaces `notes` while `isLoadingNotes` is false is the editors' save, where this section isn't mounted

## [3.6.0 2026-12-29]

Upgrade plan v2, PR B (Jest 30).

### Added

- `jest-environment-jsdom` 30 as a dev dependency: Jest stopped bundling it in 28, and `testEnvironment: "jsdom"` needs it. jsdom goes from 16 to 26, and no test needed a change for it

### Changed

- `jest` and `babel-jest` 27.5 to 30.5, and `@testing-library/jest-dom` 6.9 to 8.0. `setupFilesAfterEnv: ["@testing-library/jest-dom"]` is unchanged
- The 7 assertions that used the matcher aliases Jest 30 removed (`toBeCalledTimes`, `toBeCalledWith`) use `toHaveBeenCalledTimes` and `toHaveBeenCalledWith` (the `requestTokenDialog`, `leftNavBar`, `navIcon` and `standardButton` tests)
- The full suite takes 10.3 s with a cold cache (12.6 s on Jest 27) and 9.7 s warm (13.5 s). `CLAUDE.md` no longer says it takes 2 to 3 minutes
- `pnpm audit` goes from 9 advisories to 13. The `@tootallnate/once` one (from jsdom 16) is gone. Five are new, all in test-only dependencies of Jest 30 and none in the bundle: `glob` (2), `minimatch` (2) and `parse5` (1, high). No release in Jest 30.5.2's ranges fixes them, so they are accepted for now (see item 15 of "Things to watch" in `docs/upgrade-plan-v2.md`)
- `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` keeps `serialize-javascript@7.1.7` and `webpack@5.114.5`: both are still less than a day old, and `pnpm install --frozen-lockfile` fails without them. No Jest 30 package needed an entry

## [3.5.0 2026-12-29]

Upgrade plan v2, PR A (tooling).

### Changed

- `webpack` 5.114.1 to 5.114.5. The `pnpm.overrides` security pins are refreshed to `node-forge` 1.6.0, `serialize-javascript` 7.1.7 and `tar` 8.2.3
- `.eslintignore` is moved into a global `ignores` entry in `eslint.config.js` (ESLint 9 no longer reads it). `eslint.config.js` is formatted with Prettier
- pnpm 10.0 to 12.31 (`packageManager`, `engines.pnpm` and CI's `pnpm/action-setup`). The lockfile is regenerated
- pnpm settings move to a new `pnpm-workspace.yaml`: the `overrides` from `package.json#pnpm`, and `engineStrict`, `autoInstallPeers` and `strictPeerDependencies` from `.npmrc`, which pnpm 11+ no longer reads for these. `preferWorkspacePackages` is dropped: the repo isn't a workspace
- `allowBuilds` denies `@parcel/watcher`'s build script (sass's optional watcher, which pnpm 10 skipped silently; pnpm 12 fails the install on it)
- `minimumReleaseAgeExclude` lets in three versions published within the last day (`node-forge` 1.6.0, `serialize-javascript` 7.1.7, `webpack` 5.114.5), which pnpm 12's default one-day `minimumReleaseAge` otherwise refuses
- `preinstall` runs `scripts/only-allow-pnpm.js` instead of `npx only-allow pnpm`: npx isn't installed on the dev machine, and `pnpm dlx only-allow` always passes, because pnpm dlx sets its own user agent
- Prettier 2.8 to 3.10, with its new `trailingComma: "all"` default (which matches eslint's `comma-dangle: always-multiline`). The repo is reformatted once, formatting only: 7 files change (`requestTokenDialog.test.jsx`, `book/types.js`, `filterSortOrder.jsx`, `generateFormValues.js`, `state/auth/actions.js`, `index.html` and `.vscode/settings.json`). The `eslint-disable prettier/prettier` comment in `requestTokenDialog.test.jsx` is removed, because it no longer disables anything. This also clears `eslint-plugin-prettier` 5's unmet Prettier 3 peer
- The webpack configs are native ES modules: `webpack/common.babel.js`, `dev.babel.js` and `prod.babel.js` become `common.mjs`, `dev.mjs` and `prod.mjs`, with `import`/`export default` and `import.meta.dirname`. `build:dev`, `build:prod`, `start` and the ESLint globs follow. The built `bundle.js` differs only in the copy of `package.json` that the footer imports (the new script paths, and no `@babel/register`). `bundle.css`, `index.html`, the licence file and the favicon are byte-identical
- Build tooling: `webpack-cli` 4.10 to 8.0, `webpack-dev-server` 4.15 to 6.4, `babel-loader` 8.4 to 10.1, `copy-webpack-plugin` 6.4 to 14.0, `webpack-merge` 5.10 to 6.0, `sass` 1.109 to 2.3 and `sass-loader` 16.0 to 17.2. `bundle.css` compiles byte-identical under Sass 2, and the compiled code in `bundle.js` is unchanged (only the embedded `package.json` differs). Screenshots match `master` apart from the footer's version number
- `start` is `webpack serve --open --config webpack/dev.mjs` (webpack-dev-server 6 has no CLI of its own). The dev config drops the explicit `HotModuleReplacementPlugin`, since `devServer.hot` adds it. `devServer.static` becomes `false`: its old `publicPath` held a file path, which webpack-dev-server 4 mounted as a URL serving the missing `public/` folder, and which Express 5 rejects
- The comment on `TerserPlugin` in `webpack/prod.mjs` records the recheck: webpack's default minimizer now passes the smoke test, but Terser stays until it gets its own change
- `pnpm audit` goes from 32 advisories on 3.4.2 to 9, none new: the `webpack-dev-server` 4, `webpack-dev-middleware` 5, `websocket-driver`, `uuid` and `node-forge` ones are gone

### Removed

- The security pins these upgrades make unnecessary, and with them the `overrides` block: `node-forge` (only `webpack-dev-server` 4 used it, through `selfsigned`) from `devDependencies` and the overrides, `tar` (only `copy-webpack-plugin` 6 used it, through `cacache`) from both, and `serialize-javascript` from both, because `copy-webpack-plugin` 14's `^7.0.3` resolves 7.1.7 on its own

- `jest-cli` (`jest` ships it) and `cross-env`: `test` and `coverage` no longer set `BABEL_ENV=test`, which `.babelrc` never used
- `@babel/register`: webpack-cli used it only to load the `*.babel.js` configs

## [3.4.2 2026-12-29]

### Added

- `docs/upgrade-plan-v2.md`: a plan, in 6 PRs of one commit per step, to move every remaining dependency to its latest major: pnpm 12, Prettier 3, webpack-cli 8 and webpack-dev-server 6, Sass 2, Jest 30, Babel 8, Redux 5 and react-redux 9, React 19, react-router 8, MUI v9, and ESLint 10, which is blocked until `eslint-plugin-react` and `eslint-plugin-import` support it. A TypeScript conversion is noted as the next plan

### Changed

- `docs/upgrade-plan.md`: PR 6 is merged, and the plan is complete
- `CLAUDE.md`: the "Upgrade in progress" section points to the new plan

## [3.4.1 2026-12-29]

### Changed

- SCSS cleanup (upgrade plan PR 6): no `!important` or `:global` is left in `src`. The sign-in spinner gets its 80px size from `CircularProgress`'s `size` prop. `NavIcon`, `StandardButton`, the editor radio labels, the content grid, the panel and the loading bar get module classes through `className` or the `classes` prop, instead of rules reaching into MUI's internal class names. The page looks the same
- `CLAUDE.md` and `docs/upgrade-plan.md`: PR 5 is merged, and PR 6 is in review

### Removed

- the unused literal `nssd-grid-wrapper` class on the content grid

## [3.4.0 2026-12-28]

### Added

- Smoke tests for navigation: the nav icons, and the Edit and Clone card buttons (V1 and V2) on the home, view and books pages, which must open the editor at `/#/<route>?id=<id>` with the note loaded. The stubbed API now also serves a book note, because only book cards have Clone buttons

### Changed

- react-router 5 to 7: `react-router-dom` 5 is replaced by `react-router` 7.18 (in v7, `react-router-dom` only re-exports `react-router`)
- `useHistory` becomes `useNavigate` in 6 components, and `appContainer` reads the current path with `useLocation`
- `navTabs.jsx`: `<Switch>` and `<Route exact>` with children become `<Routes>` and `<Route element>`. `HashRouter` stays, so URLs don't change
- `CLAUDE.md`: react-router 7 stack and routing conventions
- the production bundle grows from about 494 KiB to 518 KiB

## [3.3.0 2026-12-28]

### Changed

- React 17 to 18: `react` and `react-dom` 18.3. `index.js` mounts the app with `createRoot` instead of `ReactDOM.render`
- Testing Library for React 18: `@testing-library/react` 16, `@testing-library/dom` 10 (now a direct dependency) and `@testing-library/jest-dom` 6
- `CLAUDE.md`: React 18 stack, and a note on React 18's batched updates
- the production bundle grows from about 484 KiB to 494 KiB

### Fixed

- Both editors (V2 and V1) left the form empty when opening a note under React 18. They cleared the loaded values in a timeout, which React 18's batched rendering could run before the form had read them. They now clear the values once the form reports it has copied them

## [3.2.0 2026-12-28]

### Added

- `src/libs/theme.js`: an MUI theme that keeps the Material-UI v4 look under v5 (palette, grey default Buttons, Alert colors, disabled Switch, Dialog and input spacing), with tests
- `CLAUDE.md` and `docs/upgrade-plan.md`: avoid `!important` and `:global` in new styles. An optional later PR removes the existing uses

### Changed

- Material-UI v4 to MUI v5: `@material-ui/core`, `@material-ui/icons` and `@material-ui/lab` are replaced by `@mui/material`, `@mui/icons-material`, `@emotion/react` and `@emotion/styled`. `Alert` now comes from `@mui/material`
- `app.jsx` uses `StyledEngineProvider injectFirst` and the new theme instead of `StylesProvider` with the `nssd` class prefix
- `TextField` and the tag filter's `FormControl` set `variant="standard"`, since v5 defaults to `outlined`
- `listFieldV2`: v5's Button has no `label` slot, so its left alignment moved to the Button's own class
- the production bundle grows from about 432 KiB to 484 KiB

## [3.1.0 2026-12-28]

### Added

- SCSS modules: `sass`, `sass-loader`, `css-loader`, `style-loader` (dev) and `mini-css-extract-plugin` (prod, writes `bundle.css`). Jest maps `.scss` imports to `identity-obj-proxy`
- `src/styles/_variables.scss`: the shared colors and nav bar size

### Changed

- every component style moved from JSS (`makeStyles` and the `styles.js` files) to a `*.module.scss` file next to its component. Screenshots of every page are pixel-identical before and after
- `StylesProvider` now sets `injectFirst`, so Material-UI's styles load before the app's and don't override them
- `scripts/serve-dist.js` serves `.css` files as `text/css`, so the smoke test loads the new stylesheet
- fixed the existing eslint errors in the files this change touched

### Removed

- the 13 `styles.js` files, and `libs/colors.js` and `libs/dimensions.js` (replaced by `src/styles/_variables.scss`)

## [3.0.8 2026-12-28]

### Added

- `docs/upgrade-plan.md`: the plan for moving to React 18, MUI v5, SCSS modules and react-router 7, one PR at a time
- smoke test: opens the V1 and V2 editors with `?id=` in the URL, signs in against a stubbed token endpoint, and checks that the note loads into the form

### Changed

- note IDs come from `libs/generateId.js`, which uses `crypto.randomUUID()` and falls back to `crypto.getRandomValues()` where `randomUUID` is unavailable (insecure contexts such as plain http on a LAN IP)
- the editors read `?id=` from the URL hash with `libs/parseHash.js` (`URLSearchParams`) instead of `query-string`

### Fixed

- the built `index.html` contained the literal text `<%= htmlWebpackPlugin.options.publicPath %>` as its `<base href>`, because `html-loader` processed the template before `html-webpack-plugin`. It now gets `/journal-notes-ui/`

### Removed

- unused or obsolete packages: `@babel/plugin-proposal-class-properties` (included in `@babel/preset-env`), `acorn`, `acorn-import-assertions`, `regenerator-runtime`, `path`, `gh-pages`, `eslint-config-standard`, `eslint-config-react-important-stuff`, `eslint-plugin-n`, `eslint-plugin-promise`, `eslint-config-prettier`, `html-loader`, `query-string` and `uuid`
- old security pins listed as direct dependencies (`ansi-regex`, `follow-redirects`, `glob-parent`, `hosted-git-info`, `http-proxy`, `minimist`, `nth-check`). Direct pins never constrained the transitive copies, which already resolve at or above the fixed versions
- the `deploy` and `predeploy` scripts, which used `npm` and `gh-pages`. GitHub Actions deploys the site

## [3.0.7 2026-12-28]

### Added

- Playwright smoke test of the production bundle (`pnpm run test:smoke`), run in CI after the build. It serves `dist/` under `/journal-notes-ui/`, stubs the Heroku APIs, loads the main pages in headless Chrome, and fails on any uncaught or console error. It would have caught the 3.0.6 minifier crash before deploy

## [3.0.6 2026-12-28]

### Fixed

- production site crashed on load with `Uncaught TypeError: Cannot read properties of null (reading 'element')`: webpack 5.114 replaced Terser with its own built-in minifier, which breaks React 17. The production build now uses `terser-webpack-plugin` explicitly

## [3.0.5 2026-12-19]

### Changed

- require Node 24 or newer (`engines.node` raised from >=22.0.0 to >=24.0.0) to match local and CI

## [3.0.4 2026-12-19]

### Changed

- CI: update GitHub Actions to their Node 24 releases (checkout v7, setup-node v7, pnpm/action-setup v6, configure-pages v6, upload-pages-artifact v5, deploy-pages v5)

## [3.0.3 2026-12-19]

### Fixed

- security: bump node-forge to ^1.4.4, serialize-javascript to ^7.1.3, and tar to ^8.0.2
- security: add pnpm overrides so transitive copies of these packages (webpack-dev-server, terser-webpack-plugin, copy-webpack-plugin, cacache) also resolve to the patched versions
- security: refresh the lockfile so all dependencies resolve to the newest versions within their existing ranges, clearing about 97 audit advisories (lodash, shell-quote, proxy-addr, cross-spawn, ws, and others)
- CI: split the workflow into a build job and a master-only deploy job, so PRs run tests and the build instead of failing on the github-pages environment rules

## [3.0.2 2026-12-14]

### Added

- CLAUDE.md with project guidance for Claude Code

### Changed

- CI now builds and tests on Node 24

## [3.0.1 2025-07-19]

### Removed

- removed axios and replaced with fetch
- removed msw from tests and mock fetch

## [3.0.0 2025-07-19]

### Changed

- switched from npm to pnpm
- upgraded eslint to latest version

## [2.32.0 2025-01-28]

### Added

- push any clear button press from a list input text field into the clipboard, mimicing a cut action

## [2.32.0 2024-07-24]

### Changed

- [api] api request broken into chunks of 100 when more than 100 records requested

## [2.31.2 2023-12-01]

### Fixed

- issue with hydration of auth token resolved and implemented correctly

## [2.31.1] 2023-11-25

### Fixed

- base href path for subdomain pathing

### Security

- babel minor version updates

## [2.31.0] 2022-08-20

### Added

- [auth] token hydration every five minutes once signed in

### Changed

- copyright date to current year

### Security

- run audit fix to update vulnerable package

## [2.30.0] 2022-05-29

### Changed

- [sorts] set createDate sort to look at createTime values is createDate sorts results in neutral

## [2.29.0] 2022-05-28

### Added

- notes timestamp with datestamp for edit and create dates

## [2.28.1] 2022-05-08

### Fixed

- axios request headers key name

## [2.28.0] 2022-05-08

## Added

- liveness check interval calls on both storage and auth api

## Changed

- token included as Bearer token in modification requests

## [2.27.1] 2022-04-31

### Fixed

- icon button in books section css

## [2.27.0] 2022-04-30

### Added

- load all tab button for loading all notes
- flag to determine when load all has occured successfully

### Changed

- book toggle entry/view button replaced with switch and UI changes
- book show hide button switched to be flexed inline icon expand/collapse arrows
- sort order of book entries by last created on book page
- upgraded to the latest react linter plugin
- switched divs for sections

### Fixed

- book section prop name for clone function

### Removed

- load all buttons from individual pages

## [2.26.0] 2022-04-24

### Added

- toggle button for seeing resources on books tab

## [2.25.0] 2022-04-24

### Added

- book id to book journal type
- book ID generator on book tab, with button to align book notes
- new linter rules for eslint recommended

### Changed

- edit and clone buttons include on book tab notes
- updated code with new linter rules implemented

## [2.24.0] 2022-04-23

### Added

- books section

### Changed

- flags and options for note and book card

## [2.23.0]

### Added

- load all button on view tab to refresh the notes list and load all notes instead of just the first 25 like on initial load

## [2.22.0]

### Changed

- partially load index of 25 notes, rather than entire notes for perf issues
- warning on note editor page uses Alert instead of red text

## [2.21.0]

### Added

- journal note type PAPER for white papers

### Fixed

- Quotes display from plural to single on

## [2.20.0]

### Added

- options for simple text inputs to trim white space and replace white space with dash
- options for simple list text inputs to be unique values
- note type transformation for articles and book, both from 1.1.0 to 1.1.1 versions

### Changed

- tag inputs for all note types now have trim, replace white space, and unique list option

## [2.19.1] 2022-03-08

### Fixed

- filter section for tags
- published sort order

## [2.19.0] 2022-03-03

### Changed

- set landing page to have clone/edit buttons when secure
- show any note that exists in notes list

## [2.18.0] 2022-02-27

### Added

- basic unit test config and tests for lib files

### Changed

- note list sort order defaults to created date
- sort order now puts null values for name/date in back of ordered list
- code styling and naming convention

## [2.17.2] 2022-02-20

### Fixed

- fix logic for clone notes when moving over to edit mode

## [2.17.1] 2022-02-20

### Fixed

- set cloned notes to be new to add generated id to index

## [2.17.0] 2022-02-19

### Added

- api request abort controllers to avoid memory leak issues

## [2.16.0] 2022-02-19

### Changed

- save button now also downloads JSON version
- JSON download no longer stringifies object before downloading, no longer opens to new page

### Removed

- download note button (not needed since edit functionality exists)

## [2.15.0] 2022-02-19

### Added

- ability to clone general information about a book note

## [2.14.1] 2022-02-13

### Fixed

- issue with displaying new defintions field for articles

## [2.14.0] 2022-02-13

### Changed

- article notes added definition

### Fixed

- updated caniuse package

## [2.13.0] 2022-02-12

### Changed

- internal article list of IDs updated after each create, avoids need to refresh in order to submit multiple articles

### Security

- updated follow-redirects vulnerability

## [2.12.1] 2022-02-09

### Fixed

- set book version correctly when changing types

## [2.12.0] 2022-02-05

### Added

- book type keys for definitions and resource suggestions

## [2.11.5] 2022-01-30

### Fixed

- issue with index loading incorrectly

## [2.11.4] 2022-01-30

### Fixed

- loading bar when app is loading/processing

## [2.11.3] 2022-01-29

### Changed

- show notes without titles

## [2.11.2] 2022-01-29

### Fixed

- index update issue when saving

## [2.11.1] 2022-01-29

### Fixed

- initial loading bar when app is first loading

## [2.11.0] 2022-01-26

### Changed

- when editing existing notes, can switch note type
- state mgmt folder structure

### Fixed

- changing type on editor updates the underlying form payload, not just fields

### Removed

- webpack configuration for dealing with images (none currently in app)

## [2.10.0] 2022-01-23

### Added

- article types edittable through search tab
- auth dialog using mui alert for messaging

### Changed

- clear editor form after edit call has returned
- set card button to say Show Less when expanded

### Fixed

- security vulnerabilities in node packages

## [2.9.1] 2022-01-22

### Fixed

- point to correct update endpoint

## [2.9.0] 2022-01-22

### Added

- edit ability for book notes

## [2.8.1] 2022-01-02

### Changed

- book note view date formatted

### Fixed

- book note view spacing

## [2.8.0] 2022-01-02

### Added

- book note view card specific to book note details

### Changed

- state provider moved to App component instead of index
- configuration changed from JSON to js file with variables

### Removed

- js folder structure removed, all folders and files moved to src
- unused images

## [2.7.1] 2021-12-01

### Fixed

- add journalType for personal interviews journal forms

## [2.7.0] 2021-11-27

### Added

- journal form type for personal interviews

## [2.6.0] 2021-11-26

### Added

- article form key for read date

## [2.5.0] 2021-11-26

### Added

- article form key for pages/volume
- form type key for version of type

## [2.4.5] 2021-11-26

### Fixed

- Article from added "publisher" key back

## [2.4.4] 2021-10-24

### Fixed

- Navbar overflow/transparency issue on navbar when on the form page

## [2.4.1] 2021-10-02

### Fixed

- Base href path to have trailing slash

## [2.4.1] 2021-10-02

### Added

- Items in README todo list

### Changed

- Editor type name labels only capitalize first letter
- Set base URL in index template
- Naming for title of pages

## [2.4.0] 2021-10-02

### Added

- Form types for Audiobook, Books, Online videos, and Video games
- Set new form types to be selectable in options

## [2.3.0] 2021-10-02

### Added

- Podcast input form option and input
- Radio button for selecting form type on editor page
- Keys to journal type article for create, update, and jounral type
- Keys for how to generate specific input types

### Changed

- Editor form cleared when auth token cleared
- Code organizational structure

## [2.2.1] 2021-09-25

### Fixed

- Set ID logic and add as hidden field

## [2.2.0] 2021-09-25

### Added

- Set of types for inputs, journals, and forms

### Changed

- Replaced hard coded input fields with dynamic input field container for handling multiple forms

### Fixed

- Security vulnerability npm package

## [2.1.0] 2021-09-18

### Added

- Credential login dialog in icon button located in left nav

### Changed

- Valid login token required for enter journal note

## [2.0.2] 2021-09-12

### Changed

- Progress bar set to match color palette

## [2.0.1] 2021-09-11

### Changed

- Use new storage endpoint that matches naming convention
- Update browser tab title to match name

## [2.0.0] 2021-09-11

### Changed

- Change app name from article notes to journal notes to be more generic

## [1.17.2] 2021-09-11

### Fixed

- Update index list when article uploaded
- Linter issues for exhaustive dependencies

## [1.17.1] 2021-09-10

### Fixed

- Load indicator shows until all articles finish loading on initial launch instead of stopping once list of articles is added

## [1.17.0] 2021-09-10

### Changed

- Webpack Major version bump for security vulnerabilities

### Fixed

- Import JSON for entire block

## [1.16.0] 2021-09-10

### Changed

- Migrated to new storage APIs
- Use uuid instead of timestamp for ID

## [1.15.0] 2021-09-08

### Added

- Hashing in routing paths

### Changed

- Major version bump to React framework

## [1.14.0] 2021-09-01

### Added

- Left Navigation side bar
- View of all articles without filter

### Changed

- Replaced top navbar with tabs with left side nav bar with icon buttons

### Fixed

- Update versions for dependencies with security issues

### Removed

- Top Tab Navbar removed

## [1.13.0] 2021-03-06

### Added

- Filter function to filter article List by tags
- Sticky footer with name and version number
- Clear button for Comments, Quotes, and Tags when inputs have value

### Changed

- Sort buttons on List tab changed to Radio button and Switch inputs from Material UI
- Input section buttons to all be single, word with title, same size, centered, with 'Upload' as first option
- Clicking Remove for Comments, Quotes, and Tags will load the removed item value into the empty input field
- Article note form is cleared after successful upload
- Show 'No Content' message only when both Quotes and Comments for an article is empty
- Header and load indicator bar now stretch full screen width
- Disable article note form inputs when processing form requests

### Fixed

- Expected alpha order sort for title sort now sorts

### Removed

- 'Remove' button for Comments, Quotes, and Tags when inputs have value

## [1.12.2] 2021-02-14

### Changed

- Responsiveness on input puts inputs all full screen with at md

## [1.12.1] 2021-02-10

### Added

- Base element in index.html file

### Changed

- Updated project name
- Pathing for project root from '/' to ''

### Fixed

- Upload issue where uploading multiple articles in a row would not correctly update index

## [1.12.0] 2021-01-03

### Added

- Display latest article overview card on landing tab
- Enter key feature for Comments, Quotes, and Tag input fields
- Updating index after succesful article upload
- Favicon to src directory included in build artifacts
- Webpack copy module for moving images and favicon on build

### Changed

- Using new Heroku API deploy URLs - using s3-acces-api@v1.0.1
- Moved Article Resource Added display to top section of card
- Disable form buttons while processing an article upload
- Styling on top of article card, added both dates to be included in compressed mode
- Updated babel, eslint, react, and webpack minor versions
- Images moved to assets directory

### Fixed

- Issue with parsing payload on download/upload of article note
- Multiline textarea label and lines overlapping (happening on Comments, Quotes, and Description)

### Removed

- None error console logs in browser

## [1.11.0] 2020-09-27

### Changed

- Using Material UI inputs for form in creating article overview
- Set article preview to always display, and be open by default on preview

## [1.10.0] 2020-09-26

### Added

- Indicators for which sort is being used and sort order
- Webpack configuration for loading files/images

### Removed

- Repeated text in sort buttons

## [1.9.1] 2020-09-25

### Fixed

- Styling issue with card max height

## [1.9.0] - 2020-09-24

### Added

- Display option to preview card on input screen
- Loading indicator for loading article summaries

### Changed

- Initial tab is article display tab
- No longer displays articles that has no title or comments/quotes
- Updated publisher information on card display for cleaner look when information is missing

### Fixed

- Update vulnerable package version for dependencies: http-proxy, node-force, serialize-javascript
- Date sort order for invalid dates

## [1.8.1] - 2020-03-19

### Fixed

- Update minimist package version bump per GitHub warning

## [1.8.0] - 2020-03-19

### Changed

- Updated minor and patch version of dependencies

### Fixed

- Added props validation in grid component
- Set console out puts all to be logs
- Updated vulnerable version of minimist package

## [1.7.1] - 2020-01-29

### Changed

- Updated Webpack version

### Fixed

- Set HTML meta tag to adjust for mobile views

## [1.7.0] - 2020-01-29

### Added

- Using new Heroku API endpoint for uploading new article summaries
- Using editorconfig file for easier file formatting

### Changed

- Getting article list index through API instead of directly from S3

### Fixed

- Package security vulnerability flagged by GitHub

## [1.6.1] - 2019-11-01

### Fixed

- Added meta tag to index html for correct encoding format

## [1.6.0] - 2019-10-31

### Added

- Redux for global state management

### Changed

- All axios calls to S3 moved to action/reducer and payloads stored in redux

### Fixed

- Inline style formatting
- Added item to MUI Grid components
- Issue with p tags containing div tags in article component
- Formatting issued and prop validation caught by linter

### Removed

- Extra directory layer for components with no extra state or children components
- Article JSONs in assets directory that are now in S3 and maintained in own repo

## [1.5.0] - 2019-10-28

### Added

- Linter dependencies with script for running
- Deploy script for deploying to S3 bucket

### Changed

- Formatting changes as par new linter

### Fixed

- Added props validation in several components missing

## [1.4.0] - 2019-10-27

### Added

- Webpack builds for different environments

### Changed

- Fresh install of all packages/dependencies

## [1.0.3] - 2019-08-25

### Added

- Added the reverse sort orders for articles; titles, create date, and publish date.

### Changed

- Clicking the sort of the articles that is already selected will invert the order of the sort.

## [1.0.2] - 2019-08-25

### Changed

- Added file extension to change log.

## [1.0.1] - 2019-08-25

### Added

- A landing page component for explaining application to user.
- Component for displaying articles overviews from JSON objects.
- Card component from Material UI to wrap article components.
- Navigational Tabs header from Material UI with 3 sections; home, articles, and input.
- Section for displaying all articles in cards with sort options.
- Ability to sort articles by; creation date, publish date, and title.
- Created an index for data to import static article JSON files.
- Added 7 new articles to static assets directory.
- Started change log.
- Added TODO list in README.

### Changed

- Application now use navigation tabs.
- Set input component to use hooks.
- Added clear payload option for starting new article in Input component.
- Set ability to generate date String as global function for application.

### Removed

- Goals and TODO data from app.

## [1.0.0] - 2019-08-14

- Initial commit.
