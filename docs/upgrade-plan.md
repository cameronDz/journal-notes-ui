# Upgrade plan: React 18, MUI v5, SCSS modules, react-router 7

Complete: all PRs are merged. The next upgrades are in `docs/upgrade-plan-v2.md`.

Planned 2026-12-28. The app moves from React 17, Material-UI v4 (JSS `makeStyles`) and react-router 5 to React 18, MUI v5 with SCSS modules, and react-router 7. Unused packages are removed along the way.

## Rules

- **One PR at a time, in the order below.** Start the next PR only after the previous one is merged into `master`.
- Every PR passes `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`, and runs eslint and prettier on the files it changes.
- Every PR bumps `package.json` and adds a `CHANGELOG.md` entry (see `CLAUDE.md`).
- Every PR updates the status table below and updates `CLAUDE.md` where a convention changes.
- V1 editor files (`editorSection.jsx`, `journalForm.jsx`, `inputContainer.jsx`, `listField.jsx`) are frozen. They get only the mechanical edits these upgrades need, with no behaviour changes.

## Status

| PR  | Scope                                                                      | Version | Status |
| --- | -------------------------------------------------------------------------- | ------- | ------ |
| 1   | Remove unused packages, use built-ins instead of `query-string` and `uuid` | 3.0.8   | Merged |
| 2   | `makeStyles` to SCSS modules (still MUI v4, React 17)                      | 3.1.0   | Merged |
| 3   | Material-UI v4 to MUI v5 (React 17)                                        | 3.2.0   | Merged |
| 4   | React 17 to 18                                                             | 3.3.0   | Merged |
| 5   | react-router 5 to 7                                                        | 3.4.0   | Merged |
| 6   | Optional: remove `!important` and `:global` from the SCSS                  | 3.4.1   | Merged |

## Not in this plan

These go in separate, later PRs: build tooling (webpack-cli, webpack-dev-server, babel-loader, copy-webpack-plugin, webpack-merge, cross-env), Jest 27 to 30, Prettier 3 and ESLint 10 (plus the existing lint backlog), Babel 8, and React 19.

React 19 is blocked until MUI v5 lands: Material-UI v4's `ButtonBase`, `Modal`, `Portal` and `Popover` call `ReactDOM.findDOMNode`, which React 19 removed.

## Why this order

- Material-UI v4 does not support React 18 (its peer range is React 16 and 17), so MUI v5 lands before React 18.
- react-router 7 needs React 18 or newer, so the router comes after React 18.
- Converting to SCSS before MUI v5 removes JSS first. The MUI v5 PR then never needs `@mui/styles`, the legacy JSS bridge.
- SCSS is its own PR because it is a hand rewrite of every style file, while the MUI v5 diff is mostly codemod renames. Kept apart, a visual change can be traced to one PR.

## Things to watch

1. **`crypto.randomUUID()` needs a secure context.** It exists only on HTTPS and `localhost`, so it is undefined when the dev server is opened by LAN IP (for example from a phone), and Jest 27's jsdom lacks it. `libs/generateId.js` falls back to `crypto.getRandomValues()`, which works everywhere.
2. **SCSS adds webpack and Jest config** while tooling upgrades are on hold. These are new packages pinned to versions that work with the current webpack 5 and webpack-cli 4; nothing existing is upgraded.
3. **React 18 forces a Testing Library upgrade.** `@testing-library/react` 12 does not support React 18. It moves to 16, with `@testing-library/dom` 10 and `jest-dom` 6. Jest stays on 27.
4. **CSS load order.** MUI injects its styles at runtime and would override the SCSS unless it loads first: `StylesProvider injectFirst` in v4, `StyledEngineProvider injectFirst` in v5.
5. **Editor IDs come from an unusual parse.** The editors read keys such as `"/edit-v2?id"` from the URL hash. `new URLSearchParams(location.hash.slice(1))` returns the same keys that `query-string`'s `parse(location.hash)` did.
6. **MUI v5 default looks change.** For example, `TextField` and `Select` default to `outlined` instead of `standard`. Set `variant="standard"` where needed so the UI doesn't shift.
7. **Removing `html-loader` fixes `<base href>`.** The built `index.html` contained the literal template text `<%= htmlWebpackPlugin.options.publicPath %>`. It now gets `/journal-notes-ui/`, which changes how relative URLs such as the favicon resolve.

## PR 1: Remove unused packages, use built-ins (3.0.8)

- Remove unused packages:
  - `@babel/plugin-proposal-class-properties` (deprecated; included in `@babel/preset-env`), and its entry in `.babelrc`
  - `acorn`, `acorn-import-assertions`, `regenerator-runtime`, `path`
  - `gh-pages`, and the `deploy` and `predeploy` scripts (GitHub Actions deploys)
  - `eslint-config-standard`, `eslint-config-react-important-stuff`, `eslint-plugin-n`, `eslint-plugin-promise`, `eslint-config-prettier` (not referenced in `eslint.config.js`)
  - `html-loader` and its webpack rule (fixes `<base href>`)
- Old security pins listed as direct dependencies (`ansi-regex`, `follow-redirects`, `glob-parent`, `hosted-git-info`, `http-proxy`, `minimist`, `nth-check`): drop those no longer needed and move the rest into `pnpm.overrides`.
- Both editors: `parse(location.hash)` from `query-string` becomes `new URLSearchParams(location.hash.slice(1))`.
- `uuid` is replaced by `libs/generateId.js` (see "Things to watch", item 1), with tests.

## PR 2: `makeStyles` to SCSS modules (3.1.0)

Still Material-UI v4 and React 17.

