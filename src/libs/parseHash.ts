// "#/edit-v2?id=abc" gives { "/edit-v2?id": "abc" }: the key includes the path.
const parseHash = (hash: unknown): Record<string, string> => {
  const value = typeof hash === "string" ? hash.replace(/^#/, "") : "";
  return Object.fromEntries(new URLSearchParams(value));
};

export { parseHash };
