/* Golden Bag, new store: what each page does. Built by MT Bokra by Mohamed Tony. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], {T,esc}=S, WEAR=window.GB_WEAR, COL=window.GB_COLORS;
const page=document.body.dataset.page, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const I={heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S4 15.6 4 9.9A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8 2.2c0 5.700-8 10.400-8 10.400z"/></svg>'};
const fabric=(w,size)=>`https://images.unsplash.com/photo-${WEAR[w].ph}?w=${size}&q=70&auto=format&fit=crop`;
const waAsk=p=>S.wa(T(`السلام عليكم، عايزة أعرف سعر وتفاصيل: ${p.nameAr}${p.code?` (كود ${p.code})`:''}`,`Hello, I'd like the price and details of: ${p.name}${p.code?` (code ${p.code})`:''}`)+'\n'+new URL(p.url,document.baseURI).href);
const price=p=>p.price?`<span class="price"><bdi>${S.money(p.price)}</bdi>${p.old?` <s><bdi>${S.money(p.old)}</bdi></s>`:''}</span>`:`<span class="ask">${T('السعر على واتساب','Price on WhatsApp')}</span>`;
let toastT;function toast(html){const t=$('#toast');t.innerHTML=html;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),4200)}

/* ---------- shared: language, header, footer ---------- */
function shell(){
 if(S.lang==='en'){$$('[data-en]').forEach(e=>{e.innerHTML=e.dataset.en});$$('[data-en-label]').forEach(e=>e.setAttribute('aria-label',e.dataset.enLabel));$$('[data-en-ph]').forEach(e=>e.placeholder=e.dataset.enPh);const t=document.body.dataset.titleEn;if(t)document.title=t}
 $$('.lang').forEach(b=>{b.textContent=S.lang==='en'?'عربي':'English';b.lang=S.lang==='en'?'ar':'en';b.onclick=()=>S.setLang(S.lang==='en'?'ar':'en')});
 const s=S.data.settings, hi=S.wa(T('السلام عليكم، عايزة أسأل عن الشنط','Hello, I have a question about your bags'));
 $$('[data-wa]').forEach(a=>{a.href=hi;a.target='_blank';a.rel='noopener';const n=S.test&&a.querySelector('bdi');if(n)n.textContent='0100 870 2744'});
 $$('[data-ig]').forEach(a=>{a.href='https://www.instagram.com/'+s.instagram+'/';a.target='_blank';a.rel='noopener'});
 $$('[data-addr]').forEach(e=>e.textContent=T(s.address,'Americana Plaza, Sheikh Zayed. Opposite Costa Coffee, next to the cinema.'));
 if(S.lang==='en')$$('.map iframe[src*="hl=ar"]').forEach(f=>{f.src=f.src.replace('hl=ar','hl=en');f.title='Map of Americana Plaza, Sheikh Zayed'});
 own(s);
 $$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
 if(S.test&&!$('.testbar')){const b=document.createElement('p');b.className='testbar';b.textContent=T('نموذج من MT Bokra: مفيش طلب هيتسجل، وواتساب هنا بيوصل لـ MT Bokra مش للمحل.','Sample by MT Bokra: no order is saved, and WhatsApp here reaches MT Bokra, not the shop.');document.body.prepend(b)}
 counts();
}
/* wording and customer pictures the shop changes from its admin page; anything left alone keeps the design's own words */
function own(s){
 const seed=window.GB_DEFAULT,D=S.data,en=S.lang==='en',changed=JSON.stringify(D.announcements)!==JSON.stringify(seed.announcements),lines=en?s.noteEn:changed?D.announcements:null;
 if(lines&&lines.length)$$('.note').forEach(n=>{n.innerHTML=lines.slice(0,3).map(l=>`<span>${esc(l)}</span>`).join('')});
 if(page!=='home')return;
 const h=en?s.titleEn:s.titleAr,p=en?s.textEn:s.textAr;if(h)$('#h').textContent=h;if(p)$('#h+p').textContent=p;
 const L=D.reviews||[],ul=$('.said');
 $$('li',ul).forEach(li=>{const b=$('[data-zoom^="img/r"]',li);if(b)li.hidden=!L.includes(b.dataset.zoom.replace('.webp','.jpg'))});
 const more=L.filter(x=>!seed.reviews.includes(x)&&/^(data:image|https:)/.test(x)).slice(0,8),word=T('رسالة عميلة','A customer message');
 let box=$('.shots');if(!box&&more.length){box=document.createElement('div');box.className='shots';ul.after(box)}
 if(box)box.innerHTML=more.map(x=>`<button type="button" data-zoom="${esc(x)}" data-alt="${word}"><img src="${esc(x)}" alt="${word}" loading="lazy"></button>`).join('');
}
function counts(){const n=S.count(),f=S.favs().length;$$('[data-count=cart]').forEach(e=>{e.textContent=n||'';e.hidden=!n});$$('[data-count=fav]').forEach(e=>{e.textContent=f||'';e.hidden=!f})}
document.addEventListener('cart',counts);

