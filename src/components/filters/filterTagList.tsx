import { Fragment } from "react";
import type { MouseEvent } from "react";
import classNames from "classnames";
import { Button, FormControl, InputLabel, Select } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import styles from "./filterTagList.module.scss";

type Props = {
  disabled?: boolean;
  id?: string;
  labelButton?: string;
  labelList?: string;
  onButtonClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | null;
  onSelectChange?: ((event: SelectChangeEvent<string[]>) => void) | null;
  tagsCurrent?: string[];
  tagsSelectable?: string[];
};
const FilterTagList = ({
  disabled = true,
  id = "",
  labelButton = "",
  labelList = "",
  onButtonClick = null,
  onSelectChange = null,
  tagsCurrent = [],
  tagsSelectable = [],
}: Props) => {
  return (
    <Fragment>
      <FormControl
        className={classNames(styles.tagFormControl)}
        variant="standard"
      >
        <InputLabel shrink htmlFor={id}>
          {labelList}
        </InputLabel>
        <Select
          className={classNames(styles.tagSelect)}
          inputProps={{ id }}
          multiple
          native
          onChange={(event) => handleFunction(onSelectChange, event)}
          value={tagsCurrent}
        >
          {Array.isArray(tagsSelectable) &&
            tagsSelectable.map((tag) => {
              return (
                !!tag && (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                )
              );
            })}
        </Select>
        <Button
          className={classNames(styles.tagButton)}
          color="primary"
          disabled={disabled}
          onClick={(event) => handleFunction(onButtonClick, event)}
          variant="outlined"
        >
          {labelButton}
        </Button>
      </FormControl>
    </Fragment>
  );
};

export type { Props };
export default FilterTagList;
