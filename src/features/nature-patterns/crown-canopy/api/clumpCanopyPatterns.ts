import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  CANOPY_GLSL,
  CANOPY_VIEW_GLSL,
  estimateCanopyCost,
} from "@/features/nature-patterns/crown-canopy/api/canopyGlsl";

/**
 * Every crown is a bunch of round caps ("clumps") on a golden-angle spiral, big and high in the
 * middle, small and low at the rim. `clumps` also gives the bare height, which the shadow needs.
 */
const CLUMP_GLSL = `// --- clump crowns ---
const mat2 golden=mat2(-.7374,.6755,-.6755,-.7374);   // turn by the golden angle, 137.5°
vec4 topClump; vec2 topCell;                          // the highest clump at this pixel (xy centre, z radius) and its crown
// Height of the clumps of every nearby crown at q; lays them on the surface when draw is set
float clumps(vec2 q,float px,int n,float shadeOf,bool draw){ float best=-1.;
  float w1=noise(q*7.), w2=noise(q*7.+31.7);
  for(int k=0;k<9;k++){ vec4 c=crowns[k]; vec2 d0=q-c.xy; if(dot(d0,d0)>c.z*c.z*1.2) continue;
    vec2 cell=floor(c.xy), dir=vec2(cos(6.*c.w),sin(6.*c.w)); vec3 green=crownGreen(cell)*shadeOf;
    for(int j=0;j<n;j++){ float t=float(j)/float(max(n-1,1));
      vec2 mid=c.xy+c.z*.78*sqrt(t)*dir, d=q-mid; dir=golden*dir;
      float rc=c.z*(.42-.17*t)*(1.+.25*(mix(w1,w2,fract(float(j)*.618))-.5)), r=dot(d,d)/(rc*rc);
      if(r>=1.) continue;
      float s=sqrt(1.-r), z=c.w*(1.-.45*t)+.8*rc*s;
      if(z>best){ best=z; topClump=vec4(mid,rc,0); topCell=cell; }
      if(draw) lay(z,clamp((1.-r)*rc/(4.*px),0.,1.),vec3(.8*d/(rc*max(s,.1))*.09,1.),green); } }
  return best; }`;

export const clumpCanopyPattern: GpuPattern = {
  kind: "gpu",
  id: "clump-canopy",
  name: "Forest canopy from above: clump crowns",
  subject: "plants",
  modeLabel: "Clumps",
  span: 36,
  animated: true,
  ...estimateCanopyCost(204, 1123),
  a: { label: "Clumps per crown", min: 3, max: 14, initial: 14, step: 1 },
  b: { label: "Shadow length (m)", min: 0, max: 3, initial: 1.8, step: 0.1 },
  presets: [
    { label: "Few big clumps", a: 5, b: 2.4 },
    { label: "Full crowns, noon", a: 14, b: 0.5 },
  ],
  text: {
    how: "One tree per grid cell. Each crown is up to fourteen round caps on a sunflower spiral: big and high in the middle, small and low at the rim. The highest cap shows, and the same caps looked up a little towards the sun give the shadow.",
    formula:
      "cap j of n, t = j/(n − 1): middle = R·0.78·√t at angle j·137.5°, height = h·(1 − 0.45·t) + 0.8·√(r² − d²)",
    why: "A broadleaf crown is a bunch of leafy branch ends, each a rounded heap. The golden angle spreads them without rows, the way a sunflower packs its seeds.",
    goodFor:
      "Stylised forests seen from above, broccoli-like trees, bushes, moss cushions and coral heads. Fewer clumps per crown is cheaper: the cost follows the slider.",
  },
  glsl: `${CANOPY_GLSL}
${CLUMP_GLSL}
vec3 col(vec2 p){ ${CANOPY_VIEW_GLSL} int n=int(A);
  findCrowns(q); layGround();
  clumps(q,px,n,1.,true);
  return sunlit(max(clumps(q+.1*B*sunward,px,n,1.,false),0.)); }`,
};

export const subClumpCanopyPattern: GpuPattern = {
  kind: "gpu",
  id: "sub-clump-canopy",
  name: "Forest canopy from above: clumps on clumps",
  subject: "plants",
  modeLabel: "Sub-clumps",
  span: 36,
  animated: true,
  ...estimateCanopyCost(231, 1258),
  a: { label: "Clumps per crown", min: 3, max: 14, initial: 14, step: 1 },
  b: { label: "Sub-clumps per clump", min: 0, max: 9, initial: 9, step: 1 },
  text: {
    how: "The clump crowns, with the same trick once more: the highest clump at each pixel carries up to nine smaller caps on its own spiral, lighter than the clump under them.",
    formula: "sub-cap radius = 0.42 · clump radius, on the same 137.5° spiral",
    why: "Branches carry branches. Repeating one shape a size down gives the cauliflower look of a real crown for nine more caps per pixel, not nine per clump.",
    goodFor:
      "Closer views of the same forest, cauliflower clouds, lichen and coral. Only the top clump gets sub-clumps, so a thin crease can show where two clumps meet.",
  },
  glsl: `${CANOPY_GLSL}
${CLUMP_GLSL}
// Nine smaller caps on the highest clump, on the same spiral: the same idea one size down
void laySubClumps(vec2 q,float px,float surface,int n){ vec4 c=topClump; vec3 green=crownGreen(topCell);
  float low=surface-.3*c.z; vec2 dir=vec2(cos(6.*hash(c.xy)),sin(6.*hash(c.xy)));
  for(int j=0;j<n;j++){ float t=float(j)/float(max(n-1,1)), rc=c.z*.42;
    vec2 d=q-c.xy-c.z*.72*sqrt(t)*dir; dir=golden*dir; float r=dot(d,d)/(rc*rc);
    if(r>=1.) continue;
    float s=sqrt(1.-r);
    lay(low+.2*c.z*(1.-t)+1.1*rc*s,clamp((1.-r)*rc/(4.*px),0.,1.),vec3(1.1*d/(rc*max(s,.1))*.09,1.),green); } }
vec3 col(vec2 p){ ${CANOPY_VIEW_GLSL}
  findCrowns(q); layGround();
  float surface=clumps(q,px,int(A),.68,true);
  if(surface>0.) laySubClumps(q,px,surface,int(B));
  return sunlit(max(clumps(q+.18*sunward,px,int(A),1.,false),0.)); }`,
};
