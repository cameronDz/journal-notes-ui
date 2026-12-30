// Parses a URL hash such as "#/edit-v2?id=abc" into a plain object, as
// query-string's parse() did: the leading "#" is dropped and the rest is read
// as a query string, so the result is { "/edit-v2?id": "abc" }. The editors
// look IDs up with keys like "/edit-v2?id".
const parseHash = (hash: unknown): Record<string, string> => {
  const value = typeof hash === "string" ? hash.replace(/^#/, "") : "";
  return Object.fromEntries(new URLSearchParams(value));
};

export { parseHash };
