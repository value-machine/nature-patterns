import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { curlFlowPattern } from "@/features/nature-patterns/curl-flow/api/curlFlowPattern";
import {
  describeEstimatedCost,
  scaleSoftwareTiming,
} from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

/** Software-renderer times at 824 × 889, in milliseconds: this pattern and the currents pattern, which was measured on the chip. */
const SOFTWARE_MS = { sky: 319, currents: 285 };

const SKY_GPU_MS = scaleSoftwareTiming(
  {
    softwareMs: SOFTWARE_MS.sky,
    referenceSoftwareMs: SOFTWARE_MS.currents,
    referenceMs: curlFlowPattern.gpuMs,
  },
  1
);

/**
 * The sky towards the sun, from noon to dusk: single scattering by air (Rayleigh) and haze (Mie)
 * with ozone, added up along each view ray. The air's numbers are those of Bruneton and Neyret,
 * "Precomputed Atmospheric Scattering" (2008) and Hillaire (2020), with more ozone absorption in
 * red; the closed form for the sun's path is after Schüler, "An Approximation to the Chapman
 * Grazing-Incidence Function" (GPU Pro 3). The GLSL is written here.
 */
export const skyScatteringPattern: GpuPattern = {
  kind: "gpu",
  id: "sky-scattering",
  subject: "sky",
  name: "Sky at any hour",
  span: 1.4,
  animated: false,
  gpuMs: SKY_GPU_MS,
  costNote: `${describeEstimatedCost(
    SKY_GPU_MS,
    `this pattern was timed in a software renderer only, where it took ${SOFTWARE_MS.sky} thousandths of a second against ${SOFTWARE_MS.currents} for the currents pattern, which takes ${curlFlowPattern.gpuMs} on the chip.`
  )} The sky stands still, so here it is only drawn again when a slider moves.`,
  a: { label: "Sun height (°)", min: -6, max: 55, initial: 3, step: 0.1 },
  b: { label: "Haze", min: 0, max: 1, initial: 0.35 },
  presets: [
    { label: "Noon", a: 52, b: 0.1 },
    { label: "Late afternoon", a: 14, b: 0.4 },
    { label: "Hazy sunset", a: 1.5, b: 0.9 },
    { label: "Dusk", a: -4, b: 0.15 },
  ],
  text: {
    how: "Follow the line of sight through the air in 24 steps. At each step, work out how much sunlight gets there, how much of it the air turns towards you, and how much is lost on the way to your eye. Add it all up.",
    formula: "sky = Σ sunlight · (air / λ⁴ + haze) · what is left on the way",
    why: "Air turns blue light aside far more than red. At noon that blue reaches you from everywhere; at sunset the light has crossed so much air that mostly red is left. Haze turns all colours the same way, mostly forwards, so it makes the glow round the sun.",
    goodFor:
      "The sky of a game with a day and night cycle, and the colour of its sunlight and fog. Draw it into a small cube map when the sun has moved, not every frame.",
  },
  glsl: `// The Earth's air, per km at sea level, for red, green and blue: scattering by air (Rayleigh), loss in ozone
const vec3 AIR=vec3(.0058,.01356,.0331);
const vec3 OZONE=vec3(.0016,.0019,.0001);
const float GROUND=6360.; const float TOP=6460.;                      // radius of the ground and of the top of the air, km
const float EYE=.2;                                                   // height of the eye, km
const float HAZE_TOP=1.2;                                             // haze thins out this fast with height, km (air: 8)
// Air between a point and space along a straight line, in straight-up columns (Chapman function).
// x = radius and h = height, both divided by how fast the air thins out; c = cos of the angle to straight up
float airMass(float x,float h,float c){ float q=sqrt(1.5708*x), up=q/((q-1.)*abs(c)+1.)*exp(-h);
  if(c>0.) return up;
  float low=x*sqrt(max(1.-c*c,0.));                                   // the line dips to its lowest point first
  return 2.*sqrt(1.5708*low)*exp(min(x-low-h,30.))-up; }
// Kilometres of the line from radius r that lie lower than height h
float lengthBelow(float h,float r,float c){ float k=GROUND+h, d=r*r*c*c+(k-r)*(k+r);
  if(d<0.) return 0.;
  d=sqrt(d); return max(d-r*c,0.)-max(-d-r*c,0.); }
// What is left of the sunlight at height h; c = cos of the sun's angle to straight up. Ozone is a shell from 17.5 to 32.5 km
vec3 sunlight(float h,float c,float haze){ float r=GROUND+h;
  return exp(-AIR*8.*airMass(r/8.,h/8.,c)-haze*1.1*HAZE_TOP*airMass(r/HAZE_TOP,h/HAZE_TOP,c)
    -OZONE*(lengthBelow(32.5,r,c)-lengthBelow(17.5,r,c))); }
// Sky colour in direction d (y = up). haze = scattering by haze per km at sea level, .0004 (clear) to .025
vec3 sky(vec3 d,vec3 sun,float haze){
  float r0=GROUND+EYE, b=r0*d.y, far=sqrt(b*b+(TOP-r0)*(TOP+r0))-b;    // distance to the top of the air
  float mu=dot(d,sun), g=.8;                                          // g: haze sends light mostly forwards
  float toEyeAir=.0597*(1.+mu*mu);
  float toEyeHaze=.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  vec3 left=vec3(1), light=vec3(0);
  for(int i=0;i<24;i++){ float t0=float(i)/24., t1=float(i+1)/24.; t0*=t0*far; t1*=t1*far; // short steps near the eye
    vec3 q=vec3(0,r0,0)+d*.5*(t0+t1); float r=length(q), h=r-GROUND, c=dot(q,sun)/r;
    vec3 air=AIR*exp(-h/8.); float mist=haze*exp(-h/HAZE_TOP);
    vec3 lost=air+mist*1.1+OZONE*max(0.,1.-abs(h-25.)/15.), pass=exp(-lost*(t1-t0));
    vec3 turned=sunlight(h,c,haze)*(air*toEyeAir+mist*toEyeHaze);
    // Light that has bounced once before, roughly: the blue sky overhead lights this air too
    turned+=.11*(air+mist)*sunlight(h+10.,c,haze)*(1.-exp(-16.*AIR));
    light+=left*turned*(1.-pass)/lost; left*=pass; }
  return light; }
vec3 col(vec2 p){
  float high=A/57.2958, haze=.0004+.025*B*B; vec3 sun=vec3(0,sin(high),cos(high));
  vec3 d=normalize(vec3(p.x,p.y*.8776+.4794,.8776-p.y*.4794));         // a camera tilted up by half a radian
  vec3 air=sky(normalize(vec3(d.x,max(d.y,0.),d.z)),sun,haze);
  float dusk=exp(-A*.2), away=length(d-sun), px=1.4*fwidth(p.y);
  // The sun: twice its real size, as in most photographs, a soft edge, and glare round it. disc is how much of it shows
  vec3 beam=sunlight(EYE,sun.y,haze), seen=air+beam*(.25*exp(-away*90.)+.1*exp(-away*38.));
  float disc=(1.-smoothstep(max(.0055-px,0.),.0115+px,away))*(1.-exp(-40.*beam.x));
  // Three ranges of hills, 36 km, 6 km and 100 m away: the same air lies over them, so the far ones fade into the sky
  float turn=6.*atan(d.x,d.z), rise=d.y/length(d.xz), fine=fwidth(rise);
  vec3 dim=.066*exp(-1.7*dusk)*vec3(.05,.07,.035)*(1.+2.*max(sun.y,0.));
  for(int i=0;i<3;i++){ float k=float(i);
    float ridge=vec3(.002,-.008,-.045)[i]+vec3(.05,.034,.045)[i]*fbm(vec2(turn*(1.+1.2*k)+7.*k,k*9.+.5),6);
    float e=clamp(fwidth(rise-ridge),fine,3.*fine);                    // steep slopes need a wider soft edge
    vec3 veil=(1.-exp(-(AIR+haze)*vec3(36,6,.1)[i]))*smoothstep(-5.,5.,A);
    vec3 land=dim*exp(5.*k*min(rise+.01,0.));
    float cover=1.-smoothstep(-e,e,rise-ridge);
    seen=mix(seen,mix(land,air,veil),cover); disc*=1.-cover; }
  // Exposure opens as the light goes; bright parts keep most of their hue
  seen*=19./(1.+.7*B*B)*exp(1.156*dusk);
  float w=dot(seen,vec3(.2126,.7152,.0722));
  seen=mix(1.-exp(-seen),min(seen*(1.-exp(-w))/max(w,1e-6),1.),.7);
  seen=mix(seen,vec3(1,.985,.92),disc);
  return pow(seen,vec3(.4545))+(hash(gl_FragCoord.xy)-.5)/255.; }        // half a grey step of grain hides banding`,
};
