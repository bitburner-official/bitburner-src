import { Player } from "@player";
import { CodingContractName } from "@enums";
import { generateDummyContract } from "../../../src/CodingContract/ContractGenerator";
import { CodingContractRewardType } from "../../../src/CodingContract/Contract";
import { getNS, initGameEnvironment, setupBasicTestingEnvironment } from "../Utilities";
import { SpecialServers } from "../../../src/Server/data/SpecialServers";

beforeAll(() => {
  initGameEnvironment();
});

beforeEach(() => {
  setupBasicTestingEnvironment();
});

/** Creates a contract on home that grants a money reward, and returns its filename and correct answer. */
function createMoneyContract() {
  const home = Player.getHomeComputer();
  const filename = generateDummyContract(CodingContractName.FindLargestPrimeFactor, home);
  if (!filename) throw new Error("Cannot generate contract");
  const contract = home.getContract(filename);
  if (!contract) throw new Error("Contract not found after generation");
  contract.reward = { type: CodingContractRewardType.Money };
  const answer = contract.getAnswer();
  if (typeof answer !== "number") throw new Error("Unexpected answer type");
  return { filename, answer, maxTries: contract.getMaxNumTries() };
}

describe("getContract().submit", () => {
  test("cannot be resubmitted after a successful submission", () => {
    const ns = getNS(SpecialServers.Home);
    const { filename, answer } = createMoneyContract();
    const contract = ns.codingcontract.getContract(filename);

    const moneyBefore = Player.money;
    expect(contract.submit(answer)).not.toStrictEqual("");
    const moneyAfterFirstSubmit = Player.money;
    expect(moneyAfterFirstSubmit).toBeGreaterThan(moneyBefore);
    expect(Player.getHomeComputer().getContract(filename)).toBeNull();

    expect(() => contract.submit(answer)).toThrow("Cannot find contract");
    expect(() => contract.numTriesRemaining()).toThrow("Cannot find contract");
    expect(Player.money).toStrictEqual(moneyAfterFirstSubmit);
  });

  test("cannot be submitted after the contract self-destructs", () => {
    const ns = getNS(SpecialServers.Home);
    const { filename, answer, maxTries } = createMoneyContract();
    const contract = ns.codingcontract.getContract(filename);

    for (let i = 0; i < maxTries; i++) {
      expect(contract.submit(answer + 1)).toStrictEqual("");
    }
    expect(Player.getHomeComputer().getContract(filename)).toBeNull();

    const moneyBefore = Player.money;
    expect(() => contract.submit(answer)).toThrow("Cannot find contract");
    expect(() => contract.numTriesRemaining()).toThrow("Cannot find contract");
    expect(Player.money).toStrictEqual(moneyBefore);
  });
});
