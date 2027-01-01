import styles from "./appHeader.module.scss";

type Props = { isSignedIn?: boolean; title?: string };
const AppHeader = ({ isSignedIn = false, title = "" }: Props) => {
  return (
    <header className={styles.headerRoot}>
      <h1 className={styles.title}>{title}</h1>
      <span className={styles.status}>
        {isSignedIn ? "Signed in" : "Not signed in"}
      </span>
    </header>
  );
};

export type { Props };
export default AppHeader;
