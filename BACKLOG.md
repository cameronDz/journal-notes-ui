# Backlog

Every known bug and every planned change that isn't done yet, in one place. It replaces `docs/known-bugs.md`, `docs/future-features-backlog.md`, the README's TODO list and the open items of the completed upgrade and TypeScript plans (all in git history).

- **One PR per item, or per group of closely related items** (the same code, or one fix that needs the other). A bug fix is a patch version. The PR that finishes an item removes its entry here.
- **Bugs found but not fixed go here**, under their area: where it is, what goes wrong, and when it was found. A refactor or conversion never fixes a bug on the side: a PR that only restructures code must not change behaviour.
- **Until a bug is fixed, the code is marked** with `// @ts-expect-error -- <reason>` (the reason ends with `(BACKLOG.md)`), or typed as it behaves.

## Next up

The details are in the sections below.

1. Loading and showing all notes: `docs/data-plan.md`, once its decisions are made.
2. The other UI improvements in `docs/ui-plan.md`.

## Bugs

### Libraries (`src/libs/`)

- **Editing an old note upgrades it by one version only** (`transformer.ts`). `transformBookValues` and `transformArticleValues` compare the version the note had at the start, so a `1.0.0` note is saved as `1.1.0` and its tags aren't cleaned until a later edit. 88 books and articles are at `1.0.0` or have no `_version` (2027-01-01). Found while analysing the data.

### Pages (`src/auth/`, `src/sections/`)

- **Search's tag filter also applies to the Notes List** (`sections/notes/displayAllSection.tsx`). Both pages are the same component, so React keeps its state when you go straight from one to the other, and the Notes List then hides notes without showing why. The sort order carries over too. A `key` for each page in `navTabs` would fix it. Found while adding "Show more".
- **Notes without a type open as an empty form** (`sections/editor/editorSectionV2.tsx`). 97 of the 1,318 stored notes (2026-12-31) have no `journalType`. The pages show them as articles, but the edit page has no form for them. One is an interview and nine are test entries (see "Stored notes"); the other 87 are articles. Upgrading them in storage, as listed there, fixes this. Found while checking the data from the storage API.

## Features and improvements

- [ ] **Improve the UI**, step by step: `docs/ui-plan.md`.
- [ ] **Load and show all notes**, step by step: `docs/data-plan.md`.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.

## Stored notes

Changes to the data in storage. Back up each note first: the bucket has no versioning, by choice, so that copy is the only way back. `PUT /update/index` replaces the whole index, so build it from a list fetched just before.

- [ ] **Delete the three notes that aren't in the index.** They never show in the app and have no content (read on 2027-01-01): two empty book forms and a test entry. `utils/delete-notes.mjs` backs them up and deletes them.
  - `7695b00a-58e8-4422-9a13-4073196d4439`
  - `f5e7006a-4b89-4275-b616-59fdd7d1dadd`
  - `c3529bb9-5d08-4bf3-9de7-0edb21c31033`
- [ ] **Give the untyped interview its type.** Note `20c9090e-bdf0-4aa2-b5d4-2a367fc053f1` is a real interview with no `journalType`. The `PERSONAL_INTERVIEW` type and its form already exist and have all of this note's fields, so no new type is needed: set the note's `journalType` to `PERSONAL_INTERVIEW` and keep the rest. Then check that it opens in the editor with its text. Interviews have no `title`, so their cards show no heading, interviewee or context: add a card for the type, here or with "Cards support every journal type".
- [ ] **Upgrade the 87 untyped articles to the current ARTICLE version** (`1.1.1`). Saved from 2019 to 2021, before notes had a type; each links to an article. For each note, set `journalType` to `ARTICLE` and `_version` to `1.1.1`, add an empty `definitions` list, and rename `createdDate` to `createDate` in the entries of `comments` and `quotes`, as newer notes have it. Keep everything else, the `id` and the note's own `createdDate` included. The tags need no change. These are updates (`PUT /update/:id`), so the index stays as it is. Then check that no stored note is left without a type, and remove `UntypedNote` from `libs/types.ts` and the missing type from `isNote`. The IDs, oldest first, are in `utils/untyped-articles.txt`, and `utils/upgrade-articles.mjs` makes these changes: it also adds empty `volumePages` and `readDate` fields, and sets `updatedDate` and `updatedTime` to the time it runs. Delete the script and the list afterwards.
- [ ] **Correct the book details that differ between notes on the same book.** 7 of the 82 books (2027-01-01). Books shows the details of the book's newest note, so they can change with each new note. The `bookId`s:
  - `pageCount`: `e9e1231f-9b17-48ed-ab83-541709d90886` (5 of 18 notes have a number from 7 to 12, and the others 254) and `3832923f-a690-4c98-bf7a-5d443356468c` (3 of 14 have a number from 10 to 22, and the others 254 or 257). The small numbers look like the pages read, not the book's length.
  - `publisher`: the two above, `d68fe9ea-0854-4b2e-871c-3ef02b31a560`, `f6343256-1c5c-401e-87e3-52b1fb2776e0` and `5848761a-c05b-4a98-8598-40389a4ad948`. Each has two spellings or names.
  - `publishDate`: `7d72a58b-735c-4c8d-b383-9ee29d2d6f26` (set in 5 of 10 notes) and `a8835332-fd3d-4e42-94a5-209e1cd3a652` (1 of 26). Copy it to the others.
