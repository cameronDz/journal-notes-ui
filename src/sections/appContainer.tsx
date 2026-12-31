import { useEffect, useState, Fragment } from "react";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import classNames from "classnames";
import { useEditor } from "../state/editor/editorContext";
import { useEditorActions } from "../state/editor/useEditorActions";
import { useNotes } from "../state/notes/notesContext";
import { useNotesActions } from "../state/notes/useNotesActions";
import type { RootState } from "../state/store";
import { AppFooter } from "../components/footer";
import { LeftNavBar } from "../components/navbar";
import UnlistedNotesAlert from "../components/unlistedNotesAlert";
import { NavTabs } from "./tabs";
import { RequestTokenDialog } from "../auth";
import styles from "./appContainer.module.scss";

let abortCtrlFetchAll: AbortController | null = null;
type Props = ConnectedProps<typeof connector>;
const AppContainer = ({ isUserSecured }: Props) => {
  const { isSaving, unlistedNotes } = useEditor();
  const { clearUnlistedNotes, listUnlistedNotes } = useEditorActions();
  const { isLoadedAll, isLoadingIndex, isLoadingNotes } = useNotes();
  const { fetchArticles } = useNotesActions();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const isLoading = isLoadedAll || isLoadingIndex || isLoadingNotes;

  useEffect(() => {
    abortCtrlFetchAll?.abort();
    abortCtrlFetchAll = new AbortController();
    const config = { limit: true, signal: abortCtrlFetchAll.signal };
    fetchArticles(config);
  }, [fetchArticles]);

  const handleLoadAll = () => {
    abortCtrlFetchAll?.abort();
    abortCtrlFetchAll = new AbortController();
    const config = { signal: abortCtrlFetchAll.signal };
    fetchArticles(config);
  };

  const handleIconClick = (name: string) => {
    const path = `/${name}`;
    if (name === "load-all") {
      handleLoadAll();
    } else if (name !== "sign-in") {
      if (location.pathname !== path) {
        navigate(path);
      }
    } else {
      setIsOpen(true);
    }
  };

  return (
    <Fragment>
      <div className={classNames(styles.appWrapper)}>
        <div className={classNames(styles.appNavBarWrapper)}>
          <LeftNavBar onClick={handleIconClick} isDisabled={isLoading} />
        </div>
        <div className={classNames(styles.appContentOuterWrapper)}>
          <div className={classNames(styles.appContentInnerWrapper)}>
            <div className={classNames(styles.appHeaderBarWrapper)}></div>
            <NavTabs />
          </div>
        </div>
        <div className={classNames(styles.appFooter)}>
          <AppFooter />
        </div>
      </div>
      <UnlistedNotesAlert
        isRetryDisabled={isSaving}
        isUserSecured={isUserSecured}
        notes={unlistedNotes}
        onDismiss={clearUnlistedNotes}
        onRetry={listUnlistedNotes}
      />
      <RequestTokenDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Fragment>
  );
};

const mapStateToProps = (state: RootState) => ({
  isUserSecured: !!state.auth.token,
});
const connector = connect(mapStateToProps, {});
export type { Props };
export default connector(AppContainer);
