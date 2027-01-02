// The picture: one shader for the whole world, two shadow maps (sun, window), light shafts, soft focus.
import * as T from '../lib/three.js';
export {T};
export const q = new URLSearchParams(location.search);
const V2=T.Vector2,V3=T.Vector3,V4=T.Vector4;
export const phone = matchMedia('(pointer:coarse)').matches;

// Shared by every material. Values change through the day, see day() below.
export const G = {
  tA:{value:null}, tN:{value:null},
  sunDir:{value:new V3(0,1,0)}, sunCol:{value:new V3()}, sunM:{value:new T.Matrix4()}, sunMap:{value:null},
  skyCol:{value:new V3()}, winM:{value:new T.Matrix4()}, winMap:{value:null}, winPos:{value:new V3(1.5,1.55,.02)}, winNF:{value:new V2(.12,9)},
  ambUp:{value:new V3()}, ambDn:{value:new V3()}, hallAmb:{value:new V3()},
  outSky:{value:new V3()}, outGnd:{value:new V3()}, haze:{value:new V3()}, zen:{value:new V3()},
  lampPos:{value:new V3(0,-9,0)}, lampCol:{value:new V3()}, lampSh:{value:0}, deskPos:{value:new V3(0,-9,0)},
  bulbCol:{value:new V3()}, bulbPos:{value:new V3(1.5,2.35,4.5)}, uWin:{value:new V4(.85,2.15,.95,2.15)}, uFlat:{value:new V4(3,5.72,3.06,99)}, uOb:{value:[...Array(8)].map(()=>new V3)}, winMix:{value:1}, lampHall:{value:.25}, uNot:{value:new V2(99,-99)}, wet:{value:0}, lampR:{value:.05}, roofL:{value:0}, sunSoft:{value:1}, cityK:{value:.36}, strA:{value:new V3}, strB:{value:new V3}, strCol:{value:new V3}, glow:{value:0}, litWin:{value:0}, uPaint:{value:new V4(0,0,0,0)}, time:{value:0}, noise:{value:0},
  room:{value:new T.Vector2(3,5.72)}, tGob:{value:null}, gobK:{value:new V3(1,.4,1)}, wind:{value:0}, mood:{value:new V3(0,0,0)}, tGI:{value:null}, giN:{value:new V3(1,1,1)}, giC:{value:new V3(1,1,1)}, giG:{value:new V2(1,1)}, giOn:{value:0},
};

const VERT = /*glsl*/`
precision highp float;
attribute vec4 aP; attribute vec4 aN; attribute vec2 aU; attribute vec4 aC;
uniform vec3 uLo,uSz; uniform float uCut,uRoll,uSway,time,wind;
varying vec3 vW,vN; varying vec2 vU; varying vec4 vC; varying vec2 vL; varying vec3 vO;
#ifdef SKIN
attribute vec4 skinIndex,skinWeight; uniform highp sampler2D boneTexture; uniform mat4 bindMatrix,bindMatrixInverse;
mat4 bm(float i){int j=int(i)*4,s=textureSize(boneTexture,0).x;int x=j%s,y=j/s;return mat4(texelFetch(boneTexture,ivec2(x,y),0),texelFetch(boneTexture,ivec2(x+1,y),0),texelFetch(boneTexture,ivec2(x+2,y),0),texelFetch(boneTexture,ivec2(x+3,y),0));}
#endif
void main(){
  vec3 p=uLo+aP.xyz/65535.*uSz,n=aN.xyz; vO=p;
#ifdef SKIN
  mat4 m=bm(skinIndex.x)*skinWeight.x+bm(skinIndex.y)*skinWeight.y+bm(skinIndex.z)*skinWeight.z+bm(skinIndex.w)*skinWeight.w;
  vec4 pm=m*vec4(p,1.); p=pm.xyz/pm.w; n=mat3(m)*n;
  vec4 w=vec4(p,1.); vN=normalize(n);
#else
#ifdef ROLL
  float zr=mix(-.80,.82,uRoll), s=p.z-zr;
  if(s>0.){ float L=.75-zr,t=.013,r0=.022; float R=sqrt(r0*r0+L*t/3.14159), r=sqrt(r0*r0+max(L-s,0.)*t/3.14159); float a=6.28318/t*(R-r); float q=r+(.011-p.y)*1.; 
    float sa=sin(a),ca=cos(a); p=vec3(p.x+.012*sin(r*260.)*step(.001,s),R-q*ca,zr+q*sa); n=vec3(n.x,n.y*ca+n.z*sa,-n.y*sa+n.z*ca); }
#endif
#ifdef SWAY
  float h=max(0.,-p.y); p.z+=uSway*h*(sin(time*1.7+modelMatrix[3].x*2.3)+.5*sin(time*3.1+modelMatrix[3].x*5.)); p.x+=uSway*.35*h*sin(time*1.1+modelMatrix[3].x*4.);
#endif
#ifdef WIND
  { float h2=max(0.,p.y-WIND); float ph=modelMatrix[3].x*3.1+modelMatrix[3].z*2.3; float b=sin(time*1.35+ph)+.5*sin(time*2.9+ph*2.+p.x*9.); p.x+=h2*(.055+.16*wind)*b; p.z+=h2*(.045+.12*wind)*(sin(time*1.1+ph*1.7)+.5*cos(time*3.3+p.z*9.)); p.y+=h2*.03*sin(time*5.+p.x*40.+p.z*31.)*(.4+wind); }
#endif
#ifdef CURT
  { float h2=max(0.,-p.y),e=h2*h2; float ph=p.x*7.+modelMatrix[3].x*3.; p.z+=e*(.10+.34*wind)*(1.+.45*sin(time*1.5-h2*2.6+ph*.3))+h2*.035*sin(time*2.3-h2*4.+ph)*(.5+wind*1.6); p.x+=e*.05*sin(time*1.1+ph*.2)*(.5+wind); n.x+=.35*cos(time*2.3-h2*4.+ph)*(.3+wind)*h2; n.y+=.25*(wind+.2)*h2; n=normalize(n); }
#endif
#ifdef FLAP
  p.y+=abs(p.x)*.9*sin(time*11.+instanceMatrix[3].x*3.+float(gl_InstanceID)*1.7)*smoothstep(-.6,.5,sin(time*.9+float(gl_InstanceID)*2.1)+.35);
#endif
#ifdef INST
  vec4 w=instanceMatrix*vec4(p,1.); w=modelMatrix*w; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);
#else
  vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*n);
#ifdef CITY
  { int l7=int(aP.w+.5)&15; if((l7==2||l7==9)&&abs(n.y)<.45&&w.y>-1.){ float q=time*1.6+w.x*.9+w.z*1.3; w.xyz+=vN*(.018+.05*wind)*(sin(q)+.5*sin(q*2.3+w.y*5.)); } }
#endif
#endif
#endif
  vU=aU; vC=aC; vL=vec2(aP.w,aN.w);
#ifndef DEPTH
  w.y=min(w.y,uCut);
#endif
  vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;

const LIGHT = /*glsl*/`
uniform highp sampler2DShadow sunMap; uniform highp sampler2D winMap;
uniform mat4 sunM,winM; uniform vec3 winPos,sunDir; uniform sampler2D tGob; uniform vec3 gobK; uniform float wind; uniform vec2 winNF; uniform float noise,sunSoft;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int a=i.x^i.y;return (float(((a&1)<<3)|((i.y&1)<<2)|((a&2))|((i.y&2)>>1))+.5)/16.;}
float sunShadow(vec3 w,vec3 n,float dith){
  vec3 o=w+n*.012; vec4 s=sunM*vec4(o,1.); vec3 c=s.xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.) return 1.;
  float d=max(.0,(w.z+.14)); float r=(.0016+.0011*d)*.9*sunSoft; float a=dith*6.28318,sum=0.;
  for(int i=0;i<SUNTAPS;i++){float q=(float(i)+.5)/float(SUNTAPS);float R=sqrt(q)*r;float t=a+float(i)*2.39996;sum+=texture(sunMap,vec3(c.xy+vec2(cos(t),sin(t))*R,c.z-.0009));}
  return sum/float(SUNTAPS);
}
float leaves(vec3 w){ if(gobK.x<.01) return 1.; vec4 s=sunM*vec4(w,1.); vec2 p=s.xy*gobK.z; float sw=.010+.030*wind; float ld=1.6+1.1*clamp(w.z,0.,3.);
  float a=textureLod(tGob,p*.95+vec2(sin(time*.83+p.y*3.),cos(time*.61+p.x*2.))*sw,ld).r,b=textureLod(tGob,p.yx*.74+.37+vec2(cos(time*.71+p.x*2.5),sin(time*1.07+p.y*3.))*sw*1.3,ld+.5).r; return mix(1.,smoothstep(.10,.80,a*b*1.25),gobK.x); }