- Add `sass`, `sass-loader`, `css-loader`, `style-loader` (dev) and `mini-css-extract-plugin` (prod) to webpack. Map `.scss` to `identity-obj-proxy` in Jest's `moduleNameMapper`.
- Convert the 13 `styles.js` files (about 290 lines) and the inline styles in `listFieldV2.jsx` to `*.module.scss` files next to their components. Replace `useStyles()` and `classes.x` with `styles.x` in about 21 components.
- JSS `&$name` references (2) become `&.name`. Global MUI classes such as `.MuiButtonBase-root` (10 references in 6 files) become `:global(.MuiButtonBase-root)`. MUI keeps the same global class names in v5.
- Add `injectFirst` to the existing `StylesProvider`.
- Attach before and after Playwright screenshots of each page to the PR.
- Update the styles convention in `CLAUDE.md`.

## PR 3: Material-UI v4 to MUI v5 (3.2.0)

Still React 17.

- Replace `@material-ui/core`, `@material-ui/icons` and `@material-ui/lab` with `@mui/material`, `@mui/icons-material`, `@emotion/react` and `@emotion/styled`. `Alert` moved from lab into `@mui/material`.
- Run `pnpm dlx @mui/codemod v5.0.0/preset-safe src`, then review the changed props. Keep the `standard` variant look (see "Things to watch", item 6).
- `app.jsx`: replace `StylesProvider` and `createGenerateClassName` (class prefix `nssd`) with `StyledEngineProvider injectFirst`. First confirm nothing depends on the `nssd` class names.
- Attach before and after screenshots, and update `CLAUDE.md`.
- Done: v5 changed more defaults than the variants. `libs/theme.js` restores the v4 palette, grey default Buttons, and v4 Alert, Switch, Dialog and input spacing, so screenshots match v4 apart from sub-pixel text shifts. The `nssd` prefix only named JSS's generated classes; nothing depended on it. `nssd-grid-wrapper` is a literal class name and stays.

## PR 4: React 17 to 18 (3.3.0)

- `react` and `react-dom` 18. `index.js` uses `createRoot` instead of `ReactDOM.render`.
- `@testing-library/react` 16, `@testing-library/dom` 10, `@testing-library/jest-dom` 6.
- `react-redux` stays on 7.2.9, which supports React 18.
- Done, plus one fix the plan didn't foresee: both editors (V2 and the frozen V1) stopped loading a note into the form. When the note arrived they set `editValues` and cleared it in a `setTimeout(0)`. React 17 rendered each update at once, so the form read the values before the timeout fired. `createRoot` batches updates and renders later, so the timeout could clear them first. The editors now clear `editValues` only after the form sets `reloadValues` back to `false`. Jest has no editor tests; the smoke test caught it. Screenshots match master pixel for pixel.

## PR 5: react-router 5 to 7 (3.4.0)

- **Why v7:** it is the maintained line and supports React 18 and newer. Its declarative mode is the familiar v6-style API. v6 gets only fixes, and v8 needs React 19.
- Use the `react-router` package; in v7, `react-router-dom` only re-exports it.
- Code changes:
  - In 6 files, `useHistory` becomes `useNavigate`, and `useLocation` replaces `history.location`.
  - In `navTabs.jsx`, `<Switch>` and `<Route exact>` with children become `<Routes>` and `<Route element>`.
  - `HashRouter` stays, so URLs don't change.
- If a test renders the router, add a `TextEncoder` polyfill to Jest's setup.
- Done as planned. No Jest test renders the router, so no polyfill was needed. `navigate({ pathname, search })` adds the `?` to a bare `id=<id>` search, as history v4 did, so the card buttons produce the same `/#/edit-v2?id=<id>` URLs and the editors' hash parsing is unchanged. New smoke tests cover the nav icons and every Edit and Clone card button. Screenshots match master pixel for pixel. The bundle grows by about 24 KiB.

## PR 6 (optional): remove `!important` and `:global` from the SCSS

An eventual cleanup, not part of the upgrade, and not a blocker for it. It can land any time after PR 3, outside the one-at-a-time order, or be dropped. New styles already avoid both (see `CLAUDE.md`). Until this PR, existing styles keep them unchanged.

- `!important`: 2 uses, in `auth/requestTokenDialog.module.scss` (the progress spinner's size). Use the component's props instead (`CircularProgress size`).
- `:global`: 10 uses in 6 files, mostly reaching into MUI's internal class names (`.MuiButtonBase-root`, `.MuiLinearProgress-colorPrimary`, …) and the literal `nssd-grid-wrapper` class. Replace them with a module class passed through `className` (or the component's `classes` prop) on the MUI component itself, or with a theme override in `libs/theme.js`.
- Screenshots before and after must match, as in PRs 2 and 3.
- Done: no `!important` or `:global` is left in `src`. The spinner uses `size={80}`. `NavIcon`, `StandardButton`, the radio labels (`FormControlLabel` `classes.label`, in a new `journalFormRadioSelect.module.scss`), the grid wrapper and the loading bar (`classes.bar`) take module classes. The books page sets its 72px width on the `div` around `NavIcon` instead of reaching into it. `Panel`'s `Box p={3}` becomes a module class with the 6px top padding that the `.MuiBox-root` rule used to add. The literal `nssd-grid-wrapper` class is removed; nothing else used it. No theme override was needed. Screenshots match master pixel for pixel, as do the sign-in spinner's size and the loading bar's colours, measured while their requests are held open.

## Open questions

- Versions: minor bumps are proposed above. 4.0.0 for React 18 or MUI v5 is an option.
- Screenshot baselines: the smoke test could compare screenshots against saved baselines (`toHaveScreenshot`) to protect PRs 2 and 3. Baselines differ between Windows and Linux, so they would need to be generated in CI.
