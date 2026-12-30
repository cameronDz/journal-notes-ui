import { Fragment } from "react";
import { hasItems } from "../../../libs/arrays";
import type { ListEntry } from "../../../libs/types";
import ListBulletpoints from "../listBulletpoints";
import SectionHeader from "../sectionHeader";
import TagsDisplay from "../tagsDisplay";

type Props = {
  comments?: ListEntry<"comment">[];
  definitions?: ListEntry<"definition">[];
  quotes?: ListEntry<"quote">[];
  resources?: ListEntry<"resource">[];
  tags?: string[];
  terms?: ListEntry<"term">[];
};
const textNoContent = "No Comment or Quote content to display.";
const ArticleDetails = ({
  comments = [],
  definitions = [],
  quotes = [],
  resources = [],
  tags = [],
  terms = [],
}: Props) => {
  return (
    <Fragment>
      <ListBulletpoints keyName="comment" points={comments} title="Comments" />
      <ListBulletpoints keyName="quote" points={quotes} title="Quotes" />
      <ListBulletpoints
        keyName="resource"
        points={resources}
        title="Resources"
      />
      <ListBulletpoints
        keyName="definition"
        points={definitions}
        title="Definitions"
      />
      <ListBulletpoints keyName="term" points={terms} title="Terms" />
      {!hasItems(comments) && !hasItems(quotes) && !hasItems(definitions) && (
        <Fragment>
          <SectionHeader title={"Comments/Quotes"} />
          <div>{textNoContent}</div>
        </Fragment>
      )}
      <TagsDisplay tags={tags} />
    </Fragment>
  );
};

export type { Props };
export default ArticleDetails;
