import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { curlFlowPattern } from "@/features/nature-patterns/curl-flow/api/curlFlowPattern";

/**
 * GLSL shared by the three canopy modes: where the crowns stand, how pieces are laid over each
 * other with soft edges, and the light. Works in "crown cells": one cell is 10 m and holds one crown.
 */
export const CANOPY_GLSL = `// --- canopy: crowns, layering and light (lengths in crown cells of 10 m) ---
vec4 crowns[9];                 // the crowns around this pixel: xy centre, z radius, w height
vec2 crownDome[9];              // the same crowns as plain domes: x = 1/radius², y = height³
float topz; vec3 topn, topc;    // the surface seen so far at this pixel: height, normal, colour
const vec3 sun=vec3(.5544,.462,.693);   // towards the sun: upper right, fairly high
const vec2 sunward=vec2(.7682,.6402);   // the same direction on the ground
// One crown per grid cell, looked up once per pixel and reused for the surface, the leaves and the shadow
void findCrowns(vec2 q){ vec2 i=floor(q);
  for(int k=0;k<9;k++){ vec2 cell=i+vec2(k%3,k/3)-1., h=hash2(cell);
    vec4 c=vec4(cell+.2+.6*h,.5+.35*h.x,.5+.9*h.y*h.y);
    crowns[k]=c; crownDome[k]=vec2(1./(c.z*c.z),c.w*c.w*c.w); } }
// Lay a piece over the surface where it is higher. cover (0..1) fades its edge over one pixel,
// and the height test is soft, so nothing switches on or off between two frames
void lay(float z,float cover,vec3 n,vec3 c){ float t=cover*smoothstep(-.01,.01,z-topz);
  topz=mix(topz,z,t); topn=mix(topn,n,t); topc=mix(topc,c,t); }
// Dark forest floor, far below
void layGround(){ topz=-.2; topn=vec3(0,0,1); topc=vec3(.1,.13,.06); }
// Height of the plain dome of crown k at q, cubed (comparing cubes needs no root); below 0 outside
float domePower(int k,vec2 q){ vec2 d=q-crowns[k].xy; return crownDome[k].y*(1.-dot(d,d)*crownDome[k].x); }
// Each tree has its own green; one in five is a bluer kind
vec3 crownGreen(vec2 cell){ vec3 c=mix(vec3(.15,.31,.09),vec3(.3,.44,.13),hash(cell+.5));
  return mix(c,vec3(.17,.29,.15),step(.8,hash(cell+3.))); }
// Plain round crowns, for shadows only: a shadow does not need the detail
float roundCrownHeight(vec2 q){ float w=0.;
  for(int k=0;k<9;k++) w=max(w,domePower(k,q));
  return pow(w,1./3.); }
// Sun from the upper right; shade is the height of whatever stands towards the sun
vec3 sunlit(float shade){
  float dif=max(dot(normalize(topn),sun),0.), sh=mix(1.,.45,smoothstep(.06,.16,shade-topz));
  float ao=mix(.3,1.,clamp(topz*1.2,0.,1.));                       // low places get less sky
  return pow(topc*(.22+1.15*dif*sh)*ao,vec3(.9)); }`;

/**
 * First line of every mode's `col`: `q` is the position in crown cells, drifting slowly;
 * `px` is the size of one pixel in the same unit, so edges can fade over exactly one pixel.
 */
export const CANOPY_VIEW_GLSL =
  "vec2 q=p*.1+T*vec2(.07,.025); float px=max(fwidth(q.x),fwidth(q.y));";

/** The measured pattern nearest in weight: 278 thousandths of a second in the software renderer. */
const REFERENCE_SOFTWARE_MS = 278;

/**
 * Also copied as `estimateSnowflakeCost` in `snowflake-growth/api/snowflakeGrowthPattern.ts`:
 * a third use extracts it (code-style F2).
 *
 * Cost fields of one mode. The reference graphics chip could not be reached, so the figure is the
 * mode's software-renderer time scaled by the currents pattern, which was measured on both.
 */
export function estimateCanopyCost(
  softwareMs: number,
  sketchSoftwareMs: number
): Pick<GpuPattern, "gpuMs" | "costNote"> {
  const referenceMs = curlFlowPattern.gpuMs;
  const gpuMs = Math.round((softwareMs / REFERENCE_SOFTWARE_MS) * referenceMs * 10) / 10;
  return {
    gpuMs,
    costNote: `About ${gpuMs.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. That is an estimate: this mode was timed in a software renderer only, where it took ${softwareMs} thousandths against ${REFERENCE_SOFTWARE_MS} for the currents pattern, which takes ${referenceMs} on the chip. The first sketch of this mode took ${sketchSoftwareMs} there. Not measured on a real graphics chip or a phone.`,
  };
}
