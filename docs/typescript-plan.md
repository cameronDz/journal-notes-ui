# TypeScript conversion plan

Planned 2026-12-29, proposed for review in PR F of `docs/upgrade-plan-v2.md`. It starts after that plan is complete: React 19, MUI v9, Redux 5, react-router 8, Jest 30, Babel 8 and ESLint 10 are all on `master` (4.1.1). It converts `src/` from JavaScript to TypeScript and replaces `propTypes` with types.

The plan has 6 PRs (T-A to T-F). Each PR is made of numbered steps, and each step is one commit.

## Rules

The same rules as `docs/upgrade-plan-v2.md`:

- **One PR at a time, in the order below.** Start the next PR only after the previous one is merged into `master`.
- **Each step is its own commit and is validated on its own.** Before the next step starts, the commit passes `pnpm typecheck` (new in T-A), `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`, and eslint and prettier pass on the files it changes.
- **Conversions change types, not behaviour.** A converted file compiles to the same JavaScript, apart from removed `propTypes`. Each step compares `bundle.js` and `bundle.css` with `master` by webpack's per-module stats (as in PR F), and explains every module whose size changes. A step that changes a runtime value is a bug fix, and goes in its own PR.
- Every PR bumps `package.json` once, to the version in the status table, and adds one `CHANGELOG.md` entry. Every PR updates the status table and `CLAUDE.md`.
- V1 editor files (`editorSection.jsx`, `journalForm.jsx`, `inputContainer.jsx`, `listField.jsx`) are frozen: they get the mechanical edits a conversion needs (renaming, types, removing `propTypes`), with no behaviour changes.
- No `any` without a comment that says why. Prefer `unknown` and narrowing. No `@ts-ignore`; `@ts-expect-error` only with a reason.

## Status

| PR  | Steps (one commit each)                                                       | Version | Status    |
| --- | ----------------------------------------------------------------------------- | ------- | --------- |
| T-A | A1 TypeScript tooling, no files converted                                     | 4.2.0   | Done      |
| T-B | B1 note types and schema (`libs/types`), B2 the rest of `libs/`               | 4.2.1   | Done      |
| T-C | C1 Redux state (`state/`)                                                     | 4.2.2   | Done      |
| T-D | D1 display components, D2 inputs and filters, D3 nav bar, footer and barrels  | 4.2.3   | Done      |
| T-E | E1 `auth/` and `sections/` except the editors, E2 the editors, E3 entry       | 4.2.4   | Done      |
| T-F | F1 `allowJs` off, `prop-types` removed, lint cleanup, F2 `main` removed, docs | 4.3.0   | In review |

T-A adds a language, so it is a minor version. The conversions change no behaviour, so they are patches. T-F removes `prop-types` and JavaScript support from `src/`, so it is a minor.

## Where things stand

Checked against the npm registry on 2026-12-29.

