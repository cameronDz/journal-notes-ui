import classNames from "classnames";
import { author, version } from "../../../package.json";
import styles from "./appFooter.module.scss";

const AppFooter = () => {
  return (
    <div className={classNames(styles.appFooterWrapper)}>
      {author.name} &copy; {new Date().getFullYear()} {`v${version}`}
    </div>
  );
};

export default AppFooter;
