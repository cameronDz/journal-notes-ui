import classNames from "classnames";
import styles from "./filterTitle.module.scss";

type Props = { title?: string };
const FilterTitle = ({ title }: Props) => {
  return (
    !!title && (
      <div className={classNames(styles.filterTitleHeader)}>{title}</div>
    )
  );
};

export type { Props };
export default FilterTitle;
