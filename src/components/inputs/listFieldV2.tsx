import { Fragment, useState } from "react";
import classNames from "classnames";
import { Button as MuiButton } from "@mui/material";
import StandardButton from "../standardButton";
import SimpleTextField from "./simpleTextField";
import { defaultDuplicateArray, defaultUniqueArray } from "../../libs/defaults";
import { handleFunction } from "../../libs/eventUtil";
import { inputTypes } from "../../libs/types";
import type { InputType, ListOptions } from "../../libs/types";
import styles from "./listFieldV2.module.scss";

// A simple list holds strings. With an elementName, each item is an entry
// such as { createDate, comment }.
type ListItem =
  | string
  | {
      createDate?: Date | string;
      [elementName: string]: Date | string | undefined;
    };

type Props = {
  elementName?: string;
  inputType?: InputType | null;
  isDisabled?: boolean;
  items?: ListItem[] | null;
  label?: string;
  name?: string;
  // Called while an entry that isn't added yet is typed.
  onDraftChange?: (() => void) | null;
  onUpdate?: ((items: ListItem[]) => void) | null;
  options?: ListOptions;
};

const ListFieldV2 = ({
  elementName = "",
  inputType = null,
  isDisabled = false,
  items = [],
  label = "",
  name = "",
  onDraftChange = null,
  onUpdate = null,
  options = {},
}: Props) => {
  const safeItems = Array.isArray(items) ? items : [];
  const [display, setDisplay] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const textInputType =
    inputType === inputTypes.TEXT_AREA_LIST
      ? inputTypes.TEXT_AREA
      : inputTypes.TEXT_FIELD;

  // The list got shorter, for example because the form was reset.
  if (selectedIndex !== null && selectedIndex >= safeItems.length) {
    setSelectedIndex(null);
    setDisplay("");
  }

  const getItemValue = (item: ListItem): string =>
    // @ts-expect-error -- with an elementName the items are entries, else strings
    elementName ? item?.[elementName] || "" : item;

  const handleDraftChange = (draft: string) => {
    setDisplay(draft);
    handleFunction(onDraftChange);
  };

  const handleSelect = (index: number) => {
    setSelectedIndex(index);
    setDisplay(getItemValue(safeItems[index]));
  };

  const handleAdd = () => {
    let clone = defaultDuplicateArray(safeItems);
    if (elementName) {
      clone.push({ createDate: new Date(), [elementName]: display });
    } else {
      clone.push(display);
      if (options?.isUniqueSimpleList) {
        clone = defaultUniqueArray(clone);
      }
    }
    handleFunction(onUpdate, clone);
    setDisplay("");
    setSelectedIndex(null);
  };

  const handleUpdate = () => {
    if (selectedIndex === null) {
      return;
    }
    const clone = defaultDuplicateArray(safeItems);
    clone[selectedIndex] = elementName
      ? // @ts-expect-error -- with an elementName the items are entries, else strings
        { ...clone[selectedIndex], [elementName]: display }
      : display;
    handleFunction(onUpdate, clone);
    setDisplay("");
    setSelectedIndex(null);
  };

  const handleRemove = () => {
    if (selectedIndex === null) {
      return;
    }
    const clone = defaultDuplicateArray(safeItems);
    clone.splice(selectedIndex, 1);
    handleFunction(onUpdate, clone);
    setDisplay("");
    setSelectedIndex(null);
  };

  const hasDisplay = !!display;
  return (
    <Fragment>
      {safeItems.length > 0 && (
        <div className={styles.itemList}>
          {safeItems.map((item, index) => (
            <MuiButton
              className={classNames(styles.itemRoot)}
              disabled={isDisabled}
              fullWidth
              // eslint-disable-next-line @eslint-react/no-array-index-key -- items have no id, and the same text can be listed twice
              key={`${index}-${getItemValue(item)}`}
              onClick={() => handleSelect(index)}
              title={selectedIndex === index ? "Selected item" : "Select item"}
              variant={selectedIndex === index ? "contained" : "text"}
            >
              {`${index + 1}. ${getItemValue(item)}`}
            </MuiButton>
          ))}
        </div>
      )}
      <SimpleTextField
        inputType={textInputType}
        isDisabled={isDisabled}
        label={label}
        name={name}
        onUpdate={handleDraftChange}
        options={options}
        value={display}
      />
      <StandardButton
        disabled={isDisabled || !hasDisplay || selectedIndex !== null}
        label={`Add New ${label}`}
        onClick={handleAdd}
        variant="text"
      />
      <StandardButton
        disabled={isDisabled || !hasDisplay || selectedIndex === null}
        label={`Update ${label}`}
        onClick={handleUpdate}
        variant="text"
      />
      <StandardButton
        disabled={isDisabled || selectedIndex === null}
        label={`Remove ${label}`}
        onClick={handleRemove}
        variant="text"
      />
    </Fragment>
  );
};

export type { ListItem, Props };
export default ListFieldV2;
