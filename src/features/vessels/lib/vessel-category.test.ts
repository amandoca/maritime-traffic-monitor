import { describe, expect, it } from "vitest";
import { getVesselCategory } from "./vessel-category";

describe("getVesselCategory", () => {
  it.each([
    [70, "cargo"],
    [79, "cargo"],
    [80, "tanker"],
    [60, "passenger"],
    [30, "fishing"],
    [52, "tug"],
    [0, "other"],
    [null, "other"],
  ] as const)("converte o tipo AIS %s em %s", (aisType, expected) => {
    expect(getVesselCategory(aisType)).toBe(expected);
  });
});
