// createStore still works in Redux 5, but is marked deprecated in favour of
// Redux Toolkit's configureStore. Moving to Redux Toolkit is out of scope, so
// it is imported by its legacy name on purpose.
import { legacy_createStore as createStore, applyMiddleware } from "redux";
import type { Reducer } from "redux";
import { thunk } from "redux-thunk";
import type { ThunkAction, ThunkDispatch } from "redux-thunk";
import rootReducer from "./rootReducer";
import type { AuthAction } from "./auth/types";
import type { EditorAction } from "./editor/types";
import type { NotesAction } from "./notes/types";

type RootState = ReturnType<typeof rootReducer>;
type AppAction = AuthAction | EditorAction | NotesAction;
type AppDispatch = ThunkDispatch<RootState, undefined, AppAction>;
type AppThunk<R = void> = ThunkAction<R, RootState, undefined, AppAction>;

const configureStore = () => {
  // combineReducers infers a preloaded state only from reducers that accept any
  // action (UnknownAction); typed by their own unions, ours give it `never`.
  // No preloaded state is passed, so the reducer is typed without one.
  return createStore(
    rootReducer as unknown as Reducer<RootState, AppAction>,
    applyMiddleware(thunk),
  );
};

export { configureStore };
export type { AppAction, AppDispatch, AppThunk, RootState };
