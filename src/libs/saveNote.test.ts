import { addToIndex } from "./saveNote";

describe("addToIndex", () => {
  it("writes back entries it doesn't know, and returns only the IDs", async () => {
    const stored = ["a", null, { id: "b" }];
    const reply = { json: async () => ({ payload: { list: stored } }) };
    window.fetch = jest.fn().mockResolvedValue({ ...reply, ok: true });

    expect(await addToIndex(["c"], "token")).toEqual(["a", "c"]);
    const [, config] = jest.mocked(window.fetch).mock.calls[1];
    const body = JSON.stringify({ list: [...stored, "c"] });
    expect(config).toEqual(expect.objectContaining({ body, method: "PUT" }));
  });
});