float clouds(vec3 w){ return mix(1.,smoothstep(.30,.62,textureLod(tGob,w.xz*.022+vec2(time*.0075,time*.0031),2.).g),gobK.y); }
float linD(float z){return winNF.x*winNF.y/(winNF.y-z*(winNF.y-winNF.x));}
// soft light from a wide source: first look how far the blockers are, then blur by that
float winShadow(vec3 w,vec3 n,float dith,float size){
  vec4 s=winM*vec4(w+n*.03,1.); if(s.w<.15) return 1.; vec2 c=s.xy/s.w*.5+.5; float e=max(abs(c.x-.5),abs(c.y-.5)); if(e>.5) return 1.;
  float z=s.w,a=dith*6.28318,bd=0.,bn=0.; float sr=size*.20;
  for(int i=0;i<WTAP0;i++){float q=(float(i)+.5)/float(WTAP0);float t=a+float(i)*2.39996;float D=linD(texture2D(winMap,c+vec2(cos(t),sin(t))*sqrt(q)*sr).r);if(D<z-.04){bd+=D;bn+=1.;}}
  if(bn<.5) return 1.; bd/=bn; float r=clamp(size*(z-bd)/bd*.26,.006,.16),sum=0.;
  for(int i=0;i<WTAP1;i++){float q=(float(i)+.5)/float(WTAP1);float t=a+float(i)*2.39996;float D=linD(texture2D(winMap,c+vec2(cos(t),sin(t))*sqrt(q)*r).r);sum+=step(z-.04-r*.35,D);}
  return mix(sum/float(WTAP1),1.,smoothstep(.44,.5,e));
}`;

const FRAG = /*glsl*/`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform sampler2DArray tA,tN; uniform vec3 sunCol,skyCol,ambUp,ambDn,hallAmb,outSky,outGnd,haze,zen,lampPos,lampCol,deskPos,bulbCol; uniform float lampSh,glow,litWin,time,winMix,lampHall; uniform vec3 mood; uniform vec4 uWin,uFlat; uniform vec3 bulbPos,uOb[8],strA,strB,strCol; uniform vec2 uNot; uniform vec4 uPaint; uniform float wet,lampR,roofL,cityK;
uniform highp sampler3D tGI; uniform vec3 giN,giC; uniform vec2 giG; uniform float giOn;
uniform vec3 uTint; uniform float uCut,uFade,uWarn,uHi; uniform vec2 uGlow;
varying vec3 vW,vN; varying vec2 vU; varying vec4 vC; varying vec2 vL; varying vec3 vO;
${LIGHT}
#ifdef FACE
uniform vec4 uEye; uniform vec4 uMouth; uniform vec3 uBrow; uniform vec4 uLook; // look: iris r,g,b + lash
#include <faceCode>
#endif
vec3 lin(vec3 s){return s*s*(s*.305306+.682171)+s*.012523;}
vec3 bounced(vec3 p,vec3 n){ // the light that arrives at p from the side n looks at, out of the cloud of probes
  vec3 q=(clamp((p-vec3(.06,.08,.06))*giC,vec3(0.),giN-1.)+.5); vec2 u=q.xy/giN.xy; float Z=6.*giN.z; vec3 w=n*n;
  return texture(tGI,vec3(u,(q.z+(n.x>0.?0.:giN.z))/Z)).rgb*w.x+texture(tGI,vec3(u,(q.z+(n.y>0.?2.:3.)*giN.z)/Z)).rgb*w.y+texture(tGI,vec3(u,(q.z+(n.z>0.?4.:5.)*giN.z)/Z)).rgb*w.z; }
float poly(vec3 p,vec3 n){ // light that reaches p from the open window, as an area
  vec3 a=vec3(uWin.x,uWin.z,-.1)-p,b=vec3(uWin.y,uWin.z,-.1)-p,c=vec3(uWin.y,uWin.w,-.1)-p,d=vec3(uWin.x,uWin.w,-.1)-p; a=normalize(a);b=normalize(b);c=normalize(c);d=normalize(d);
  vec3 f=vec3(0.);
  #define E(u,v) {float k=dot(u,v);vec3 x=cross(u,v);float l=max(length(x),1e-5);f+=x*(acos(clamp(k,-.9999,.9999))/l);}
  E(a,b)E(b,c)E(c,d)E(d,a)
  f/=6.28318; float L=length(f); return max(0.,(L*L+dot(f,n)*-1.)/(L+1.)*.5+max(0.,-dot(f,n))*.5);
}
void main(){
  int lb=int(vL.x+.5),L=lb&15; bool metal=(lb&16)!=0,emit=(lb&32)!=0,tinted=(lb&64)!=0;
  float ro=clamp(vL.y/127.,.08,1.); vec2 uv=vU; vec3 N0=normalize(vN); if(!gl_FrontFacing) N0=-N0;
  vec3 col=vC.rgb; float ao=vC.a; if(tinted) col*=uTint;
  bool shell=false;
#ifdef SHELL
  if(L==3||L==4){ uv=(abs(N0.x)>.5?vec2(vW.z,vW.y):vec2(vW.x,vW.y))/(L==3?1.3:1.05); shell=true; }
#endif
  float fl=float(L); vec3 s=texture(tA,vec3(uv,fl)).rgb; vec3 nt=texture(tN,vec3(uv,fl)).xyz;
  bool full=L==4||L==5||L==6||L==7||L==13||L==14;
  vec3 a=full?s*col:s*2.*col;
#if defined(SHELL)&&defined(KIT)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; bool st=vW.x>2.06,hall=vW.z>uFlat.z||st;
    if(!hall){ // glazed tiles to shoulder height, by hand, so no two are quite the same
      float u=abs(N0.x)>.5?vW.z:vW.x; vec2 g=vec2(u,vW.y)/.10; vec2 c=floor(g),f=fract(g); float r1=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),r2=fract(sin(dot(c,vec2(269.5,183.3)))*43758.5); float w=max(fwidth(g.x),fwidth(g.y)); vec2 e=min(f,1.-f); float j=smoothstep(.022,.022+max(.03,w),min(e.x,e.y)); float fade=smoothstep(.9,.25,w); j=mix(.93,j,fade);
      vec3 t=mix(vec3(.90,.925,.875),vec3(.80,.875,.83),r1*.75); if(c.y==13.) t=mix(vec3(.17,.42,.38),vec3(.23,.50,.44),r1); bool dia=c.y==12.||c.y==14.; if(dia){ float k=abs(f.x-.5)+abs(f.y-.5); t=mix(t,vec3(.80,.29,.19),smoothstep(.26+w*.5,.26-w*.5,k)*.92); }
      float top=step(1.5,vW.y); vec3 pl=vec3(.955,.915,.80); vec3 tl=mix(vec3(.66,.64,.58),t*(.96+.08*r2),j); a=mix(tl,s*2.*pl,top); ro=mix(mix(.75,.16+.10*r2,j),.9,top); nt.xy=mix(mix(vec2(.5)+(vec2(r1,r2)-.5)*.10*j*fade,nt.xy,.15),nt.xy,top); }
    else { float h0=st?h-max(0.,(4.30-vW.z)/.27*.17)*step(vW.x,9.):h; vec3 up=vec3(.93,.90,.84),lo=vec3(.50,.66,.74),ln=vec3(.80,.52,.20); float w=fwidth(h0)+.0012; float lv=st?1.02:1.12; vec3 c=mix(lo,up,smoothstep(lv-w,lv+w,h0)); c=mix(c,ln,smoothstep(.009+w,.009-w,abs(h0-lv-.005))); float scuff=smoothstep(.55,.0,h0)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.07*scuff; a=s*2.*c; ro=mix(.42,.9,step(lv,h0)); } }
#elif defined(SHELL)&&defined(NAR)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; bool hall=vW.z>uFlat.z; // ochre below, like the inside of a lemon; the hall is the pink of old stairwells
    float w=fwidth(h)+.0012; float lv=hall?1.12:1.42; vec3 up=hall?vec3(.95,.90,.84):vec3(.945,.925,.865),lo=hall?vec3(.80,.545,.50):vec3(.885,.665,.31),ln=hall?vec3(.48,.20,.20):vec3(.135,.25,.415);
    vec3 c=mix(lo,up,smoothstep(lv-w,lv+w,h)); c=mix(c,ln,smoothstep(.012+w,.012-w,abs(h-lv-.006))); float scuff=smoothstep(.55,.0,h)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.07*scuff; a=s*2.*c; ro=mix(.42,.9,step(lv,h)); }
