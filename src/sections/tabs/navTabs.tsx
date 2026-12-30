import { useEffect, useState } from "react";
import classNames from "classnames";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { Route, Routes } from "react-router";
import { Grid, LinearProgress } from "@mui/material";
import { BookSection } from "../books";
import { EditorSection } from "../editor";
import EditorSectionV2 from "../editor/editorSectionV2";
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
    name: "create",
    title: "Note Review Creator",
    index: 3,
  },
  {
    name: "edit",
    title: "Note Review Editor",
    index: 4,
  },
  {
    name: "clone",
    title: "Note Review Creator",
    index: 5,
  },
  {
    name: "books",
    title: "Note Review - Books",
    index: 6,
  },
  {
    name: "create-v2",
    title: "Note Review Creator (V2)",
    index: 7,
  },
  {
    name: "edit-v2",
    title: "Note Review Editor (V2)",
    index: 8,
  },
];

type Props = ConnectedProps<typeof connector>;
const NavTabs = ({
  isLoadingEditIndex = false,
  isLoadingEditNote = false,
  isLoadingNoteIndex = false,
  isLoadingNoteNotes = false,
  isProcessingEditIndex = false,
  isProcessingEditNote = false,
}: Props) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const isLoadEdit = isLoadingEditIndex || isLoadingEditNote;
    const isLoadNote = isLoadingNoteIndex || isLoadingNoteNotes;
    const isProcEdit = isProcessingEditIndex || isProcessingEditNote;
    setIsLoading(isLoadEdit || isLoadNote || isProcEdit);
  }, [
    isLoadingEditIndex,
    isLoadingEditNote,
    isLoadingNoteIndex,
    isLoadingNoteNotes,
    isProcessingEditIndex,
    isProcessingEditNote,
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
                element={
                  <EditorSection isNew={true} pageTitle={pages[3].title} />
                }
              />
              <Route
                path={`/${pages[4].name}`}
                element={
                  <EditorSection isNew={false} pageTitle={pages[4].title} />
                }
              />
              <Route
                path={`/${pages[5].name}`}
                element={
                  <EditorSection isNew={true} pageTitle={pages[5].title} />
                }
              />
              <Route
                path={`/${pages[6].name}`}
                element={<BookSection pageTitle={pages[6].title} />}
              />
              <Route
                path={`/${pages[7].name}`}
                element={
                  <EditorSectionV2 isNew={true} pageTitle={pages[7].title} />
                }
              />
              <Route
                path={`/${pages[8].name}`}
                element={
                  <EditorSectionV2 isNew={false} pageTitle={pages[8].title} />
                }
              />
            </Routes>
          </Panel>
        </Grid>
      </Grid>
    </div>
  );
};

const mapStateToProps = (state: RootState) => ({
  // @ts-expect-error -- the editor state has no isLoadingIndex, so this is
  // always undefined (docs/known-bugs.md).
  isLoadingEditIndex: state.editor.isLoadingIndex as boolean | undefined,
  isLoadingEditNote: state.editor.isLoadingNote,
  isLoadingNoteIndex: state.notes.isLoadingIndex,
  isLoadingNoteNotes: state.notes.isLoadingNotes,
  isProcessingEditIndex: state.editor.isProcessingIndex,
  isProcessingEditNote: state.editor.isProcessingNote,
});
const connector = connect(mapStateToProps);
export type { Props };
export default connector(NavTabs);
