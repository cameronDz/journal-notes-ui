import React, { Fragment } from "react";
import classNames from "classnames";
import PropType from "prop-types";
import { getDateDisplay } from "../../../libs/date";
import styles from "./bookTitleSection.module.scss";

const propTypes = {
  author: PropType.string,
  bookDescription: PropType.string,
  bookSource: PropType.string,
  pageCount: PropType.string,
  publishDate: PropType.string,
  publisher: PropType.string,
  title: PropType.string,
};
const BookTitleSection = ({
  author = "",
  bookDescription = "",
  bookSource = "",
  pageCount = "",
  publishDate = "",
  publisher = "",
  title = "",
}) => {
  return (
    <Fragment>
      {!!title && (
        <div>
          <span className={classNames(styles.bookHeaderText)}>{title}</span>
          <span>{`. ${author}`}</span>
        </div>
      )}
      {!!bookDescription && (
        <div className={classNames(styles.bookSubHeaderText)}>
          {bookDescription}
        </div>
      )}
      <div className={classNames(styles.bookSubText)}>
        {!!bookSource && <span>{bookSource}</span>}
        {!!bookSource && !!pageCount && <span> </span>}
        {!!pageCount && <span>({pageCount} pgs)</span>}
        {(!!bookSource || !!pageCount) && <span>. </span>}
        {!!publisher && <span>{publisher}</span>}
        {!!publisher && !!publishDate && <span>, </span>}
        {!!publishDate && <span>{getDateDisplay(publishDate)}</span>}
        {(!!publisher || !!publishDate) && <span>.</span>}
      </div>
    </Fragment>
  );
};

BookTitleSection.propTypes = propTypes;
export default BookTitleSection;
