import { act, renderHook } from "@testing-library/react";
import { AuthProvider, useAuth } from "./authContext";
import { useAuthActions } from "./useAuthActions";
import { timing } from "../../libs/time";

const credentials = { password: "good", username: "dog" };
const loadError = new Error("failed to fetch");
const reply = (token: unknown) =>
  ({ json: async () => ({ token }), ok: true }) as Response;
const refused = { ok: false } as Response;

const renderAuth = () => {
  const { result } = renderHook(
    () => ({ ...useAuth(), ...useAuthActions(), other: useAuthActions() }),
    { wrapper: AuthProvider },
  );
  const signIn = () => act(() => result.current.fetchToken(credentials));
  return { result, signIn };
};
const waitForRefresh = () =>
  act(() => jest.advanceTimersByTimeAsync(timing.FIVE_MINUTES));

describe("useAuthActions", () => {
  let errorSpy: jest.SpyInstance;
  const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();

  beforeEach(() => {
    jest.useFakeTimers();
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockReset();
    window.fetch = fetchMock;
  });
  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("signing in sends the credentials and keeps the token", async () => {
    const { signal } = new AbortController();
    fetchMock.mockResolvedValueOnce(reply("first"));
    const { result } = renderAuth();
    await act(() => result.current.fetchToken(credentials, { signal }));

    const [url, config] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/token$/);
    expect(config).toMatchObject({ method: "POST", signal });
    expect(JSON.parse(String(config?.body))).toEqual(credentials);
    expect(result.current.token).toBe("first");
    expect(result.current.error).toBeNull();
    expect(result.current.isFetching).toBe(false);
  });

  it("a new request clears the token, and keeps the error until it ends", async () => {
    const { result, signIn } = renderAuth();
    fetchMock.mockResolvedValueOnce(reply("first"));
    await signIn();
    act(() => result.current.setError(loadError));

    let answer: (response: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    let request: Promise<void> | undefined;
    act(() => {
      request = result.current.fetchToken(credentials);
    });
    expect(result.current.isFetching).toBe(true);
    expect(result.current.token).toBeNull();
    expect(result.current.error).toBe(loadError);

    await act(async () => {
      answer(reply("second"));
      await request;
    });
    expect(result.current.isFetching).toBe(false);
    expect(result.current.token).toBe("second");
    expect(result.current.error).toBeNull();
  });

  it.each([
    ["is refused", () => Promise.resolve(refused), expect.any(Error)],
    ["has no token", () => Promise.resolve(reply("")), expect.any(Error)],
    ["fails", () => Promise.reject(loadError), loadError],
    ["fails without an error", () => Promise.reject(), "GENERAL ERROR"],
  ])("a sign-in that %s sets the error", async (_name, request, expected) => {
    fetchMock.mockImplementationOnce(request);
    const { result, signIn } = renderAuth();
    await signIn();
    expect(result.current.error).toEqual(expected);
    expect(result.current.token).toBeNull();
    expect(result.current.isFetching).toBe(false);

    await waitForRefresh();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it("the token is refreshed every 5 minutes, and a failure keeps it", async () => {
    const { result, signIn } = renderAuth();
    fetchMock.mockResolvedValueOnce(reply("first"));
    await signIn();

    fetchMock.mockResolvedValueOnce(reply("second"));
    await waitForRefresh();
    expect(result.current.token).toBe("second");

    fetchMock.mockResolvedValueOnce(refused);
    await waitForRefresh();
    expect(result.current.token).toBe("second");
    expect(result.current.error).toBeNull();
    expect(errorSpy).toHaveBeenCalledTimes(1);

    fetchMock.mockResolvedValueOnce(reply("third"));
    await waitForRefresh();
    expect(result.current.token).toBe("third");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("a refresh without a token keeps the current one", async () => {
    const { result, signIn } = renderAuth();
    fetchMock.mockResolvedValueOnce(reply("first"));
    await signIn();
    fetchMock.mockResolvedValueOnce(reply(undefined));
    await waitForRefresh();
    expect(result.current.token).toBe("first");
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("signing in again leaves one refresh timer", async () => {
    fetchMock.mockImplementation(async () => reply("any"));
    const { signIn } = renderAuth();
    await signIn();
    await signIn();
    fetchMock.mockClear();
    await waitForRefresh();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("clearToken stops the refresh, from any component", async () => {
    const { result, signIn } = renderAuth();
    fetchMock.mockResolvedValueOnce(reply("first"));
    await signIn();

    act(() => result.current.other.clearToken());
    expect(result.current.token).toBeNull();
    await waitForRefresh();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("clearToken ignores the reply of a refresh already sent", async () => {
    const { result, signIn } = renderAuth();
    fetchMock.mockResolvedValueOnce(reply("first"));
    await signIn();
    let answer: (response: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    await waitForRefresh();
    act(() => result.current.clearToken());
    await act(async () => answer(reply("second")));
    expect(result.current.token).toBeNull();
  });

  it("a failed liveness check is only logged", async () => {
    fetchMock.mockRejectedValueOnce(loadError);
    const { result } = renderAuth();
    await act(() => result.current.livenessCheck());
    expect(result.current.isLive).toBe(true);
    expect(result.current.error).toBeNull();
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("the actions keep their identity when the state changes", async () => {
    fetchMock.mockResolvedValueOnce(reply("first"));
    const { result, signIn } = renderAuth();
    const { clearError, clearToken, fetchToken, livenessCheck } =
      result.current;
    await signIn();
    expect(result.current).toMatchObject({ token: "first" });
    expect(result.current.clearError).toBe(clearError);
    expect(result.current.clearToken).toBe(clearToken);
    expect(result.current.fetchToken).toBe(fetchToken);
    expect(result.current.livenessCheck).toBe(livenessCheck);
  });
});
