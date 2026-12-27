import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  CANOPY_GLSL,
  CANOPY_VIEW_GLSL,
  estimateCanopyCost,
} from "@/features/nature-patterns/crown-canopy/api/canopyGlsl";
import {
  clumpCanopyPattern,
  subClumpCanopyPattern,
} from "@/features/nature-patterns/crown-canopy/api/clumpCanopyPatterns";

/**
 * Forest canopy from straight above, leaf mode: every crown is a heap of oval leaves, also along
 * its outline. The other two modes build each crown from round clumps.
 */
export const crownCanopyPattern: GpuPattern = {
  kind: "gpu",
  id: "crown-canopy",
  name: "Forest canopy from above",
  subject: "plants",
  span: 36,
  animated: true,
  ...estimateCanopyCost(290, 809),
  a: { label: "Leaf size", min: 0.6, max: 1.6, initial: 1 },
  b: { label: "Shadow length (m)", min: 0, max: 3, initial: 1.8, step: 0.1 },
  modeLabel: "Leaves",
  modes: [clumpCanopyPattern, subClumpCanopyPattern],
  presets: [
    { label: "Fine leaves, noon", a: 0.7, b: 0.6 },
    { label: "Big leaves, low sun", a: 1.5, b: 3 },
  ],
  text: {
    how: "One tree per grid cell, each a low dome made of leaves: two turned grids of oval leaves, and a leaf takes the height of the crown under its middle. Some leaves sit a little outside their crown, so the outline is ragged and made of leaves. Between the leaves you see the darker inside of the crown, never a smooth shape. Where pieces overlap the higher one shows, with an edge one pixel soft.",
    formula:
      "crown = h·(1 − r²)^⅓ · leaf = oval at crown(leaf middle), up to 22 % outside · top = highest",
    why: "From above a forest is crowns of different heights with leaves spilling over the gaps. You never see a clean outline, only where one tree casts a shadow on the next.",
    goodFor:
      "Jungle and forest floors of top-down games, far tree cover on a map, bushes and hedges at a smaller scale. Each pixel looks up nine trees and eighteen leaves: fine on a laptop, heavy for a phone at full size, so there draw it smaller or bake it.",
  },
  glsl: `${CANOPY_GLSL}
// --- crowns made of leaves ---
// What shows between the leaves: the inside of the highest crown here, a little darker than its
// leaves and lit like them. It is smaller and lower than the crown (88% of the radius, 90% of the
// height), so leaves always cover its rim and the outline of a crown is leaves only
void layCrownInside(vec2 q,float px){ float best=0.; int owner=0;
  for(int k=0;k<9;k++){ vec2 d=q-crowns[k].xy; float w=crownDome[k].y*(1.-1.3*dot(d,d)*crownDome[k].x);
    if(w>best){ best=w; owner=k; } }
  if(best<=0.) return;
  vec4 c=crowns[owner];
  lay(.9*pow(best,1./3.),clamp(best/crownDome[owner].y*c.z/(4.*px),0.,1.),
    vec3((q-c.xy)/c.z*.55,1.),crownGreen(floor(c.xy))*.74); }
// One grid of leaves: each cell holds one oval leaf, turned and sized at random. A leaf sits at the
// height of the crown under its middle, and may sit a little outside it: the leaves are the outline
void layLeaves(vec2 q,float px,float scale,float turn,vec2 shift){
  mat2 m=scale*mat2(cos(turn),sin(turn),-sin(turn),cos(turn)); vec2 g=m*q+shift, gi=floor(g);
  float gpx=px*scale;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 cell=gi+vec2(x,y), h=hash2(cell+shift);
    vec2 mid=cell+.5+.9*(h-.5), d=g-mid; if(dot(d,d)>1.) continue;
    vec3 more=fract(h.xyx*vec3(61.7,47.3,173.1));                                           // three more random numbers from the same two
    vec2 along=normalize(more.xy-.5+1e-4); float size=.7+.4*h.y;
    d=vec2(dot(d,along),dot(d,vec2(-along.y,along.x)));
    float e=(d.x*d.x/.8+d.y*d.y/.16)/(size*size); if(e>=1.) continue;
    vec2 mq=(mid-shift)*m/(scale*scale); float best=-9.; int owner=-1;                       // the leaf's middle, back in crown cells
    for(int k=0;k<9;k++){ float w=domePower(k,mq);
      if(w>max(best,-(.1+.4*more.z*more.z)*crownDome[k].y)){ best=w; owner=k; } }                 // each leaf may sit 5 to 22% outside its crown: a ragged rim
    if(owner<0) continue;                                                                    // no crown here: no leaf
    vec2 lean=mq-crowns[owner].xy; lean*=inversesqrt(max(dot(lean,lean),1e-6));
    lay(pow(max(best,0.),1./3.)+.04+.04*h.y+.03*(1.-e),clamp((1.-e)*size/(5.*gpx),0.,1.),
      vec3(lean*.55+along*m/scale*(h.y-.5)*.5,1.),crownGreen(floor(crowns[owner].xy))*(.8+.4*more.z)); } }
vec3 col(vec2 p){ ${CANOPY_VIEW_GLSL}
  findCrowns(q); layGround();
  layCrownInside(q,px);
  layLeaves(q,px,10./A,0.,vec2(0)); layLeaves(q,px,13./A,1.1,vec2(37.,11.));
  float shade=roundCrownHeight(q+.1*B*sunward);
  return sunlit(mix(topz,shade,min(2.*B,1.))); }                    // the shadow's dome is not the leaf surface: no shadow at length 0`,
};
