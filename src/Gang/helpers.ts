import { FactionName, GangFactionName, Result } from "@nsdefs";
import { Player } from "@player";
import { GangFactionNameEnum } from "./Enums";

export function canCreateGang(faction: FactionName): Result {
  if (Player.gang) {
    return { success: false, message: "You already have a gang." };
  }
  const checkResult = Player.canAccessGang();
  if (!checkResult.success) {
    return { success: false, message: checkResult.message };
  }
  isValidGangFaction(faction);
  if (!Player.factions.includes(faction)) {
    return { success: false, message: `You are not a member of ${faction}.` };
  }
  return { success: true };
}

/**
 * Return the factionName typed as GangFactionName or throw
 */
export function isValidGangFaction(factionName: FactionName): GangFactionName {
  for (const gangFactionName of Object.values(GangFactionNameEnum)) {
    if (gangFactionName === factionName) {
      return gangFactionName;
    }
  }
  throw new Error(`${factionName} is not a valid gang faction.`);
}
