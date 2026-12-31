import { useEffect, useState, Fragment } from "react";
import { Grid } from "@mui/material";
import { generateFormValues } from "../../libs/generateFormValues";
import type { FormValues } from "../../libs/generateFormValues";
import { handleFunction } from "../../libs/eventUtil";
import { transformValuesToCurrentVersion } from "../../libs/transformer";
import InputContainerV2 from "../../components/inputs/inputContainerV2";
import type { ListItem } from "../../components/inputs/listFieldV2";
import type { FormInput, Note } from "../../libs/types";

type Props = {
  editValues?: Note | null;
  formValues?: FormValues | null;
  inputs?: readonly FormInput[] | null;
  isDisabled?: boolean;
  name?: string;
  onDirtiedForm?: ((isDirty: boolean) => void) | null;
  reloadInputs?: boolean;
  reloadValues?: boolean;
  setReloadInputs?: ((reload: boolean) => void) | null;
  setReloadValues?: ((reload: boolean) => void) | null;
  updateValues?: ((values: FormValues | null) => void) | null;
};
const JournalFormV2 = ({
  editValues = null,
  formValues = null,
  inputs = null,
  isDisabled = true,
  name = "",
  onDirtiedForm = null,
  reloadInputs = false,
  reloadValues = false,
  setReloadInputs = null,
  setReloadValues = null,
  updateValues = null,
}: Props) => {
  const [hasSetValues, setHasSetValues] = useState(false);
  const [values, setValues] = useState<FormValues | null>(null);

  useEffect(() => {
    handleFunction(updateValues, values);
  }, [updateValues, values]);

  useEffect(() => {
    if (reloadValues && !!editValues) {
      const transValues = transformValuesToCurrentVersion(editValues);
      setValues(transValues);
      handleFunction(setReloadValues, false);
    }
  }, [editValues, reloadValues, setReloadValues]);

  useEffect(() => {
    if (reloadInputs && !!inputs) {
      const remaining = { ...(formValues || {}) };
      delete remaining.journalType;
      delete remaining._version;
      const generatedValues = generateFormValues(inputs, remaining);
      handleFunction(setReloadInputs, false);
      setValues(generatedValues);
    }
  }, [formValues, inputs, reloadInputs, setReloadInputs]);

  useEffect(() => {
    if (!hasSetValues || formValues === null) {
      const newValues = formValues || {};
      const generatedValues = generateFormValues(inputs, newValues);
      setHasSetValues(formValues === null);
      setValues(generatedValues);
    }
  }, [formValues, hasSetValues, inputs]);

  const handleUpdate = (
    updateValue: string | ListItem[],
    updateName: string,
  ) => {
    // Notes saved before a field existed don't have it, so it can be new here.
    setValues((prev) => {
      return { ...(prev ? prev : {}), [updateName]: updateValue };
    });
    handleFunction(onDirtiedForm, true);
  };

  return (
    <Grid container spacing={0}>
      {!!name && <h3>{name}</h3>}
      {Array.isArray(inputs) &&
        // Array.isArray narrows a readonly array to any[], so input is typed
        // here.
        inputs.map((input: FormInput, index) => {
          return (
            !!input &&
            !input.isHidden && (
              // @ts-expect-error -- form inputs have no id, so the key is
              // always the index (BACKLOG.md).
              <Fragment key={input.id || index}>
                <Grid
                  size={{
                    xs: 12,
                    sm: 12,
                    md: 12,
                  }}
                >
                  <InputContainerV2
                    elementName={input.elementName}
                    isDisabled={isDisabled}
                    name={input.name}
                    onDraftChange={() => handleFunction(onDirtiedForm, true)}
                    onUpdate={(update) => handleUpdate(update, input.name)}
                    options={input.options}
                    title={input.title}
                    type={input.inputType}
                    value={values?.[input.name]}
                  />
                </Grid>
              </Fragment>
            )
          );
        })}
    </Grid>
  );
};

export type { Props };
export default JournalFormV2;
