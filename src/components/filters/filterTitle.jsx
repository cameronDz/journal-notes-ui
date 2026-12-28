import React from "react";
import classNames from "classnames";
import PropType from "prop-types";
import styles from "./filterTitle.module.scss";

const propTypes = { title: PropType.string };
const FilterTitle = ({ title }) => {
  return (
    !!title && (
      <div className={classNames(styles.filterTitleHeader)}>{title}</div>
    )
  );
};

FilterTitle.propTypes = propTypes;
export default FilterTitle;
