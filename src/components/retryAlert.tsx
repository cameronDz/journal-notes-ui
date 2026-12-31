import type { ReactNode } from "react";
import { Alert, Button } from "@mui/material";

type Props = { children: ReactNode; onRetry: () => void };
const RetryAlert = ({ children, onRetry }: Props) => {
  return (
    <Alert
      action={
        <Button color="inherit" onClick={onRetry} size="small">
          Retry
        </Button>
      }
      severity="error"
    >
      {children}
    </Alert>
  );
};

export type { Props };
export default RetryAlert;
