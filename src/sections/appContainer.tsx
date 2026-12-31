import { useEffect, useState, Fragment } from "react";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import classNames from "classnames";
import { clearUnlistedNotes, listUnlistedNotes } from "../state/editor/actions";
import { fetchArticles } from "../state/notes/actions";
import type { RootState } from "../state/store";
import { AppFooter } from "../components/footer";
import { LeftNavBar } from "../components/navbar";
import UnlistedNotesAlert from "../components/unlistedNotesAlert";
import { NavTabs } from "./tabs";
import { handleFunction } from "../libs/eventUtil";
import { RequestTokenDialog } from "../auth";
import styles from "./appContainer.module.scss";

let abortCtrlFetchAll: AbortController | null = null;
type Props = ConnectedProps<typeof connector>;
const AppContainer = ({
  dismissUnlistedNotes,
  // @ts-expect-error -- connect always passes getAllNotes, so the null default
  // is never used.
  getAllNotes = null,
  isLoadedAll = false,
  isLoadingNoteIndex = false,
  isLoadingNoteNotes = false,
  isSavingNote,
  isUserSecured,
  retryUnlistedNotes,
  unlistedNotes,
}: Props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const isLoading = isLoadedAll || isLoadingNoteIndex || isLoadingNoteNotes;

  useEffect(() => {
    abortCtrlFetchAll?.abort();
    abortCtrlFetchAll = new AbortController();
    const config = { limit: true, signal: abortCtrlFetchAll.signal };
    handleFunction(getAllNotes, config);
  }, [getAllNotes]);

  const handleLoadAll = () => {
    abortCtrlFetchAll?.abort();
    abortCtrlFetchAll = new AbortController();
    const config = { signal: abortCtrlFetchAll.signal };
    handleFunction(getAllNotes, config);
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
        isRetryDisabled={isSavingNote}
        isUserSecured={isUserSecured}
        notes={unlistedNotes}
        onDismiss={dismissUnlistedNotes}
        onRetry={retryUnlistedNotes}
      />
      <RequestTokenDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Fragment>
  );
};

const mapStateToProps = (state: RootState) => ({
  isLoadedAll: state.notes.isLoadedAll,
  isLoadingNoteIndex: state.notes.isLoadingIndex,
  isLoadingNoteNotes: state.notes.isLoadingNotes,
  isSavingNote: state.editor.isSaving,
  isUserSecured: !!state.auth.token,
  unlistedNotes: state.editor.unlistedNotes,
});
const mapDispatchToProps = {
  dismissUnlistedNotes: clearUnlistedNotes,
  getAllNotes: fetchArticles,
  retryUnlistedNotes: listUnlistedNotes,
};
const connector = connect(mapStateToProps, mapDispatchToProps);
export type { Props };
export default connector(AppContainer);
