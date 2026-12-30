import { Fragment } from "react";
import type { ChangeEvent } from "react";
import { FormControlLabel, Radio } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import type { JournalType } from "../../libs/types";
import styles from "./journalFormRadioSelect.module.scss";

type Props = {
  availableTypes: JournalType[];
  currentType?: JournalType;
  isDisabled?: boolean;
  onTypeChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

const JournalFormRadioSelect = ({
  availableTypes,
  currentType,
  isDisabled,
  onTypeChange,
}: Props) => {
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
export type { Props };
export default JournalFormRadioSelect;
