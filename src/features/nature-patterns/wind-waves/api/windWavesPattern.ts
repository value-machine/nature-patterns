import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { causticsPattern } from "@/features/nature-patterns/caustics/api/causticsPattern";
import { domainWarpPattern } from "@/features/nature-patterns/domain-warp/api/domainWarpPattern";
import { ridgedMountainsPattern } from "@/features/nature-patterns/ridged-mountains/api/ridgedMountainsPattern";

/** Estimated, not measured on the reference chip (lap wind-waves-pattern D4). */
const WAVES_GPU_MS = 0.7;

/** The patterns the waves were timed against in a software renderer, and how many times longer the waves took. */
const WAVES_YARDSTICKS = [
  { name: "light nets", pattern: causticsPattern, timesSlower: 4.8 },
  { name: "mountain ridges", pattern: ridgedMountainsPattern, timesSlower: 1.9 },
  { name: "swirled stone", pattern: domainWarpPattern, timesSlower: 2.7 },
];

const listInWords = (items: (string | number)[]) =>
  `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/**
 * The cost sentence of an estimate, worded like `estimateCanopyCost` in
 * `crown-canopy/api/canopyGlsl.ts` (second copy of that wording: a third one extracts it).
 */
const WAVES_COST_NOTE =
  `About ${WAVES_GPU_MS.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. ` +
  "That is an estimate: this pattern was timed in a software renderer only, where it took " +
  `${listInWords(WAVES_YARDSTICKS.map((y) => `${y.timesSlower} times as long as the ${y.name} pattern`))}. ` +
  `Those take ${listInWords(WAVES_YARDSTICKS.map((y) => y.pattern.gpuMs.toFixed(2)))} on the chip, ` +
  `which would put the waves at ${listInWords(WAVES_YARDSTICKS.map((y) => (y.timesSlower * y.pattern.gpuMs).toFixed(1)))}; ` +
  `${WAVES_GPU_MS.toFixed(1)} is a pick from that range. Not measured on a real graphics chip or a phone.`;

/**
 * Open sea under a steady wind: twenty sharpened sine waves summed, with exact slopes.
 * Maths after Finch, "Effective Water Simulation from Physical Models" (GPU Gems, ch. 1), with
 * the wave set and shading of J. Sandy's "Gradient" water post; the GLSL is written here.
 */
export const windWavesPattern: GpuPattern = {
  kind: "gpu",
  id: "wind-waves",
  name: "Waves on open water",
  subject: "water",
  span: 16,
  animated: true,
  gpuMs: WAVES_GPU_MS,
  costNote: WAVES_COST_NOTE,
  a: { label: "Crest sharpness", min: 1, max: 32, initial: 24, step: 1 },
  b: { label: "Wind spread", min: 0, max: 1, initial: 0.73 },
  presets: [
    { label: "Long swell", a: 2, b: 0.08 },
    { label: "Choppy cross sea", a: 24, b: 0.9 },
  ],
  text: {
    how: "Add twenty sine waves that mostly run with the wind. Raise each one to a power so its crest gets narrow and its trough wide; later waves are smaller, shorter and blunter.",
    formula: "h = Σ 2a·((sin(w·D·x + φ·t) + 1) / 2)^k",
    why: "Wind piles water into sharp crests between broad troughs, and the slope of each wave has a closed formula, so the light is exact without any neighbour lookups.",
    goodFor:
      "Seas, lakes and big rivers seen from above or far away; cheap enough for a phone. Move the vertices with the same sum to get real swell on a mesh.",
  },
  glsl: `// Direction of wave i: the wind (-1, .8) plus Gaussian noise of size B on each component
vec2 waveDir(int i){ vec2 u=hash2(vec2(float(i)*7.13,1.7));
  float r=sqrt(-2.*log(max(u.x,1e-6)));                                // Box-Muller: two normal numbers
  return normalize(normalize(vec2(-1.,.8))+B*r*vec2(cos(6.2832*u.y),sin(6.2832*u.y))); }
// Sea height (x) and its exact slope (yz): each wave is 2a·s^k with s=(sin θ+1)/2
vec3 sea(vec2 p){ float h=0.,f=.7; vec2 g=vec2(0);
  for(int i=0;i<20;i++){ vec2 d=waveDir(i);
    float a=.1*f, w=2./(5.*f), v=5.*(1.-f);                            // smaller, shorter, faster each time
    float k=max(round(A*float(20-i)/20.),1.);                            // sharp first waves, blunt ripples
    float th=w*(dot(d,p)+v*T)+6.2832*hash(vec2(float(i),9.1)), s=max((sin(th)+1.)*.5,1e-5);
    h+=2.*a*pow(s,k); g+=a*k*pow(s,k-1.)*cos(th)*w*d; f*=.9; }
  return vec3(h,g); }
vec3 col(vec2 p){ vec3 s=sea(p), n=normalize(vec3(-s.yz,1.));
  vec3 v=normalize(vec3(0,-1.7,1.)), l=normalize(vec3(-.3,1.,.45));    // eye low in the south, sun ahead
  float r=pow(1.-pow(max(dot(n,v),0.),2.5),5.);                         // Schlick-like: grazing faces mirror the sky
  vec3 c=mix(vec3(.04,.1,.16),vec3(.8,.88,.93),r);
  float lift=s.x/1.23;                                                  // height above the trough (1 = all crests meet): thin water glows
  c+=vec3(.07,.47,.47)*1.2*lift*lift*(.4+.6*max(dot(v,normalize(-l+n*.33)),0.));
  return c+vec3(1,.95,.85)*pow(max(dot(reflect(-v,n),l),0.),180.)*.8; }`,
};
