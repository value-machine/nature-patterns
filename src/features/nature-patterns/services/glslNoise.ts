/**
 * The shared GLSL noise library every GPU pattern builds on. Copy this string into your shader
 * above the pattern's code.
 *
 * - `hash(p)`: a repeatable random number in [0, 1) from a position.
 * - `hash2(p)`: two of them.
 * - `noise(p)`: smooth value noise, soft hills one unit apart.
 * - `fbm(p, n)`: `n` layers of noise, each twice as fine and half as strong (fractal sum).
 */
export const GLSL_NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+37.7));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,int n){float s=0.,a=.5,w=0.;for(int i=0;i<n;i++){s+=a*noise(p);w+=a;a*=.5;p=mat2(.8,.6,-.6,.8)*p*2.03+17.3;}return s/w;}
`;
