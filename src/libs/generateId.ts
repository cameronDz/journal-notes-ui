// Generates a random RFC 4122 version 4 UUID, the format the `uuid` package
// produced for note IDs.
//
// crypto.randomUUID() only exists in secure contexts (HTTPS or localhost), so
// it is undefined when the dev server is opened by LAN IP.
// crypto.getRandomValues() works in every context, so it is the fallback.

type CryptoLike = {
  getRandomValues: (array: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>;
  randomUUID?: () => string;
};

const hex = (byte: number) => byte.toString(16).padStart(2, "0");

const uuidFromRandomValues = (cryptoApi: CryptoLike) => {
  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
  const h = Array.from(bytes, hex).join("");
  const groups = [[0, 8], [8, 12], [12, 16], [16, 20], [20]];
  return groups.map(([start, end]) => h.slice(start, end)).join("-");
};

const generateId = (cryptoApi: CryptoLike = window.crypto) => {
  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  return uuidFromRandomValues(cryptoApi);
};

export { generateId };
export type { CryptoLike };
