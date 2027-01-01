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

- **Notes without a type open as an empty form** (`sections/editor/editorSectionV2.tsx`). 97 of the 1,318 stored notes (2026-12-31) have no `journalType`. The pages show them as articles, but the edit page has no form for them. One is an interview and nine are test entries (see "Stored notes"); the other 87 are articles. Upgrading them in storage, as listed there, fixes this. Found while checking the data from the storage API.

## Features and improvements

- [ ] **Improve the UI**, step by step: `docs/ui-plan.md`.
- [ ] **Load and show all notes**, step by step: `docs/data-plan.md`.
- [ ] **Cards support every journal type.** From the README's TODO list ("Upgrade cards to support multiple types").
- [ ] **Move the journal types and form schema to the storage API**, so forms can change without a release. From the README's TODO list.

## Stored notes

Changes to the data in storage. Back up each note first. `PUT /update/index` replaces the whole index, so build it from a list fetched just before.

- [ ] **Check that every note in the S3 bucket is listed in the index.** A note that isn't listed never shows in the app; known causes are a failed index update and saving from `/edit-v2` without an ID (possible until 4.5.10). List the bucket's keys with the AWS CLI (`aws s3api list-objects-v2`; read-only access is enough), fetch the index (`GET /object/index`), and compare them both ways: objects that aren't listed, and listed IDs with no object. Leave out objects that aren't notes, such as the index itself, and look for duplicate IDs in the index. The check changes nothing: read each unlisted note, then decide whether to add its ID to the index or delete it.
- [ ] **Give the untyped interview its type.** Note `20c9090e-bdf0-4aa2-b5d4-2a367fc053f1` is a real interview with no `journalType`. The `PERSONAL_INTERVIEW` type and its form already exist and have all of this note's fields, so no new type is needed: set the note's `journalType` to `PERSONAL_INTERVIEW` and keep the rest. Then check that it opens in the editor with its text. Interviews have no `title`, so their cards show no heading, interviewee or context: add a card for the type, here or with "Cards support every journal type".
- [ ] **Upgrade the 87 untyped articles to the current ARTICLE version** (`1.1.1`). Saved from 2019 to 2021, before notes had a type; each links to an article. For each note, set `journalType` to `ARTICLE` and `_version` to `1.1.1`, add an empty `definitions` list, and rename `createdDate` to `createDate` in the entries of `comments` and `quotes`, as newer notes have it. Keep everything else, the `id` and the note's own `createdDate` included. The tags need no change. These are updates (`PUT /update/:id`), so the index stays as it is. Then check that no stored note is left without a type, and remove `UntypedNote` from `libs/types.ts` and the missing type from `isNote`. The IDs, oldest first:
  - `23a0d273-6850-4c47-aa3f-570559d522a6`
  - `379c7733-9fc5-41f2-b9b3-5dd76e7e2101`
  - `435ba482-2bf2-49c5-a473-a599ee03877f`
  - `4a3d439b-0ec0-4ed8-808f-99038646ab4d`
  - `5c23c240-3126-4de4-9d26-f0177572af45`
  - `b5241f66-ec5d-4f37-b365-474e346adcaf`
  - `d46afe38-8bd9-4073-888d-181e53a93b2b`
  - `49956bb4-e16f-44f0-9e75-39f33097a6fa`
  - `e82470a6-1cea-439b-9bf8-286369a32131`
  - `eae468c2-d410-4b57-8eb3-fad0dc31dcc6`
  - `00ec4875-e863-4eab-9347-90aa36c49a5c`
  - `24b706e7-0de6-44a1-9107-af12d54489a3`
  - `58912f2d-ad84-4ba3-8864-8256c6ce285c`
  - `72fafa6d-abe0-42b7-b526-2b78c89e3a7f`
  - `e98eb812-a987-4b1a-b364-7507ae776328`
  - `2bf2438e-adc3-43d2-ad69-401d14da55d2`
  - `df5e0be5-9130-4dbe-8cee-ec22da66e012`
  - `e0b22c64-b399-47ec-a939-069e33df253d`
  - `5a544650-808f-470c-9826-7537cd347232`
  - `9f95aed0-b855-4726-bb9f-e462cf48acd4`
  - `38e11dfb-7285-40e7-b33c-b9a0ee0e0604`
  - `156e7b96-7085-482c-bec3-1ee9c9f3f085`
  - `27e34f96-bfd0-40f7-86ed-b5fab5c87b59`
  - `6ed136b7-5864-4dd3-b232-b08b8a789842`
  - `db7d76a7-a330-448b-b12b-91295e48dc85`
  - `fd8d3a1f-ef8c-433c-95d0-0cc2fe70d298`
  - `7346b0bd-ff93-4b4a-a859-42154574d4b3`
  - `a800a149-28a3-489d-8cf2-4f00bf78f663`
  - `e832c014-8d0e-4f75-a219-03bf9cddbb14`
  - `f0419c5e-5b07-4f59-bffa-33ddaf015f1f`
  - `fe254c5f-e32d-45ac-bd6f-87e1ef64fce5`
  - `6d1986db-6eac-42fc-9d3c-604ee72ac2c5`
  - `053cc4d4-274c-475b-bb04-f628f2b64565`
  - `0a1593cd-06b2-40dc-be73-8d58a05b5573`
  - `0e925cf8-80f3-473b-a3d6-6d3e445e4ca8`
  - `1f25c1d7-c8e7-4c25-a1f3-8c1cf61a4645`
  - `78ab5cc1-bd51-4a25-8e2e-26c4eb467264`
  - `ce57f40a-0663-4b13-ac72-addf8139ac68`
  - `170c7576-f4b0-4e53-8c26-f2469654f53d`
  - `af408e78-bea9-44b1-973f-cec6dd31a689`
  - `b2c9ca00-6a53-4a6f-b8d4-0ad49573bba5`
  - `537854f0-a267-4fe7-b9fb-233cbdd33654`
  - `a1238453-83a7-4275-bcad-05c9f5c9d5c8`
  - `d754d7cf-c8c7-4c00-a501-a49019687349`
  - `132d9ee7-d65c-42d2-9107-6adc889869a4`
  - `64090db4-8d0b-40e3-bdab-ba0e8acecd58`
  - `876e6333-609e-450f-9248-6019f640cdf7`
  - `9064fdd7-fe6a-4c44-b4b6-471a5cbd34b0`
  - `de7a50ff-d86f-4aa9-b525-4896ad110ab6`
  - `3df72d13-4ef6-461c-96a1-a5e7689b271e`
  - `5574b7e9-ec0c-4ab2-a191-73597f3341d6`
  - `b5a33efa-53a9-421c-bed5-a87e365e825b`
  - `e37f887e-bbdd-4023-aaa7-fb9529546013`
  - `6a6efb1d-a3b3-4e7f-9ce8-bc6120884917`
  - `8ea7824a-45e1-4215-b64a-8134b1c5aca6`
  - `b999be20-d4f7-4f29-ae7b-4a7c5a51448e`
  - `fc004757-06f3-417f-abe5-f36b2a55dd3b`
  - `6bdbc369-9b5d-4800-bb01-d85fafbba8b3`
  - `15b151fa-5e4b-4482-9211-bf503c4252ab`
  - `93ce095a-d079-4ee5-97c1-ba3f38641e6f`
  - `ed0350ee-239e-4bda-9ce6-ee9c8cb87395`
  - `0368c30d-a790-4f36-9027-09fe7b5f4dff`
  - `b8dea96c-92a8-4987-8034-39e8b95109ce`
  - `d0a2605e-4c17-4fce-a0fa-fdcb544df85c`
  - `f1f849a3-063d-4eda-83e3-1b00c77ee320`
  - `29c9473c-ab15-4abe-ac43-f8401a6764cd`
  - `5ac41f3f-d107-4273-a2d7-d5a646b68192`
  - `e92f8ab0-c63a-4369-84db-e199b59505f3`
  - `21bb2a79-6e73-4fcf-b5c3-2a27c66906ac`
  - `a4b110fa-3e87-438d-af6c-456c14c6fb7f`
  - `bdc77e7b-2110-4634-a502-3eca55f836e7`
  - `010edaf1-ce83-4158-8e66-9e66791e77d3`
  - `b339ff6c-a6e8-4abe-8fee-22e543c3cfae`
  - `2b8195df-021b-404d-87eb-25c49f61a47b`
  - `4fb1c744-de98-408e-8bbc-f5b5b5448b23`
  - `60dd322e-8ea0-431f-8a5d-1ff2925ac7f2`
  - `9f58cd35-add6-4a01-b4ce-7354e6edb25c`
  - `a617359f-16b7-47f7-ae31-3468d71faf60`
  - `bee96a10-e1c1-48a5-86b8-eb532afdcb4c`
  - `02fae842-710e-4fde-bea7-794706ae139f`
  - `a330d34f-d634-449e-b5f2-3b29399b36e9`
  - `ded65d5f-dad2-4c89-be23-06084cc24c9e`
  - `0d53e4f7-4ba1-4c04-ad4d-448f81bf5d8c`
  - `c7b17fbe-70e0-45c1-9c35-895fb67409ad`
  - `e93476ad-3de4-4a2f-9ea5-ca34c50ad738`
  - `fba64fe4-7ed2-42c3-a2f0-f0ce9b83ba75`
  - `83f712eb-e5f8-4cb7-90ef-10ea7ddcc7ce`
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
- [ ] **Remove the nine test entries.** Notes from September and October 2021 with no real content. First take their IDs out of the index, then delete the objects from S3. The storage API that this app uses has no delete, so the S3 part is done outside this repo. In this order, the index never lists a note that is gone.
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
