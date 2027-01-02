# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A single-page React app for writing and browsing notes on articles, books, podcasts, and other media ("journals"). It is deployed to GitHub Pages at https://cameronDz.github.io/journal-notes-ui/.

There is no backend in this repo. The app talks to two external Heroku services, configured in `src/libs/apiConfig.ts`:

- **Auth API** (`jwt-auth-access-api`): `POST /token` returns a JWT. The token is refreshed every 5 minutes while signed in (`state/auth/actions.ts`).
- **Storage API** (`journal-notes-storage-api/json`): an index of note IDs (`GET /object/index`, `PUT /update/index`), batch fetching of notes (`POST /objects`, sent in chunks of 100 IDs), single notes (`GET /object/:id`), and writes (`POST /upload/:id`, `PUT /update/:id`). Writes need `Authorization: Bearer <token>`.

On startup the app loads only the newest 25 notes (`partialLoadCount`). The "load-all" nav icon fetches the rest. `app.tsx` pings both APIs' liveness endpoints every 4 minutes to keep the Heroku dynos awake.

## Toolchain

- **pnpm only.** `preinstall` runs `scripts/only-allow-pnpm.js`, which fails any install not run by pnpm. `packageManager` pins pnpm 12.31.0, and CI's `pnpm/action-setup` uses the same version: change both together.
- **pnpm settings live in `pnpm-workspace.yaml`**, not in `package.json#pnpm` or `.npmrc` (pnpm 11+ reads only registry and auth settings from `.npmrc`). It holds `engineStrict`, `autoInstallPeers`, `strictPeerDependencies`, `overrides` (patched versions of packages with advisories; `BACKLOG.md`, To watch) and `allowBuilds` (pnpm 12 fails the install on a dependency build script that is neither allowed nor denied). pnpm 12 refuses versions published less than a day ago; to take one sooner, add its exact `name@version` to a `minimumReleaseAgeExclude` list there, only when a fix can't wait, and remove it once it is a day old.
- **Node 24** locally and in CI. `engines` requires Node ≥24, and `engineStrict: true` makes older Node versions fail `pnpm install`.
- **TypeScript 6.0** (`typescript ~6.0.3`), not 7: typescript-eslint doesn't support TypeScript 7 on its own yet (`BACKLOG.md`, To watch). `pnpm add typescript` without a range installs 7.
- On this Windows machine, Node is managed by pnpm (`pnpm runtime set node 24 -g`), so `npm` and `npx` are not installed. Use `pnpm` and `pnpm exec` instead.

## Commands

```bash
pnpm install
pnpm start             # `webpack serve --open`: dev server with HMR on :8080 (also on the LAN), opens the browser
pnpm typecheck         # tsc --noEmit: type-checks the .ts and .tsx files (JavaScript is not checked)
pnpm test              # jest (jsdom). The full suite takes about 20 s
pnpm test -- src/libs  # run a subset by path
pnpm run build:prod    # production bundle in dist/ (publicPath "/journal-notes-ui/")
pnpm run test:smoke    # Playwright smoke test of dist/ in installed Chrome (build first)
pnpm exec eslint <files>
pnpm exec prettier --check <files>
```

CI (`.github/workflows/deploy.yml`) runs `pnpm install`, `pnpm typecheck`, `pnpm lint`, `prettier --check .`, `pnpm test`, `pnpm run build:prod`, and `pnpm run test:smoke` on every PR and on every push to `master`. Only pushes to `master` deploy to GitHub Pages.

Webpack resolves `.js`, `.jsx`, `.ts` and `.tsx`, and Babel compiles all four (`@babel/preset-typescript` strips types). `.babelrc` applies `@babel/preset-react` to every file except `.ts`: Babel 8's JSX syntax plugin turns on JSX parsing wherever it applies, which breaks generic arrow functions (`<T>(x: T) => x`) in `.ts` files. Webpack configs are native ES modules that Node loads as is, with no Babel: `webpack/common.mjs` (shared entry, Babel loader, SCSS rule, output), `webpack/dev.mjs` (`build:dev` and `start`) and `webpack/prod.mjs` (`build:prod`). Use `import`/`export default` and `import.meta.dirname`, not `require` or `__dirname`. `htmlPlugin` in `common.mjs` copies `src/index.html` and fills in its `%PUBLIC_PATH%` and `%STYLESHEET%`; the page names `bundle.js` itself, so change it there if the output's `filename` changes. The dev server serves only the in-memory build (`static: false`); `hot: true` adds HMR, so no `HotModuleReplacementPlugin` is needed. Import CommonJS packages by their default export (`import webpack from "webpack"`, then `webpack.SomePlugin`), or by a named export only where Node detects one (`import { merge } from "webpack-merge"`).

