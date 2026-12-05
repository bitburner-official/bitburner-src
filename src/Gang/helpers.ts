import type { FactionName, Result } from "@nsdefs";
import { Player } from "@player";
import { type GangFactionName } from "./Enums";
import { GangConstants } from "./data/Constants";
import { getEnumHelper } from "../utils/EnumHelper";

export function canCreateGang(faction: FactionName): Result<{ gangFactionName: GangFactionName }> {
  if (Player.gang) {
    return { success: false, message: "You already have a gang." };
  }
  const checkResult = Player.canAccessGang();
  if (!checkResult.success) {
    return { success: false, message: checkResult.message };
  }
  const gangFaction = getEnumHelper("GangFactionNameEnum").getMember(faction);
  if (gangFaction === undefined) {
    return {
      success: false,
      message: `${faction} does not allow creating a gang. You can only do that with ${GangConstants.Names.join(
        ", ",
      )}.`,
    };
  }
  if (!Player.factions.includes(gangFaction)) {
    return { success: false, message: `You are not a member of ${gangFaction}.` };
  }
  return { success: true, gangFactionName: gangFaction };
}
