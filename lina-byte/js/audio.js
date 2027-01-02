// The band. Every brother brings his instrument when his wish comes true.
const CHORD={Dm:[50,53,57],Gm:[55,58,62],A:[57,61,64],Bb:[58,62,65],F:[53,57,60],C:[60,64,67]},ROOT={Dm:38,Gm:43,A:45,Bb:46,F:41,C:48};
const BARS=['Dm','Dm','A','Dm','Dm','Gm','A','Dm','F','Bb','F','C','F','Gm','A','Dm'];
// melody: [step in eighths, note, length]
const M=(s=>{const o=[];let t=0;for(const x of s.split(' ')){const[a,l]=x.split(',');if(a!=='r')o.push([t,+a,+l]);t+=+l}return o})('69,1 70,1 69,1 67,1 65,2 67,2 69,3 67,1 65,1 64,1 62,2 64,1 65,1 67,1 65,1 64,2 61,2 62,6 r,2 69,1 70,1 69,1 67,1 65,2 69,2 74,3 72,1 70,1 69,1 67,2 65,1 67,1 69,1 67,1 65,1 64,1 61,2 62,6 r,2 72,2 69,1 70,1 72,2 74,2 70,1 69,1 67,2 69,2 65,2 67,1 69,1 70,2 69,1 67,1 65,2 67,6 r,2 72,2 69,1 70,1 72,2 77,2 74,1 72,1 70,2 69,2 67,2 65,1 64,1 65,1 67,1 69,1 67,1 64,1 61,1 62,7 r,1');
const BPM=98,LEN=128;let E8=60/BPM/2;
// morning in maqam Rast: the third and the seventh sit between the keys of a piano
const tune=(s,n=128)=>{const o=[];let t=0;for(const x of s.split(' ')){const[a,l]=x.split(',');if(a!=='r')o.push([t,+a,+l]);t+=+l}if(t!==n)console.warn('tune',t);return o};
const DAWN=tune('60,1 62,1 63.5,2 65,1 63.5,1 62,2 63.5,1 65,1 67,3 65,1 63.5,2 65,1 67,1 69,2 67,1 65,1 63.5,2 62,1 63.5,1 62,1 60,5 67,1 67,1 69,1 70.5,1 72,2 70.5,1 69,1 67,3 69,1 67,1 65,1 63.5,2 65,1 63.5,1 65,1 67,1 65,1 63.5,1 62,2 60,6 r,2 72,2 74,1 72,1 70.5,2 69,2 70.5,1 72,1 70.5,1 69,1 67,4 69,1 70.5,1 69,1 67,1 65,2 67,2 63.5,2 65,1 67,1 67,4 72,2 70.5,1 69,1 67,2 65,1 63.5,1 65,2 67,1 65,1 63.5,2 62,2 63.5,1 62,1 60,1 62,1 63.5,1 65,1 63.5,1 62,1 60,7 r,1'),
 DB=['C','G','F','C','C','G','G','C','C','G','F','C','C','F','G','C'],DR={C:36,G:43,F:41},D5={C:[60,67,72],G:[62,67,74],F:[60,65,72]};
// rain on the roof: D Nahawand, a reed flute over it
const STORM=tune('74,3 72,1 69,4 70,2 69,1 67,1 65,4 67,2 70,2 69,1 67,1 65,2 64,2 61,2 64,4 65,2 69,2 74,3 76,1 77,2 76,1 74,1 72,4 74,2 70,2 67,2 69,1 70,1 69,6 r,2 74,2 77,3 76,1 74,2 76,2 72,2 67,4 69,2 72,2 77,2 76,1 74,1 74,3 69,1 65,4 70,2 69,1 67,1 74,2 70,2 69,2 65,1 67,1 69,4 67,1 65,1 64,2 61,2 64,2 62,7 r,1'),
 SB=['Dm','Bb','Gm','A','Dm','F','Gm','A','Bb','C','F','Dm','Gm','Dm','A','Dm'];
// a waltz from the days of the golden salon: three in a bar, D major, a violin and a music box
const SALON=tune('66,2 69,2 74,2 78,4 76,2 73,2 76,2 79,2 79,4 78,2 76,2 73,2 69,2 71,2 73,2 76,2 74,3 73,1 74,2 69,6 71,2 74,2 79,2 78,2 76,2 74,2 78,4 74,2 75,2 71,2 69,2 67,2 71,2 76,2 73,3 71,1 69,2 74,6 r,2 69,2 r,2',96),
 GB=['D','D','A','A','A','A','D','D','G','G','D','B7','Em','A','D','D'],GC={D:[62,66,69],A:[61,64,67],G:[59,62,67],B7:[63,66,69],Em:[59,64,67]},GR={D:38,A:45,G:43,B7:47,Em:40};
