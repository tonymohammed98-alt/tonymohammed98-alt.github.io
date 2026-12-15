/* Golden Bag store (gold1) app logic. */
const D=GB.load(), S=D.settings, $=s=>document.querySelector(s), esc=GB.esc;
let cart=JSON.parse(localStorage.getItem('gb1_cart')||'[]'), favs=JSON.parse(localStorage.getItem('gb1_favs')||'[]'), cat='all', onlyFav=false;
const prods=()=>D.products.filter(p=>!p.hidden);
const byId=id=>D.products.find(p=>p.id===id);
const pageUrl=()=>location.href.split('#')[0];
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1800)}
function priceHtml(p){return p.price?`<span class="price">${GB.money(p.price)}${p.old?`<s>${GB.money(p.old)}</s>`:''}</span>`:`<span class="ask">اسألي عن السعر</span>`}
function waProduct(p){return GB.wa(S.whatsapp,`السلام عليكم، عايزة أسأل عن: ${p.name}${p.code?` (كود ${p.code})`:''}\n${p.price?'السعر المعروض: '+GB.money(p.price)+'\n':''}${pageUrl()}#p=${p.id}`)}
/* header bits */
function initStatic(){
 $('#heroTitle').innerHTML=esc(S.heroTitle).replace(/(\S+)$/,'<em>$1</em>');
 $('#heroText').textContent=S.heroText; $('#addr').textContent=S.address; $('#delText').textContent=S.deliveryText||'لكل المحافظات';
 const wa=GB.wa(S.whatsapp,'السلام عليكم، عايزة أسأل عن الشنط المتاحة'); ['#heroWa','#fwa','#ftWa'].forEach(s=>$(s).href=wa);
 const ig='https://www.instagram.com/'+S.instagram+'/'; $('#igBtn').href=ig; $('#ftIg').href=ig; $('#ftIg2').href=ig; $('#ftPhone').href=wa;
 $('#yr').textContent=new Date().getFullYear(); $('#statCount').textContent=prods().length;
 const a=$('#ann'); const items=(D.announcements||[]).filter(Boolean); a.innerHTML=items.map((t,i)=>`<div class="${i?'':'on'}">${esc(t)}</div>`).join(''); a.hidden=!items.length;
 let i=0; clearInterval(window._annT); if(items.length>1) window._annT=setInterval(()=>{const d=a.children;d[i].classList.remove('on');i=(i+1)%d.length;d[i].classList.add('on')},3800);
}
/* chips & grid */
const CAT_IMG={handbag:['img/p146.jpg','HANDBAGS'],crossbody:['img/p110.jpg','CROSSBODY'],shoulder:['img/p23.jpg','SHOULDER'],mini:['img/p30.jpg','MINI'],tote:['img/p15.jpg','TOTES'],set:['img/p06.jpg','SETS'],clutch:['img/p100.jpg','CLUTCH']};
function renderCats(){const used=['handbag','crossbody','shoulder','mini'].filter(k=>prods().some(p=>p.cat===k));$('#cats').innerHTML=used.map(k=>`<button class="cat-t" data-cat="${k}"><img loading="lazy" src="${CAT_IMG[k][0]}" alt="${GB.CATS[k]}"><span><small>${CAT_IMG[k][1]}</small>${GB.CATS[k]} · ${prods().filter(p=>p.cat===k).length}</span></button>`).join('');$('#cats').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;onlyFav=false;renderChips();renderGrid();$('#chips').scrollIntoView({behavior:'smooth',block:'start'})}}
function renderChips(){
 const used=new Set(prods().map(p=>p.cat)); const list=[['all','الكل'],...Object.entries(GB.CATS).filter(([k])=>used.has(k))];
 $('#chips').innerHTML=list.map(([k,v])=>`<button class="chip ${k===cat?'on':''}" data-c="${k}">${v}</button>`).join('');
 $('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;cat=b.dataset.c;onlyFav=false;renderChips();renderGrid()};
}
function card(p){const f=favs.includes(p.id);const b=p.soldout?'<span class="badge so">نفدت</span>':(p.stock&&p.stock<=3)?`<span class="badge low">باقي ${p.stock}</span>`:p.badge&&GB.BADGES[p.badge]?`<span class="badge ${p.badge}">${GB.BADGES[p.badge]}</span>`:'';return `<article class="card"><div class="ph" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}: عرض التفاصيل"><img loading="lazy" src="${esc(p.img)}" alt="${esc(p.name)}">${b}<button class="fav ${f?'on':''}" data-fav="${p.id}" aria-label="مفضلة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-4.4-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6C19 16.6 12 21 12 21z"/></svg></button><div class="qa">${p.soldout?'':`<button data-add="${p.id}">أضيفي للسلة</button>`}<button data-open="${p.id}">عرض سريع</button></div></div><div class="bd"><div class="nm"><h3 data-open="${p.id}">${esc(p.name)}</h3>${priceHtml(p)}</div><span class="cat">${GB.CATS[p.cat]||''}${p.colors?' · '+esc(p.colors):''}</span><div class="row">${p.soldout?`<a target="_blank" rel="noopener" href="${waProduct(p)}">بلغيني لما توصل</a>`:`<button class="add" data-add="${p.id}">أضيفي للسلة</button><a target="_blank" rel="noopener" href="${waProduct(p)}">اسألي على واتساب</a>`}</div></div></article>`}
function renderGrid(){
 const q=$('#q').value.trim(), so=$('#sort').value;
 let l=prods().filter(p=>(cat==='all'||p.cat===cat)&&(!onlyFav||favs.includes(p.id))&&(!q||(p.name+' '+(GB.CATS[p.cat]||'')+' '+(p.desc||'')).includes(q)));
 if(so==='lo')l.sort((a,b)=>(a.price||1e9)-(b.price||1e9)); else if(so==='hi')l.sort((a,b)=>(b.price||0)-(a.price||0)); else if(so==='new')l.sort((a,b)=>(b.badge==='new')-(a.badge==='new')); else l.sort((a,b)=>(b.featured?1:0)-(a.featured?1:0));
 $('#grid').innerHTML=l.length?l.map(card).join(''):`<div class="empty">${onlyFav?'لسه مفيش شنط في المفضلة':'مفيش نتايج، جربي كلمة تانية'}</div>`;
}
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-open]'); if(o&&!e.target.closest('[data-fav],[data-add]')){openProduct(o.dataset.open);return}
 const f=e.target.closest('[data-fav]'); if(f){toggleFav(f.dataset.fav);return}
 const a=e.target.closest('[data-add]'); if(a){addToCart(a.dataset.add);return}
 const b=e.target.closest('[data-bundle]'); if(b){addBundle(b.dataset.bundle);return}
 const r=e.target.closest('[data-zoom]'); if(r){const lb=$('#lb');lb.querySelector('img').src=r.src;lb.classList.add('open')}
});
$('#view').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;$('#grid').classList.toggle('big',!!b.dataset.v);[...$('#view').querySelectorAll('button')].forEach(x=>x.classList.toggle('on',x===b))};
$('#q').oninput=renderGrid; $('#sort').onchange=renderGrid;
function renderBest(){const l=prods().filter(p=>!p.soldout&&(p.badge==='best'||p.featured)).sort((a,b)=>(b.badge==='best')-(a.badge==='best')).slice(0,12);$('#best').hidden=!l.length;$('#bestRail').innerHTML=l.map(card).join('')}
document.querySelector('#best .rnav').onclick=e=>{const b=e.target.closest('[data-dir]');if(!b)return;const r=$('#bestRail');const c=r.querySelector('.card');r.scrollBy({left:(c?c.offsetWidth+22:300)*Number(b.dataset.dir),behavior:'smooth'})};
function toggleFav(id){favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];localStorage.setItem('gb1_favs',JSON.stringify(favs));updCounts();renderGrid();renderBest();toast(favs.includes(id)?'اتضافت للمفضلة':'اتشالت من المفضلة')}
function showFavs(){onlyFav=true;cat='all';renderChips();renderGrid();location.hash='shop'}
/* offers, bundles, reviews */
function renderOffers(){const l=(D.offers||[]).filter(o=>o.active);$('#offers').hidden=!l.length;$('#offerList').innerHTML=l.map(o=>`<div class="offer reveal"><img loading="lazy" src="${esc(o.img)}" alt=""><div class="tx"><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p><a class="btn btn-gold" target="_blank" rel="noopener" href="${GB.wa(S.whatsapp,'السلام عليكم، عايزة أعرف تفاصيل عرض: '+o.title)}">اسألي على العرض</a></div></div>`).join('')}
function renderBundles(){const l=(D.bundles||[]).filter(o=>o.active);$('#bundles').hidden=!l.length;$('#bundleList').innerHTML=l.map(b=>`<div class="bundle reveal"><img loading="lazy" src="${esc(b.img)}" alt=""><div class="tx"><h3>${esc(b.title)}</h3><p>${esc(b.items)}</p><div>${b.price?`<span class="price" style="color:#fff">${GB.money(b.price)}</span>${b.old?` <s style="opacity:.6">${GB.money(b.old)}</s>`:''}`:'<span class="ask">اسألي عن سعر الطقم</span>'}</div><button class="btn btn-gold" data-bundle="${b.id}">أضيفي الطقم للسلة</button></div></div>`).join('')}
const REVQ={'img/r1.jpg':'الشنطة جميلة جدًا ما شاء الله، وبجد انتو بقيتوا المكان الأول بالنسبالي.','img/r2.jpg':'انتو ديمًا رقم واحد والله.','img/r3.jpg':'الأوردر اللي خطف قلبي، من جوه رهيبة والكواليتي عشرة من عشرة.','img/r4.jpg':'شنطك كلها تحفة، موديل وخامة وشياكة. شكرًا بجد.'};
function renderReviews(){$('#revList').innerHTML=(D.reviews||[]).map(r=>`<button class="rv-card" data-zoomsrc="${esc(r)}"><svg class="q" viewBox="0 0 24 24" fill="currentColor"><path d="M10 7H6a2 2 0 0 0-2 2v4h4v4H6v1a3 3 0 0 0 3-3V7zm10 0h-4a2 2 0 0 0-2 2v4h4v4h-2v1a3 3 0 0 0 3-3V7z"/></svg>${REVQ[r]?`<p>${esc(REVQ[r])}</p>`:'<p>رأي عميلة وصلنا على واتساب.</p>'}<span class="rv-who"><img src="${esc(r)}" alt="">عميلة · واتساب<em>شوفي الرسالة</em></span></button>`).join('')}
document.addEventListener('click',e=>{const c=e.target.closest('[data-zoomsrc]');if(!c)return;const lb=$('#lb');lb.querySelector('img').src=c.dataset.zoomsrc;lb.classList.add('open')});
/* product modal */
function openProduct(id){go('#p='+encodeURIComponent(id))}
function showProduct(id){const p=byId(id);if(!p){closeAll();return}
 const rel=prods().filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,4);
 $('#pm').innerHTML=`<div class="pbar"><button class="back" onclick="goBack()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>رجوع</button><b>Golden Bag</b><button class="back" onclick="openCart()" aria-label="السلة">السلة<span class="pc">${cart.reduce((s,i)=>s+i.q,0)||''}</span></button></div><div class="in"><div class="ph"><img src="${esc(p.img)}" alt="${esc(p.name)}"></div><div>
 <span class="cat" style="color:var(--gold-ink);font-weight:700">${GB.CATS[p.cat]||''}</span><h2>${esc(p.name)}</h2><div class="pr">${priceHtml(p)}</div>
 <div class="attrs">${p.code?`<span>كود: ${esc(p.code)}</span>`:''}${p.size?`<span>المقاس: ${esc(p.size)}</span>`:''}${p.material?`<span>الخامة: ${esc(p.material)}</span>`:''}${p.colors?`<span>الألوان: ${esc(p.colors)}</span>`:''}${(!p.soldout&&p.stock&&p.stock<=3)?`<span style="border-color:#b03a2e;color:#b03a2e">باقي ${p.stock} بس</span>`:''}${p.badge&&GB.BADGES[p.badge]?`<span>${GB.BADGES[p.badge]}</span>`:''}${p.soldout?'<span>نفدت حاليًا</span>':'<span>متاحة</span>'}</div>
 ${p.desc?`<p style="color:var(--muted)">${esc(p.desc)}</p>`:''}
 <div class="acts">${p.soldout?'':`<button class="btn btn-dark" data-add="${p.id}">أضيفي للسلة</button>`}<a class="btn btn-wa" target="_blank" rel="noopener" href="${waProduct(p)}">${p.soldout?'بلغيني لما توصل على واتساب':'اطلبيها أو اسألي عليها على واتساب'}</a><a class="btn btn-line" target="_blank" rel="noopener" href="https://ig.me/m/${esc(S.instagram)}">اسألي على إنستجرام</a></div>
 <details open><summary>التوصيل والدفع</summary><p>${esc(S.deliveryText)}. الدفع كاش عند الاستلام أو تحويل إنستاباي/محفظة. التفاصيل بتتأكد معاكي على واتساب.</p></details>
 <details><summary>الضمان والاستبدال</summary><p>ضمان ضد عيوب الصناعة. لو فيه أي مشكلة كلمينا على واتساب.</p></details>
 <details><summary>شوفيها في المحل</summary><p>${esc(S.address)}</p></details>
 </div></div>${rel.length?`<div class="rel"><h3 style="margin-bottom:12px">ممكن يعجبك كمان</h3><div class="grid">${rel.map(card).join('')}</div></div>`:''}`;
 openOv('#pOv'); $('#pm').scrollTop=0; document.title=p.name+' | Golden Bag'}
