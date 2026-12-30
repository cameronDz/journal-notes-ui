import * as _types from "./types";
import type { AuthAction } from "./types";
import type { AppThunk } from "../store";
import {
  authApiBaseUrl as authApiUrl,
  authApiEndpointLiveness as endpointLiveness,
  authApiEndpointToken as endpointToken,
  baseApiConfig as baseConfig,
} from "../../libs/apiConfig";
import { timing } from "../../libs/time";
import { defaultEmptyObject, defaultEmptyString } from "../../libs/defaults";

type Credentials = { password: string; username: string };

let hydrateTimer = -1;
const hydrateIntervalAmount = timing.FIVE_MINUTES;

const startLiveness = (): AuthAction => {
  return { type: _types.LIVENESS_PROBE };
};

const startRequest = (): AuthAction => {
  return { type: _types.GET_TOKEN_START };
};

const clearError = (): AppThunk<AuthAction> => {
  return (dispatch) => {
    return dispatch({ type: _types.CLEAR_ERROR });
  };
};

const clearToken = (): AppThunk<AuthAction> => {
  clearInterval(hydrateTimer);
  return (dispatch) => {
    return dispatch({ type: _types.CLEAR_TOKEN });
  };
};

const fetchToken = (
  credentials: Credentials,
  config: RequestInit = {},
): AppThunk<Promise<void>> => {
  return (dispatch) => {
    dispatch(startRequest());
    return (async () => {
      try {
        const url = `${authApiUrl}/${endpointToken}`;
        const configuration = { ...baseConfig, ...defaultEmptyObject(config) };
        const response = await window.fetch(url, {
          ...configuration,
          body: JSON.stringify(credentials),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { token?: unknown } | null = await response.json();
        const token = defaultEmptyString(data?.token);
        dispatch(hydrateToken(credentials, config));
        dispatch({ type: _types.GET_TOKEN_SUCCESS, data: token });
      } catch (error) {
        dispatch({ type: _types.GET_TOKEN_ERROR, error });
      } finally {
        dispatch({ type: _types.GET_TOKEN_COMPLETED });
      }
    })();
  };
};

const hydrateToken = (
  credentials: Credentials,
  config: RequestInit = {},
): AppThunk => {
  return (dispatch) => {
    hydrateTimer = setInterval(() => {
      return (async () => {
        try {
          const url = `${authApiUrl}/${endpointToken}`;
          const configuration = {
            ...baseConfig,
            ...defaultEmptyObject(config),
          };
          const response = await window.fetch(url, {
            ...configuration,
            body: JSON.stringify(credentials),
            headers: { "Content-Type": "application/json" },
            method: "POST",
          });
          if (!response.ok) {
            throw new Error();
          }
          const data: { token?: unknown } | null = await response.json();
          const token = defaultEmptyString(data?.token);
          dispatch({ type: _types.HYDRATE_TOKEN, data: token });
        } catch (error) {
          console.error("unable to hydrate token", error);
        } finally {
          // do nothing
        }
      })();
    }, hydrateIntervalAmount);
  };
};

const livenessCheck = (): AppThunk<Promise<void>> => {
  return (dispatch) => {
    dispatch(startLiveness());
    const url = `${authApiUrl}/${endpointLiveness}`;
    return (async () => {
      try {
        await window.fetch(url, { ...baseConfig, method: "POST" });
      } catch (err) {
        console.error("Liveness check failed", err);
      } finally {
        // do nothing
      }
    })();
  };
};

export { clearError, clearToken, fetchToken, livenessCheck };