#elif defined(SHELL)&&defined(GST)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; bool hall=vW.z>uFlat.z; float w=fwidth(h)+.0012;
    if(hall){ float lv=1.12; vec3 c=mix(vec3(.60,.715,.60),vec3(.945,.91,.83),smoothstep(lv-w,lv+w,h)); c=mix(c,vec3(.27,.41,.34),smoothstep(.010+w,.010-w,abs(h-lv-.005))); float scuff=smoothstep(.55,.0,h)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.07*scuff; a=s*2.*c; ro=mix(.42,.9,step(lv,h)); }
    else { float u=abs(N0.x)>.5?vW.z:vW.x; // wallpaper for visitors: wine and old gold. and, when she gets her bed, paint that runs out over it
      vec2 g=vec2(u/.30,vW.y/.46); g.y+=.5*mod(floor(g.x),2.); vec2 f=fract(g)-.5; f.x=abs(f.x); float fw=max(fwidth(u)/.30,fwidth(vW.y)/.46); float far=smoothstep(.5,.12,fw);
      float og=.40*pow(max(0.,cos(3.14159*f.y)),.75)-f.x; float in1=.24*pow(max(0.,cos(4.4*f.y)),.6)-f.x-.05*sin(f.y*26.); float lf=.085-length(vec2(f.x-.16,f.y*.9-.10+f.x*.5)*vec2(1.5,1.)); float lf2=.07-length(vec2(f.x-.13,f.y*.9+.16-f.x*.6)*vec2(1.5,1.)); float mo=max(max(smoothstep(-fw,fw,in1)*.55,smoothstep(-fw,fw,lf)),smoothstep(-fw,fw,lf2)); float ed=smoothstep(.022+fw,.010,abs(og));
      vec3 ol=mix(vec3(.355,.098,.135),vec3(.455,.145,.170),mo*far); ol=mix(ol,vec3(.66,.49,.24),(ed*.75+smoothstep(.02+fw,.0,abs(lf))*.35)*far); ol=mix(ol,vec3(.60,.42,.20),smoothstep(.05+w,.05-w,abs(vW.y-2.58))); ol*=1.-.16*smoothstep(.45,.9,sin(u*2.1+1.)*sin(vW.y*1.7+u));
      float sc=abs(cos(u*3.14159/.25)); float lv=1.16+.085*sc; vec3 nw=mix(vec3(.915,.520,.415),vec3(.965,.935,.875),smoothstep(lv-w*1.4,lv+w*1.4,h)); nw=mix(nw,vec3(.985,.80,.52),smoothstep(.012+w,.012-w,abs(h-lv-.030)));
      float d=uPaint.w-length(vW-uPaint.xyz)+.10*sin(u*11.+vW.y*3.)+.07*sin(u*23.-vW.y*7.)+.05*sin(vW.y*17.+u*5.)-.16*pow(fract(sin(floor(u*17.)*12.9)*43.7),3.)*step(.01,uPaint.w); float k=smoothstep(0.,.02+w,d)*step(.01,uPaint.w); a=s*2.*mix(ol,nw,k); float wetp=k*smoothstep(.55,.0,d); ro=mix(mix(.62,mix(.45,.9,step(lv,h)),k),.10,wetp); a*=1.+.10*wetp; } }
#elif defined(SHELL)&&defined(TET)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; bool hall=vW.z>uFlat.z; float w=fwidth(h)+.0012; float u=abs(N0.x)>.5?vW.z:vW.x; // pistachio, a lilac line, and above it jasmine, stencilled by hand, one row lower than the next
    float lv=hall?1.12:1.06; vec3 up=hall?vec3(.955,.905,.835):vec3(.965,.945,.885),lo=hall?vec3(.865,.66,.545):vec3(.655,.765,.60),ln=hall?vec3(.60,.34,.27):vec3(.545,.435,.715);
    vec3 c=mix(lo,up,smoothstep(lv-w,lv+w,h));
    if(!hall){ vec2 g=vec2(u/.26,(vW.y-1.06)/.24); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g),f=(fract(g)-.5)*vec2(.26,.24); float r1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5); float an=(r1-.5)*.7; f=mat2(cos(an),-sin(an),sin(an),cos(an))*f; float fw=max(fwidth(u),fwidth(vW.y)); float far=smoothstep(.02,.004,fw); float a5=atan(f.y,f.x),l=length(f); float pet=.024+.011*cos(a5*5.)-l; float st=step(vW.y,2.66)*step(1.16,vW.y); vec2 q=f-vec2(.030,-.030); float lf=.013-length(vec2(q.x+q.y,(q.x-q.y)*.42)); vec3 pc=mix(vec3(.80,.74,.88),vec3(.86,.80,.93),r1); c=mix(c,vec3(.70,.79,.64),smoothstep(0.,.002+fw,lf)*st*.8*far); c=mix(c,pc,smoothstep(0.,.002+fw,pet)*st*far*(.72+.28*r1)); c=mix(c,vec3(.93,.77,.42),smoothstep(.007+fw,.005,l)*st*far); }
    c=mix(c,ln,smoothstep(.011+w,.011-w,abs(h-lv-.005))); if(!hall) c=mix(c,ln,smoothstep(.004+w,.004-w,abs(h-lv-.034))*.8); float scuff=smoothstep(.55,.0,h)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.06*scuff; a=s*2.*c; ro=mix(.42,.9,step(lv,h)); }
#elif defined(SHELL)&&defined(ROOF)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; float w=fwidth(h)+.0012; float u=abs(N0.x)>.5?vW.z:vW.x; bool ext=(N0.z>.5&&vW.z>3.58)||(N0.x<-.5&&vW.x<-.07)||(N0.x>.5&&vW.x>3.57)||(N0.z<-.5&&vW.z<-.07);
    if(ext){ // limewash in the blue of old doors, worn back to what it was before: pink, then white
      float n1=sin(u*3.1+1.3)*sin(vW.y*2.7+u*1.9)+.6*sin(u*7.3-vW.y*5.1)+.35*sin(u*17.+vW.y*13.)+(s.r-.5)*2.2; vec3 c=mix(vec3(.45,.72,.76),vec3(.52,.78,.80),.5+.5*sin(vW.y*9.+u*2.)); float p1=smoothstep(1.05,1.18,n1-.35*smoothstep(.5,2.2,vW.y)+.9*smoothstep(.5,.05,vW.y)),p2=smoothstep(1.45,1.55,n1+.8*smoothstep(.4,.05,vW.y)); c=mix(c,vec3(.88,.66,.60),p1*.85); c=mix(c,vec3(.90,.86,.78),p2); float b=smoothstep(.34+w,.34-w,h); c=mix(c,vec3(.93,.90,.82),b*(1.-p1*.4)); c=mix(c,vec3(.18,.36,.52),smoothstep(.016+w,.016-w,abs(h-.355))*.9);
      vec2 dr=vec2(u-1.55,vW.y); if(N0.z>.5){ float a2=max(abs(dr.x)-.55,dr.y-2.10); c=mix(c,vec3(.95,.92,.85),smoothstep(.13+w,.13-w,a2)*step(.0,a2)); c=mix(c,vec3(.18,.36,.52),smoothstep(.012+w,.012-w,abs(a2-.135))); }
      a=s*2.*c; ro=.92; }
    else if(vW.x>2.56&&vW.z>2.16){ vec2 g=vec2(u,vW.y)/.12; vec2 id=floor(g),f=fract(g); float r1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),w2=max(fwidth(g.x),fwidth(g.y)); vec2 e=min(f,1.-f); float j=mix(.94,smoothstep(.022,.022+max(.03,w2),min(e.x,e.y)),smoothstep(.9,.25,w2)); vec3 tl=mix(vec3(.30,.60,.62),vec3(.38,.68,.69),r1); if(id.y==8.) tl=vec3(.95,.90,.78); a=mix(vec3(.72,.72,.66),tl,j); ro=.18+.1*r1; nt.xy=mix(vec2(.5),nt.xy,.15); }
    else { // butter below, a teal line, and a row of pigeons flying round the room
      float lv=.98; vec3 c=mix(vec3(.945,.800,.535),vec3(.965,.935,.865),smoothstep(lv-w,lv+w,h)); c=mix(c,vec3(.16,.43,.44),smoothstep(.012+w,.012-w,abs(h-lv-.006))); c=mix(c,vec3(.16,.43,.44),smoothstep(.004+w,.004-w,abs(h-lv-.036))*.8);
      vec2 g=vec2(u/.34,0.); float id=floor(g.x); float r1=fract(sin(id*91.7)*437.5); vec2 f=vec2((fract(g.x)-.5)*.34,vW.y-1.19-.035*sin(id*2.1)); if(mod(id,2.)<.5) f.x+=.01; float sg=1.; float fw=max(fwidth(u),fwidth(vW.y)); float far2=smoothstep(.02,.004,fw);
      float body=.016-length(vec2(f.x*.42,f.y+.25*f.x*f.x*8.)); float head=.013-length(f-vec2(.040,.008)); float wg=min(.016-abs(f.x+.010+.55*(f.y)),min(f.y+.004,.075-f.y))+.0; float wg2=min(.012-abs(f.x-.012+.9*(f.y)),min(f.y+.004,.055-f.y)); float tail=min(.011-abs(f.y+.002+.25*(f.x+.05)),min(-.02-f.x,f.x+.066)); float bd=max(max(body,head),max(max(wg,wg2),tail)); c=mix(c,mix(vec3(.88,.47,.37),vec3(.30,.58,.58),step(.5,r1)),smoothstep(-.001-fw*.6,.002+fw*.6,bd)*far2*.85);
      float scuff=smoothstep(.55,.0,h)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.06*scuff; a=s*2.*c; ro=mix(.42,.9,step(lv,h)); } }
