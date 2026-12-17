import type {
  NaturePattern,
  PatternSlider,
  PatternValueNames,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";

/** "Turn per leaf (°)" → "TURN_PER_LEAF": the name a slider gets as a constant in copied code. */
export function constantName(label: string): string {
  const name = label
    .replace(/\(.*?\)/g, "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return /^[A-Z]/.test(name) ? name : `V_${name}`;
}

/** The constant names of a pattern's two sliders. */
export function sliderConstantNames(pattern: NaturePattern): PatternValueNames {
  return { a: constantName(pattern.a.label), b: constantName(pattern.b.label) };
}

/** A number as short as it can be without losing what the slider shows (no 0.30000000000000004). */
export function formatNumber(value: number): string {
  return String(Number.parseFloat(value.toPrecision(6)));
}

/** A GLSL float literal: always with a point, so `6` becomes `6.0`. */
export function formatGlslFloat(value: number): string {
  const text = formatNumber(value);
  return /[.e]/.test(text) ? text : `${text}.0`;
}

/** "slider "Cover", 0 to 1": what a constant came from, for its trailing comment. */
export function describeSlider(slider: PatternSlider): string {
  return `slider "${slider.label}", ${formatNumber(slider.min)} to ${formatNumber(slider.max)}`;
}

/** Both sliders as `[name, value, slider]`, in the order A, B. */
export function sliderConstants(
  pattern: NaturePattern,
  values: PatternValues
): [name: string, value: number, slider: PatternSlider][] {
  const names = sliderConstantNames(pattern);
  return [
    [names.a, values.a, pattern.a],
    [names.b, values.b, pattern.b],
  ];
}

/** Wraps text into `// ` comment lines of at most 96 characters. */
export function commentLines(text: string): string[] {
  const lines: string[] = [];
  let line = "//";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line.length + word.length + 1 > 96 && line !== "//") {
      lines.push(line);
      line = "//";
    }
    line += ` ${word}`;
  }
  if (line !== "//") lines.push(line);
  return lines;
}

/** The comment block every copy starts with: what it makes, then the format's own notes. */
export function exportHeader(pattern: NaturePattern, notes: string[]): string {
  return [
    ...commentLines(`${pattern.name}. ${pattern.text.how}`),
    ...commentLines(`Formula: ${pattern.text.formula}`),
    "//",
    ...notes.flatMap(commentLines),
    "// Slider values are the ones on screen when this was copied.",
  ].join("\n");
}

/** Removes `import … from "…";` statements (also multi-line ones) from a source file. */
export function stripImports(source: string): string {
  return source.replace(/^import\s[\s\S]*?\sfrom\s+["'][^"']+["'];?[ \t]*\r?\n/gm, "").trim();
}

/** Makes text safe inside a JavaScript template literal. */
export function escapeTemplate(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

/** "reaction-diffusion" → "reactionDiffusion". */
export function camelCaseId(id: string): string {
  return id.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
}

/** Whether the pattern's GLSL reads the time uniform `T`. */
export function usesTime(glsl: string): boolean {
  return /\bT\b/.test(glsl);
}
