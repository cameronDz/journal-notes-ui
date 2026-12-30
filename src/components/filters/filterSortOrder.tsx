import { Fragment } from "react";
import type { ChangeEvent } from "react";
import {
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Switch,
} from "@mui/material";
import { handleFunction } from "../../libs/eventUtil";
import { sortText } from "../../libs/text";
import FilterTitle from "./filterTitle";

type Props = {
  checkedCreatedDate?: boolean;
  checkedPublishDate?: boolean;
  checkedTitle?: boolean;
  isLoading?: boolean;
  onOrderChange?: ((checkName: string) => void) | null;
  onTypeChange?: ((event: ChangeEvent<HTMLInputElement>) => void) | null;
  orderType?: string;
};
const FilterSortOrder = ({
  checkedCreatedDate = false,
  checkedPublishDate = false,
  checkedTitle = false,
  isLoading = false,
  onOrderChange = null,
  onTypeChange = null,
  orderType = "title",
}: Props) => {
  const getDisplayLabel = (type: string, checked: boolean) => {
    const title = checked ? sortText.ascend : sortText.descend;
    return orderType === type ? title : "";
  };

  const getSwitch = (keyName = "", checkName = "", checkValue = false) => {
    return (
      !!keyName &&
      !!checkName && (
        <Switch
          checked={orderType === keyName && checkValue}
          color={"primary"}
          disabled={orderType !== keyName}
          onChange={() => handleFunction(onOrderChange, checkName)}
          value={checkName}
        />
      )
    );
  };

  return (
    <Fragment>
      <FilterTitle title={sortText.title} />
      <FormControl>
        <RadioGroup
          name={"orderType"}
          style={{ marginRight: "16px" }}
          title={"Order Type"}
          value={orderType}
          onChange={(event) => handleFunction(onTypeChange, event)}
        >
          <FormControlLabel
            control={<Radio color={"primary"} />}
            disabled={isLoading}
            label={"Title"}
            value={"title"}
          />
          <FormControlLabel
            control={<Radio color={"primary"} />}
            disabled={isLoading}
            label={"Created Date"}
            value={"createdDate"}
          />
          <FormControlLabel
            control={<Radio color={"primary"} />}
            disabled={isLoading}
            label={"Publish Date"}
            value={"publishedDate"}
          />
        </RadioGroup>
      </FormControl>
      <FormControl>
        <FormControlLabel
          // @ts-expect-error -- getSwitch returns false only for an empty name
          control={getSwitch("title", "checkedTitle", checkedTitle)}
          disabled={isLoading || orderType !== "title"}
          label={getDisplayLabel("title", checkedTitle)}
          style={{ padding: "2px" }}
        />
        <FormControlLabel
          // @ts-expect-error -- getSwitch returns false only for an empty name
          control={getSwitch(
            "createdDate",
            "checkedCreatedDate",
            checkedCreatedDate,
          )}
          disabled={isLoading || orderType !== "createdDate"}
          label={getDisplayLabel("createdDate", checkedCreatedDate)}
          style={{ padding: "2px" }}
        />
        <FormControlLabel
          // @ts-expect-error -- getSwitch returns false only for an empty name
          control={getSwitch(
            "publishedDate",
            "checkedPublishDate",
            checkedPublishDate,
          )}
          disabled={isLoading || orderType !== "publishedDate"}
          label={getDisplayLabel("publishedDate", checkedPublishDate)}
          style={{ padding: "2px" }}
        />
      </FormControl>
    </Fragment>
  );
};

export type { Props };
export default FilterSortOrder;
