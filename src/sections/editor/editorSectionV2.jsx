/* global AbortController, location */
import { useEffect, useState, Fragment } from "react";
import { useNavigate } from "react-router";
import PropType from "prop-types";
import { parseHash } from "../../libs/parseHash";
import { connect } from "react-redux";
import { Alert, Grid } from "@mui/material";
import { ArticleCard } from "../../components/displays/article";
import { BookCard } from "../../components/displays/book";
import RouteTitle from "../../components/routeTitle";
import StandardButton from "../../components/standardButton";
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
import { journalForms, journalTypes } from "../../libs/types";
import {
  clearNote,
  getNote,
  upsertNote,
  upsertIndex,
} from "../../state/editor/actions";
import { generateTimeString } from "../../libs/time";
import styles from "./editorSection.module.scss";

const propTypes = {
  clearEditNote: PropType.func,
  editNote: PropType.object,
  isLoadingNote: PropType.bool,
  isLoadingIndex: PropType.bool,
  isNew: PropType.bool,
  isProcessingNote: PropType.bool,
  isProcessingIndex: PropType.bool,
  isUserSecured: PropType.bool,
  pageTitle: PropType.string,
  requestNoteGet: PropType.func,
  requestNoteUpsert: PropType.func,
  updateArticleIndexList: PropType.func,
};

const availableTypes = Object.values(journalTypes);
const buttonTitleReset = "Clear note inputs";
const buttonTitleUpload = "Save note";

const cloneKey = "/create-v2?id";
const legacyCloneKey = "/clone?id";
const editKey = "/edit-v2?id";

let abortCtrlIndexUpsert = null;
let abortCtrlNoteGet = null;
let abortCtrlNoteUpsert = null;

