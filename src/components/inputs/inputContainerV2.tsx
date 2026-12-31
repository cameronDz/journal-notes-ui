import { Fragment } from "react";
import ListFieldV2 from "./listFieldV2";
import SimpleTextField from "./simpleTextField";
import { inputTypes } from "../../libs/types";
import { handleFunction } from "../../libs/eventUtil";
import type { InputType, ListOptions } from "../../libs/types";
import type { ListItem } from "./listFieldV2";

type Props = {
  elementName?: string;
  isDisabled?: boolean;
  name?: string;
  onDraftChange?: () => void;
  onUpdate?: (update: string | ListItem[]) => void;
  options?: ListOptions;
  title?: string;
  type?: InputType;
  value?: unknown;
};
const simpleFields: InputType[] = [
  inputTypes.DATE_FIELD,
  inputTypes.PASSWORD_FIELD,
  inputTypes.TEXT_AREA,
  inputTypes.TEXT_FIELD,
];
const listFields: InputType[] = [
  inputTypes.TEXT_AREA_LIST,
  inputTypes.TEXT_FIELD_LIST,
];
const isListItem = (item: unknown): item is ListItem =>
  typeof item === "string" || (!!item && typeof item === "object");

const InputContainerV2 = ({
  elementName = "",
  isDisabled = true,
  name = "",
  onDraftChange,
  onUpdate,
  options = {},
  title = "",
  type = "",
  value = null,
}: Props) => {
  return (
    <Fragment>
      {simpleFields.indexOf(type) > -1 && (
        <SimpleTextField
          inputType={type}
          isDisabled={isDisabled}
          label={title}
          name={name}
          onUpdate={(update) => handleFunction(onUpdate, update)}
          options={options}
          // @ts-expect-error -- a simple field's value is a string
          value={value}
        />
      )}
      {listFields.indexOf(type) > -1 && (
        <ListFieldV2
          elementName={elementName}
          inputType={type}
          isDisabled={isDisabled}
          items={Array.isArray(value) ? value.filter(isListItem) : []}
          label={title}
          name={name}
          onDraftChange={onDraftChange}
          onUpdate={onUpdate}
          options={options}
        />
      )}
    </Fragment>
  );
};

export type { Props };
export default InputContainerV2;