// an old radio on the sideboard: maqam Bayati, a clarinet, all the time in the world
const RADIO=tune('62,3 63.5,1 65,2 63.5,2 62,2 60,2 62,4 65,3 67,1 69,2 67,2 65,2 63.5,1 65,1 63.5,2 62,2 67,3 69,1 70,2 69,2 72,2 70,1 69,1 67,4 69,2 67,1 65,1 63.5,2 65,2 63.5,1 65,1 63.5,1 62,5 69,3 70,1 72,2 74,2 72,2 70,2 69,4 70,3 69,1 67,2 65,2 67,2 69,1 67,1 65,4 67,3 65,1 63.5,2 62,2 65,2 67,1 65,1 63.5,2 65,2 67,1 65,1 63.5,1 65,1 63.5,2 60,2 62,6 r,2'),
 TB=['D','C','F','D','Gm','Bb','F','D','D','Bb','Gm','F','Gm','F','C','D'],TC={D:[50,57,62],C:[48,55,60],F:[53,57,60],Gm:[55,58,62],Bb:[53,58,62]},TR={D:38,C:36,F:41,Gm:43,Bb:46};
// a wedding on a roof: D Hijaz, a reed organ that will not sit down
const ZAFFA=tune('69,1 67,1 66,2 67,1 66,1 63,2 62,3 63,1 66,2 63,1 62,1 69,1 70,1 69,1 67,1 66,2 67,2 66,1 63,1 62,4 r,2 74,2 72,1 70,1 69,2 70,2 69,1 67,1 66,2 67,3 69,1 66,1 67,1 66,1 63,1 62,2 63,2 62,6 r,2 74,1 74,1 r,1 74,1 75,1 74,1 72,2 70,1 72,1 74,2 72,1 70,1 69,2 72,1 72,1 r,1 72,1 74,1 72,1 70,2 69,1 70,1 72,2 70,1 69,1 67,2 66,1 67,1 69,2 70,1 69,1 67,2 69,1 67,1 66,2 67,1 66,1 63,2 62,1 63,1 66,1 67,1 69,2 66,2 62,4 69,1 66,1 62,2'),
 ZB=['D','D','D','D','Gm','D','Cm','D','Gm','Gm','Cm','Gm','D','D','Cm','D'],ZC={D:[50,57,62],Gm:[55,58,62],Cm:[55,60,63]},ZR={D:38,Gm:43,Cm:36};
