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
import styles from "./filterSortOrder.module.scss";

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
    if (orderType !== type) {
      return "";
    }
    if (type === "title") {
      return checked ? sortText.aToZ : sortText.zToA;
    }
    return checked ? sortText.newestFirst : sortText.oldestFirst;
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

  const getSwitchClass = (type: string) =>
    orderType === type ? undefined : styles.inactiveSwitch;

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
          className={getSwitchClass("title")}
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
          className={getSwitchClass("createdDate")}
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
          className={getSwitchClass("publishedDate")}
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
