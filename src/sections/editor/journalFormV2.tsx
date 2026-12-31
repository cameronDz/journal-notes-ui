import { Fragment } from "react";
import { Grid } from "@mui/material";
import type { FormValues } from "../../libs/generateFormValues";
import { handleFunction } from "../../libs/eventUtil";
import InputContainerV2 from "../../components/inputs/inputContainerV2";
import type { ListItem } from "../../components/inputs/listFieldV2";
import type { FormInput } from "../../libs/types";

type Props = {
  formValues?: FormValues;
  inputs?: readonly FormInput[] | null;
  isDisabled?: boolean;
  name?: string;
  onDraftChange?: (() => void) | null;
  onUpdate?: ((value: string | ListItem[], name: string) => void) | null;
};
const JournalFormV2 = ({
  formValues = {},
  inputs = null,
  isDisabled = true,
  name = "",
  onDraftChange = null,
  onUpdate = null,
}: Props) => {
  return (
    <Grid container spacing={0}>
      {!!name && <h3>{name}</h3>}
      {Array.isArray(inputs) &&
        // Array.isArray narrows a readonly array to any[], so input is typed
        // here.
        inputs.map((input: FormInput) => {
          return (
            !!input &&
            !input.isHidden && (
              <Fragment key={input.name}>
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
                    onDraftChange={() => handleFunction(onDraftChange)}
                    onUpdate={(update) =>
                      handleFunction(onUpdate, update, input.name)
                    }
                    options={input.options}
                    title={input.title}
                    type={input.inputType}
                    value={formValues[input.name]}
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
