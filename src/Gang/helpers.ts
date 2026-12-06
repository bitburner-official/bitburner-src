import type { FactionName, GangFactionName, Result } from "@nsdefs";
import { Player } from "@player";
import { getEnumHelper } from "../utils/EnumHelper";
import { GangFactionNameEnum } from "./Enums";

export function canCreateGang(faction: FactionName): Result<{ faction: GangFactionName }> {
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
      message: `${faction} does not allow creating a gang. You can only do that with ${Object.values(
        GangFactionNameEnum,
      ).join(", ")}.`,
    };
  }
  if (!Player.factions.includes(faction)) {
    return { success: false, message: `You are not a member of ${faction}.` };
  }
  return { success: true, faction: gangFaction };
}
