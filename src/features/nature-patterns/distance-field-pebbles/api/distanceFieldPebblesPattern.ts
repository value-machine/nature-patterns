import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { curlFlowPattern } from "@/features/nature-patterns/curl-flow/api/curlFlowPattern";
import { PEBBLE_GLSL } from "@/features/nature-patterns/distance-field-pebbles/api/pebbleGlsl";
import {
  describeEstimatedCost,
  scaleSoftwareTiming,
} from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

/** Software-renderer times at 824 × 889, best of three runs on one machine, in thousandths of a second. */
const SOFTWARE_MS = { pebbles: 494, currents: 254 };

const PEBBLES_GPU_MS = scaleSoftwareTiming(
  {
    softwareMs: SOFTWARE_MS.pebbles,
    referenceSoftwareMs: SOFTWARE_MS.currents,
    referenceMs: curlFlowPattern.gpuMs,
  },
  1
);

/** Pebble beach from straight above: stones of every size, each one a signed distance function. */
export const distanceFieldPebblesPattern: GpuPattern = {
  kind: "gpu",
  id: "distance-field-pebbles",
  name: "Pebble beach",
  subject: "ground",
  span: 0.5,
  animated: false,
  gpuMs: PEBBLES_GPU_MS,
  costNote: `${describeEstimatedCost(
    PEBBLES_GPU_MS,
    `this pattern was timed in a software renderer only, where it took ${SOFTWARE_MS.pebbles} thousandths of a second against ${SOFTWARE_MS.currents} for the currents pattern, which takes ${curlFlowPattern.gpuMs} on the chip.`
  )} The beach stands still: stored as a picture, about 0.04.`,
  a: { label: "Worn round", min: 0, max: 1, initial: 0.7 },
  b: { label: "Wetness", min: 0, max: 1, initial: 0.45 },
  presets: [
    { label: "Fresh rubble, dry", a: 0, b: 0 },
    { label: "Tide just out", a: 0.8, b: 1 },
  ],
  text: {
    how: "A stone is the overlap of four circles much bigger than itself, each giving one gently bent side. A smooth maximum of their distances rounds the corners, so no circle shows. The distance also bends the light over the stone and darkens the ground where it touches. Six layers of stones, big over small with a few small ones on top, each on a grid turned its own way and pushed far out of line.",
    formula:
      "stone = smooth max of (distance to centre − radius), four circles · inside where stone < 0",
    why: "Waves grind corners first and flat sides last, which is what rounding a distance does. Every stone has its own outline, size, turn and rock. Water darkens a stone and makes it shine; the tops dry first.",
    goodFor:
      "Beaches, river beds, gravel paths and dry walls. It stands still, so draw it once into a texture and use that every frame; the same distance tells you where a foot or a wheel touches a stone.",
  },
  glsl: `${PEBBLE_GLSL}vec3 col(vec2 p){ float px=max(fwidth(p.x),fwidth(p.y));
  seen=vec3(0); left=1.; light=vec2(1);
  lay(p,.042,.07,2.1,px);                                          // a few small stones on top of the big ones
  lay(p,.11,.68,.3,px); lay(p,.064,.85,1.3,px); lay(p,.036,1.,.8,px); lay(p,.02,1.,1.9,px); lay(p,.011,1.,.5,px);
  seen+=left*light.x*vec3(.12,.105,.085)*(.6+.8*noise(p*700.));    // grit in the last holes
  return pow(seen,vec3(.85)); }`,
};
