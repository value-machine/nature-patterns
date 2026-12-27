import type {
  NaturePattern,
  PatternSlider,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { voronoiCracksPattern } from "@/features/nature-patterns/voronoi-cracks/api/voronoiCracksPattern";
import { recursiveBranchingPattern } from "@/features/nature-patterns/recursive-branching/api/recursiveBranchingPattern";
import { curlFlowPattern } from "@/features/nature-patterns/curl-flow/api/curlFlowPattern";
import { reactionDiffusionPattern } from "@/features/nature-patterns/reaction-diffusion/api/reactionDiffusionPattern";
import { snowflakeGrowthPattern } from "@/features/nature-patterns/snowflake-growth/api/snowflakeGrowthPattern";
import { poissonDiscPattern } from "@/features/nature-patterns/poisson-disc/api/poissonDiscPattern";
import { diffusionAggregationPattern } from "@/features/nature-patterns/diffusion-aggregation/api/diffusionAggregationPattern";
import { phyllotaxisPattern } from "@/features/nature-patterns/phyllotaxis/api/phyllotaxisPattern";
import { differentialGrowthPattern } from "@/features/nature-patterns/differential-growth/api/differentialGrowthPattern";
import { causticsPattern } from "@/features/nature-patterns/caustics/api/causticsPattern";
import { crownCanopyPattern } from "@/features/nature-patterns/crown-canopy/api/crownCanopyPattern";
import { windWavesPattern } from "@/features/nature-patterns/wind-waves/api/windWavesPattern";
import { sandRipplesPattern } from "@/features/nature-patterns/sand-ripples/api/sandRipplesPattern";
import { skyScatteringPattern } from "@/features/nature-patterns/sky-scattering/api/skyScatteringPattern";
import { rainRingsPattern } from "@/features/nature-patterns/rain-rings/api/rainRingsPattern";
import { shellGrowthPattern } from "@/features/nature-patterns/shell-growth/api/shellGrowthPattern";
import { ridgedMountainsPattern } from "@/features/nature-patterns/ridged-mountains/api/ridgedMountainsPattern";
import { dropletErosionPattern } from "@/features/nature-patterns/droplet-erosion/api/dropletErosionPattern";
import { domainWarpPattern } from "@/features/nature-patterns/domain-warp/api/domainWarpPattern";
import { fractalCloudsPattern } from "@/features/nature-patterns/fractal-clouds/api/fractalCloudsPattern";
import { spaceColonisationPattern } from "@/features/nature-patterns/space-colonisation/api/spaceColonisationPattern";
import { distanceFieldPebblesPattern } from "@/features/nature-patterns/distance-field-pebbles/api/distanceFieldPebblesPattern";
import { fourierLeafPattern } from "@/features/nature-patterns/fourier-leaf/api/fourierLeafPattern";

/** Every pattern, in the order of the thumbnail grid (mixed so neighbours look different). */
export const NATURE_PATTERNS: readonly NaturePattern[] = [
  voronoiCracksPattern,
  recursiveBranchingPattern,
  curlFlowPattern,
  distanceFieldPebblesPattern,
  dropletErosionPattern,
  reactionDiffusionPattern,
  poissonDiscPattern,
  snowflakeGrowthPattern,
  phyllotaxisPattern,
  causticsPattern,
  crownCanopyPattern,
  windWavesPattern,
  sandRipplesPattern,
  spaceColonisationPattern,
  differentialGrowthPattern,
  skyScatteringPattern,
  rainRingsPattern,
  shellGrowthPattern,
  diffusionAggregationPattern,
  ridgedMountainsPattern,
  domainWarpPattern,
  fractalCloudsPattern,
  fourierLeafPattern,
];

/** Every pattern a visitor can pick: the thumbnails and their modes. */
export const SELECTABLE_PATTERNS: readonly NaturePattern[] = NATURE_PATTERNS.flatMap((p) => [
  p,
  ...(p.modes ?? []),
]);

/** The pattern shown first. */
export const DEFAULT_PATTERN_ID = voronoiCracksPattern.id;

/** Finds a pattern or mode by id; falls back to the first pattern. */
export function findPattern(id: string): NaturePattern {
  return SELECTABLE_PATTERNS.find((p) => p.id === id) ?? NATURE_PATTERNS[0];
}

/** The thumbnail pattern a pattern or mode belongs to; falls back to the first pattern. */
export function findPatternGroup(id: string): NaturePattern {
  return (
    NATURE_PATTERNS.find((p) => p.id === id || p.modes?.some((m) => m.id === id)) ??
    NATURE_PATTERNS[0]
  );
}

/** The choices on a pattern's mode switch: the pattern itself, then its modes. Empty without modes. */
export function listPatternModes(group: NaturePattern): NaturePattern[] {
  return group.modes ? [group, ...group.modes] : [];
}

/** The slider values a pattern opens with. */
export function startValues(pattern: NaturePattern): PatternValues {
  return { a: pattern.a.initial, b: pattern.b.initial };
}

/** Step of a slider input: its own step, or 200 steps across the range. */
export function sliderStep(slider: PatternSlider): number {
  return slider.step ?? (slider.max - slider.min) / 200;
}

/** Shows a slider value with as many decimals as its range needs. */
export function formatSliderValue(value: number, slider: PatternSlider): string {
  if (slider.step !== undefined && slider.step >= 1) return String(Math.round(value));
  if (slider.step === 0.1) return value.toFixed(1);
  return value.toFixed(slider.max < 0.2 ? 3 : 2);
}

/** The "What it costs" line for a pattern; `cpuMs` is the time `make` just took on this device. */
export function describePatternCost(pattern: NaturePattern, cpuMs: number | null): string {
  if (pattern.kind === "gpu") {
    if (pattern.costNote) return pattern.costNote;
    if (pattern.simulation) {
      return `About ${pattern.simulation.stepMs.toFixed(2)} thousandths of a second per step, plus ${pattern.gpuMs.toFixed(2)} to show it. Standing still, it only needs storing.`;
    }
    return `${pattern.gpuMs.toFixed(2)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. Stored as a picture: about 0.04.`;
  }
  if (cpuMs === null) return "Made once, on the processor.";
  const ms = cpuMs < 1 ? "under 1" : String(Math.round(cpuMs));
  return `Made once. On your device just now: ${ms} thousandth${cpuMs >= 1.5 ? "s" : ""} of a second.`;
}
