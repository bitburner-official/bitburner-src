import React from "react";
import type { SxProps } from "@mui/system";
import { nsApiPages } from "../pages";
import { AutoCompleteSearchBox } from "../../ui/AutoCompleteSearchBox";
import { convertNavigatorHref, defaultNsApiPage, getExternalUrl } from "../../ui/React/Documentation";
import { Link } from "@mui/material";

/**
 * bitburner.ns.md -> ns
 */
const regex = /^bitburner\.|\.md$/g;

const suggestions = nsApiPages.filter((v) => {
  // index.md in the "markdown" folder is useless.
  return v !== "index.md";
});

type DocumentationAutocompleteProps = {
  sx?: SxProps;
  /**
   * "path" is always "nsDoc/filename.md"
   */
  onChange: (path: string) => void;
  width?: number;
};

export function DocumentationAutocomplete({ sx, onChange, width }: DocumentationAutocompleteProps) {
  return (
    <AutoCompleteSearchBox
      sx={sx}
      placeholder="Search NS API"
      maxSuggestions={10}
      suggestionList={() => suggestions}
      ignoredTextRegex={regex}
      renderOption={(props, option) => {
        // Option is "bitburner.md" or "bitburner.foo.md". We need to convert it to the relative URL format
        // ("./bitburner.md" or "./bitburner.foo.md"); otherwise, the conversion will depend on the fallback branch of
        // convertNavigatorHref ("Internal non-NS docs"), which can lead to subtle bugs.
        const externalUrl = getExternalUrl(convertNavigatorHref(`./${option}`, defaultNsApiPage).path ?? "");
        // MUI types the option props as React.HTMLAttributes<HTMLLIElement> & { key: any } because it expects an <li>.
        // We render an <a>, so we cast to HTMLAttributes<HTMLAnchorElement>. Without the cast, using props.onClick to
        // trigger Autocomplete.onChange triggers two errors: "'onClick' is missing in props validation"
        // (react/prop-types) and "Argument of type 'MouseEvent<HTMLAnchorElement, MouseEvent>' is not assignable to
        // parameter of type 'MouseEvent<HTMLLIElement, MouseEvent>'".
        //
        // The cast is safe because the props only contain generic DOM attributes and event handlers that work with an
        // <a>. Our own code only reads generic mouse event members and passes the event through to onClick. None of it
        // relies on HTMLLIElement-specific properties or methods.
        //
        // The alternative is to wrap <Link> in an <li> and let the click on <Link> bubble up to <li>. That avoids the
        // cast and the props.onClick call (Autocomplete.onChange will be called when the event bubbles to <li>), but it
        // renders an extra <li> per option, and Ctrl/Meta+click will also bubble up and trigger an in-game navigation
        // unless we call stopPropagation. So we use the cast.
        const anchorProps = props as unknown as React.HTMLAttributes<HTMLAnchorElement>;

        return (
          <Link
            {...anchorProps}
            key={option}
            component="a"
            href={externalUrl}
            onClick={(event) => {
              // Ctrl or Meta+click: let the browser open the doc in a new tab. No in-game navigation is needed.
              if (event.ctrlKey || event.metaKey) {
                return;
              }
              // Cancel the browser's default navigation to href. The in-game navigation is done by Autocomplete.onChange,
              // which MUI's onClick triggers.
              event.preventDefault();
              anchorProps.onClick?.(event);
            }}
          >
            {option}
          </Link>
        );
      }}
      onSelection={(__event, path, options, searchValue) => {
        if (!path) {
          return;
        }
        // Press Enter
        if (path === searchValue) {
          if (options.length === 0) {
            return;
          }
          onChange(`nsDoc/${options[0]}`);
        } else {
          // Choose an option.
          onChange(`nsDoc/${path}`);
        }
      }}
      width={width}
    />
  );
}
