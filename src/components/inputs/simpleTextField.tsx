import type { ChangeEvent } from "react";
import { TextField } from "@mui/material";
import { defaultEventEmptyString } from "../../libs/defaults";
import { handleFunction } from "../../libs/eventUtil";
import { inputTypes } from "../../libs/types";
import type { InputType, ListOptions } from "../../libs/types";

type TextEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

type Props = {
  inputType?: InputType;
  isDisabled?: boolean;
  label?: string;
  name?: string;
  onUpdate?: ((value: string) => void) | null;
  options?: ListOptions;
  value?: string | null;
};
const SimpleTextField = ({
  inputType = "",
  isDisabled = false,
  label = "",
  name = "",
  onUpdate = null,
  options = {},
  value = "",
}: Props) => {
  let type = "text";
  if (inputType === inputTypes.DATE_FIELD) {
    type = "date";
  } else if (inputType === inputTypes.PASSWORD_FIELD) {
    type = "password";
  }

  const handleChange = (event: TextEvent) => {
    handleFunction(onUpdate, handleTextOptions(event));
  };

  const handleTextOptions = (event: TextEvent) => {
    let newDisplay = defaultEventEmptyString(event);
    if (options?.isTrimmed) {
      newDisplay = newDisplay.trim();
    }
    if (options?.isWhitespaceReplaced) {
      newDisplay = newDisplay.replace(/ /g, "-");
    }
    return newDisplay;
  };

  return (
    <TextField
      disabled={isDisabled}
      fullWidth={true}
      label={label}
      maxRows={inputType === inputTypes.TEXT_AREA ? 5 : 1}
      minRows={inputType === inputTypes.TEXT_AREA ? 2 : 1}
      multiline={inputType === inputTypes.TEXT_AREA}
      name={name}
      onChange={handleChange}
      slotProps={{
        inputLabel: inputType === inputTypes.DATE_FIELD ? { shrink: true } : {},
      }}
      type={type}
      value={value || ""}
      variant="standard"
    />
  );
};

export type { Props };
export default SimpleTextField;