/* ---------- product card ---------- */
function card(p,eager){
 const on=S.favs().includes(p.id), b=p.sold?T('خلصت','Sold out'):p.old?T('عرض','Offer'):p.badge&&p.badge!=='set'&&S.BADGE[p.badge]?T(...S.BADGE[p.badge]):'';
 const img=p.cut?`<img class="cut" src="${p.cut.s}" width="${p.cut.w}" height="${p.cut.h}" style="--z:${p.cut.z}" alt="${esc(p.name)}" ${eager?'':'loading="lazy"'}>`:`<img class="ph" src="${esc(p.photo)}" width="523" height="653" alt="${esc(p.name)}" ${eager?'':'loading="lazy"'}>`;
 return `<article class="card${p.sold?' sold':''}"><a class="tile" href="${p.url}" tabindex="-1" aria-hidden="true">${img}${b?`<b class="tag">${b}</b>`:''}</a><button class="fav" type="button" data-fav="${p.id}" aria-pressed="${on}" aria-label="${T('حفظ','Save')} ${esc(p.name)}">${I.heart}</button><div class="info"><h3><a href="${p.url}">${esc(p.name)}</a></h3>${price(p)}</div>${p.sold?`<a class="btn line sm" target="_blank" rel="noopener" href="${waAsk(p)}">${T('بلغوني لما ترجع','Tell me when it is back')}</a>`:`<button class="btn line sm" type="button" data-add="${p.id}">${T('ضيفي للسلة','Add to bag')}</button>`}</article>`}
document.addEventListener('click',e=>{
 const f=e.target.closest('[data-fav]');
 if(f){const on=S.toggleFav(f.dataset.fav);$$(`[data-fav="${f.dataset.fav}"]`).forEach(b=>b.setAttribute('aria-pressed',on));toast(on?`${T('اتحفظت في المفضلة','Saved to favourites')} <a href="shop.html?fav=1">${T('شوفيها','View')}</a>`:T('اتشالت من المفضلة','Removed from favourites'));if(page==='shop'&&shop.fav)shop.draw();return}
 const a=e.target.closest('[data-add]');
 if(a){S.add(a.dataset.add);toast(`${T('اتضافت للسلة','Added to your bag')} <a href="cart.html">${T('شوفي السلة','View bag')}</a>`);return}
 const z=e.target.closest('[data-zoom]');if(z){const d=$('#zoom');$('img',d).src=z.dataset.zoom;$('img',d).alt=z.dataset.alt||'';d.showModal()}
});
$('#zoom')?.addEventListener('click',e=>{if(e.target.tagName!=='IMG')e.currentTarget.close()});

/* ---------- the outfit panel (home and product page) ---------- */
function setCloth(box,wear){
 const w=WEAR[wear], im=new Image();im.alt='';im.className='cloth-img';im.src=fabric(wear,innerWidth>900?1300:800);
 box.style.setProperty('--cloth',w.bg);
 const token=box._t=(box._t||0)+1;
 $$('canvas',box).forEach(c=>c.remove());
 const show=()=>{if(box._t!==token)return;const old=$$('.cloth-img',box);box.append(im);if(!calm&&box._ready)im.classList.add('pull');box._ready=true;setTimeout(()=>old.forEach(o=>o.remove()),650)};
 if(box._ready===undefined){box.append(im);box._ready=true}else{im.decode?im.decode().then(show,()=>{if(box._t===token)$$('.cloth-img',box).forEach(o=>o.remove())}):im.onload=show}
}
const swatches=(on,short)=>Object.entries(WEAR).map(([k,w])=>`<button type="button" class="sw" data-wear="${k}" aria-pressed="${k===on}"><i style="background:${w.bg} url('${fabric(k,140)}') center/cover"></i><span>${T(w.ar,w.en)}</span></button>`).join('');
/* colour of a photo spot -> nearest outfit colour */
function family(r,g,b){
 const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92},[R,G,B]=[f(r),f(g),f(b)],h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
 const x=h((.4124*R+.3576*G+.1805*B)/.95047),y=h(.2126*R+.7152*G+.0722*B),z=h((.0193*R+.1192*G+.9505*B)/1.08883);
 const L=116*y-16,a=500*(x-y),bb=200*(y-z),C=Math.hypot(a,bb),H=(Math.atan2(bb,a)*180/Math.PI+360)%360;
 if(L<20||(L<32&&C<9))return 'black';
 if(C<9)return L>78?'white':'grey';
 if(H>=50&&H<105)return C<26&&L>55?(L>90?'white':'beige'):'camel';
 if(H>=105&&H<235)return 'green';
 if(H>=235&&H<305)return 'denim';
 return L>58?'pink':'red';
}

