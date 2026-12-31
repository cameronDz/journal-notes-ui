import { useEffect, useState } from "react";
import classNames from "classnames";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Grid, LinearProgress } from "@mui/material";
import { BookSection } from "../books";
import { EditorSectionV2 } from "../editor";
import { LandingSection } from "../landing";
import { DisplayAllSection } from "../notes";
import Panel from "./panel";
import type { RootState } from "../../state/store";
import styles from "./navTabs.module.scss";

const pages = [
  {
    name: "home",
    title: "Notes Overview",
    index: 0,
  },
  {
    name: "view",
    title: "Notes List",
    index: 1,
  },
  {
    name: "search",
    title: "Notes Card with Filters",
    index: 2,
  },
  {
    name: "books",
    title: "Note Review - Books",
    index: 3,
  },
  {
    name: "create-v2",
    title: "Note Review Creator (V2)",
    index: 4,
  },
  {
    name: "edit-v2",
    title: "Note Review Editor (V2)",
    index: 5,
  },
];

// Paths of the removed V1 editor, so that saved links keep working.
const legacyPaths = {
  "/clone": "/create-v2",
  "/create": "/create-v2",
  "/edit": "/edit-v2",
};

const Redirect = ({ to }: { to: string }) => {
  const { search } = useLocation();
  return <Navigate replace to={{ pathname: to, search }} />;
};

type Props = ConnectedProps<typeof connector>;
const NavTabs = ({
  isLoadingEditIndex = false,
  isLoadingEditNote = false,
  isLoadingNoteIndex = false,
  isLoadingNoteNotes = false,
  isSavingNote = false,
}: Props) => {
  const { pathname, search } = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  // The editor reads the note's ID only when it mounts, so a new address needs a
  // new editor. Without the key, React would keep the previous note in the form.
  const editorKey = `${pathname}${search}`;

  useEffect(() => {
    const isLoadEdit = isLoadingEditIndex || isLoadingEditNote;
    const isLoadNote = isLoadingNoteIndex || isLoadingNoteNotes;
    setIsLoading(isLoadEdit || isLoadNote || isSavingNote);
  }, [
    isLoadingEditIndex,
    isLoadingEditNote,
    isLoadingNoteIndex,
    isLoadingNoteNotes,
    isSavingNote,
  ]);

  return (
    <div className={classNames(styles.contentRoot)}>
      <div className={classNames(styles.contentTop)}>
        {isLoading && (
          <LinearProgress
            className={classNames(styles.contentLoader)}
            classes={{ bar: styles.contentLoaderBar }}
          />
        )}
      </div>
      <Grid className={classNames(styles.gridWrapper)} container spacing={0}>
        <Grid
          size={{
            xs: 12,
            sm: 12,
          }}
        >
          <Panel>
            <Routes>
              <Route
                path="/"
                element={<LandingSection title={pages[0].title} />}
              />
              <Route
                path={`/${pages[0].name}`}
                element={<LandingSection title={pages[0].title} />}
              />
              <Route
                path={`/${pages[1].name}`}
                element={
                  <DisplayAllSection
                    pageName={pages[1].name}
                    title={pages[1].title}
                  />
                }
              />
              <Route
                path={`/${pages[2].name}`}
                element={
                  <DisplayAllSection
                    pageName={pages[2].name}
                    title={pages[2].title}
                  />
                }
              />
              <Route
                path={`/${pages[3].name}`}
                element={<BookSection pageTitle={pages[3].title} />}
              />
              <Route
                path={`/${pages[4].name}`}
                element={
                  <EditorSectionV2
                    key={editorKey}
                    isNew={true}
                    pageTitle={pages[4].title}
                  />
                }
              />
              <Route
                path={`/${pages[5].name}`}
                element={
                  <EditorSectionV2
                    key={editorKey}
                    isNew={false}
                    pageTitle={pages[5].title}
                  />
                }
              />
              {Object.entries(legacyPaths).map(([path, to]) => (
                <Route key={path} path={path} element={<Redirect to={to} />} />
              ))}
            </Routes>
          </Panel>
        </Grid>
      </Grid>
    </div>
  );
};

const mapStateToProps = (state: RootState) => ({
  // @ts-expect-error -- the editor state has no isLoadingIndex, so this is
  // always undefined (BACKLOG.md).
  isLoadingEditIndex: state.editor.isLoadingIndex as boolean | undefined,
  isLoadingEditNote: state.editor.isLoadingNote,
  isLoadingNoteIndex: state.notes.isLoadingIndex,
  isLoadingNoteNotes: state.notes.isLoadingNotes,
  isSavingNote: state.editor.isSaving,
});
const connector = connect(mapStateToProps);
export type { Props };
export default connector(NavTabs);
