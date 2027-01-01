import { findPage } from "./pages";

describe("findPage tests", () => {
  it.each([
    ["/", "home"],
    ["/home", "home"],
    ["/create-v2", "create-v2"],
    ["/nope", undefined],
  ])("%s gives %s", (pathname, name) => {
    expect(findPage(pathname)?.name).toBe(name);
  });
});
