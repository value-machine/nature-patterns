/**
 * The pebble beach shader, in the order the picture is built: the outline of one stone, how a
 * layer of stones is laid, what a stone looks like, and the light.
 */
export const PEBBLE_GLSL = `const vec3 sun=vec3(.56,.48,.675);          // towards the sun: upper right, fairly high
const vec2 sunward=vec2(.759,.651);         // the same direction on the ground
// --- one stone, from signed distances ---
// Smooth maximum of two distances (x, with the slope in yz): within k of a tie the crease between
// them is filled with a curve, so where two sides meet there is a round corner and no seam
vec3 smax(vec3 a,vec3 b,float k){ if(b.x>a.x){ vec3 c=a; a=b; b=c; }
  float h=max(k-(a.x-b.x),0.)/k; return vec3(a.x+h*h*h*k/6.,mix(a.yz,b.yz,.5*h*h)); }
// Three more random numbers from two
vec3 more(vec2 h){ return fract(h.xyx*vec3(61.7,47.3,173.1)+h.yxy*vec3(17.1,83.9,31.3)); }
// Distance to the outline of a stone of half length 1 (below 0 inside) and its slope. The stone is
// the overlap of four circles much bigger than itself, at uneven angles: each gives one gently bent
// side. A sets how far the smooth maximum rounds the corners
vec3 stone(vec2 d,vec2 h){ vec3 r=more(h), s=more(h.yx+.31); float k=mix(.3,1.1,A);
  vec2 t=normalize(r.xz-.5+1e-4), n=vec2(1,0); mat2 turn=mat2(t.x,t.y,-t.y,t.x); float wide=.62+.36*r.y;
  d=turn*d; d.y/=wide; vec3 f=vec3(-9,0,0);
  for(int i=0;i<4;i++){ vec2 e=d+1.4*normalize(n+1.3*(fract(s.x*7.3+float(i)*.618)-.5)*vec2(-n.y,n.x)); float l=max(length(e),1e-4);
    f=smax(f,vec3(l-2.1-.3*fract(s.y*5.1+float(i)*.414),e/l),k); n=vec2(-n.y,n.x); }
  f.x-=.06*k; f.z/=wide; return vec3(f.x,f.yz*turn); }
// --- what a stone looks like ---
// Rock colour at p (metres) on a stone: l is the place on the stone, h its random numbers
vec3 rock(vec2 p,vec2 l,vec2 h,float px){ vec3 r=more(h+.17), s=more(h.yx+.53);
  vec3 c=mix(vec3(.33,.36,.39),vec3(.5,.48,.45),r.y);                                // most are grey, bluish to warm
  c=mix(c,vec3(.61,.5,.37),step(.5,r.x)); c=mix(c,vec3(.44,.28,.21),step(.68,r.x));    // sandstone, red jasper
  c=mix(c,vec3(.17,.18,.19),step(.76,r.x)); c=mix(c,vec3(.8,.77,.71),step(.88,r.x));   // basalt, quartz
  c*=.82+.36*s.x; vec2 w=l+vec2(fbm(l*1.7+h*91.,3),fbm(l*1.7-h*67.,3))*.7;
  c*=.8+.4*fbm(w*2.3+h*40.,4);                                                       // cloudy, different on every stone
  float band=noise(vec2(w.y*(5.+7.*s.z),h.x*300.)); c*=1.+step(.62,s.y)*(band-.5)*.75; // four in ten are layered
  vec2 g=p*(260.+240.*s.y)+h*50.; float fine=clamp(2.-px*1800.,0.,1.);                     // grains fade out before they get smaller than a pixel
  float grain=(noise(g)+noise(mat2(.8,.6,-.6,.8)*g*1.37+5.)+noise(mat2(.28,.96,-.96,.28)*g*1.83+9.))/3.; // three turned grids: no squares
  c*=1.+fine*(grain-.5)*mix(.25,1.5,step(.7,r.z));
  float vein=abs(l.x+.6*l.y+.7*noise(l*1.6+h*91.)-.35+.6*(s.z-.5)), vw=.03+.04*s.x;                               // some carry a white vein
  return mix(c,vec3(.8,.78,.74),.75*step(.8,fract(r.z*7.))*(1.-smoothstep(vw*.4,vw+.02,vein))); }
// --- the beach, from the top stone down ---
vec3 seen; float left; vec2 light;       // colour so far, how much still shows below, light that gets down (sky, sun)
// One stone's look: f = distance and slope, size in metres
vec3 lit(vec2 p,vec2 l,vec3 f,vec2 h,vec2 got,float px){
  float u=clamp(1.+f.x/.78,0.,1.), rim=u*u*sqrt(u);
  vec3 n=normalize(vec3(f.yz*rim*1.5,1.));
  float dry=.15+.35*noise(p*9.)+.35*(1.-u)*(.6+.8*h.x), wet=smoothstep(dry-.15,dry+.15,B);  // tops dry first
  vec3 c=rock(p,l,h,px); c=mix(c,pow(c,vec3(1.55))*.95,wet);                                   // water darkens and deepens a colour
  float up=max(dot(n,normalize(sun+vec3(0,0,1))),0.), edge=max(1.-n.z,0.);
  vec3 sky=vec3(.5,.55,.62)*(.5+.5*n.z)*got.x*(1.-.45*rim*rim), day=vec3(1.3,1.2,1.04)*max(dot(n,sun),0.)*got.y;
  return c*(sky+day)+wet*(vec3(.75,.85,1.)*(.05*got.x+.25*edge*edge*got.x)*(.5+.5*dot(n.xy,sunward))
    +vec3(1.,.97,.9)*got.y*(.55*pow(up,220.)+.1*pow(up,20.))); }
// What a stone leaves of the light on whatever lies under it, near its outline: x = sky (dark where
// they touch), y = sun (its shadow falls away from the sun). s = distance, slope, size
vec2 shadow(vec4 s,vec2 to){ float g=max(length(s.yz),1e-4), f=s.x/g; vec2 n=s.yz/g;
  return vec2(1.-.62*max(exp(-7.*max(f,0.))-.02,0.),smoothstep(-.1,.14,f+.34*dot(n,to))); }
// One layer: a turned grid with at most one stone per cell, pushed around so far that stones pile
// up and leave holes. size = cell in metres, some = share of cells that hold a stone
void lay(vec2 p,float size,float some,float turn,float px){ if(left<.01) return;   // covered already
  mat2 m=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))/size; vec2 q=m*p+turn*57.3, i=floor(q);
  float e=px/size, z[9]; vec4 s[9]; vec2 hs[9], to=normalize(m*sunward);
  for(int k=0;k<9;k++){ vec2 cell=i+vec2(k%3,k/3)-1., h=hash2(cell+turn*11.); vec3 r=more(h);
    float R=.4+.24*r.z*r.z+.04*h.x; vec2 d=q-cell-.08-.84*h; z[k]=-1.;
    if(fract(h.x*37.1+h.y*91.7)>some||dot(d,d)>(R+.36)*(R+.36)) continue;
    vec3 f=stone(d/R,h); f.x+=.6*smoothstep(R+.22,R+.36,length(d)); // its shadow has faded out where the lookup ends
    z[k]=fract(h.y*53.3+r.x*7.); s[k]=vec4(f,R); hs[k]=h; }
  float last=2.;
  for(int n=0;n<3&&left>.01;n++){ int top=-1; float best=-1.;
    for(int k=0;k<9;k++) if(z[k]>best&&z[k]<last&&s[k].x*s[k].w<e){ best=z[k]; top=k; }
    if(top<0) break;
    vec2 got=light; for(int k=0;k<9;k++) if(z[k]>best) got*=shadow(s[k],to);
    vec3 f=s[top].xyz; float cover=clamp(.5-f.x*s[top].w/(e*max(length(f.yz),1e-4)),0.,1.);
    vec2 g=f.yz*m; vec2 h=hs[top];
    seen+=left*cover*lit(p,(q-i)/s[top].w,vec3(f.x,g/max(length(g),1e-4)),h,got,px); left*=1.-cover; last=best; }
  for(int k=0;k<9;k++) if(z[k]>=0.) light*=shadow(s[k],to); }
`;
