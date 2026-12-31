import { fireEvent, render, screen } from "@testing-library/react";
import ListFieldV2 from "./listFieldV2";

describe("# ListFieldV2 tests", () => {
  const field = () => screen.getByLabelText("Tags");
  const button = (name: string) => screen.getByRole("button", { name });
  const type = (value: string) =>
    fireEvent.change(field(), { target: { value } });

  it("## 01 - Add is enabled while typing, and adds the text", () => {
    const onUpdate = jest.fn();
    render(<ListFieldV2 items={["one"]} label="Tags" onUpdate={onUpdate} />);
    expect(button("Add New Tags")).toBeDisabled();
    type("two");
    expect(button("Add New Tags")).toBeEnabled();
    fireEvent.click(button("Add New Tags"));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith(["one", "two"]);
    expect(field()).toHaveValue("");
    expect(button("Add New Tags")).toBeDisabled();
  });

  it("## 02 - Update replaces the selected item's text", () => {
    const onUpdate = jest.fn();
    render(<ListFieldV2 items={["one"]} label="Tags" onUpdate={onUpdate} />);
    fireEvent.click(button("1. one"));
    expect(field()).toHaveValue("one");
    type("changed");
    fireEvent.click(button("Update Tags"));
    expect(onUpdate).toHaveBeenCalledWith(["changed"]);
  });

  it("## 03 - the field's options apply while typing", () => {
    const options = { isTrimmed: true, isWhitespaceReplaced: true };
    render(<ListFieldV2 label="Tags" options={options} />);
    type(" two words ");
    expect(field()).toHaveValue("two-words");
  });
});
