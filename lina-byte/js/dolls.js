// Lina, the brothers and Byte: bones, faces and how they move.
import {T,G,make,setFaceCode} from './engine.js';
import {lookAt} from './anim.js';
const V3=T.Vector3,V4=T.Vector4,Q4=T.Quaternion;
setFaceCode(/*glsl*/`
uniform vec4 uHead; uniform vec2 uBlink; uniform float uPat;
float AA(float d,float w){return smoothstep(w,-w,d);}
#ifdef ROBOT
vec3 gScreen=vec3(0.);
vec4 face(vec3 p,vec3 c){ // Byte's screen: two round eyes, drawn like lamps behind smoked glass
  vec3 q=(p-uHead.xyz)/uHead.w; if(q.z<.2||vL.x>.5&&false) return vec4(c,0.);
  float s4=pow(pow(abs(q.x)/1.545,4.6)+pow(abs(q.y+.165)/1.19,4.6),1./4.6); float w=fwidth(s4); float ins=smoothstep(.985+w,.985-w,s4); if(ins<=0.) return vec4(c,0.);
  float tot=0.,hrt=0.; for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec2 d=vec2(q.x-.735*s,q.y+.30)-uEye.xy*vec2(.30,.22); if(uBrow.x>.5){ vec2 z=d/.34; float r=length(z),a=atan(z.y,z.x*s); float sp=smoothstep(.34,.0,abs(fract(r*2.3-a/6.2832+uBrow.y*.9)-.5)*1.0)*smoothstep(1.08,.96,r); tot+=sp*1.2; continue; } if(uBrow.z>.5){ vec2 z=d/.30; z.y-=.12; float hq=pow(z.x*z.x+pow(1.15*z.y-.62*sqrt(abs(z.x)+1e-4),2.),.5); tot+=smoothstep(1.04,.94,hq); hrt=1.; continue; } float op=i==0?uBlink.x:uBlink.y; float rx=.36*uEye.w,ry=max(rx*op,.045); float e=length(d/vec2(rx,ry)); float fw=.05; float a=smoothstep(1.+fw,1.-fw,e);
    float cut=smoothstep(1.+fw,1.-fw,length((d+vec2(0.,.22))/vec2(.40,.36)))*uMouth.x; float cutS=smoothstep(.0,.06,d.y-.10+d.x*s*.55)*uMouth.y; a*=1.-max(cut,cutS); a*=1.-.35*smoothstep(.35,.10,length(d-vec2(.12,.14)*uEye.w)); tot+=a; }
  float dots=.86+.14*sin(q.x*120.)*sin(q.y*120.); gScreen=mix(vec3(.16,.72,.86),vec3(1.,.22,.30),hrt)*tot*ins*dots*1.5;
  return vec4(mix(c,vec3(.05,.055,.065),ins),ins); }
vec3 faceGlow(vec3 p){return gScreen;}
#else
vec4 face(vec3 p,vec3 c){
  if(uPat>.5&&(int(vL.x+.5)&15)==2){ // printed cloth: pyjama stripes, or small flowers
    if(uPat<1.5){ float u=vU.x*9.,g=fwidth(u)*.8+.03; float a=smoothstep(.17+g,.17-g,abs(fract(u)-.5)); float b=smoothstep(.05+g,.05-g,abs(fract(u+.5)-.5)); return vec4(mix(mix(c,c*vec3(.50,.66,.78),a*.85),c*vec3(.75,.55,.45),b*.6),0.); }
    vec2 g=vU*6.; g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g)-.5; float r=length(f),a=atan(f.y,f.x),w2=length(fwidth(g))*.6+.02; float pet=smoothstep(.20+.06*cos(a*5.)+w2,.20+.06*cos(a*5.)-w2,r); vec3 o2=mix(c,vec3(1.,.95,.86),pet*.9); o2=mix(o2,vec3(.96,.76,.25),smoothstep(.07+w2,.07-w2,r)); return vec4(o2,0.); }
  vec3 q=(p-uHead.xyz)/uHead.w; if(int(vL.x+.5)!=10||q.z<.18||q.y<-.95||q.y>.9) return vec4(c,0.);
  float x=q.x,y=q.y,ax=abs(x),w=length(fwidth(q.xy))*.75; float gl=0.; vec3 o=c;
  // warm cheeks, nose and ears
  float bl=exp(-dot(vec2(ax-.50,(y+.27)*1.25),vec2(ax-.50,(y+.27)*1.25))/.030); o=mix(o,o*vec3(1.06,.66,.58),bl*.34); o=mix(o,o*vec3(1.05,.78,.72),exp(-dot(vec2(x,(y+.25)),vec2(x,(y+.25)))/.012)*.30);
  vec2 EC=vec2(.365,.035); float sz=uEye.w; 
  // eye: an almond in white, iris, lid that comes down as skin
  float s=x<0.?-1.:1.; vec2 e=vec2((ax-EC.x),y-EC.y); float bk=x<0.?uBlink.x:uBlink.y; vec2 R=vec2(.205,.225)*sz; e.y-=.10*e.x*uLook.w;
  float d=(length(e/R)-1.)*min(R.x,R.y); 
  float lid=mix(-R.y*1.02,R.y*1.02,bk)-.9*e.x*e.x; float low=-R.y*(1.-uMouth.w*.42)+1.1*e.x*e.x; // smiling pushes the lower lid up
  float shade=exp(-max(d,0.)/.055)*.30; o=mix(o,o*vec3(.80,.62,.56),shade);
  float in_=AA(d,w)*AA(e.y-lid,w)*AA(low-e.y,w);
  vec3 white=vec3(.985,.965,.925)*(1.-.28*smoothstep(-.02,.20,e.y+(.22-.0)*(1.-bk)*.0+.0)); 
  vec2 ic=e-vec2(uEye.x*s*.085,uEye.y*.075); float ir=length(ic)/(.142*sz); vec3 ey=white; vec3 irc=uLook.rgb*(.62+.75*smoothstep(.25,-.9,ic.y/(.142*sz))); ey=mix(ey,uLook.rgb*.30,AA((ir-1.)*.14,w)); ey=mix(ey,irc,AA((ir-.88)*.14,w)); ey=mix(ey,vec3(.045,.03,.03),AA((ir-.50)*.14,w));
  vec2 hp=e-vec2(.050*s*s*(x<0.?-1.:1.)*s,.0); float h1=length(vec2(x-s*EC.x-uEye.x*.085+.048,ic.y-.055)/vec2(.040,.046)); ey=mix(ey,vec3(1.),AA((h1-1.)*.04,w)); float h2=length(vec2(x-s*EC.x-uEye.x*.085-.045,ic.y+.060)); ey=mix(ey,vec3(1.),AA(h2-.017,w)*.75);
  ey*=1.-.34*smoothstep(.10,.0,min(lid-e.y,R.y-e.y+0.)); o=mix(o,ey,in_); gl=in_*.9;
  // the crease over the eye, and light that gathers low in the iris
  { float cr=abs(length((e-vec2(0.,-.02))/(R*vec2(1.16,1.24)))-1.)*R.y; o=mix(o,o*vec3(.70,.50,.44),AA(cr-.011,w*1.4)*smoothstep(.02,.14,e.y)*(1.-in_)*.62); float gw=exp(-dot(ic+vec2(0.,.062*sz),ic+vec2(0.,.062*sz))/.0022)*in_; o+=uLook.rgb*gw*.55; }
  { float nb=exp(-dot(vec2(x*1.1,(y+.215)*1.0),vec2(x*1.1,(y+.215)*1.0))/.0036); o=mix(o,o*1.18+.02,nb*.55); float nu=exp(-dot(vec2(x*.62,(y+.305)*1.7),vec2(x*.62,(y+.305)*1.7))/.0030); o=mix(o,o*vec3(.72,.50,.43),nu*.55); float ns=AA(length(vec2((ax-.040)*1.0,(y+.292)*1.5))-.013,w*1.6); o=mix(o,o*vec3(.55,.32,.27),ns*.6); }
  // lash line, drawn with a brush
  float lw=(.022+.018*uLook.w)*smoothstep(-.24,.10,e.x)*1.15+.006; float edge=max(d,-9.); float top=abs(e.y-min(lid,sqrt(max(0.,1.-e.x*e.x/(R.x*R.x)))*R.y)); float on=AA(ax-EC.x-R.x*(1.+.10*uLook.w),w)*AA(EC.x-ax-R.x,w); 
  o=mix(o,vec3(.10,.055,.045),AA(top-lw,w)*on); 
  if(uLook.w>.5){ for(int i=0;i<3;i++){ float a=float(i); vec2 b=vec2(R.x*(.70+.17*a),0.); b.y=min(mix(-R.y,R.y,bk),sqrt(max(0.,1.-b.x*b.x/(R.x*R.x)))*R.y); vec2 t=b+vec2(.052+.012*a,.050-.010*a)*mix(.6,1.,bk); vec2 pa=e-b,ba=t-b; float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); o=mix(o,vec3(.10,.055,.045),AA(length(pa-ba*k)-.015*(1.-k*.8),w)); } }
  // brow
  float bt=clamp((ax-.16)/.44,0.,1.); float by=.345+.050*sin(bt*2.9)-.075*bt*bt+uBrow.x*.085+uBrow.y*(.5-bt)*-.22; float bw=uBrow.z*(.034+.022*sin(bt*2.2))*(1.-.55*bt); o=mix(o,uLook.rgb*.0+vec3(.17,.10,.08),AA(abs(y-by)-bw,w*1.3)*smoothstep(.13,.17,ax)*smoothstep(.63,.585,ax)*.92);
  // mouth: smile bends it, open drops the lower lip
  vec2 m=vec2(x,y+.475); float W=.20*uMouth.z; float u=clamp(ax/W,0.,1.); float cv=uMouth.x*.105*(u*u-.35); float op=uMouth.y; float upy=cv+op*.030*(1.-u*u),loy=cv-op*(.165*(1.-pow(u,2.4)))-.004; float mi=AA(ax-W,w)*AA(m.y-upy,w)*AA(loy-m.y,w); 
  vec3 inside=vec3(.36,.10,.09); inside=mix(inside,vec3(.83,.40,.36),smoothstep(loy+.02,loy+.06,m.y)*0.+AA(length(vec2(x*.8,m.y-loy+.0))-.085*op-.0,w)); inside=mix(inside,vec3(.97,.95,.90),AA(upy-.042*min(1.,op*1.6)-m.y,w)*AA(ax-W*.80,w)); o=mix(o,inside,mi*smoothstep(.02,.10,op));
  float ln=abs(m.y-mix(cv,upy,step(.05,op))); o=mix(o,vec3(.42,.16,.13),AA(ln-.0125*(1.-.55*u),w)*AA(ax-W*1.02,w)*.95); o=mix(o,vec3(.50,.22,.17),AA(abs(m.y-loy)-.010,w)*AA(ax-W*.96,w)*smoothstep(.02,.1,op)*.8);
  { float lp=exp(-pow((m.y-loy+.030)/.018,2.))*AA(ax-W*.72,w*3.); o=mix(o,o*vec3(1.10,.80,.76)+vec3(.03,.01,.01),lp*.55); }
  o=mix(o,o*vec3(.78,.58,.52),AA(length(vec2(ax-W*1.10,(m.y-cv*1.02)*1.)) -.020,w*2.)*.55*smoothstep(.2,.8,uMouth.x)); // dimples
  return vec4(o,gl*.9);
}
vec3 faceGlow(vec3 p){return vec3(0.);}
#endif
`);
export const IRIS={lina:[.46,.25,.13],yassin:[.30,.19,.12],mazen:[.24,.15,.10],seif:[.38,.27,.14],ziad:[.28,.17,.11],mama:[.36,.22,.12],baba:[.26,.17,.11],karim:[.30,.19,.12],nour:[.40,.26,.14],omar:[.30,.20,.12],salma:[.36,.23,.12],farah:[.44,.29,.15],adam:[.28,.18,.11],khala:[.33,.21,.12],khalo:[.25,.17,.11],baba4:[.26,.17,.11],teta:[.34,.24,.15],malak:[.33,.20,.11],hana:[.40,.25,.13],ali:[.27,.18,.11],hama:[.33,.22,.13],sayed:[.24,.16,.10]};
const EYE={lina:1,ziad:1.10,mama:.98,baba:.90,nour:1.12,salma:1.04,farah:1.06,adam:1.12,khala:.97,khalo:.90,baba4:.92,teta:.90,malak:1.12,hana:1.04,ali:.96,hama:.94,sayed:.86},LASH={lina:1,mama:1,nour:.7,salma:.85,farah:.8,khala:1,teta:.6,malak:.9,hana:1,hama:.8},BROW={lina:.85,mama:.8,baba:1.45,nour:.7,salma:.8,farah:.8,khala:.8,khalo:1.5,baba4:1.4,teta:.7,malak:.7,hana:.75,ali:1.25,hama:.75,sayed:1.7},PAT={baba:1,nour:2,teta:2,malak:2};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const _v=new V3,_u=new V3,_w=new V3,_x=new V3,_q=new Q4,_q2=new Q4,_m=new T.Matrix4,DOWN=new V3(0,-1,0),UP=new V3(0,1,0);
export class Doll{
  constructor(P,name,tint,as=name){
    const rig=P._.rig[name];this.name=name;this.rig=rig;this.k=rig.k;this.g=new T.Group;this.B={};const bones=[];
    for(const[n,p,r]of rig.bones){const b=new T.Bone;b.position.set(...r);b.rest=b.position.clone();b.name=n;this.B[n]=b;bones.push(b);if(p>=0)bones[p].add(b)}
    this.g.add(bones[0]); this.sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4)); this.g.updateMatrixWorld(true);bones.forEach((b,i)=>this.sk.boneInverses[i].copy(b.matrixWorld).invert());
    const h=rig.head;this.f={uEye:{value:new V4(0,0,0,EYE[as]||1.02)},uMouth:{value:new V4(.5,0,1,0)},uBrow:{value:new V3(0,0,BROW[as]||1)},uLook:{value:new V4(...IRIS[as],LASH[as]||.12)},uHead:{value:new V4(...h)},uPat:{value:PAT[as]||0},uBlink:{value:new T.Vector2(.86,.86)}};
    const m=this.m=make(P[name],{defines:{SKIN:1,FACE:1},skeleton:true,tint,uniforms:{...this.f,boneTexture:{value:null},bindMatrix:{value:new T.Matrix4},bindMatrixInverse:{value:new T.Matrix4}}});
    this.sk.computeBoneTexture();m.u.boneTexture.value=this.sk.boneTexture;m.M.dm.uniforms=m.M.m.uniforms; m.onBeforeRender=()=>{};this.mesh=m;this.holder=new T.Group;this.holder.add(m);
    this.ad=new V3(...rig.ad); // rest direction of the left arm
    // lengths
    const B=this.B;this.L={up:B.foreL.rest.length(),fo:B.handL.rest.length(),th:B.shinL.rest.length(),sh:B.footL.rest.length()};this.hipY=B.hips.rest.y;this.ank=B.footL.rest.clone().add(B.shinL.rest).add(B.legL.rest).y+this.hipY;
    this.blinkT=1+Math.random()*3;this.bk=0;this.lid=.86;this.look=new V3;this.lookK=0;this.mood={smile:.5,open:0,brow:0,ang:0,wide:1,squint:0};this.now={...this.mood};this.hair=[0,1,2].map(()=>({p:new V3,v:new V3,i:0}));
    this.p={hip:new V3,rot:new V3,spine:new V3,chest:new V3,head:new V3,hL:new V3,hR:new V3,fL:new V3,fR:new V3,ftL:0,ftR:0,el:0,kn:0,hrL:new V3,hrR:new V3}; this.talk=0;this.eyeX=0;this.eyeY=0;
  }
  add(to){to.add(this.g);to.add(this.holder);return this}
  show(v){this.g.visible=v;this.holder.visible=v;this.mesh.visible=v}
  // two-bone reach. side 1 left, -1 right. target in the frame of the parent of the upper bone
  reach(up,lo,target,side,restDir,pole,l1,l2){
    const o=up.position;_v.copy(target).sub(o);let d=_v.length();const mx=(l1+l2)*.9985;if(d>mx){_v.multiplyScalar(mx/d);d=mx}d=Math.max(d,Math.abs(l1-l2)+.01);
    const a=Math.acos(T.MathUtils.clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));const dir=_u.copy(_v).normalize();
    const ax=_w.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();const d1=_x.copy(dir).multiplyScalar(Math.cos(a)).addScaledVector(ax,Math.sin(a));
    const d2=new V3().copy(_v).sub(new V3().copy(d1).multiplyScalar(l1)).normalize();
    // upper: rest direction -> d1, twist so that the fold faces the pole
    this.aim(up.quaternion,restDir,d1,ax);this.aim(_q,restDir,d2,ax);lo.quaternion.copy(up.quaternion).invert().multiply(_q);
  }
  aim(q,rest,dir,pole){ // frame built from direction and pole
    const f=(d,p,m)=>{const y=d,x=new V3().crossVectors(p,y).normalize(),z=new V3().crossVectors(x,y);return m.makeBasis(x,y.clone(),z)};
    const rp=this._rp; const A=f(rest,rp,new T.Matrix4),B=f(dir,pole,new T.Matrix4);q.setFromRotationMatrix(B.multiply(A.transpose()));
  }
  // nobody changes pose in a single frame: what the animation asks for is where the body is heading
  flow(dt){const a=this.p,g=this.g,s=this.s||(this.s=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.clone?v.clone():v]))),P=this.gp||(this.gp=new V3(1e9)),Q=this.gq||(this.gq=new Q4);
    const jump=P.distanceToSquared(g.position)>.09||Math.abs(Q.dot(g.quaternion))<.90||!this.mesh.visible;P.copy(g.position);Q.copy(g.quaternion);if(jump){this.still=1}
    const f=k=>jump?1:1-Math.exp(-k*dt),feet=f(this.amp>.15?42:20),hand=f(22),body=f(18),hip=f(26);
    for(const k in a){const e=k==='fL'||k==='fR'||k==='ftL'||k==='ftR'?feet:k==='hL'||k==='hR'||k==='hrL'||k==='hrR'?hand:k==='hip'?hip:k==='head'?1:body;if(a[k].clone)s[k].lerp(a[k],e);else s[k]+=(a[k]-s[k])*e}return s}
  // a small thing to do with the hands, laid over whatever the body is doing
  gesture(n,d=1.5,o={}){if(this.ge&&this.ge.n===n)return;this.ge={n,d,t:-(o.wait||0),o}}
  gest(dt){const p=this.p,k=this.k,g=this.groove||0,m=this.mood;if(g>.03&&!this.shut){const b=(this.beat||0)*Math.PI,s=Math.sin(b),c=Math.abs(Math.cos(b));p.hip.y-=.016*k*c*g;p.spine.z+=.055*s*g;p.chest.z+=.045*s*g;p.chest.y+=.05*Math.sin(b*.5)*g}
    const e=this.ge;if(!e)return;e.t+=dt;if(e.t<0)return;if(e.t>e.d){this.ge=null;return}const t=e.t,w=Math.min(1,t/.16)*Math.min(1,Math.max(0,(e.d-t)/.2)),q=this._g||(this._g=new V3),hy=this.hipY+p.hip.y,H=this.rig.head[1]+p.hip.y+p.hip.z*0,fw=(p.spine.x+p.chest.x)*.30*k+p.hip.z,L=(v,x,y,z)=>v.lerp(q.set(x,y,z+fw),w),S=Math.sin,A=Math.abs,sg=e.s??=(Math.random()<.5?1:-1),near=sg>0?p.hL:p.hR,far=sg>0?p.hR:p.hL,M=(n,v)=>m[n]+=(v-m[n])*w,hd=(x,y,z)=>{p.head.x+=(x-p.head.x)*w*.35;p.head.y+=(y-p.head.y)*w*.35;p.head.z+=(z-p.head.z)*w*.35};
    switch(e.n){
      case'wave':L(near,sg*(.30+.055*S(t*13))*k,H+.10*k,.10*k);p.chest.z-=sg*.07*w;M('smile',1);M('open',.45);M('brow',.7);break;
      case'clap':{const c=A(S(t*12.5));L(p.hL,(.016+.10*c)*k,hy+.33*k,.25*k);L(p.hR,-(.016+.10*c)*k,hy+.33*k,.25*k);p.hip.y+=.012*k*A(S(t*6.2))*w;M('smile',1);M('open',.6);M('brow',.5);break}
      case'laugh':{const c=S(t*21);p.chest.x+=(-.10+.055*c)*w;p.spine.x+=.10*w;L(p.hL,.075*k,hy+.15*k,.17*k);L(p.hR,-.075*k,hy+.17*k,.18*k);hd(-.22+.05*c,0,.10*sg);M('smile',1);M('open',.85);M('squint',1);M('brow',.5);break}
      case'dance':{const c=S(t*9);L(p.hL,.24*k,hy+(.44+.18*c)*k,.12*k);L(p.hR,-.24*k,hy+(.44-.18*c)*k,.12*k);p.hip.y+=.03*k*A(S(t*9))*w;p.spine.z+=.13*S(t*4.5)*w;p.rot.y+=.25*S(t*4.5)*w;hd(-.08,.15*S(t*4.5),.16*S(t*4.5));M('smile',1);M('open',.6);break}
      case'tada':L(p.hL,.34*k,hy+.60*k,.10*k);L(p.hR,-.34*k,hy+.60*k,.10*k);p.chest.x-=.14*w;p.hip.y+=.05*k*S(Math.min(1,t*3)*3.14)*w;M('smile',1);M('open',.8);M('brow',.8);break;
      case'startle':L(p.hL,.20*k,H-.02*k,.13*k);L(p.hR,-.20*k,H-.02*k,.13*k);p.spine.x-=.20*w;p.hip.y+=.06*k*S(Math.min(1,t*4)*3.14);M('open',.9);M('brow',1);M('smile',.1);M('squint',-1);break;
      case'no':p.head.y=S(t*11)*.34*w;L(near,sg*.10*k,hy+.44*k+.02*S(t*16)*k,.25*k);M('smile',-.3);M('ang',.4);M('brow',-.3);break;
      case'palm':L(near,sg*.035*k,H+.045*k,.150*k);hd(.36,0,.05*sg);this.ge.sh=1;M('smile',-.2);M('squint',1);break;
      case'yawn':{const c=S(Math.min(1,t/e.d)*3.14);L(near,sg*.045*k,H-.055*k,.165*k);L(far,-sg*.30*k,hy+.56*k*c,.0);p.chest.x-=.16*c*w;hd(-.28*c,0,.06*sg);M('open',c);M('squint',c);M('smile',0);break}
      case'scratch':L(near,sg*.155*k,H+(.085+.014*S(t*19))*k,.02*k);hd(.04,-.18*sg,.16*sg);M('brow',.6);M('smile',.2);break;
      case'stretch':{const c=S(Math.min(1,t/e.d)*3.14);L(p.hL,.13*k,H+.20*k*c+.05*k,-.02*k);L(p.hR,-.13*k,H+.20*k*c+.05*k,-.02*k);p.chest.x-=.16*c*w;p.spine.z+=.12*S(t*2.4)*w;hd(-.16*c,0,0);M('squint',c);M('smile',.6);break}
      case'whisper':L(near,sg*.10*k,H-.03*k,.14*k);p.spine.z-=sg*.20*w;hd(.02,sg*.6,0);M('open',.25+.25*A(S(t*11)));M('smile',.8);break;
      case'sneeze':{const u=t/e.d,c=u<.45?u/.45:0,z=u>=.45?Math.exp(-(u-.45)*6):0;p.chest.x+=(-.18*c+.50*z)*w;L(near,sg*.03*k,H-.06*k,.16*k);hd(-.25*c+.5*z,0,0);M('squint',1);M('open',c*.6);break}
      case'phew':L(near,sg*(.07-.10*S(Math.min(1,t*1.6)*3.14))*k,H+.075*k,.140*k);p.spine.x+=.06*w;hd(.10,0,.06*sg);M('open',.45);M('brow',.6);M('smile',.5);break;
      case'dust':{const c=S(t*17)*.05;L(p.hL,(.05+c)*k,hy+.30*k,.22*k);L(p.hR,(-.05-c)*k,hy+.27*k,.22*k);M('smile',.9);break}
      case'pet':case'point':{const a=e.o.at;if(a){const g=this.g;q.set(a.x-g.position.x,0,a.z-g.position.z);const y=Math.atan2(q.x,q.z)-g.rotation.y,x=S(y),z=Math.cos(y),s=x>0?1:-1;if(e.n==='pet'){this.ptb=1;p.spine.x+=.55*w;p.hip.y-=.10*k*w;const r=Math.min(.42,Math.hypot(a.x-g.position.x,a.z-g.position.z));(s>0?p.hL:p.hR).lerp(new V3(x*r+.05*S(t*6),Math.max(.22,(a.y||0)+.25-g.position.y),z*r),w);M('smile',1)}else{(s>0?p.hL:p.hR).lerp(new V3(x*.46*k,hy+(.34+.02*S(t*8))*k,Math.max(.06,z)*.46*k),w);lookAt(this,q.copy(a).setY(.7),dt*2.5,.95);M('open',.35);M('smile',.9);M('brow',.8)}}break}
      case'look':hd(-.05,S(t*2.6)*.75,0);M('brow',.4);break;
      case'kick':{const c=S(t*11);p.fL.z+=.10*c*k*w;p.fR.z-=.10*c*k*w;M('smile',1);break}
    }}
  pose(dt){
    this.gest(dt);const B=this.B,p=this.flow(dt),k=this.k;
    B.hips.position.set(p.hip.x,this.hipY+p.hip.y,p.hip.z);B.hips.rotation.set(p.rot.x,p.rot.y,p.rot.z,'YXZ');B.spine.rotation.set(p.spine.x,p.spine.y,p.spine.z,'YXZ');B.chest.rotation.set(p.chest.x,p.chest.y,p.chest.z,'YXZ');
    // feet are given in doll space, hands in chest space or doll space (p.world)
    const ih=_q2.copy(B.hips.quaternion).invert();
    for(const[s,n]of[[1,'L'],[-1,'R']]){const t=new V3().copy(s>0?p.fL:p.fR).sub(B.hips.position).applyQuaternion(ih);this._rp=new V3(0,0,1);const pole=new V3(.18*s+p.kn*s,0,1).applyQuaternion(ih);const rest=new V3().copy(B['shin'+n].rest).normalize();this.reach(B['leg'+n],B['shin'+n],t,s,rest,pole,this.L.th,this.L.sh);
      const wq=new Q4().copy(B.hips.quaternion).multiply(B['leg'+n].quaternion).multiply(B['shin'+n].quaternion);B['foot'+n].quaternion.copy(wq.invert()).multiply(new Q4().setFromEuler(new T.Euler(s>0?p.ftL:p.ftR,p.rot.y*.6+(s*.10),0,'YXZ')))}
    const cq=new Q4().copy(B.hips.quaternion).multiply(B.spine.quaternion).multiply(B.chest.quaternion);const cp=new V3().copy(B.spine.rest).applyQuaternion(B.hips.quaternion).add(B.hips.position);cp.add(new V3().copy(B.chest.rest).applyQuaternion(new Q4().copy(B.hips.quaternion).multiply(B.spine.quaternion)));const ic=new Q4().copy(cq).invert();
    for(const[s,n]of[[1,'L'],[-1,'R']]){const t=new V3().copy(s>0?p.hL:p.hR).sub(cp).applyQuaternion(ic);this._rp=new V3(0,0,-1);const pole=new V3(.55*s+p.el*s,-.35,-1).applyQuaternion(ic);const rest=new V3(this.ad.x*s,this.ad.y,this.ad.z);this.reach(B['arm'+n],B['fore'+n],t,s,rest,pole,this.L.up,this.L.fo);const r=s>0?p.hrL:p.hrR;B['hand'+n].rotation.set(r.x,r.y*s,r.z*s)}
    // head looks where it is told, a little later than the body
    B.neck.rotation.set(p.head.x*.35,p.head.y*.35,p.head.z*.4,'YXZ');B.head.rotation.set(p.head.x*.65,p.head.y*.65,p.head.z*.6,'YXZ');
    this.g.updateMatrixWorld(true);
    if(this.name==='lina')this.swing(dt);
    this.face(dt);this.sk.update();
  }
  swing(dt){ // hair: three loose masses on springs
    const H=this.B.head;const inv=new Q4().setFromRotationMatrix(new T.Matrix4().extractRotation(H.matrixWorld)).invert();
    ['hairB','hairL','hairR'].forEach((n,i)=>{const b=this.B[n],s=this.hair[i];const at=new V3().copy(b.rest).applyMatrix4(H.matrixWorld);if(!s.i){s.p.copy(at);s.i=1}
      const st=Math.min(dt,.033);if(st>0){const a=new V3().copy(at).sub(s.p).multiplyScalar(150).addScaledVector(s.v,-11);s.v.addScaledVector(a,st);s.p.addScaledVector(s.v,st)}
      const d=new V3().copy(s.p).sub(at).applyQuaternion(inv);d.clampLength(0,.075);const r=3.6;b.rotation.set(T.MathUtils.clamp(-d.z*r,-.42,i===0?.30:.32),0,T.MathUtils.clamp(d.x*r,-.34,.34))});
    this.sk.bones[0].updateMatrixWorld(true);
  }
  face(dt){
    const n=this.now,m=this.mood,f=this.f;for(const k in m)n[k]=damp(n[k],m[k],14,dt);
    this.blinkT-=dt;if(this.blinkT<0){this.blinkT=Math.random()<.18?.16:1.8+Math.random()*3.4;this.bk=1}this.bk=Math.max(0,this.bk-dt*6.5);const c=Math.sin(Math.min(1,this.bk)*Math.PI);
    const open=(this.shut||(this.ge?.n==='palm'&&this.ge.t>.15)||(this.ge?.n==='sneeze'&&this.ge.t>.25)?0:this.lid)*(1-c)*(1-.25*n.squint)+(.02);const o=this.shut?.02:open;f.uBlink.value.set(o,this.wink?0.02:o);
    this.eyeX=damp(this.eyeX,this.lx||0,18,dt);this.eyeY=damp(this.eyeY,this.ly||0,18,dt);f.uEye.value.x=this.eyeX;f.uEye.value.y=this.eyeY;
    let op=n.open;if(this.talk>0){this.talk-=dt;const t=performance.now()/1000;op=.25+.45*Math.abs(Math.sin(t*9.5)*Math.sin(t*5.3+1))}
    f.uMouth.value.set(n.smile,op,n.wide,n.squint);f.uBrow.value.x=n.brow;f.uBrow.value.y=n.ang;
  }
}
// ---------------------------------------------------------------- Byte
export class Byte{
  constructor(P){const pv=P._.piv,K=P._.K;this.K=K;this.size=.50;this.g=new T.Group;this.root=new T.Group;this.root.scale.setScalar(this.size);this.g.add(this.root);
    this.f={uEye:{value:new V4(0,0,0,1)},uMouth:{value:new V4(0,0,1,0)},uBrow:{value:new V3},uLook:{value:new V4},uHead:{value:new V4(0,1.70*K,0,K)},uBlink:{value:new T.Vector2(1,1)}};
    const mk=(n,o={})=>{const m=make(P[n],o);return m}; this.body=mk('b_body');this.root.add(this.body);this.head=new T.Group;this.head.position.set(...pv.b_head);this.head.add(mk('b_head',{defines:{FACE:1,ROBOT:1},uniforms:this.f}));this.root.add(this.head);
    this.arms=[1,-1].map(s=>{const a={s};const sh=new T.Group;sh.position.set(pv.b_sh[0]*s,pv.b_sh[1],0);const m=mk('b_sh');sh.add(m);const up=new T.Group;up.position.set((pv.b_up[0]-pv.b_sh[0])*s,pv.b_up[1]-pv.b_sh[1],0);up.add(mk('b_up'));const fo=new T.Group;fo.position.set(0,pv.b_fo[1]-pv.b_up[1],0);fo.add(mk('b_fo'));const ha=new T.Group;ha.position.set(0,pv.b_ha[1]-pv.b_fo[1],0);ha.add(mk('b_ha'));if(s<0){for(const q of[sh,ha]){q.children[0].scale.x=-1;q.children[0].M.m.side=T.BackSide}}
      up.add(fo);fo.add(ha);sh.add(up);this.root.add(sh);Object.assign(a,{sh,up,fo,ha,l1:-fo.position.y,l2:-ha.position.y+.03,t:new V3(.24*s,.08,.04)});return a});
    this.pos=new V3;this.vel=new V3;this.yaw=0;this.hop=0;this.lean=new V3;this.look=new V3;this.hx=0;this.hy=0;this.bk=0;this.blinkT=2;this.happy=0;this.sad=0;this.nh=0;this.ns=0;this.wide=1;this.nw=1;this.talk=0;this.ph=Math.random()*9}
  hand(i,x,y,z){this.arms[i].t.set(x,y,z)}
  pose(dt,time){
    this.f.uBrow.value.set(this.dz?1:0,time,this.love?1:0);
    if(this.ge){this.gt=(this.gt||0)+dt;const u=this.gt/(this.ge==='no'?.9:this.ge==='spin'?.75:.5),s=Math.sin(Math.min(1,u)*Math.PI);if(this.ge==='spin'){this.fx=-6.2832*(u*u*(3-2*u));this.hop2=s*.16}else if(this.ge==='jump'){this.hop2=s*.30;this.sq2=-.18*s}else this.nod=Math.sin(u*19)*.45*s;if(u>=1){this.ge=null;this.gt=0;this.fx=this.hop2=this.sq2=this.nod=0}}
    this.root.position.y=Math.sin(time*2.1+this.ph)*.018+this.hop+(this.hop2||0);this.root.rotation.set(this.lean.x+(this.fx||0),0,this.lean.z+(this.dz?Math.sin(time*7)*.22:0));if(this.fx){const a=this.fx,h=.30;this.root.position.y+=h*(1-Math.cos(a));this.root.position.z=-h*Math.sin(a)}else this.root.position.z=0;const sq=(this.sq||0)+(this.sq2||0);this.root.scale.set(this.size*(1+sq*.5),this.size*(1-sq),this.size*(1+sq*.5));
    this.hx=damp(this.hx,this.look.x,9,dt);this.hy=damp(this.hy,this.look.y,9,dt);const tk=this.talk>0?Math.sin(time*17)*.05:0;this.talk=Math.max(0,this.talk-dt);this.head.rotation.set(this.hx+tk,this.hy+(this.nod||0)+(this.dz?Math.sin(time*5)*.4:0),Math.sin(time*1.3+this.ph)*.03+(this.tilt||0),'YXZ');
    for(const a of this.arms){this._rp=new V3(0,0,-1);const t=new V3().copy(a.t).sub(a.sh.position);const pole=new V3(.7*a.s,-.1,-1);Doll.prototype.reach.call(Object.assign(this,{aim:Doll.prototype.aim}),a.up,a.fo,t,a.s,DOWN,pole,a.l1,a.l2)}
    this.blinkT-=dt;if(this.blinkT<0){this.blinkT=2+Math.random()*3;this.bk=1}this.bk=Math.max(0,this.bk-dt*7);const c=Math.sin(Math.min(1,this.bk)*Math.PI);this.nh=damp(this.nh,this.happy,12,dt);this.ns=damp(this.ns,this.sad,12,dt);this.nw=damp(this.nw,this.wide,12,dt);const o=this.shut?0.02:(1-c);this.f.uBlink.value.set(o,o);this.f.uMouth.value.set(this.nh,this.ns,1,0);this.f.uEye.value.w=this.nw;this.f.uEye.value.x=damp(this.f.uEye.value.x,this.ex||0,14,dt);this.f.uEye.value.y=damp(this.f.uEye.value.y,this.ey||0,14,dt);
  }
}
