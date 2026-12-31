import { Fragment } from "react";
import { useNavigate } from "react-router";
import classNames from "classnames";
import { ArticleCard } from "../../components/displays/article";
import { BookCard } from "../../components/displays/book";
import RouteTitle from "../../components/routeTitle";
import { latestArticle } from "../../libs/latestArticle";
import { landingText } from "../../libs/text";
import { journalTypes } from "../../libs/types";
import { useAuth } from "../../state/auth/authContext";
import { useNotes } from "../../state/notes/notesContext";
import styles from "./landingSection.module.scss";

type Props = { title?: string };
const LandingSection = ({ title = "" }: Props) => {
  const isUserSecured = !!useAuth().token;
  const { errorIndex, errorNotes, isLoadingIndex, isLoadingNotes, notes } =
    useNotes();
  const navigate = useNavigate();
  const isLoading = isLoadingIndex || isLoadingNotes;

  const handleClickV2Btn = (data: { id?: string } = {}, type = "") => {
    const id = data?.id || "";
    if (!!id && ["clone", "edit"].indexOf(type) > -1) {
      const search = `id=${id}`;
      const pathname = type === "clone" ? "/create-v2" : "/edit-v2";
      navigate({ pathname, search });
    }
  };

  let text = landingText.textNoArticles;
  if (isLoading) {
    text = landingText.loading;
  } else if (errorIndex || errorNotes) {
    text = landingText.loadFailed;
  }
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
                isClonableV2={isUserSecured}
                isEditableV2={isUserSecured}
                noteData={note}
                onClickCloneV2={() => handleClickV2Btn(note, "clone")}
                onClickEditV2={() => handleClickV2Btn(note, "edit")}
              />
            )}
            {note.journalType !== journalTypes.BOOK && (
              <ArticleCard
                articleData={note}
                isEditableV2={isUserSecured}
                onClickEditV2={() => handleClickV2Btn(note, "edit")}
              />
            )}
          </Fragment>
        )}
      </div>
    </Fragment>
  );
};

export type { Props };
export default LandingSection;