/* ---------- home ---------- */
const home={
 wear:'denim',i:0,list:[],own:false,
 start(){
  const saved=S.read('gbn_wear',null);if(saved&&WEAR[saved])home.wear=saved;
  $('#sws').innerHTML=swatches(home.wear);home.pick(home.wear,true);
  $('#sws').onclick=e=>{const b=e.target.closest('.sw');if(b)home.pick(b.dataset.wear)};
  $('#next').onclick=()=>home.step(1);$('#prev').onclick=()=>home.step(-1);
  let x0=null;const st=$('#stage');st.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))x0=e.clientX});st.addEventListener('pointerup',e=>{if(x0==null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40)home.step((d>0)===(document.dir==='rtl')?1:-1);else if(home.own)home.sample(e)});
  $('#photo').onchange=e=>{const f=e.target.files[0];if(f)home.photo(f);e.target.value=''};
  home.rest();
 },
 pick(w,first){home.own=false;home.wear=w;home.i=0;home.list=S.suits(w,true);$('#stage').classList.remove('own');
  $$('#sws .sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wear===w));setCloth($('#cloth'),w);if(!first){S.write('gbn_wear',w)}home.show(first)},
 step(d){const n=home.list.length;home.i=(home.i+d+n)%n;home.show()},
 show(first){
  const p=home.list[home.i];if(!p)return;const im=$('#bag');
  const put=()=>{im.src=p.cut.src;im.width=p.cut.w;im.height=p.cut.h;im.alt=p.name;im.style.setProperty('--z',p.cut.z);im.style.setProperty('--ar',p.cut.w/p.cut.h);if(!first&&!calm){im.classList.remove('hang');void im.offsetWidth;im.classList.add('hang')}};
  put();
  $('#label').innerHTML=`<a href="${p.url}"><b>${esc(p.name)}</b>${price(p)}</a>`;
  $('#see').href=p.url;$('#n').textContent=`${home.i+1} / ${home.list.length}`;
  $('#all').href='shop.html?wear='+home.wear;
  $('#all').textContent=T(`كل اللي يليق على ${WEAR[home.wear].ar}`,`All for ${WEAR[home.wear].en.toLowerCase()}`);
  const nx=home.list[(home.i+1)%home.list.length];if(nx&&!first)new Image().src=nx.cut.src;
 },
 async photo(file){
  try{
   const bmp=await createImageBitmap(file),box=$('#cloth'),r=box.getBoundingClientRect(),c=document.createElement('canvas'),k=Math.min(2,1200/r.width);
   c.width=Math.round(r.width*k);c.height=Math.round(r.height*k);const s=Math.max(c.width/bmp.width,c.height/bmp.height),w=bmp.width*s,h=bmp.height*s;
   c.getContext('2d',{willReadFrequently:true}).drawImage(bmp,(c.width-w)/2,(c.height-h)/2,w,h);
   box._t=(box._t||0)+1;$$('.cloth-img,canvas',box).forEach(x=>x.remove());box.append(c);
   home.own=true;home.c=c;$('#stage').classList.add('own');home.read(.5,.62);
  }catch(e){toast(T('الصورة مفتحتش. جربي صورة JPG أو PNG.','That photo did not open. Try a JPG or PNG.'))}
 },
 sample(e){const r=$('#cloth').getBoundingClientRect();home.read((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},
 read(x,y){
  const c=home.c,s=Math.round(c.width*.045),d=c.getContext('2d').getImageData(Math.max(0,x*c.width-s),Math.max(0,y*c.height-s),s*2,s*2).data;
  const ch=[[],[],[]];for(let i=0;i<d.length;i+=16)for(let k=0;k<3;k++)ch[k].push(d[i+k]);
  const [r,g,b]=ch.map(a=>a.sort((m,n)=>m-n)[a.length>>1]),w=family(r,g,b);
  home.wear=w;home.i=0;home.list=S.suits(w,true);$$('#sws .sw').forEach(q=>q.setAttribute('aria-pressed',q.dataset.wear===w));
  const dot=$('#dot');dot.style.cssText=`left:${x*100}%;top:${y*100}%;background:rgb(${r},${g},${b})`;
  $('#hint').textContent=T(`أقرب لون للبسك: ${WEAR[w].ar}. دوسي على أي لون تاني في الصورة.`,`Closest to ${WEAR[w].en.toLowerCase()}. Tap any other colour in the photo.`);
  home.show();
 },
 rest(){
  const all=S.products(),cats=['handbag','crossbody','shoulder','tote','mini','set'];
  const face={handbag:'p74',crossbody:'p110',shoulder:'p39',tote:'p18',mini:'p143',set:'p21'};
  $('#types').innerHTML=cats.filter(c=>all.some(p=>p.cat===c)).map(c=>{const n=all.filter(p=>p.cat===c).length,f=S.product(face[c]),l=f&&f.cut?f:all.find(p=>p.cat===c);return `<a href="shop.html?type=${c}">${l.cut?`<img src="${l.cut.s}" width="${l.cut.w}" height="${l.cut.h}" style="--z:${l.cut.z}" alt="" loading="lazy">`:`<img class="ph" src="${esc(l.photo)}" alt="" loading="lazy">`}<b>${T(...S.CATS[c])}</b><span>${n} ${T(n>10?'موديل':'موديلات',n===1?'style':'styles')}</span></a>`}).join('');
  const fresh=all.filter(p=>!p.sold).sort((a,b)=>score(b)-score(a)).slice(0,8);$('#fresh').innerHTML=fresh.map(p=>card(p)).join('');
  $('#total').textContent=all.length;
  const b=S.bundles();$('#sets').hidden=!b.length;$('#setL').innerHTML=b.map(x=>`<article><img src="${esc(x.photo)}" width="523" height="653" alt="${esc(x.name)}" loading="lazy"><div><h3>${esc(x.name)}</h3><p>${esc(x.items)}</p>${price(x)}<button class="btn line sm" type="button" data-add="${x.id}">${T('ضيفي الطقم للسلة','Add set to bag')}</button></div></article>`).join('');
  const o=S.offers();$('#offers').hidden=!o.length;$('#offL').innerHTML=o.map(x=>`<li><b>${esc(x.title)}</b><span>${esc(x.text)}</span><a target="_blank" rel="noopener" href="${S.wa('السلام عليكم، عايزة أعرف تفاصيل عرض: '+x.title)}">${T('اسألي عن العرض','Ask about it')}</a></li>`).join('');
 }
};
const score=p=>(p.cut?4:0)+(p.badge==='new'?3:0)+(p.featured?2:0)+(p.price?1:0)-(p.sold?20:0);

/* ---------- all bags ---------- */
const shop={
 start(){
  const u=new URLSearchParams(location.search);Object.assign(shop,{q:u.get('q')||'',type:u.get('type')||'',color:u.get('color')||'',wear:WEAR[u.get('wear')]?u.get('wear'):'',sort:u.get('sort')||'',fav:u.get('fav')==='1'});
  $('#q').value=shop.q;$('#sort').value=shop.sort;if(u.has('find'))$('#q').focus();
  $('#q').oninput=()=>{shop.q=$('#q').value;shop.draw()};$('#find').onsubmit=e=>{e.preventDefault();$('#q').blur()};
  $('#sort').onchange=()=>{shop.sort=$('#sort').value;shop.draw()};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-type],[data-color],[data-clear]');if(!b)return;
   if('type' in b.dataset)shop.type=shop.type===b.dataset.type?'':b.dataset.type;
   else if('color' in b.dataset)shop.color=shop.color===b.dataset.color?'':b.dataset.color;
   else if(b.dataset.clear==='all'){Object.assign(shop,{q:'',type:'',color:'',wear:'',fav:false});$('#q').value=''}
   else{shop[b.dataset.clear]=b.dataset.clear==='fav'?false:'';if(b.dataset.clear==='q')$('#q').value=''}
   shop.draw()});
  shop.draw();
 },
 match(p){
  if(shop.type&&p.cat!==shop.type)return false;if(shop.color&&!p.colors.includes(shop.color))return false;if(shop.fav&&!S.favs().includes(p.id))return false;
  if(!shop.q.trim())return true;
  const hay=S.norm([p.nameAr,p.nameEn,p.desc,p.code,...(S.CATS[p.cat]||[]),...p.colors.flatMap(c=>[COL[c][0],COL[c][1]])].join(' ')).replace(/(^|\s)ال/g,'$1');
  return S.norm(shop.q).split(/\s+/).map(w=>w.replace(/^ال(?=..)/,'')).every(w=>hay.includes(w)||hay.includes(w.replace(/[اه]$/,'')));
 },
 draw(){
  const all=S.products(),types=Object.keys(S.CATS).filter(c=>all.some(p=>p.cat===c)),cols=Object.keys(COL).filter(c=>all.some(p=>p.colors.includes(c)));
  $('#typeL').innerHTML=`<button type="button" class="chip" data-type="" aria-pressed="${!shop.type}">${T('الكل','All')}</button>`+types.map(c=>`<button type="button" class="chip" data-type="${c}" aria-pressed="${shop.type===c}">${T(...S.CATS[c])}</button>`).join('');
  $('#colorL').innerHTML=cols.map(c=>`<button type="button" class="dot" data-color="${c}" aria-pressed="${shop.color===c}" title="${T(COL[c][0],COL[c][1])}"><i style="background:${COL[c][2]}"></i><span class="vh">${T(COL[c][0],COL[c][1])}</span></button>`).join('');
  let l=shop.wear?S.suits(shop.wear).filter(shop.match):all.filter(shop.match);
  if(shop.sort==='lo')l=[...l].sort((a,b)=>(a.price||1e9)-(b.price||1e9));else if(shop.sort==='hi')l=[...l].sort((a,b)=>(b.price||0)-(a.price||0));else if(shop.sort==='new')l=[...l].sort((a,b)=>(b.badge==='new')-(a.badge==='new'));else if(!shop.wear)l=[...l].sort((a,b)=>score(b)-score(a));
  const n=l.length;$('#res').textContent=T(n===1?'شنطة واحدة':n===2?'شنطتين':`${n} ${n>10?'شنطة':'شنط'}`,`${n} ${n===1?'bag':'bags'}`);
  $('#h').textContent=shop.fav?T('المفضلة','Favourites'):shop.wear?T(`شنط تليق على ${WEAR[shop.wear].ar}`,`Bags for ${WEAR[shop.wear].en.toLowerCase()}`):shop.type?T(...S.CATS[shop.type]):T('كل الشنط','All bags');
  const on=[shop.fav&&['fav',T('المفضلة','Favourites')],shop.wear&&['wear',T('على لبس ','With ')+T(WEAR[shop.wear].ar,WEAR[shop.wear].en)],shop.color&&['color',T(COL[shop.color][0],COL[shop.color][1])],shop.q.trim()&&['q',esc(shop.q.trim())]].filter(Boolean);
  $('#on').innerHTML=on.map(([k,v])=>`<button type="button" class="chip x" data-clear="${k}" aria-label="${T('شيلي الفلتر','Remove filter')}: ${v}">${v}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>`).join('');
  $('#grid').innerHTML=n?l.map((p,i)=>card(p,i<4)).join(''):`<div class="none"><h2>${shop.fav&&!S.favs().length?T('لسه محفظتيش حاجة','Nothing saved yet'):T('مفيش شنطة بالمواصفات دي','No bag matches that')}</h2><p>${shop.fav&&!S.favs().length?T('دوسي على القلب جنب أي شنطة عشان تلاقيها هنا.','Tap the heart on any bag to find it here.'):T('جربي لون أو نوع تاني، أو اسألينا عنها على واتساب.','Try another colour or type, or ask us on WhatsApp.')}</p><button class="btn" type="button" data-clear="all">${T('شوفي كل الشنط','See all bags')}</button></div>`;
  const u=new URLSearchParams();['q','type','color','wear','sort'].forEach(k=>shop[k]&&u.set(k,shop[k].trim()));if(shop.fav)u.set('fav','1');history.replaceState(null,'',location.pathname+(String(u)?'?'+u:''));
 }
};

