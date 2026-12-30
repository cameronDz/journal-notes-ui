import { Fragment } from "react";
import classNames from "classnames";
import { getDateDisplay } from "../../../libs/date";
import styles from "./bookTitleSection.module.scss";

type Props = {
  author?: string;
  bookDescription?: string;
  bookSource?: string;
  pageCount?: string;
  publishDate?: string;
  publisher?: string;
  title?: string;
};
const BookTitleSection = ({
  author = "",
  bookDescription = "",
  bookSource = "",
  pageCount = "",
  publishDate = "",
  publisher = "",
  title = "",
}: Props) => {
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

export type { Props };
export default BookTitleSection;
