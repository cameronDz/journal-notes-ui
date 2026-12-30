# Journal Notes UI

Write and browse notes on articles, books, podcasts and other media. A single-page React app, live at https://cameronDz.github.io/journal-notes-ui/.

The app has no backend of its own. It signs in through an auth API that issues JWTs, and reads and writes notes, one JSON document each plus an index of their IDs, through a storage API. Both are separate services, configured in `src/libs/apiConfig.ts`.

## Development

Needs Node 24 and pnpm 12 (other package managers are refused).

```bash
pnpm install
pnpm start             # dev server with hot reload on http://localhost:8080
pnpm typecheck         # tsc
pnpm test              # Jest
pnpm run build:prod    # production bundle in dist/
pnpm run test:smoke    # Playwright smoke test of dist/ in installed Chrome
pnpm lint              # ESLint
```

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) type-checks, tests, builds and smoke-tests every pull request and every push to `master`. Pushes to `master` then deploy `dist/` to GitHub Pages.

## Docs

- [CHANGELOG.md](CHANGELOG.md): every release.
- [BACKLOG.md](BACKLOG.md): known bugs and planned work.
- [docs/quick-wins-plan.md](docs/quick-wins-plan.md): the small fixes to do next.
- [CLAUDE.md](CLAUDE.md): architecture, conventions and workflow.
