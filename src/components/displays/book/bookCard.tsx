import { useEffect, useState } from "react";
import type { BookNote } from "../../../libs/types";
import NoteCard from "../noteCard";
import BookView from "./bookView";

type Props = {
  isButtonMisc?: boolean;
  isChild?: boolean;
  isClonable?: boolean;
  isClonableV2?: boolean;
  isEditable?: boolean;
  isEditableV2?: boolean;
  hasBorder?: boolean;
  minHeight?: string | null;
  noteData?: BookNote | null;
  onClickBookId?: (() => void) | null;
  onClickClone?: (() => void) | null;
  onClickCloneV2?: (() => void) | null;
  onClickEdit?: (() => void) | null;
  onClickEditV2?: (() => void) | null;
  show?: boolean;
};

const BookCard = ({
  isButtonMisc = false,
  isChild = false,
  isClonable = false,
  isClonableV2 = false,
  isEditable = false,
  isEditableV2 = false,
  hasBorder = false,
  minHeight = null,
  noteData = null,
  onClickBookId = null,
  onClickClone = null,
  onClickCloneV2 = null,
  onClickEdit = null,
  onClickEditV2 = null,
  show = false,
}: Props) => {
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    setShowFull(!!show);
  }, [show]);

  const handleClick = () => {
    setShowFull((prev) => !prev);
  };

  const maxHeight = isChild ? "20px" : "unset";
  const slimMinHeight = isChild ? "20px" : null;
  const calcMinHeight = minHeight || slimMinHeight;
  return (
    <NoteCard
      isButtonMisc={isButtonMisc}
      isClonable={isClonable}
      isClonableV2={isClonableV2}
      isEditable={isEditable}
      isEditableV2={isEditableV2}
      isFullView={showFull}
      hasBorder={hasBorder}
      maxHeight={maxHeight}
      minHeight={calcMinHeight}
      onClickButtonMisc={onClickBookId}
      onClickClone={onClickClone}
      onClickCloneV2={onClickCloneV2}
      onClickEdit={onClickEdit}
      onClickEditV2={onClickEditV2}
      onClickFull={handleClick}
      textButtonMisc="Align Book ID"
    >
      <BookView isChild={isChild} note={noteData} showFull={showFull} />
    </NoteCard>
  );
};

export type { Props };
export default BookCard;
