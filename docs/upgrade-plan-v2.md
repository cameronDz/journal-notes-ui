# Upgrade plan v2: latest dependencies (React 19, MUI v9, Jest 30, build tooling)

Planned 2026-12-29. It continues `docs/upgrade-plan.md`, which is complete: React 18, MUI v5, SCSS modules and react-router 7 are all on `master` (3.4.1). This plan moves every remaining dependency to its latest major: React 19, react-router 8, MUI v9, Redux 5, Jest 30, Babel 8, webpack-cli 8, webpack-dev-server 6, Sass 2, Prettier 3, pnpm 12 and, once its plugins support it, ESLint 10.

The plan has 6 PRs (A to F). Each PR is made of numbered steps, and each step is one commit.

## Rules

- **One PR at a time, in the order below.** Start the next PR only after the previous one is merged into `master`.
- **Each step is its own commit and is validated on its own.** Before the next step starts, the commit passes `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`, and eslint and prettier pass on the files it changes. A step that can change how the page looks (A5, C1, D2, E1, E2) attaches before and after Playwright screenshots to the PR.
- Every PR bumps `package.json` once, to the version in the status table, and adds one `CHANGELOG.md` entry for that version (see `CLAUDE.md`). Each step's commit adds its own lines to that entry.
- Every PR updates the status table below, and updates `CLAUDE.md` where a convention or command changes.
- V1 editor files (`editorSection.jsx`, `journalForm.jsx`, `inputContainer.jsx`, `listField.jsx`) are frozen. They get only the mechanical edits these upgrades need, with no behaviour changes.

## Status

| PR  | Steps (one commit each)                                                                                       | Version | Status |
| --- | ------------------------------------------------------------------------------------------------------------- | ------- | ------ |
| A   | A1 patch bumps and cleanup, A2 pnpm 12, A3 Prettier 3, A4 webpack configs to ESM, A5 build tooling and Sass 2 | 3.5.0   | Done   |
| B   | B1 Jest 30 and jest-dom 8                                                                                     | 3.6.0   | Done   |
| C   | C1 Babel 7 changed to Babel 8's defaults, C2 Babel 8                                                          | 3.7.0   | Done   |
| D   | D1 Redux 5 and react-redux 9, D2 React 19, D3 react-router 8                                                  | 4.0.0   | Done   |
| E   | E1 MUI v7, E2 MUI v9                                                                                          | 4.1.0   | Done   |
| F   | F1 ESLint 10, eslint-plugin-react-hooks 7 and replacement plugins (see PR F)                                  | 4.1.1   | Done   |

React 19 (PR D) is the major version, 4.0.0. The app is not a library, so the version only labels the changelog; a framework major gets a major.

## Where things stand

Checked against the npm registry on 2026-12-29.

| Package                                    | Now               | Latest          | Step              |
| ------------------------------------------ | ----------------- | --------------- | ----------------- |
| `react`, `react-dom`                       | 18.3.1            | 19.3.1          | D2                |
| `react-router`                             | 7.18.8            | 8.5.5           | D3                |
| `@mui/material`, `@mui/icons-material`     | 5.18.0            | 9.6.0           | E1, E2            |
| `redux` / `react-redux` / `redux-thunk`    | 4.2 / 7.2.9 / 2.4 | 5.0 / 9.3 / 3.1 | D1                |
| `jest`, `babel-jest`                       | 27.5.1            | 30.5.2          | B1                |
| `@testing-library/jest-dom`                | 6.9.1             | 8.0.0           | B1                |
| `@babel/*`                                 | 7.29              | 8.1             | C1, C2            |
| `webpack-cli`                              | 4.10.0            | 8.0.0           | A5                |
| `webpack-dev-server`                       | 4.15.2            | 6.4.1           | A5                |
| `babel-loader`                             | 8.4.1             | 10.1.1          | A5                |
| `copy-webpack-plugin`                      | 6.4.1             | 14.0.0          | A5                |
| `webpack-merge`                            | 5.10.0            | 6.0.1           | A5                |
| `sass` / `sass-loader`                     | 1.109 / 16.0      | 2.3 / 17.2      | A5                |
| `prettier`                                 | 2.8.8             | 3.10.3          | A3                |
| `eslint`, `@eslint/js`                     | 9.39.5            | 10.17 / 10.0    | F1                |
| `eslint-plugin-react-hooks`                | 5.2.0             | 7.1.1           | F1                |
| `cross-env`, `jest-cli`, `@babel/register` | —                 | —               | removed in A1, A4 |
| pnpm (`packageManager`)                    | 10.0.0            | 12.31.0         | A2                |

