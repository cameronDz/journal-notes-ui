import { latestArticle } from "./latestArticle";

describe("latestArticle tests", () => {
  const older = { id: "older", createdDate: "01/01/2026" };
  const newer = { id: "newer", createdDate: "01/03/2026" };
  const undated: { id: string; createdDate?: string } = { id: "undated" };

  it("no list or an empty list, get back false", () => {
    expect(latestArticle()).toBe(false);
    expect(latestArticle(null)).toBe(false);
    expect(latestArticle([])).toBe(false);
  });

  it("gets the newest article, whatever the order", () => {
    expect(latestArticle([older, newer])).toBe(newer);
    expect(latestArticle([newer, older])).toBe(newer);
  });

  it("prefers an article with a date", () => {
    expect(latestArticle([older, undated])).toBe(older);
    expect(latestArticle([undated, older])).toBe(older);
  });

  it("without any dates, gets the last article", () => {
    const last: typeof undated = { id: "last" };
    expect(latestArticle([undated, last])).toBe(last);
  });

  it("skips null entries", () => {
    expect(latestArticle([null, null, older, null, newer, null])).toBe(newer);
  });

  it("only null entries, get back null", () => {
    expect(latestArticle([null, null])).toBeNull();
  });
});
