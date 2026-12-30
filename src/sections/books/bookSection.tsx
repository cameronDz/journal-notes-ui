import { Fragment, useEffect, useState } from "react";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { useNavigate } from "react-router";
import classNames from "classnames";
import { FormControlLabel, Switch } from "@mui/material";
import RouteTitle from "../../components/routeTitle";
import { BookCard, BookTitleSection } from "../../components/displays/book";
import { NavIcon } from "../../components/navbar";
import { sortByCreatedDate as sortFunc } from "../../libs/sorts";
import type { BookNote, Note } from "../../libs/types";
import type { RootState } from "../../state/store";
import {
  ArrowDropDown as DownArrow,
  ArrowDropUp as UpArrow,
} from "@mui/icons-material";
import styles from "./bookSection.module.scss";

type BookMeta = Pick<
  BookNote,
  | "author"
  | "bookDescription"
  | "bookId"
  | "bookSource"
  | "pageCount"
  | "publisher"
  | "title"
> & { entryIds: string[]; id: string };
type OwnProps = { pageTitle?: string };
type Props = ConnectedProps<typeof connector> & OwnProps;
const BookSection = ({
  isLoading = false,
  isUserSecured = false,
  notes = [],
  pageTitle = "",
}: Props) => {
  const navigate = useNavigate();
  const [expandEntry, setExpandEntry] = useState<Record<string, boolean>>({});
  const [meta, setMeta] = useState<Record<string, BookMeta>>({});
  const [showEntry, setShowEntry] = useState(true);
  const [showResources, setShowResources] = useState(false);
  const updatedNotesKeys: Record<string, boolean> = {};

  useEffect(() => {
    const clonedNotes: Note[] = JSON.parse(JSON.stringify(notes || [])).sort(
      sortFunc,
    );
    const metaData: Record<string, BookMeta> = {};
    const open: Record<string, boolean> = {};
    const length = clonedNotes?.length || 0;
    for (let idx = 0; idx < length; idx++) {
      if (clonedNotes[idx].journalType === "BOOK") {
        const {
          author,
          bookId,
          bookDescription,
          bookSource,
          id,
          pageCount,
          publisher,
          title,
          // A BOOK note, checked above: tsc doesn't narrow clonedNotes[idx]
          // by a `let` index.
        } = clonedNotes[idx] as BookNote;
        if (bookId) {
          if (!metaData[bookId]) {
            metaData[bookId] = {
              author,
              bookDescription,
              bookId,
              bookSource,
              entryIds: [],
              id: bookId,
              pageCount,
              publisher,
              title,
            };
            open[bookId] = false;
          }
          metaData[bookId].entryIds.push(id);
        }
      }
    }
    setMeta(metaData);
    setExpandEntry(open);
  }, [notes]);

  const handleClickCardBtn = (id: string, type = "") => {
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = `/${type}`;
      navigate({ pathname, search });
    }
  };

  const handleClickCardBtnV2 = (id: string, type = "") => {
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = type === "clone" ? "/create-v2" : "/edit-v2";
      navigate({ pathname, search });
    }
  };

  const handleClickShowEntries = (id: string) => {
    const open = { ...expandEntry };
    open[id] = !open[id];
    setExpandEntry(open);
  };

  const handleClickToggleDisplay = () => {
    setShowEntry((prev) => !prev);
    setShowResources((prev) => !prev);
  };
  const bookTitleWrapperClass = `${styles.inlineBlock} ${styles.overflowXHidden}`;

  return (
    <section>
      <RouteTitle title={pageTitle} />
      <section>
        <h4 className={classNames(styles.inlineBlock, styles.marginR12)}>
          Total Books:
        </h4>
        <span className={classNames(styles.inlineBlock)}>
          {Object.keys(meta).length || "0"}
        </span>
        <div className={classNames(styles.inlineBlock, styles.margin12)}>
          <FormControlLabel
            className={classNames(styles.padding2)}
            control={
              <Switch
                checked={showEntry}
                color="primary"
                onChange={handleClickToggleDisplay}
              />
            }
            disabled={isLoading}
            label={`Showing ${showEntry ? "entries" : "resources"}`}
          />
        </div>
      </section>
      {Object.keys(meta).map((bookId) => {
        const entries = meta[bookId].entryIds.length || 0;
        const isChild = entries > 1;
        return (
          <section key={bookId} className={classNames(styles.paddingB6)}>
            <div className={classNames(styles.flex)}>
              <div className={classNames(styles.inlineBlock, styles.margin12)}>
                <div className={classNames(styles.block, styles.width72)}>
                  {`Notes: ${entries}`}
                </div>
                <div className={classNames(styles.block, styles.width72)}>
                  <NavIcon
                    icon={expandEntry[bookId] ? <UpArrow /> : <DownArrow />}
                    name={expandEntry[bookId] ? "expand" : "collapse"}
                    onClick={() => handleClickShowEntries(bookId)}
                  />
                </div>
              </div>
              <div className={bookTitleWrapperClass}>
                <BookTitleSection
                  author={meta[bookId].author}
                  bookDescription={meta[bookId].bookDescription}
                  bookSource={meta[bookId].bookSource}
                  pageCount={meta[bookId].pageCount}
                  // @ts-expect-error -- meta never copies publishDate, so it
                  // is always undefined (docs/known-bugs.md).
                  publishDate={meta[bookId].publishDate}
                  publisher={meta[bookId].publisher}
                  title={meta[bookId].title}
                />
              </div>
            </div>
            {expandEntry[bookId] && showResources && (
              <ul>
                {meta[bookId].entryIds.map((id) => {
                  // entryIds holds the ids of BOOK notes in notes.
                  const data = notes.find((note) => {
                    return note.id === id;
                  }) as BookNote;
                  return data.resources?.map((res, idx) => {
                    // @ts-expect-error -- resource entries have no id, so the
                    // key is always the index (docs/known-bugs.md).
                    return <li key={res.id || idx}>{res.resource}</li>;
                  });
                })}
              </ul>
            )}
            {expandEntry[bookId] &&
              showEntry &&
              meta[bookId].entryIds.map((id) => {
                const data = notes.find((note) => {
                  return note.id === id;
                }) as BookNote;
                return (
                  <Fragment key={id}>
                    <BookCard
                      hasBorder={true}
                      isButtonMisc={
                        !updatedNotesKeys[id] &&
                        isUserSecured &&
                        data.bookId !== meta[bookId].bookId
                      }
                      isChild={isChild}
                      isClonable={isUserSecured}
                      isClonableV2={isUserSecured}
                      isEditable={isUserSecured}
                      isEditableV2={isUserSecured}
                      noteData={data}
                      onClickClone={() => handleClickCardBtn(id, "clone")}
                      onClickCloneV2={() => handleClickCardBtnV2(id, "clone")}
                      onClickEdit={() => handleClickCardBtn(id, "edit")}
                      onClickEditV2={() => handleClickCardBtnV2(id, "edit")}
                    />
                  </Fragment>
                );
              })}
          </section>
        );
      })}
    </section>
  );
};

const mapStateToProps = (state: RootState) => ({
  isLoading: !!state.notes.isLoadingIndex || !!state.notes.isLoadingNotes,
  isUserSecured: !!state.auth.token,
  notes: state.notes.notes,
});
const mapDispatchToProps = {};
const connector = connect(mapStateToProps, mapDispatchToProps);
export type { Props };
export default connector(BookSection);