- `src/` has 93 `.js` and `.jsx` files (about 6,600 lines): 17 helpers and 7 tests in `libs/`, 11 files in `state/`, 33 components and 4 tests in `components/`, 16 files in `sections/`, 2 files and 1 test in `auth/`, plus `index.js` and `app.jsx`. 39 files declare `propTypes`, and 8 use `connect`. 22 SCSS modules.
- `typescript` 6.0.3 is already installed (PR F added it as `@eslint-react`'s peer).

| Package                    | Latest  | Note                                                                                                                                   |
| -------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript`               | 7.1.2   | Use 6.0.3 (see "Decisions" and "Things to watch", item 1). 7.0.2 was the first 7.x on npm (2026-07-08)                                 |
| `typescript-eslint`        | 8.79.0  | ESLint `^8.57 \|\| ^9 \|\| ^10`                                                                                                        |
| `@babel/preset-typescript` | 8.1.8   | `@babel/core ^8`, the project's Babel                                                                                                  |
| `@types/react`             | 19.3.4  | react-router 8 needs `>=19.2.0`, react-redux 9 `^18.2.25 \|\| ^19`                                                                     |
| `@types/react-dom`         | 19.3.0  | `@types/react ^19.3.0`                                                                                                                 |
| `@types/jest`              | 30.0.0  | Matches Jest 30                                                                                                                        |
| `@types/node`              | 26.6.12 | Only if a typed file needs Node types (none in `src/` does today)                                                                      |
| bundled types              | —       | `redux` 5, `react-redux` 9, `redux-thunk` 3, `@mui/material` 9, `react-router` 8, `classnames` and `@testing-library/*` ship their own |

## Decisions

Proposed; to confirm when this plan is reviewed:

- **Babel compiles, `tsc` checks.** `@babel/preset-typescript` strips types in webpack and Jest, as Babel already compiles everything. `tsc --noEmit` is the type check (`pnpm typecheck`). Alternatives considered:
  - `ts-loader` / `ts-jest` (tsc compiles): slower, and two compilers' outputs to keep in step.
  - SWC (`swc-loader`, `@swc/jest`) or esbuild (`esbuild-loader`): faster, but they replace `babel-loader`, `babel-jest`, `.babelrc` and `preset-env` and change the bundle's output. At this size (an 8 s production build, a 9 s test run) the time saved is small.
  - Keeping Babel means a type-only conversion compiles to byte-identical modules, which is how each step proves it changed no behaviour. Swapping the compiler fits with a bundler change (Rspack ships SWC built in), which stays out of scope.
- **TypeScript 6.0, not 7.** TypeScript 7 (the native port; 7.0 on 2026-07-08, 7.1.2 on 2026-12-17) replaced the compiler API that `typescript-eslint` uses. `typescript-eslint` 8.79 (2026-12-28) supports 7 only through experimental "native backends", still with TypeScript 6 installed as `typescript` next to 7 (typescript-eslint#13457, #13496), and without usage docs yet. Even untyped linting parses with the `typescript` package, so lint needs 6 either way. One TypeScript keeps lint and the type check in agreement; 7's speed matters little for about 6,600 lines. 6.0 removes nothing this project uses, and fixing its deprecations is what prepares a codebase for 7.
- **Strict from the start.** TypeScript 6.0 defaults to `strict: true`. With `allowJs` and no `checkJs`, only converted files are checked, so each converted file is strict from its first commit. No later pass to turn strictness on.
- **Only erasable syntax** (`erasableSyntaxOnly`, `verbatimModuleSyntax`): no `enum`, `namespace` or parameter properties, and type-only imports say `import type`. Babel compiles each file alone and only strips types, so this keeps Babel's output and `tsc`'s view identical. Journal types stay a `const` object with a union type, not an `enum`.
- **Inside-out order**: helpers, then state, then leaf components, then the pages that use them. Each file's imports are already typed when it is converted, so types are written once.
- **Type check in CI.** CI doesn't run lint, but it should run `pnpm typecheck`: types that aren't checked on every PR drift, and propTypes stop being a safety net as soon as they are removed. Lint in CI stays out of scope (backlog of about 250 problems).
- **`propTypes` go file by file**, in the commit that converts the file. Removing `prop-types` (the package) waits until the last file is converted (T-F).
- **Config files stay JavaScript**: `webpack/*.mjs`, `scripts/`, `smoke/`, `jest.config.js`, `playwright.config.js` and `eslint.config.mjs`. Node runs them directly, and typing them gains little.

## Why this order

- **Tooling first (T-A).** Every later step needs `tsconfig.json`, Babel, webpack, Jest and ESLint to accept `.ts` and `.tsx`. Doing it alone, with no file converted, proves the bundle doesn't change (same hashes as `master`).
- **`libs/` first (T-B).** Everything imports it, and it holds the domain model: `libs/types.js` defines the journal types and their form schemas, which become the `Note` and `JournalType` types every later file uses. Its 7 tests make it the safest place to start.
- **`state/` next (T-C).** `RootState` and the thunk types come from the reducers and actions. Every `connect`ed component needs them for `mapStateToProps`.
- **Components (T-D) before sections (T-E).** Leaf components export the prop types that pages pass. The editors are last among the sections: they are the largest files, and they use the most of everything else.
- **Cleanup last (T-F).** `allowJs` and `prop-types` can go only when no JavaScript is left in `src/`.

## Things to watch

1. **TypeScript 7.** Recheck at every PR whether `typescript-eslint` works with TypeScript 7 alone (typescript-eslint#13496) and its native backends are no longer experimental. Then moving is a separate PR after this plan: TypeScript 7 removes every option TypeScript 6.0 deprecates (none is used here, see item 2). Rechecked at T-B, T-C, T-D, T-E and T-F (2026-12-30): `typescript-eslint` 8.79.0 is still the latest and requires `typescript >=4.8.4 <6.1.0`, and #13496 is still open. Its parser (`@typescript-eslint/typescript-estree` 8.79.0) lists TypeScript 7.1 only as optional peers for the native backends (`tsrs` and `@typescript/native`), still beside `typescript <6.1.0`.
2. **TypeScript 6.0 defaults** (from its release notes): `strict` is true, `module` is `esnext`, `target` is the latest (`es2025`), `types` is `[]` (no automatic `@types` loading, so `tsconfig.json` lists `jest` and `@testing-library/jest-dom`), `rootDir` is the config's directory, `noUncheckedSideEffectImports` is true. Deprecated: `moduleResolution` `node`/`node10` (use `bundler`), `baseUrl`, `target: es5`, `downlevelIteration`, and `esModuleInterop: false`. `dom.iterable` is now part of `dom`.
3. **Side-effect and asset imports.** `noUncheckedSideEffectImports` checks `import "./x.scss"` style imports. The SCSS modules are imported for their class map (`import styles from "./x.module.scss"`), which needs a declaration: `declare module "*.module.scss" { const classes: Readonly<Record<string, string>>; export default classes; }` in `src/types/assets.d.ts`. Typed class names (`typed-css-modules`) are out of scope.
4. **`package.json` import.** `appFooter` imports `package.json` whole, which bundles every field. It needs `resolveJsonModule`. Typing it is a chance to import only `version` and `author` (smaller bundle, no email), but that changes the bundle, so it is its own small PR, not part of a conversion.
5. **Notes from the API are untrusted.** Stored notes keep old shapes (each type's `_version`), and display code tolerates missing fields. The `Note` types must make old fields optional rather than assert the current schema. Fetch results are `unknown` until narrowed, not cast to `Note`.
6. **`connect` typing.** Use `ConnectedProps<typeof connector>` (react-redux 9) so a component's props come from `mapStateToProps` and `mapDispatchToProps` instead of being written twice. The convention (`connect`, not hooks) stays. Decided in T-C: `mapStateToProps` takes `state: RootState` (from `state/store.ts`), `mapDispatchToProps` stays an object of action creators, and react-redux resolves each thunk creator to a function that returns the thunk's result (`fetchArticles` becomes `(config?) => Promise<void>`). Components need neither `AppDispatch` nor typed hooks.
7. **Thunk types.** redux-thunk 3 exports `ThunkAction` and `ThunkDispatch`. The `*_START`, `*_SUCCESS`, `*_ERROR`, `*_COMPLETED` action types become string-literal unions, so reducers' `switch` statements are checked. Done in T-C: each `state/*/types.ts` exports an action union, each reducer is a Redux `Reducer<State, Action>`, and each thunk creator returns `AppThunk<R>` (a `ThunkAction` over `RootState` and `AppAction`). Redux 5's `combineReducers` infers a preloaded state only from reducers that accept any action (`UnknownAction`), so for reducers typed by their own unions it gives `never`, and `createStore` rejects the result. `store.ts` passes the root reducer to `createStore` as `Reducer<RootState, AppAction>`, through `unknown`, since no preloaded state is used.
8. **`handleFunction(fn, ...args)` and the `default*` helpers** (`libs/eventUtil.js`, `libs/defaults.js`) are untyped guards. Typed as generics, many of their calls become unnecessary; removing those calls changes code, so leave them in place in the conversion and note candidates for later. Candidates found in T-D: `defaultEventEmptyString(event)` in `simpleTextField` (a text field's `event.target.value` is a string), `defaultDuplicateArray(safeItems)` in `listFieldV2` and `defaultUniqueArray(clone)` in both list fields (always arrays), `?.` on module constants (`genericText` and `overviewText` in `articleOverview`, the `package.json` import in `appFooter`), and `Array.isArray(icons)` and `icon &&` on `leftNavBar`'s constant list. Every `handleFunction` call in `components/` takes an optional or nullable prop, so all of them stay needed. The `Array.isArray` checks on array props stay until their JavaScript callers are typed (T-E), which can still pass `null`. Candidates found in T-E: `handleFunction(getAllNotes, ...)` in `appContainer` (connect always passes it); `availableTypes?.length` in `journalFormRadioSelect` (a required prop); `?.` on `event` in the sign-in dialog's handlers and `displayAllSection`'s `handleChangeOrderType`, and on `data` in the pages' `handleClickBtn` and `handleClickV2Btn` (always given); `notes || []`, `clonedNotes?.length || 0` and `entryIds.length || 0` in `bookSection`, and `Array.isArray(tagsFilter)` and `!!filterTagAvailable` in `displayAllSection` (always arrays); and in both editors, `?.` on `location`, `parsedHash` and `journalForms` (always defined) and `defaultEventEmptyString(event)` (a radio button's value is a string). The editors' `default*` calls on `editNote`'s fields stay: the note comes from the API unchecked (item 5).
9. **jest-dom types.** `@testing-library/jest-dom` 8 ships its own types; listing it in `types` adds the matchers to `expect`. Its `vitest` peer is optional and irrelevant here.
10. **Bundle changes.** Type-only changes leave modules identical. Removing `propTypes` shrinks modules, and removing `prop-types` at the end shrinks the bundle (part of the 589 KiB "Known debt"). Record the size at each PR.
11. **Lint for TypeScript.** `typescript-eslint`'s parser for `.ts` and `.tsx`, `@eslint-react`'s `recommended-typescript` config, and import-x's resolver with `.ts` and `.tsx` extensions. Type-aware lint rules (`recommended-type-checked`) are out of scope: they slow lint and add to a backlog nobody runs in CI.
12. **The lint backlog moves with the files.** Converted files must pass lint (the rule for changed files), so each conversion also fixes the existing `indent` and `quotes` errors in the files it touches. That is mechanical (Prettier's style), not a behaviour change. The React Compiler warnings stay warnings. `indent` is off for `.ts` and `.tsx` (T-B): its `SwitchCase: 0` rejects Prettier's indented `case` lines, so no file with a `switch` could pass both, and `prettier/prettier` already checks indentation. That conflict is 143 of the 146 errors left in `pnpm lint` after T-B.
13. **Bugs the types find go in `docs/known-bugs.md`** (moved there in T-C). Fixing one changes behaviour, so each is its own PR, not part of a conversion. Until then the code is marked with `@ts-expect-error` and a reason, or typed as it behaves.
14. **Babel 8 parses JSX in every file `preset-react` applies to.** `@babel/plugin-syntax-jsx` 8 always adds the `jsx` parser plugin (Babel 7 skipped it when `typescript` was on), and `preset-typescript` 8 dropped `isTSX`/`allExtensions`. A generic arrow function (`<T>(x: T) => x`) in a `.ts` file then fails to parse in webpack and Jest, while `tsc` accepts it. `.babelrc` applies `preset-react` to every file except `.ts` (T-B).

## PR T-A: TypeScript tooling (4.2.0)

### A1: tooling, no files converted

- Add `@babel/preset-typescript` 8, `@types/react` 19, `@types/react-dom` 19, `@types/jest` 30 and `typescript-eslint` 8. Keep `typescript` 6.0.3.
- `tsconfig.json`: `noEmit`, `allowJs` (no `checkJs`), `jsx: "react-jsx"`, `moduleResolution: "bundler"`, `resolveJsonModule`, `isolatedModules`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `lib: ["es2025", "dom"]`, `types: ["jest", "@testing-library/jest-dom"]`, `include: ["src"]`. `strict` is the default.
- `src/types/assets.d.ts` for SCSS modules (item 3).
- `.babelrc`: add `@babel/preset-typescript`. Webpack: `resolve.extensions` and the Babel rule's `test` accept `.ts` and `.tsx`; `entry` stays `src/index.js` until E3. Jest: `collectCoverageFrom` adds `ts,tsx` (the transform already matches `\.[jt]sx?$`).
- ESLint: `.ts` and `.tsx` in `files`, `typescript-eslint`'s parser for them, `@eslint-react`'s TypeScript config, import-x resolver extensions, and the `no-restricted-syntax` JSX rule extended to `.ts`.
- `pnpm typecheck` (`tsc --noEmit`), and a CI step that runs it.
- No `src/` file changes, so `bundle.js` and `bundle.css` must be byte-identical to `master`.
- Update `CLAUDE.md`: commands, toolchain, and a "TypeScript" convention section (Babel compiles, `tsc` checks, erasable syntax only, `import type`, how to type `connect` and SCSS modules).

## PR T-B: `libs/` (4.2.1)

### B1: note types and form schema

- `libs/types.js` to `types.ts`: `JournalType` as a `const` object and union, `JournalForm` and its input descriptors (`inputType`, `generationType`, `generateOn`, `name`, `title`), and a `Note` type per journal type with every field optional except `id` and `journalType` (item 5). `_version` stays a string.
- `libs/generateFormValues.js` with it, since its types come straight from the schema. Their tests to `.test.ts`.

### B2: the rest of `libs/`

- The other helpers (`apiConfig`, `arrays`, `date`, `defaults`, `download`, `eventUtil`, `generateId`, `generateTagList`, `latestArticle`, `parseHash`, `sorts`, `text`, `theme`, `time` and `transformer`) and their tests. `theme.ts` uses MUI's `ThemeOptions` / `createTheme` types. `defaults` and `handleFunction` become generics (item 8).

## PR T-C: Redux state (4.2.2)

### C1: `state/`

- `state/*/types.js` to string-literal action types and action unions; reducers typed by state interfaces and those unions; actions as typed thunks (item 7). `state/store.ts` exports `RootState` and `AppDispatch`.
- HTTP: `fetch` results are `unknown` until checked (item 5). The `AbortController` convention stays.

## PR T-D: components (4.2.3)

Each component: `.jsx` to `.tsx`, a `Props` type (exported when a parent passes it), `propTypes` removed, `connect` through `ConnectedProps` (item 6). Its tests move to `.test.tsx` in the same commit.

### D1: `components/displays/`

### D2: `components/inputs/` and `components/filters/` (`listFieldV2` included; V1's `listField` and `inputContainer` mechanically)

- `standardButton` moved here from D3: the list fields import it, and without `checkJs` tsc infers its JavaScript `onClick = null` default as `null`, which rejects every typed caller.

### D3: `components/navbar/`, `components/footer/`, the top-level components, and the barrel `index.js` files

## PR T-E: pages and entry (4.2.4)

### E1: `auth/`, `sections/` except `sections/editor/`

- The 6 connected components there take `ConnectedProps<typeof connector>` plus their own props. `ArticleCard`'s `minHeight` (D1) is widened to `string | null`: `displayAllSection` passes `null`, which `NoteCard` takes.
- `const connector = connect(...)` changes each connected module's code, but terser inlines it: the bundle is byte-identical with it inlined by a Babel plugin.

### E2: `sections/editor/` (V2, then V1 mechanically)

- The `reloadValues` handshake and `abortCtrl` module variables keep their behaviour exactly. Recheck the Edit and Clone smoke flows.
- With the editors' `propTypes` gone, no file in `src/` imports `prop-types`, so webpack drops the package's code from the bundle (796 bytes).

### E3: `app.jsx` and `index.js`

- `index.tsx` becomes the webpack entry. The entry module's name and id change in webpack's stats, but `bundle.js` is byte-identical.

## PR T-F: cleanup (4.3.0)

### F1: no JavaScript left in `src/`

- Turn off `allowJs`. Remove `prop-types` from `devDependencies`, and the JavaScript-only lint blocks that `src/` no longer needs.
- Confirm no `propTypes` and no `prop-types` import remain (none since E2, when the package's code left the bundle). Record the bundle size against "Known debt".
- `prop-types` stays installed, as a dependency of MUI, so its modules stay in webpack's graph with no chunks. The lint config drops the `no-restricted-syntax` block for JSX in `.js` and `.mjs` files, and the `.jsx` extensions: espree parses `.js` and `.mjs` without JSX, so JSX there is a parse error.
- `bundle.js` changes only in the bundled `package.json` (`appFooter` imports it whole): 23 bytes smaller without the `prop-types` entry. Built with `master`'s `package.json`, F1's bundle is byte-identical to `master`'s.
- `docs/known-bugs.md` records the `Array.isArray` typing gap for `readonly` arrays (found in E2), with its fix for its own PR.

### F2: `main` removed from `package.json`

- `"main": "src/index.js"` is unused (this is an app, not a library, and webpack has its own entry) and points to a file E3 removed. Removing it shrinks the bundled `package.json` by its 22 bytes.
- Update `CLAUDE.md`: drop the `propTypes` rule and the `allowJs` mentions, `.tsx` is the only place for JSX in `src/`, and "Known debt" drops the TypeScript conversion and records the bundle size.

## Not in this plan

- TypeScript 7 (item 1).
- Typed SCSS class names, typed API clients or runtime validation libraries (zod and the like).
- Type-aware lint rules, adding lint to CI, and the lint backlog outside converted files.
- Replacing `connect` with hooks, Redux Toolkit, removing the V1 editor, and narrowing the `package.json` import (item 4).
- Converting config files (`webpack/`, `scripts/`, `smoke/`, root configs).
