import React, { Fragment, useEffect, useState } from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { Button as MuiButton } from "@mui/material";
import StandardButton from "../standardButton";
import SimpleTextField from "./simpleTextField";
import { defaultDuplicateArray, defaultUniqueArray } from "../../libs/defaults";
import { handleFunction } from "../../libs/eventUtil";
import { inputTypes } from "../../libs/types";
import styles from "./listFieldV2.module.scss";

const propTypes = {
  elementName: PropType.string,
  inputType: PropType.oneOf(Object.values(inputTypes)),
  isDisabled: PropType.bool,
  items: PropType.arrayOf(PropType.any),
  label: PropType.string,
  name: PropType.string,
  onUpdate: PropType.func,
  options: PropType.object,
};

const ListFieldV2 = ({
  elementName = "",
  inputType = null,
  isDisabled = false,
  items = [],
  label = "",
  name = "",
  onUpdate = null,
  options = {},
}) => {
  const safeItems = Array.isArray(items) ? items : [];
  const [display, setDisplay] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const textInputType =
    inputType === inputTypes.TEXT_AREA_LIST
      ? inputTypes.TEXT_AREA
      : inputTypes.TEXT_FIELD;

  useEffect(() => {
    if (selectedIndex !== null && selectedIndex >= safeItems.length) {
      setSelectedIndex(null);
      setDisplay("");
    }
  }, [safeItems.length, selectedIndex]);

  const getItemValue = (item) =>
    elementName ? item?.[elementName] || "" : item;

  const handleSelect = (index) => {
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
      ? { ...clone[selectedIndex], [elementName]: display }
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
        onUpdate={setDisplay}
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

ListFieldV2.propTypes = propTypes;
export default ListFieldV2;
