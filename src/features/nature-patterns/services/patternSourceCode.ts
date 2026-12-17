import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { buildPatternFragmentShader } from "@/features/nature-patterns/services/patternShaderSource";
import poissonDiscSource from "@/features/nature-patterns/poisson-disc/api/poissonDiscPattern.ts?raw";
import phyllotaxisSource from "@/features/nature-patterns/phyllotaxis/api/phyllotaxisPattern.ts?raw";
import recursiveBranchingSource from "@/features/nature-patterns/recursive-branching/api/recursiveBranchingPattern.ts?raw";
import seededRandomSource from "@/features/nature-patterns/services/seededRandom.ts?raw";

const CPU_SOURCES: Record<string, string> = {
  "poisson-disc": poissonDiscSource,
  phyllotaxis: phyllotaxisSource,
  "recursive-branching": recursiveBranchingSource,
};

/** What the code panel shows and copies, and in which language. */
export interface PatternSourceCode {
  language: "GLSL" | "TypeScript";
  code: string;
}

/**
 * The real source of a pattern, ready to paste on its own: GPU patterns give the complete
 * fragment shader (uniforms, noise library, pattern, main); CPU patterns give their module plus
 * the seeded random helper it imports.
 */
export function getPatternSourceCode(pattern: NaturePattern): PatternSourceCode {
  if (pattern.kind === "gpu") {
    const sim = pattern.simulation
      ? `\n\n// --- simulation step: run this into the other of two float textures, then swap ---\n${pattern.simulation.stepGlsl}\n`
      : "";
    return { language: "GLSL", code: buildPatternFragmentShader(pattern.glsl) + sim };
  }
  const usesRandom = CPU_SOURCES[pattern.id]?.includes("createSeededRandom") ?? false;
  const helper = usesRandom ? `\n\n// --- services/seededRandom.ts ---\n${seededRandomSource}` : "";
  return { language: "TypeScript", code: (CPU_SOURCES[pattern.id] ?? "") + helper };
}
