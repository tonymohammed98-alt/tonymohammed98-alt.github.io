// How a doll walks, carries, sits, cheers and sleeps. All by hand, nothing recorded.
import {T} from './engine.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,mn=Math.min,mx=Math.max;
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const ease=x=>{x=mn(1,mx(0,x));return x*x*(3-2*x)};
export const out=x=>1-(1-mn(1,mx(0,x)))**3;
export const back=(x,s=1.9)=>{x=mn(1,mx(0,x));const p=x-1;return p*p*((s+1)*p+s)+1};
// follows a moving goal with weight: it gathers speed and sheds it, and never overshoots. o[k+'_'] remembers the speed
export const glide=(o,k,to,time,dt)=>{const w=2/Math.max(.0001,time),x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-to,v=o[k+'_']||0,t=(v+w*c)*dt;o[k+'_']=(v-w*t)*e;return o[k]=to+(c+t)*e};
export const angle=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// legs. vx,vz: speed in the doll's own frame
export function legs(d,vx,vz,dt,o={}){
  const k=d.k,p=d.p,sp=Math.hypot(vx,vz),amp=mn(1,sp/.75)*(o.amp??1);d.amp=damp(d.amp||0,amp,14,dt);const A=d.amp,len=(.50+.16*mn(2,sp))*k;d.ph=((d.ph||0)+sp*dt/len*PI)%(2*PI);if(sp<.05&&A<.1){/* settle */}
  const ux=sp>.02?vx/sp:0,uz=sp>.02?vz/sp:1,w=(o.wide??1)*.080*k;let step=0;
  for(const[s,f,t]of[[1,p.fL,'ftL'],[-1,p.fR,'ftR']]){const a=d.ph+(s>0?0:PI),c=C(a),sn=S(a),L=len*.5*A;f.set(s*w+ux*c*L,d.ank+mx(0,-sn)*(.085+.03*mn(1.5,sp))*k*A,uz*c*L);p[t]=A*(mx(0,-sn)*.55*uz+(c>.6?-.28*(c-.6)/.4*uz:0));if(s>0){if(d._c<0&&sn>=0)step=1;d._c=sn}else{if(d._c2<0&&sn>=0)step=-1;d._c2=sn}}
  const cr=o.crouch||0;p.hip.set(S(d.ph)*.012*k*A+(o.hx||0),-.012*k-.016*k*A*C(2*d.ph)-cr*.30*k-(o.low||0),(o.hz||0)-cr*.06*k);p.rot.y=S(d.ph+PI/2)*.10*A;p.rot.z=S(d.ph)*.035*A;p.kn=cr*.35;
  return A>.25?step:0;
}
export function stand(d,vx,vz,dt,time,o={}){
  const k=d.k,p=d.p,st=legs(d,vx,vz,dt,o),A=d.amp,b=S(time*1.9+(d.off||0))*.5+.5,cr=o.crouch||0;
  p.spine.set(.03+.05*A*mn(1.5,Math.hypot(vx,vz))*(vz>=0?1:-1)+cr*.45,-p.rot.y*.9,-p.rot.z);p.chest.set(.01*b+cr*.25,-p.rot.y*.7,0);
  const sw=C(d.ph)*.17*k*A,y=(.690+.008*b)*k-cr*.30*k;p.hL.set((.225+.01*b)*k,y+mx(0,-sw)*.35,(.035*k)-sw+cr*.1);p.hR.set(-(.225+.01*b)*k,y+mx(0,sw)*.35,(.035*k)+sw+cr*.1);p.hrL.set(0,.25,0);p.hrR.set(0,.25,0);p.el=.0;
  return st;
}
export function sit(d,seat,dt,time,o={}){ // seat: height of what is sat on
  const k=d.k,p=d.p,j=o.joy||0,b=S(time*1.7+(d.off||0))*.5+.5,hop=j*Math.abs(S(time*9+(d.off||0)))*.035;const hy=seat+.085*k+hop;
  p.hip.set(0,hy-d.hipY,0);p.rot.set(-.06,0,S(time*.9+(d.off||0))*.02);const reach=(.315+.30*.3)*k,ft=mx(d.ank,hy-.36*k);
  for(const[s,f,t]of[[1,p.fL,'ftL'],[-1,p.fR,'ftR']]){const sw=hy-.36*k>d.ank+.02?S(time*(2.1+.2*s)+(d.off||0)+s)*.05*k*(1+j):0;f.set(s*.085*k,ft+Math.abs(sw)*.2,reach+sw);p[t]=ft>d.ank+.02?.25:0}
  p.kn=.1;p.spine.set(.05,0,0);p.chest.set(.03+.012*b,0,0);const L=o.hands;if(L){p.hL.copy(L[0]);p.hR.copy(L[1])}else{p.hL.set(.115*k,hy+.060*k,.215*k);p.hR.set(-.115*k,hy+.060*k,.215*k)}p.hrL.set(-.5,.2,0);p.hrR.set(-.5,.2,0);p.el=.1;
}
export function cheer(d,t,ground,dt){ // t runs from 0; the doll jumps with both arms up
  const k=d.k,p=d.p,q=t*3.1,ph=q%1,h=mx(0,S(ph*PI))*.20*k,cr=ph<.14?(1-ph/.14):ph>.88?(ph-.88)/.12:0;const A=ease(t/.12);p.hip.set(0,ground+h-.075*k*cr,0);p.rot.set(0,S(t*6)*.12,0);p.spine.set(-.08*A+.15*cr,0,S(t*9)*.05);p.chest.set(-.10*A,0,0);
  for(const[s,f,tt]of[[1,p.fL,'ftL'],[-1,p.fR,'ftR']]){f.set(s*.10*k,ground+d.ank+h*(1.05),h*.25*s-.02*h);p[tt]=h*2.5}
  const w=S(t*18)*.03*k;p.hL.set((.235)*k+w,d.hipY+ground+h+.66*k*A,.06*k);p.hR.set(-(.235)*k+w,d.hipY+ground+h+.66*k*A,.06*k);p.hrL.set(0,0,0);p.hrR.set(0,0,0);p.el=.4;p.kn=.2;
}
export function lie(d,time,o={}){ // the group itself is turned on its back
  const k=d.k,p=d.p,b=S(time*1.25+(d.off||0))*.5+.5;p.hip.set(0,-.005,0);p.rot.set(0,0,0);p.spine.set(.06,0,0);p.chest.set(.10+.02*b,0,0);p.fL.set(.075*k,d.ank-.06,-.02);p.fR.set(-.075*k,d.ank-.06,-.02);p.ftL=p.ftR=.5;const H=d.hipY;
  if(o.up){p.hL.set(.30*k,H+.60*k,-.02);p.hR.set(-.10*k,H+.20*k,.15*k)}else{p.hL.set(.11*k,H+.20*k,.155*k);p.hR.set(-.11*k,H+.22*k,.155*k)}p.hrL.set(0,.6,0);p.hrR.set(0,.6,0);p.head.set(.42+.02*b,(o.turn||0),0);p.el=.5;p.kn=0;
}
// turn a head towards a point of the room
const _v=new T.Vector3,_h=new T.Vector3;
export function lookAt(d,pt,dt,k=1,lim=1.15){
  const g=d.g;_h.set(0,d.rig.head[1]+d.p.hip.y,0);_v.copy(pt).sub(g.position);_v.applyAxisAngle(T.Object3D.DEFAULT_UP||new T.Vector3(0,1,0),-g.rotation.y).sub(_h);let y=Math.atan2(_v.x,_v.z),x=-Math.atan2(_v.y,Math.hypot(_v.x,_v.z));if(Math.abs(y)>2.2){y=0;x=0}y=mx(-lim,mn(lim,y))*k;x=mx(-.55,mn(.65,x))*k;const p=d.p;p.head.x=damp(p.head.x,x*.85-p.spine.x-p.chest.x*.6,7,dt);p.head.y=damp(p.head.y,y*.82-p.spine.y-p.chest.y-p.rot.y,7,dt);p.head.z=damp(p.head.z,0,7,dt);d.lx=mx(-1,mn(1,y*1.2));d.ly=mx(-1,mn(1,-x*1.2));
}
