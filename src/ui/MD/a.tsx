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

  const currentPage = navigator.getCurrentPage();
  if (!currentPage) {
    throw new Error(`Invalid currentPage: ${currentPage}`);
  }
  // Convert hrefs used in md files to external URLs; otherwise, browsers will open an invalid URL when props.href is
  // an internal path.
  // For example, props.href of the getting started page is "help/getting_started.md". If we use this value in the
  // anchor element, browsers will open https://bitburner-official.github.io/help/getting_started.md, which does not
  // point to a valid page, when middle-clicking.
  const externalUrl = getExternalUrl(convertNavigatorHref(href, currentPage).path ?? "");

  // onClick is only triggered when left-clicking an anchor. Middle-clicking triggers onAuxClick instead of onClick, but
  // we don't need to handle onAuxClick because we already convert props.href to a proper external URL.
  // When an anchor element has an href attribute and users middle-click the element, browsers will open that href in a
  // new tab. Note that if the anchor element does not have an href attribute, browsers will activate the autoscroll
  // mode when middle-clicking. In that case, neither onClick nor onAuxClick is triggered.
  const onClick = (event: React.MouseEvent<HTMLElement, MouseEvent>) => {
    // Ctrl or Meta+click: let the browser open the doc in a new tab. No in-game navigation is needed.
    if (event.ctrlKey || event.metaKey) {
      return;
    }
    // When left-clicking the anchor element, by default, browsers navigate the current tab to the specified URL.
    // To perform an in-game UI navigation, we need to cancel this default behavior.
    event.preventDefault();
    navigator.navigate(href);
  };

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
