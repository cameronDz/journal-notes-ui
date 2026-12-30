import { generateId } from "./generateId";
import type { CryptoLike } from "./generateId";

const uuidV4Pattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Like an insecure context (plain http on a LAN IP): no randomUUID.
const insecureCrypto: CryptoLike = {
  getRandomValues: (array) => window.crypto.getRandomValues(array),
};

describe("# generateId tests", () => {
  it("## 01 - uses crypto.randomUUID when it exists", () => {
    const cryptoApi = {
      randomUUID: jest.fn(() => "from-random-uuid"),
      getRandomValues: jest.fn(),
    };
    expect(generateId(cryptoApi)).toBe("from-random-uuid");
    expect(cryptoApi.randomUUID).toHaveBeenCalledTimes(1);
    expect(cryptoApi.getRandomValues).not.toHaveBeenCalled();
  });

  it("## 02 - falls back to getRandomValues without randomUUID", () => {
    const getRandomValues = jest.fn(insecureCrypto.getRandomValues);
    const id = generateId({ getRandomValues });
    expect(getRandomValues).toHaveBeenCalledTimes(1);
    expect(id).toMatch(uuidV4Pattern);
  });

  it("## 03 - fallback sets the version and variant bits", () => {
    const allOnes: CryptoLike = {
      getRandomValues: (array) => array.fill(0xff),
    };
    const allZeros: CryptoLike = {
      getRandomValues: (array) => array.fill(0x00),
    };
    expect(generateId(allOnes)).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    expect(generateId(allZeros)).toBe("00000000-0000-4000-8000-000000000000");
  });

  it("## 04 - fallback ids are unique", () => {
    const ids = new Set();
    for (let i = 0; i < 1000; i++) {
      ids.add(generateId(insecureCrypto));
    }
    expect(ids.size).toBe(1000);
  });

  it("## 05 - real randomUUID output matches the same format", () => {
    expect(generateId(window.crypto)).toMatch(uuidV4Pattern);
  });
});