- [ ] **Merge tags that differ only in punctuation or plural.** 8 groups, 17 of the 367 tags (2027-01-01). A filter on one spelling misses the notes with the other. No tags differ only in case. These notes have the rarer spelling, one group per line:
  - `00ec4875-e863-4eab-9347-90aa36c49a5c`, `72fafa6d-abe0-42b7-b526-2b78c89e3a7f`
  - `132d9ee7-d65c-42d2-9107-6adc889869a4`, `ed0350ee-239e-4bda-9ce6-ee9c8cb87395`
  - `23a0d273-6850-4c47-aa3f-570559d522a6`, `24b706e7-0de6-44a1-9107-af12d54489a3`, `5ac41f3f-d107-4273-a2d7-d5a646b68192`, `b5241f66-ec5d-4f37-b365-474e346adcaf`, `e98eb812-a987-4b1a-b364-7507ae776328`
  - `3e5b1816-009c-405e-9550-073e90ef2fae`, `a800a149-28a3-489d-8cf2-4f00bf78f663`, `d644695e-7e6c-4140-9a9e-d06a87452eb4`
  - `a5f38524-dad6-4130-96c6-2be403ddf649`
  - `de7a50ff-d86f-4aa9-b525-4896ad110ab6`
  - `755c4537-cc0d-49bc-bed2-9191e334ac59`, `8194dc74-eaa5-4446-9914-5534afcfcd61` (two notes have each spelling)
  - `62569d2b-aa5f-4099-a9a4-ec41edf56aab`, `cc8b529f-16df-49a2-9604-7956a9700b5e` (three spellings, one note each)
- [ ] **Small corrections to single notes** (2027-01-01):
  - No end page: `1b627d88-6ea9-4144-aa4e-5267e49771a8`, `7f9e7de7-8055-4ece-a8ae-4de57c58dc13`.
  - Read date after the note was created (2 to 18 days): `3e6433bb-e660-4395-847c-88d140474952`, `5b1f5454-b61d-486d-b4f8-afd5780bc906`, `b5b098c6-c96d-41fc-a4c9-b093c08f40db`, `64683276-149a-40f2-a21f-1b62590b3419`.
  - A `url` without `https://`, so its link opens a page of this site: `789f5e71-dbe8-4eeb-bb4d-6ac1038e7dfd`.
  - No tags: `17a80748-b87a-49f8-96a1-9998b97637e0`.
- [ ] **Remove the nine test entries.** Notes from September and October 2021 with no real content. First take their IDs out of the index, then delete the objects from S3. The storage API that this app uses has no delete, so delete them with `utils/delete-notes.mjs`, which refuses a note that is still in the index. In this order, the index never lists a note that is gone.
  - `1db0246a-dba1-4f14-860c-5c509eca6efc`
  - `33144f4d-f387-4ff7-8b1c-43bb70ec8597`
  - `3432a645-7ae1-4e72-9e79-a4d96facd686`
  - `4a675b36-d793-45a3-b00b-0362bf67dd94`
  - `57799db6-7a19-4047-84c9-6360768ca56e`
  - `581c2ef5-96c2-4140-a137-b6fbcbf68486`
  - `5a474870-52a4-4fe5-a77b-f69f24412a47`
  - `9c95275f-d751-4951-9651-a36121688858`
  - `ddb5ffc7-55fd-4487-8afd-1247d8d9cae5`

## Tooling and code health

- [ ] **Remove the index files that export a single component** (`src/auth/`, `components/displays/article/`, `components/footer/`, `sections/books/`, `sections/editor/`, `sections/landing/`, `sections/notes/`) and import each component from its file.
- [ ] **Remove `classNames()` around a single class** in the remaining components (`components/displays/`, `filters/`, `footer/`, `inputs/listFieldV2.tsx`, `standardButton.tsx`, `sections/tabs/panel.tsx`). `className={styles.x}` does the same.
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
