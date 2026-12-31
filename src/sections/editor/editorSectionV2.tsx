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
import { isSameNote } from "../../libs/saveNote";
import type { SaveResult, StoredNote } from "../../libs/saveNote";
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

let abortCtrlNoteGet: AbortController | null = null;
let abortCtrlNoteSave: AbortController | null = null;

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
  isLoadingIndex,
  isNew = true,
  isSaving,
  isUserSecured,
  pageTitle,
  requestNoteGet,
  requestNoteSave,
}: Props) => {
  const navigate = useNavigate();
  const [cloneId, setCloneId] = useState("");
  const [editId, setEditId] = useState("");
  const [editValues, setEditValues] = useState<Note | null>(null);
  const [isDisabled, setIsDisabled] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reloadInputs, setReloadInputs] = useState(false);
  const [reloadValues, setReloadValues] = useState(false);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [storedNote, setStoredNote] = useState<StoredNote | null>(null);
  const [type, setType] = useState<JournalType>(journalTypes.ARTICLE);
  const [values, setValues] = useState<FormValues | null>({});
  const hasLoadedNoteRef = useRef(false);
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
    const parsedHash = parseHash(location?.hash);
    if (parsedHash?.[editKey]) {
      setEditId(parsedHash?.[editKey]);
    } else if (parsedHash?.[cloneKey]) {
      setCloneId(parsedHash?.[cloneKey]);
    }
    return () => {
      abortCtrlNoteGet?.abort();
      abortCtrlNoteSave?.abort();
    };
  }, []);

  useEffect(() => {
    if (!!editNote && typeof editNote === "object") {
      hasLoadedNoteRef.current = true;
      setType(editNote.journalType);
      if (cloneId) {
        // Only BookCard offers Clone, so the note cloned is a BOOK note.
        const cloneValues = {
          author: defaultEmptyString((editNote as BookNote).author),
          bookDescription: defaultEmptyString(
            (editNote as BookNote).bookDescription,
          ),
          bookId: defaultEmptyString((editNote as BookNote).bookId),
          bookSource: defaultEmptyString((editNote as BookNote).bookSource),
          journalType: defaultEmptyString(editNote.journalType),
          pageCount: defaultEmptyString((editNote as BookNote).pageCount),
          publishDate: defaultEmptyString((editNote as BookNote).publishDate),
          publisher: defaultEmptyString((editNote as BookNote).publisher),
          tags: defaultUniqueArray(editNote.tags),
          title: defaultEmptyString((editNote as BookNote).title),
          _version: defaultEmptyString(editNote._version),
        };
        const cloneInputs = journalForms?.[editNote.journalType]?.inputs || {};
        const clonedNote = generateFormValues(cloneInputs, cloneValues);
        // @ts-expect-error -- form values aren't checked (BACKLOG.md).
        setEditValues(clonedNote);
      } else {
        setEditValues({ ...editNote });
      }
      setReloadValues(true);
    }
  }, [cloneId, editNote]);

  // The form sets reloadValues back to false once it has copied editValues,
  // so clear them only then. React 18 batches these updates and renders
  // later, so clearing them in a timeout could run before the form saw them.
  useEffect(() => {
    if (!reloadValues && !!editValues) {
      setEditValues(null);
      clearEditNote();
    }
  }, [clearEditNote, editValues, reloadValues]);

  // Loads the note only once: signing in again, for example to retry a failed
  // save, must not replace the user's text.
  useEffect(() => {
    const id = editId || cloneId;
    if (isUserSecured && !!id && !hasLoadedNoteRef.current) {
      abortCtrlNoteGet?.abort();
      abortCtrlNoteGet = new AbortController();
      requestNoteGet(id, { signal: abortCtrlNoteGet.signal });
    }
  }, [cloneId, editId, isUserSecured, requestNoteGet]);

  useEffect(() => {
    const isLoad = isLoadingNote || isLoadingIndex;
    setIsProcessing(isLoad || isSaving);
  }, [isLoadingNote, isLoadingIndex, isSaving]);

  useEffect(() => {
    setIsDisabled(isProcessing || !isUserSecured);
  }, [isProcessing, isUserSecured]);

  const clearForm = () => {
    setValues(null);
    setIsDirty(false);
    setSaveError(null);
    setStoredNote(null);
    if (!!cloneId || !!editId) {
      setCloneId("");
      setEditId("");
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
    abortCtrlNoteSave?.abort();
    abortCtrlNoteSave = new AbortController();
    const { signal } = abortCtrlNoteSave;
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
    const payload = { ...(values || {}) };
    if (!isNew) {
      payload.updatedDate = generateDateString();
      payload.updatedTime = generateTimeString();
    }
    return payload;
  };

  const updateValues = (updatedValues: FormValues | null) => {
    setValues(updatedValues);
  };

  const handleDirtiedForm = (val: boolean) => {
    setIsDirty(val);
  };

  const handleChangeType = (event: ChangeEvent<HTMLInputElement>) => {
    // The radio buttons' values are availableTypes.
    const newType = defaultEventEmptyString(event) as JournalType;
    setType(newType);
    setReloadInputs(true);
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
        editValues={editValues}
        formValues={values}
        // @ts-expect-error -- journalForms has no "" key for journalTypes.NONE
        // (BACKLOG.md).
        inputs={journalForms?.[type]?.inputs}
        isDisabled={isDisabled}
        onDirtiedForm={handleDirtiedForm}
        reloadInputs={reloadInputs}
        reloadValues={reloadValues}
        setReloadInputs={setReloadInputs}
        setReloadValues={setReloadValues}
        updateValues={updateValues}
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
  // @ts-expect-error -- the editor state has no isLoadingIndex, so this is
  // always undefined (BACKLOG.md).
  isLoadingIndex: state.editor.isLoadingIndex as boolean | undefined,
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
