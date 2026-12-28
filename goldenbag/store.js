/* Golden Bag, new store: catalogue, cart, favourites, language. Built by MT Bokra by Mohamed Tony.
   Reads the shop's live catalogue (the same one its admin page edits) and never writes to it.
   A finished order is added to the shop's orders list, the same way the current store does it. */
(function(){
const API='https://gokpaapkrkiwdsrlmfhm.supabase.co', KEY='sb_publishable_0L8eWw9hD-6kWw-2SkUEZg_obIc-Ndu';
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SEED=window.GB_DEFAULT, LOOK=window.GB_LOOK, seedById=Object.fromEntries(SEED.products.map(p=>[p.id,p]));
const CATS={handbag:['هاند باج','Handbags'],crossbody:['كروس','Crossbody'],shoulder:['شولدر','Shoulder'],tote:['توت','Totes'],mini:['ميني','Mini'],clutch:['كلاتش','Clutches'],set:['أطقم','Sets'],acc:['إكسسوارات','Accessories']};
const BADGE={new:['جديد','New'],best:['مطلوبة','Popular'],set:['طقم','Set'],sale:['عرض','Offer'],soon:['قريبًا','Coming soon']};
const q=new URLSearchParams(location.search);
try{if(q.has('test'))sessionStorage.setItem('gbn_test',q.get('test')==='0'?'':'1')}catch(e){}
/* same content, whatever order the fields come in */
const same=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().filter(x=>v[x]!==null&&v[x]!=='').map(x=>[x,v[x]])):v);
const S={
 lang:read('gbn_lang','ar')==='en'?'en':'ar', CATS, BADGE,
 test:(()=>{try{return !!sessionStorage.getItem('gbn_test')}catch(e){return false}})(),
 data:read('gbn_data',null)||SEED,
 T(ar,en){return S.lang==='en'&&en?en:ar},
 esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
 money(n){const v=Number(n).toLocaleString('en-US');return S.lang==='en'?'EGP '+v:v+' ج.م'},
 /* the sample view (?test=1) writes to MT Bokra; the shop's own link writes to the shop */
 wa(text){return 'https://wa.me/'+(S.test?'201008702744':String(S.data.settings.whatsapp).replace(/\D/g,''))+'?text='+encodeURIComponent((S.test?S.T('من المتجر التجريبي على موقع MT Bokra:','From the sample store on the MT Bokra website:')+'\n':'')+text)},
 products(){return S.data.products.filter(p=>!p.hidden).map(S.view)},
 product(id){const p=S.data.products.find(x=>x.id===id);return p&&S.view(p)},
 /* one product, ready to show */
 view(p){
  const l=LOOK[p.id]||{}, seed=seedById[p.id], same=seed&&seed.img===p.img, name=seed&&seed.name!==p.name?null:l.en;
  const src=same?`img/${p.id}.webp`:(/^(data:|https?:)/.test(p.img)?p.img:'../gold1/'+p.img);
  const ownText=!seed||seed.desc!==p.desc;
  return {id:p.id,raw:p,cat:p.cat,catName:S.T(...(CATS[p.cat]||['',''])),
   name:S.T(p.name,p.en||name),nameAr:p.name,nameEn:p.en||l.en||'',
   desc:ownText?S.T(p.desc||'',p.descEn):S.T(l.d||p.desc,p.descEn||l.dEn),
   price:p.price||null,old:p.old&&p.price&&p.old>p.price?p.old:null,sold:!!p.soldout,badge:p.badge,featured:!!p.featured,
   code:p.code,size:p.size,material:p.material,colorsText:p.colors,
   photo:src,cut:same&&l.cut?{src:`img/${p.id}-cut.webp`,s:`img/${p.id}-cut-s.webp`,w:l.cut[0],h:l.cut[1],z:l.z||.8}:null,
   colors:p.tone&&p.tone.length?p.tone:l.c&&same?l.c:guess(p.name),url:seed?`bag/${p.id}.html`:`bag.html?id=${encodeURIComponent(p.id)}`}},
 bundles(){return (S.data.bundles||[]).filter(b=>b.active).map(b=>{const m=/p\d+/.exec(b.img||'');return {id:'bundle:'+b.id,name:S.T(b.title,BUN[b.id]&&BUN[b.id][0]),items:S.T(b.items,BUN[b.id]&&BUN[b.id][1]),price:b.price||null,photo:/^(data:|https?:)/.test(b.img)?b.img:m&&LOOK[m[0]]?`img/${m[0]}.webp`:'../gold1/'+b.img,raw:b,nameAr:'طقم: '+b.title}})},
 /* offers the shop typed itself; the sample offers the first site shipped with are not confirmed, so they stay out */
 offers(){const s=new Set(SEED.offers.map(o=>o.title+o.text));return (S.data.offers||[]).filter(o=>o.active&&!s.has(o.title+o.text))},
 cart:()=>read('gbn_cart',[]), saveCart(c){write('gbn_cart',c);document.dispatchEvent(new Event('cart'))},
 add(id,n=1){const c=S.cart(),i=c.find(x=>x.id===id);i?i.q=Math.min(20,i.q+n):c.push({id,q:n});S.saveCart(c)},
 item(i){if(i.id.startsWith('bundle:')){const b=S.bundles().find(x=>x.id===i.id);return b&&{...b,url:'index.html#sets',rawImg:b.raw.img}}const p=S.product(i.id);return p&&{...p,rawImg:p.raw.img}},
 count(){return S.cart().reduce((s,i)=>s+(S.item(i)?i.q:0),0)},
 favs:()=>read('gbn_favs',[]), toggleFav(id){const f=S.favs();write('gbn_favs',f.includes(id)?f.filter(x=>x!==id):[...f,id]);document.dispatchEvent(new Event('cart'));return !f.includes(id)},
 seen:()=>read('gbn_seen',[]), see(id){write('gbn_seen',[id,...S.seen().filter(x=>x!==id)].slice(0,9))},
 setLang(l){write('gbn_lang',l);location.reload()},
 read,write,
 async refresh(){
  try{const at=+sessionStorage.getItem('gbn_at')||0;if(Date.now()-at<12e4)return false;
   const r=await fetch(API+'/rest/v1/store_data?id=eq.1&select=data',{headers:{apikey:KEY}});if(!r.ok)return false;
   const d=(await r.json())[0];if(!d||!d.data||!Array.isArray(d.data.products))return false;
   sessionStorage.setItem('gbn_at',Date.now());const was=same(S.data);
   S.data={...d.data,settings:{...SEED.settings,...d.data.settings}};const changed=same(S.data)!==was;write('gbn_data',S.data);return changed}catch(e){return false}},
 sendOrder(o){if(S.test)return Promise.resolve('test');return fetch(API+'/rest/v1/orders',{method:'POST',keepalive:true,headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(o)}).then(r=>r.ok).catch(()=>false)}
};
const BUN={b1:['Bag and wallet set','Bag, wallet in the same colour and a crossbody strap'],b2:['Shoulder bag and pouch set','Shoulder bag and a small pouch in the same pattern'],b3:['Handbag and wallet set','Handbag, wallet and strap']};
/* colour from a new product's Arabic name, so bags the shop adds later join the colour filter and the outfit picks */
const WORDS={black:/سود|اسود/,white:/بيضا|ابيض|اوف ?وايت/,cream:/كريم/,beige:/بيج|نود/,camel:/كاميل|جملي|هافان|تان/,brown:/بني|بنيه/,red:/نبيتي|حمرا|احمر/,pink:/بينك|وردي|روز/,blue:/لبني|سماوي|ازرق/,navy:/كحلي/,green:/خضرا|اخضر|زيتي|بترولي/,grey:/رمادي|جراي|فضي/};
S.norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/اء\b|اء(?=\s|$)/g,'ا').trim();
function guess(n){const t=S.norm(n);return Object.keys(WORDS).filter(k=>WORDS[k].test(t))}
S.guess=guess;
/* bags that suit an outfit colour: best colour first, one of each before a second */
S.suits=(wear,onlyCut)=>{const go=(window.GB_WEAR[wear]||{go:[]}).go,all=S.products().filter(p=>!p.sold&&(!onlyCut||p.cut));
 const by=go.map(c=>all.filter(p=>p.colors[0]===c)),out=[];for(let r=0;by.some(l=>l[r]);r++)by.forEach(l=>l[r]&&out.push(l[r]));return out};
document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='en'?'ltr':'rtl';
window.S=S;
})();
