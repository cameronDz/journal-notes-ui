import { useCallback, useEffect, useState, Fragment } from "react";
import { useLocation, useNavigate } from "react-router";
import classNames from "classnames";
import { useAuth } from "../state/auth/authContext";
import { useEditor } from "../state/editor/editorContext";
import { useEditorActions } from "../state/editor/useEditorActions";
import { useNotes } from "../state/notes/notesContext";
import { useNotesActions } from "../state/notes/useNotesActions";
import { AppFooter } from "../components/footer";
import { AppHeader } from "../components/header";
import { LeftNavBar } from "../components/navbar";
import RetryAlert from "../components/retryAlert";
import UnlistedNotesAlert from "../components/unlistedNotesAlert";
import { findPage, NavTabs } from "./tabs";
import { RequestTokenDialog } from "../auth";
import styles from "./appContainer.module.scss";

let abortCtrlFetchAll: AbortController | null = null;
const AppContainer = () => {
  const isUserSecured = !!useAuth().token;
  const { isSaving, unlistedNotes } = useEditor();
  const { clearUnlistedNotes, listUnlistedNotes } = useEditorActions();
  const {
    errorIndex,
    errorNotes,
    isLoadedAll,
    isLoadingIndex,
    isLoadingNotes,
  } = useNotes();
  const { fetchArticles } = useNotesActions();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLimited, setIsLimited] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const isLoading = isLoadingIndex || isLoadingNotes;
  const page = findPage(location.pathname);

  const loadNotes = useCallback(
    (limit: boolean) => {
      abortCtrlFetchAll?.abort();
      abortCtrlFetchAll = new AbortController();
      fetchArticles({ limit, signal: abortCtrlFetchAll.signal });
    },
    [fetchArticles],
  );

  useEffect(() => {
    loadNotes(true);
  }, [loadNotes]);

  const handleLoadAll = () => {
    setIsLimited(false);
    loadNotes(false);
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
          <LeftNavBar
            currentName={page?.name}
            onClick={handleIconClick}
            isDisabled={isLoadedAll || isLoading}
          />
        </div>
        <div className={classNames(styles.appContentOuterWrapper)}>
          <div className={classNames(styles.appContentInnerWrapper)}>
            <AppHeader isSignedIn={isUserSecured} title={page?.title} />
            {!isLoading && !!(errorIndex || errorNotes) && (
              <RetryAlert onRetry={() => loadNotes(isLimited)}>
                {errorIndex
                  ? "Couldn't load the list of notes."
                  : "Some notes couldn't be loaded, so they may be missing here."}
              </RetryAlert>
            )}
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

export default AppContainer;
