import { useEffect, useState, Fragment } from "react";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { useNavigate } from "react-router";
import classNames from "classnames";
import { ArticleCard } from "../../components/displays/article";
import { BookCard } from "../../components/displays/book";
import RouteTitle from "../../components/routeTitle";
import { latestArticle } from "../../libs/latestArticle";
import { landingText } from "../../libs/text";
import { journalTypes } from "../../libs/types";
import type { RootState } from "../../state/store";
import styles from "./landingSection.module.scss";

type OwnProps = { title?: string };
type Props = ConnectedProps<typeof connector> & OwnProps;
const LandingSection = ({
  isLoadingIndex = false,
  isLoadingNotes = false,
  isUserSecured = false,
  notes = [],
  title = "",
}: Props) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(isLoadingIndex || isLoadingNotes);
  }, [isLoadingIndex, isLoadingNotes]);

  const handleClickBtn = (data: { id?: string } = {}, type = "") => {
    const id = data?.id || "";
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = `/${type}`;
      navigate({ pathname, search });
    }
  };

  const handleClickV2Btn = (data: { id?: string } = {}, type = "") => {
    const id = data?.id || "";
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = type === "clone" ? "/create-v2" : "/edit-v2";
      navigate({ pathname, search });
    }
  };

  const text = isLoading ? landingText.loading : landingText.textNoArticles;
  const note = latestArticle(notes);
  return (
    <Fragment>
      <RouteTitle title={title} />
      <div>{landingText.textOverview}</div>
      <div>
        {(isLoading || !note) && (
          <span className={classNames(styles.simpleLandingText)}>{text}</span>
        )}
        {!isLoading && !!note && (
          <Fragment>
            {note.journalType === journalTypes.BOOK && (
              <BookCard
                isClonable={isUserSecured}
                isClonableV2={isUserSecured}
                isEditable={isUserSecured}
                isEditableV2={isUserSecured}
                noteData={note}
                onClickClone={() => handleClickBtn(note, "clone")}
                onClickCloneV2={() => handleClickV2Btn(note, "clone")}
                onClickEdit={() => handleClickBtn(note, "edit")}
                onClickEditV2={() => handleClickV2Btn(note, "edit")}
              />
            )}
            {note.journalType !== journalTypes.BOOK && (
              <ArticleCard
                articleData={note}
                isEditable={isUserSecured}
                isEditableV2={isUserSecured}
                onClickEdit={() => handleClickBtn(note, "edit")}
                onClickEditV2={() => handleClickV2Btn(note, "edit")}
              />
            )}
          </Fragment>
        )}
      </div>
    </Fragment>
  );
};

const mapStateToProps = (state: RootState) => ({
  isLoadingIndex: state.notes.isLoadingIndex,
  isLoadingNotes: state.notes.isLoadingNotes,
  isUserSecured: !!state.auth.token,
  notes: state.notes.notes,
});
const connector = connect(mapStateToProps, {});
export type { Props };
export default connector(LandingSection);
