import React from "react";

import { AchievementList } from "./AchievementList";
import { achievements } from "./Achievements";
import { Typography } from "@mui/material";
import { Player } from "@player";

export function AchievementsRoot() {
  return (
    <div style={{ width: "100%" }}>
      <Typography variant="h4">Achievements</Typography>
      <Typography>
        Achievements are persistent rewards for various actions and challenges. A limited number of Bitburner
        achievements have corresponding achievements in Steam.
      </Typography>
      <AchievementList achievements={Object.values(achievements)} playerAchievements={Player.achievements} />
    </div>
  );
}
