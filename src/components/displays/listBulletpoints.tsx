import { Fragment } from "react";
import type { ListEntry } from "../../libs/types";
import SectionHeader from "./sectionHeader";

type Props<K extends string> = {
  keyName?: K | "";
  // List entries have no id, so the key is always the index.
  points?: readonly (ListEntry<K> & { id?: string })[];
  title?: string;
};

const bullet = <span>&#8226;</span>;
const ListBulletpoints = <K extends string>({
  keyName = "",
  points = [],
  title = "",
}: Props<K>) => {
  return (
    Array.isArray(points) &&
    points.length > 0 && (
      <Fragment>
        <SectionHeader title={title} />
        {!!keyName &&
          points.map((point, index) => {
            return (
              point?.[keyName] && (
                <div key={point.id || index}>
                  {bullet} {point[keyName]}
                </div>
              )
            );
          })}
      </Fragment>
    )
  );
};

export type { Props };
export default ListBulletpoints;
