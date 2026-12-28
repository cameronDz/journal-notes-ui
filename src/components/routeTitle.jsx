import React from "react";
import classNames from "classnames";
import PropType from "prop-types";
import styles from "./routeTitle.module.scss";

const propTypes = { title: PropType.string };
const RouteTitle = ({ title }) => {
  return (
    <div className={classNames(styles.panelHeader)}>
      <h2>{title}</h2>
    </div>
  );
};

RouteTitle.propTypes = propTypes;
export default RouteTitle;