/* ---------- one bag ---------- */
const bag={
 start(){
  const id=document.body.dataset.id||new URLSearchParams(location.search).get('id'),p=S.product(id),m=$('#bagpage');
  if(!p||p.raw.hidden){m.innerHTML=`<div class="none"><h1>${T('الشنطة دي مش موجودة دلوقتي','This bag is not available now')}</h1><a class="btn" href="shop.html">${T('شوفي كل الشنط','See all bags')}</a></div>`;return}
  S.see(id);document.title=p.name+' | Golden Bag';
  const own=bag.view=p.cut?'cut':'photo',on=S.favs().includes(id),rows=[[T('الكود','Code'),p.code],[T('المقاس','Size'),S.lang==='en'&&p.size?p.size.replace('سم','cm'):p.size],[T('الخامة','Material'),p.material],[p.colorsText?T('الألوان','Colours'):T('اللون','Colour'),p.colorsText||p.colors.map(c=>T(COL[c][0],COL[c][1])).join(T('، ',', '))]].filter(r=>r[1]);
  const go=p.colors[0]?Object.keys(WEAR).filter(w=>WEAR[w].go.includes(p.colors[0])).sort((a,b)=>WEAR[a].go.indexOf(p.colors[0])-WEAR[b].go.indexOf(p.colors[0])):[];
  const buy=p.sold?`<a class="btn wa" target="_blank" rel="noopener" href="${waAsk(p)}">${T('بلغوني لما ترجع','Tell me when it is back')}</a>`:p.price?`<button class="btn" type="button" data-add="${id}">${T('ضيفي للسلة','Add to bag')}</button><a class="btn wa" target="_blank" rel="noopener" href="${waAsk(p)}">${T('اسألي على واتساب','Ask on WhatsApp')}</a>`:`<a class="btn wa" target="_blank" rel="noopener" href="${waAsk(p)}">${T('اعرفي السعر على واتساب','Ask the price')}</a><button class="btn line" type="button" data-add="${id}">${T('ضيفي للسلة','Add to bag')}</button>`;
  m.innerHTML=`<nav class="crumb" aria-label="${T('مكانك','You are here')}"><a href="shop.html">${T('كل الشنط','All bags')}</a><a href="shop.html?type=${p.cat}">${p.catName}</a></nav>
  <div class="pd"><div class="see"><div class="view" id="view"><div class="cloth" id="cloth"></div>${p.cut?`<img id="big" class="cut" src="${p.cut.src}" width="${p.cut.w}" height="${p.cut.h}" style="--z:${p.cut.z};--ar:${p.cut.w/p.cut.h}" alt="${esc(p.name)}" fetchpriority="high">`:''}<button id="full" type="button" ${p.cut?'hidden':''} data-zoom="${esc(p.photo)}" data-alt="${esc(p.name)}" aria-label="${T('كبري الصورة','Enlarge photo')}"><img src="${esc(p.photo)}" width="523" height="653" alt="${esc(p.name)}"></button></div>
  ${p.cut?`<div class="thumbs" role="group" aria-label="${T('الصور','Photos')}"><button type="button" data-v="cut" aria-pressed="true"><img src="${p.cut.s}" alt="${T('الشنطة لوحدها','Bag only')}"></button><button type="button" data-v="photo" aria-pressed="false"><img class="ph" src="${esc(p.photo)}" alt="${T('صورة المحل','Shop photo')}"></button></div><div class="try"><h2>${T('شوفيها على لبسك','See it on your outfit')}</h2><div class="sws" id="sws">${swatches('')}</div></div>`:''}</div>
  <div class="tell"><h1>${esc(p.name)}</h1><div class="pr">${price(p)}${p.sold?`<b class="tag in">${T('خلصت','Sold out')}</b>`:''}</div>${p.desc?`<p class="desc">${esc(p.desc)}</p>`:''}
  <div class="buy">${buy}</div><div class="mini"><button type="button" class="txt" data-fav="${id}" aria-pressed="${on}">${I.heart}<span>${T('احفظيها','Save')}</span></button><button type="button" class="txt" id="share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6"/></svg><span>${T('ابعتيها لحد','Share')}</span></button></div>
  ${rows.length?`<dl>${rows.map(r=>`<div><dt>${r[0]}</dt><dd><bdi>${esc(r[1])}</bdi></dd></div>`).join('')}</dl>`:''}
  ${go.length?`<p class="goes">${T('تليق على','Goes with')} ${go.slice(0,4).map(w=>`<a href="shop.html?wear=${w}">${T(WEAR[w].ar,WEAR[w].en.toLowerCase())}</a>`).join(T('، ',', '))}</p>`:''}
  <details open><summary>${T('التوصيل والدفع','Delivery and payment')}</summary><p>${T(esc(S.data.settings.deliveryText)+'. المصاريف والميعاد بيتأكدوا معاكي على واتساب قبل ما الطلب يخرج. الدفع كاش عند الاستلام أو إنستاباي أو محفظة.','Delivered to your door in every governorate. We confirm the fee and the day on WhatsApp before it leaves. Pay cash on delivery, by InstaPay or by mobile wallet.')}</p></details>
  <details><summary>${T('الضمان','Guarantee')}</summary><p>${T('ضمان المحل ضد عيوب الصناعة. لو لقيتي عيب كلمينا على واتساب.','The shop covers manufacturing faults. If you find one, message us on WhatsApp.')}</p></details>
  <details><summary>${T('شوفيها في المحل','See it in the shop')}</summary><p><span data-addr></span> ${T('اسألينا على واتساب الأول إنها موجودة.','Ask us on WhatsApp first that it is there.')}</p></details></div></div>`;
  const near=S.products().filter(x=>x.id!==id&&!x.sold).map(x=>[x,(x.cat===p.cat?3:0)+(x.colors.some(c=>p.colors.includes(c))?2:0)+(x.cut?1:0)]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
  $('#near').innerHTML=near.map(x=>card(x)).join('');
  const seen=S.seen().filter(x=>x!==id&&!near.some(n=>n.id===x)).map(S.product).filter(Boolean).slice(0,4);$('#seenS').hidden=!seen.length;$('#seen').innerHTML=seen.map(x=>card(x)).join('');
  $('#bar').innerHTML=buy;
  const v=$('#view'),set=k=>{v.dataset.v=k;if(p.cut){$('#full').hidden=k!=='photo';$('#big').hidden=k==='photo'}$$('.thumbs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));if(k!=='wear')$$('#sws .sw').forEach(b=>b.setAttribute('aria-pressed',false))};set(own);
  if(p.cut){$('.thumbs').onclick=e=>{const b=e.target.closest('[data-v]');if(b)set(b.dataset.v)};
   $('#sws').onclick=e=>{const b=e.target.closest('.sw');if(!b)return;set('wear');$$('#sws .sw').forEach(x=>x.setAttribute('aria-pressed',x===b));setCloth($('#cloth'),b.dataset.wear);if(innerWidth<900&&v.getBoundingClientRect().top<0)v.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}}
  $('#share').onclick=async()=>{const url=location.href.split('#')[0];if(navigator.share){navigator.share({title:p.name,url}).catch(()=>{});return}try{await navigator.clipboard.writeText(url);toast(T('اللينك اتنسخ','Link copied'))}catch(e){toast(url)}};
 }
};

/* ---------- cart ---------- */
const lines=()=>S.cart().map(i=>({i,x:S.item(i)})).filter(o=>o.x);
const sums=()=>{let tot=0,open=0,n=0;lines().forEach(({i,x})=>{n+=i.q;x.price?tot+=x.price*i.q:open+=i.q});return{tot,open,n}};
const pieces=n=>T(n===1?'شنطة واحدة':n===2?'شنطتين':`${n} ${n>10?'شنطة':'شنط'}`,`${n} ${n===1?'bag':'bags'}`);
const sumHtml=(s,ship)=>`${s.tot?`<div class="sum"><span>${s.open?T('الأسعار المعروفة','Known prices'):T('المجموع','Total')}</span><b><bdi>${S.money(s.tot+(ship||0))}</bdi></b></div>`:''}${s.open?`<p class="open">${s.tot?T(`${pieces(s.open)} سعرها هيتأكد على واتساب قبل ما تدفعي حاجة.`,`We confirm the price of ${pieces(s.open)} on WhatsApp before you pay anything.`):T('هنأكد معاكي الأسعار على واتساب قبل ما تدفعي حاجة.','We confirm the prices on WhatsApp before you pay anything.')}</p>`:''}`;
const cart={
 start(){cart.draw();$('#lines').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const c=S.cart(),k=c.findIndex(x=>x.id===b.dataset.id),was=JSON.stringify(c);if(k<0)return;c[k].q=b.dataset.q==='x'?0:c[k].q+ +b.dataset.q;const gone=c[k].q<1;if(gone)c.splice(k,1);S.saveCart(c);cart.draw();
  if(gone){toast(`${T('اتشالت من السلة','Removed')} <button type="button" id="undo">${T('رجعيها','Undo')}</button>`);$('#undo').onclick=()=>{S.saveCart(JSON.parse(was));cart.draw();$('#toast').classList.remove('on')}}}},
 draw(){
  const l=lines(),s=sums();$('#full').hidden=!l.length;$('#empty').hidden=!!l.length;if(!l.length)return;
  $('#lines').innerHTML=l.map(({i,x})=>`<li><a class="tile" href="${x.url}">${x.cut?`<img class="cut" src="${x.cut.s}" style="--z:${x.cut.z}" alt="">`:`<img class="ph" src="${esc(x.photo)}" alt="">`}</a><div><h2><a href="${x.url}">${esc(x.name)}</a></h2>${price(x)}<div class="qty"><button type="button" data-q="-1" data-id="${i.id}" aria-label="${T('قللي','Less')}">−</button><output>${i.q}</output><button type="button" data-q="1" data-id="${i.id}" aria-label="${T('زودي','More')}">+</button><button type="button" class="txt" data-q="x" data-id="${i.id}">${T('شيليها','Remove')}</button></div></div></li>`).join('');
  $('#sum').innerHTML=sumHtml(s);$('#num').textContent=pieces(s.n);
  $('#askall').hidden=!s.open;$('#askall').href=S.wa(T('السلام عليكم، عايزة أعرف أسعار الشنط دي:','Hello, may I have the prices of these bags?')+'\n'+l.filter(o=>!o.x.price).map(({i,x})=>`• ${T(x.nameAr,x.name)}${x.code?` (${x.code})`:''} × ${i.q}`).join('\n'));
 }
};

/* ---------- checkout ---------- */
const GOV=[['الجيزة','Giza'],['القاهرة','Cairo'],['الإسكندرية','Alexandria'],['القليوبية','Qalyubia'],['الشرقية','Sharqia'],['الدقهلية','Dakahlia'],['الغربية','Gharbia'],['المنوفية','Monufia'],['البحيرة','Beheira'],['كفر الشيخ','Kafr El Sheikh'],['دمياط','Damietta'],['بورسعيد','Port Said'],['الإسماعيلية','Ismailia'],['السويس','Suez'],['الفيوم','Fayoum'],['بني سويف','Beni Suef'],['المنيا','Minya'],['أسيوط','Asyut'],['سوهاج','Sohag'],['قنا','Qena'],['الأقصر','Luxor'],['أسوان','Aswan'],['البحر الأحمر','Red Sea'],['الوادي الجديد','New Valley'],['مطروح','Matrouh'],['شمال سيناء','North Sinai'],['جنوب سيناء','South Sinai']];
const check={
 start(){
  const f=$('#form'),d=S.read('gbn_form',{});
  if(!lines().length){location.replace('cart.html');return}
  f.gov.innerHTML=GOV.map(g=>`<option value="${g[0]}">${T(g[0],g[1])}</option>`).join('');
  ['name','phone','gov','area','addr','note'].forEach(k=>{if(d[k])f[k].value=d[k]});if(d.how)f.how.value=d.how;if(d.pay)f.pay.value=d.pay;f.gift.checked=!!d.gift;
  const keep=()=>{S.write('gbn_form',{name:f.name.value,phone:f.phone.value,gov:f.gov.value,area:f.area.value,addr:f.addr.value,note:f.note.value,how:f.how.value,pay:f.pay.value,gift:f.gift.checked});check.draw()};
  f.addEventListener('input',e=>{const w=e.target.closest('.f');if(w)w.classList.remove('bad');keep()});check.draw();
  f.onsubmit=e=>{e.preventDefault();check.send(f)};
 },
 fee(f){if(f.how.value==='pickup')return 0;const s=S.data.settings,z=['القاهرة','الجيزة'].includes(f.gov.value)?s.feeCairoGiza:s.feeOther;return z||z===0?Number(z):null},
 draw(){const f=$('#form'),s=sums(),ship=check.fee(f);$('#home').hidden=f.how.value==='pickup';
  $('#sumL').innerHTML=lines().map(({i,x})=>`<li>${x.cut?`<img src="${x.cut.s}" alt="">`:`<img class="ph" src="${esc(x.photo)}" alt="">`}<span>${esc(x.name)}${i.q>1?` <bdi>× ${i.q}</bdi>`:''}</span>${price(x)}</li>`).join('');
  $('#sum').innerHTML=(f.how.value==='pickup'?'':`<div class="row"><span>${T('التوصيل','Delivery')}</span><span>${ship!=null?S.money(ship):T('يتأكد على واتساب','Confirmed on WhatsApp')}</span></div>`)+sumHtml(s,ship||0)},
 send(f){
  const v=k=>f[k].value.trim(),digits=v('phone').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g,'').replace(/^(00)?20(?=1)/,'0').replace(/^1/,'01'),up=f.how.value==='pickup';
  const bad=[['name',v('name').length<2],['phone',!/^01[0125]\d{8}$/.test(digits)],['area',!up&&!v('area')],['addr',!up&&v('addr').length<5]].filter(x=>{$('#f-'+x[0]).classList.toggle('bad',x[1]);f[x[0]].setAttribute('aria-invalid',x[1]);return x[1]});
  if(bad.length){f[bad[0][0]].focus();return}
  const l=lines(),s=sums(),ship=check.fee(f),id='GB'+Date.now().toString().slice(-6),gift=f.gift.checked,note=[gift?'الطلب هدية':'',v('note')].filter(Boolean).join('. ');
  const msg=[`طلب جديد من الموقع`,`رقم الطلب: ${id}`,'',...l.map(({i,x})=>`• ${x.nameAr}${x.code?` (كود ${x.code})`:''} × ${i.q}${x.price?` = ${(x.price*i.q).toLocaleString('en-US')} ج.م`:' (السعر؟)'}`),'',...(ship&&!up?[`التوصيل: ${ship} ج.م`]:[]),...(s.tot&&!s.open?[`الإجمالي: ${(s.tot+(ship||0)).toLocaleString('en-US')} ج.م`]:[]),`الاسم: ${v('name')}`,`الموبايل: ${digits}`,...(up?['الاستلام: من المحل']:[`العنوان: ${v('gov')}، ${v('area')}، ${v('addr')}`]),`الدفع: ${f.pay.value}`,...(note?[`ملاحظات: ${note}`]:[])].join('\n');
  const url=S.wa(msg);
  S.sendOrder({id,date:new Date().toISOString(),name:v('name'),phone:digits,area:up?'استلام من المحل':v('gov')+' - '+v('area'),addr:up?'':v('addr'),pay:f.pay.value,note,items:l.map(({i,x})=>({id:i.id,q:i.q,name:x.nameAr,img:x.rawImg,price:x.price,code:x.code})).slice(0,30),total:s.tot,status:'جديد',source:'الموقع الجديد'});
  if(!S.test)window.open(url,'_blank','noopener');
  S.saveCart([]);$('#order').hidden=true;const d=$('#done');d.hidden=false;$('#doneT').textContent=T(`شكرًا يا ${v('name').split(' ')[0]}، فاضل تدوسي إرسال`,`Thank you, ${v('name').split(' ')[0]}. One step left: press send`);$('#doneN').textContent=id;$('#doneW').href=url;$('#doneM').textContent=msg;scrollTo(0,0);d.focus();
 }
};

/* ---------- go ---------- */
const pages={home,shop,bag,cart,checkout:check};
shell();pages[page]?.start();shell();
S.refresh().then(ch=>{if(!ch)return;shell();if(page==='home')home.rest();else if(page==='shop')shop.draw();else if(page==='bag')bag.start();else if(page==='cart')cart.draw();else if(page==='checkout'&&lines().length&&!$('#order').hidden)check.draw();shell()});
