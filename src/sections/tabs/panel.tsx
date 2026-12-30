import classNames from "classnames";
import { Box, Typography } from "@mui/material";
import type { TypographyProps } from "@mui/material";
import styles from "./panel.module.scss";

type Props = TypographyProps;
const Panel = ({ children, ...other }: Props) => {
  return (
    <Typography component="div" {...other}>
      <Box className={classNames(styles.box)}>{children}</Box>
    </Typography>
  );
};

export type { Props };
export default Panel;
