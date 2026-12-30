import type { Reducer } from "redux";
import * as _types from "./types";
import type { AuthAction } from "./types";

type AuthState = {
  isFetching: boolean;
  isLive: boolean;
  error: unknown;
  token: string | null;
};

const initialState: AuthState = {
  isFetching: false,
  isLive: false,
  error: null,
  token: null,
};

// @ts-expect-error -- the {} fallback for a null state gives newState a partial
// type. Redux never passes null, and the default argument covers undefined.
const reducer: Reducer<AuthState, AuthAction> = (
  state = initialState,
  // @ts-expect-error -- Redux always passes an action, so the null default is
  // never used.
  action = null,
) => {
  let newState;
  switch (action?.type) {
    case _types.GET_TOKEN_START:
      newState = { ...(state ? state : {}) };
      newState.isFetching = true;
      newState.token = null;
      break;
    case _types.GET_TOKEN_SUCCESS:
      newState = { ...(state ? state : {}) };
      newState.error = null;
      newState.token = action.data;
      break;
    case _types.GET_TOKEN_ERROR:
      newState = { ...(state ? state : {}) };
      newState.error = action.error || "GENERAL ERROR";
      newState.token = null;
      break;
    case _types.GET_TOKEN_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isFetching = false;
      break;

    case _types.CLEAR_ERROR:
      newState = { ...(state ? state : {}) };
      newState.error = null;
      break;
    case _types.CLEAR_TOKEN:
      newState = { ...(state ? state : {}) };
      newState.token = null;
      break;
    case _types.LIVENESS_PROBE:
      newState = { ...(state ? state : {}) };
      newState.isLive = true;
      break;
    case _types.HYDRATE_TOKEN:
      newState = { ...(state ? state : {}) };
      newState.token = action.data;
      break;

    default:
      newState = { ...state };
  }
  return newState;
};

export default reducer;
