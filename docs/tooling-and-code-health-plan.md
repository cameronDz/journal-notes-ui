# Tooling and code health plan

Finishes all five items under "Tooling and code health" in `BACKLOG.md` in one PR, and proposes how to load React, React DOM and MUI as separate files. Written 2026-12-31 against `master` at 07970ea (4.5.8).

This is one PR by choice, although the items are not all related. Each commit is validated on its own, and commits 3 to 5 separate changes in behaviour from restructuring, so any of them can be reverted alone.

## Decision needed

**Vendor files (commit 7): leave them out, or include them?** I recommend leaving them out: they work, but on GitHub Pages they save visitors no download. If you want them, use option D, React and React DOM only. See [commit 7](#7-optional-vendor-files-for-react-react-dom-and-mui).

## Rule: no failing runs

Every commit passes all checks before it is pushed, and no step relies on a CI run failing.

## Status

| #   | Commit                                            | Changes behaviour     | Status      |
| --- | ------------------------------------------------- | --------------------- | ----------- |
| 1   | Run Jest without the experimental flag            | No                    | Not started |
| 2   | Screenshot baselines in the smoke test            | No                    | Not started |
| 3a  | Resolve the suppressions that aren't bugs         | No                    | Not started |
| 3b  | Check notes and IDs from the storage API          | Yes, for invalid data | Not started |
| 3c  | Check the form's values before using them as note | Yes, for invalid data | Not started |
| 4   | Move the note-loading state into the editor page  | No                    | Not started |
| 5   | Remove guards the types made unnecessary          | No                    | Not started |
| 6   | Release 4.5.9                                     | No                    | Not started |
| 7   | Optional: vendor files                            | No                    | In backlog  |

The order matters. The simpler test command and the screenshots come first, so they protect the commits after them. Guards go last because 3b and 3c decide which ones are really unnecessary. If commit 7 is included, it goes before the release commit.

## 1. Run Jest without the experimental flag

**Goal:** `"test": "jest"`, still testing navigation with the real router.

The backlog suggests mocking `react-router`. That isn't needed: Babel can convert it to CommonJS for the tests. I tried this outside the repo, and all 30 suites (161 tests) pass without the flag.

- `jest.config.js`: add a second `transform` for three ESM-only packages, `react-router`, `@remix-run/route-pattern` and `cookie-es`, using the project's `babel-jest` with only `preset-env`. `transformIgnorePatterns` must let them through under both `node_modules/<package>` and `node_modules/.pnpm/<package>@`.
- Add a small Babel plugin file that replaces `import.meta` with `{}`. It is required: `react-router`'s `routeModules.js` uses `import.meta`, and without the plugin the 11 suites that load the router fail.
- `package.json`: change `test` to `jest`. Check that `pnpm test -- src/libs` and `pnpm coverage` still work.
- `CLAUDE.md`: replace the paragraph about `--experimental-vm-modules`.

**Trade-off:** if `react-router` adds another ESM-only dependency, the tests fail with "Must use import to load ES Module" and the package's path. The fix is to add it to the list.

**Check:** 161 tests pass. Compare the run time with today's 25 s, once with a cold cache and once warm.

## 2. Screenshot baselines in the smoke test

- New `smoke/screenshots.spec.js`: `toHaveScreenshot` for `home`, `view`, `search`, `books` and `create-v2`, at 1280 px and 320 px wide (10 images). Move the API stubs out of `app.smoke.spec.js` into a file that both specs import.
- Keep the images stable: a fixed clock, animations off, and a small `maxDiffPixelRatio`.
- Run it only on Linux and skip it elsewhere, so `pnpm run test:smoke` still passes on Windows.

**Creating the baselines without a failed run.** By default Playwright fails when an image is missing. With `--update-snapshots=all` it writes the image and passes (checked with Playwright 1.66). So `deploy.yml` gets a step before the smoke test that runs only when the PR is a draft and the repo has no baseline images:

1. Push commits 1 and 2 as a draft PR. The new step creates the images and uploads them as an artifact. The smoke test then compares against them in the same run, which also shows that they are stable.
2. Download the artifact, look at every image, and commit them. From then on the step is skipped and every run compares.
3. For a later intended change to the UI, delete the images on a draft PR and repeat.

Add `ready_for_review` to the workflow's triggers, so that a PR without its images can't be merged: once it is no longer a draft, missing images fail the check.

**Risk:** CI uses the Chrome installed on `ubuntu-latest`, so a runner update can change how fonts render and fail the test with no change in the app. If that happens often, pin the browser with Playwright's own Chromium.

## 3. Resolve every `@ts-expect-error`

There are 22: 18 in the source and 4 in `defaults.test.ts`. The 4 in tests pass invalid values on purpose and stay. The target is none in the source.

### 3a. Suppressions that aren't bugs (9)

| Where                  | Count | Change                                                                                           |
| ---------------------- | ----- | ------------------------------------------------------------------------------------------------ |
| `filterSortOrder.tsx`  | 3     | `getSwitch` always gets a name, so remove its empty-name check and always return the `Switch`    |
| `date.ts`, `time.ts`   | 2     | Return early for an empty `dateString`, before creating the `Date`                               |
| `latestArticle.ts`     | 1     | Compare the dates only if both exist. Two missing dates still give `false`                       |
| `listFieldV2.tsx`      | 2     | Check `typeof item === "string"` instead of relying on `elementName`                             |
| `inputContainerV2.tsx` | 1     | List fields: narrow with `Array.isArray` and a `ListItem` type guard, without dropping any items |

Add tests first for `latestArticle` with two undated notes, and for entries in `listFieldV2` that don't match their field.

### 3b. Notes and IDs from the storage API (4)

Fixes the bug "Data from the storage API isn't checked".

- New `libs/parseNote.ts` with tests: `isNote` requires an object with a non-empty string `id` and a known `journalType`. It doesn't check the other fields. Notes keep the shape of their old `_version`, so display code still has to tolerate missing fields.
- **First, count what is stored.** Run a read-only script over all notes that reports only counts: missing IDs, unknown journal types, and field values that aren't strings or lists. Today a note with an unknown type is shown as an article card. If any exist, stop and decide how to handle them, so that no stored note disappears from the pages.
- `getNote`: an invalid note counts as a failed load, with the existing error and "Retry" button.
- `fetchEntireListPayload`: skip invalid notes and log their IDs. The other notes in the batch still load.
- `fetchArticles`: keep only string IDs.
- `addToIndex`: **don't filter the list that is written back.** `PUT /update/index` replaces the whole index, so filtering would delete entries from storage. Write unknown entries back unchanged, and filter only the list returned to the app.

### 3c. Form values (5)

Fixes the bug "Form values aren't checked".

- `editorSectionV2.tsx` (4): build the note through `isNote`. The card previews render only for a valid note. Saving an invalid one shows the existing "Couldn't save the note" error, and the JSON copy is still downloaded so no text is lost.
- `inputContainerV2.tsx` (1): convert a simple field's value to a string. Converting matters: if an old note stored `pageCount` as a number, treating it as invalid would blank the field, and the next save would lose it.

## 4. Move the note-loading state into the editor page

- New hook `sections/editor/useLoadNote.ts` holds `isLoadingNote`, `errorLoadNote` and the request. Remove them, `note`, `getNote` and `clearNote` from the editor context and its actions. `isSaving` and `unlistedNotes` stay shared, because they outlive the page.
- The note goes straight into the form when it arrives. This removes the effect that clears `note`, and `lastNoteRequest`: each address already gets its own editor, which cancels its request when it closes.
- **Progress bar:** move the bar from `navTabs` into a small `LoadingBar` component. `navTabs` shows it for the notes list and for saving. The editor shows its own in the same 8 px strip at the top, positioned so that the page doesn't shift and two bars never stack.
- Move the three `getNote` tests from `useEditorActions.test.tsx` to the new hook.

**Check:** `loadNote`, `editorNavigation`, `unsavedChanges` and `saveDuringLoad` tests pass unchanged. They cover retrying, switching notes during a load, and signing in again without losing text.

## 5. Remove guards the types made unnecessary

All the candidates in the backlog item were checked against the current code. Three need care:

- **`defaultUniqueArray(clone)` in `listFieldV2` also removes duplicates**, so replace it with `[...new Set(clone)]` rather than deleting it.
- **`journalForms?.[type]?.inputs`:** the first `?.` can go. The second can go only if 3b guarantees a known `journalType`.
- **The pages' `handleClickBtn`** no longer exists. Only `handleClickV2Btn` is left, in `displayAllSection` and `landingSection`.

`defaultDuplicateArray` is then unused, so remove it and its tests. `defaultEventEmptyString` stays: `filterTagSelector` still uses it. Keep the `default*` calls in `generateCloneValues`, and every `handleFunction` call in `components/`, as the backlog says.

## 6. Release 4.5.9

- Bump the version, and add a dated changelog entry with the new size of `bundle.js` (639,137 bytes today).
- `BACKLOG.md`: remove the five items and the two bugs fixed in 3b and 3c. Add anything found on the way.
- `CLAUDE.md`: update the test command, smoke test, editor state, and API data sections.
- Delete this plan.

## 7. Optional: vendor files for React, React DOM and MUI

### Where the files could come from

React 19.3.1, React DOM 19.3.1 and MUI 9.6.0 no longer publish browser-ready minified (UMD) files. The old addresses on unpkg return 404. That leaves:

- **Files that a CDN generates (jsDelivr `+esm`, esm.sh).** They are minified, but they are modules that import each other by CDN address, so every import would need rewriting before they work from the repo.
  - **React and React DOM:** 5 files, manageable.
  - **MUI:** 108 files with React included. They also pull in React 18.2.0, 19.0.0 and 19.1.0 next to 19.3.1. Hooks break when components use different copies of React.
- **`umd-react` on npm:** has a 19.3.1 version, but it is an unofficial rebuild by one maintainer. Building the file ourselves gives the same result without trusting a third party.
- **Our own build.** webpack and Terser are already installed, so it needs no new dependency. esbuild or Rollup could do it too, but would add a second bundler for no clear gain.

### What I measured

I built or downloaded each option outside the repo. Sizes are in bytes; gzip is about what visitors download.

| Option                                         | App file  | Vendor files | Total     | Total gzip |
| ---------------------------------------------- | --------- | ------------ | --------- | ---------- |
| Today: one `bundle.js`                         | 639,137   | none         | 639,137   | 196,062    |
| **A.** webpack `splitChunks`, nothing in repo  | 155,057   | 497,415      | 652,472   | 202,237    |
| **B.** Own build: React and the MUI parts used | 156,912   | 484,486      | 641,398   | 196,811    |
| **C.** Own build: React and all of MUI         | 237,169   | 829,050      | 1,066,219 | 318,270    |
| **D.** Own build: React and React DOM only     | 418,777   | 220,735      | 639,512   | 197,494    |
| **E.** jsDelivr's files: React and MUI         | not built | 1,182,535    | not built | not built  |

B and D each pass all 22 smoke tests in Chrome. C and E are ruled out by size, and E also by its extra copies of React.

### Why I recommend leaving it out

The usual reason to split is caching: after a release, visitors download only the small app file. **GitHub Pages prevents that.** It lets browsers keep a file for 10 minutes, then check whether it changed, using a tag based on the file's time. On the live site that time matches the last deploy for every file, even `favicon.ico`, which hadn't changed. So each release makes browsers download the vendor file again, and Pages has no setting to change this.

A committed file can also fall behind `package.json`, and `pnpm audit` would then report on versions that aren't the ones running.

**The way to get the caching benefit** is to load the file from a CDN instead of from Pages: jsDelivr lets browsers keep a file for a year, and can serve files from a public GitHub repo such as this one. The cost is that the app stops working when jsDelivr is down or blocked. I haven't tried this.

### If you want it anyway: option D

D is better than B because React changes less often, the file is less than half the size, and using a new MUI component doesn't mean rebuilding it.

- `vendor/index.js` re-exports `react`, `react/jsx-runtime`, `react-dom` and `react-dom/client`.
- `webpack/vendor.mjs` and `pnpm run build:vendor` write `src/assets/vendor/react.min.js` with its licence file. ESLint already ignores `src/assets/`; Prettier needs an entry.
- `webpack/prod.mjs` maps those four imports to the vendor file with `externals` and copies it to `dist/`. `index.html` loads it before `bundle.js`. The dev server and Jest keep using `node_modules`.
- Make the build fail if any React module ends up in `bundle.js`. An import path missing from `externals` otherwise adds a second copy without an error.
- CI rebuilds the vendor file and fails if it differs from the committed one. Two builds of option B on this machine were identical, but first confirm that Linux and Windows produce the same file. If they don't, compare a list of package versions instead.
- This makes the release 4.6.0 instead of 4.5.9.

## Checks for every commit

- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`, and Prettier on the changed files.
- From commit 3a on, the screenshots must not change. Only CI compares them, so push after each commit, and fix any difference before starting the next.

## Not included

- The other open bugs, including "A note saved from the edit page without an ID is never listed". It touches the same file as commits 3c and 4, but it is a separate fix.
- Everything under "To watch" and "Considered, not planned". This plan adds and upgrades no dependencies.
