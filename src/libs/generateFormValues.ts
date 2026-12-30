import { generateId } from "./generateId";
import { generateDateString } from "./date";
import { generateTimeString } from "./time";
import { generationTypes } from "./types";
import type { FormInput, GenerationType } from "./types";

type FormValue = string | unknown[] | null;
type FormValues = Record<string, unknown>;

const generateFormValues = (
  inputs: readonly FormInput[] | null | undefined,
  defaultValues: Readonly<FormValues> = {},
) => {
  const values: FormValues = {};
  const length = Array.isArray(inputs) ? inputs.length : 0;
  for (let idx = 0; idx < length; idx++) {
    // idx < length, which is 0 unless inputs is an array.
    const name = inputs![idx]?.name;
    const value = defaultValues?.[name];
    if (name) {
      values[name] = value || inputs![idx].defaultValue;
      if (isUndefined(values[name])) {
        values[name] = defaultType(
          inputs![idx].generationType,
          inputs![idx].defaultValue,
        );
      }
    }
  }
  return values;
};

const isUndefined = (value: unknown) => {
  return value === undefined;
};

const defaultType = (type: GenerationType, defValue = "") => {
  let value: FormValue;
  switch (type) {
    case generationTypes.CURRENT_DATE:
      value = generateDateString();
      break;
    case generationTypes.CURRENT_TIME:
      value = generateTimeString();
      break;
    case generationTypes.EMPTY_ARRAY:
      value = [];
      break;
    case generationTypes.EMPTY_DATE:
      value = "";
      break;
    case generationTypes.EMPTY_STRING:
      value = "";
      break;
    case generationTypes.NULL:
      value = null;
      break;
    case generationTypes.PRESET:
      value = defValue || "";
      break;
    case generationTypes.UUID:
      value = generateId();
      break;
    default:
      value = "";
  }
  return value;
};

export { generateFormValues };
export type { FormValues };
