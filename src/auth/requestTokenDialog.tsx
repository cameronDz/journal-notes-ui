import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import { connect } from "react-redux";
import type { ConnectedProps } from "react-redux";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import type { AlertColor } from "@mui/material";
import {
  clearError,
  clearToken,
  fetchToken,
  livenessCheck,
} from "../state/auth/actions";
import type { RootState } from "../state/store";
import { handleFunction } from "../libs/eventUtil";
import { authText } from "../libs/text";
import styles from "./requestTokenDialog.module.scss";

let abortCtrlPostCredentials: AbortController | null = null;
const title = "Sign in with credentials";
type OwnProps = {
  isOpen: boolean;
  onClose?: () => void;
};
type Props = ConnectedProps<typeof connector> & OwnProps;
const RequestTokenDialog = ({
  clearTokenError,
  clearTokenUser,
  error,
  fetchUserToken,
  isAuthLive,
  isOpen,
  isProcessingRequest,
  livenessTokenCheck,
  onClose,
  token,
}: Props) => {
  const [dialogSeverity, setDialogSeverity] = useState<AlertColor | "">("");
  const [dialogText, setDialogText] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    return () => {
      abortCtrlPostCredentials?.abort();
    };
  }, []);

  useEffect(() => {
    let status: keyof typeof authText = "info";
    if (token) {
      status = "success";
    } else if (error) {
      status = "error";
    }
    setDialogSeverity(status);
    setDialogText(authText[status]);
  }, [error, token]);

  useEffect(() => {
    if (isOpen) {
      if (!isAuthLive) {
        livenessTokenCheck();
      }
    } else {
      clearTokenError();
      setPassword("");
      setUsername("");
    }
  }, [clearTokenError, isAuthLive, isOpen, livenessTokenCheck]);

  const handleActionClick = () => {
    if (token) {
      clearTokenUser();
    } else {
      abortCtrlPostCredentials?.abort();
      abortCtrlPostCredentials = new AbortController();
      const config = { signal: abortCtrlPostCredentials.signal };
      const credentials = { username, password };
      fetchUserToken(credentials, config);
    }
  };

  const handleClose = () => {
    if (!isProcessingRequest) {
      handleFunction(onClose);
    }
  };

  const handleTextKeyPress = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event?.key === "Enter" && !!username && !!password) {
      handleActionClick();
    }
  };

  return (
    <Dialog onClose={handleClose} open={isOpen}>
      <div className={styles.dialogContainer}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <div className={styles.dialogContentContainer}>
            {isProcessingRequest && (
              <CircularProgress className={styles.progress} size={80} />
            )}
            {!isProcessingRequest && (
              <Alert
                // @ts-expect-error -- dialogSeverity starts as "", which is
                // not an Alert severity, until the first effect sets it
                // (docs/known-bugs.md).
                severity={dialogSeverity}
              >
                {dialogText}
              </Alert>
            )}
          </div>

          <TextField
            autoFocus
            disabled={isProcessingRequest || !!token}
            fullWidth={true}
            id="username"
            label="Username"
            margin="dense"
            onChange={(event) => setUsername(event?.target?.value)}
            onKeyPress={(event) => handleTextKeyPress(event)}
            type="text"
            value={username}
            variant="standard"
          />
          <TextField
            disabled={isProcessingRequest || !!token}
            fullWidth={true}
            id="password"
            label="Password"
            margin="dense"
            onChange={(event) => setPassword(event?.target?.value)}
            onKeyPress={(event) => handleTextKeyPress(event)}
            type="password"
            value={password}
            variant="standard"
          />
        </DialogContent>
        <DialogActions>
          <Button
            disabled={isProcessingRequest}
            onClick={handleClose}
            title={token ? "Close" : "Cancel"}
          >
            {token ? "Close" : "Cancel"}
          </Button>
          {token ? (
            <Button
              disabled={isProcessingRequest}
              onClick={handleActionClick}
              title="clear"
            >
              Clear Credentials
            </Button>
          ) : (
            <Button
              disabled={isProcessingRequest || !username || !password}
              onClick={handleActionClick}
              title="sign in"
            >
              Signin
            </Button>
          )}
        </DialogActions>
      </div>
    </Dialog>
  );
};

const mapStateToProps = (state: RootState) => ({
  error: state.auth.error,
  isAuthLive: state.auth.isLive,
  isProcessingRequest: state.auth.isFetching,
  token: state.auth.token,
});
const mapDispatchToProps = {
  clearTokenError: clearError,
  clearTokenUser: clearToken,
  fetchUserToken: fetchToken,
  livenessTokenCheck: livenessCheck,
};
const connector = connect(mapStateToProps, mapDispatchToProps);
export type { Props };
export default connector(RequestTokenDialog);
