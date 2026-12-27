import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  SNOWFLAKE_GROWTH_SIZE,
  createSnowflakeGrowthSeed,
} from "@/features/nature-patterns/snowflake-growth/api/snowflakeGrowthSeed";
import seedSource from "@/features/nature-patterns/snowflake-growth/api/snowflakeGrowthSeed.ts?raw";
import { reactionDiffusionPattern } from "@/features/nature-patterns/reaction-diffusion/api/reactionDiffusionPattern";

/** Simulation steps per animation frame while the crystal grows. */
const STEPS_PER_FRAME = 3;

/**
 * Software-renderer timings in thousandths of a second (step on 256 × 256, display at 824 × 889):
 * this pattern against the spots pattern, whose step and display were measured on the chip.
 */
const SOFTWARE_MS = { step: 6.3, display: 11, referenceStep: 0.9, referenceDisplay: 26 };

/**
 * Second copy of "software timing scaled by a measured reference pattern": the first is
 * `estimateCanopyCost` in `crown-canopy/api/canopyGlsl.ts`. A third use extracts it (code-style F2).
 *
 * Cost fields. The reference graphics chip could not be reached, so both figures are this
 * pattern's software-renderer times scaled by the spots pattern, which was measured on both.
 */
function estimateSnowflakeCost(): { stepMs: number; gpuMs: number; costNote: string } {
  const reference = reactionDiffusionPattern;
  const referenceStepMs = reference.simulation?.stepMs ?? 0;
  const scale = (software: number, softwareReference: number, chip: number): number =>
    Math.round((software / softwareReference) * chip * 100) / 100;
  const stepMs = scale(SOFTWARE_MS.step, SOFTWARE_MS.referenceStep, referenceStepMs);
  const gpuMs = scale(SOFTWARE_MS.display, SOFTWARE_MS.referenceDisplay, reference.gpuMs);
  return {
    stepMs,
    gpuMs,
    costNote: `About ${stepMs.toFixed(2)} thousandths of a second per step, ${STEPS_PER_FRAME} steps a frame while it grows, plus ${gpuMs.toFixed(2)} to show it. Both are estimates: this pattern was timed in a software renderer only, where a step took ${SOFTWARE_MS.step} thousandths against ${SOFTWARE_MS.referenceStep} for a step of the spots pattern, which takes ${referenceStepMs} on a laptop graphics chip, and showing it took ${SOFTWARE_MS.display} against ${SOFTWARE_MS.referenceDisplay}. Not measured on a real graphics chip or a phone. Once grown, it only needs storing.`,
  };
}

const cost = estimateSnowflakeCost();

/**
 * A snow crystal growing from one frozen cell: Reiter's cellular model on a hexagonal grid.
 * Rule after C. Reiter, "A local cellular model for snow crystal growth" (Chaos, Solitons &
 * Fractals 23, 2005), as summarised by Li and Schaposnik (arXiv 1505.02042); the GLSL is written here.
 */
