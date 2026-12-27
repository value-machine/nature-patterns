import { describe, expect, it } from "vitest";
import {
  DEFAULT_PATTERN_ID,
  SELECTABLE_PATTERNS,
  findPattern,
  startValues,
} from "@/features/nature-patterns/services/patternCatalog";
import {
  buildPatternLink,
  readPatternLink,
} from "@/features/nature-patterns/pattern-link/api/patternLink";

describe("pattern links", () => {
  it("should read back the same picture when a link holds start values or a preset", () => {
    for (const pattern of SELECTABLE_PATTERNS) {
      const presets = (pattern.presets ?? []).map(({ a, b }) => ({ a, b }));
      for (const values of [startValues(pattern), ...presets]) {
        const picture = { id: pattern.id, values };
        expect(readPatternLink(buildPatternLink(picture)), pattern.id).toEqual(picture);
      }
    }
  });

  it("should show the first pattern at its start values when the pattern is missing or unknown", () => {
    const first = { id: DEFAULT_PATTERN_ID, values: startValues(findPattern(DEFAULT_PATTERN_ID)) };
    for (const search of ["", "?a=1&b=1", "?pattern=&a=1", "?pattern=__proto__&a=1", "?%"])
      expect(readPatternLink(search), search).toEqual(first);
  });

  it("should use the start value when a slider value is missing or no number", () => {
    const start = startValues(findPattern("phyllotaxis"));
    for (const query of ["", "&a=&b=%20", "&a=abc&b=12px", "&a=NaN&b=Infinity"])
      expect(readPatternLink(`?pattern=phyllotaxis${query}`).values, query).toEqual(start);
  });

  it("should use the nearest end when a slider value is out of range", () => {
    const { a, b } = findPattern("phyllotaxis");
    expect(readPatternLink("?pattern=phyllotaxis&a=-1e9&b=1e9").values).toEqual({
      a: a.min,
      b: b.max,
    });
  });

  it("should land on a whole step when the slider has a set step", () => {
    // Lobes run 1, 3, 5, 7, 9.
    expect(readPatternLink("?pattern=fourier-leaf&a=6.2").values.a).toBe(7);
    expect(readPatternLink("?pattern=lsystem-tree&b=2.4").values.b).toBe(2);
  });

  it("should leave out floating-point noise when it writes a value", () => {
    const values = { a: 0.05979999999999999, b: 0.062 };
    expect(buildPatternLink({ id: "reaction-diffusion", values })).toBe(
      "?pattern=reaction-diffusion&a=0.0598&b=0.062"
    );
  });
});
