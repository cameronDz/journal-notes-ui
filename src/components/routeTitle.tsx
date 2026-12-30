import classNames from "classnames";
import styles from "./routeTitle.module.scss";

type Props = { title?: string };
const RouteTitle = ({ title }: Props) => {
  return (
    <div className={classNames(styles.panelHeader)}>
      <h2>{title}</h2>
    </div>
  );
};

export type { Props };
export default RouteTitle;
