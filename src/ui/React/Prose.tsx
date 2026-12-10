import React from "react";
import { Typography } from "@mui/material";
import { Settings } from "../../Settings/Settings";
import { defaultStyles } from "../../Themes/Styles";

/**
 * Use Prose to handle the spacing in blocks of prose, rather than using <br />s to space things manually.
 * Prose targets every direct child except the first.
 * The gap is 1em at the default line height, and scales with the player's line height setting.
 * Prose only works on block elements.
 * If there's any bare text, wrap it in <Typography>.
 * If there's a group of children under Prose and you want them to share one margin, wrap them in a <div>.
 * Note that Prose will silently override its children's own vertical margins.
 */
export function Prose({ children }: { children: React.ReactNode }): React.ReactElement {
  const margin = `${Settings.styles.lineHeight / defaultStyles.lineHeight}em`;
  return (
    <Typography
      component="div"
      sx={{
        "&& > *": { my: 0 },
        "&& > * + *": { mt: margin },
      }}
    >
      {children}
    </Typography>
  );
}
