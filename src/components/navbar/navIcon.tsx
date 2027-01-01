import type { ReactNode } from "react";
import classNames from "classnames";
import { IconButton, SvgIcon } from "@mui/material";
import type { SvgIconProps } from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import styles from "./navIcon.module.scss";

type Props = {
  icon?: ReactNode;
  isCurrent?: boolean;
  isDisabled?: boolean;
  label?: string;
  name?: string;
  onClick?: ((name: string) => void) | null;
  size?: SvgIconProps["fontSize"];
};
const NavIcon = ({
  icon = null,
  isCurrent = false,
  isDisabled = false,
  name = "",
  label = name,
  onClick = null,
  size = "large",
}: Props) => {
  const handleClick = () => {
    if (!isDisabled) {
      handleFunction(onClick, name);
    }
  };
  const disabledClass = isDisabled && styles.disabledBtn;
  return (
    <div className={classNames(styles.iconWrapper, disabledClass)}>
      <IconButton
        aria-current={isCurrent ? "page" : undefined}
        className={classNames(
          styles.iconButton,
          disabledClass,
          isCurrent && styles.currentBtn,
        )}
        onClick={handleClick}
        title={label}
        size="large"
      >
        <SvgIcon fontSize={size}>{icon}</SvgIcon>
      </IconButton>
    </div>
  );
};

export type { Props };
export default NavIcon;
