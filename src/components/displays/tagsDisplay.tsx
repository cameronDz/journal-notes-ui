import { Fragment } from "react";
import styles from "./tagsDisplay.module.scss";

const includeComma = (index: number, length: number) => {
  return length > 1 && index !== length - 1 ? ", " : "";
};

const renderTags = (tags: readonly string[], length: number) => {
  if (length <= 0) {
    return "No associated tags.";
  }
  const renderTag = (key: string, index: number) =>
    !!key && (
      <Fragment key={index}>
        {key}
        {includeComma(index, length)}
      </Fragment>
    );
  return tags.map(renderTag);
};

type Props = { tags?: readonly string[] };
const TagsDisplay = ({ tags = [] }: Props) => {
  const length = Array.isArray(tags) ? tags.length : -1;
  return (
    <p>
      <span className={styles.textBold}>Tags</span>
      <span>{": "}</span>
      <span className={styles.textItalic}>{renderTags(tags, length)}</span>
    </p>
  );
};

export type { Props };
export default TagsDisplay;
