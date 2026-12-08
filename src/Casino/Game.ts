import { Player } from "@player";
import { dialogBoxCreate } from "../ui/React/DialogBox";
import { clampNumber } from "../utils/helpers/clampNumber";

const gainLimit = 10e9;

export function applyCasinoOutcome(amount: number): void {
  const maxGain = clampNumber(gainLimit - Player.getCasinoWinnings(), 0);
  const actualChange = clampNumber(amount, -Infinity, maxGain);
  if (actualChange !== 0) {
    Player.gainMoney(actualChange, "casino");
  }
  // Call checkCasinoLimit for its UI side effect; otherwise, the player may be confused when they don't gain as much as
  // they think because they've reached the casino winnings limit.
  if (amount > 0) {
    checkCasinoLimit();
  }
}

/**
 * Check whether the player has reached the casino winnings limit.
 *
 * This function has a UI side effect. If the player cannot win more, it shows the "Get out of here" popup.
 */
export function checkCasinoLimit(): boolean {
  const reached = Player.getCasinoWinnings() >= gainLimit;
  if (reached) {
    dialogBoxCreate("Alright cheater get out of here. You're not allowed here anymore.");
  }
  return reached;
}

export function hasEnoughMoney(bet: number): boolean {
  const result = Player.canAfford(bet);
  if (!result) {
    dialogBoxCreate("You do not have enough money.");
  }
  return result;
}
