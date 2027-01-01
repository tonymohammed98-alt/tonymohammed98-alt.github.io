// Controller, keyboard or thumbs: whatever was touched last decides which buttons the game shows.
const dead=v=>{const a=Math.abs(v);return a<.16?0:Math.sign(v)*Math.min(1,(a-.16)/.80)};
export class Input{
  constructor(){this.move={x:0,y:0};this.look={x:0,y:0};this.kind='key';this.pad=null;this.edge=new Set;this.held=new Set;this.keys=new Set;this.prev={};this.touch={x:0,y:0,lx:0,ly:0};this.on=null;
    const K=this.map={KeyE:'act',Space:'act',Enter:'act',KeyF:'turn',KeyR:'lift',KeyQ:'turnL',KeyX:'turn',KeyC:'zoom',KeyT:'call',Escape:'pause',KeyP:'pause',KeyV:'jump',ShiftLeft:'jump',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
    addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault();if(e.repeat)return;this.use('key');this.keys.add(e.code);if(K[e.code])this.press(K[e.code]);this.any?.()});
    addEventListener('keyup',e=>{this.keys.delete(e.code);if(K[e.code])this.held.delete(K[e.code])});
    addEventListener('blur',()=>{this.keys.clear();this.held.clear()});
    addEventListener('gamepadconnected',e=>{this.padName(e.gamepad);this.use('pad')});addEventListener('gamepaddisconnected',()=>{if(this.kind==='pad'){this.use('key');this.lost?.()}});
  }
  padName(p){const s=(p.id||'').toLowerCase();this.ps=/054c|sony|dualshock|dualsense|playstation|wireless controller/.test(s);this.nin=/057e|nintendo|joy-con|pro controller/.test(s)}
  use(k){if(this.kind!==k){this.kind=k;this.changed?.(k)}}
  press(b){this.edge.add(b);this.held.add(b)}
  hit(b){return this.edge.has(b)}
  poll(dt){
    const M=this.move,L=this.look,k=this.keys;M.x=(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0);M.y=(k.has('KeyS')||k.has('ArrowDown')?1:0)-(k.has('KeyW')||k.has('ArrowUp')?1:0);L.x=(k.has('KeyL')?1:0)-(k.has('KeyJ')?1:0);L.y=(k.has('KeyK')?1:0)-(k.has('KeyI')?1:0);
    const m=Math.hypot(M.x,M.y);if(m>1){M.x/=m;M.y/=m}
    if(this.touch.x||this.touch.y){M.x=this.touch.x;M.y=this.touch.y}
    let ps=[];try{ps=navigator.getGamepads?.()||[]}catch{}
    let p=null;for(const g of ps)if(g&&g.connected&&(g.mapping==='standard'||g.buttons.length>=12)){p=g;break}this.pad=p;
    if(p){const a=p.axes,x=dead(a[0]||0),y=dead(a[1]||0),X=dead(a[2]||0),Y=dead(a[3]||0);if(x||y||X||Y){if(this.kind!=='pad'){this.padName(p);this.use('pad')}}if(x||y){M.x=x;M.y=y}if(X||Y){L.x=X;L.y=Y}
      const MAP=['act','jump','turn','call','turnL','turn','turnL','turn','zoom','pause','zoom','zoom','up','down','left','right'];MAP[2]='lift';
      p.buttons.forEach((b,i)=>{const on=b.pressed||b.value>.5,was=this.prev[i],n=MAP[i];if(!n)return;if(on&&!was){if(this.kind!=='pad'){this.padName(p);this.use('pad')}this.press(n);this.any?.()}else if(!on&&was)this.held.delete(n);this.prev[i]=on});}
  }
  end(){this.edge.clear()}
  rumble(strong,weak,ms){if(this.quiet)return;const p=this.pad;if(p&&this.kind==='pad'){try{const v=p.vibrationActuator;if(v?.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,strong),weakMagnitude:Math.min(1,weak)})?.catch?.(()=>{});else p.hapticActuators?.[0]?.pulse?.(Math.max(strong,weak),ms)}catch{}}
    else if(this.kind==='touch'){try{navigator.vibrate?.(Math.round(Math.min(40,ms*.25*(strong+weak))))}catch{}}}
  // name of a button as it is printed on what the player holds
  label(b){if(this.kind==='pad'){const P=this.ps?{act:'✕',lift:'□',call:'△',jump:'○',turn:'R1',turnL:'L1',zoom:'R3',pause:'OPTIONS'}:this.nin?{act:'B',lift:'Y',call:'X',jump:'A',turn:'R',turnL:'L',zoom:'R3',pause:'+'}:{act:'A',lift:'X',call:'Y',jump:'B',turn:'RB',turnL:'LB',zoom:'RS',pause:'☰'};return P[b]||''}
    return{act:'E',lift:'R',call:'T',jump:'V',turn:'F',turnL:'Q',zoom:'C',pause:'Esc'}[b]||''}
}
// thumb stick and buttons drawn by the page
export function bindTouch(inp,el){
  const st=el.stick,kn=el.knob,R=46;let id=null,ox=0,oy=0;
  const zone=el.zone;zone.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;inp.use('touch');inp.any?.();if(e.clientX<innerWidth*.5&&id===null&&!el.noStick?.()){id=e.pointerId;ox=e.clientX;oy=e.clientY;st.style.left=ox+'px';st.style.top=oy+'px';st.classList.add('on');zone.setPointerCapture(id)}else if(look===null){look=e.pointerId;lx=e.clientX;ly=e.clientY;zone.setPointerCapture(look)}});
  let look=null,lx=0,ly=0,pinch=null;
  zone.addEventListener('pointermove',e=>{if(e.pointerId===id){let x=e.clientX-ox,y=e.clientY-oy,d=Math.hypot(x,y);if(d>R){ox+=x*(1-R/d);oy+=y*(1-R/d);st.style.left=ox+'px';st.style.top=oy+'px';x*=R/d;y*=R/d;d=R}kn.style.transform=`translate(${x}px,${y}px)`;const k=Math.max(0,(d/R-.12)/.88);inp.touch.x=d?x/d*k:0;inp.touch.y=d?y/d*k:0}else if(e.pointerId===look){inp.touch.lx+=e.clientX-lx;inp.touch.ly+=e.clientY-ly;lx=e.clientX;ly=e.clientY}});
  const up=e=>{if(e.pointerId===id){id=null;inp.touch.x=inp.touch.y=0;kn.style.transform='';st.classList.remove('on')}if(e.pointerId===look)look=null};zone.addEventListener('pointerup',up);zone.addEventListener('pointercancel',up);
  // mouse: drag to turn the view, wheel to come closer
  let md=false;zone.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){md=true;zone.setPointerCapture(e.pointerId);inp.any?.()}});zone.addEventListener('pointermove',e=>{if(md&&e.pointerType==='mouse'){inp.touch.lx+=e.movementX*.9;inp.touch.ly+=e.movementY*.9}});zone.addEventListener('pointerup',()=>md=false);zone.addEventListener('wheel',e=>{inp.wheel=(inp.wheel||0)+Math.sign(e.deltaY);e.preventDefault()},{passive:false});
  for(const b of el.buttons){const n=b.dataset.b;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse')inp.use('touch');inp.press(n);b.classList.add('down');inp.any?.()});const u=()=>{inp.held.delete(n);b.classList.remove('down')};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u)}
}
