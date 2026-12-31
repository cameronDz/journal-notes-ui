import { useState } from "react";
import type { BookNote } from "../../../libs/types";
import NoteCard from "../noteCard";
import BookView from "./bookView";

type Props = {
  isChild?: boolean;
  isClonableV2?: boolean;
  isEditableV2?: boolean;
  hasBorder?: boolean;
  minHeight?: string | null;
  noteData?: BookNote | null;
  onClickCloneV2?: (() => void) | null;
  onClickEditV2?: (() => void) | null;
  show?: boolean;
};

const BookCard = ({
  isChild = false,
  isClonableV2 = false,
  isEditableV2 = false,
  hasBorder = false,
  minHeight = null,
  noteData = null,
  onClickCloneV2 = null,
  onClickEditV2 = null,
  show = false,
}: Props) => {
  const [showFull, setShowFull] = useState(!!show);

  const handleClick = () => {
    setShowFull((prev) => !prev);
  };

  const maxHeight = isChild ? "20px" : "unset";
  const slimMinHeight = isChild ? "20px" : null;
  const calcMinHeight = minHeight || slimMinHeight;
  return (
    <NoteCard
      isClonableV2={isClonableV2}
      isEditableV2={isEditableV2}
      isFullView={showFull}
      hasBorder={hasBorder}
      maxHeight={maxHeight}
      minHeight={calcMinHeight}
      onClickCloneV2={onClickCloneV2}
      onClickEditV2={onClickEditV2}
      onClickFull={handleClick}
    >
      <BookView isChild={isChild} note={noteData} showFull={showFull} />
    </NoteCard>
  );
};

export type { Props };
export default BookCard;
