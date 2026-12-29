import * as swc from "@swc/wasm-web";
import { FileType, transformScript } from "../../../src/utils/ScriptTransformer";

test("reuse SWC transforms only for matching source and file type", () => {
  const transform = jest.spyOn(swc, "transformSync");
  const code = "export const x = 1;";
  const first = transformScript(code, FileType.JSX);

  expect(transformScript(code, FileType.JSX)).toEqual(first);
  expect(transform).toHaveBeenCalledTimes(1);

  transformScript(code, FileType.TSX);
  transformScript("export const x = 2;", FileType.JSX);
  expect(transform).toHaveBeenCalledTimes(3);
});
