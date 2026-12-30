# Known bugs

Bugs found but not yet fixed. Most were found by the TypeScript conversion (`docs/typescript-plan.md`), where typing a file shows code that doesn't do what it seems to.

- **A conversion never fixes a bug.** Fixing one changes behaviour, so each fix is its own PR (a patch version), which removes its entry here.
- **Until then, the code is marked** with `// @ts-expect-error -- <reason>`, or typed as it behaves, and the reason points here.
- **Add a bug** under its area with where it is, what goes wrong, and when it was found (the plan step, such as T-C).

## Libraries (`src/libs/`)

- **`isValidDate(null)` throws** (`libs/date.ts`). `typeof null` is `"object"`, so it calls `null.getTime()`, though its default argument is `null`. Every caller passes a `Date`. Found in T-B.
- **`latestArticle` throws on `null` entries** (`libs/latestArticle.ts`). When both notes compared are falsy, it reads `prev.createdDate`. It is typed to take notes, not `null`. Found in T-B.
- **`journalForms[journalTypes.NONE]` is `undefined`** (`libs/types.ts`). `journalTypes.NONE` is `""`, but the matching form's key is `NONE`. The editors read it with `?.`. Indexing `journalForms` with a `JournalType` is a type error until it is narrowed to a `NoteJournalType`, so the editors' `journalForms?.[type]` is marked with `@ts-expect-error` (E2). Found in T-B.
- **Video game notes are saved as articles** (`libs/types.ts`). The VIDEO_GAME form's `journalType` input defaults to `ARTICLE`. Found in T-B.
- **The PERSONAL_INTERVIEW form is named "Online Video"** (`libs/types.ts`). Found in T-B.
- **`sortByCreatedDate` uses `""` for missing notes** (`libs/sorts.ts`). It works (`"".createdDate` is `undefined`) but doesn't fit the type. Found in T-B.

## Redux state (`src/state/`)

- **`isProcessingNote` is never `true`** (`state/editor/actions.ts`, `upsertNote`). Nothing dispatches `UPSERT_NOTE_START`. When an existing note is saved (no index update), the editors clear the form as soon as saving starts instead of when the upload finishes, and don't disable the form during the upload. Found in T-C.
- **`state.editor.isLoadingIndex` doesn't exist** (`sections/editor/editorSection.jsx`, `editorSectionV2.jsx` and `sections/tabs/navTabs.jsx`, in `mapStateToProps`). The editor state has no `isLoadingIndex`, so these reads are always `undefined`. The editor's `GET_INDEX_*` action types are neither dispatched nor reduced. The three reads are marked with `@ts-expect-error` (E1, E2). Found in T-C.
- **Aborting the notes fetch does nothing** (`state/notes/actions.ts`, `fetchArticles`). It never passes its `signal` to `fetch`, nor to `fetchEntireListPayload`, so `appContainer`'s `abortCtrlFetchAll.abort()` cancels nothing. Found in T-C.
- **`GET_NOTES_ALL_ERROR` loses its error** (`state/notes/actions.ts` and `reducer.ts`). The action carries the error as `err`, but the reducer reads `action.error`, so `errorNotes` would always be `"GENERAL ERROR"`. That outer `catch` runs only if a `dispatch` throws: each batch's fetch errors are caught and logged inside the loop. Found in T-C.
- **The `UPSERT_NOTE_*` action types start with a space** (`state/editor/types.ts`, for example `" UPSERT_NOTE_COMPLETED"`). Harmless, since they are still unique. Found in T-C.
- **Data from the storage API isn't checked** (`docs/typescript-plan.md`, item 5). Notes and note IDs are trusted to have the right shape. The three places where they enter typed state (`getNote`'s note in `state/editor/actions.ts`, and `fetchArticles`' index and `fetchEntireListPayload`'s list in `state/notes/actions.ts`) are marked with `@ts-expect-error`. Found in T-C.

## Components (`src/components/`)

- **`ListBulletpoints` keys entries by an `id` they never have** (`components/displays/listBulletpoints.tsx`, and `bookSection`'s resource list in `sections/books/bookSection.tsx`). The list fields save entries as `{ createDate, [elementName] }`, so `point.id || index` (`res.id || idx` in `bookSection`) is always the index. The editor forms (`journalForm`, `journalFormV2`) key their inputs the same way, by `input.id || index`, and form inputs have no `id` either. Harmless. Found in D1 (`bookSection` in E1, the forms in E2).

## Pages (`src/auth/`, `src/sections/`)

- **The landing page's overview and "no articles" texts are never shown** (`sections/landing/landingSection.tsx`). It reads `landingText.overview` and `landingText.noArticles`, but `libs/text.ts` names them `textOverview` and `textNoArticles`, so both are `undefined`. Found in E1.
- **The landing page shows an empty card when there are no notes** (`sections/landing/landingSection.tsx`). The "no articles" text shows only when `!notes`, which is false for the store's `[]`, so with no notes it renders an `ArticleCard` for `{}` (the `latestArticle(notes) || {}` fallback). Found in E1.
- **Book titles never show a publish date** (`sections/books/bookSection.tsx`). The effect that groups notes by `bookId` doesn't copy `publishDate` into `meta`, so `BookTitleSection` always gets `publishDate={undefined}`. Found in E1.
- **`bookSection`'s misc button never shows** (`sections/books/bookSection.tsx`). `isButtonMisc` needs `data.bookId !== meta[bookId].bookId`, but every entry under a book has that `bookId`, and `updatedNotesKeys` is never filled. Found in E1, by reading, not by tsc.
- **Form values aren't checked** (`libs/generateFormValues.ts`, `sections/editor/`). The editors' values are a `Record<string, unknown>` built from the form schema, and are trusted to make a `Note`. The places where they are used as one are marked with `@ts-expect-error`: in each editor, the clone's values, the saved note (`upsertNote`), its `id` (`upsertIndex`, `downloadJson`) and the card previews; and the values `inputContainer` passes to its fields (D2). Found in E2.
- **The sign-in dialog's first render has no alert severity** (`auth/requestTokenDialog.tsx`). `dialogSeverity` starts as `""`, which isn't an MUI `Alert` severity, until the first effect sets it. The dialog is closed on the first render in the app, so it isn't seen. Harmless. Found in E1.

## Type checking

- **`Array.isArray` turns `readonly` arrays into `any[]`** (TypeScript issue #17002). TypeScript declares `Array.isArray(arg: any): arg is any[]`, so narrowing a `readonly T[] | null` gives `any[]`, and a callback over it gets `any` with no error. This is a type gap, not a runtime bug: the code runs as written, but tsc doesn't check it. E2 typed the editor forms by annotating the `map` callback's parameter (`journalForm`, `journalFormV2`: `(input: FormInput, index) => ...`). `ListBulletpoints` (`components/displays/listBulletpoints.tsx`) still has the gap: its `points.map` callback gets `any`. `tagsDisplay`, `generateFormValues` and `generateTagList` narrow `readonly` arrays too, but read only `.length` from them. The likely fix, for its own PR: a type-only global overload in a `.d.ts` (`interface ArrayConstructor { isArray(arg: unknown): arg is readonly unknown[]; }`), then removing the per-site annotations. Found in E2.
