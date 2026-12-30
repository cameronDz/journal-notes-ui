import { Fragment } from "react";
import type { ListEntry } from "../../../libs/types";
import ListBulletpoints from "../listBulletpoints";
import TagsDisplay from "../tagsDisplay";

type Props = {
  comments?: ListEntry<"comment">[];
  definitions?: ListEntry<"definition">[];
  quotes?: ListEntry<"quote">[];
  resources?: ListEntry<"resource">[];
  tags?: string[];
};

const BookLists = ({
  comments = [],
  definitions = [],
  quotes = [],
  resources = [],
  tags = [],
}: Props) => {
  return (
    <Fragment>
      <ListBulletpoints keyName="comment" points={comments} title="Comments" />
      <ListBulletpoints keyName="quote" points={quotes} title="Quotes" />
      <ListBulletpoints
        keyName="definition"
        points={definitions}
        title="Definitions"
      />
      <ListBulletpoints
        keyName="resource"
        points={resources}
        title="Resources"
      />
      <TagsDisplay tags={tags} />
    </Fragment>
  );
};

export type { Props };
export default BookLists;