/* cart */
function saveCart(){localStorage.setItem('gb1_cart',JSON.stringify(cart));updCounts()}
function updCounts(){const n=cart.reduce((s,i)=>s+i.q,0);const c=$('#cartCnt');c.hidden=!n;c.textContent=n;const f=$('#favCnt');f.hidden=!favs.length;f.textContent=favs.length}
function addToCart(id){const it=cart.find(i=>i.id===id);it?it.q++:cart.push({id,q:1});saveCart();toast('اتضافت للسلة');document.querySelectorAll(`[data-add="${id}"]`).forEach(b=>{if(b.dataset.t)return;b.dataset.t=b.textContent;b.textContent='اتضافت للسلة';b.classList.add('ok');setTimeout(()=>{b.textContent=b.dataset.t;delete b.dataset.t;b.classList.remove('ok')},1600)});if($('#cartOv').classList.contains('open'))renderCart();const pc=document.querySelector('.pbar .pc');if(pc)pc.textContent=cart.reduce((s,i)=>s+i.q,0)}
function addBundle(id){const b=D.bundles.find(x=>x.id===id);const k='bundle:'+id;const it=cart.find(i=>i.id===k);it?it.q++:cart.push({id:k,q:1});saveCart();toast('الطقم اتضاف للسلة')}
function itemInfo(i){if(i.id.startsWith('bundle:')){const b=D.bundles.find(x=>'bundle:'+x.id===i.id);return b&&{name:'طقم: '+b.title,img:b.img,price:b.price}}const p=byId(i.id);return p&&{name:p.name,img:p.img,price:p.price,code:p.code}}
/* cart: step 1 = items, step 2 = delivery details. Each step has its own address so the phone's back button works. */
const GOVS=["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"];
const PAYS=[['كاش عند الاستلام','كاش عند الاستلام'],['تحويل إنستاباي','إنستاباي'],['محفظة (فودافون كاش وغيرها)','محفظة موبايل']];
let step=1, ck={cName:'',cPhone:'',cGov:'الجيزة',cArea:'',cAddr:'',cNote:'',pay:'كاش عند الاستلام'};
document.addEventListener('input',e=>{if(e.target.id in ck)ck[e.target.id]=e.target.value});
document.addEventListener('change',e=>{if(e.target.name==='pay')ck.pay=e.target.value;if(e.target.id==='cGov'){ck.cGov=e.target.value;renderCart()}});
function cartTotals(){let tot=0,unknown=false,n=0;cart.forEach(i=>{const x=itemInfo(i);n+=i.q;if(x.price)tot+=x.price*i.q;else unknown=true});return{tot,unknown,n}}
function totHtml(t,ship){return `${t.tot?GB.money(t.tot+(ship||0)):''}${t.unknown?(t.tot?' + ':'')+'<span class="ask" style="font-size:13px">باقي الأسعار تتأكد على واتساب</span>':''}`}
function renderCart(){
 cart=cart.filter(itemInfo); const body=$('#cartBody'), foot=$('#cartFoot');
 if(!cart.length){step=1;$('#cartTitle').textContent='سلة المشتريات';$('#cartBack').hidden=true;body.innerHTML='<div class="empty">السلة فاضية<br><br><button class="btn btn-dark" onclick="closeAll()">ابدئي التسوق</button></div>';foot.innerHTML='';return}
 const t=cartTotals(), steps=`<div class="steps"><span class="${step===1?'on':'ok'}">١ السلة</span><i></i><span class="${step===2?'on':''}">٢ بيانات التوصيل</span></div>`;
 $('#cartBack').hidden=step===1; $('#cartTitle').textContent=step===1?'سلة المشتريات':'بيانات التوصيل';
 if(step===1){
  body.innerHTML=steps+cart.map((i,ix)=>{const x=itemInfo(i);return `<div class="ci"><img src="${esc(x.img)}" alt=""><div><h4>${esc(x.name)}</h4><div class="note">${x.price?GB.money(x.price):'السعر يتأكد على واتساب'}</div><div class="qty"><button onclick="chq(${ix},1)" aria-label="زيادة">+</button><span>${i.q}</span><button onclick="chq(${ix},-1)" aria-label="تقليل">−</button></div></div><button class="rm" onclick="chq(${ix},-99)">إزالة</button></div>`}).join('');
  foot.innerHTML=`<div class="tot"><span>المجموع (${t.n} ${t.n>1?'قطع':'قطعة'})</span><span>${totHtml(t,0)}</span></div><button class="btn btn-dark" style="width:100%" onclick="go('#checkout')">كملي لبيانات التوصيل</button>`;
  return}
 const ship=shipFee(ck.cGov);
 body.innerHTML=steps+`<button class="sum" onclick="goBack()"><span>${t.n} ${t.n>1?'قطع':'قطعة'} في السلة${t.tot?' · '+GB.money(t.tot):''}</span><u>تعديل</u></button>
 <div class="form"><div class="two"><div><label for="cName">الاسم</label><input id="cName" autocomplete="name" value="${esc(ck.cName)}"></div><div><label for="cPhone">الموبايل</label><input id="cPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" value="${esc(ck.cPhone)}"></div></div>
 <div class="two"><div><label for="cGov">المحافظة</label><select id="cGov">${GOVS.map(g=>`<option ${g===ck.cGov?'selected':''}>${g}</option>`).join('')}</select></div><div><label for="cArea">المنطقة</label><input id="cArea" placeholder="مثلًا: الشيخ زايد" value="${esc(ck.cArea)}"></div></div>
 <div><label for="cAddr">العنوان بالتفصيل</label><textarea id="cAddr" rows="2">${esc(ck.cAddr)}</textarea></div>
 <div><label>طريقة الدفع</label><div class="pay">${PAYS.map(([v,l])=>`<label><input type="radio" name="pay" value="${v}" ${v===ck.pay?'checked':''}> ${l}</label>`).join('')}<label class="${S.onlinePay?'':'dis'}"><input type="radio" name="pay" value="كارت أونلاين" ${S.onlinePay?(ck.pay==='كارت أونلاين'?'checked':''):'disabled'}> كارت${S.onlinePay?'':' <small>قريبًا</small>'}</label></div></div>
 <div><label for="cNote">ملاحظات (اختياري)</label><input id="cNote" placeholder="لون تاني، هدية، ميعاد معين…" value="${esc(ck.cNote)}"></div></div>`;
 foot.innerHTML=`<div class="tot sm"><span>الشحن (${esc(ck.cGov)})</span><span>${ship!=null?GB.money(ship):'<span class="ask" style="font-size:13px">يتأكد على واتساب</span>'}</span></div><div class="tot"><span>الإجمالي</span><span>${totHtml(t,ship)}</span></div><button class="btn btn-wa" style="width:100%" onclick="checkout()">ابعتي الطلب على واتساب</button><p class="note" style="margin-top:6px;text-align:center">الطلب بيتأكد معاكي على واتساب قبل الشحن.</p>`;
}
function shipFee(g){const z=['القاهرة','الجيزة'].includes(g)?S.feeCairoGiza:S.feeOther;return (z||z===0)?Number(z):null}
function chq(ix,d){cart[ix].q+=d;if(cart[ix].q<=0)cart.splice(ix,1);saveCart();renderCart()}
function checkout(){
 const v=id=>(ck[id.slice(1)]||'').trim(); const name=v('#cName'),phone=v('#cPhone');
 if(!name||!/^0?1[0125]\d{8}$/.test(phone.replace(/\D/g,'').replace(/^20/,''))){toast('اكتبي الاسم ورقم موبايل صحيح');return}
 const pay=ck.pay;
 const lines=cart.map(i=>{const x=itemInfo(i);return `• ${x.name}${x.code?' (كود '+x.code+')':''} × ${i.q}${x.price?' = '+GB.money(x.price*i.q):''}`});
 const tot=cart.reduce((s,i)=>{const x=itemInfo(i);return s+(x.price||0)*i.q},0);
 const id='GB'+Date.now().toString().slice(-6);
 const msg=`طلب جديد من الموقع\nرقم الطلب: ${id}\n\n${lines.join('\n')}\n${shipFee(v('#cGov'))!=null?'\nالشحن: '+GB.money(shipFee(v('#cGov'))):''}${tot?'\nالإجمالي: '+GB.money(tot+(shipFee(v('#cGov'))||0)):''}\n\nالاسم: ${name}\nالموبايل: ${phone}\nالمحافظة: ${v('#cGov')}\nالمنطقة: ${v('#cArea')}\nالعنوان: ${v('#cAddr')}\nالدفع: ${pay}${v('#cNote')?'\nملاحظات: '+v('#cNote'):''}`;
 const o=GB.orders(); o.unshift({id,date:new Date().toISOString(),name,phone,area:v('#cGov')+' - '+v('#cArea'),addr:v('#cAddr'),pay,note:v('#cNote'),items:cart.map(i=>({...i,...itemInfo(i)})),total:tot,status:'جديد',source:'الموقع'}); GB.saveOrders(o);
 if(GB.cloud) GB.addOrder(o[0]).catch(()=>{});
 window.open(GB.wa(S.whatsapp,msg),'_blank'); cart=[];saveCart();$('#cartFoot').innerHTML='';$('#cartBack').hidden=true;$('#cartTitle').textContent='طلبك جاهز';$('#cartBody').innerHTML=`<div class="done-box"><b>شكرًا يا ${esc(name)}</b><p>طلبك اتجهز على واتساب. اضغطي إرسال هناك عشان يوصلنا.</p><div class="num">${id}</div><p class="note">احتفظي برقم الطلب. هنأكد معاكي السعر وميعاد التوصيل على واتساب.</p><br><button class="btn btn-dark" onclick="closeAll()">كملي التسوق</button></div>`;updCounts();
}
/* pages: product (#p=id), cart (#cart), delivery details (#checkout). Each one is a history step. */
const BASE_TITLE=document.title;
function depth(){return (history.state&&history.state.gb)||0}
function go(h){if(location.hash===h)return;history.pushState({gb:depth()+1},'',h);route()}
function goBack(){depth()?history.back():closeAll()}
function closeAll(){const n=depth();if(n){history.go(-n)}else{if(/^#(p=|cart|checkout)/.test(location.hash))history.replaceState(null,'',pageUrl());hideOv()}}
function hideOv(){document.querySelectorAll('.ov.open').forEach(o=>o.classList.remove('open'));document.body.style.overflow='';document.title=BASE_TITLE}
function openOv(s){document.querySelectorAll('.ov.open').forEach(o=>{if('#'+o.id!==s)o.classList.remove('open')});$(s).classList.add('open');document.body.style.overflow='hidden'}
function route(){const h=location.hash,m=h.match(/^#p=(.+)/);
 if(m){showProduct(decodeURIComponent(m[1]));return}
 if(h==='#cart'||h==='#checkout'){step=(h==='#checkout'&&cart.length)?2:1;renderCart();openOv('#cartOv');$('#cartBody').scrollTop=0;document.title=(step===2?'بيانات التوصيل':'السلة')+' | Golden Bag';return}
 hideOv()}
window.addEventListener('popstate',route);
function openCart(){go('#cart')}
function navOpen(b){$('#dnav').classList.toggle('open',b)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#lb').classList.contains('open')){$('#lb').classList.remove('open');return}goBack();$('#lb').classList.remove('open')}else if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('div[data-open]')){e.preventDefault();openProduct(e.target.dataset.open)}});
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
function observe(){document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el))}
initStatic();renderBest();renderCats();renderChips();renderGrid();renderOffers();renderBundles();renderReviews();updCounts();observe();
route();
/* online mode: load the latest catalog for everyone */
if(GB.cloud) GB.pull().then(d=>{if(!d)return;Object.assign(S,d.settings||{});Object.assign(D,d,{settings:S});GB.save(D);initStatic();renderBest();renderCats();renderChips();renderGrid();renderOffers();renderBundles();renderReviews();updCounts();observe()}).catch(()=>{});
