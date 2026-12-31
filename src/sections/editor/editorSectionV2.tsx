import { useCallback, useEffect, useRef, useState, Fragment } from "react";
import type { ChangeEvent } from "react";
import { useBlocker, useNavigate } from "react-router";
import type { BlockerFunction } from "react-router";
import { parseHash } from "../../libs/parseHash";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import { Alert, Grid } from "@mui/material";
import { ArticleCard } from "../../components/displays/article";
import { BookCard } from "../../components/displays/book";
import RouteTitle from "../../components/routeTitle";
import StandardButton from "../../components/standardButton";
import UnsavedChangesDialog from "../../components/unsavedChangesDialog";
import JournalFormV2 from "./journalFormV2";
import JournalFormRadioSelect from "./journalFormRadioSelect";
import { generateDateString } from "../../libs/date";
import {
  defaultEmptyString,
  defaultEventEmptyString,
  defaultUniqueArray,
} from "../../libs/defaults";
import { downloadJson } from "../../libs/download";
import { generateFormValues } from "../../libs/generateFormValues";
import type { FormValues } from "../../libs/generateFormValues";
import { transformValuesToCurrentVersion } from "../../libs/transformer";
import { isSameNote } from "../../libs/saveNote";
import type { SaveResult, StoredNote } from "../../libs/saveNote";
import type { ListItem } from "../../components/inputs/listFieldV2";
import { journalForms, journalTypes } from "../../libs/types";
import type { BookNote, JournalType, Note } from "../../libs/types";
import { clearNote, getNote, saveNote } from "../../state/editor/actions";
import { generateTimeString } from "../../libs/time";
import type { RootState } from "../../state/store";
import styles from "./editorSection.module.scss";

type OwnProps = { isNew?: boolean; pageTitle?: string };
type Props = ConnectedProps<typeof connector> & OwnProps;

const availableTypes = Object.values(journalTypes);
const buttonTitleReset = "Clear note inputs";
const buttonTitleUpload = "Save note";

const cloneKey = "/create-v2?id";
const editKey = "/edit-v2?id";

const getInputs = (type: JournalType) =>
  // @ts-expect-error -- journalForms has no "" key for journalTypes.NONE
  // (BACKLOG.md).
  journalForms?.[type]?.inputs;

// Only BookCard offers Clone, so the note cloned is a BOOK note.
const generateCloneValues = (note: BookNote) => {
  const cloneValues = {
    author: defaultEmptyString(note.author),
    bookDescription: defaultEmptyString(note.bookDescription),
    bookId: defaultEmptyString(note.bookId),
    bookSource: defaultEmptyString(note.bookSource),
    journalType: defaultEmptyString(note.journalType),
    pageCount: defaultEmptyString(note.pageCount),
    publishDate: defaultEmptyString(note.publishDate),
    publisher: defaultEmptyString(note.publisher),
    tags: defaultUniqueArray(note.tags),
    title: defaultEmptyString(note.title),
    _version: defaultEmptyString(note._version),
  };
  return generateFormValues(getInputs(note.journalType), cloneValues);
};

type SaveError = Extract<SaveResult["status"], "indexFailed" | "noteFailed">;
const saveErrorText: Record<SaveError, string> = {
  indexFailed:
    "The note was saved, but adding it to the list of notes failed, so it won't be listed yet. Save again to finish.",
  noteFailed:
    "Couldn't save the note. Your text is still here, so you can try again.",
};

