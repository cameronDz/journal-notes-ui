import React from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { Button as MuiButton } from "@mui/material";
import { handleFunction } from "../libs/eventUtil";
import styles from "./standardButton.module.scss";

const propTypes = {
  disabled: PropType.bool,
  isFat: PropType.bool,
  label: PropType.string,
  onClick: PropType.func,
  title: PropType.string,
  variant: PropType.string,
};
const StandardButton = ({
  disabled = false,
  isFat = false,
  label = "",
  onClick = null,
  title = "",
  variant = "outlined",
}) => {
  return (
    <div className={classNames(styles.stdBtnRoot)}>
      <MuiButton
        className={classNames(isFat && styles.fatBtn)}
        disabled={disabled}
        onClick={(event) => handleFunction(onClick, event)}
        title={title}
        variant={variant}
      >
        {label}
      </MuiButton>
    </div>
  );
};

StandardButton.propTypes = propTypes;
export default StandardButton;
