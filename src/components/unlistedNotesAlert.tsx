import { Alert, Button, Snackbar } from "@mui/material";
import type { Note } from "../libs/types";

const getName = (note: Note) => {
  const title = note.journalType === "VIDEO_GAME" ? note.name : "";
  return `"${title || ("title" in note && note.title) || note.id}"`;
};

type Props = {
  isRetryDisabled: boolean;
  isUserSecured: boolean;
  notes: Note[];
  onDismiss: () => void;
  onRetry: () => void;
};

const UnlistedNotesAlert = ({
  isRetryDisabled,
  isUserSecured,
  notes,
  onDismiss,
  onRetry,
}: Props) => {
  const names = notes.map(getName).join(", ");
  return (
    <Snackbar open={notes.length > 0}>
      <Alert
        action={
          <>
            <Button
              color="inherit"
              disabled={isRetryDisabled || !isUserSecured}
              onClick={onRetry}
              size="small"
            >
              Retry
            </Button>
            <Button color="inherit" onClick={onDismiss} size="small">
              Dismiss
            </Button>
          </>
        }
        severity="error"
      >
        Saved, but not added to the list of notes: {names}.
        {!isUserSecured && " Sign in to retry."}
      </Alert>
    </Snackbar>
  );
};

export type { Props };
export default UnlistedNotesAlert;
