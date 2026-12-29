import React, { Fragment } from "react";
import classNames from "classnames";
import PropType from "prop-types";
import {
  BookOutlined,
  Cached,
  DescriptionTwoTone,
  PostAdd,
  Edit,
  EditOutlined,
  HomeTwoTone,
  SearchTwoTone,
  VpnKey,
} from "@mui/icons-material";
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
    icon: <Edit />,
    name: "create",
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

const propTypes = { isDisabled: PropType.bool, onClick: PropType.func };
const LeftNavBar = ({ isDisabled = false, onClick = null }) => {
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

LeftNavBar.propTypes = propTypes;
export default LeftNavBar;
