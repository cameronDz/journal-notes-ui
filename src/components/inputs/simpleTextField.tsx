import { useEffect, useState } from "react";
import type { ChangeEvent, FocusEvent } from "react";
import { TextField } from "@mui/material";
import { defaultEventEmptyString } from "../../libs/defaults";
import { handleFunction } from "../../libs/eventUtil";
import { inputTypes } from "../../libs/types";
import type { InputType, ListOptions } from "../../libs/types";

type TextEvent =
  | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  | FocusEvent<HTMLInputElement | HTMLTextAreaElement>;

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
  const [display, setDisplay] = useState("");
  const [type, setType] = useState("text");

  useEffect(() => {
    setDisplay(value || "");
  }, [value]);

  useEffect(() => {
    let newType = "text";
    if (inputType === inputTypes.DATE_FIELD) {
      newType = "date";
    } else if (inputType === inputTypes.PASSWORD_FIELD) {
      newType = "password";
    }
    setType(newType);
  }, [inputType]);

  const handleBlur = (event: TextEvent) => {
    const newDisplay = handleTextOptions(event);
    setDisplay(newDisplay);
    handleFunction(onUpdate, newDisplay);
  };

  const handleChange = (event: TextEvent) => {
    const newDisplay = handleTextOptions(event);
    setDisplay(newDisplay);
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
      onBlur={handleBlur}
      onChange={handleChange}
      slotProps={{
        inputLabel: inputType === inputTypes.DATE_FIELD ? { shrink: true } : {},
      }}
      type={type}
      value={display}
      variant="standard"
    />
  );
};

export type { Props };
export default SimpleTextField;
