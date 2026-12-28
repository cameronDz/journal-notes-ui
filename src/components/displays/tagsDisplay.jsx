import React, { Fragment } from "react";
import PropType from "prop-types";
import styles from "./tagsDisplay.module.scss";

const includeComma = (index, length) => {
  return length > 1 && index !== length - 1 ? ", " : "";
};

const renderTags = (tags, length) => {
  if (length <= 0) {
    return "No associated tags.";
  }
  const renderTag = (key, index) =>
    !!key && (
      <Fragment key={index}>
        {key}
        {includeComma(index, length)}
      </Fragment>
    );
  return tags.map(renderTag);
};

const propTypes = { tags: PropType.arrayOf(PropType.string) };
const TagsDisplay = ({ tags = [] }) => {
  const length = Array.isArray(tags) ? tags.length : -1;
  return (
    <p>
      <span className={styles.textBold}>Tags</span>
      <span>{": "}</span>
      <span className={styles.textItalic}>{renderTags(tags, length)}</span>
    </p>
  );
};

TagsDisplay.propTypes = propTypes;
export default TagsDisplay;