#elif defined(SHELL)
  if(L==3){ float wob=(s.r-.5)*.10+.004*sin(vW.x*9.+vW.z*7.)+.003*sin(vW.x*23.-vW.z*17.); float h=vW.y+wob; bool hall=vW.z>uFlat.z;
    vec3 up=hall?vec3(.945,.895,.80):vec3(.95,.915,.83), lo=hall?vec3(.855,.655,.52):vec3(.60,.765,.665), ln=hall?vec3(.60,.33,.25):vec3(.25,.45,.38);
    float w=fwidth(h)+.0012; vec3 c=mix(lo,up,smoothstep(1.12-w,1.12+w,h)); c=mix(c,ln,smoothstep(.009+w,.009-w,abs(h-1.125)));
    float scuff=smoothstep(.55,.0,vW.y)*(.5+.5*sin(vW.x*5.3+vW.z*3.1)); c*=1.-.07*scuff; a=s*2.*c; ro=mix(.42,.9,step(1.12,h)); }
#endif
  bool clo=L==2||L==9||L==8; if(clo){ vec2 fd=texture(tN,vec3(uv*(L==2?.43:.9),15.)).xy-.5; nt.xy+=fd*(L==2?.36:.42); }
  if(L==15) nt.xy=vec2(.5);
  float bump=L==1?.75:L==2?.9:L==3?.9:L==7?.8:L==8?.8:L==9?.9:L==11?.55:L==4?1.:L==12?.6:.5;
  ro=clamp(ro+(nt.z-.5)*.5,L==1||L==2||L==9?.28:.07,1.);
#ifdef FACE
  vec4 fc=face(vO,a); a=fc.rgb; ro=mix(ro,.18,fc.a);
#endif
  a=lin(clamp(a,0.,1.));
  { float y=dot(a,vec3(.25,.65,.10)); float k=L==1?.76:L==2||L==9?.90:L==10||L==11?.97:L==0?.92:L==5||L==6||L==7||L==13?.86:.90; a=mix(vec3(y),a,k); if(L==1) a*=vec3(.97,.93,.90); a=a*.94/(1.+.10*y); }
  // bump from the picture, without stored tangents
  vec3 N=N0; { vec3 dp1=dFdx(vW),dp2=dFdy(vW); vec2 d1=dFdx(uv),d2=dFdy(uv); vec3 p2=cross(dp2,N0),p1=cross(N0,dp1); vec3 t=p2*d1.x+p1*d2.x,b=p2*d1.y+p1*d2.y; float m=max(dot(t,t),dot(b,b)); if(m>1e-12){float k=inversesqrt(m);vec2 x=(nt.xy*2.-1.)*bump;N=normalize(N0+t*k*x.x+b*k*x.y);} }
  vec3 V=normalize(cameraPosition-vW); float NV=clamp(dot(N,V),.02,1.);
  float dith=ign(gl_FragCoord.xy+noise*5.588); bool cloth=L==2||L==9||L==8||L==7,skin=L==10;
  vec3 F0=metal?a:vec3(.04); vec3 dif=metal?vec3(0.):a;
  vec3 R=reflect(-V,N); vec3 outc=vec3(0.);
#ifdef CITY
#ifdef NEAR
  dif=max(vec3(0.),mix(vec3(dot(dif,vec3(.3,.59,.11))),dif,1.06));
#else
  dif=max(vec3(0.),mix(vec3(dot(dif,vec3(.3,.59,.11))),dif,1.32))*vec3(1.03,1.,.97);
#endif
  { float nl=max(0.,dot(N,sunDir));
#ifdef NEAR
    if(sunDir.y>.01&&vW.y>-.8){ float so=1.; for(int i=0;i<4;i++){ vec3 bl=uOb[i*2],bh=uOb[i*2+1];
      vec3 p0=vW+N0*.02, c=(bl+bh)*.5,h=(bh-bl)*.5; vec3 iv=1./sunDir; vec3 t0=(c-h*sign(sunDir)-p0)*iv,t1=(c+h*sign(sunDir)-p0)*iv; float tn=max(max(t0.x,t0.y),t0.z),tf=min(min(t1.x,t1.y),t1.z); float sf=.04+.03*max(tn,0.); so*=1.-smoothstep(-.0,sf*1.6,tf-max(tn,.01)); } nl*=so; }
#endif
    float up=N.y*.5+.5; vec3 e=sunCol*nl*clouds(vW)*cityK*1.15+mix(outGnd,outSky,up)*mix(.55,1.,ao)*.9; outc=dif*e;
    if(L==15&&litWin>0.){float l=nt.z; float id=fract(sin(dot(floor(vU*4.)+floor(vO.xz*.11),vec2(12.99,78.2)))*437.5); outc+=vec3(1.,.62,.26)*smoothstep(.3,.9,l)*step(id,litWin*.62)*1.5*litWin;}
    if(wet>.001){ float gz=pow(1.-NV,4.); vec3 sk=mix(haze,zen,clamp(R.y,0.,1.)*.7); outc=mix(outc*mix(1.,.72,wet*smoothstep(.3,.9,N0.y)),sk,wet*smoothstep(.55,.95,N0.y)*(1.-ro)*(.18+.62*gz)); }
#ifdef RIVER
    { float fl2=smoothstep(140.,25.,length(vW-cameraPosition)); vec2 q=vW.xz; vec2 g=vec2(0.); float am=.055,fq=.42; vec2 dr=vec2(.92,.39); for(int i=0;i<6;i++){ float ph=dot(q,dr)*fq+time*(.55+.33*float(i))*1.1; g+=dr*cos(ph+1.3*sin(ph*.37+float(i)))*am; dr=mat2(.58,-.81,.81,.58)*dr; fq*=1.72; am*=.82; if(i>3) am*=fl2; }
      vec3 n2=normalize(vec3(-g.x,1.,-g.y)); vec3 R2=reflect(-V,n2); R2.y=abs(R2.y); float fr=.03+.97*pow(1.-clamp(dot(n2,V),0.,1.),4.); vec3 sk=mix(haze,zen,smoothstep(.0,.75,R2.y)); vec3 deep=mix(vec3(.020,.060,.066),vec3(.07,.15,.145),.5)*(outSky*1.5+outGnd); outc=mix(deep,sk,clamp(fr*1.5+.16,0.,1.));
      vec3 sd=normalize(vec3(sunDir.x,max(sunDir.y,.05),sunDir.z)); float sp=pow(max(0.,dot(R2,sd)),260.); outc+=sunCol*sp*1.5*step(.004,sunCol.r); vec3 md=normalize(vec3(-.22,.34,-1.)); outc+=vec3(.55,.62,.78)*pow(max(0.,dot(R2,md)),420.)*3.*litWin;
      // lamps of the far bank, pulled long over the water
      if(litWin>0.){ float c1=floor(vW.x/2.6),h1=fract(sin(c1*91.7)*437.5),x1=fract(vW.x/2.6+g.x*.55)-.5; float reach=mix(9.,30.,h1); float fall=exp(-max(0.,vW.z+66.)/reach); outc+=mix(vec3(1.,.66,.30),vec3(1.,.86,.62),h1)*smoothstep(.16,.0,abs(x1))*fall*step(.35,h1)*litWin*1.0*(.6+.8*smoothstep(-.04,.06,g.y)); } }
#endif
    float d=length(vW-cameraPosition); float f=1.-exp(-max(0.,d-20.)*.0042-max(0.,-vW.y-5.)*.015); vec3 hz=haze; outc=mix(outc,hz,clamp(f,0.,1.)); }
#ifdef GIZA
    outc=haze*mix(vec3(.66,.60,.72),vec3(.82,.74,.76),max(0.,dot(N,normalize(vec3(-.8,.3,.5)))));
#endif
#else
  bool outside=vW.z<-.145||vW.x>uFlat.x+.139||vW.x<-.139||vW.z>uFlat.y+.139||vW.y<-.003||(vW.x>uNot.x&&vW.z<uNot.y);
  // the sun
  float wrap=cloth?.18:skin?.28:0.; float nl=clamp((dot(cloth?normalize(N+N0):N,sunDir)+wrap)/(1.+wrap),0.,1.); float sh=1.;
  if(dot(N0,sunDir)>-wrap) sh=sunShadow(vW,N0,dith); else sh=0.;
  if(vW.y>=uCut-.002) sh=0.;
  if(sh>.001&&!metal){ sh*=clouds(vW); if(!outside) sh*=leaves(vW); }
  vec3 H=normalize(V+sunDir); float NH=max(0.,dot(N,H)),VH=max(0.,dot(V,H)); float al=ro*ro,a2=al*al; float D=a2/(3.14159*pow(NH*NH*(a2-1.)+1.,2.)); vec3 F=F0+(1.-F0)*pow(1.-VH,5.); float vis=.25/mix(1.,NV*max(nl,.02)*4.,1.-al*.5);
  outc+=sunCol*sh*(dif*nl*.3183*3.14159+min(D*vis,9.)*F*nl);
  if(skin){ float t2=clamp(dot(N,sunDir)*.5+.5,0.,1.); outc+=sunCol*sh*dif*vec3(.34,.07,.02)*smoothstep(.30,.55,t2)*(1.-smoothstep(.55,.85,t2)); }
  if(L==11){ vec3 tg=normalize(vec3(.0,1.,.0)-N*N.y+vec3(1e-4)); tg=normalize(tg+N*(s.r-.5)*.5); vec3 hs=normalize(V+sunDir),h2=normalize(V+normalize(vec3(.15,.9,-.5))); float a1=sqrt(max(0.,1.-pow(dot(tg,hs),2.))),b1=sqrt(max(0.,1.-pow(dot(tg,h2),2.))); outc+=sunCol*sh*pow(a1,70.)*.20*vec3(1.,.82,.66)*max(0.,dot(N0,sunDir)+.3)+skyCol*pow(b1,60.)*.022*vec3(1.,.86,.76)*ao; }
