import styles from "./sectionHeader.module.scss";

type Props = { title?: string };
const SectionHeader = ({ title }: Props) => {
  return (
    <div className={styles.headerContainer}>
      {!!title && <span className={styles.textTitle}>{title}</span>}
    </div>
  );
};

export type { Props };
export default SectionHeader;
