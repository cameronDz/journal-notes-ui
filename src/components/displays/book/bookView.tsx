import { Fragment } from "react";
import classNames from "classnames";
import { getDateDisplay } from "../../../libs/date";
import type { BookNote } from "../../../libs/types";
import BookLists from "./bookLists";
import BookTitleSection from "./bookTitleSection";
import styles from "./bookView.module.scss";

type Props = {
  isChild?: boolean;
  note?: BookNote | null;
  showFull?: boolean;
};

const BookView = ({
  isChild = false,
  note = null,
  showFull = false,
}: Props) => {
  const sessionClass = !isChild && styles.bookSessionDescription;
  return (
    !!note && (
      <Fragment>
        {!isChild && (
          <BookTitleSection
            author={note.author}
            bookDescription={note.bookDescription}
            bookSource={note.bookSource}
            pageCount={note.pageCount}
            publishDate={note.publishDate}
            publisher={note.publisher}
            title={note.title}
          />
        )}
        <div className={classNames(styles.bookSubHeaderText, sessionClass)}>
          {note.readDescription}
        </div>
        <div className={classNames(styles.bookSubText)}>
          <span>
            {!!note.readTime && <span>{note.readTime}</span>}
            {!!note.readTime && !!note.readDate && <span>, </span>}
            {!!note.readDate && <span>({getDateDisplay(note.readDate)})</span>}
            {(!!note.readTime || !!note.readDate) && <span>. </span>}
          </span>
          {!!note.startPage && !!note.endPage && (
            <span>
              <i>pages</i> {note.startPage} - {note.endPage}.
            </span>
          )}
        </div>
        {showFull && (
          <BookLists
            comments={note.comments}
            definitions={note.definitions}
            quotes={note.quotes}
            resources={note.resources}
            tags={note.tags}
          />
        )}
      </Fragment>
    )
  );
};

export type { Props };
export default BookView;