### Scripts for the stored notes

`utils/` has Node scripts that work on the S3 bucket through the AWS CLI (`utils/aws.mjs` runs it). Run them with `node utils/<name>.mjs`, with a profile signed in with `aws login`. The bucket's name is an argument: don't put it in the repo.

- `check-bucket.mjs` only reads. `delete-notes.mjs` previews by default, and changes the bucket only with `--apply`. `set-note-types.mjs` has no preview: it saves each note that is confirmed with `y`. Never run `--apply` or answer `y` unless the user asks for that run.
- They save the notes in `~/journal-notes-backup/` first. Keep such copies out of the repo.
- A write uses `--if-match`, so a note that changed since it was read is left alone.

## Lint and formatting

Lint config: `eslint.config.mjs` (ESLint 10; espree parses `.js` and `.mjs`, typescript-eslint's parser `.ts` and `.tsx`). Plugins: `@eslint-react/eslint-plugin`, `eslint-plugin-react-hooks` 7, `eslint-plugin-import-x` (its resolver reads `exports`, so ESM-only packages such as `react-router` resolve) and `eslint-plugin-prettier`. `pnpm lint` (`eslint . --max-warnings 0`) covers the whole repo, `scripts/`, `smoke/`, `utils/` and the root config files included. It has no warnings, and CI fails on a new one. `indent` (`SwitchCase: 0`) disagrees with Prettier on `switch` bodies, so it is off for `.ts` and `.tsx`, where `prettier/prettier` checks indentation. `no-undef` is off for `.ts` and `.tsx` too: tsc reports undefined names, and the rule doesn't know DOM types such as `RequestInit`. Fix the code rather than turn a rule off; where a rule doesn't fit, use `eslint-disable-next-line <rule> -- <reason>`. `console.error` is allowed, for caught errors that aren't shown.

- Run eslint and prettier **only on the files you change**, and leave those files clean.
- **Keep code comments rare.** Add one only for significant context that the code can't show, such as a workaround (`// Workaround until https://github.com/package/issues/1234 is fixed`), and never more than 2 lines. Don't describe what the code does or why a PR changed it: that belongs in the commit message, the PR and `CHANGELOG.md`. Required reasons (`eslint-disable`, `@ts-expect-error`) follow the same limit.
- Style: Prettier 3 defaults: 2-space indent, double quotes, semicolons, and trailing commas wherever a list spans lines, function arguments and parameters included (`trailingComma: "all"`). Prettier 3 also skips files listed in `.gitignore`.
- Globals come from the `globals` package in `eslint.config.mjs`: browser globals in `src/`, Jest globals in tests, and Node globals in `webpack/`, `scripts/`, `smoke/`, `utils/` and the root config files. Don't add per-file `/* global ... */` comments.
- Components have a `Props` type (see TypeScript below), not `propTypes`. `prop-types` is no longer a dependency (MUI still installs it for itself). Don't add `propTypes` back.
- JSX belongs in `.tsx` files. espree parses `.js` and `.mjs` without JSX, so JSX there is a parse error, as it is in a `.ts` file.
- JSX uses the automatic runtime (`.babelrc`), so it needs no `import React`. Import only the hooks and components you use (`import { useState } from "react"`).
- Babel compiles for the `browserslist` in `package.json` (MUI v9's browsers), so `const` and `let` stay as they are and reading one before its declaration throws. Declare a `useCallback` before any effect that lists it in its dependencies.

## Architecture

Stack: TypeScript 6 (see TypeScript below), React 19 (`createRoot`), react-router 8 (`createHashRouter` with one catch-all route), MUI **v9** (`@mui/material`, `@mui/icons-material`, Emotion), SCSS modules, Webpack 5 (webpack-cli 8, webpack-dev-server 6) + Babel 8, Sass 2, ESLint 10, Jest 30 (jsdom 26) + Testing Library (`@testing-library/react` 16). All dependencies are listed in `devDependencies`.

```
src/
  index.tsx, app.tsx      entry; AuthProvider, NotesProvider, EditorProvider, hash router, MUI StyledEngineProvider and ThemeProvider
  sections/               page-level views
    appContainer.tsx      layout: left nav, top bar (page title, sign-in status), content, footer, sign-in dialog; initial note fetch
    tabs/navTabs.tsx      route table (<Routes>); pages.ts lists the pages and their titles
    editor/               create/edit form (see Editor below)
    notes/, books/, landing/
  components/             reusable UI (displays/, filters/, inputs/, header/, navbar/, footer/)
  state/                  React context: auth/, editor/, notes/ (<slice>Context.tsx and use<Slice>Actions.ts)
  libs/                   pure helpers (dates, sorts, defaults, form generation, API config, MUI theme)
  styles/                 shared SCSS (`_variables.scss`: colors, nav bar size)
  auth/                   sign-in dialog
```

Conventions:

- **Styles** live in a `<component>.module.scss` CSS module next to the component, imported as `import styles from "./<component>.module.scss"` and used as `className={styles.x}`. Use `classNames()` only to combine classes or add one conditionally, never around a single class. Class names are camelCase. Shared values come from `@use ".../styles/variables" as *;`. MUI injects its styles first (`StyledEngineProvider injectFirst`), so module rules win at equal specificity. Style with SCSS modules, not `styled()` or `sx`. In Jest, `.scss` imports map to `identity-obj-proxy`, so `styles.x` is `"x"`.
- **Avoid `!important` and `:global`** in new styles. Put a module class on the MUI component with `className`, or use its props, instead of reaching into MUI's internal class names.
- **MUI theme** (`libs/theme.ts`): overrides that keep the Material-UI v4 look under MUI v5 and later (v4 palette, grey default Buttons, v4 input and dialog spacing). Set `variant="standard"` on `TextField`, `Select` and `FormControl`; MUI defaults to `outlined`. Pass input and label props through `slotProps` (`slotProps={{ inputLabel: ... }}`): the `InputLabelProps`-style props are deprecated, and v9 removes some of them along with classes such as `inputMultiline`.
- **React 18 batches state updates**, including those in timeouts and promises, and renders them later. Don't rely on a `setTimeout` running after a render.
- **Don't copy props or context data into state from an effect.** Compute it while rendering (`useMemo` if it is slow). To reset state when a prop changes, use a `key`, or compare with the previous value while rendering (`prevNotes` in `displayAllSection`).
- **Shared state is in React context**, one per slice (`auth`, `notes`, `editor`), because every component that reads a context re-renders when its value changes. `<slice>Context.tsx` holds only the state: one `useState` per field (not `useReducer`), a `<Slice>Provider`, and `use<Slice>()`, which throws outside its provider. `use<Slice>Actions.ts` holds the logic, requests included. The providers wrap the app in `app.tsx`, above the router: `auth` outside `notes` outside `editor`, whose actions use the other two.
- **Action hooks** (`useAuthActions`, `useNotesActions`, `useEditorActions`):
  - Wrap each action in `useCallback`: some are effect dependencies. `fetchArticles` must keep its identity, so it can't depend on state such as the token.
  - Each component that calls the hook gets its own `useState` and `useRef`, so keep shared values in the provider, or at module level (`stopRefresh`, which ends the token's refresh, and `savedNotes`).
  - Aborted requests aren't errors: they leave the state to the request that replaced them.
  - Put a saved note in the pages with `storeNote`, not `setNotes`: a load that is still running would replace it.
  - After an `await`, update from the previous value (`setNotes((prev) => ...)`): a value read before it may be out of date. The token is the one from when the action started.
- **HTTP** uses `window.fetch` directly (axios was removed). Callers pass an `AbortController` signal in `config`, kept in a module-level `let abortCtrl...` variable or, in the editor, a ref.
- **Defensive helpers:** use `defaultEmptyString`, `defaultUniqueArray`, `defaultEmptyObject` (`libs/defaults.ts`) and `handleFunction(fn, ...args)` (`libs/eventUtil.ts`) instead of inline null checks.
- **Barrel files:** many folders have an `index.ts` that re-exports their components. Don't add one for a single component: import it from its file (`components/header/appHeader`).

### TypeScript

Every file in `src/` is `.ts` or `.tsx`.

- **Babel compiles, `tsc` checks.** `tsconfig.json` has `noEmit`; `pnpm typecheck` runs `tsc --noEmit`, in CI too. `allowJs` is off, so a `.js` file in `src/` would still be bundled by webpack but never type-checked: write `.ts` and `.tsx` only.
- **Strict** (TypeScript 6.0's default), from a file's first commit as TypeScript.
- **Erasable syntax only** (`erasableSyntaxOnly`): no `enum`, `namespace` or constructor parameter properties, because Babel compiles each file alone and only strips types. Use a `const` object and a union type instead of an `enum`.
- **`import type`** for imports used only as types (`verbatimModuleSyntax` requires it), for example `import type { ReactNode } from "react"`.
- **No `any`** without a comment that says why; prefer `unknown` and narrowing. No `@ts-ignore`; `@ts-expect-error` only with a reason.
- **Domain types** live in `libs/types.ts`: `JournalType` and the other unions next to their `const` objects, the form schema (`FormInput`, `JournalForm`) and `Note`, a union of one type per journal type with every field optional but `id` and `journalType`. `defaults` and `handleFunction` are generic, so they keep their argument's type.
- **JavaScript defaults that don't fit a type** (`new Date(null)`, a `""` default for an object) are marked with `@ts-expect-error` and a reason, not changed: changing them changes behaviour. None are left outside the tests.
- **SCSS modules** are typed by `src/types/assets.d.ts`: `import styles from "./x.module.scss"` gives a `Readonly<Record<string, string>>`, so class names aren't checked.
- `lib` is `es2023` and `dom`: Babel doesn't polyfill, and the `browserslist` (Chrome 117, Safari 17) lacks newer APIs such as `Promise.withResolvers`, `Object.groupBy` and the ES2025 `Set` methods.
- **`Array.isArray` narrows to `readonly unknown[]`**, not `any[]` (`src/types/arrays.d.ts`), so `readonly` arrays keep their item type. Items of an `unknown` value stay `unknown` until checked.
- `types` lists `jest` and `@testing-library/jest-dom`, since TypeScript 6.0 loads no `@types` package by default. Add a package there only if converted code needs its global types.
- **API responses are `unknown` until checked.** `response.json()` returns `any`, so annotate the result as an envelope with `unknown` leaves (`const data: { payload?: unknown } | null = await response.json()`) and let the existing runtime checks narrow it. Check notes with `isNote` and IDs with `isString` (`libs/parseNote.ts`); don't cast them. `isNote` checks only `id` and `journalType`, which may be missing: 97 stored notes have none (`UntypedNote`).
- **Component props**: each `.tsx` component has a `type Props`, exported with `export type { Props }`, and destructures it (`({ a = 1 }: Props) =>`). An optional callback is `((x: T) => void) | null` where the component defaults it to `null`. Type events from React (`ChangeEvent<HTMLInputElement>`, `MouseEvent<HTMLButtonElement>`) and MUI (`SelectChangeEvent<T>`, `ButtonProps["variant"]`, `SvgIconProps["fontSize"]`) with `import type`. Props that hold notes are `Note`, or `BookNote` where only BOOK notes are passed. A list field's items are `ListItem` (`inputs/listFieldV2.tsx`): strings in a simple list, entries such as `{ createDate, comment }` with an `elementName`. Where a prop type is narrower than what the component accepts (`ArticleCard`'s `minHeight`, which `NoteCard` takes as `string | null`), widen the type to how it behaves rather than change the caller.

### Note types and form schema

`src/libs/types.ts` defines every journal type (ARTICLE, BOOK, PODCAST, …). `journalForms` describes each type's form as a list of inputs (`inputType`, `generationType`, `generateOn`, `name`, `title`). `libs/generateFormValues.ts` builds form values (`FormValues`, a `Record<string, unknown>`; check it with `isNote` before using it as a note) from that schema. Each type has a hidden `_version` field (for example BOOK `1.2.0`) that is saved with every note. **Bump a type's `_version` when you change its fields.** Notes already stored keep their old shape, so display code must tolerate missing fields.

### Routing

Routes are hash-based (`/#/view`, `/#/edit-v2?id=<id>`). `app.tsx` creates a data router (`createHashRouter`) only because `useBlocker` needs one: its single `*` route renders the app, and the pages stay in `<Routes>`. Don't add loaders or actions without extending the `Request` stand-in in `jest.setup.js`. To add a page, add an entry to `pages` in `sections/tabs/pages.ts` (the top bar shows its `title`) and a `<Route path element>` inside the `<Routes>` in `sections/tabs/navTabs.tsx`; an address without a route opens `/home` (v7 routes match exactly, so there is no `exact`). Import from `react-router`, not `react-router-dom`. Navigate with `useNavigate()` (for example `navigate({ pathname, search })`) and read the current path with `useLocation()`. Add an icon in `components/navbar/leftNavBar.tsx` if it should appear in the nav: its `name` is the page's, and `label` is the tooltip if it differs. `appContainer.handleIconClick` routes to `/<icon name>`, except for the `sign-in` and `load-all` icons. Edit and clone IDs are read from `location.hash` with `libs/parseHash.ts`.

### Editor

- The editor is `editorSectionV2.tsx`, `journalFormV2.tsx`, `inputContainerV2.tsx` and `listFieldV2.tsx` (routes `/create-v2` and `/edit-v2`, each with an optional `?id=` to clone or edit). The original V1 editor was removed in 4.4.0.
- `editorSectionV2` owns the form's values, and `journalFormV2` only shows them and reports changes. `useLoadNote` loads the note to edit or clone; its state is the page's own, not shared. `/edit-v2` without an `?id=` keeps the form disabled.
- `navTabs` gives the editor a `key` made of the path and search, so each address gets a new form. Don't reset the editor's state by hand on navigation.
- Leaving with unsaved changes (`isDirty`) shows `unsavedChangesDialog` through `useBlocker`, or the browser's own message on a reload (`beforeunload`). A new kind of input must report each change, unfinished drafts included (`onDraftChange` in `listFieldV2`). `clearForm` sets `isFormClearedRef` so that saving and resetting don't ask.
- `legacyPaths` in `sections/tabs/navTabs.tsx` redirects V1's `/create`, `/edit` and `/clone` links and keeps their `?id=`, so saved links keep working.
- Saving a note downloads a JSON copy of it (`libs/download.ts`), then runs `saveNote` (`libs/saveNote.ts`, no React): it uploads the note and, if the note is new, adds its ID to the index. `PUT /update/index` replaces the whole index, so build it only from a list fetched just before, never from `useNotes()`'s `index`. The editor keeps the text and shows an error if either step fails. If the index update fails after the user left the editor, the note goes to the editor context's `unlistedNotes`, and `unlistedNotesAlert` (in `appContainer`) offers a retry. `isSaving` keeps two index updates from running at once.

## Testing

- Tests sit next to their source as `*.test.ts` or `*.test.tsx`. Jest's `rootDir` is `src`.
- `jest.config.js` sets `transform` to `require.resolve("babel-jest")`, so tests compile with the project's Babel 8. Leave it: Jest's default, and the bare name `"babel-jest"`, load the copy under `jest-config`, which runs Babel 7.
- `react-router`, `@remix-run/route-pattern` and `cookie-es` ship only ES modules, so `jest.config.js` has Babel convert them (`scripts/babel-plugin-import-meta.js` replaces `import.meta`). If a test fails with "Must use import to load ES Module", add that package to both lists there. `jest.setup.js` adds the `TextEncoder` and the minimal `Request` it needs.
- To test what the user sees and which requests are sent, use `src/testUtils/editorApp.tsx`: it renders the whole app against a fake of both APIs. Each such test takes a second or more, so spread them over files, which Jest runs in parallel.
- Import MUI icons by path (`@mui/icons-material/Cached`): their index makes Jest load thousands of modules.
- `testEnvironment: "jsdom"` comes from the `jest-environment-jsdom` dev dependency, which Jest no longer bundles. Keep it on the same version as `jest`. `@testing-library/jest-dom` (in `setupFilesAfterEnv`) adds the DOM matchers.
- Use `toHaveBeenCalledTimes` and `toHaveBeenCalledWith`: Jest 30 removed the `toBeCalled*` aliases.
- On Windows, Jest 30 needs the Microsoft Visual C++ 2015+ Redistributable (`winget install --id Microsoft.VCRedist.2015+.x64 -e`) for its native resolver. Without it every run fails with a misleading "Module … in the setupFilesAfterEnv option was not found".
- Mock HTTP with `window.fetch = jest.fn()` and `jest.mocked(window.fetch).mockResolvedValueOnce({ ok, status, json } as Response)`: the fake has only the fields the code reads. MSW was removed.
- Wrap components that use `useAuth()`, `useNotes()` or `useEditor()` in `<AuthProvider>`, `<NotesProvider>` and `<EditorProvider>`, in that order (`useEditorActions()` needs all three). Test an action hook with `renderHook` and its provider as the `wrapper` (`useAuthActions.test.tsx`).
- Coverage is light (mainly `libs/` and a few components). Add tests for new helpers and logic.
- **Smoke test** (`smoke/app.smoke.spec.js`, `playwright.config.js`): Jest never runs the minified bundle, so Playwright loads `dist/` (served at `/journal-notes-ui/` by `scripts/serve-dist.js`) in the installed Chrome (`channel: "chrome"`, no browser download), stubs all non-localhost requests, and fails on any uncaught or console error. MUI icons have a `data-testid` only in development builds, so locate them by their button's role and title instead. Add a page's route to the `pages` list in `smoke/stubs.js` when you add a page.
- **Screenshots** (`smoke/screenshots.spec.js`) are compared only on Linux, so in CI and not on this machine. After an intended change to the UI, delete `smoke/__screenshots__/` and push to a draft PR: CI creates new images, uploads them as the `screenshots` artifact and passes. Look at them, then commit them before marking the PR ready.

## Workflow

- Branch from `master` and open a PR into `master`. Merging to `master` deploys to production. A GitHub ruleset ("Protect master") requires a PR with a passing `build` check, and blocks force pushes and deletion.
- **Every PR bumps the version in `package.json`** (semver: patch for fixes, docs, and config; minor for features; major for breaking changes) **and adds a dated entry to `CHANGELOG.md`** in the existing Keep a Changelog style (`## [x.y.z YYYY-MM-DD]` with `### Added`, `### Changed`, `### Fixed`, or `### Removed`).
- Before opening a PR, run `pnpm typecheck`, `pnpm test`, `pnpm run build:prod`, `pnpm run test:smoke`, and eslint and prettier on the changed files.

## Backlog and plans

- **`BACKLOG.md`** holds every known bug and planned change: bugs by area, features, tooling, dependencies to watch, and migrations considered but not planned. Add a bug there when you find one you aren't fixing, and remove an item in the PR that finishes it. A bug fix is a patch version. Closely related fixes (the same code, or one depends on the other) may share a PR; unrelated ones get their own. A refactor or conversion never fixes a bug on the side: a PR that only restructures code must not change behaviour. `@ts-expect-error` reasons for known bugs end with `(BACKLOG.md)`.
- A multi-PR plan lives in `docs/` while it runs: one PR at a time, each step its own commit validated on its own, with a status table updated in each PR. Delete the plan when it is complete, and move anything still open to the backlog. The finished plans (React 18 and MUI v5, every dependency to its latest major, the TypeScript conversion, the quick wins, and the move from Redux to React context) are in git history and `CHANGELOG.md`.
- The production bundle is about 629 KiB (`bundle.js` 639,770 bytes at 4.7.0), which triggers webpack's size warnings. Record the size in the changelog when a PR changes it.
