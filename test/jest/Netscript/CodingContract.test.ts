import { Player } from "@player";
import { getNS, initGameEnvironment, setupBasicTestingEnvironment } from "../Utilities";

beforeAll(() => {
  initGameEnvironment();
});

beforeEach(() => {
  setupBasicTestingEnvironment();
});

describe("ns.codingcontract.getContract", () => {
  test("submit() should not work on a contract that no longer exists", () => {
    const ns = getNS();
    const filename = ns.codingcontract.createDummyContract("Total Ways to Sum");
    if (filename == null) {
      throw new Error("Cannot create dummy contract");
    }
    const contract = ns.codingcontract.getContract(filename);

    // Solve/self-destruct the contract by removing it from the server
    Player.getHomeComputer().removeContract(filename);

    // The closure created before the removal must not be able to submit an answer anymore
    expect(() => contract.submit(1)).toThrow(/Cannot find contract/);
  });
});
