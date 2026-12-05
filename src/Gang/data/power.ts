import { FactionNameEnum } from "@enums";
export const PowerMultiplier: Record<string, number | undefined> = {
  [FactionNameEnum.SlumSnakes]: 1,
  [FactionNameEnum.Tetrads]: 2,
  [FactionNameEnum.TheSyndicate]: 2,
  [FactionNameEnum.TheDarkArmy]: 2,
  [FactionNameEnum.SpeakersForTheDead]: 5,
  [FactionNameEnum.NiteSec]: 2,
  [FactionNameEnum.TheBlackHand]: 5,
};
