import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

type Props = {
  isOpen: boolean;
  onDiscard: () => void;
  onKeepEditing: () => void;
};

const UnsavedChangesDialog = ({ isOpen, onDiscard, onKeepEditing }: Props) => {
  return (
    <Dialog
      aria-labelledby="unsaved-changes-title"
      onClose={onKeepEditing}
      open={isOpen}
    >
      <DialogTitle id="unsaved-changes-title">
        Leave without saving?
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          If you leave this page, your unsaved changes will be lost.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={onKeepEditing}>
          Keep editing
        </Button>
        <Button color="error" onClick={onDiscard}>
          Discard changes
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export type { Props };
export default UnsavedChangesDialog;
