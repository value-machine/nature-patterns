import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { estimateReworkedCost } from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

/** Rain rings: every grid square gives a drop its own time and place. */
export const rainRingsPattern: GpuPattern = {
  kind: "gpu",
  id: "rain-rings",
  name: "Rain rings",
  subject: "water",
  span: 9,
  animated: true,
  ...estimateReworkedCost(0.28, 1.4),
  a: { label: "Rain", min: 0, max: 1, initial: 0.5 },
  b: { label: "Ring size", min: 0.3, max: 1, initial: 0.8 },
  text: {
    how: "Divide the water into squares. Each gives a drop its own time, place and size, and a few fine rings grow from there and fade.",
    formula: "cos(k·(r − v·t)) · fade",
    why: "A drop makes a circle that moves outward. No drop has to be remembered: time and place come from a random number for that square.",
    goodFor: "Rain on puddles, ponds and the sea; also fish rising or small splashes.",
  },
  glsl: `vec3 col(vec2 p){ vec2 sl=vec2(0); vec2 i=floor(p); float splash=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)for(int k=0;k<2;k++){ vec2 c=i+vec2(x,y); float u=T*.75+hash(c+float(k)*7.)*9.,n=floor(u),t=u-n;
    if(hash(c+n*1.7+float(k)*3.)>A)continue;                         // no drop here this time
    float big=.55+.45*hash(c+n*2.3+float(k)*5.);                     // every drop its own size
    vec2 q=p-c-hash2(c+n*3.1+float(k)*11.); float r=length(q),front=t*B*big,x1=(r-front)/(.05+.16*front);
    sl+=q/max(r,.02)*cos((r-front)*46.)*exp(-x1*x1)*(1.-t)*(1.-t)*big*smoothstep(0.,.06,r)*smoothstep(0.,.1,t);   // a few fine ripples, closest to the front
    splash+=big*exp(-r*r*900.)*smoothstep(0.,.05,t)*(1.-smoothstep(.05,.16,t)); }
  sl+=.45*(vec2(fbm(p*1.5+T*.22,4),fbm(p*1.5-T*.17+40.,4))-.5);                             // the water's own small unrest
  float up=dot(normalize(vec3(-sl*1.6,1.)),normalize(vec3(-.6,.8,1.)));                    // towards the bright part of the sky
  vec3 c=mix(vec3(.05,.12,.15),vec3(.27,.4,.44),smoothstep(.1,.85,up));                       // dark water against a grey sky
  c+=vec3(.6,.66,.66)*smoothstep(.8,1.05,up); return c+vec3(.7,.75,.75)*min(splash,1.); }`,
};
