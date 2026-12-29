import React, { Fragment } from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { Button, FormControl, InputLabel, Select } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import styles from "./filterTagList.module.scss";

const propTypes = {
  disabled: PropType.bool,
  id: PropType.string,
  labelButton: PropType.string,
  labelList: PropType.string,
  onButtonClick: PropType.func,
  onSelectChange: PropType.func,
  tagsCurrent: PropType.array,
  tagsSelectable: PropType.array,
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
}) => {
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

FilterTagList.propTypes = propTypes;
export default FilterTagList;
