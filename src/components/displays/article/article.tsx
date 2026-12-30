import { Fragment } from "react";
import type { ListEntry } from "../../../libs/types";
import ArticleDetails from "./articleDetails";
import ArticleOverview from "./articleOverview";

type Props = {
  author?: string;
  comments?: ListEntry<"comment">[];
  createdDate?: string;
  definitions?: ListEntry<"definition">[];
  description?: string;
  publishDate?: string;
  publisher?: string;
  quotes?: ListEntry<"quote">[];
  showFull?: boolean;
  tags?: string[];
  terms?: ListEntry<"term">[];
  title?: string;
  url?: string;
};

const Article = ({
  author,
  comments,
  createdDate,
  definitions,
  description,
  publishDate,
  publisher,
  quotes,
  showFull,
  tags,
  terms,
  title,
  url,
}: Props) => {
  return (
    <Fragment>
      <ArticleOverview
        author={author}
        createdDate={createdDate}
        description={description}
        publishDate={publishDate}
        publisher={publisher}
        title={title}
        url={url}
      />
      {!!showFull && (
        <ArticleDetails
          comments={comments}
          definitions={definitions}
          quotes={quotes}
          tags={tags}
          terms={terms}
        />
      )}
    </Fragment>
  );
};

export type { Props };
export default Article;
