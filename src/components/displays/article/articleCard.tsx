import { useEffect, useState } from "react";
import type { Note } from "../../../libs/types";
import NoteCard from "../noteCard";
import Article from "./article";

type Props = {
  articleData?: Note;
  isEditable?: boolean;
  isEditableV2?: boolean;
  minHeight?: string | null;
  onClickEdit?: () => void;
  onClickEditV2?: () => void;
  show?: boolean;
};
const ArticleCard = ({
  articleData,
  isEditable,
  isEditableV2,
  minHeight,
  onClickEdit,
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
      isEditable={isEditable}
      isEditableV2={isEditableV2}
      isFullView={showFull}
      minHeight={minHeight}
      onClickEdit={onClickEdit}
      onClickEditV2={onClickEditV2}
      onClickFull={handleClickFull}
    >
      <Article {...articleData} showFull={showFull} />
    </NoteCard>
  );
};

export type { Props };
export default ArticleCard;
