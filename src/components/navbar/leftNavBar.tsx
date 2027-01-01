import { Fragment } from "react";
import classNames from "classnames";
import BookOutlined from "@mui/icons-material/BookOutlined";
import Cached from "@mui/icons-material/Cached";
import DescriptionTwoTone from "@mui/icons-material/DescriptionTwoTone";
import PostAdd from "@mui/icons-material/PostAdd";
import HomeTwoTone from "@mui/icons-material/HomeTwoTone";
import SearchTwoTone from "@mui/icons-material/SearchTwoTone";
import VpnKey from "@mui/icons-material/VpnKey";
import { handleFunction } from "../../libs/eventUtil";
import NavIcon from "./navIcon";
import styles from "./leftNavBar.module.scss";

const icons = [
  {
    icon: <HomeTwoTone />,
    name: "home",
  },
  {
    icon: <DescriptionTwoTone />,
    name: "view",
  },
  {
    icon: <SearchTwoTone />,
    name: "search",
  },
  {
    icon: <BookOutlined />,
    name: "books",
  },
  {
    icon: <PostAdd />,
    label: "create",
    name: "create-v2",
  },
  {
    icon: <VpnKey />,
    name: "sign-in",
  },
  {
    icon: <Cached />,
    isDisabledable: true,
    name: "load-all",
  },
];

type Props = {
  currentName?: string;
  isDisabled?: boolean;
  onClick?: ((name: string) => void) | null;
};
const LeftNavBar = ({
  currentName = "",
  isDisabled = false,
  onClick = null,
}: Props) => {
  return (
    <Fragment>
      <div className={classNames(styles.navBarRoot)}>
        {icons.map((icon) => (
          <NavIcon
            key={icon.name}
            icon={icon.icon}
            isCurrent={icon.name === currentName}
            isDisabled={icon.isDisabledable && isDisabled}
            label={icon.label}
            name={icon.name}
            onClick={(event) => handleFunction(onClick, event)}
          />
        ))}
      </div>
    </Fragment>
  );
};

export type { Props };
export default LeftNavBar;
