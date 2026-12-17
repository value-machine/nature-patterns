# Canopy sketch the owner chose from

Round-4 sketch shown on the owner board (2026-12-17). A reference for the look, not code to ship as is.

Uniforms: `R` resolution, `T` time in seconds, `M` mode. Modes the owner accepted: `M==0` clump crowns, `M==1` clump crowns with sub-clumps, `M==2` leaves over the edges (favourite). `M==3` (clumps with leafy rims) was not chosen.

## Owner notes

- Mode 2 "is the best" and "looks great"; mode 0 "also interesting"; 0, 1 and 2 "all can go into the app".
- Mode 2 "still has a bit of pixel jumping (appearing/disappearing black pixels during movement)". Likely causes: hard leaf-ellipse edges with no anti-aliasing, the hard per-leaf height step feeding the shadow sample, and leaf height taken from a hashed, discontinuous crown lookup.
- The owner is curious about the cost of mode 2. Not measured yet. In this sketch one height lookup is 9 crown cells + 18 leaf cells, plus a 9-cell crown lookup per leaf hit, and the height is looked up 2 to 4 times per pixel. `fbm(p*5.)` inside the crown loop does not depend on the cell and can be hoisted.
- Earlier rounds, rejected: perfect dome crowns (ball-shaped seams between crowns), painted noise texture (flat, repeating), tree sprites (not maths).

## Fragment shader (GLSL ES 3.00)

