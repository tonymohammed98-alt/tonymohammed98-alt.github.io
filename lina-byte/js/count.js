// How many people open the game: opens, browsers and rounds, sent to MT Bokra's own counter.
// No names, no addresses, no device details: only a random id kept in this browser. If it fails, the game never knows.
const U='https://dedvynstrtvamdfzkpkd.supabase.co/rest/v1/rpc/lina_hit',K='sb_publishable_A2MYyifGPXEeYAG63-OONQ_3kg_gXuA',ID='lb.count.id',Q='lb.count.q',S='lb.count.s',HALF=18e5;
if(location.hostname==='tonymohammed98-alt.github.io'&&!navigator.webdriver)try{
  const get=(s,k)=>{try{return s.getItem(k)}catch{return null}},set=(s,k,v)=>{try{s.setItem(k,v)}catch{}};
  const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;return[...b].map((x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('')};
  let id=get(localStorage,ID);if(!/^[0-9a-f-]{36}$/.test(id||'')){id=uuid();set(localStorage,ID,id)}
  const icon=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement||navigator.standalone===true;
  let q;try{q=JSON.parse(get(localStorage,Q)||'[]')}catch{}if(!Array.isArray(q))q=[];let busy=0;
  // what could not be sent waits in the browser and goes with the next open
  const send=async()=>{if(busy||!q.length||navigator.onLine===false)return;busy=1;const n=Math.min(q.length,40),now=Date.now();let ok=0;
    try{const r=await fetch(U,{method:'POST',keepalive:true,priority:'low',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({p:id,e:q.slice(0,n).map(x=>({k:x.k,l:x.l,i:x.i,a:Math.max(0,Math.round((now-x.t)/6e4)),t:x.t}))})});ok=r.ok||r.status===400}catch{}
    busy=0;if(ok){q.splice(0,n);set(localStorage,Q,JSON.stringify(q));if(q.length)send()}};
  const hit=(k,l)=>{q.push({k,l,i:icon,t:Math.max(Date.now(),(q.at(-1)?.t||0)+1)});if(q.length>60)q.shift();set(localStorage,Q,JSON.stringify(q));send()};
  // one open: the page starts, or someone comes back to it after half an hour. A refresh is the same open
  const open=()=>{set(sessionStorage,S,Date.now());hit('open')};
  const again=performance.getEntriesByType?.('navigation')[0]?.type==='reload'&&Date.now()-(+get(sessionStorage,S)||0)<HALF;if(again)send();else open();
  let gone=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)gone=Date.now();else if(gone&&Date.now()-gone>HALF){gone=0;open()}});
  addEventListener('online',send);
  // rounds: a flat was started, a day ended in it, and everyone fit
  const look=()=>{const ui=window.ui;if(!ui?.onplay||!ui.game)return setTimeout(look,500);
    const play=ui.onplay,res=ui.result;ui.onplay=async(l,a)=>{const r=await play(l,a);try{if(ui.game.level?.id===l)hit('start',l)}catch{}return r};
    ui.result=function(r){const o=res.call(this,r);try{hit(r.n===5?'win':'end',ui.game.level.id)}catch{}return o}};look();
}catch{}
