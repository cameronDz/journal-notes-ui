import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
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
import { useAuth } from "../state/auth/authContext";
import { useAuthActions } from "../state/auth/useAuthActions";
import { handleFunction } from "../libs/eventUtil";
import { authText } from "../libs/text";
import styles from "./requestTokenDialog.module.scss";

let abortCtrlPostCredentials: AbortController | null = null;
const title = "Sign in with credentials";
type Props = {
  isOpen: boolean;
  onClose?: () => void;
};
const RequestTokenDialog = ({ isOpen, onClose }: Props) => {
  const { error, isFetching, isLive, token } = useAuth();
  const { clearError, clearToken, fetchToken, livenessCheck } =
    useAuthActions();
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    return () => {
      abortCtrlPostCredentials?.abort();
    };
  }, []);

  let status: keyof typeof authText = "info";
  if (token) {
    status = "success";
  } else if (error) {
    status = "error";
  }

  useEffect(() => {
    if (isOpen && !isLive) {
      livenessCheck();
    }
  }, [isLive, isOpen, livenessCheck]);

  const handleActionClick = () => {
    if (token) {
      clearToken();
    } else {
      abortCtrlPostCredentials?.abort();
      abortCtrlPostCredentials = new AbortController();
      const config = { signal: abortCtrlPostCredentials.signal };
      const credentials = { username, password };
      fetchToken(credentials, config);
    }
  };

  const handleClose = () => {
    if (!isFetching) {
      clearError();
      setPassword("");
      setUsername("");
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
            {isFetching && (
              <CircularProgress className={styles.progress} size={80} />
            )}
            {!isFetching && <Alert severity={status}>{authText[status]}</Alert>}
          </div>

          <TextField
            autoFocus
            disabled={isFetching || !!token}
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
            disabled={isFetching || !!token}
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
            disabled={isFetching}
            onClick={handleClose}
            title={token ? "Close" : "Cancel"}
          >
            {token ? "Close" : "Cancel"}
          </Button>
          {token ? (
            <Button
              disabled={isFetching}
              onClick={handleActionClick}
              title="clear"
            >
              Clear Credentials
            </Button>
          ) : (
            <Button
              disabled={isFetching || !username || !password}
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

export type { Props };
export default RequestTokenDialog;
