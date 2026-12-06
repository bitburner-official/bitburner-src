import React from "react";
import { Typography } from "@mui/material";

export function Prose({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <Typography
      component="div"
      sx={{
        "&& > *": { my: 0 },
        "&& > * + *": { mt: "1em" }, // targets every direct child except the first
      }}
    >
      {children}
    </Typography>
  );
}
