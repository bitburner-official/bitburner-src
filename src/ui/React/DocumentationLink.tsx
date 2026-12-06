import React from "react";
import { Link, type LinkProps } from "@mui/material";
import { Settings } from "../../Settings/Settings";
import { Page, Router } from "../Router";
import { convertNavigatorHref, getExternalUrl } from "./Documentation";
import { openDocumentationPopUp } from "../../Documentation/root";
import type { FilePath } from "../../Paths/FilePath";

export function DocumentationLink(
  props: React.PropsWithChildren<
    {
      page: string;
    } & LinkProps
  >,
): React.ReactElement {
  const externalUrl = getExternalUrl(convertNavigatorHref(props.page, "" as FilePath).path ?? "");
  return (
    <Link
      href={externalUrl}
      target="_blank"
      color={Settings.theme.info}
      onClick={(event) => {
        // Ctrl or Meta+click: let the browser open the doc in a new tab. No in-game navigation is needed.
        if (event.ctrlKey || event.metaKey) {
          return;
        }
        // Cancel the browser's default navigation to href.
        event.preventDefault();
        if (Router.page() === Page.BitVerse) {
          openDocumentationPopUp(props.page);
          return;
        }
        Router.toPage(Page.Documentation, { docPage: props.page });
      }}
      {...props}
      sx={{ cursor: "pointer", ...props.sx }}
    >
      {props.children}
    </Link>
  );
}
