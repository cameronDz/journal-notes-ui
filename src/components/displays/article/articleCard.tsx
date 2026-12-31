import { useEffect, useState } from "react";
import type { Note } from "../../../libs/types";
import NoteCard from "../noteCard";
import Article from "./article";

type Props = {
  articleData?: Note;
  isEditableV2?: boolean;
  minHeight?: string | null;
  onClickEditV2?: () => void;
  show?: boolean;
};
const ArticleCard = ({
  articleData,
  isEditableV2,
  minHeight,
  onClickEditV2,
  show,
}: Props) => {
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    setShowFull(!!show);
  }, [show]);

  const handleClickFull = () => {
    setShowFull((prev) => !prev);
  };

  return (
    <NoteCard
      isEditableV2={isEditableV2}
      isFullView={showFull}
      minHeight={minHeight}
      onClickEditV2={onClickEditV2}
      onClickFull={handleClickFull}
    >
      <Article {...articleData} showFull={showFull} />
    </NoteCard>
  );
};

export type { Props };
export default ArticleCard;
