import { useCallback } from "react";
import { useAuth } from "./authContext";
import {
  authApiBaseUrl as authApiUrl,
  authApiEndpointLiveness as endpointLiveness,
  authApiEndpointToken as endpointToken,
  baseApiConfig as baseConfig,
} from "../../libs/apiConfig";
import { defaultEmptyObject, defaultEmptyString } from "../../libs/defaults";
import { timing } from "../../libs/time";

type Credentials = { password: string; username: string };

// Shared by every component that calls useAuthActions.
let hydrateTimer = -1;
const hydrateIntervalAmount = timing.FIVE_MINUTES;

const requestToken = async (credentials: Credentials, config: RequestInit) => {
  const response = await window.fetch(`${authApiUrl}/${endpointToken}`, {
    ...baseConfig,
    ...defaultEmptyObject(config),
    body: JSON.stringify(credentials),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  if (!response.ok) {
    throw new Error();
  }
  const data: { token?: unknown } | null = await response.json();
  const token = defaultEmptyString(data?.token);
  if (!token) {
    throw new Error("The reply has no token");
  }
  return token;
};

const useAuthActions = () => {
  const { setError, setIsFetching, setIsLive, setToken } = useAuth();

  const clearError = useCallback(() => setError(null), [setError]);

  const clearToken = useCallback(() => {
    clearInterval(hydrateTimer);
    setToken(null);
  }, [setToken]);

  const hydrateToken = useCallback(
    (credentials: Credentials, config: RequestInit) => {
      hydrateTimer = setInterval(async () => {
        try {
          setToken(await requestToken(credentials, config));
        } catch (error) {
          console.error("unable to hydrate token", error);
        }
      }, hydrateIntervalAmount);
    },
    [setToken],
  );

  const fetchToken = useCallback(
    async (credentials: Credentials, config: RequestInit = {}) => {
      clearInterval(hydrateTimer);
      setIsFetching(true);
      setToken(null);
      try {
        const token = await requestToken(credentials, config);
        hydrateToken(credentials, config);
        setError(null);
        setToken(token);
      } catch (error) {
        setError(error || "GENERAL ERROR");
        setToken(null);
      } finally {
        setIsFetching(false);
      }
    },
    [hydrateToken, setError, setIsFetching, setToken],
  );

  const livenessCheck = useCallback(async () => {
    setIsLive(true);
    try {
      const url = `${authApiUrl}/${endpointLiveness}`;
      await window.fetch(url, { ...baseConfig, method: "POST" });
    } catch (error) {
      console.error("Liveness check failed", error);
    }
  }, [setIsLive]);

  return { clearError, clearToken, fetchToken, livenessCheck };
};

export { useAuthActions };
