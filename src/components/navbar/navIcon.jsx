import React from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { IconButton, SvgIcon } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import styles from "./navIcon.module.scss";

const propTypes = {
  icon: PropType.element,
  isDisabled: PropType.bool,
  name: PropType.string,
  onClick: PropType.func,
  size: PropType.string,
};
const NavIcon = ({
  icon = null,
  isDisabled = false,
  name = "",
  onClick = null,
  size = "large",
}) => {
  const handleClick = () => {
    if (!isDisabled) {
      handleFunction(onClick, name);
    }
  };
  const disabledClass = isDisabled && styles.disabledBtn;
  return (
    <div className={classNames(styles.iconWrapper, disabledClass)}>
      <IconButton
        className={classNames(styles.iconButton, disabledClass)}
        onClick={handleClick}
        title={name}
        size="large"
      >
        <SvgIcon fontSize={size}>{icon}</SvgIcon>
      </IconButton>
    </div>
  );
};

NavIcon.propTypes = propTypes;
export default NavIcon;
