import React, { Fragment } from "react";
import PropType from "prop-types";
import { FormControlLabel, Radio } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import styles from "./journalFormRadioSelect.module.scss";

const propTypes = {
  availableTypes: PropType.array,
  currentType: PropType.any,
  isDisabled: PropType.bool,
  onTypeChange: PropType.func,
};

const JournalFormRadioSelect = ({
  availableTypes,
  currentType,
  isDisabled,
  onTypeChange,
}) => {
  const buttons = [];
  const length = availableTypes?.length || 0;
  for (let idx = 0; idx < length; idx++) {
    if (availableTypes[idx]) {
      const label = availableTypes[idx].replace(/_/g, " ");
      const button = (
        <FormControlLabel
          classes={{ label: styles.label }}
          control={
            <Radio
              checked={currentType === availableTypes[idx]}
              color="primary"
              disabled={isDisabled}
              onChange={(event) => handleFunction(onTypeChange, event)}
              value={availableTypes[idx]}
            />
          }
          key={availableTypes[idx]}
          label={label}
          labelPlacement="top"
        />
      );
      buttons.push(button);
    }
  }
  return <Fragment>{buttons}</Fragment>;
};
JournalFormRadioSelect.propTypes = propTypes;
export default JournalFormRadioSelect;