#if defined(SKIN)||defined(ROBOT)
  { float rm=pow(1.-NV,2.6)*(.30+.70*clamp(N.y*.6+.5,0.,1.)); outc+=(skyCol*.17+sunCol*.055+vec3(.05,.035,.02))*rm*mix(a,vec3(1.),L==11?.06:.45)*mix(.4,1.,ao); }
#endif
  if(outside){ float up=N.y*.5+.5; outc+=dif*mix(outGnd,outSky,up)*ao; if(cloth||skin) outc+=a*mix(outGnd,outSky,up)*ao*pow(1.-NV,3.)*.35; if(metal) outc+=F0*mix(outGnd,outSky,clamp(R.y*.6+.5,0.,1.))*ao*1.15;
#ifndef CITY
    if(roofL>.001){ outc+=dif*vec3(1.25,.80,.42)*roofL*.10; for(int i=0;i<6;i++){ vec3 l=vec3(i<3?.9:i==5?5.4:3.4+.0*float(i),2.05,i%3==0?4.5:i%3==1?5.8:6.9); if(i==4) l.x=4.6; vec3 q=l-vW; float d2=dot(q,q); vec3 ld=q*inversesqrt(d2); outc+=(dif+(metal?F0*.35:vec3(0.)))*vec3(1.25,.80,.42)*roofL*max(0.,dot(N,ld)*.75+.25)/(d2+.9)*mix(.5,1.,ao); } }
#endif
  }
  else {
    bool hall=vW.z>uFlat.z||vW.x>uFlat.w; float side=max(smoothstep(uFlat.z-.16,uFlat.z+.24,vW.z),smoothstep(uFlat.w-.05,uFlat.w+.05,vW.x));
    // the open window as a big soft light
    float wi=poly(vW,N); float ws=(wi>.0004&&winMix>.01)?mix(1.,winShadow(vW,N0,dith,1.),winMix):1.; if(vW.y>=uCut-.002) ws=.0;
#ifdef SHELL
    if(vW.z<.06) ws=1.;
#endif
    outc+=dif*skyCol*wi*ws*mix(.75,1.,ao);
    // its reflection in paint and polished tiles
    if(R.z<-.02&&vW.z>0.){ float t=-vW.z/R.z; vec2 h=vW.xy+R.xy*t; float bl=.02+ro*ro*t*1.1; vec2 b=smoothstep(uWin.xz-bl,uWin.xz+bl,h)*smoothstep(uWin.yw+bl,uWin.yw-bl,h); float en=1./(1.+bl*bl*3.2); vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-NV,5.); outc+=skyCol*.62*b.x*b.y*en*Fe*mix(ws,1.,.15); }
    // light that has bounced around the room
    float up=N.y*.5+.5; vec3 amb=mix(ambDn,ambUp,up); amb=mix(amb,hallAmb*mix(.72,1.08,up),side); float ao2=ao*ao*.35+ao*.65; vec3 spc=amb*(metal?1.4:.5)*(1.-ro*.6);
    if(giOn>.5){ float gg=mix(giG.x,giG.y,side); vec3 gb=bounced(vW+N0*.13,N)*gg; amb=amb*.28+gb*.80; vec3 rb=bounced(vW+R*.35,R)*gg; vec4 k0=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a4=min(k0.x*k0.x,exp2(-9.28*NV))*k0.x+k0.y; vec2 ab=vec2(-1.04,1.04)*a4+k0.zw; spc=rb*ab.x+rb*ab.y/max(F0,vec3(.04)); }
    outc+=dif*amb*ao2; outc+=F0*spc*ao2;
    if(cloth||skin) outc+=a*amb*ao2*pow(1.-NV,3.)*(skin?.5:.7);
    // the small lamp, and the hall bulb in the evening
    if(lampCol.r>.001){ vec3 l=lampPos-vW; float d2=dot(l,l); vec3 ld=l*inversesqrt(d2); float nl2=clamp((dot(N,ld)+.15)/1.15,0.,1.); float up2=mix(.55,1.,smoothstep(.15,.75,abs(ld.y))); float at=1./(d2+lampR); at*=1.-smoothstep(3.,5.5,sqrt(d2)); float s2=lampSh>.01?mix(1.,winShadow(vW,N0,dith,.35),lampSh):1.; if(hall) s2*=mix(.25,lampHall,lampSh); outc+=dif*lampCol*nl2*at*up2*s2; }
    if(bulbCol.r>.001&&side>0.){ vec3 l=bulbPos-vW; float d2=dot(l,l); vec3 ld=l*inversesqrt(d2); outc+=dif*bulbCol*max(0.,dot(N,ld)*.8+.2)/(d2*.35+.6)*side*mix(.6,1.,ao); }
    // little bulbs on a string, as one soft line
    if(strCol.r>.001&&!hall){ vec3 ab=strB-strA; float q=clamp(dot(vW-strA,ab)/dot(ab,ab),0.,1.); vec3 l=strA+ab*q-vW; float d2=dot(l,l); vec3 ld=l*inversesqrt(d2+1e-5); outc+=dif*strCol*max(0.,dot(N,ld)*.75+.25)/(d2+.10)*(1.-smoothstep(1.1,2.3,sqrt(d2)))*mix(.5,1.,ao); }
    if(vW.y>=uCut-.002) outc+=dif*(ambUp*.9+outSky*.28);
  }
#endif
  if(emit){ float g2=glow*uGlow.x+uGlow.y; outc=mix(outc,vC.rgb*vC.rgb*vec3(1.,.80,.50)*3.2,g2)+a*g2*.5; }
#ifdef FACE
  outc+=faceGlow(vO);
#endif
  outc=mix(outc,vec3(.9,.12,.06)*(.25+dot(outc,vec3(.5))),uWarn);
#ifndef CITY
  if(mood.z>.001){ float rr=length(vW.xz-mood.xy),wv=exp(-pow((rr-(1.-mood.z)*4.2)*3.2,2.))*mood.z; outc+=(a*.9+.05)*vec3(1.5,.95,.34)*wv*.75; }
#endif
outc*=1.+uHi;
#ifdef FADE
  float al1=uFade>.999?1.:uFade+(ign(gl_FragCoord.xy)-.5)*.25; if(al1<.02) discard; gl_FragColor=vec4(outc,al1); return;
