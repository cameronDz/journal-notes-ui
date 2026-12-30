export const CLEAR_ERROR = "CLEAR_ERROR";
export const CLEAR_TOKEN = "CLEAR_TOKEN";

export const GET_TOKEN_COMPLETED = "GET_TOKEN_COMPLETED";
export const GET_TOKEN_ERROR = "GET_TOKEN_ERROR";
export const GET_TOKEN_SUCCESS = "GET_TOKEN_SUCCESS";
export const GET_TOKEN_START = "GET_TOKEN_START";

export const HYDRATE_TOKEN = "HYDRATE_TOKEN";
export const LIVENESS_PROBE = "LIVENESS_PROBE";

export type AuthAction =
  | { type: typeof CLEAR_ERROR }
  | { type: typeof CLEAR_TOKEN }
  | { type: typeof GET_TOKEN_COMPLETED }
  | { type: typeof GET_TOKEN_ERROR; error: unknown }
  | { type: typeof GET_TOKEN_SUCCESS; data: string }
  | { type: typeof GET_TOKEN_START }
  | { type: typeof HYDRATE_TOKEN; data: string }
  | { type: typeof LIVENESS_PROBE };
