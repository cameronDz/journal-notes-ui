import { render, screen } from "@testing-library/react";
import TagsDisplay from "./tagsDisplay";

describe("TagsDisplay tests", () => {
  it("has not tags, show not content", async () => {
    render(<TagsDisplay />);
    const expected = "No associated tags.";
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });

  it("empty tags array, show not content", async () => {
    const tags: string[] = [];
    render(<TagsDisplay tags={tags} />);
    const expected = "No associated tags.";
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });

  it("single tag in array, shows tag", async () => {
    const tags = ["dogs"];
    render(<TagsDisplay tags={tags} />);
    const expected = "dogs";
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });

  it("multiple tags in array, shows comma separated tags", async () => {
    const tags = ["dogs", "pets", "doggos"];
    render(<TagsDisplay tags={tags} />);
    const expected = "dogs, pets, doggos";
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });
});
