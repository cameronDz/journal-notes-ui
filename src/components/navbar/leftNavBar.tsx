import { Fragment } from "react";
import classNames from "classnames";
import BookOutlined from "@mui/icons-material/BookOutlined";
import Cached from "@mui/icons-material/Cached";
import DescriptionTwoTone from "@mui/icons-material/DescriptionTwoTone";
import PostAdd from "@mui/icons-material/PostAdd";
import EditOutlined from "@mui/icons-material/EditOutlined";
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
    name: "create-v2",
  },
  {
    icon: <EditOutlined />,
    name: "edit-v2",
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
  isDisabled?: boolean;
  onClick?: ((name: string) => void) | null;
};
const LeftNavBar = ({ isDisabled = false, onClick = null }: Props) => {
  return (
    <Fragment>
      <div className={classNames(styles.navBarRoot)}>
        {Array.isArray(icons) &&
          icons.map((icon) => {
            return (
              icon && (
                <Fragment key={icon.name}>
                  <NavIcon
                    icon={icon.icon}
                    isDisabled={icon.isDisabledable && isDisabled}
                    name={icon.name}
                    onClick={(event) => handleFunction(onClick, event)}
                  />
                </Fragment>
              )
            );
          })}
      </div>
    </Fragment>
  );
};

export type { Props };
export default LeftNavBar;
