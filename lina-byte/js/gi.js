// Light that bounces. The flat is kept as a grid of little cubes with colours; a cloud of probes looks around in it,
// a few hundred rays a frame, so a red blanket warms the wall beside it and the space under a bunk goes dark by itself.
import {T,G,solids} from './engine.js';
const H=.125,RAYS=40,CEIL=2.70;
const dirs=[...Array(RAYS).keys()].map(i=>{const y=1-2*(i+.5)/RAYS,r=Math.sqrt(1-y*y),a=i*2.399963;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const D=new Float32Array(dirs.flat()),WT=new Float32Array(RAYS*6);{const s=new Float32Array(6);for(let i=0;i<RAYS;i++)for(let k=0;k<6;k++){const v=Math.max(0,D[i*3+(k>>1)]*(k&1?-1:1));WT[i*6+k]=v;s[k]+=v}for(let i=0;i<RAYS;i++)for(let k=0;k<6;k++)WT[i*6+k]/=s[k]}
const f32=new Float32Array(1),i32=new Int32Array(f32.buffer);
const HF=v=>{if(v<6.2e-5)return 0;f32[0]=v;const x=i32[0];return((x>>23)-112<<10)|(x>>13&1023)}; // small positive numbers only
const MEAN=[1,1,1,1,0,0,0,0,1,1,1,1,1,0,0,0];
const FULL={4:[.62,.33,.23],5:[.78,.72,.62],6:[.58,.47,.36],7:[.55,.25,.18],13:[.62,.5,.33],14:[.75,.7,.62],15:[.5,.5,.5]};
const lin=s=>s*s*(s*.305306+.682171)+s*.012523;
// every model as a handful of coloured points, worked out once
const clouds=new WeakMap;
function cloud(o){const g=o.geometry;let c=clouds.get(g);if(c)return c;
  const P=g.attributes.aP.array,N=g.attributes.aN.array,C=g.attributes.aC.array,I=g.index.array,[a0,n0]=(g.L?.[2]||g.L?.[0]||[0,I.length]),lo=o.u.uLo.value,sz=o.u.uSz.value,m=new Map,Q=H*.55;
  const px=i=>lo.x+P[i*4]/65535*sz.x,py=i=>lo.y+P[i*4+1]/65535*sz.y,pz=i=>lo.z+P[i*4+2]/65535*sz.z;
  const put=(x,y,z,r,gg,b,t)=>{const k=Math.round(x/Q)*73856093^Math.round(y/Q)*19349663^Math.round(z/Q)*83492791;let e=m.get(k);if(!e){e=[x,y,z,0,0,0,0,0];m.set(k,e)}e[3]+=r;e[4]+=gg;e[5]+=b;e[6]++;e[7]+=t};
  for(let q=a0;q<a0+n0;q+=3){const i=I[q],j=I[q+1],k=I[q+2],ax=px(i),ay=py(i),az=pz(i),bx=px(j)-ax,by=py(j)-ay,bz=pz(j)-az,cx=px(k)-ax,cy=py(k)-ay,cz=pz(k)-az;
    const lb=P[i*4+3],L=lb&15,tn=lb&64?1:0,f=FULL[L];let r=C[i*4]/255,gg=C[i*4+1]/255,b=C[i*4+2]/255;if(f){r*=f[0];gg*=f[1];b*=f[2]}r=lin(r);gg=lin(gg);b=lin(b);
    const e=Math.max(Math.hypot(bx,by,bz),Math.hypot(cx,cy,cz),Math.hypot(bx-cx,by-cy,bz-cz)),n=Math.min(60,Math.ceil(e/Q));
    for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const s=u/n,t=v/n;put(ax+bx*s+cx*t,ay+by*s+cy*t,az+bz*s+cz*t,r,gg,b,tn)}}
  const a=new Float32Array(m.size*7);let i=0;for(const e of m.values()){const w=e[6];a.set([e[0],e[1],e[2],e[3]/w,e[4]/w,e[5]/w,e[7]/w>.5?1:0],i);i+=7}
  c=a;clouds.set(g,c);return c}
export class Bounce{
  // A: size of the flat; paint(x,y,z,out): what colour the walls are; open: where there is no ceiling
  constructor(A,o={}){const w=A.w,d=A.h1;this.o=o;this.O=[-.25,-.125,-.25];this.nx=Math.ceil((w+.5)/H);this.ny=Math.ceil((CEIL+.35)/H);this.nz=Math.ceil((d+.5)/H);const n=this.nx*this.ny*this.nz;
    this.S=new Uint16Array(n);this.V=new Uint16Array(n);this.pal=[[0,0,0]];this.palK=new Map;
    const s=o.step||Math.max(.34,Math.cbrt(w*CEIL*d/1500));this.gx=Math.max(3,Math.round(w/s)+1);this.gy=Math.max(4,Math.round(CEIL/s)+1);this.gz=Math.max(4,Math.round(d/s)+1);this.N=this.gx*this.gy*this.gz;this.e0=.06;
    this.cell=[(w-.12)/(this.gx-1),(CEIL-.16)/(this.gy-1),(d-.12)/(this.gz-1)];
    this.E=new Float32Array(this.N*18);this.half=new Uint16Array(this.N*6*4);const t=this.tex=new T.Data3DTexture(this.half,this.gx,this.gy,this.gz*6);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;
    this.P=new Float32Array(this.N*3);for(let i=0;i<this.N;i++){const x=i%this.gx,y=(i/this.gx|0)%this.gy,z=i/(this.gx*this.gy)|0;this.P[i*3]=.06+x*this.cell[0];this.P[i*3+1]=.08+y*this.cell[1];this.P[i*3+2]=.06+z*this.cell[2]}
    this.Q=this.P.slice();this.at=0;this.A=A;this.key='';this.gain=[1,1];this.warm=0;this.hit={x:0,y:0,z:0,a:0,s:0,v:0};this.tmp=new Float32Array(3)}
  color(r,g,b){r=Math.round(r*24);g=Math.round(g*24);b=Math.round(b*24);const k=r<<16|g<<8|b;let i=this.palK.get(k);if(!i){i=this.pal.length;this.pal.push([Math.min(.9,r/24),Math.min(.9,g/24),Math.min(.9,b/24)]);this.palK.set(k,i)}return i}
  splat(G_,o,shell){const a=cloud(o),m=o.matrixWorld.elements,t=o.u.uTint.value,O=this.O,nx=this.nx,ny=this.ny,nz=this.nz,tr=lin(Math.min(1,t.x)),tg=lin(Math.min(1,t.y)),tb=lin(Math.min(1,t.z)),pt=this.o.paint,c=this.tmp;
    for(let i=0;i<a.length;i+=7){const x=a[i],y=a[i+1],z=a[i+2],X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=m[2]*x+m[6]*y+m[10]*z+m[14],u=(X-O[0])/H|0,v=(Y-O[1])/H|0,w=(Z-O[2])/H|0;if(u<0||v<0||w<0||u>=nx||v>=ny||w>=nz||X<O[0]||Y<O[1]||Z<O[2])continue;
      let r=a[i+3],g=a[i+4],b=a[i+5];if(a[i+6]){r*=tr;g*=tg;b*=tb}if(shell&&pt&&pt(X,Y,Z,c)!==0){r=lin(c[0]);g=lin(c[1]);b=lin(c[2])}G_[(w*ny+v)*nx+u]=this.color(r,g,b)}}
  // what stands still is written once; what moves, whenever it moves
  build(still){this.still=new Set(still);this.S.fill(0);for(const o of still)if(o.visible||o.u.uCut.value<90)this.splat(this.S,o,!!o.M.m.defines.SHELL);this.key=''}
  refresh(moving,all=true){if(!all&&this.todo){const t=performance.now();while(this.todo.length&&performance.now()-t<.5){const o=this.todo.pop();if(this.seen(o))this.splat(this.W,o)}if(!this.todo.length){this.todo=null;const v=this.V;this.V=this.W;this.W=v;this.place()}return true}
    let k='';for(const o of moving){if(!this.seen(o))continue;const e=o.matrixWorld.elements;k+=(e[12]*40|0)+','+(e[13]*40|0)+','+(e[14]*40|0)+','+(e[0]*16|0)+','+(e[8]*16|0)+';'}if(k===this.key)return false;this.key=k;if(!all){(this.W||=new Uint16Array(this.S.length)).set(this.S);this.todo=[...moving];return true}this.todo=null;this.V.set(this.S);for(const o of moving)if(this.seen(o))this.splat(this.V,o);this.place();return true}
  seen(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
  solid(x,y,z){const u=(x-this.O[0])/H|0,v=(y-this.O[1])/H|0,w=(z-this.O[2])/H|0;return this.V[(w*this.ny+v)*this.nx+u]}
  // a probe that finds itself inside a mattress steps out of it
  place(){const P=this.P,Q=this.Q;for(let i=0;i<this.N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let X=x,Y=y,Z=z;if(this.solid(x,y,z)){let ok=0;for(let r=1;r<4&&!ok;r++)for(const[a,b,c]of[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]]){const p=x+a*r*H,q=y+b*r*H,s=z+c*r*H;if(p<.03||p>this.A.w-.03||s<.03||s>this.A.h1-.03||q<.03||q>CEIL-.03||this.solid(p,q,s))continue;X=p;Y=q;Z=s;ok=1;break}}Q[i*3]=X;Q[i*3+1]=Y;Q[i*3+2]=Z}}
  // walk a ray through the cubes: 0 it left the flat, otherwise the colour number of what it met
  cast(x,y,z,dx,dy,dz,max=99){const O=this.O,nx=this.nx,ny=this.ny,nz=this.nz,V=this.V,h=this.hit;let px=(x-O[0])/H,py=(y-O[1])/H,pz=(z-O[2])/H,u=px|0,v=py|0,w=pz|0;const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1,ix=Math.abs(1/(dx||1e-9)),iy=Math.abs(1/(dy||1e-9)),iz=Math.abs(1/(dz||1e-9));let tx=(dx>0?u+1-px:px-u)*ix,ty=(dy>0?v+1-py:py-v)*iy,tz=(dz>0?w+1-pz:pz-w)*iz,t=0,a=0;const lim=max/H,cy=((CEIL-O[1])/H)|0;
    for(;;){if(tx<ty&&tx<tz){t=tx;tx+=ix;u+=sx;a=0}else if(ty<tz){t=ty;ty+=iy;v+=sy;a=1}else{t=tz;tz+=iz;w+=sz;a=2}
      if(t>lim)return 0;if(u<0||w<0||u>=nx||w>=nz||v<0)return 0;
      if(v>=cy){const X=x+dx*t*H,Z=z+dz*t*H;{const F=G.uFlat.value,N=G.uNot.value;if(X>F.x+.1||Z>F.y+.1||(X>N.x&&Z<N.y))return 0}h.x=X;h.y=CEIL;h.z=Z;h.a=1;h.s=1;return-1}
      const c=V[(w*ny+v)*nx+u];if(c){h.x=x+dx*t*H;h.y=y+dy*t*H;h.z=z+dz*t*H;h.a=a;h.s=a===0?sx:a===1?sy:sz;return c}}}
  sample(x,y,z,k,out){const c=this.cell,gx=this.gx,gy=this.gy,gz=this.gz;let u=(x-.06)/c[0],v=(y-.08)/c[1],w=(z-.06)/c[2];u=u<0?0:u>gx-1.001?gx-1.001:u;v=v<0?0:v>gy-1.001?gy-1.001:v;w=w<0?0:w>gz-1.001?gz-1.001:w;const i=u|0,j=v|0,l=w|0;u-=i;v-=j;w-=l;let r=0,g=0,b=0;const E=this.E;
    for(let q=0;q<8;q++){const a=q&1,d=q>>1&1,e=q>>2,f=(a?u:1-u)*(d?v:1-v)*(e?w:1-w),n=(((l+e)*gy+j+d)*gx+i+a)*18+k*3;r+=E[n]*f;g+=E[n+1]*f;b+=E[n+2]*f}out[0]=r;out[1]=g;out[2]=b}
  step(ms=1.1){const t0=performance.now(),E=this.E,Q=this.Q,sd=G.sunDir.value,sc=G.sunCol.value,sk=G.skyCol.value,U=G.uWin.value,lp=G.lampPos.value,lk=.35,lc=G.lampCol.value,bp=G.bulbPos.value,bc=G.bulbCol.value,os=G.outSky.value,og=G.outGnd.value,F=G.uFlat.value,roof=G.roofL.value;
    const wx=(U.x+U.y)/2,wy=(U.z+U.w)/2,wa=(U.y-U.x)*(U.w-U.z),sun=sc.x>.02&&sd.y>.01,lamp=lc.x>.001,bulb=bc.x>.001,k=this.warm<2?0:.55,o=this.tmp,h=this.hit,r6=new Float32Array(18),gx=this.gx,gy=this.gy,gz=this.gz;let n=0;
    do{for(let rep=0;rep<12;rep++){const i=this.at;r6.fill(0);const px=Q[i*3],py=Q[i*3+1],pz=Q[i*3+2];
      for(let q=0;q<RAYS;q++){const dx=D[q*3],dy=D[q*3+1],dz=D[q*3+2],c=this.cast(px,py,pz,dx,dy,dz);let R=0,Gg=0,B=0;
        if(c===0){const out=px>F.x+.1||pz>F.y+.1?1:0;if(out){const u=dy*.5+.5;R=(og.x+(os.x-og.x)*u)*out;Gg=(og.y+(os.y-og.y)*u)*out;B=(og.z+(os.z-og.z)*u)*out}}
        else{const X=h.x,Y=h.y,Z=h.z,a=h.a,s=-h.s,nx=a===0?s:0,ny=a===1?s:0,nz=a===2?s:0,al=c<0?[.80,.78,.73]:this.pal[c],ag=(al[0]*.3+al[1]*.59+al[2]*.11)*.38;const ex=X+nx*.07,ey=Y+ny*.07,ez=Z+nz*.07;
          this.sample(ex+nx*.08,ey+ny*.08,ez+nz*.08,a*2+(s<0?1:0),o);R=o[0];Gg=o[1];B=o[2];
          if(sun){const nl=nx*sd.x+ny*sd.y+nz*sd.z;if(nl>.02&&this.cast(ex,ey,ez,sd.x,sd.y,sd.z)===0){R+=sc.x*nl;Gg+=sc.y*nl;B+=sc.z*nl}}
          if(Z<F.z+.1&&Z>-.05&&X<F.w){const vx=wx-X,vy=wy-Y,vz=-.05-Z,d2=vx*vx+vy*vy+vz*vz,d=Math.sqrt(d2),c1=(nx*vx+ny*vy+nz*vz)/d,c2=-vz/d;if(c1>.02&&c2>.02&&this.cast(ex,ey,ez,vx/d,vy/d,vz/d,d-.16)===0){const e=wa*c1*c2/(3.1416*d2+wa);R+=sk.x*e;Gg+=sk.y*e;B+=sk.z*e}}
          if(lamp){const vx=lp.x-X,vy=lp.y-Y,vz=lp.z-Z,d2=vx*vx+vy*vy+vz*vz,d=Math.sqrt(d2),c1=(nx*vx+ny*vy+nz*vz)/d;if(c1>.02&&d<5){const e=lk*c1/(d2+.05);R+=lc.x*e;Gg+=lc.y*e;B+=lc.z*e}}
          if(bulb&&(Z>F.z||X>F.w)){const vx=bp.x-X,vy=bp.y-Y,vz=bp.z-Z,d2=vx*vx+vy*vy+vz*vz,c1=(nx*vx+ny*vy+nz*vz)/Math.sqrt(d2);if(c1>.02){const e=.5*c1/(d2*.35+.6);R+=bc.x*e;Gg+=bc.y*e;B+=bc.z*e}}
          R*=al[0]*.62+ag;Gg*=al[1]*.62+ag;B*=al[2]*.62+ag;
          if(c<0&&(Z>F.z||X>F.w)){const ha=G.hallAmb.value;R+=ha.x*.9;Gg+=ha.y*.9;B+=ha.z*.9} // the hall is lit by rooms we never see
        }
        for(let m=0;m<6;m++){const w=WT[q*6+m];if(w){r6[m*3]+=R*w;r6[m*3+1]+=Gg*w;r6[m*3+2]+=B*w}}}
      const b=i*18,x=i%gx,yz=i/gx|0;for(let m=0;m<6;m++){const e=b+m*3;for(let c=0;c<3;c++)E[e+c]=E[e+c]*k+r6[m*3+c]*(1-k);const t=((m*gz*gy+yz)*gx+x)*4;this.half[t]=HF(Math.min(60,E[e]));this.half[t+1]=HF(Math.min(60,E[e+1]));this.half[t+2]=HF(Math.min(60,E[e+2]))}
      if(++this.at>=this.N){this.at=0;this.warm++;this.level()}n++}}while(performance.now()-t0<ms);
    this.tex.needsUpdate=true;return n}
  // the painter decides how bright the hour is, the bouncing decides where that light goes
  level(){const E=this.E,F=G.uFlat.value,m=[0,0],c=[0,0];for(let i=0;i<this.N;i++){const y=this.P[i*3+1],s=this.P[i*3+2]>F.z||this.P[i*3]>F.w?1:0;if(y<.35||y>1.9)continue;let l=0;for(let k=0;k<6;k++){const e=i*18+k*3;l+=E[e]*.3+E[e+1]*.59+E[e+2]*.11}m[s]+=l/6;c[s]++}
    const L=v=>v.x*.3+v.y*.59+v.z*.11,want=[(L(G.ambUp.value)+L(G.ambDn.value))/2,L(G.hallAmb.value)*.9];for(const s of[0,1])this.want=want,this.goal=this.goal||[1,1],this.goal[s]=c[s]?Math.min(12,want[s]/Math.max(.004,m[s]/c[s])):1;if(this.warm<=3)this.gain=[...this.goal]}
  apply(dt){for(const s of[0,1])this.gain[s]+=((this.goal?.[s]??1)-this.gain[s])*(1-Math.exp(-dt*3));G.tGI.value=this.tex;G.giN.value.set(this.gx,this.gy,this.gz);G.giC.value.set(1/this.cell[0],1/this.cell[1],1/this.cell[2]);G.giG.value.set(this.gain[0],this.gain[1]);G.giOn.value=1}
  dispose(){this.tex.dispose();G.giOn.value=0}
}
