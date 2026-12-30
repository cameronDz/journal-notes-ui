import type { ChangeEvent } from "react";
import { Switch } from "@mui/material";

type Props = {
  disabled?: boolean;
  onChange?: ((event: ChangeEvent<HTMLInputElement>) => void) | null;
  value?: boolean;
};

const FilterSortOrderSwitch = ({
  disabled = true,
  onChange = null,
  value = false,
}: Props) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (typeof onChange === "function") {
      onChange(event);
    }
  };
  return (
    <Switch
      checked={value}
      color={"primary"}
      disabled={disabled}
      onChange={handleChange}
      value={value}
    />
  );
};

export type { Props };
export default FilterSortOrderSwitch;