#endif
  gl_FragColor=vec4(outc,1.);
}`;
const DFRAG='precision highp float; void main(){gl_FragColor=vec4(1.);}';
let faceCode='vec4 face(vec3 p,vec3 c){return vec4(c,0.);} vec3 faceGlow(vec3 p){return vec3(0.);}';
export function setFaceCode(c){faceCode=c}

export const quality={sun:phone?1536:2048,win:phone?512:768,sunTaps:phone?7:12,w0:phone?5:8,w1:phone?7:12,msaa:4,ao:true,gi:q.get('gi')!=='0',giMs:phone?1.2:1.5,rays:phone?8:18,scale:1,half:2,lod:phone?1:0};
const defs=()=>({SUNTAPS:quality.sunTaps,WTAP0:quality.w0,WTAP1:quality.w1});
const shared={};
export function material(opt={}){ // opt: lo,sz,defines,tint,face uniforms
  const u={...G,uLo:{value:opt.lo},uSz:{value:opt.sz},uTint:{value:opt.tint||new V3(1,1,1)},uCut:{value:99},uRoll:{value:1},uSway:{value:0},uFade:{value:1},uWarn:{value:0},uHi:{value:0},uGlow:{value:new V2(1,0)},...(opt.uniforms||{})};
  const d={...defs(),...(opt.defines||{})};
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG.replace('#include <faceCode>',faceCode),defines:d,side:opt.side??T.FrontSide,alphaToCoverage:d.FADE!==undefined});
  const dm=new T.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:DFRAG,defines:{...d,DEPTH:1},side:T.DoubleSide,colorWrite:false});
  return {m,dm,u};
}

// ---- model files
const packs=[];export const lod=i=>{quality.lod=i;for(const g of packs)g.setDrawRange(...g.L[i])};
export async function loadPack(url,onBytes){
  const r=await fetch(url); let buf;
  if(r.body&&onBytes){const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onBytes(value.length)}const u=new Uint8Array(n);let o=0;for(const c of ch){u.set(c,o);o+=c.length}buf=u.buffer}
  else buf=await r.arrayBuffer();
  const sig=new Uint8Array(buf,0,2);if(sig[0]===31&&sig[1]===139)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),B=4+n,out={};
  for(const k in h.m){const a=h.m[k],g=new T.BufferGeometry();
    g.setAttribute('aP',new T.BufferAttribute(new Uint16Array(buf,B+a.p,a.n*4),4)); g.setAttribute('aN',new T.BufferAttribute(new Int8Array(buf,B+a.q,a.n*4),4));
    g.setAttribute('aU',new T.BufferAttribute(new Float32Array(buf,B+a.u,a.n*2),2)); g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(buf,B+a.c,a.n*4),4,true));
    if(a.ji!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,B+a.ji,a.n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,B+a.jw,a.n*4),4,true))}
    g.setIndex(new T.BufferAttribute(a.b?new Uint32Array(buf,B+a.x,a.i):new Uint16Array(buf,B+a.x,a.i),1));
    const lo=new V3(...a.lo),sz=new V3(...a.sz),c=sz.clone().multiplyScalar(.5).add(lo); g.boundingSphere=new T.Sphere(c,sz.length()/2+.01);
    g.L=a.L;g.setDrawRange(...a.L[quality.lod]);packs.push(g);out[k]={g,lo,sz,name:k,tris:a.L[0][1]/3}}
  out._=h; return out;
}
export function freePack(p){for(const k in p){const g=p[k]?.g;if(!g)continue;const i=packs.indexOf(g);if(i>=0)packs.splice(i,1);g.dispose()}}
export const solids=[]; // everything drawn with the world shader
export const PLANTS={plant:.13,plant2:.13,basil:.13,jasm:.1};
export function make(part,opt={}){
  if(PLANTS[part.name]!==undefined&&!opt.defines?.WIND)opt={...opt,defines:{...(opt.defines||{}),WIND:PLANTS[part.name].toFixed(3)}};
  const M=material({lo:part.lo,sz:part.sz,...opt}); const o=opt.count?new T.InstancedMesh(part.g,M.m,opt.count):new T.Mesh(part.g,M.m);
  o.M=M; o.u=M.u; o.cast=opt.cast??3; // 1 sun, 2 window map
  if(opt.skeleton||opt.noCull||opt.count) o.frustumCulled=false;
  o.matrixAutoUpdate=opt.auto??true; solids.push(o); return o;
}
export function drop(o){const i=solids.indexOf(o);if(i>=0)solids.splice(i,1);o.removeFromParent();o.M.m.dispose();o.M.dm.dispose();if(o.isInstancedMesh)o.dispose()}

function gobo(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,S,S);x.fillStyle='#000';let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let b=0;b<17;b++){let px=R()*S,py=R()*S,a=R()*6.28;const n=9+R()*7|0;for(let i=0;i<n;i++){px+=Math.cos(a)*17;py+=Math.sin(a)*17;a+=(R()-.5)*.5;for(const s of[-1,1]){const l=19+R()*15,q=a+s*(.7+R()*.5),cx=px+Math.cos(q)*l*.62,cy=py+Math.sin(q)*l*.62;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(cx+ox<-40||cx+ox>S+40||cy+oy<-40||cy+oy>S+40)continue;x.beginPath();x.ellipse(cx+ox,cy+oy,l*.62,l*.25,q,0,7);x.fill()}}}}
  const lf=x.getImageData(0,0,S,S).data,d=new Uint8Array(S*S*4),N=[];for(let o=0;o<4;o++){const n=8<<o,a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=R();N.push([n,a])}
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){let v=0,w=.5;for(const[n,a]of N){const u=i/S*n,t=j/S*n,i0=u|0,j0=t|0;let f=u-i0,g=t-j0;f=f*f*(3-2*f);g=g*g*(3-2*g);const i1=(i0+1)%n,j1=(j0+1)%n;v+=w*((a[j0*n+i0]*(1-f)+a[j0*n+i1]*f)*(1-g)+(a[j1*n+i0]*(1-f)+a[j1*n+i1]*f)*g);w*=.55}const k=(j*S+i)*4;d[k]=lf[k];d[k+1]=Math.min(255,v/1.01*255);d[k+3]=255}
  const t=new T.DataTexture(d,S,S,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;G.tGob.value=t}
// ---- pictures of the surfaces
export async function loadTextures(base,onBytes){
  gobo();
  const n=16,S=512,get=async k=>{const r=await fetch(base+k+'.webp');const b=await r.blob();onBytes?.(b.size);
    try{return await createImageBitmap(b)}catch{return await new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(b)})}};
  for(const[p,key]of[['a','tA'],['n','tN']]){
    const im=await Promise.all([...Array(n).keys()].map(i=>get(p+i))); const d=new Uint8Array(n*S*S*4),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});
    im.forEach((m,i)=>{x.setTransform(1,0,0,-1,0,S);x.drawImage(m,0,0,S,S);d.set(x.getImageData(0,0,S,S).data,i*S*S*4)});
    const t=new T.DataArrayTexture(d,S,S,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=phone?4:8;t.needsUpdate=true;G[key].value=t;
  }
}

// ---- the day. t: 0 afternoon .. 1 the sun is gone .. 2 deep night
export const DAY=[ // t, elevation, azimuth, sun, window sky, ambient up, ambient down, hall, out sky, out ground, haze, zenith
 [0,  47,-9, [4.9,4.05,2.95],[3.1,3.5,3.9],[0.710,0.653,0.546],[0.483,0.401,0.291],[0.611,0.529,0.418],[.62,.74,.88],[.40,.35,.29],[.80,.84,.80],[.38,.58,.76]],
 [.35,33,-12,[5.0,3.75,2.35],[3.0,3.15,3.2],[0.710,0.619,0.490],[0.497,0.388,0.260],[0.585,0.485,0.360],[.62,.68,.76],[.42,.34,.26],[.94,.84,.68],[.42,.58,.72]],
 [.65,19,-16,[5.4,3.15,1.35],[3.0,2.45,1.95],[0.682,0.524,0.360],[0.511,0.340,0.192],[0.559,0.416,0.273],[.60,.55,.55],[.44,.30,.20],[1.0,.72,.44],[.44,.50,.62]],
 [.88,8, -19,[4.6,1.75,.55],[2.6,1.5,1.05],[0.554,0.354,0.267],[0.412,0.224,0.143],[0.429,0.284,0.209],[.50,.38,.42],[.38,.21,.16],[.98,.48,.28],[.36,.34,.52]],
 [1,  1.5,-20,[1.4,.38,.14],[1.5,.95,1.05],[.26,.195,.225],[.17,.115,.125],[.24,.17,.165],[.30,.27,.40],[.20,.14,.17],[.62,.36,.38],[.22,.24,.46]],
 [1.35,-4,-20,[0,0,0],[.52,.60,1.05],[.105,.105,.175],[.065,.060,.10],[.11,.095,.13],[.10,.13,.27],[.06,.06,.12],[.15,.17,.34],[.06,.09,.24]],
 [2,  -9,-20,[0,0,0],[.50,.68,1.30],[.084,.094,.172],[.050,.053,.100],[.055,.055,.095],[.055,.08,.19],[.03,.036,.08],[.075,.10,.225],[.03,.05,.15]]];
// richer than the eye would see it: the sun is a little more golden, the shade a little bluer and darker
export const GRADE={sunCol:[1.30,1.20,1.02],skyCol:[.94,1.0,1.10],ambUp:[.66,.70,.80],ambDn:[.66,.64,.66],hallAmb:[.72,.72,.78],outSky:[.74,.84,1.02],outGnd:[.80,.74,.70],haze:[.92,.94,1.02],zen:[.72,.90,1.16]};
const mix3=(a,b,k,v)=>v.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
export const sky={elev:45,t:0};
// what the light has to know about a flat: its window, its size, its bulb, the shape of its day
const OB=[[-.14,-.3,-.14],[3.14,2.72,5.86],[4.55,1.2,1.95],[6.55,2.7,3.9],[-3.36,.15,-2.35],[-2.44,1.3,-1.43],[-2.2,.1,-2.9],[-1.3,1.25,-2.0]];
export const SITE={win:[.85,2.15,.95,2.15],flat:[3,5.72,3.06,99],bulb:[1.5,2.35,4.5],lampHall:.25,ob:OB,keys:DAY,lit:t=>T.MathUtils.smoothstep(t,.86,1.5)};
let site=SITE;
export function setSite(s={}){site={...SITE,...s};G.uWin.value.set(...site.win);G.uFlat.value.set(...site.flat);G.room.value.set(...(site.room||site.flat));G.bulbPos.value.set(...site.bulb);site.ob.forEach((v,i)=>G.uOb.value[i].set(...v));G.uNot.value.set(...(site.not||[99,-99]));G.wet.value=0;G.lampR.value=.05;G.strCol.value.set(0,0,0);G.winMix.value=1;G.lampSh.value=0;G.lampHall.value=site.lampHall;G.roofL.value=0;G.sunSoft.value=site.soft??1;G.cityK.value=site.city??.36}
export const sunBox=()=>site.sun;
setSite();
export function day(t){
  const KEYS=site.keys;let i=0;while(i<KEYS.length-2&&t>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1];let k=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));const e=(a[1]+(b[1]-a[1])*k)*Math.PI/180,z=(a[2]+(b[2]-a[2])*k)*Math.PI/180;
  G.sunDir.value.set(Math.sin(z)*Math.cos(e),Math.sin(e),-Math.cos(z)*Math.cos(e)).normalize(); sky.elev=e; sky.t=t;
  ['sunCol','skyCol','ambUp','ambDn','hallAmb','outSky','outGnd','haze','zen'].forEach((n,j)=>mix3(a[3+j],b[3+j],k,G[n].value));
  G.litWin.value=site.lit(t);
  const g=site.grade||GRADE,m=(n,v)=>{const o=G[n].value;o.x*=v[0];o.y*=v[1];o.z*=v[2]};for(const k in g)m(k,g[k]);
}

// ---- drawing
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
class Pass{constructor(f,u,d){this.m=new T.ShaderMaterial({uniforms:u,vertexShader:QV,fragmentShader:'precision highp float;varying vec2 v;'+f,defines:d||{},depthTest:false,depthWrite:false});const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));this.q=new T.Mesh(g,this.m);this.q.frustumCulled=false;this.s=new T.Scene;this.s.add(this.q);this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);this.u=u}
  draw(r,t){r.setRenderTarget(t);r.render(this.s,this.c)}}

export class View{
  constructor(canvas){
    const r=this.r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false});
    r.autoClear=true;r.setClearColor(0,1);r.info.autoReset=false; this.scene=new T.Scene;this.scene.matrixWorldAutoUpdate=true; this.cam=new T.PerspectiveCamera(27,1,1,260); this.focus=11;
    this.fx={exposure:1.0,focus:{value:11},flash:{value:0},fade:{value:0},warm:{value:0},shake:0,vig:{value:1},desat:{value:0},stage:{value:1}};
    const dt=(n,cmp)=>{const t=new T.DepthTexture(n,n,T.UnsignedIntType);if(cmp){t.compareFunction=T.LessEqualCompare;t.minFilter=t.magFilter=T.LinearFilter}else t.minFilter=t.magFilter=T.NearestFilter;return t};
    const sh=(n,cmp)=>new T.WebGLRenderTarget(n,n,{depthTexture:dt(n,cmp),depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    this.sunT=sh(quality.sun,true);this.winT=sh(quality.win,false);G.sunMap.value=this.sunT.depthTexture;G.winMap.value=this.winT.depthTexture;
    this.sunC=new T.OrthographicCamera(-4,4,4,-4,.1,24);this.winC=new T.PerspectiveCamera(128,1.15,.12,9);
    const S=this.S={tC:{value:null},tD:{value:null},tH:{value:null},tB0:{value:null},tB1:{value:null},tB2:{value:null},px:{value:new V2},inv:{value:new T.Matrix4},vp:{value:new T.Matrix4},eye:{value:new V3},nf:{value:new V2},exp:{value:1},asp:{value:1}};
    const DEP='uniform sampler2D tD;uniform mat4 inv;uniform vec2 nf;vec3 wp(vec2 u){float z=texture2D(tD,u).r;vec4 p=inv*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}';
    const LU={...G};
    // half size: r = corner shade, g = sun in the dust
    this.pH=new Pass(DEP+'uniform float time;'+LIGHT+`uniform mat4 vp;uniform vec3 eye;uniform vec2 px,uNot;uniform vec4 uFlat;
      void main(){ vec2 v0=(floor(v/px)+.5)*px; vec3 p=wp(v0); float d=bay(gl_FragCoord.xy); float ao=1.;
      #ifdef AO
        vec3 dx=wp(v0+vec2(px.x,0.))-p,dx2=p-wp(v0-vec2(px.x,0.)),dy=wp(v0+vec2(0.,px.y))-p,dy2=p-wp(v0-vec2(0.,px.y)); dx=dot(dx,dx)<dot(dx2,dx2)?dx:dx2; dy=dot(dy,dy)<dot(dy2,dy2)?dy:dy2; vec3 n=normalize(cross(dx,dy)); float D=length(p-eye); float R=.34; vec2 rs=R/D*vec2(px.x/px.y,1.)*1.9; float o=0.;
        for(int i=0;i<9;i++){float q=(float(i)+.5)/9.;float t=d*6.283+float(i)*2.39996;vec3 s=wp(v0+vec2(cos(t),sin(t))*q*rs)-p;float l=length(s);o+=max(0.,dot(s/max(l,1e-4),n)-.12)*(1.-smoothstep(R*.5,R*1.3,l));} ao=clamp(1.-o/9.*2.75,0.,1.); ao=mix(ao,1.,smoothstep(16.,24.,D));
      #endif
        vec3 dir=p-eye; float far=length(dir); dir/=far; // only inside the flat
        vec3 lo=(vec3(-.05,0.,-.05)-eye)/dir,hi=(vec3(uFlat.x+.05,2.7,uFlat.y+.08)-eye)/dir; vec3 mn=min(lo,hi),mx=max(lo,hi); float a=max(max(mn.x,mn.y),max(mn.z,0.)),b=min(min(mx.x,mx.y),min(mx.z,far)); float g=0.;
        if(b>a){ float st=(b-a)/float(RAYS); for(int i=0;i<RAYS;i++){ vec3 w=eye+dir*(a+(float(i)+d)*st); vec4 s=sunM*vec4(w,1.); vec3 c=s.xyz*.5+.5; g+=texture(sunMap,vec3(c.xy,c.z-.001))*leaves(w)*exp(-w.z*.22)*(w.x>uNot.x&&w.z<uNot.y?0.:1.); } g*=st; }
        // what the polished floor shows: walk along the mirrored view until something stands in the way
        vec2 hit=vec2(-1.); 
      #ifdef AO
        if(abs(p.y)<.0045&&p.x>0.&&p.z>0.&&p.x<uFlat.x&&p.z<uFlat.y+.06&&!(p.x>uNot.x&&p.z<uNot.y)){ vec3 rd=vec3(dir.x,-dir.y,dir.z); float t=.03+.05*d,st=.055; for(int i=0;i<14;i++){ vec3 q=p+rd*t; vec4 c4=vp*vec4(q,1.); vec2 u=c4.xy/c4.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; vec3 w=wp(u); float dz=length(q-eye)-length(w-eye); if(dz>0.){ if(dz<st*1.6+.04&&w.y>.006){ float lo1=t-st,hi1=t; for(int k=0;k<4;k++){ float m=(lo1+hi1)*.5; q=p+rd*m; c4=vp*vec4(q,1.); u=c4.xy/c4.w*.5+.5; if(length(q-eye)>length(wp(u)-eye)) hi1=m; else lo1=m; } hit=u; } break; } t+=st; st*=1.24; } }
      #endif
        gl_FragColor=vec4(ao,g,hit); }`.replace('precision highp sampler2DShadow;',''),{...LU,tD:S.tD,inv:S.inv,nf:S.nf,eye:S.eye,px:S.px,vp:S.vp},{...defs(),RAYS:quality.rays,...(quality.ao?{AO:1}:{})});
    this.pB=new Pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?2.:1.)*(y==0?2.:1.);vec3 s=min(texture2D(t,v+vec2(x,y)*px*1.15).rgb,vec3(24.));c+=s*k;w+=k;}c/=w;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*mix(1.,smoothstep(th,th*3.,l),step(.001,th)),1.);}',{t:{value:null},px:{value:new V2},th:{value:0}});
    this.pU=new Pass('uniform sampler2D t,t2;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,v+vec2(x,y)*px).rgb*k;w+=k;}gl_FragColor=vec4(texture2D(t2,v).rgb+c/w*.85,1.);}',{t:{value:null},t2:{value:null},px:{value:new V2}});
    this.pF=new Pass(DEP+`uniform sampler2D tC,tH,tB0,tB1,tB2;uniform vec3 eye,sunCol,haze;uniform vec2 room;uniform vec2 px,hpx;uniform float stage;uniform float focus,exp1,flash,fade,asp,time,vig,desat;
      vec3 tone(vec3 x){ x*=exp1*1.10*vec3(.975,1.,1.045); float l=dot(x,vec3(.25,.65,.10)); x=mix(vec3(l),x,1.06); vec3 a=x*(x*2.51+.03),b=x*(x*2.43+.59)+.14; x=clamp(a/b,0.,1.); l=dot(x,vec3(.25,.65,.10)); return max(mix(vec3(l),x,1.20),0.); }
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){ vec3 c=texture2D(tC,v).rgb; { vec3 n=max(max(texture2D(tC,v+vec2(px.x,0.)).rgb,texture2D(tC,v-vec2(px.x,0.)).rgb),max(texture2D(tC,v+vec2(0.,px.y)).rgb,texture2D(tC,v-vec2(0.,px.y)).rgb)); c=min(c,n*1.1+.04); } // a lone bright pixel is a mistake, not a star
        vec3 p=wp(v); float D=length(p-eye);
        vec2 m=vec2(0.); float w=0.; for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.)*hpx;vec3 s=texture2D(tH,(floor(v/hpx)+.0)*hpx+o).rgb;m+=s.rg;w+=1.;} m/=w;
        float ao=m.x; c*=mix(vec3(ao*ao*.6+ao*.4),vec3(1.),vec3(.16,.09,.07));
        vec4 h0=texture2D(tH,(floor(v/hpx)+.5)*hpx); if(h0.b>=0.&&abs(p.y)<.0045){ vec3 vd=normalize(eye-p); float fr=.05+.95*pow(1.-clamp(vd.y,0.,1.),5.); vec2 ed=smoothstep(vec2(0.),vec2(.06),min(h0.ba,1.-h0.ba)); vec3 rc=mix(min(texture2D(tC,h0.ba).rgb,vec3(6.)),texture2D(tB1,h0.ba).rgb,.55); c+=(rc-c*.35)*fr*1.5*ed.x*ed.y; }
        c+=sunCol*m.y*.0330*vec3(1.,.90,.74);
        float coc=smoothstep(5.,40.,D-focus)*.8+smoothstep(2.2,5.,focus-D)*.9; vec2 e=(v-.5); coc=clamp(max(coc,smoothstep(.34,.56,abs(e.y))*.35),0.,1.);
        vec3 b1=texture2D(tB1,v).rgb; { vec2 q=max(vec2(0.)-p.xz,p.xz-room); float o=stage*smoothstep(.25,2.6,max(q.x,q.y)); c*=mix(vec3(1.),vec3(.60,.64,.76),o); coc=max(coc,o*.50); } c=mix(c,b1,coc*.92);
        c+=texture2D(tB0,v).rgb*.050;
        vec3 o=tone(c); o=mix(o,o*o*(3.-2.*o),.30); // gentle contrast
        float l=dot(o,vec3(.3,.59,.11)); o=max(vec3(0.),mix(vec3(l),o,(1.-desat)*1.12)); o+=vec3(.000,.002,.012)*(1.-l)*(1.-l); o*=mix(vec3(.985,.995,1.04),vec3(1.025,1.,.95),l);
        e.x*=mix(1.,asp,.35); o*=mix(1.,1.-smoothstep(.30,.95,length(e))*.42,vig); o=mix(o,vec3(1.,.97,.90),flash); o*=1.-fade;
        o=pow(max(o,0.),vec3(1./2.2)); o+=(h(v*917.+fract(time)*7.)-.5)*.018; gl_FragColor=vec4(o,1.); }`,
      {...S,room:G.room,stage:this.fx.stage,sunCol:G.sunCol,haze:G.haze,time:G.time,focus:this.fx.focus,exp1:S.exp,flash:this.fx.flash,fade:this.fx.fade,vig:this.fx.vig,desat:this.fx.desat,hpx:{value:new V2}});
    this.bgU={time:G.time,tGob:G.tGob,zen:G.zen,haze:G.haze,inv:S.inv,eye:S.eye,sunDir:G.sunDir,sunCol:G.sunCol};
    this.bg=new T.Mesh(this.pF.q.geometry,new T.ShaderMaterial({uniforms:this.bgU,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`precision highp float;varying vec2 v;uniform mat4 inv;uniform vec3 eye,zen,haze,sunDir,sunCol;uniform float time;uniform sampler2D tGob;void main(){vec4 a=inv*vec4(v*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-eye);float h=d.y;vec3 c=mix(haze,zen,smoothstep(-.02,.42,h));float s=max(0.,dot(d,sunDir));c+=sunCol*(pow(s,8.)*.035+pow(s,60.)*.07+pow(s,900.)*1.2)*smoothstep(-.04,.02,h);if(h>.01){vec2 u=d.xz/(h+.16)*.16;float k=textureLod(tGob,u+vec2(time*.0016,0.),0.).g*.65+textureLod(tGob,u*2.7+vec2(time*.0031,.3),0.).g*.35;float m=smoothstep(.50,.72,k)*smoothstep(.01,.16,h);vec3 cl=mix(haze*1.05+sunCol*.05,vec3(dot(haze,vec3(.33)))*1.25+sunCol*.10,.5);c=mix(c,cl,m*.75);}gl_FragColor=vec4(c,1.);}`,depthWrite:false,depthFunc:515}));this.bg.frustumCulled=false;this.bg.renderOrder=99;this.scene.add(this.bg);
    this.size();
  }
  size(w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,phone?2:1.75)){
    const s=quality.scale*dpr,W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s));if(this.W===W&&this.H===H&&this.w===w)return;this.W=W;this.H=H;this.w=w;this.h=h;this.r.setPixelRatio(1);this.r.setSize(W,H,false);
    for(const t of[this.main,this.half,...(this.down||[]),...(this.up||[])])t?.dispose();
    const D=new T.DepthTexture(W,H,T.UnsignedIntType);D.minFilter=D.magFilter=T.NearestFilter;
    this.main=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:quality.msaa,depthTexture:D});const k=quality.half,o={type:T.HalfFloatType,depthBuffer:false};this.half=new T.WebGLRenderTarget(Math.ceil(W/k),Math.ceil(H/k),o);
    this.down=[];this.up=[];let a=W,b=H;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.down.push(new T.WebGLRenderTarget(a,b,o));this.up.push(new T.WebGLRenderTarget(a,b,o))}
    this.S.asp.value=w/h;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.onsize?.(w,h);
  }
  shadows(){
    const r=this.r,sc=this.scene,c=this.sunC,d=G.sunDir.value; const on=G.sunCol.value.x>.02;
    const F=G.uFlat.value,U=G.uWin.value,mid=(this._m||(this._m=new V3)).set(F.x/2,1.2,F.y/2-.26),sb=sunBox(),hf=sb?sb[3]:4; if(sb)mid.set(sb[0],sb[1],sb[2]); if(c.right!==hf){c.left=c.bottom=-hf;c.right=c.top=hf;c.updateProjectionMatrix()} c.position.copy(d).multiplyScalar(11).add(mid);c.up.set(0,1,0);c.lookAt(mid);c.updateMatrixWorld();G.sunM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    const w=this.winC,L=this.lampView; if(L){w.position.copy(L.p);w.lookAt(L.to)}else{const wx=(U.x+U.y)/2,wy=(U.z+U.w)/2;w.position.set(wx,wy,.02);w.lookAt(wx,wy-.6,2.)} w.updateMatrixWorld();G.winM.value.multiplyMatrices(w.projectionMatrix,w.matrixWorldInverse);
    const run=(bit,cam,t)=>{const keep=[];this.bg.visible=false;for(const o of this.extra||[]){keep.push([o,o.visible]);o.visible=false}for(const o of solids){o.was=o.visible;if(!(o.cast&bit))o.visible=false;else{o.material=o.M.dm;if(o.geometry.L)o.geometry.setDrawRange(...o.geometry.L[2])}}r.setRenderTarget(t);r.clear();r.render(sc,cam);for(const o of solids){o.visible=o.was;o.material=o.M.m;if(o.geometry.L)o.geometry.setDrawRange(...o.geometry.L[quality.lod])}for(const[o,v]of keep)o.visible=v;this.bg.visible=true};
    sc.updateMatrixWorld(); sc.matrixWorldAutoUpdate=false; if(on||!this._s0)run(1,c,this.sunT);this._s0=1; run(L?4:2,w,this.winT); 
  }
  render(time){
    const r=this.r,S=this.S;r.info.reset();G.time.value=time;G.noise.value=0;
    if(this.prepare){for(const o of this.hideInShadow||[]);}
    this.shadows(); this.cam.updateMatrixWorld();S.inv.value.multiplyMatrices(this.cam.matrixWorld,this.cam.projectionMatrixInverse);S.vp.value.multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse);S.eye.value.copy(this.cam.position);S.px.value.set(1/this.W,1/this.H);S.exp.value=this.fx.exposure;this.fx.focus.value=this.focus;
    this.pre?.(r,this.cam,this.scene);r.setRenderTarget(this.main);r.clear();r.render(this.scene,this.cam);this.scene.matrixWorldAutoUpdate=true;
    S.tC.value=this.main.texture;S.tD.value=this.main.depthTexture;this.pH.draw(r,this.half);S.tH.value=this.half.texture;this.pF.u.hpx.value.set(1/this.half.width,1/this.half.height);
    // blur chain: for bloom and for what is out of focus
    let src=this.main;const B=this.pB,n=this.down.length;for(let i=0;i<n;i++){B.u.t.value=src.texture;B.u.px.value.set(1/src.width,1/src.height);B.u.th.value=0;B.draw(r,this.down[i]);src=this.down[i]}
    const U=this.pU;let low=this.down[n-1];B.u.th.value=.9;B.u.t.value=low.texture;B.u.px.value.set(1/low.width,1/low.height);
    for(let i=n-2;i>=1;i--){U.u.t.value=low.texture;U.u.t2.value=this.down[i].texture;U.u.px.value.set(1/low.width,1/low.height);U.draw(r,this.up[i]);low=this.up[i]}
    S.tB0.value=low.texture;S.tB1.value=this.down[1].texture;this.pF.draw(r,null);
  }
}