Already current, no change needed: `@emotion/*`, `@testing-library/react` 16, `@testing-library/dom` 10, `css-loader` 7, `style-loader` 4, `mini-css-extract-plugin` 2, `html-webpack-plugin` 5, `terser-webpack-plugin` 5, `@playwright/test`, `classnames`, `prop-types`, `identity-obj-proxy`, `eslint-plugin-react` 7.37.5 and `eslint-plugin-import` 2.32 (both latest, but neither supports ESLint 10).

## Decisions

Made on 2026-12-29:

- **PR structure:** the 14 steps are grouped into 6 PRs, with one commit per step, each validated on its own.
- **Versions:** as in the status table. React 19 is 4.0.0.
- **Prettier 3:** accept its new `trailingComma: "all"` default and reformat the repo once (step A3). Update the style line in `CLAUDE.md`.
- **Browser targets:** MUI v9's supported browsers (step C1): Chrome 117, Edge 121, Firefox 121, Safari 17 and iOS Safari 17. Not Chrome only: on iPhone and iPad every browser, Chrome included, runs Safari's engine, and the app is used on phones.
- **MUI:** two steps (v7 for `Grid`, v9 for the removed APIs) so a visual change can be traced to one commit.
- **`propTypes`:** keep the `CLAUDE.md` rule after React 19. React 19 no longer checks them at runtime, but they still document props, and lint enforces them. Types replace them in the TypeScript conversion (see "Next plan").

## Why this order

Each arrow is a hard requirement found in the packages' peer ranges, engines or changelogs.

