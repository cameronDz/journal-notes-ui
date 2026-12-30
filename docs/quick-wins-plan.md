# Quick wins plan

Planned 2026-12-30, at 4.3.1. Small, low-risk items from `BACKLOG.md`, each a few lines, to do before the larger work (removing editor V1, the lint cleanup, the `@ts-expect-error` sweep).

## Rules

- **One PR at a time.** Start the next only after the previous one is merged into `master`. The order below puts what users see first; PRs 3 to 8 don't depend on each other and can be done in any order.
- **A PR groups only closely related fixes**: the same code, or one fix that needs the other. Each PR is a patch version with a `CHANGELOG.md` entry.
- **Each PR removes its items from `BACKLOG.md`**, along with the `@ts-expect-error` lines that pointed to them. tsc then confirms the fix: a suppression with nothing left to suppress is an error.
- **Each PR passes** `pnpm typecheck`, `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`, and eslint and prettier on the files it changes. A fix in `libs/` or `state/` adds a test that fails before it.
- A PR that changes what a page shows attaches a before and after screenshot.
- Update the status table in each PR. When every PR is merged, delete this file.

## Status

| PR  | Items                                                           | Files                                                 | Status |
| --- | --------------------------------------------------------------- | ----------------------------------------------------- | ------ |
| 1   | Video game notes saved as `VIDEO_GAME`; PERSONAL_INTERVIEW name | `libs/types.ts`                                       | To do  |
| 2   | Footer year from the current date; stop bundling `package.json` | `components/footer/appFooter.tsx`                     | To do  |
| 3   | Landing page texts; no empty card without notes                 | `sections/landing/landingSection.tsx`                 | To do  |
| 4   | Book titles show their publish date                             | `sections/books/bookSection.tsx`                      | To do  |
| 5   | `GET_NOTES_ALL_ERROR` keeps its error                           | `state/notes/reducer.ts`                              | To do  |
| 6   | `isValidDate` and `latestArticle` accept `null`                 | `libs/date.ts`, `libs/latestArticle.ts`               | To do  |
| 7   | `UPSERT_NOTE_*` action types without a leading space            | `state/editor/types.ts`                               | To do  |
| 8   | Config tidy: lint the whole repo, coverage globs                | `package.json`, `eslint.config.mjs`, `jest.config.js` | To do  |

## PR 1: journal forms

- **Video game notes saved as `VIDEO_GAME`.** The VIDEO_GAME form's hidden `journalType` input defaults to `journalTypes.ARTICLE`; make it `journalTypes.VIDEO_GAME`. Bump VIDEO_GAME's `_version` (1.0.1 to 1.0.2), since what the form saves changes.
- **PERSONAL_INTERVIEW form named "Personal Interview".** Its `name` is `"Online Video"`, copied from the ONLINE_VIDEO form. The name is only a label, so no `_version` bump.
- First because the video game bug is the only one here that writes wrong data. Notes already saved as `ARTICLE` stay that way: record in `BACKLOG.md` whether to find and fix them in storage, rather than doing it here.

## PR 2: footer

- **Year from the current date.** `appFooter` shows `© 2023`. Use `new Date().getFullYear()`, so it never needs a yearly update. This replaces the backlog's "update the year to 2027".
- **Stop bundling `package.json`.** `appFooter` imports it whole, so every field ships in `bundle.js`, the author's email included. Import only what it reads (`version` and `author.name`): either named imports that webpack can tree-shake, or two constants that `webpack/common.mjs` defines with `DefinePlugin` (then declare them in `src/types/`). Confirm the email and the other fields are gone with webpack's module stats, or a count of matches in `dist/bundle.js`, and record the size change in the changelog.
- Add a small test for `AppFooter` (the year and the version).

## PR 3: landing page

- **Overview and "no articles" texts.** `landingSection` reads `landingText.overview` and `landingText.noArticles`; `libs/text.ts` names them `textOverview` and `textNoArticles`. Read the right keys. The overview text appears for the first time: check it reads well, and reword `libs/text.ts` in the same PR if it doesn't.
- **No empty card without notes.** The "no articles" text shows only when `!notes`, which is false for the store's `[]`. Test for an empty list (`!notes?.length`), and render the card only when `latestArticle` finds a note, instead of falling back to `{}`.
- Together because the second fix shows the text the first one restores. The smoke test stubs the APIs, so it can check the empty state.

## PR 4: book publish date

- The effect in `bookSection` that groups notes by `bookId` copies the book's fields into `meta`, but not `publishDate`. Copy it.
- Books saved before the field existed have no `publishDate`; `BookTitleSection` must still render without one.

## PR 5: `GET_NOTES_ALL_ERROR` keeps its error

- The action carries `err`; the reducer reads `action.error`. Read `action.err`, and add a reducer test.

## PR 6: `libs/` helpers accept `null`

- **`isValidDate(null)` returns `false`.** `typeof null` is `"object"`, so it calls `null.getTime()`. Check `date instanceof Date` instead.
- **`latestArticle` skips `null` entries.** When both entries compared are falsy, it reads `prev.createdDate`. Return the other entry when either is missing.
- Add the `null` cases to both helpers' tests.

## PR 7: `UPSERT_NOTE_*` action types without a leading space

- `" UPSERT_NOTE_COMPLETED"` and the other three start with a space. Harmless today, but it would break anything that matches action types by name, such as Redux DevTools filters.

## PR 8: config tidy

- `lint` and `lint:fix` run `eslint .` instead of `./src/**/* ./webpack`, so `scripts/`, `smoke/` and the root config files are linted too. Add `coverage/`, `playwright-report/` and `test-results/` to `ignores` in `eslint.config.mjs`. The warning count must stay at 49.
- `jest.config.js`'s `collectCoverageFrom` drops `js` and `jsx`.
- Update the lint line in `CLAUDE.md`.

## Not in this plan

Too large or too risky for a quick win; they stay in `BACKLOG.md`: `isProcessingNote` and the editors' save flow, aborting the notes fetch, a list field's Add button enabling while typing (it changes how `SimpleTextField` reports its value), removing editor V1, the lint cleanup and lint in CI, the `@ts-expect-error` sweep, the `Array.isArray` overload, sort options on mobile, and checking API data.
