import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Light nets under water: how much a wavy surface squeezes sunlight together. */
export const causticsPattern: GpuPattern = {
  kind: "gpu",
  id: "caustics",
  name: "Light nets under water",
  subject: "water",
  span: 8,
  animated: true,
  gpuMs: 0.31,
  a: { label: "Water depth", min: 0, max: 1, initial: 0.5 },
  b: { label: "Wave length", min: 0.5, max: 2, initial: 1 },
  text: {
    how: "Add ten waves. Where the surface curves like a lens, it squeezes sunlight together, and the formula says how strongly.",
    formula: "light = 1 / |det(1 + depth·curvature)|",
    why: "It is the real optics of a swimming pool, cut down to one line. Bright threads are where the squeeze is complete.",
    goodFor: "Sea beds, pools and shallow rivers: the moving net of light on the bottom.",
  },
  glsl: `vec3 col(vec2 p){ float xx=0.,yy=0.,xy=0.;
  for(int i=0;i<10;i++){ float a=float(i)*2.4+.3,k=(1.1+.42*float(i))/B; vec2 d=vec2(cos(a),sin(a))*k;
    float w=sqrt(9.8*k)*.45, s=-sin(dot(d,p)+w*T+float(i*i))*.2/k;   // long waves are higher and faster
    xx+=d.x*d.x*s; yy+=d.y*d.y*s; xy+=d.x*d.y*s; }
  float z=A*1.9, det=(1.+z*xx)*(1.+z*yy)-z*z*xy*xy;                  // how much the surface squeezes a patch of light
  float L=min(1./max(abs(det),.22),4.);
  vec3 bed=mix(vec3(.2,.47,.46),vec3(.36,.6,.52),fbm(p*1.1,5)); return bed*(.6+.24*L)+vec3(.05,.05,.035)*max(L-1.8,0.); }`,
};
