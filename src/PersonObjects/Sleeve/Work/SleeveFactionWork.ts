import { Player } from "@player";
import { Generic_fromJSON, type IReviverValue } from "../../../utils/JSONReviver";
import { makeSerializable } from "../../../utils/GenericReviver";
import { Sleeve } from "../Sleeve";
import { applySleeveGains, SleeveBaseWork, SleeveWorkType } from "./Work";
import { FactionNameEnum, FactionWorkType } from "@enums";
import { Factions } from "../../../Faction/Factions";
import { calculateFactionExp, calculateFactionRep } from "../../../Work/Formulas";
import { Faction } from "../../../Faction/Faction";
import { scaleWorkStats, WorkStats } from "../../../Work/WorkStats";
import { getEnumHelper } from "../../../utils/EnumHelper";
import { FactionName } from "../../../ScriptEditor/NetscriptDefinitions";

interface SleeveFactionWorkParams {
  factionWorkType: FactionWorkType;
  factionName: FactionName;
}

export const isSleeveFactionWork = (w: SleeveBaseWork | null): w is SleeveFactionWork =>
  w !== null && w.type === SleeveWorkType.FACTION;

export class SleeveFactionWork extends SleeveBaseWork {
  type: SleeveWorkType.FACTION = SleeveWorkType.FACTION;
  factionWorkType: FactionWorkType;
  factionName: FactionName;

  constructor(params?: SleeveFactionWorkParams) {
    super();
    this.factionWorkType = params?.factionWorkType ?? FactionWorkType.hacking;
    this.factionName = params?.factionName ?? FactionNameEnum.Sector12;
  }

  getExpRates(sleeve: Sleeve): WorkStats {
    return scaleWorkStats(calculateFactionExp(sleeve, this.factionWorkType), sleeve.shockBonus(), false);
  }

  getReputationRate(sleeve: Sleeve): number {
    return calculateFactionRep(sleeve, this.factionWorkType, this.getFaction().favor) * sleeve.shockBonus();
  }

  getFaction(): Faction {
    const f = Factions[this.factionName];
    if (!f) throw new Error(`Faction work started with invalid / unknown faction: '${this.factionName}'`);
    return f;
  }

  process(sleeve: Sleeve, cycles: number) {
    if (this.factionName === Player.gang?.facName) return sleeve.stopWork();

    const exp = this.getExpRates(sleeve);
    applySleeveGains(sleeve, exp, cycles);
    const rep = this.getReputationRate(sleeve);
    this.getFaction().playerReputation += rep * cycles;
  }

  APICopy() {
    return {
      type: SleeveWorkType.FACTION as const,
      factionWorkType: this.factionWorkType,
      factionName: this.factionName,
      nextCompletion: this.nextCompletion,
    };
  }

  /** Custom load handling */
  static jsonReviver(value: IReviverValue): SleeveFactionWork {
    const factionWork = Generic_fromJSON(SleeveFactionWork, value.data, SleeveFactionWork.includedKeys);
    factionWork.factionWorkType = getEnumHelper("FactionWorkType").getMember(factionWork.factionWorkType, {
      alwaysMatch: true,
    });
    factionWork.factionName = getEnumHelper("FactionNameEnum").getMember(factionWork.factionName, {
      alwaysMatch: true,
    });
    return factionWork;
  }

  static includedKeys = makeSerializable("SleeveFactionWork", SleeveFactionWork);
}
