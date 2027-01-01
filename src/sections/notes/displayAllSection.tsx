import { useMemo, useState, Fragment } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { Grid } from "@mui/material";

import StandardButton from "../../components/standardButton";
import { FilterSortOrder, FilterTagSelector } from "../../components/filters";
import { ArticleCard } from "../../components/displays/article";
import { BookCard } from "../../components/displays/book";
import { generateTagsFromList } from "../../libs/generateTagList";
import { journalTypes } from "../../libs/types";
import type { Note } from "../../libs/types";
import * as _sorts from "../../libs/sorts";
import type { SortableNote } from "../../libs/sorts";
import { useAuth } from "../../state/auth/authContext";
import { useNotes } from "../../state/notes/notesContext";
import styles from "./displayAllSection.module.scss";

type SortFunction = (a: SortableNote, b: SortableNote) => number;

const orderTypes = {
  createdDate: "createdDate",
  publishedDate: "publishedDate",
  title: "title",
};

const batchSize = 50;

type Props = { pageName?: string };
const DisplayAllSection = ({ pageName = "" }: Props) => {
  const isUserSecured = !!useAuth().token;
  const { isLoadingIndex, isLoadingNotes, notes } = useNotes();
  const navigate = useNavigate();

  const [checkedCreatedDate, setCheckedCreatedDate] = useState(true);
  const [checkedPublishDate, setCheckedPublishDate] = useState(true);
  const [checkedTitle, setCheckedTitle] = useState(true);
  const [filterTagAvailable, setFilterTagAvailable] = useState<string[]>([]);
  const [filterTagSelected, setFilterTagSelected] = useState<string[]>([]);
  const [orderType, setOrderType] = useState(orderTypes.createdDate);
  const [prevNotes, setPrevNotes] = useState(notes);
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(batchSize);

  const listKey = JSON.stringify([
    pageName,
    orderType,
    checkedCreatedDate,
    checkedPublishDate,
    checkedTitle,
    tagsFilter,
  ]);
  const [prevListKey, setPrevListKey] = useState(listKey);

  const isLoading = isLoadingIndex || isLoadingNotes;
  const tagsAvailable = useMemo(() => generateTagsFromList(notes), [notes]);

  if (notes !== prevNotes) {
    setPrevNotes(notes);
    setTagsFilter([]);
  }

  if (listKey !== prevListKey) {
    setPrevListKey(listKey);
    setVisibleCount(batchSize);
  }

  const getSortFunction = (): SortFunction => {
    if (orderType === orderTypes.title) {
      return checkedTitle ? _sorts.sortByTitle : _sorts.sortByReverseTitle;
    }
    if (orderType === orderTypes.publishedDate) {
      return checkedPublishDate
        ? _sorts.sortByPublishDate
        : _sorts.sortByReversePublishDate;
    }
    return checkedCreatedDate
      ? _sorts.sortByCreatedDate
      : _sorts.sortByReverseCreatedDate;
  };

  const filterFunction = (article: Note) => {
    let isPassingFilter = !!article;
    if (!!isPassingFilter && tagsFilter.length !== 0) {
      if (Array.isArray(article.tags)) {
        const { length } = tagsFilter;
        for (let idx = 0; idx < length; idx++) {
          if (
            !!tagsFilter[idx] &&
            article.tags.indexOf(tagsFilter[idx]) === -1
          ) {
            isPassingFilter = false;
            break;
          }
        }
      } else {
        isPassingFilter = false;
      }
    }
    return isPassingFilter;
  };

  const handleChangeOrderType = (event: ChangeEvent<HTMLInputElement>) => {
    const newType = event.target.value as keyof typeof orderTypes;
    setOrderType(orderTypes[newType]);
  };

  const handleChangeChecked = (value = "") => {
    if (value === "checkedTitle") {
      setCheckedTitle(!checkedTitle);
    } else if (value === "checkedCreatedDate") {
      setCheckedCreatedDate(!checkedCreatedDate);
    } else if (value === "checkedPublishDate") {
      setCheckedPublishDate(!checkedPublishDate);
    }
  };

  const handleChangeAvailableFilter = (value: string) => {
    setFilterTagAvailable([value || ""]);
  };

  const handleChangeSelectFilter = (value: string) => {
    setFilterTagSelected([value || ""]);
  };

  const handleClickAddCurrentAvailableFilter = () => {
    if (filterTagAvailable[0]) {
      const filters = [...tagsFilter, filterTagAvailable[0]];
      setTagsFilter([...new Set(filters)].sort());
      setFilterTagAvailable([]);
    }
  };

  const handleClickV2Btn = (data: { id?: string } = {}, type = "") => {
    const id = data.id || "";
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = type === "clone" ? "/create-v2" : "/edit-v2";
      navigate({ pathname, search });
    }
  };

  const handleClickRemoveCurrentSelectedFilter = () => {
    if (filterTagSelected[0]) {
      setTagsFilter([
        ...tagsFilter.filter((tag) => tag !== filterTagSelected[0]),
      ]);
      setFilterTagSelected([]);
    }
  };

  const handleTagButtonClick = (name: string) => {
    if (name === "add") {
      handleClickAddCurrentAvailableFilter();
    } else if (name === "remove") {
      handleClickRemoveCurrentSelectedFilter();
    }
  };

  const handleTagSelectChange = (value: string, name: string) => {
    if (name === "add") {
      handleChangeAvailableFilter(value);
    } else if (name === "remove") {
      handleChangeSelectFilter(value);
    }
  };

  const listedNotes =
    !isLoading && Array.isArray(notes)
      ? notes.filter(filterFunction).sort(getSortFunction())
      : [];
  const isView = pageName === "view";
  const minHeight = isView ? "120px" : null;
  const filterGridClass = `${styles.filterGridWrapper} ${
    isLoading && styles.filterLoadingWrapper
  } ${!isLoading && styles.filterLoadedWrapper}`;
  return (
    <Fragment>
      <Grid container spacing={0}>
        {pageName !== "view" && (
          <Grid
            className={filterGridClass}
            size={{
              sm: 12,
            }}
          >
            <Grid container spacing={0}>
              <Grid
                size={{
                  xs: 12,
                  sm: 12,
                  md: 5,
                }}
              >
                <FilterSortOrder
                  checkedCreatedDate={checkedCreatedDate}
                  checkedPublishDate={checkedPublishDate}
                  checkedTitle={checkedTitle}
                  isLoading={isLoading}
                  onOrderChange={handleChangeChecked}
                  onTypeChange={handleChangeOrderType}
                  orderType={orderType}
                />
              </Grid>
              <Grid
                size={{
                  xs: 12,
                  sm: 12,
                  md: 7,
                }}
              >
                <FilterTagSelector
                  filterTagAvailable={filterTagAvailable}
                  filterTagSelected={filterTagSelected}
                  onButtonClick={handleTagButtonClick}
                  onSelectChange={handleTagSelectChange}
                  tagsAvailable={tagsAvailable}
                  tagsFilter={tagsFilter}
                />
              </Grid>
            </Grid>
          </Grid>
        )}
        {listedNotes.slice(0, visibleCount).map((note) => {
          return (
            !!note && (
              <Fragment key={note.id}>
                {
                  <Grid
                    size={{
                      sm: 12,
                      md: isView ? 12 : 6,
                    }}
                  >
                    {note.journalType === journalTypes.BOOK && (
                      <BookCard
                        isClonableV2={isUserSecured}
                        isEditableV2={isUserSecured}
                        minHeight={minHeight}
                        noteData={note}
                        onClickCloneV2={() => handleClickV2Btn(note, "clone")}
                        onClickEditV2={() => handleClickV2Btn(note, "edit")}
                      />
                    )}
                    {note.journalType !== journalTypes.BOOK && (
                      <ArticleCard
                        articleData={note}
                        isEditableV2={isUserSecured}
                        minHeight={minHeight}
                        onClickEditV2={() => handleClickV2Btn(note, "edit")}
                      />
                    )}
                  </Grid>
                }
              </Fragment>
            )
          );
        })}
      </Grid>
      {listedNotes.length > visibleCount && (
        <div className={styles.showMore}>
          <p>
            Showing {visibleCount.toLocaleString()} of{" "}
            {listedNotes.length.toLocaleString()} notes
          </p>
          <StandardButton
            label="Show more"
            onClick={() => setVisibleCount((prev) => prev + batchSize)}
          />
        </div>
      )}
    </Fragment>
  );
};

export type { Props };
export default DisplayAllSection;