export class Sound{
  constructor(){this.ready=false;this.vol={music:.8,fx:.9,voice:1};this.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.now={...this.part};this.mode='play';this.step=0;this.next=0;this.last={}}
  start(){ // must be called from a tap or a key
    if(this.c){if(this.c.state!=='running')this.c.resume?.();return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A({latencyHint:'interactive'});try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    const g=v=>{const n=c.createGain();n.gain.value=v;return n};this.out=g(0);const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3;cp.attack.value=.006;cp.release.value=.2;this.out.connect(cp);cp.connect(c.destination);this.out.gain.setTargetAtTime(.95,c.currentTime,.25);
    this.mus=g(this.vol.music);this.fx=g(this.vol.fx);this.vo=g(this.vol.voice);this.duck=g(1);this.mus.connect(this.duck);this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=16000;this.duck.connect(this.lp);this.lp.connect(this.out);this.fx.connect(this.out);this.vo.connect(this.out);
    const L=c.sampleRate*1.5|0,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let y=0;for(let i=0;i<L;i++){const t=i/c.sampleRate;y+=((Math.random()*2-1)-y)*(.55-.3*t);d[i]=y*Math.exp(-t/.28)*(i<300?i/300:1)}}this.rev=c.createConvolver();this.rev.buffer=ir;const rg=g(.9);this.rev.connect(rg);rg.connect(this.lp);this.sendM=g(.26);this.mus.connect(this.sendM);this.sendM.connect(this.rev);this.sendF=g(.10);this.fx.connect(this.sendF);this.sendF.connect(this.rev);this.sendV=g(.05);this.vo.connect(this.sendV);this.sendV.connect(this.rev);
    this.ch={};for(const k in this.part){this.ch[k]=g(0);const p=c.createStereoPanner?.();if(p){p.pan.value={bed:0,oud:-.22,drum:.05,qan:.38,box:-.42,riq:.25}[k];this.ch[k].connect(p);p.connect(this.mus)}else this.ch[k].connect(this.mus)}
    // the street: a soft wide noise
    const nb=c.createBuffer(2,c.sampleRate*4,c.sampleRate);for(let k=0;k<2;k++){const d=nb.getChannelData(k);let y=0;for(let i=0;i<d.length;i++){y=y*.985+(Math.random()*2-1)*.05;d[i]=y*Math.min(1,i/4000,(d.length-i)/4000)}}this.street=g(.0);const s=c.createBufferSource();s.buffer=nb;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=520;s.connect(f);f.connect(this.street);this.street.connect(this.out);s.start();
    this.load();
  }
  // where we are in the bar, so that people can move to it
  beat(){if(!this.ready||this.c.state!=='running')return null;return(this.step-(this.next-this.c.currentTime)/E8)/2}
  async bits(){const[j,x]=await Promise.all([fetch('audio/sounds7.json').then(r=>r.json()),fetch('audio/fx7.mp3').then(r=>r.arrayBuffer())]);(this.more??=[]).push([7,j,[null,x,null]]);if(this.ready)await this.merge()}
  async load(){const J=await(await fetch('audio/sounds.json')).json();this.J=J;this.buf={};await Promise.all(['inst','fx','vo'].map(async k=>{const a=await(this.pre?.[k]||fetch('audio/'+k+'.mp3').then(r=>r.arrayBuffer()));this.buf[k]=await this.decode(a)}));await this.merge();this.ready=true;this.next=this.c.currentTime+.15;this.onready?.()}
  async bank(id){ // the sounds and voices of one flat
    this.song=id;const f={fridge:2,narrow:3,guest:4,grandma:5,roof:6}[id];if(!f||this.has?.[id])return;(this.has??={})[id]=1;const[j,...a]=await Promise.all([fetch(`audio/sounds${f}.json`).then(r=>r.json()),...['inst','fx','vo'].map(k=>fetch(`audio/${k}${f}.mp3`).then(r=>r.arrayBuffer()))]);(this.more??=[]).push([f,j,a]);if(this.ready)await this.merge()}
  async merge(){for(const[f,j,a]of(this.more||[]).splice(0)){await Promise.all(['inst','fx','vo'].map(async(k,i)=>{if(!a[i])return;this.buf[k+f]=await this.decode(a[i]);for(const n in j[k])this.J[k][n]=[...j[k][n],k+f]}));Object.assign(this.J.who,j.who)}}
  async decode(a){const b=await new Promise((ok,no)=>{const p=this.c.decodeAudioData(a.slice(0),ok,no);p?.then?.(ok,no)});
      const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.35|0);let m=0,at=0;for(let i=0;i<n;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);at=i}return{b,o:at/b.sampleRate-(.1+12/44100)}}
  fetchEarly(add){this.pre={};for(const k of['inst','fx','vo'])this.pre[k]=fetch('audio/'+k+'.mp3').then(async r=>{const b=await r.arrayBuffer();add?.(b.byteLength);return b})}
  clip(bank,name,to,{t=0,rate=1,gain=1,pan=0,dur}={}){if(!this.ready)return null;const m=this.J[bank][name],B=m&&this.buf[m[2]||bank];if(!B)return null;const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=B.b;s.playbackRate.value=rate;const at=Math.max(c.currentTime,t||0),d=Math.min(dur||9,m[1]/rate);g.gain.setValueAtTime(gain,at);if(dur&&dur<m[1]/rate){g.gain.setValueAtTime(gain,at+d*.75);g.gain.linearRampToValueAtTime(0,at+d)}s.connect(g);let o=g;if(pan&&c.createStereoPanner){o=c.createStereoPanner();o.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(o)}o.connect(to);s.start(at,Math.max(0,m[0]+B.o),d*rate);s.onended=()=>{g.disconnect();o.disconnect()};return s}
  play(n,o={}){if(!this.ready)return;const t=this.c.currentTime;if(o.gap&&t-(this.last[n]||-9)<o.gap)return;this.last[n]=t;const r=(o.rate||1)*(1+(Math.random()-.5)*(o.vary??.06));this.clip('fx',n,this.fx,{...o,rate:r})}
  say(n){if(!this.ready||!this.J.vo[n])return 0;this.voice?.stop?.();const s=this.voice=this.clip('vo',n,this.vo);const d=this.J.vo[n][1],t=this.c.currentTime;this.duck.gain.cancelScheduledValues(t);this.duck.gain.setTargetAtTime(.42,t,.08);this.duck.gain.setTargetAtTime(1,t+d-.05,.35);return d}
  hush(){try{this.voice?.stop()}catch{}}
  note(p,m,t,g,d){const f={oud:['oud',[50,55,60,65,70,75]],qan:['qan',[62,68,74,80]],box:['box',[74,81,88]],bas:['bas',[38,45]],bow:['bow',[53,62]],acc:['acc',[60,65,70,75]],tea:['tea',[72,79,86]],nay:['nay',[62,67,72,77]],drp:['drp',[74,82,90]],kam:['kam',[62,68,74,80]],piz:['piz',[50,57,64,71]],cla:['cla',[57,62,67,72,77]],miz:['miz',[62,67,72,77]],org:['org',[60,65,70,75]],syn:['syn',[69,76,83]]}[p[0]];let b=f[1][0];for(const x of f[1])if(Math.abs(x-m)<Math.abs(b-m))b=x;this.clip('inst',f[0]+b,this.ch[p[1]],{t,rate:2**((m-b)/12),gain:g,dur:d})}
  seq(){ // called every frame, writes a little ahead
    if(!this.ready)return;const c=this.c,t=c.currentTime;for(const k in this.part){this.now[k]+=(this.part[k]-this.now[k])*.08;this.ch[k].gain.setTargetAtTime(this.part[k],t,.25)}
    if(c.state!=='running')return;if(this.next<t-.3)this.next=t+.05;
    E8=60/(this.song==='fridge'?108:this.song==='narrow'?88:this.song==='guest'?132:this.song==='grandma'?84:this.song==='roof'?106:BPM)/2;const len=this.song==='guest'?96:LEN;this.step%=len;while(this.next<t+.18){this.eighth(this.step,this.next);this.step=(this.step+1)%len;this.next+=E8}
  }
  // breakfast: reeds, tea glasses, a knife on the board
  dawn(s,t){const bar=s>>3,e=s&7,r=DB[bar],P=this.part,hum=()=>(Math.random()-.5)*.012,b2=bar>=8,title=this.mode==='title';
    if(e===0)this.note(['bas','bed'],DR[r],t,.50,1.1);if(e===3)this.note(['bas','bed'],DR[r]+12,t,.20,.4);if(e===6&&bar%2)this.note(['bas','bed'],DR[r]+7,t,.28,.5);
    if(e===0&&!(bar%2))this.note(['bow','bed'],D5[r][0],t,.11,3.0);if(!title&&e%4===2)this.clip('inst','spoon',this.ch.bed,{t:t+hum(),gain:.10+.05*Math.random(),rate:1+Math.random()*.05});
    if(title){for(const[q,n,l]of DAWN)if(q===s){this.note(['tea','bed'],n+12,t+hum(),.36,1.1);if(l>2)this.note(['acc','bed'],n,t,.10,l*E8*1.1)}return}
    if(P.oud<.05&&P.box<.05)for(const[q,n,l]of DAWN)if(q===s&&l>1&&bar%4<2)this.note(['tea','bed'],n+12,t+hum(),.17,1);
    if(P.oud>.02)for(const[q,n,l]of DAWN)if(q===s){if(l===1&&q%2===0)this.note(['acc','oud'],n+2,t-.0,.16,.07);this.note(['acc','oud'],n,t+hum()+(l===1?.0:.03),.42,Math.max(.22,l*E8*.96))}
    if(P.drum>.02){const K={0:['dum',.85],3:['tak',.55],6:['tak',.50]}[e];if(K)this.clip('inst',K[0],this.ch.drum,{t:t+hum()*.5,gain:K[1]*(.9+Math.random()*.2)});else this.clip('inst','ka',this.ch.drum,{t:t+hum(),gain:e%2?.13:.20});if(bar%4===3&&e>=4)this.clip('inst',e%2?'ka':'tak',this.ch.drum,{t:t+.5*E8,gain:.28})}
    if(P.qan>.02){const A=[D5[r][0]+12,D5[r][1]+12,D5[r][2]+12,D5[r][1]+12],q=[0,2,3,5,6].indexOf(e);if(q>=0)this.note(['tea','qan'],A[(q+bar)%4],t+hum(),.24,.9);if(bar%2&&(e===1||e===4||e===7))this.clip('inst','chop',this.ch.qan,{t,gain:.16,rate:.96+Math.random()*.1})}
    if(P.box>.02)for(const[q,n,l]of DAWN)if(q===s&&(l>1||e%2===0))this.note(['box','box'],n+(b2?12:24)>93?n+12:n+(b2?12:24),t+hum(),.30,1.5);
    if(P.riq>.02){this.clip('inst',e%2?'riqs':'riq',this.ch.riq,{t:t+hum()*.5,gain:e%2?.18:e===0?.34:.22});if(e===3||e===6)this.clip('inst','clap',this.ch.riq,{t,gain:b2?.42:.24})}}
  // every wish is a way of playing: a flute up high, keys, a ball, an echo in a mirror, and steps
  storm(s,t){const bar=s>>3,e=s&7,ch=SB[bar],C=CHORD[ch],P=this.part,hum=()=>(Math.random()-.5)*.016,b2=bar>=8,title=this.mode==='title';
    if(e===0)this.note(['bas','bed'],ROOT[ch],t,.48,1.5);if(e===5)this.note(['bas','bed'],ROOT[ch]+(bar%2?7:12),t,.20,.5);if(e===0&&!(bar%2))this.note(['bow','bed'],C[1]>58?C[1]:C[1]+12>67?C[1]:C[1]+12,t,.13,3.2);
    for(const h of[0,.5])if(Math.random()<(title?.26:.17))this.note(['drp','bed'],C[Math.random()*3|0]+(Math.random()<.5?24:36),t+h*E8+hum()*2,.07+.08*Math.random(),.5);
    if(title){for(const[q,n,l]of STORM)if(q===s)this.note(['nay','bed'],n,t+hum(),.30,l*E8*1.1+.12);if(e===2||e===6)this.note(['oud','bed'],C[e===2?1:2],t,.16,.9);return}
    if(P.oud<.05&&P.box<.05)for(const[q,n,l]of STORM)if(q===s&&l>1&&bar%4<2)this.note(['box','bed'],n+12,t+hum(),.15,1.2);
    if(P.oud>.02)for(const[q,n,l]of STORM)if(q===s)this.note(['nay','oud'],n,t+hum()+(l===1?0:.02),.46,l*E8*1.02+.10);
    if(P.qan>.02){const A=[C[0]+12,C[2]+12,C[1]+24,C[2]+12],i=[0,1,3,4,6,7].indexOf(e);if(i>=0)this.note(['qan','qan'],A[(i+bar)%4],t+hum()*.6,(i%2?.17:.25),.35);if(bar%4===3)this.note(['qan','qan'],A[e%4],t+.5*E8,.16,.3)}
    if(P.drum>.02){const K={0:['dum',.82],3:['dum',.45],4:['tak',.50],7:['tak',.30]}[e];if(K)this.clip('inst',K[0],this.ch.drum,{t:t+hum()*.5,gain:K[1]*(.9+Math.random()*.2)});else this.clip('inst','ka',this.ch.drum,{t:t+hum(),gain:.13});if(bar%4===1&&e===5){let d=0,g=.34;for(let i=0;i<6;i++){this.clip('inst','tak',this.ch.drum,{t:t+d*E8,gain:g,rate:1.2});d+=.62*.72**i;g*=.78}}}
    if(P.box>.02)for(const[q,n,l]of STORM){const at=(q+2)%LEN;if(at===s&&(l>1||e%2===0))this.note(['box','box'],n+12,t+hum(),.27,1.5)}
    if(P.riq>.02){const up=bar%2===0,S5=[0,1,2,3,4,5,6,7],K=[62,64,65,67,69,70,72,74],i=up?S5[e]:7-e;if(bar%4<2||b2)this.note(['oud','riq'],K[i],t+hum()*.5,e%2?.15:.24,.45);if(e%2===0)this.clip('inst','riq',this.ch.riq,{t,gain:e%4?.10:.17})}}
  // the waltz. locked away it is only a music box; each wish brings somebody in to dance
  salon(s,t){const bar=s/6|0,e=s%6,ch=GB[bar],C=GC[ch],P=this.part,hum=()=>(Math.random()-.5)*.014,b2=bar>=8,title=this.mode==='title',night=this.mode==='night';
    if(night){if(e===0)this.note(['bow','bed'],C[0]>62?C[0]-12:C[0],t,.07,1.9);for(const[q,n,l]of SALON)if(q===s)this.note(['box','bed'],n+12,t+hum()*1.6,.24,1.9);return}
    if(e===0)this.note(['bas','bed'],bar%2&&ch===GB[bar-1]?GR[ch]+(GR[ch]>43?-5:7):GR[ch],t,.50,.9);if(e===2||e===4){this.note(['piz','bed'],C[e===2?0:1],t+hum(),.20,.6);this.note(['piz','bed'],C[2],t+hum(),.15,.6)}
    if(title){for(const[q,n,l]of SALON)if(q===s){this.note(['box','bed'],n+12,t+hum(),.34,1.6);if(l>2)this.note(['kam','bed'],n,t,.11,l*E8*1.1)}return}
    if(P.oud<.05&&P.box<.05)for(const[q,n,l]of SALON)if(q===s&&bar%4<2)this.note(['box','bed'],n+12,t+hum(),.15,1.2);
    if(P.oud>.02)for(const[q,n,l]of SALON)if(q===s)this.note(['kam','oud'],n,t+hum()+(l===1?0:.015),.40,l*E8*1.04+.08);
    if(P.qan>.02){const A=[C[0]+12,C[1]+12,C[2]+12,C[0]+24,C[2]+12,C[1]+12];this.note(['qan','qan'],A[e],t+hum()*.5,e===0?.27:.18,.5);if(bar%4===3)this.note(['qan','qan'],A[(e+1)%6]+12>93?A[e]:A[(e+1)%6],t+.5*E8,.13,.3)}
    if(P.drum>.02){const K={0:['dum',.80],2:['tak',.42],4:['tak',.48]}[e];if(K)this.clip('inst',K[0],this.ch.drum,{t:t+hum()*.5,gain:K[1]*(.9+Math.random()*.2)});else if(e!==1)this.clip('inst','ka',this.ch.drum,{t:t+hum(),gain:.14});if(bar%4===3&&e>=3)this.clip('inst','ka',this.ch.drum,{t:t+.5*E8,gain:.24})}
    if(P.box>.02){for(const[q,n,l]of SALON)if(q===s&&(l>1||b2)){const m=n+(b2?16:12);this.note(['box','box'],b2?[78,79,81,83,85,86,88,90,91].reduce((a,x)=>Math.abs(x-n-9)<Math.abs(a-n-9)?x:a,78):m,t+hum(),.28,1.5)}if(b2&&(e===2||e===4))this.note(['kam','box'],C[1]+12,t+hum(),.09,.35)}
    if(P.riq>.02){this.clip('inst',e%2?'riqs':'riq',this.ch.riq,{t:t+hum()*.5,gain:e===0?.30:e%2?.14:.20});if(e===0)this.note(['acc','riq'],C[0],t,.16,.5);if(e===2||e===4)this.note(['acc','riq'],C[e===2?1:2],t,.15,.28)}}
  // grandma's radio: a drone and a slow drum; every wish sits down and joins in
  radio(s,t){const bar=s>>3,e=s&7,ch=TB[bar],C=TC[ch],P=this.part,hum=()=>(Math.random()-.5)*.018,b2=bar>=8,title=this.mode==='title',night=this.mode==='night';
    if(night){if(e===0)this.note(['bow','bed'],C[2],t,.07,3.2);for(const[q,n,l]of RADIO)if(q===s&&l>1)this.note(['box','bed'],n+12,t+hum()*1.4,.22,1.9);return}
    if(e===0&&bar%4===0)this.clip('inst','rad',this.ch.bed,{t,gain:.10});
    if(e===0)this.note(['bas','bed'],TR[ch],t,.50,1.6);if(e===5)this.note(['bas','bed'],TR[ch]+(ch==='D'||ch==='C'?7:0),t,.22,.7);if(e===0&&!(bar%2))this.note(['bow','bed'],C[2],t,.10,3.4);
    if(title){for(const[q,n,l]of RADIO)if(q===s)this.note(['cla','bed'],n,t+hum(),.30,l*E8*1.08+.10);if(e===2||e===4||e===6)this.note(['oud','bed'],C[(e>>1)-1]+(e===6?0:0),t+hum(),.16,.9);return}
    if(P.oud<.05&&P.box<.05)for(const[q,n,l]of RADIO)if(q===s&&l>1&&bar%4<2)this.note(['box','bed'],n+12,t+hum(),.13,1.3);
    if(P.oud>.02)for(const[q,n,l]of RADIO)if(q===s){if(l>2)this.note(['cla','oud'],n+(n===63.5?1.5:2),t-.0,.10,.09);this.note(['cla','oud'],n,t+hum()+(l>2?.07:.01),.42,l*E8*1.04+.10)}
    if(P.qan>.02){const A=[C[0]+12,C[1]+12,C[2]+12,C[1]+24,C[2]+12,C[1]+12],i=[0,1,3,4,6,7].indexOf(e);if(i>=0)this.note(['qan','qan'],A[i],t+hum()*.6,i%2?.15:.24,.6);if(bar%4===3&&e>3)for(const h of[0,.5])this.note(['qan','qan'],[74,72,70,69][e-4]+(h?-12:0)+(h?12:0),t+h*E8,.17,.3)}
    if(P.drum>.02){const K={0:['dum',.82],3:['tak',.34],4:['tak',.46],6:['dum',.40]}[e];if(K)this.clip('inst',K[0],this.ch.drum,{t:t+hum()*.5,gain:K[1]*(.9+Math.random()*.2)});else this.clip('inst','ka',this.ch.drum,{t:t+hum(),gain:.13});if(bar%4===3&&e===7)for(const h of[0,.5])this.clip('inst','ka',this.ch.drum,{t:t+h*E8,gain:.26})}
    if(P.box>.02)for(const[q,n,l]of RADIO)if(q===s&&(l>1||b2))this.note(['oud','box'],n+(b2?0:0),t+hum()+.03,.36,Math.max(.5,l*E8*1.4));
    if(P.riq>.02){this.clip('inst',e%2?'riqs':'riq',this.ch.riq,{t:t+hum()*.5,gain:e===0?.30:e%2?.14:.20});for(const[q,n,l]of RADIO)if(b2&&q===s&&l>1)this.note(['box','riq'],n+12,t+hum(),.16,1.2)}}
  // the rain itself, louder when it comes down hard
  rain(v){if(!this.c)return;if(!this.rg_){const c=this.c,b=c.createBuffer(2,c.sampleRate*3,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.16;for(let n=0;n<2600;n++){const i=Math.random()*(d.length-400)|0,f=.10+.25*Math.random(),a=.25+.6*Math.random()**3;for(let j=0;j<220;j++)d[i+j]+=Math.sin(j*f)*Math.exp(-j/32)*a}for(let i=0;i<2000;i++){const u=i/2000;d[i]=d[i]*u+d[d.length-2000+i]*(1-u)}}
      const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=3-2000/c.sampleRate;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=.35;this.rg_=c.createGain();this.rg_.gain.value=0;s.connect(f);f.connect(this.rg_);this.rg_.connect(this.fx);s.start()}
    if(Math.abs((this.rv??-1)-v)<.02)return;this.rv=v;this.rg_.gain.setTargetAtTime(v*.085,this.c.currentTime,.5)}
  // the roof: a slow maqsoum that wants to be a wedding. each wish is somebody who came early; at the feast they all play
  zaffa(s,t){const bar=s>>3,e=s&7,ch=ZB[bar],C=ZC[ch],P=this.part,hum=()=>(Math.random()-.5)*.014,b2=bar>=8,title=this.mode==='title',night=this.mode==='night',party=this.mode==='party';
    if(night){if(e===0&&!(bar%2))this.note(['bow','bed'],C[1],t,.08,4.2);for(const[q,n,l]of ZAFFA)if(q===s&&(l>1||e%4===0))this.note(['box','bed'],n+12,t+hum()*1.6,.24,2);return}
    const on=k=>party||P[k]>.02;
    if(e===0)this.note(['bas','bed'],ZR[ch],t,.52,1.0);if(e===3)this.note(['bas','bed'],ZR[ch]+12,t,.20,.35);if(e===5)this.note(['bas','bed'],ZR[ch]+7,t,.26,.5);if(e===0&&!(bar%2))this.note(['bow','bed'],C[1],t,.10,3.0);
    if(title){for(const[q,n,l]of ZAFFA)if(q===s){this.note(['oud','bed'],n,t+hum(),.40,Math.max(.5,l*E8*1.6));if(l>2)this.note(['org','bed'],n,t,.08,l*E8)}if(e===0||e===4)this.clip('inst','riq',this.ch.bed,{t,gain:.10});return}
    if(!on('oud')&&!on('box'))for(const[q,n,l]of ZAFFA)if(q===s&&l>1&&bar%4<2)this.note(['box','bed'],n+12,t+hum(),.14,1.2);
    const ch_=k=>party?'bed':k;
    if(on('oud'))for(const[q,n,l]of ZAFFA)if(q===s){if(l>1&&q%4===0)this.note(['org',ch_('oud')],n+1,t-.0,.15,.06);this.note(['org',ch_('oud')],n,t+hum()+(l>1?.03:0),.40,Math.max(.16,l*E8*.90))}
    if(on('drum')){const K={0:['dum',.90],1:['tak',.50],3:['tak',.55],4:['dum',.72],6:['tak',.52]}[e];if(K)this.clip('inst',K[0],this.ch[ch_('drum')],{t:t+hum()*.4,gain:K[1]*(.9+Math.random()*.2)});else this.clip('inst','ka',this.ch[ch_('drum')],{t:t+hum(),gain:.16});if(bar%4===3&&e>=5)for(const h of[0,.5])this.clip('inst','ka',this.ch[ch_('drum')],{t:t+h*E8,gain:.30+.09*(e-5)})}
    if(on('qan')){for(const[q,n,l]of ZAFFA)if(q===s&&(b2||party||l>1))this.note(['miz',ch_('qan')],n,t+hum()+.01,party?.22:.17,l*E8*.96);if(e===0||e===3)this.clip('inst','duf',this.ch[ch_('qan')],{t:t+hum()*.5,gain:e?.30:.48});if(party&&e===6)this.clip('inst','duf',this.ch.bed,{t,gain:.34})}
    if(on('box')){if(e===2||e===6)this.clip('inst','clap',this.ch[ch_('box')],{t:t+hum(),gain:b2||party?.46:.28});if(e===7&&bar%2)this.clip('inst','clap',this.ch[ch_('box')],{t,gain:.22});for(const[q,n,l]of ZAFFA)if(q===s&&(l>1||e%2===0))this.note(['box',ch_('box')],n+12,t+hum(),.22,1.2)}
    if(on('riq')){this.clip('inst',e%2?'riqs':'riq',this.ch[ch_('riq')],{t:t+hum()*.5,gain:e===0?.32:e%2?.16:.22});if(e%4===2)this.clip('inst','saga',this.ch[ch_('riq')],{t,gain:.12});const A=[0,2,1,2],hit=[1,3,4,6].indexOf(e);if(hit>=0)this.note(['syn',ch_('riq')],C[A[(hit+bar)%4]]+24,t+hum()*.3,.11,.22);if(b2&&bar%4===3&&e>3)this.note(['syn',ch_('riq')],[86,84,82,81][e-4],t,.13,.2)}}
  eighth(s,t){if(this.song==='roof'){if(this.mode!=='off')this.zaffa(s,t);return}if(this.song==='grandma'){if(this.mode!=='off')this.radio(s,t);return}if(this.song==='guest'){if(this.mode!=='off')this.salon(s,t);return}if(this.song==='narrow'){if(this.mode!=='off')this.storm(s,t);return}if(this.song==='fridge'){if(this.mode!=='off')this.dawn(s,t);return}const bar=s>>3,e=s&7,ch=BARS[bar],C=CHORD[ch],P=this.part,hum=()=>(Math.random()-.5)*.012,b2=bar>=8;
    if(this.mode==='off')return;const night=this.mode==='night',title=this.mode==='title';
    if(night){if(e%4===0)this.note(['box','bed'],C[(s>>2)%3]+24,t+hum(),.20,1.8);if(e===0)this.note(['bow','bed'],C[0]+12>67?C[0]:C[0]+12,t,.10,2.6);for(const[q,n]of M)if(q===s)this.note(['box','bed'],n+12,t+hum(),.30,1.9);return}
    // what is always there
    if(e===0)this.note(['bas','bed'],ROOT[ch],t,.50,1.1);if(e===3||(e===6&&bar%2))this.note(['bas','bed'],ROOT[ch]+(e===6?7:0),t,.30,.6);if(e===0&&!(bar%2))this.note(['bow','bed'],C[1]>58?C[1]-0:C[1]+12>67?C[1]:C[1]+12,t,.13,3.0);
    if(!title&&P.oud<.05&&e===4&&bar%4===1)this.note(['oud','bed'],C[2],t,.25,1.2);
    if(title||P.oud>.02)for(const[q,n,l]of M)if(q===s){this.note(['oud',title?'bed':'oud'],n,t+hum(),title?.42:.62,Math.max(.5,l*E8*1.6));if(l>=3&&!title)for(let k=1;k<Math.min(l,4);k++)this.note(['oud','oud'],n,t+k*E8+hum(),.26,.4)}
    if(title)return;
    if(P.drum>.02){const K={0:['dum',.85],1:['tak',.42],3:['tak',.50],4:['dum',.68],6:['tak',.48]}[e];if(K)this.clip('inst',K[0],this.ch.drum,{t:t+hum()*.5,gain:K[1]*(.9+Math.random()*.2),rate:1+Math.random()*.02});else this.clip('inst','ka',this.ch.drum,{t:t+hum(),gain:.16});if(bar%4===3&&e>=5)for(const h of[0,.5])this.clip('inst','ka',this.ch.drum,{t:t+h*E8,gain:.30+.1*(e-5)})}
    if(P.qan>.02){const A=[C[0]+12,C[1]+12,C[2]+12,C[0]+24];if(bar%4===3){if(e%1===0)this.note(['qan','qan'],[86,84,82,81,79,77,76,74][e],t+hum(),.34,.6)}else for(const h of[0,.5]){const i=(e*2+(h?1:0));if([0,3,6,8,10,11,14].includes(i))this.note(['qan','qan'],A[[0,1,2,3,2,1,2][[0,3,6,8,10,11,14].indexOf(i)]],t+h*E8+hum(),.30,.7)}}
    if(P.box>.02){for(const[q,n,l]of M)if(q===s&&(b2||l>1||e%2===0))this.note(['box','box'],n+12>=79?n+12:n+24>93?n+12:n+12,t+hum(),.34,1.6);if(e===7&&bar%2)this.note(['box','box'],C[2]+24,t,.16,1.2)}
    if(P.riq>.02){this.clip('inst',e%2?'riqs':'riq',this.ch.riq,{t:t+hum()*.5,gain:e%2?.20:.34});if(e===2||e===6)this.clip('inst','clap',this.ch.riq,{t,gain:b2?.5:.30})}
  }
  air(day,dt){ // birds by day, crickets at night, now and then a horn far below
    if(!this.ready)return;this.street.gain.setTargetAtTime(day<1.2?.30:.13,this.c.currentTime,1);if(this.song==='narrow'&&day<1.05)return;this.airT=(this.airT??3)-dt;if(this.airT>0)return;const p=(Math.random()-.5)*1.4;if(day<1||this.song==='fridge'||this.song==='narrow'){this.airT=3+Math.random()*6;const n=['bird1','bird2','coo','coo','horn','horn2','bird1'][Math.random()*7|0];this.play(n,{gain:n[0]==='h'?.05:n==='coo'?.13:.10,pan:p,vary:.2})}else{this.airT=.9+Math.random()*.5;this.play('cricket',{gain:.07,pan:p*.4,vary:.02});if(Math.random()<.05)this.play('horn',{gain:.03,pan:p})}}
  pause(v){if(this.c)this.lp.frequency.setTargetAtTime(v?520:16000,this.c.currentTime,.08)}
  volume(k,v){this.vol[k]=v;const n={music:this.mus,fx:this.fx,voice:this.vo}[k];n?.gain.setTargetAtTime(v,this.c.currentTime,.05)}
}
