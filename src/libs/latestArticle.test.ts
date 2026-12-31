import { latestArticle } from "./latestArticle";

describe("# latestArticle tests", () => {
  const older = { id: "older", createdDate: "01/01/2026" };
  const newer = { id: "newer", createdDate: "01/03/2026" };
  const undated: { id: string; createdDate?: string } = { id: "undated" };

  it("## 01 - no list or an empty list, get back false", () => {
    expect(latestArticle()).toBe(false);
    expect(latestArticle(null)).toBe(false);
    expect(latestArticle([])).toBe(false);
  });

  it("## 02 - gets the newest article, whatever the order", () => {
    expect(latestArticle([older, newer])).toBe(newer);
    expect(latestArticle([newer, older])).toBe(newer);
  });

  it("## 03 - prefers an article with a date", () => {
    expect(latestArticle([older, undated])).toBe(older);
    expect(latestArticle([undated, older])).toBe(older);
  });

  it("## 04 - skips null entries", () => {
    expect(latestArticle([null, null, older, null, newer, null])).toBe(newer);
  });

  it("## 05 - only null entries, get back null", () => {
    expect(latestArticle([null, null])).toBeNull();
  });
});
