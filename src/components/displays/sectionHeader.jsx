import React from "react";
import PropType from "prop-types";
import styles from "./sectionHeader.module.scss";

const propTypes = { title: PropType.string };
const SectionHeader = ({ title }) => {
  return (
    <div className={styles.headerContainer}>
      {!!title && <span className={styles.textTitle}>{title}</span>}
    </div>
  );
};

SectionHeader.propTypes = propTypes;
export default SectionHeader;
