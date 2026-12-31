# Plan: replace Redux with React context

Move the three Redux slices (`src/state/`) to React context, one slice per PR, then remove `redux`, `react-redux` and `redux-thunk`. No PR changes what the app does.

## Status

| PR  | Step                               | Version | Status    |
| --- | ---------------------------------- | ------- | --------- |
| 1   | `editor` slice, and this plan      | 4.5.4   | In review |
| 2   | `notes` slice                      |         | To do     |
| 3   | `auth` slice, and Redux is removed |         | To do     |

Each PR starts after the one before it is merged. The PR that finishes a step updates this table.

## Design

Each slice has two files in `src/state/<slice>/`:

- **`<slice>Context.tsx`** holds the state and nothing else: a `use<Slice>Store` hook with one `useState` per field, whose memoized result (values and setters) is the context's value. It exports `<Slice>Provider` and `use<Slice>()`, which throws outside its provider.
- **`use<Slice>Actions.ts`** holds the logic: a hook that reads the setters from `use<Slice>()` and returns the actions (requests included).

There is one context per slice because every component that reads a context re-renders when its value changes. The providers wrap the app in `app.tsx`, above the router, so the state survives navigation.

`useReducer` isn't used: each action sets one or two independent fields, and React batches the setters.

### Rules

- **Wrap every action in `useCallback`.** Some are effect dependencies: `appContainer` would load the notes in a loop if `fetchArticles` changed on each render.
- **Keep shared values out of the action hooks.** Each component that calls one gets its own `useState` and `useRef`. Shared state belongs in the provider, and `hydrateTimer` stays at module level.
- **After an `await`, update from the previous value** (`setNotes((prev) => ...)`). A value read before it may be out of date. This replaces `getState()`.
- **Read the token when the action starts**, as the thunks do.

## Order

Editor actions use the token and update the notes; `auth` and `notes` use no other slice. A context hook can read Redux, but a thunk can't read context, so `editor` goes first and no bridge from context to Redux is needed.

## Steps

### PR 1: `editor`

- Add `editorContext.tsx` and `useEditorActions.ts`. Delete the slice's `actions.ts`, `reducer.ts`, `types.ts` and `types.test.ts`, and take it out of `rootReducer.ts` and `store.ts`.
- `EditorProvider` goes inside the Redux `Provider`.
- `editorSectionV2`, `navTabs` and `appContainer` read the editor's state from `useEditor()`, and keep `connect` for the other slices.
- Temporary: `useEditorActions` reads the token and the notes with `useStore`, and updates the notes with `useDispatch`.

### PR 2: `notes`

- Add `notesContext.tsx` and `useNotesActions.ts`. `NotesProvider` goes outside `EditorProvider`.
- `useEditorActions` uses `setNotes` and `setIndex` in place of `refreshNotes` and `refreshIndex`. Only the token still comes from Redux.
- `appContainer`, `navTabs`, `landingSection`, `displayAllSection` and `bookSection` read `useNotes()`.
- Keep `defaultUniqueArray` where the reducer applies it, and what `notes/actions.test.ts` checks about aborted loads. That test moves to `renderHook`, and `displayAllSection.test.tsx` no longer dispatches to a store.

### PR 3: `auth`, and remove Redux

- Add `authContext.tsx` and `useAuthActions.ts`. `AuthProvider` goes outside the other two.
- Replace the remaining `connect`s. `useEditorActions` reads the token from `useAuth()`.
- Remove `store.ts`, `rootReducer.ts`, the Redux `Provider` and the three packages.
- Rewrite the Redux parts of `CLAUDE.md`, remove the item from `BACKLOG.md`, and delete this plan.

## Checks for each PR

`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm run build:prod` and `pnpm run test:smoke`. Record the size of `bundle.js` in the changelog. The editor's tests render the whole app against a fake API, so they should pass without changes.

## Afterwards

`note`, `isLoadingNote` and `errorLoadNote` are only about the note being opened, so they could move into the editor page. `navTabs` reads `isLoadingNote` for the progress bar, which has to be solved first. This goes to `BACKLOG.md` when the plan ends.
