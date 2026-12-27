import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { curlFlowPattern } from "@/features/nature-patterns/curl-flow/api/curlFlowPattern";
import {
  describeEstimatedCost,
  scaleSoftwareTiming,
} from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

/** Software-renderer times at 824 × 889, in milliseconds: this pattern and the currents pattern, which was measured on the chip. */
const SOFTWARE_MS = { meadow: 420, currents: 249 };

const MEADOW_GPU_MS = scaleSoftwareTiming(
  {
    softwareMs: SOFTWARE_MS.meadow,
    referenceSoftwareMs: SOFTWARE_MS.currents,
    referenceMs: curlFlowPattern.gpuMs,
  },
  1
);

/**
 * A meadow in perspective: rows of blades from near to far, each blade a parabola bent by gusts
 * that travel over the field. All per pixel, in one pass.
 */

export const windSwayPattern: GpuPattern = {
  kind: "gpu",
  id: "wind-sway",
  subject: "plants",
  name: "Wind over a meadow",
  span: 1.6,
  animated: true,
  gpuMs: MEADOW_GPU_MS,
  costNote: describeEstimatedCost(
    MEADOW_GPU_MS,
    `this pattern was timed in a software renderer only, where it took ${SOFTWARE_MS.meadow} thousandths of a second against ${SOFTWARE_MS.currents} for the currents pattern, which takes ${curlFlowPattern.gpuMs} on the chip. It is one of the heavier patterns here.`
  ),
  a: { label: "Wind strength", min: 0, max: 1, initial: 0.55 },
  b: { label: "Gust size", min: 3, max: 12, initial: 5 },
  presets: [
    { label: "Still evening", a: 0.05, b: 5 },
    { label: "Quick puffs", a: 0.5, b: 3 },
    { label: "Before the storm", a: 1, b: 9 },
  ],
  text: {
    how: "Stand rows of thin blades one behind the other and let soft noise slide over the field as the wind. Where the noise is high the blades bend further, and each one flutters a little by itself.",
    formula: "bend = lean + wind · gust(place / size − time),  x = k(bend) · y²",
    why: "Neighbouring blades feel almost the same gust, so the bend runs over the field as a wave. A bent blade shows its pale side, and that is the light streak you see crossing real grass.",
    goodFor:
      "Meadows, wheat, reeds and rice fields. On real grass meshes use the same gust and bend in the vertex shader: that is far cheaper than drawing every blade per pixel.",
  },
  glsl: `const float EYE=1.2, HOR=.42, D0=1.25, NEAR=.62, FAR=110., STEP=1.055; // eye height, horizon in the picture, distance of the picture plane, rows
// Gust strength 0..1 at a spot on the field: noise that slides downwind, B metres from gust to gust
float gust(vec2 g){ vec2 q=mat2(.94,-.34,.34,.94)*g/B; q.y*=.55; q.x-=T*.21;
  return smoothstep(.22,.82,.72*noise(q+31.7)+.28*noise(q*2.7+vec2(-T*.13,5.3))); }
vec3 sky(vec2 p){ float u=clamp((p.y-HOR)/.5,0.,1.);
  vec3 c=mix(vec3(.86,.9,.88),vec3(.42,.63,.82),pow(u,.7));
  float cl=fbm(vec2(p.x*1.6,p.y*5.)/(.35+u)+vec2(-T*.01,3.),4);
  return mix(c,vec3(.97,.97,.95),smoothstep(.48,.8,cl)*.75); }
// Beyond the field: far hills, then a line of trees
vec3 beyond(vec2 p,float pix){ float hill=HOR+.03+.07*fbm(vec2(p.x*2.+3.,1.),4), wood=HOR+.002+.036*fbm(vec2(p.x*9.+1.,8.),5);
  vec3 c=mix(mix(vec3(.62,.72,.73),vec3(.55,.67,.67),(hill-p.y)*12.),sky(p),smoothstep(-pix,pix,p.y-hill));
  return mix(mix(vec3(.3,.42,.28),vec3(.42,.54,.4),(p.y-HOR)*40.),c,smoothstep(-pix,pix,p.y-wood)); }
vec3 col(vec2 p){ float pix=fwidth(p.x), slope=max((HOR-p.y)/D0,1e-4);        // how far the line of sight drops per metre
  if(p.y>HOR+.01) return beyond(p,pix);
  float ground=EYE/slope, a=0.; vec3 c=vec3(0), air=vec3(.7,.79,.74);
  float first=max(floor(log((EYE-.75)/slope/NEAR)/log(STEP)),0.);                // first row whose tips this pixel can meet
  for(int k=0;k<26;k++){ float i=first+float(k), z=NEAR*pow(STEP,i);             // rows from near to far
    if(z>min(ground*1.03,FAR)||a>.985) break;
    float px=pix*z/D0, x=p.x*z/D0, y=EYE-slope*z;                                // this pixel on the row, in metres
    float hw=max(.0055,.95*px), w=max(.095,hw*8.);                               // far blades stay two pixels wide at the foot: no flicker
    float g=gust(vec2(x,z)), tall=.4+.2*noise(vec2(x,z)*.9+7.), rnd=hash(vec2(i,3.7));   // read here, not at the foot: gusts are much wider than a blade is long
    float bend=.1+A*(.2+.85*g)+(rnd-.5)*.16;
    float K=sin(bend)/(tall*cos(bend)*cos(bend)), height=tall*cos(bend);             // the row's blades follow x = K y^2
    float lean=2.*K*y, reach=.95*min(w,.15)*y*y/(height*height)+(max(hw,.018)+px)*1.2*sqrt(1.+lean*lean);
    float mid=floor((x-K*y*y)/w+rnd), haze=.7*(1.-exp(-z*.02));
    for(int j=-1;j<=1;j++){ float id=mid+float(j), h=hash(vec2(id,i*1.37+.5));
      float h2=fract(h*57.31), h3=fract(h*911.7), h4=fract(h*3571.3);
      bool ear=h4>.93, bloom=h4<.035;
      float root=x-(id+.5+(h-.5)*.8-rnd)*w, off=root-K*y*y;
      if(abs(off)>reach) continue;                                               // too far aside, however it sways
      float L=tall*(ear?1.2:bloom?1.1:.7+.3*h2);
      float sway=(h3-.5)*.7+(.05+.2*A*(.3+g))*sin(T*(3.2+2.4*h2)+h*40.); if(ear) sway*=.55;          // own lean and flutter, at most .66 of a cell
      float k2=max(K+sway*min(w,.15)/(height*height),.02), q=k2*L;
      float H=L*sqrt((sqrt(1.+4.*q*q)-1.)*.5)/q, s=y/H;                          // tip height: the blade bends, it does not stretch
      if(s>1.||s<-.1) continue;
      float d=root-k2*y*y, m=2.*k2*y, r=1./sqrt(1.+m*m);     // distance across the blade, not sideways
      float u=clamp((s-.72)/.28,0.,1.), husk=mix(abs(fract(u*12.+step(0.,d)*.5)-.5)*2.,.5,smoothstep(.001,.003,px));
      float half_=ear||bloom? max(.0018,.45*px) : hw*(1.-s*s*.92);
      if(ear) half_+=max(.0048,.6*px)*pow(4.*u*(1.-u),.7)*(.75+.35*husk);
      float cov=clamp((half_-abs(d)*r)/px+.5,0.,1.)*(1.-smoothstep(1.-px/H*1.5,1.,s)), petal=0., disc=0.;
      if(bloom){ float top=H*.94; vec2 f=vec2(d+k2*(y*y-top*top),(y-top)*1.5); float R=max(.017,1.1*px), l=length(f);
        petal=clamp((R*(h2>.4?.88+.12*cos(atan(f.y,f.x+1e-5)*11.):1.)-l)/px+.5,0.,1.); disc=clamp((R*.36-l)/px+.5,0.,1.); petal*=min(.017/px,1.); cov=max(cov,petal); }
      if(cov<=0.) continue;
      vec3 e=mix(vec3(.12,.2,.055),mix(vec3(.26,.42,.1),vec3(.48,.57,.2),h3),smoothstep(.05,.85,s));
      e=mix(e*(.88+.2*g),vec3(.72,.77,.42),smoothstep(.35,1.,s)*(.08+.85*g*smoothstep(0.,.5,A)));   // a gust turns the pale side up
      e*=1.+.16*clamp(d/half_,-1.,1.);
      if(ear) e=mix(e,mix(vec3(.62,.49,.29),vec3(.88,.78,.55),.5+.4*clamp(d/half_,-1.,1.))*(.84+.2*husk),smoothstep(.6,.76,s));
      if(bloom) e=mix(mix(e,h2>.4?vec3(.96,.95,.9):vec3(.97,.8,.2),petal),vec3(.9,.66,.12),disc);
      e=mix(e,air,haze);
      c+=(1.-a)*cov*e; a+=(1.-a)*cov; } }
  if(a>.985) return c/a;
  vec3 back=mix(vec3(.12,.19,.055),mix(vec3(.3,.42,.14),vec3(.6,.67,.33),gust(vec2(p.x*ground/D0,ground))),smoothstep(1.,25.,ground));
  back=mix(back,air,.7*(1.-exp(-ground*.02)));                                   // what shows between the blades, and the far end of the field
  if(p.y>HOR-.01-pix) back=mix(back,beyond(p,pix),smoothstep(-pix,pix,p.y-HOR+.01));
  return c+(1.-a)*back; }`,
};
