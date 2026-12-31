import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";

const useAuthStore = () => {
  const [error, setError] = useState<unknown>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  return useMemo(
    () => ({
      error,
      isFetching,
      isLive,
      setError,
      setIsFetching,
      setIsLive,
      setToken,
      token,
    }),
    [error, isFetching, isLive, token],
  );
};

const AuthContext = createContext<ReturnType<typeof useAuthStore> | null>(null);

type Props = { children: ReactNode };
const AuthProvider = ({ children }: Props) => {
  const auth = useAuthStore();
  return <AuthContext value={auth}>{children}</AuthContext>;
};

const useAuth = () => {
  const auth = use(AuthContext);
  if (!auth) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return auth;
};

export { AuthProvider, useAuth };
export type { Props };
