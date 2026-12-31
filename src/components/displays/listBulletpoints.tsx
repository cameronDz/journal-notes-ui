import { Fragment } from "react";
import type { ListEntry } from "../../libs/types";
import SectionHeader from "./sectionHeader";

type Props<K extends string> = {
  keyName?: K | "";
  points?: readonly ListEntry<K>[];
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
                // eslint-disable-next-line @eslint-react/no-array-index-key -- entries have no id, and the list never changes order
                <div key={index}>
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
