import React from "react";
import classNames from "classnames";
import _packageDetails from "../../../package.json";
import styles from "./appFooter.module.scss";

const AppFooter = () => {
  const name = _packageDetails?.author?.name || "";
  const version = _packageDetails?.version || "";
  const versionDisplay = version ? `v${version}` : "";
  return (
    <div className={classNames(styles.appFooterWrapper)}>
      {name} &copy; 2023 {versionDisplay}
    </div>
  );
};

export default AppFooter;
