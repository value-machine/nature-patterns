import { describe, expect, it } from "vitest";
import ts from "typescript";
import type {
  CpuPattern,
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { SELECTABLE_PATTERNS } from "@/features/nature-patterns/services/patternCatalog";
import {
  SHADER_DIVIDER,
  buildPatternExport,
  listPatternExportFormats,
} from "@/features/nature-patterns/pattern-export/api/patternExport";
import { constantName } from "@/features/nature-patterns/pattern-export/services/patternExportText";

/** GLSL ES 3.00 built-in functions and constructors the patterns may call. */
const GLSL_BUILTINS = new Set(
  (
    "abs acos asin atan ceil clamp cos cross distance dot exp exp2 floor fract fwidth inversesqrt length " +
    "log log2 max min mix mod normalize pow reflect round sign sin smoothstep sqrt step tan " +
    "texture texelFetch textureSize float int bool vec2 vec3 vec4 ivec2 mat2 mat3 for if while return"
  ).split(" ")
);

/** What three.js declares in front of a GLSL3 `ShaderMaterial`'s own code. */
const THREE_PROVIDED = ["uv", "position", "projectionMatrix", "modelViewMatrix", "gl_FragColor"];

const initialValues = (p: NaturePattern): PatternValues => ({ a: p.a.initial, b: p.b.initial });

function stripComments(glsl: string): string {
  return glsl.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Names a shader declares: functions, uniforms, constants, macros, in/out and local variables. */
function declaredNames(glsl: string): Set<string> {
  const names = new Set<string>();
  const add = (re: RegExp): void => {
    for (const m of glsl.matchAll(re)) for (const n of m[1].split(/\s*,\s*/)) names.add(n.trim());
  };
  add(/\b(?:float|vec[234]|int|void|mat2|bool)\s+(\w+)\s*\(/g);
  add(/\buniform\s+\w+\s+([\w\s,]+);/g);
  add(/\bconst\s+float\s+(\w+)/g);
  add(/#define\s+(\w+)/g);
  // Local variables, also the later ones in `float a=1.,L=2.;`.
  for (const [, , list] of glsl.matchAll(/\b(float|i?vec[234]|int|mat2|bool)\s+([^;(]+)/g))
    for (const [, n] of list.matchAll(/(?:^|,)\s*(\w+)\s*(?:\[\d+\])?\s*(?==|,|$)/g)) names.add(n);
  return names;
}

/** Functions the shader calls but neither defines nor gets from GLSL. */
function undefinedCalls(code: string, declared: Set<string>): string[] {
  return [...code.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)]
    .map((m) => m[1])
    .filter((name) => !GLSL_BUILTINS.has(name) && !declared.has(name) && name !== "main")
    .map((name) => `calls ${name}() but never defines it`);
}

/** Capitalised names (uniforms, constants) and uSim used without a declaration. */
function undeclaredNames(code: string, declared: Set<string>): string[] {
  const used = [...code.replace(/#define\s+\w+/g, "").matchAll(/\b[A-Z][A-Z0-9_]*\b|\buSim\b/g)];
  const sampler = /uniform\s+sampler2D\s+uSim/.test(code);
  return used
    .map((m) => m[0])
    .filter((name) => (name === "uSim" ? !sampler : !declared.has(name)))
    .map((name) => `uses ${name} but never declares it`);
}

/** Problems that keep a shader from compiling on its own; an empty list passes. */
function shaderProblems(glsl: string, provided: string[] = []): string[] {
  const code = stripComments(glsl);
  const declared = declaredNames(code);
  provided.forEach((n) => declared.add(n));
  const problems = [...undefinedCalls(code, declared), ...undeclaredNames(code, declared)];
  if (code.split("{").length !== code.split("}").length) problems.push("braces do not balance");
  if (!/void\s+main\s*\(\s*\)/.test(code)) problems.push("has no main()");
  return [...new Set(problems)];
}

/** The shader strings inside a three.js snippet (the template literals marked `/* glsl *\/`). */
function threeShaders(code: string): string[] {
  return [...code.matchAll(/\/\* glsl \*\/ `([\s\S]*?)`;/g)].map((m) => m[1].replace(/\\`/g, "`"));
}

function transpile(code: string): { js: string; errors: number } {
  const out = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    reportDiagnostics: true,
  });
  return { js: out.outputText, errors: out.diagnostics?.length ?? 0 };
}

const gpuPatterns = SELECTABLE_PATTERNS.filter((p) => p.kind === "gpu");
const cpuPatterns = SELECTABLE_PATTERNS.filter((p): p is CpuPattern => p.kind === "cpu");

describe("buildPatternExport, GLSL", () => {
  it.each(gpuPatterns.map((p) => [p.id, p] as const))(
    "should give shaders that stand on their own when %s is copied as GLSL",
    (_id, pattern) => {
      const code = buildPatternExport(pattern, initialValues(pattern), "glsl");
      const shaders = code.includes(SHADER_DIVIDER)
        ? code.split(new RegExp(`^${SHADER_DIVIDER}.*$`, "m")).slice(1)
        : [code];
      expect(shaders.length).toBe(pattern.kind === "gpu" && pattern.simulation ? 2 : 1);
      for (const shader of shaders) {
        expect(shader.trimStart().startsWith("#version 300 es\n")).toBe(true);
        expect(shaderProblems(shader)).toEqual([]);
      }
    }
  );

  it("should write the current slider values as named constants when the sliders moved", () => {
    const clouds = SELECTABLE_PATTERNS.find((p) => p.id === "fractal-clouds") as NaturePattern;
    const code = buildPatternExport(clouds, { a: 0.3, b: 4 }, "glsl");
    expect(code).toContain("const float COVER = 0.3;");
    expect(code).toContain("const float LAYERS = 4.0;");
    expect(code).toContain("#define A COVER");
    expect(code).not.toMatch(/uniform float[^;]*\bA\b/);
  });

  it("should use the same pattern GLSL the app renders when a pattern is copied", () => {
    for (const p of gpuPatterns)
      if (p.kind === "gpu")
        expect(buildPatternExport(p, initialValues(p), "glsl")).toContain(p.glsl);
  });
});

describe("buildPatternExport, three.js", () => {
  it.each(gpuPatterns.map((p) => [p.id, p] as const))(
    "should give valid TypeScript with standalone shaders when %s is copied for three.js",
    (_id, pattern) => {
      const code = buildPatternExport(pattern, initialValues(pattern), "three");
      expect(transpile(code).errors).toBe(0);
      const shaders = threeShaders(code);
      expect(shaders.length).toBe(pattern.kind === "gpu" && pattern.simulation ? 3 : 2);
      for (const shader of shaders) expect(shaderProblems(shader, THREE_PROVIDED)).toEqual([]);
      expect(code).toContain(`${constantName(pattern.a.label)}: { value: `);
    }
  );
});

describe("buildPatternExport, TypeScript", () => {
  it.each(cpuPatterns.map((p) => [p.id, p] as const))(
    "should place exactly what the app places when the copied %s code runs on its own",
    (_id, pattern) => {
      const values = { a: pattern.a.max, b: pattern.b.min };
      const code = buildPatternExport(pattern, values, "typescript");
      expect(code).not.toMatch(/^import\s/m);
      const { js, errors } = transpile(code);
      expect(errors).toBe(0);
      const exports: Record<string, (w: number, h: number) => unknown> = {};
      new Function("exports", js)(exports);
      const made = pattern.make(400, 300, values) as unknown;
      const copied =
        pattern.id === "poisson-disc"
          ? { spaced: exports[pattern.copy.entry](200, 300) }
          : exports[pattern.copy.entry](400, 300);
      const expected =
        pattern.id === "poisson-disc" ? { spaced: (made as { spaced: unknown }).spaced } : made;
      expect(copied).toEqual(expected);
    }
  );

  it("should move the copied pieces exactly as the app does when a copied pattern keeps moving", () => {
    const moving = cpuPatterns.filter((p) => p.motion);
    expect(moving.length).toBeGreaterThan(0);
    for (const pattern of moving) {
      const values = initialValues(pattern);
      const { js } = transpile(buildPatternExport(pattern, values, "typescript"));
      const exports: Record<string, (...args: unknown[]) => unknown> = {};
      new Function("exports", js)(exports);
      const copied = exports[pattern.copy.entry](200, 150);
      const made = pattern.make(200, 150, values);
      for (let i = 0; i < 5; i++) {
        exports[pattern.motion?.entry ?? ""](copied, 1 / 60);
        pattern.motion?.step(made, values, 1 / 60);
      }
      expect(copied, pattern.id).toEqual(made);
    }
  });

  it("should offer only TypeScript when the pattern is made on the processor", () => {
    for (const p of cpuPatterns)
      expect(listPatternExportFormats(p).map((f) => f.value)).toEqual(["typescript"]);
  });
});

describe("constantName", () => {
  it("should drop the unit and use capitals when a label has a unit in brackets", () => {
    expect(constantName("Turn per leaf (°)")).toBe("TURN_PER_LEAF");
  });

  it("should give every slider of a pattern a different name when the pattern is copied", () => {
    for (const p of SELECTABLE_PATTERNS)
      expect(constantName(p.a.label), p.id).not.toBe(constantName(p.b.label));
  });
});
