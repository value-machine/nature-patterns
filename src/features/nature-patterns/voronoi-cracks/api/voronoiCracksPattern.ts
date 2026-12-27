import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Cracked mud, scales, foam: cell noise with a crack where two cells meet. */
export const voronoiCracksPattern: GpuPattern = {
  kind: "gpu",
  id: "voronoi-cracks",
  name: "Cracked mud, scales, foam",
  subject: "ground",
  span: 9,
  animated: false,
  gpuMs: 0.39,
  a: { label: "Irregular", min: 0, max: 1, initial: 0.85 },
  b: { label: "Crack width", min: 0, max: 0.16, initial: 0.05 },
  text: {
    how: "Scatter points. Every pixel belongs to its nearest point, and the crack is where two points are equally near.",
    formula: "distance to 2nd nearest − distance to nearest",
    why: "Mud shrinks toward many centres at once, and foam bubbles press until they meet halfway. Both settle on the same walls.",
    goodFor:
      "Dry river beds, cracked mud, turtle shells, fish or dragon scales, foam and stone paving.",
  },
  glsl: `vec3 col(vec2 p){ p+=.12*vec2(noise(p*2.),noise(p*2.+9.)); vec2 i=floor(p),f=p-i,mg,mr; float best=9.,edge=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),r=g+mix(vec2(.5),hash2(i+g),A)-f; float d=dot(r,r); if(d<best){best=d;mr=r;mg=g;} }
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y),r=g+mix(vec2(.5),hash2(i+g),A)-f; // who is second nearest?
    if(dot(mr-r,mr-r)>1e-5) edge=min(edge,dot(.5*(mr+r),normalize(r-mr))); }                        // distance to the border
  float n=fbm(p*5.,4),id=hash(i+mg); edge+=(n-.5)*.05;
  vec3 c=mix(vec3(.55,.43,.31),vec3(.76,.65,.49),id*.6+n*.5); c*=.8+.25*smoothstep(0.,.22,edge-B);
  return mix(vec3(.17,.12,.09),c,smoothstep(B-.012,B+.02,edge)); }`,
};
