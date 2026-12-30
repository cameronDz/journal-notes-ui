import type { MouseEvent } from "react";
import classNames from "classnames";
import { Button as MuiButton } from "@mui/material";
import type { ButtonProps } from "@mui/material";
import { handleFunction } from "../libs/eventUtil";
import styles from "./standardButton.module.scss";

type Props = {
  disabled?: boolean;
  isFat?: boolean;
  label?: string;
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | null;
  title?: string;
  variant?: ButtonProps["variant"];
};
const StandardButton = ({
  disabled = false,
  isFat = false,
  label = "",
  onClick = null,
  title = "",
  variant = "outlined",
}: Props) => {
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

export type { Props };
export default StandardButton;
