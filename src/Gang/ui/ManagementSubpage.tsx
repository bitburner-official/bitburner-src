import React from "react";
import { GangStats } from "./GangStats";
import { GangMemberList } from "./GangMemberList";
import { useGang } from "./Context";
import { Typography } from "@mui/material";
import { Prose } from "../../ui/React/Prose";

/** React Component for the subpage that manages gang members, the main page. */
export function ManagementSubpage(): React.ReactElement {
  const gang = useGang();
  return (
    <>
      <Prose>
        <Typography variant="h4" color="primary">
          {gang.facName} (your Gang)
        </Typography>
        <Typography>
          If a gang member is not earning much money or respect, the task you assigned might be too difficult. Consider
          assigning an easier task, or training them. Tasks closer to the top of the dropdown list are generally easier.
          Alternatively, low production might be a sign that your wanted level is too high. Consider doing{" "}
          {gang.isHackingGang ? "Ethical Hacking or " : ""}
          Vigilante Justice to lower your wanted level.
        </Typography>
        <Typography>
          Installing Augmentations does NOT reset progress with your Gang, however ascension multipliers will decrease
          slightly. Furthermore, after installing Augmentations, you will automatically join whatever Faction you
          created your gang with.
        </Typography>
        <Typography>You can also manage your gang programmatically through Netscript using the Gang API.</Typography>
      </Prose>
      <br />
      <GangStats />
      <br />

      <GangMemberList />
    </>
  );
}
