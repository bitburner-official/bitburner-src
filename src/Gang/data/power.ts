import { GangFactionNameEnum } from "@enums";
import type { GangFactionName } from "@nsdefs";

export const PowerMultiplier: Record<GangFactionName, number> = {
  [GangFactionNameEnum.SlumSnakes]: 1,
  [GangFactionNameEnum.Tetrads]: 2,
  [GangFactionNameEnum.TheSyndicate]: 2,
  [GangFactionNameEnum.TheDarkArmy]: 2,
  [GangFactionNameEnum.SpeakersForTheDead]: 5,
  [GangFactionNameEnum.NiteSec]: 2,
  [GangFactionNameEnum.TheBlackHand]: 5,
};