export const snowflakeGrowthPattern: GpuPattern = {
  kind: "gpu",
  id: "snowflake-growth",
  name: "Snowflake growth",
  subject: "ice",
  span: 1,
  animated: true,
  gpuMs: cost.gpuMs,
  costNote: cost.costNote,
  a: { label: "Humidity", min: 0.35, max: 0.65, initial: 0.5 },
  b: { label: "Thickening", min: 0, max: 1, initial: 0.6 },
  presets: [
    { label: "Fern", a: 0.5, b: 0.6 },
    { label: "Thin star", a: 0.42, b: 0 },
    { label: "Fat star", a: 0.35, b: 1 },
    { label: "Ribbed star", a: 0.65, b: 0 },
    { label: "Lace", a: 0.65, b: 1 },
  ],
  text: {
    how: "Six-sided cells that each hold some water. A cell freezes when it holds enough. Cells that touch ice keep all the vapour that reaches them; all the others share theirs with their neighbours.",
    formula: "at the ice: water + thickening + ½ · mean vapour around it",
    why: "A tip sticks out into air that still has vapour, so it is fed first and outruns the hollows behind it. The six-sided grid gives six arms, as the six-sided lattice of real ice does (Reiter, 2005).",
    goodFor:
      "Snowflakes, frost and crystals. Grow it once and keep the texture, or show the growth itself as a freezing effect.",
  },
  glsl: `// Water between cells: straight blend of the three nearest cell centres. x = water, yz = its slope per cell
vec3 waterAt(vec2 h){ ivec2 c=ivec2(floor(h)); vec2 f=fract(h); bool up=f.x+f.y>1.;
  vec3 k=up?vec3(f.x+f.y-1.,1.-f.y,1.-f.x):vec3(1.-f.x-f.y,f.x,f.y);    // weights of the triangle's corners
  #define W(x,y) dot(texelFetch(uSim,c+ivec2(x,y),0).rg,vec2(1))
  vec3 w=vec3(up?W(1,1):W(0,0),W(1,0),W(0,1));
  return vec3(dot(k,w),up?vec2(w.x-w.z,w.x-w.y):vec2(w.y-w.x,w.z-w.x)); }
vec3 col(vec2 p){ vec2 h=vec2(p.y-p.x*.57735,p.x*1.1547)*280.;           // position -> hexagonal (axial) cells, one arm upright
  bool inside=max(max(abs(h.x),abs(h.y)),abs(h.x+h.y))<123.;
  vec3 w=inside?waterAt(h+128.):vec3(A,0,0);                             // past the rim: plain humid air
  vec2 slope=vec2((w.z-.5*w.y)*1.1547,w.y);                              // slope back in x, y
  float edge=max(fwidth(w.x)*.7,1e-4), frozen=smoothstep(1.-edge,1.+edge,w.x);     // ice starts at 1, softened over a pixel
  float glint=clamp(length(slope)*1.3+dot(slope,vec2(-.5,.7))*.5+(w.x-1.)*.55,0.,1.);
  vec3 air=mix(vec3(.015,.03,.07),vec3(.05,.1,.2),clamp(w.x/A,0.,1.));   // darker where the vapour is used up
  return mix(air,mix(vec3(.33,.55,.82),vec3(.95,.98,1),glint),frozen); }`,
  simulation: {
    size: SNOWFLAKE_GROWTH_SIZE,
    warmupSteps: 1800,
    stepsPerFrame: STEPS_PER_FRAME,
    stepMs: cost.stepMs,
    initialState: () => createSnowflakeGrowthSeed(SNOWFLAKE_GROWTH_SIZE),
    seedSource,
    seedFunction: "createSnowflakeGrowthSeed",
    channels: "red + green = water in the cell; 1 or more is ice",
    startState:
      "all zeros. The step shader seeds it on the first step: one frozen cell in the middle, the humidity everywhere else.",
    stepGlsl: `// Hexagonal cells in axial coordinates: cell (q, r) is texel (q, r) + 128.
// Water = red + green: red in steps of 1/1024, green the rest (half floats alone are too coarse).
const ivec2 MID=ivec2(128); const int RIM=124; const float REST=720.;
const ivec2 HEX[6]=ivec2[6](ivec2(1,0),ivec2(0,1),ivec2(-1,1),ivec2(-1,0),ivec2(0,-1),ivec2(1,-1));
float water(ivec2 c){ vec2 t=texelFetch(uSim,c,0).rg; return t.r+t.g; }
bool ice(ivec2 c){ return water(c)>=1.; }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy), h=c-MID;
  vec4 note=texelFetch(uSim,ivec2(0),0);                                // corner texel: rest counter, sliders it grew with
  vec2 sliders=floor(vec2(A,B)*1000.+.5);
  bool again=note.gb!=sliders||note.r>=REST, arrived=ice(MID+ivec2(RIM-2,0));
  if(c==ivec2(0)){ o=vec4(again||!arrived?0.:note.r+1.,sliders,1); return; }
  float s=water(c), extra=1e-4*pow(16.,B);                              // water the ice gains by itself: 0.0001 to 0.0016
  if(again) s=h==ivec2(0)?1.:A;                                         // start: one frozen cell in even humidity
  else if(max(max(abs(h.x),abs(h.y)),abs(h.x+h.y))>=RIM) s=A;           // the rim keeps supplying vapour
  else if(!arrived){                                                    // arrived: an arm is at the rim, rest
    float w[6]; bool mid[6], far[6], mine=s>=1., near=mine;
    for(int i=0;i<6;i++){ w[i]=water(c+HEX[i]); near=near||w[i]>=1.;
      far[i]=ice(c+2*HEX[i]); mid[i]=ice(c+HEX[i]+HEX[(i+1)%6]); }
    float mean=0.;                                                      // vapour u of the six neighbours:
    for(int i=0;i<6;i++){ int l=(i+5)%6, r=(i+1)%6;                     // a cell at the ice (it or a neighbour frozen) gives none
      bool held=mine||w[i]>=1.||w[l]>=1.||w[r]>=1.||far[i]||mid[i]||mid[l];
      mean+=held?0.:w[i]/6.; }
    s=near? s+extra+.5*mean : s+.5*(mean-s); }                          // at the ice: keep all and add; else: share
  s=min(s,1.99); float coarse=floor(s*1024.)/1024.; o=vec4(coarse,s-coarse,0,1); }`,
  },
};