```glsl
#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float T;uniform int M;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){s+=a*vn(p);p=m*p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 gN;vec2 gId;float gShade;bool gLeaf;
// cap of radius r and peak height on top of base: returns height, sets normal analytically
float cap(vec2 d,float r,float base,float k,inout float best,vec2 id){float q=dot(d,d)/(r*r);if(q>=1.)return best;
 float s=sqrt(1.-q);float z=base+k*r*s;if(z>best){best=z;gN=normalize(vec3(k*d/(r*max(s,.08)),1.));gId=id;gShade=1.;}return best;}
// clump crowns; M==1 adds sub-clumps on the winning clump
float clumps(vec2 p,bool sub){vec2 i=floor(p),f=fract(p);float best=-1.;vec2 wc=vec2(0);float wr=0.,wz=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h2(i+g);vec2 c=g+.1+.8*h;
  float Rr=.5+.45*h.x,H=.5+.9*h.y*h.y;vec2 d0=f-c;if(dot(d0,d0)>Rr*Rr*1.4)continue;
  for(int j=0;j<14;j++){float t=float(j)/13.;float a=float(j)*2.39996+6.*h.y;
   vec2 cc=c+Rr*.78*sqrt(t)*vec2(cos(a),sin(a));float rc=Rr*(.42-.17*t)*(1.+.25*(fbm(p*7.+float(j))-.5));
   float before=best;cap(f-cc,rc,H*(1.-.45*t),.8,best,i+g);if(best>before){wc=cc;wr=rc;wz=H*(1.-.45*t);}}}
 if(sub&&best>0.){gShade=.68;float base=best-.3*wr;for(int k=0;k<9;k++){float t=float(k)/8.;float a=float(k)*2.39996+h1(gId)*6.;
   vec2 sc=wc+wr*.72*sqrt(t)*vec2(cos(a),sin(a));cap(f-sc,wr*.42,base+.2*wr*(1.-t),1.1,best,gId);}}
 return best;}
float lobed(vec2 p){vec2 i=floor(p),f=fract(p);float best=-1.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h2(i+g);vec2 d=f-(g+.1+.8*h);
  float a=atan(d.y,d.x);float k1=5.+floor(h.x*4.),k2=11.+floor(h.y*6.);
  float Rr=(.55+.45*h.x)*(1.+.13*cos(k1*a+6.*h.y)+.07*cos(k2*a+9.*h.x)+.22*(fbm(p*5.)-.5));
  float H=.5+.9*h.y*h.y;float q=dot(d,d)/(Rr*Rr);
  if(q<1.){float s=pow(1.-q,.35);float z=H*s;if(z>best){best=z;gId=i+g;vec2 n2=d/Rr*1.2;gN=normalize(vec3(n2,1.));gShade=1.;}}}
 return best;}
// crown under a point for the rim fringe: centre, radius, height of the crown whose rim is nearest
bool rimCrown(vec2 c,out vec2 id,out vec2 dir,out float z,bool rimOnly){vec2 i=floor(c),f=fract(c);float bestz=-1.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h2(i+g);vec2 d=f-(g+.1+.8*h);float Rr=.5+.45*h.x,H=.5+.9*h.y*h.y;
  float r=length(d)/Rr;bool ok=rimOnly?(r>.72&&r<1.12):(r<1.08);
  if(ok){float zz=rimOnly?H*.55+.06:H*pow(max(1.-r*r,0.),.35)+.04;if(zz>bestz){bestz=zz;id=i+g;dir=d/max(length(d),1e-3);}}}
 z=bestz;return bestz>0.;}
// leaves on two turned grids; each leaf is a tilted ellipse with its own normal
void leafLayer(vec2 p,float sc,float ro,vec2 off,inout float best,bool rimOnly){
 mat2 r=rot(ro);vec2 q=r*p*sc+off;vec2 qi=floor(q);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=qi+vec2(x,y),h=h2(g+off);vec2 c=g+.5+.9*(h-.5);
  float a=6.283*h.x;vec2 d=rot(a)*(q-c);float s=.8+.5*h.y;float e=(d.x*d.x/.8+d.y*d.y/.16)/(s*s);
  if(e<1.){vec2 cp=transpose(r)*(c-off)/sc;vec2 id,dir;float zc;
   if(rimCrown(cp,id,dir,zc,rimOnly)){float zz=zc+.04*h.y+.03*(1.-e);
    if(zz>best){best=zz;gId=id;gLeaf=true;vec2 tilt=dir*.55+rot(a)[0]*(h.y-.5)*.5;gN=normalize(vec3(tilt,1.));gShade=.8+.4*h1(g+off+3.);}}}}}
float field(vec2 p){gLeaf=false;gShade=1.;
 if(M==0)return clumps(p,false);
 if(M==1)return clumps(p,true);
 if(M==2){float z=lobed(p);leafLayer(p,10.,0.,vec2(0),z,false);leafLayer(p,13.,1.1,vec2(37.,11.),z,false);return z;}
 float z=clumps(p,false);leafLayer(p,11.,.4,vec2(5.,9.),z,true);leafLayer(p,14.,1.5,vec2(37.,11.),z,true);return z;}
void main(){vec2 uv=gl_FragCoord.xy/R.y;vec2 p=uv*3.6+vec2(T*.07,T*.025);
 float z=field(p);vec3 n=gN;vec2 id=gId;float leafShade=gShade;bool leaf=gLeaf;
 if(z<0.){o=vec4(vec3(.04,.055,.025)*(.6+.8*fbm(p*9.)),1);return;}
 if(!leaf){float e=.004;float zx=field(p+vec2(e,0)),zy=field(p+vec2(0,e));
  vec2 gr=clamp(vec2(zx-z,zy-z)/e,-6.,6.);n=normalize(vec3(-gr*.06,1.));}
 vec3 L=normalize(vec3(.6,.5,.75));float dif=max(dot(n,L),0.);
 float zs=field(p+L.xy*.18);float sh=mix(1.,.45,smoothstep(.06,.16,zs-z));
 vec3 base=mix(vec3(.15,.31,.09),vec3(.30,.44,.13),h1(id));base=mix(base,vec3(.17,.29,.15),step(.8,h1(id+3.)));
 float ao=mix(.3,1.,clamp(z*1.2,0.,1.));
 vec3 col=base*(.22+1.15*dif*sh)*ao*leafShade;
 o=vec4(pow(col,vec3(.9)),1);}
```
