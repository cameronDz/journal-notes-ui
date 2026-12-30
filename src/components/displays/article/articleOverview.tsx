import { Fragment } from "react";
import classNames from "classnames";
import { genericText, overviewText } from "../../../libs/text";
import styles from "./articleOverview.module.scss";

type Props = {
  author?: string;
  createdDate?: string;
  description?: string;
  publishDate?: string;
  publisher?: string;
  title?: string;
  url?: string;
};
const ArticleOverview = ({
  author,
  createdDate,
  description,
  publishDate,
  publisher,
  title,
  url,
}: Props) => {
  const display = publisher || url || "";
  const link = display && url ? <a href={url}>{display}</a> : display;
  const sourceDisplay = link && (
    <Fragment>
      <i>{overviewText?.source}</i>
      {genericText?.colonSpace}
      {link}
      {genericText?.period}
    </Fragment>
  );

  const publishDateDisplay = publishDate || "";
  const hasDisplay = !!sourceDisplay || !!publishDateDisplay;
  const comma = (!!author && hasDisplay && genericText?.comma) || "";
  const authorDisplay = !!author && (
    <Fragment>
      {author}
      {comma}
    </Fragment>
  );
  return (
    <Fragment>
      <div className={classNames(styles.overviewTitle)}>{title}</div>
      <div className={classNames(styles.overviewSimple)}>
        {authorDisplay} {sourceDisplay} {publishDateDisplay}
      </div>
      <div className={classNames(styles.overviewSimple)}>
        <strong>{overviewText?.resources}</strong>
        {genericText?.colonSpace}
        <i>{createdDate}</i>
      </div>
      <div className={classNames(styles.overviewDescription)}>
        {description}
      </div>
    </Fragment>
  );
};

export type { Props };
export default ArticleOverview;