const EditorSectionV2 = ({
  clearEditNote,
  editNote,
  isLoadingNote,
  isNew = true,
  isSaving,
  isUserSecured,
  pageTitle,
  requestNoteGet,
  requestNoteSave,
}: Props) => {
  const navigate = useNavigate();
  // Read once: navTabs gives each address its own editor.
  const [{ cloneId, editId }] = useState(() => {
    const parsedHash = parseHash(location?.hash);
    const editId = parsedHash?.[editKey] || "";
    return { cloneId: editId ? "" : parsedHash?.[cloneKey] || "", editId };
  });
  const [formKey, setFormKey] = useState(0);
  const [hasLoadedNote, setHasLoadedNote] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [storedNote, setStoredNote] = useState<StoredNote | null>(null);
  const [type, setType] = useState<JournalType>(journalTypes.ARTICLE);
  const [values, setValues] = useState<FormValues>(() =>
    generateFormValues(getInputs(journalTypes.ARTICLE)),
  );
  const abortCtrlNoteGetRef = useRef<AbortController | null>(null);
  const abortCtrlNoteSaveRef = useRef<AbortController | null>(null);
  const isFormClearedRef = useRef(false);

  // clearForm navigates before isDirty is updated, so it sets the ref.
  const shouldBlock = useCallback<BlockerFunction>(
    ({ currentLocation, nextLocation }) => {
      const isSamePage =
        currentLocation.pathname === nextLocation.pathname &&
        currentLocation.search === nextLocation.search;
      return isDirty && !isFormClearedRef.current && !isSamePage;
    },
    [isDirty],
  );
  const blocker = useBlocker(shouldBlock);

  // Reloading or closing the page: the browser shows its own message.
  useEffect(() => {
    if (!isDirty) {
      return;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    return () => {
      abortCtrlNoteGetRef.current?.abort();
      abortCtrlNoteSaveRef.current?.abort();
    };
  }, []);

  // Loads the note only once: signing in again, for example to retry a failed
  // save, must not replace the user's text.
  if (!!editNote && typeof editNote === "object" && !hasLoadedNote) {
    const loadedValues = cloneId
      ? generateCloneValues(editNote as BookNote)
      : { ...editNote };
    setHasLoadedNote(true);
    setType(editNote.journalType);
    // @ts-expect-error -- form values aren't checked (BACKLOG.md).
    setValues({ ...transformValuesToCurrentVersion(loadedValues) });
  }

  // The form has its own copy by now.
  useEffect(() => {
    if (editNote) {
      clearEditNote();
    }
  }, [clearEditNote, editNote]);

  useEffect(() => {
    const id = editId || cloneId;
    if (isUserSecured && !!id && !hasLoadedNote) {
      abortCtrlNoteGetRef.current?.abort();
      abortCtrlNoteGetRef.current = new AbortController();
      requestNoteGet(id, { signal: abortCtrlNoteGetRef.current.signal });
    }
  }, [cloneId, editId, hasLoadedNote, isUserSecured, requestNoteGet]);

  const isDisabled = isLoadingNote || isSaving || !isUserSecured;

  const clearForm = () => {
    setValues(generateFormValues(getInputs(type)));
    // A new form also drops list entries that were typed but not added.
    setFormKey((prev) => prev + 1);
    setIsDirty(false);
    setSaveError(null);
    setStoredNote(null);
    if (!!cloneId || !!editId) {
      isFormClearedRef.current = true;
      const pathname = "/create-v2";
      navigate({ pathname });
    }
  };

  const handleClearClick = () => {
    clearForm();
  };

  const handleUploadClick = async () => {
    // @ts-expect-error -- form values aren't checked (BACKLOG.md).
    const note: Note = generateCardPayload();
    if (!isSameNote(note, storedNote)) {
      downloadJson(note, note.id || "data");
    }
    setSaveError(null);
    abortCtrlNoteSaveRef.current?.abort();
    abortCtrlNoteSaveRef.current = new AbortController();
    const { signal } = abortCtrlNoteSaveRef.current;
    const { status } = await requestNoteSave({
      isNew,
      note,
      signal,
      storedNote,
    });
    // The user has left the page.
    if (signal.aborted || status === "aborted") {
      return;
    }
    if (status === "saved") {
      clearForm();
    } else {
      setSaveError(status);
      // A failed request may still have reached storage, so what it holds is
      // unknown. Knowing the ID makes a retry an update, which works either way:
      // storage refuses to upload an ID it already has.
      setStoredNote(status === "indexFailed" ? note : { id: note.id });
    }
  };

  const generateCardPayload = () => {
    const payload = { ...values };
    if (!isNew) {
      payload.updatedDate = generateDateString();
      payload.updatedTime = generateTimeString();
    }
    return payload;
  };

  const handleUpdate = (value: string | ListItem[], name: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setIsDirty(true);
  };

  const handleChangeType = (event: ChangeEvent<HTMLInputElement>) => {
    // The radio buttons' values are availableTypes.
    const newType = defaultEventEmptyString(event) as JournalType;
    const remaining = { ...values };
    delete remaining.journalType;
    delete remaining._version;
    setType(newType);
    setValues(generateFormValues(getInputs(newType), remaining));
  };

  return (
    <Fragment>
      <UnsavedChangesDialog
        isOpen={blocker.state === "blocked" && isDirty}
        onDiscard={() => blocker.proceed?.()}
        onKeepEditing={() => blocker.reset?.()}
      />
      <RouteTitle title={pageTitle} />
      <div className={styles.radioContainer}>
        <JournalFormRadioSelect
          availableTypes={availableTypes}
          currentType={type}
          isDisabled={isSaving || (isDirty && isNew)}
          onTypeChange={handleChangeType}
        />
      </div>
      {!isUserSecured && (
        <Alert severity="error">
          Must log in with user credentials in order to create journal notes.
        </Alert>
      )}
      <JournalFormV2
        key={formKey}
        formValues={values}
        inputs={getInputs(type)}
        isDisabled={isDisabled}
        onDraftChange={() => setIsDirty(true)}
        onUpdate={handleUpdate}
      />
      <Grid container spacing={0}>
        {(type === journalTypes.ARTICLE || type === journalTypes.BOOK) && (
          <Grid size={12}>
            <div style={{ fontSize: "20px", marginBottom: "12px" }}>
              Card Preview
            </div>
            <Grid
              size={{
                sm: 12,
              }}
            >
              {type === journalTypes.ARTICLE && (
                <ArticleCard
                  // @ts-expect-error -- form values aren't checked
                  // (BACKLOG.md).
                  articleData={generateCardPayload()}
                  show={true}
                />
              )}
              {type === journalTypes.BOOK && (
                <BookCard
                  // @ts-expect-error -- form values aren't checked
                  // (BACKLOG.md).
                  noteData={generateCardPayload()}
                  show={true}
                />
              )}
            </Grid>
          </Grid>
        )}
        {!!saveError && (
          <Grid size={12}>
            <Alert severity="error">{saveErrorText[saveError]}</Alert>
          </Grid>
        )}
        <Grid className={styles.buttonContainer} size={12}>
          <StandardButton
            disabled={isDisabled}
            isFat={true}
            label="Save"
            onClick={handleUploadClick}
            title={buttonTitleUpload}
          />
          <StandardButton
            disabled={isDisabled}
            isFat={true}
            label="Reset"
            onClick={handleClearClick}
            title={buttonTitleReset}
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};

const mapStateToProps = (state: RootState) => ({
  editNote: state.editor.note,
  isLoadingNote: state.editor.isLoadingNote,
  isSaving: state.editor.isSaving,
  isUserSecured: !!state.auth.token,
});
const mapDispatchToProps = {
  clearEditNote: clearNote,
  requestNoteGet: getNote,
  requestNoteSave: saveNote,
};
const connector = connect(mapStateToProps, mapDispatchToProps);
export type { Props };
export default connector(EditorSectionV2);
