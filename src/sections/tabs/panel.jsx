import React from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { Box, Typography } from "@mui/material";
import styles from "./panel.module.scss";

const propTypes = { children: PropType.node };
const Panel = ({ children, ...other }) => {
  return (
    <Typography component="div" {...other}>
      <Box className={classNames(styles.box)}>{children}</Box>
    </Typography>
  );
};

Panel.propTypes = propTypes;
export default Panel;