const EditorSectionV2 = ({
  clearEditNote,
  editNote,
  isLoadingNote,
  isLoadingIndex,
  isNew = true,
  isProcessingNote,
  isProcessingIndex,
  isUserSecured,
  pageTitle,
  requestNoteGet,
  requestNoteUpsert,
  updateArticleIndexList,
}) => {
  const navigate = useNavigate();
  const [cloneId, setCloneId] = useState("");
  const [editId, setEditId] = useState("");
  const [editValues, setEditValues] = useState(null);
  const [hasStartedUpsert, setHasStartedUpsert] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reloadInputs, setReloadInputs] = useState(false);
  const [reloadValues, setReloadValues] = useState(false);
  const [type, setType] = useState(journalTypes.ARTICLE);
  const [values, setValues] = useState({});

  useEffect(() => {
    const parsedHash = parseHash(location?.hash);
    if (parsedHash?.[editKey]) {
      setEditId(parsedHash?.[editKey]);
    } else if (parsedHash?.[cloneKey] || parsedHash?.[legacyCloneKey]) {
      setCloneId(parsedHash?.[cloneKey] || parsedHash?.[legacyCloneKey]);
    }
    return () => {
      abortCtrlNoteGet?.abort();
      abortCtrlNoteUpsert?.abort();
      abortCtrlIndexUpsert?.abort();
    };
  }, []);

  useEffect(() => {
    if (!!editNote && typeof editNote === "object") {
      setType(editNote.journalType);
      if (cloneId) {
        const cloneValues = {
          author: defaultEmptyString(editNote.author),
          bookDescription: defaultEmptyString(editNote.bookDescription),
          bookId: defaultEmptyString(editNote.bookId),
          bookSource: defaultEmptyString(editNote.bookSource),
          journalType: defaultEmptyString(editNote.journalType),
          pageCount: defaultEmptyString(editNote.pageCount),
          publishDate: defaultEmptyString(editNote.publishDate),
          publisher: defaultEmptyString(editNote.publisher),
          tags: defaultUniqueArray(editNote.tags),
          title: defaultEmptyString(editNote.title),
          _version: defaultEmptyString(editNote._version),
        };
        const cloneInputs = journalForms?.[editNote.journalType]?.inputs || {};
        const clonedNote = generateFormValues(cloneInputs, cloneValues);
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

  useEffect(() => {
    const id = editId || cloneId;
    if (isUserSecured && !!id) {
      abortCtrlNoteGet?.abort();
      abortCtrlNoteGet = new AbortController();
      requestNoteGet(id, { signal: abortCtrlNoteGet.signal });
    }
  }, [cloneId, editId, isUserSecured, requestNoteGet]);

  useEffect(() => {
    const isLoad = isLoadingNote || isLoadingIndex;
    const isProc = isProcessingNote || isProcessingIndex;
    setIsProcessing(isLoad || isProc);
  }, [isLoadingNote, isLoadingIndex, isProcessingNote, isProcessingIndex]);

  useEffect(() => {
    setIsDisabled(isProcessing || !isUserSecured);
  }, [isProcessing, isUserSecured]);

  useEffect(() => {
    if (hasStartedUpsert && !isProcessingIndex && !isProcessingNote) {
      clearForm();
      setHasStartedUpsert(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStartedUpsert, isProcessingNote, isProcessingIndex]);

  const clearForm = () => {
    setValues(null);
    setIsDirty(false);
    if (!!cloneId || !!editId) {
      setCloneId("");
      setEditId("");
      const pathname = "/create-v2";
      navigate({ pathname });
    }
  };

  const fireIndexUpdate = () => {
    if (values?.id) {
      if (isNew) {
        abortCtrlIndexUpsert?.abort();
        abortCtrlIndexUpsert = new AbortController();
        const config = { signal: abortCtrlIndexUpsert.signal };
        updateArticleIndexList(values.id, config);
      }
      setHasStartedUpsert(true);
    }
  };

  const handleClearClick = () => {
    clearForm();
  };

  const handleUploadClick = () => {
    const payload = generateCardPayload();
    downloadJson(payload, values?.id || "data");
    fireIndexUpdate();
    abortCtrlNoteUpsert?.abort();
    abortCtrlNoteUpsert = new AbortController();
    const config = { signal: abortCtrlNoteUpsert.signal };
    requestNoteUpsert(payload, isNew, config);
  };

  const generateCardPayload = () => {
    const payload = { ...(values || {}) };
    if (!isNew) {
      payload.updatedDate = generateDateString();
      payload.updatedTime = generateTimeString();
    }
    return payload;
  };

  const updateValues = (updatedValues) => {
    setValues(updatedValues);
  };

  const handleDirtiedForm = (val) => {
    setIsDirty(val);
  };

  const handleChangeType = (event) => {
    const newType = defaultEventEmptyString(event);
    setType(newType);
    setReloadInputs(true);
  };

  return (
    <Fragment>
      <RouteTitle title={pageTitle} />
      <div className={styles.radioContainer}>
        <JournalFormRadioSelect
          availableTypes={availableTypes}
          currentType={type}
          isDisabled={isDirty && isNew}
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
                <ArticleCard articleData={generateCardPayload()} show={true} />
              )}
              {type === journalTypes.BOOK && (
                <BookCard noteData={generateCardPayload()} show={true} />
              )}
            </Grid>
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

EditorSectionV2.propTypes = propTypes;
const mapStateToProps = (state) => ({
  editNote: state.editor.note,
  isLoadingNote: state.editor.isLoadingNote,
  isLoadingIndex: state.editor.isLoadingIndex,
  isProcessingNote: state.editor.isProcessingNote,
  isProcessingIndex: state.editor.isProcessingIndex,
  isUserSecured: !!state.auth.token,
});
const mapDispatchToProps = {
  clearEditNote: clearNote,
  requestNoteGet: getNote,
  requestNoteUpsert: upsertNote,
  updateArticleIndexList: upsertIndex,
};
export default connect(mapStateToProps, mapDispatchToProps)(EditorSectionV2);