- **pnpm first (A2).** Every later step installs with it, and pnpm 11 stops reading `pnpm.overrides` from `package.json`.
- **Prettier 3 early (A3).** `eslint-plugin-prettier` 5 already requires Prettier 3 (today's install has an unmet peer). Upgrading first means every later step formats its files with the final Prettier.
- **Webpack configs to ESM (A4) → webpack-cli 8 (A5) and Babel 8 (C2).** webpack-cli 8 removed `interpret` and `rechoir`, which today load `webpack/*.babel.js` through `@babel/register`. Babel 8 is ESM only. Plain `.mjs` configs that Node loads on its own remove both problems.
- **Jest 30 (B) → Babel 8 (C2).** `babel-jest` 27 only accepts `@babel/core` 7. `babel-jest` 30 accepts 7 and 8.
- **Babel 7 changed to Babel 8's defaults (C1) → Babel 8 (C2).** Babel's own advice: change the defaults while on 7, so the major bump changes no output.
- **Redux 5 / react-redux 9 (D1) → React 19 (D2).** `react-redux` 7.2.9's peer range stops at React 18. `react-redux` 9 supports React 18 and 19, so it lands first, on React 18.
- **React 19 (D2) → react-router 8 (D3).** react-router 8 needs `react@19.2.7+` and Node 22.22+.
- **React 19 (D) → MUI v7 and later (E).** On React 18, MUI v6 and v7 need a `react-is` override pinned to the React version. After React 19 it isn't needed. MUI v5.18 already supports React 19, so React 19 doesn't wait for MUI.
- **ESLint 10 last (F).** It is blocked on third-party plugins, and nothing else depends on it.

## Things to watch

1. **ESLint 9 is end of life (2026-08-06), but ESLint 10 was blocked.** `eslint-plugin-react` (last release 7.37.5, April 2025) and `eslint-plugin-import` (2.32.0) declare peer ranges that stop at ESLint 9. Resolved in PR F by replacing both plugins (see PR F).
2. **React 19 ignores `propTypes` at runtime.** A wrong prop no longer logs a warning. The rule stays (see "Decisions").
3. **The browser targets change the bundle.** Babel 7 compiles for every browser (`>= 0%`, effectively ES5). Step C1 sets the targets from "Decisions", so the output becomes modern syntax. It can be measured and screenshotted alone, and it should shrink the 518 KiB bundle (see "Known debt" in `CLAUDE.md`).
4. **Automatic JSX runtime.** Babel 8's `@babel/preset-react` defaults to `runtime: "automatic"`. 45 `.jsx` files `import React` only for JSX. With the automatic runtime and eslint-plugin-react's `jsx-runtime` config, those imports become unused and `no-unused-vars` flags them. Step C1 removes them, mechanically, frozen V1 files included.
5. **Babel 8's `development` option follows the environment.** In production builds the JSX transform must see `NODE_ENV=production`, or the bundle ships `jsxDEV` calls. `webpack/prod` sets `process.env.NODE_ENV` before compiling. Check the built `bundle.js` for `jsxDEV` in step C2.
6. **jsdom 16 to 26 (Jest 30).** jsdom is more spec compliant. Mocking `window.location` breaks most often; the tests here don't mock it. `crypto.randomUUID` may still be missing in jsdom; `libs/generateId.js` already falls back to `getRandomValues`.
7. **Jest 30 removed matcher aliases.** 7 assertions use `toBeCalledTimes` or `toBeCalledWith` (in the `requestTokenDialog`, `leftNavBar`, `navIcon` and `standardButton` tests). They become `toHaveBeenCalledTimes` and `toHaveBeenCalledWith`.
8. **`jest-environment-jsdom` is a separate package since Jest 28.** `testEnvironment: "jsdom"` needs it installed.
9. **MUI v6 ripple and tests.** MUI v6 changed the ripple, and `fireEvent.click` on buttons may need `await act(...)` to avoid React warnings. The `standardButton`, `navIcon` and `leftNavBar` tests click MUI buttons.
10. **MUI v7 Grid v2 changes layout.** Items no longer include spacing in their boxes (the grid uses CSS `gap`), and a `container` no longer grows to full width by default. Every `Grid` here uses `spacing={0}`, so spacing should not move, but width may. Compare screenshots.
11. **MUI v9 ButtonBase.** Enter and Space now bubble a click to ancestors, and `onClick` gets a `MouseEvent`. Check that nothing wraps nav icons or card buttons in another click handler.
12. **pnpm 11 and 12 config.** pnpm 11 reads settings and overrides from `pnpm-workspace.yaml`, not from `package.json#pnpm`, and blocks dependency build scripts unless they are allowed (`allowBuilds`). pnpm 12 reports unknown settings, and with `engine-strict` it fails installs when a dependency's engines don't match. CI's `pnpm/action-setup` version must change with `packageManager`.
13. **webpack-dev-server 6 removed its own CLI flags.** `pnpm start` runs `webpack-dev-server --open ...`, which becomes `webpack serve --open ...`.
14. **ESM-only packages in Jest.** react-router 8 and webpack-dev-server 6 publish ESM. No Jest test imports `react-router` today, so nothing changes. If a test ever renders the router, Jest needs `transformIgnorePatterns` to transform it. Checked in PR D: on react-router 8 the suite passes unchanged, so no `transformIgnorePatterns` was added.
15. **Jest 30 brings 5 dev-only audit advisories (accepted in B1).** `pnpm audit` goes from 9 to 13. @tootallnate/once (jsdom 16) is gone, and these are new: `glob` 10.5.0 and 13.0.7 (GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c), `minimatch` 9.0.9 and 10.2.6 (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), both through `babel-plugin-istanbul` → `test-exclude`, `jest-runtime` and `@jest/reporters`, and `parse5` 7.3.0 (GHSA-wp8c-jm64-5g84, high) through jsdom 26. None ships in the bundle. Jest 30.5.2 is the latest release, and no version in its ranges is patched. The fixes (glob 14.0.6+, minimatch 11.0.8+, parse5 8.1.1+) are ESM-only majors, so overriding them could break jsdom 26 and Jest's coverage code. Accepted for now. Recheck at every later PR: drop this item when a Jest or jsdom release fixes them, or try the overrides if they stay open. Rechecked in PR C (Babel 8), PR D (React 19), PR E (MUI v9), PR F (ESLint 10), and T-A to T-F of `docs/typescript-plan.md`: these 5 unchanged. Jest 30.5.2 and jest-environment-jsdom 30.5.2 are still the latest releases. The total is 21 at T-B (2026-12-30 UTC), with the same lockfile as T-A: 8 advisories published since T-A for `html-minifier-terser` 6.1.0 (GHSA-rhj3-8v7v-9x9v, GHSA-8hjf-fpv2-qp3w high, GHSA-64vc-xmc6-68xc, GHSA-w94h-pxwq-2r67, GHSA-8qm5-hj8f-2jcg, GHSA-fqqw-8w82-9whr high, GHSA-xj2w-hgmw-33h3, GHSA-xwg2-h89f-j6f4; three of them appeared during T-B), through `html-webpack-plugin` 5.6.8 and webpack's `minimizer-webpack-plugin`. They cover every version up to 8.0.0, the latest, so no fix exists. It runs at build time only, on the project's own `index.html`. Still 21 at T-C (2026-12-30), the same advisory IDs; `html-minifier-terser` 8.0.0 is still the latest, with no patched version. Still 21 at T-D (2026-12-30): the same IDs, `html-minifier-terser` 8.0.0 still the latest, and Jest and jest-environment-jsdom still 30.5.2. Still 21 at T-E (2026-12-30): the same IDs, the 8 `html-minifier-terser` advisories still with no patched version (8.0.0 is the latest), and Jest and jest-environment-jsdom still 30.5.2. Still 21 at T-F (2026-12-30), with `prop-types` removed from `devDependencies` (MUI still installs it): the same IDs, no patched `html-minifier-terser` (8.0.0 is the latest), and Jest and jest-environment-jsdom still 30.5.2.
16. **Jest 30 needs the Visual C++ runtime on Windows.** Jest 30 resolves modules with `unrs-resolver`, a native addon whose Windows binding imports `vcruntime140.dll`. Without the Microsoft Visual C++ 2015+ Redistributable, every test fails with a misleading "Module … in the setupFilesAfterEnv option was not found" (underneath it is "Cannot find native binding"). Install it with `winget install --id Microsoft.VCRedist.2015+.x64 -e`. CI on Linux is unaffected.
17. **Jest keeps its own Babel 7.** `jest-config` and `jest-snapshot` depend on `@babel/core` 7, and Jest's default transform (also the bare name `"babel-jest"`) is the `babel-jest` copy that uses it. Babel 8's presets accept core 7, so nothing fails, but the tests are then compiled by Babel 7. Step C2 sets `transform` to `require.resolve("babel-jest")` in `jest.config.js`, which loads the project's `babel-jest` and Babel 8. `babel-preset-current-node-syntax` (through `babel-preset-jest`) still pulls in Babel 7 syntax plugins whose `@babel/core ^7` peer `pnpm peers check` reports as unmet. They are harmless under Babel 8.

## PR A: tooling (3.5.0)

### A1: patch bumps and cleanup

- `webpack` 5.114.1 → 5.114.5. Refresh the `pnpm.overrides` pins: `node-forge` 1.6.0 (replaces the open dependabot PR), `serialize-javascript` 7.1.7, `tar` 8.2.3.
- Remove `jest-cli`: `jest` ships it.
- Remove `cross-env`: `test` and `coverage` set `BABEL_ENV=test`, but `.babelrc` has no `env` block, and Jest sets `NODE_ENV=test`, which Babel already uses as its environment. Confirm with a test run.
- Move `.eslintignore` into an `ignores` entry in `eslint.config.js`. ESLint 9 warns that `.eslintignore` is unsupported, and ESLint 10 drops it. Remove the matching note in `CLAUDE.md`.

### A2: pnpm 10.0 to 12

- `packageManager` and `engines.pnpm` to pnpm 12. Update CI's `pnpm/action-setup` `version`, and the local runtime.
- Move `pnpm.overrides` from `package.json` into `pnpm-workspace.yaml` (pnpm's codemod does it). Add `allowBuilds` for any dependency whose build script is now blocked. pnpm 10 already blocks them, so the list should be short or empty.
- Check that the `.npmrc` settings (`auto-install-peers`, `strict-peer-dependencies`, `prefer-workspace-packages`) are still recognised; pnpm 12 reports unknown keys. Check that `preinstall: npx only-allow pnpm` still runs, since `npx` isn't installed on the Windows dev machine.
- `pnpm-lock.yaml` is regenerated. Update the toolchain section in `CLAUDE.md`.

### A3: Prettier 2 to 3

- `prettier` 3. `eslint-plugin-prettier` 5 already requires it.
- Accept the new `trailingComma: "all"` default (see "Decisions"), and update the style line in `CLAUDE.md`.
- Run Prettier once over the repo in this commit, so later steps don't mix formatting with real changes. Formatting only: no lint fixes. Three files fail `prettier --check` today, `state/auth/actions.js` among them.

### A4: webpack configs to native ESM

- Rename `webpack/common.babel.js`, `dev.babel.js` and `prod.babel.js` to `.mjs`. Use real `import` and `export default` (the dev and prod configs use `module.exports` today), and `import.meta.dirname` instead of `__dirname` (Node 24).
- Remove `@babel/register`, which webpack-cli used only to load `*.babel.js`.
- Update `build:dev`, `build:prod`, `start` and `lint`, plus the `webpack/**/*.js` glob in `eslint.config.js`.
- The output must not change: compare `dist/` before and after (same `bundle.js` and `bundle.css`).

### A5: build tooling and Sass 2

- `webpack-cli` 8 (needs Node 22.18+, webpack 5.112+, webpack-dev-server 6.2+) and `webpack-dev-server` 6 (Express 5, Node 22.15+).
- `start`: `webpack-dev-server --open --config ...` becomes `webpack serve --open --config webpack/dev.mjs`. `devServer.hot: true` already adds HMR, so drop the explicit `HotModuleReplacementPlugin`.
- `babel-loader` 10, `copy-webpack-plugin` 14, `webpack-merge` 6 (default export kept).
- `sass` 2 and `sass-loader` 17. The SCSS uses only variables and `@use`, none of what Sass 2 removes (global colour functions, `/` division, `@elseif`, `meta.feature-exists`), so it should compile unchanged.
- Recheck the comment in `webpack/prod` that webpack's minifier "breaks React 17". Keep `TerserPlugin` unless the default works now.
- Test `pnpm start` by hand (HMR, `--open`, LAN access), as well as the build and smoke test. Screenshots must match `master`.
- Remove the security pins these upgrades make unnecessary (added during PR A):
  - `node-forge`: only `webpack-dev-server` 4 uses it (through `selfsigned` 2). `webpack-dev-server` 6 doesn't use `selfsigned`, so remove `node-forge` from `devDependencies` and from the overrides.
  - `tar`: only `copy-webpack-plugin` 6 uses it (through `cacache`). `copy-webpack-plugin` 14 doesn't use `cacache`, so remove the `tar` override.
  - `serialize-javascript`: `copy-webpack-plugin` 14 still uses it, with the range `^7.0.3`, which resolves to 7.1.7. Remove the override if the installed version is 7.1.3 or later without it; otherwise keep it as a minimum version.
  - Confirm with `pnpm why node-forge` and `pnpm why tar` that neither is installed, and that `pnpm audit` reports nothing new. Remove the overrides block entirely if it ends up empty.
  - Close the open dependabot `node-forge` PR after PR A merges.

## PR B: Jest 27 to 30 (3.6.0)

### B1: Jest 30 and jest-dom 8

- `jest` 30, `babel-jest` 30, and `jest-environment-jsdom` 30 as a new dev dependency.
- `@testing-library/jest-dom` 8 (7 and 8 dropped old Vitest and need `@testing-library/dom` 10, which is installed). `setupFilesAfterEnv: ["@testing-library/jest-dom"]` stays.
- Rename the 7 removed matcher aliases (see "Things to watch", item 7).
- Watch for jsdom 26 differences (item 6). Compare the full suite's time before and after, with a cold cache (`pnpm exec jest --clearCache`). On Jest 27 it takes 12.6 s cold and 13.5 s warm, not the 2–3 minutes this plan first assumed.
- `pnpm audit` gains 5 dev-only advisories from Jest 30's dependencies. They are accepted for now (item 15).

## PR C: Babel 7 to 8 (3.7.0)

### C1: Babel 7 changed to Babel 8's defaults

Still Babel 7. This step changes the build output on purpose, so step C2 changes nothing.

- Add a `browserslist` to `package.json` with MUI v9's browsers: `chrome >= 117`, `edge >= 121`, `firefox >= 121`, `safari >= 17`, `ios_saf >= 17`. Record the bundle size before and after.
- `@babel/preset-react` with `runtime: "automatic"`. Add eslint-plugin-react's `jsx-runtime` config to `eslint.config.js`, and remove the 45 `import React` lines that only served JSX (keep those that use `React.` APIs). In frozen V1 files this is a mechanical edit.
- Screenshots and the smoke test must match `master`.

### C2: Babel 8

- `@babel/core`, `@babel/preset-env`, `@babel/preset-react`, `@babel/plugin-transform-runtime`, `@babel/runtime` and `@babel/eslint-parser` 8. They need Node `^22.18 || >=24.11` (CI and local use Node 24) and ESLint 9 or newer.
- `.babelrc` uses no removed options (`loose`, `spec`, `useBuiltIns`, `corejs`, `runtime`/`helpers` on transform-runtime), so it should carry over as is.
- Check that the production bundle has no `jsxDEV` (item 5), and that Jest still gets CommonJS (`babel-jest` tells Babel that it does not support ESM).
- The built `bundle.js` should match C1's apart from Babel helper code.

## PR D: React 19 (4.0.0)

### D1: Redux 5, react-redux 9, redux-thunk 3

Still React 18. It unblocks React 19.

- `redux` 5, `react-redux` 9, `redux-thunk` 3.
- `state/store.js`: `import thunk from "redux-thunk"` becomes `import { thunk } from "redux-thunk"` (v3 has no default export). `createStore` still works but is marked deprecated; import it as `legacy_createStore as createStore` to say so on purpose. Moving to Redux Toolkit is out of scope.
- `connect` is still supported in react-redux 9, so the convention in `CLAUDE.md` stays. Redux 5 requires action `type` to be a string; check `state/*/types.js`.

### D2: React 18 to 19

- `react` and `react-dom` 19.3. 19.1 to 19.3 added features (View Transitions, Fragment refs) and no breaking changes.
- Run React's codemod recipe (`pnpm dlx codemod react/19/migration-recipe src`) and review it. A scan found none of the removed APIs: no `ReactDOM.render`, `findDOMNode`, string refs, legacy context, `react-dom/test-utils`, or `defaultProps` on function components. The only `defaultProps` is MUI's theme key, which is unrelated.
  - Done in PR D: codemod CLI 2 names the recipe `react-19-migration-recipe` (`pnpm dlx codemod run react-19-migration-recipe -t src`). Its first four steps changed nothing. Its last step, "Convert PropTypes to TypeScript props", deletes every `propTypes` assignment in JavaScript files, so it was not applied (see "Decisions").
- React 19 reports render errors through `window.reportError` and `console.error` instead of re-throwing them. The smoke test fails on console errors, so it will catch them.
- `@testing-library/react` 16, MUI v5.18 and Emotion 11 already support React 19.
- Recheck the editors' `reloadValues` handshake (the React 18 batching fix) with the smoke test's Edit and Clone flows.
- Update the stack line in `CLAUDE.md`, and note that `propTypes` are no longer checked at runtime. Screenshots must match.

### D3: react-router 7 to 8

- `react-router` 8. In declarative mode (`HashRouter`, `<Routes>`) none of the v8 future flags apply. They cover framework and data mode only.
- v8 removes `react-router-dom`, which the app already doesn't use. It also needs React 19.2.7+ and Node 22.22+, and is ESM only (webpack handles that; see item 14 for Jest).
- The smoke test's navigation checks (nav icons, Edit and Clone buttons) cover the routes. Record the bundle size change.

## PR E: MUI v5 to v9 (4.1.0)

### E1: MUI v5 to v7

- `@mui/material` and `@mui/icons-material` 7. Run MUI's v6 and v7 codemods (`pnpm dlx @mui/codemod v7.0.0/grid-props src`, and `v6.0.0/*` where relevant) and review them.
- `Grid` becomes Grid v2 in 6 files: `editorSection`, `editorSectionV2`, `journalForm`, `journalFormV2`, `displayAllSection` and `navTabs`. Drop `item`; `xs`, `sm` and `md` become `size`. Watch widths (item 10).
- `simpleTextField.jsx`: `InputLabelProps` becomes `slotProps={{ inputLabel: ... }}`. It was deprecated in v6 and is removed in v9.
- Tests that click MUI buttons may need `act` (item 9).
- `libs/theme.js` overrides stay; verify them with screenshots.
- Done in PR E: the `v6.0.0/all` and `v7.0.0/all` codemods changed nothing, and `grid-props` changed only the 6 files above. No test needed `act`. Since v6, icons get `data-testid` only in development builds, so the smoke test finds a book's arrow by its button title instead. On Windows, jscodeshift rewrites every file it visits with CRLF line endings; convert them back to LF before committing.

### E2: MUI v7 to v9

- `@mui/material` and `@mui/icons-material` 9. Run `pnpm dlx @mui/codemod deprecations/all src` and review it.
- `libs/theme.js`: v9 removes the `inputMultiline` class, which is a `MuiInputBase` `styleOverrides` key here. Move it to `root` as `"&.MuiInputBase-multiline > .MuiInputBase-input"` (or use `inputBaseClasses`).
- The app's other MUI uses (`Alert` without `components` props, `LinearProgress` `classes.bar`, `FormControlLabel` `classes.label`, `Dialog` without `disableEscapeKeyDown`, no `Tabs`) are unaffected. Still check ButtonBase event bubbling (item 11).
- Screenshots must match E1 (and so v5).
- Done in PR E: `deprecations/all` changed nothing. `inputMultiline` moved to `root`, built from `inputBaseClasses`. No ancestor of a button has a click or key handler, so the ButtonBase change needs nothing. Screenshots match E1.

## PR F: ESLint 9 to 10 (4.1.1)

### F1: ESLint 10 and eslint-plugin-react-hooks 7

- **Blocker:** `eslint-plugin-react` 7.37.5 and `eslint-plugin-import` 2.32.0 don't accept ESLint 10. The tracking issue is jsx-eslint/eslint-plugin-react#3977. Check it again before starting this PR.
- Options, to decide when PR F starts:
  1. **Wait** for both plugins to support ESLint 10. ESLint 9 still works, but it is end of life.
  2. **Switch plugins:** `eslint-plugin-import-x` (supports ESLint 10, but pulls in `@typescript-eslint/utils`) and `@eslint-react/eslint-plugin` (supports ESLint 10, but needs `typescript` as a peer and has no `prop-types` rule). These TypeScript dependencies would also serve the TypeScript conversion (see "Next plan"), but losing the `prop-types` rule conflicts with keeping `propTypes` until then.
- With it: `@eslint/js` 10 (3 new rules in `recommended`), and the `globals` package for browser and Jest globals. That removes the per-file `/* global ... */` comments described in `CLAUDE.md`.
- `eslint-plugin-react-hooks` 7 adds React Compiler rules to `recommended` (for example, no `setState` in effects), which will raise new errors on top of the existing backlog of about 250. Fix them only in files this step must touch, or turn the new rules down to warnings.
- The lint backlog itself stays out of scope, as in the first plan.
- Done in PR F. Rechecked on 2026-12-29: eslint-plugin-react 7.37.5 and eslint-plugin-import 2.32.0 are still the latest releases, still stop at ESLint 9, and eslint-plugin-react crashes on ESLint 10 (`context.getFilename is not a function`). #3977 is open with no maintainer answer; its fix, PR #4022, is unreviewed. eslint-plugin-import's maintainer said in #3278 (2026-09-02) that there are no updates. **Decision: option 2**, because the TypeScript conversion (`docs/typescript-plan.md`) is next and replaces `propTypes` with types, so losing the `prop-types` rule costs least now and causes no rework later. Option 2 now has no rework at TypeScript time; keeping eslint-plugin-react through `@eslint/compat` would have been thrown away then.
  - `eslint` 10.17.0, `@eslint/js` 10.0.1, `eslint-plugin-react-hooks` 7.1.1, `globals` 17.15.1. `eslint-plugin-react` is replaced by `@eslint-react/eslint-plugin` 5.30.10 (with its `typescript` peer, pinned to 6.0.3: `typescript-eslint` accepts only `<6.1.0`, not TypeScript 7), and `eslint-plugin-import` by `eslint-plugin-import-x` 4.20.5, whose `createNodeResolver` reads `exports` and fixes the 8 `import/no-unresolved` errors on `react-router`.
  - `@babel/eslint-parser` is removed. Its scope analysis doesn't track JSX references, which eslint-plugin-react's `jsx-uses-vars` and `jsx-no-undef` used to cover. ESLint 10's default parser, espree, tracks them, so `no-unused-vars` and `no-undef` now handle JSX themselves.
  - `eslint.config.js` is renamed `eslint.config.mjs`, which removes Node's `MODULE_TYPELESS_PACKAGE_JSON` warning.
  - Rules with no equivalent: `react/prop-types`, `react/jsx-no-duplicate-props`, `react/no-unescaped-entities` and `react/display-name` are gone. The JSX layout rules (`jsx-indent`, `jsx-wrap-multilines` and the rest) duplicated Prettier, which `prettier/prettier` still enforces. `react/jsx-filename-extension` becomes a `no-restricted-syntax` rule on `.js` and `.mjs` files.
  - Turned down to warnings, because existing code breaks them: `react-hooks/set-state-in-effect` (32), `react-hooks/globals` (4, the module-level `abortCtrl` variables), `react-hooks/immutability` (2) and `no-useless-assignment` (1). `pnpm lint`: 219 problems (216 errors, 3 warnings) in 22 files on `master`, 254 (205 errors, 49 warnings) in 29 files after.

## Next plan: TypeScript

A TypeScript conversion is the next plan, after PR F. It is not part of this one. It comes after this plan because:

- React 19 and MUI v9 are the versions the types should be written against. Converting earlier means fixing types twice (`@types/react` 18 to 19, and MUI's prop changes from v5 to v9).
- Babel 8 compiles TypeScript itself (`@babel/preset-typescript`), with `tsc --noEmit` as the type check, so the build changes little.
- The ESLint 10 plugin options in PR F already need TypeScript packages.

The outline: turn on `allowJs`, convert `libs/` and `state/` first, then the components, and remove each component's `propTypes` as it is converted. That plan is `docs/typescript-plan.md`, proposed in PR F.

## Not in this plan

- The TypeScript conversion (see "Next plan").
- Redux Toolkit, the React Compiler, moving from webpack to Vite or Rspack, and Jest to Vitest. Each is a migration, not an upgrade.
- Fixing the lint backlog (about 250 problems), and adding lint to CI.
- Code splitting to get the bundle under webpack's size warning. Step C1 may already shrink it.
- Removing the V1 editor.
