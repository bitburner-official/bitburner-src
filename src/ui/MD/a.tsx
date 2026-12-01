import React from "react";
import { Link } from "@mui/material";
import { convertNavigatorHref, getExternalUrl, relativeUrlOfNsApiPage, useNavigator } from "../React/Documentation";
import { CorruptibleText } from "../React/CorruptibleText";
import { Player } from "@player";
import { Settings } from "../../Settings/Settings";

export const isSpoiler = (title: string): boolean => title.includes("advanced/") && Player.sourceFileLvl(1) === 0;

export const A = (props: React.PropsWithChildren<{ href?: string }>): React.ReactElement => {
  const navigator = useNavigator();
  const href = props.href ?? "";

  if (isSpoiler(href)) {
    return (
      <span
        style={{
          textDecoration: "underline",
          cursor: "pointer",
        }}
      >
        <CorruptibleText content={String(props.children)} spoiler={true} />
      </span>
    );
  }

  const onClick = (event: React.MouseEvent<HTMLElement, MouseEvent>) => {
    event.preventDefault();
    navigator.navigate(href, event.ctrlKey);
  };
  const currentPage = navigator.getCurrentPage();
  if (!currentPage) {
    throw new Error(`Invalid currentPage: ${currentPage}`);
  }
  const externalUrl = getExternalUrl(convertNavigatorHref(href, currentPage).path ?? "");
  // In the in-game doc viewer, links are highlighted with an underline, but the color is the same as the normal text.
  // In order to improve the discoverability of NS API documentation and external links, we change the text color and
  // make the underline stand out a bit more.
  const sx =
    href.includes(relativeUrlOfNsApiPage) || href.startsWith("https://") || href.startsWith("http://")
      ? {
          textDecorationThickness: "3px",
          textUnderlineOffset: "5px",
          color: Settings.theme.info,
        }
      : {};
  return (
    <Link onClick={onClick} component="a" variant="body1" fontSize="inherit" sx={sx} href={externalUrl}>
      {props.children}
    </Link>
  );
};
