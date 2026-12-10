import React from "react";
import { Typography } from "@mui/material";

/**
 * Use Prose to handle the spacing in blocks of prose, rather than using <br />s to space things manually.
 * Prose targets every direct child except the first.
 * Prose only works on block elements.
 * If there's any bare text, wrap it in <Typography>.
 * If there's a group of children under Prose where you want there to be only one margin above them, wrap them in a <div>.
 * Note that Prose will silently override its children's own vertical margins.
 */
export function Prose({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <Typography
      component="div"
      sx={{
        "&& > *": { my: 0 },
        "&& > * + *": { mt: "1em" },
      }}
    >
      {children}
    </Typography>
  );
}
