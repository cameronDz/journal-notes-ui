// Redux deprecates createStore in favour of Redux Toolkit, which is out of
// scope, so it is imported by its legacy name.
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
  // combineReducers infers a preloaded state of `never` from our typed actions.
  // None is passed, so the reducer is typed without one.
  return createStore(
    rootReducer as unknown as Reducer<RootState, AppAction>,
    applyMiddleware(thunk),
  );
};

export { configureStore };
export type { AppAction, AppDispatch, AppThunk, RootState };
