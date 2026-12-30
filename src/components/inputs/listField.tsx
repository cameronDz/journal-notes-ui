import { useState, Fragment } from "react";
import StandardButton from "../standardButton";
import SimpleTextField from "./simpleTextField";
import { defaultDuplicateArray, defaultUniqueArray } from "../../libs/defaults";
import { handleFunction } from "../../libs/eventUtil";
import { inputTypes } from "../../libs/types";
import type { InputType, ListOptions } from "../../libs/types";
import type { ListItem } from "./listFieldV2";

type Props = {
  elementName?: string;
  inputType?: InputType | null;
  isDisabled?: boolean;
  items?: ListItem[] | null;
  label?: string;
  name?: string;
  onUpdate?: ((items: ListItem[]) => void) | null;
  options?: ListOptions;
};

const ListField = ({
  elementName = "",
  inputType = null,
  isDisabled = false,
  items = [],
  label = "",
  name = "",
  onUpdate = null,
  options = {},
}: Props) => {
  const [display, setDisplay] = useState("");

  const handleAdd = () => {
    let clone = defaultDuplicateArray(items);
    if (elementName) {
      const data: Record<string, string | Date> = { createDate: new Date() };
      data[elementName] = display;
      clone.push(data);
    } else {
      clone.push(display);
      if (options?.isUniqueSimpleList) {
        clone = defaultUniqueArray(clone);
      }
    }
    handleFunction(onUpdate, clone);
    setDisplay("");
  };

  const handleRemove = async () => {
    let newDisplay = "";
    if (!display) {
      const clone = Array.isArray(items) ? [...items] : [];
      const removedElement = clone.pop();
      // @ts-expect-error -- Remove is disabled while the list is empty, and with an elementName the items are entries, else strings
      newDisplay = elementName ? removedElement[elementName] : removedElement;
      handleFunction(onUpdate, clone);
    } else {
      await navigator.clipboard.writeText(display);
    }
    setDisplay(newDisplay);
  };

  const textFields: (InputType | null)[] = [
    inputTypes.TEXT_FIELD_LIST,
    inputTypes.TEXT_AREA_LIST,
  ];
  return (
    <Fragment>
      {textFields.indexOf(inputType) > -1 && (
        <SimpleTextField
          inputType={
            inputType === inputTypes.TEXT_AREA_LIST
              ? inputTypes.TEXT_AREA
              : inputTypes.TEXT_FIELD
          }
          isDisabled={isDisabled}
          label={label}
          name={name}
          onUpdate={(event) => setDisplay(event)}
          options={options}
          value={display}
        />
      )}
      <StandardButton
        disabled={isDisabled || !display}
        label={`Add ${label}`}
        onClick={handleAdd}
        variant="text"
      />
      <StandardButton
        disabled={isDisabled || (!display && !items?.length)}
        label={`${display ? "Clear" : "Remove"} ${label}`}
        onClick={handleRemove}
        variant="text"
      />
    </Fragment>
  );
};

export type { Props };
export default ListField;
