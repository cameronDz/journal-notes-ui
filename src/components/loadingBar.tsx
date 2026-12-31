import { LinearProgress } from "@mui/material";
import styles from "./loadingBar.module.scss";

const LoadingBar = () => (
  <LinearProgress
    className={styles.loadingBar}
    classes={{ bar: styles.loadingBarInner }}
  />
);

export default LoadingBar;
