/* MT Bokra Studio by Mohamed Tony. Section library, themes and templates. */
(function(){
const MTB = window.MTB = window.MTB || {};

/* ---------- placeholder pictures (no remote files needed) ---------- */
function ph(w,h,tone){
  const c = tone||'#e7e1d8', ink='#9a8f82';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${c}"/><g fill="none" stroke="${ink}" stroke-width="${Math.max(2,w/220)}" opacity=".7"><rect x="${w*.38}" y="${h*.36}" width="${w*.24}" height="${h*.28}" rx="${w*.012}"/><circle cx="${w*.45}" cy="${h*.45}" r="${Math.min(w,h)*.03}"/><path d="M${w*.38} ${h*.6} L${w*.47} ${h*.52} L${w*.53} ${h*.57} L${w*.57} ${h*.54} L${w*.62} ${h*.6}"/></g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
MTB.ph = ph;

/* ---------- palettes ---------- */
MTB.palettes = [
  {id:'ivory', ar:'عاجي وحبر', en:'Ivory and ink', v:{bg:'#ffffff',surface:'#f7f3ee',ink:'#26211d',muted:'#6b625a',line:'#e7dfd5',accent:'#b8862f',accentInk:'#1f1a14'}},
  {id:'coffee', ar:'قهوة', en:'Coffee', v:{bg:'#f6f0e8',surface:'#ece2d4',ink:'#2a1d15',muted:'#6e5a4b',line:'#dccbb6',accent:'#7a4a2a',accentInk:'#ffffff'}},
  {id:'citrus', ar:'عصير', en:'Fresh juice', v:{bg:'#fffdf7',surface:'#fff3dc',ink:'#1f2a1c',muted:'#5d6657',line:'#efe2c3',accent:'#e0661b',accentInk:'#ffffff'}},
  {id:'barber', ar:'حلاق', en:'Barber', v:{bg:'#161514',surface:'#211f1d',ink:'#f2ede6',muted:'#b3aaa0',line:'#36322e',accent:'#c9a45c',accentInk:'#161514'}},
  {id:'blush', ar:'بيوتي', en:'Beauty', v:{bg:'#fffafa',surface:'#f8ecec',ink:'#3a2228',muted:'#7d6066',line:'#efdcdc',accent:'#9c3d54',accentInk:'#ffffff'}},
  {id:'clinic', ar:'عيادة', en:'Clinic', v:{bg:'#ffffff',surface:'#eef6f5',ink:'#13282b',muted:'#536a6c',line:'#d9e8e6',accent:'#0f7a72',accentInk:'#ffffff'}},
  {id:'olive', ar:'زيتوني', en:'Olive', v:{bg:'#f7f6f0',surface:'#ebe9dc',ink:'#22251a',muted:'#61654f',line:'#d9d7c4',accent:'#56632b',accentInk:'#ffffff'}},
  {id:'night', ar:'ليلي', en:'Night', v:{bg:'#0f1216',surface:'#181d23',ink:'#eef1f4',muted:'#9aa5b1',line:'#28303a',accent:'#e9b44c',accentInk:'#0f1216'}},
  {id:'mono', ar:'أبيض وأسود', en:'Black and white', v:{bg:'#ffffff',surface:'#f3f3f3',ink:'#111111',muted:'#5f5f5f',line:'#e2e2e2',accent:'#111111',accentInk:'#ffffff'}}
];
MTB.colorVars = [
  ['bg','الخلفية','Background'],['surface','خلفية ثانية','Second background'],['ink','الكتابة','Text'],
  ['muted','كتابة هادية','Soft text'],['line','الخطوط','Lines'],['accent','اللون المميز','Accent'],['accentInk','كتابة على المميز','Text on accent']
];

/* ---------- fonts (Google Fonts) ---------- */
MTB.fonts = {
  display:['Alexandria','Readex Pro','El Messiri','Reem Kufi','Noto Kufi Arabic','Lalezar','Marhey','Lemonada','Amiri','Aref Ruqaa','Rubik','Mada','Baloo Bhaijaan 2','Bodoni Moda','Cormorant Garamond','Archivo','Space Grotesk','DM Serif Display'],
  text:['IBM Plex Sans Arabic','Noto Sans Arabic','Readex Pro','Almarai','Rubik','Tajawal','Cairo','Noto Naskh Arabic','Mada','Instrument Sans','Hanken Grotesk','Inter','DM Sans']
};
MTB.fontsHref = function(list){
  const fam = [...new Set(list.filter(Boolean))].map(f=>'family='+f.trim().replace(/ /g,'+')+':wght@300;400;500;600;700').join('&');
  return fam ? 'https://fonts.googleapis.com/css2?'+fam+'&display=swap' : '';
};

/* ---------- theme block written into studio pages ---------- */
MTB.defaultTheme = function(){
  return {palette:'ivory', ...MTB.palettes[0].v, display:'Alexandria', text:'IBM Plex Sans Arabic', size:17, radius:6, max:1180, space:88, btn:'solid'};
};
MTB.themeCss = function(t){
  return `:root{--c-bg:${t.bg};--c-surface:${t.surface};--c-ink:${t.ink};--c-muted:${t.muted};--c-line:${t.line};--c-accent:${t.accent};--c-accent-ink:${t.accentInk};--f-display:"${t.display}",system-ui,sans-serif;--f-text:"${t.text}",system-ui,sans-serif;--fs:${t.size}px;--r:${t.radius}px;--max:${t.max}px;--sp:${t.space}px}`;
};

/* Base CSS shared by every section. Classes start with mtb- so they never clash with a client site. */
MTB.baseCss = `
*{box-sizing:border-box;min-width:0}
html{overflow-x:clip;scroll-behavior:smooth;scroll-padding-top:80px}
body.mtb{margin:0;background:var(--c-bg);color:var(--c-ink);font:var(--fs)/1.75 var(--f-text);overflow-x:clip;-webkit-font-smoothing:antialiased}
[lang=en] body.mtb,body.mtb[lang=en]{line-height:1.6}
.mtb img{display:block;max-width:100%;height:auto}
.mtb h1,.mtb h2,.mtb h3{font-family:var(--f-display);font-weight:500;line-height:1.35;margin:0 0 .5em;text-wrap:balance;letter-spacing:0}
[lang=en] .mtb h1,[lang=en] .mtb h2{line-height:1.12}
.mtb h1{font-size:clamp(34px,5.2vw,64px)}.mtb h2{font-size:clamp(27px,3.4vw,42px)}.mtb h3{font-size:clamp(18px,1.6vw,21px);font-weight:600;font-family:var(--f-text)}
.mtb p{margin:0 0 1em}.mtb a{color:inherit}
.mtb-sec{padding-block:var(--sp)}
.mtb-alt{background:var(--c-surface)}
.mtb-dark{background:var(--c-ink);color:var(--c-bg)}
.mtb-dark .mtb-muted{color:color-mix(in srgb,var(--c-bg) 72%,transparent)}
.mtb-in{max-width:var(--max);margin-inline:auto;padding-inline:24px}
.mtb-muted{color:var(--c-muted)}
.mtb-lead{font-size:1.12em;color:var(--c-muted);max-width:36em}
.mtb-center{text-align:center}.mtb-center .mtb-lead{margin-inline:auto}
.mtb-head{margin-bottom:36px;max-width:44em}.mtb-center .mtb-head,.mtb-head.mtb-center{margin-inline:auto}
.mtb-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:22px;counter-reset:s}.mtb-steps li{padding:26px 22px;border:1px solid var(--c-line);border-radius:var(--r);background:var(--c-bg)}.mtb-steps b{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--c-accent);color:var(--c-accent-ink);font:700 18px/1 var(--f-display)}.mtb-steps h3{margin:14px 0 6px}.mtb-member{margin:0}.mtb-member figcaption{display:grid;gap:2px;margin-top:10px}.mtb-ba{display:grid;grid-template-columns:1fr 1fr;gap:16px}.mtb-ba figure{margin:0;position:relative}.mtb-ba figcaption{position:absolute;inset-block-start:12px;inset-inline-start:12px;background:var(--c-bg);color:var(--c-ink);padding:4px 12px;border-radius:999px;font:600 14px/1.4 var(--f-text)}@media(max-width:760px){.mtb-ba{gap:8px}.mtb-ba figcaption{font-size:12px;padding:2px 9px;inset-block-start:8px;inset-inline-start:8px}}
.mtb-form{display:grid;gap:14px;margin-top:22px}.mtb-form label{display:grid;gap:6px;font:500 15px/1.4 var(--f-text);color:var(--c-ink)}.mtb-form textarea,.mtb-form input{width:100%;box-sizing:border-box;padding:12px 14px;border:1.5px solid var(--c-line);border-radius:var(--r);background:var(--c-bg);color:var(--c-ink);font:400 16px/1.6 var(--f-text)}.mtb-form textarea:focus,.mtb-form input:focus{outline:2px solid var(--c-accent);outline-offset:1px}.mtb-form .mtb-btn{justify-self:start}
.mtb-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:10px 28px;border:1.5px solid var(--c-accent);border-radius:var(--r);background:var(--c-accent);color:var(--c-accent-ink);font:600 16px/1.3 var(--f-text);text-decoration:none;cursor:pointer;transition:transform .14s cubic-bezier(.23,1,.32,1),background-color .16s,color .16s}
.mtb-btn:active{transform:scale(.97)}
.mtb-btn.mtb-ghost{background:transparent;color:inherit;border-color:currentColor}
.mtb-btn.mtb-wa{background:#0b6b3a;border-color:#0b6b3a;color:#fff}
@media(hover:hover){.mtb-btn:hover{filter:brightness(1.08)}}
.mtb-row{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center}
.mtb-grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--col,260px)),1fr))}
.mtb-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);align-items:center}
.mtb-card{background:var(--c-bg);border:1px solid var(--c-line);border-radius:var(--r);overflow:hidden}
.mtb-alt .mtb-card{background:var(--c-bg)}
.mtb-card .mtb-pad{padding:18px 20px 20px}
.mtb-pic{width:100%;object-fit:cover;border-radius:var(--r);background:var(--c-surface)}
.mtb-ratio-1{aspect-ratio:1}.mtb-ratio-43{aspect-ratio:4/3}.mtb-ratio-34{aspect-ratio:3/4}.mtb-ratio-169{aspect-ratio:16/9}.mtb-ratio-45{aspect-ratio:4/5}
.mtb-card .mtb-pic{border-radius:0}
.mtb-price{font-weight:600;color:var(--c-accent);white-space:nowrap}
.mtb-tag{display:inline-block;font-size:14px;font-weight:600;padding:3px 12px;border-radius:999px;background:var(--c-surface);color:var(--c-ink)}
.mtb-list{list-style:none;margin:0;padding:0}
.mtb-list li{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--c-line)}
.mtb-list li span:first-child{font-weight:600}
.mtb-list small{display:block;font-weight:400;color:var(--c-muted);font-size:15px}
.mtb-quote{margin:0;padding:24px;border-radius:var(--r);background:var(--c-bg);border:1px solid var(--c-line)}
.mtb-quote p{font-size:1.06em}.mtb-quote footer{color:var(--c-muted);font-size:15px}
.mtb-faq details{border-bottom:1px solid var(--c-line);padding:6px 0}
.mtb-faq summary{cursor:pointer;font-weight:600;padding:12px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}
.mtb-faq summary::after{content:"+";font-size:22px;line-height:1;color:var(--c-accent)}
.mtb-faq details[open] summary::after{content:"−"}
.mtb-faq details p{color:var(--c-muted)}
.mtb-map{width:100%;aspect-ratio:16/9;border:0;border-radius:var(--r);background:var(--c-surface);display:block}
.mtb-video{width:100%;aspect-ratio:16/9;border:0;border-radius:var(--r);display:block;background:#000}
.mtb-hr{border:0;border-top:1px solid var(--c-line);margin:0}
.mtb-fact b{display:block;font-size:17px}.mtb-fact span{color:var(--c-muted);font-size:15.5px;line-height:1.6;display:block}
.mtb-stat b{display:block;font:500 clamp(34px,4vw,52px)/1.1 var(--f-display);color:var(--c-accent)}
/* header */
.mtb-header{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--c-bg) 94%,transparent);backdrop-filter:saturate(1.4) blur(8px);border-bottom:1px solid var(--c-line)}
.mtb-header .mtb-in{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:72px}
.mtb-logo{display:flex;align-items:center;gap:10px;font:600 22px/1.2 var(--f-display);text-decoration:none;white-space:nowrap}
.mtb-logo img{width:44px;height:44px;border-radius:50%;object-fit:cover}
.mtb-nav{display:flex;gap:4px}.mtb-nav a{padding:10px 12px;text-decoration:none;border-radius:var(--r)}
@media(hover:hover){.mtb-nav a:hover{color:var(--c-accent)}}
.mtb-header .mtb-btn{min-height:44px;padding:8px 18px}
.mtb-bar{background:var(--c-accent);color:var(--c-accent-ink);text-align:center;font-size:15px;padding:8px 16px}
/* heroes */
.mtb-hero-photo{position:relative;min-height:min(86svh,760px);display:grid;align-items:end;color:#fff;background:#222}
.mtb-hero-photo>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mtb-hero-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.66),rgba(0,0,0,.08) 62%)}
.mtb-hero-photo .mtb-in{position:relative;z-index:1;padding-block:64px;width:100%}
.mtb-hero-photo p{font-size:1.15em;max-width:32em;opacity:.92}
.mtb-hero-type{padding-block:clamp(70px,12vw,150px);background:var(--c-accent);color:var(--c-accent-ink)}
.mtb-hero-type h1{font-size:clamp(48px,10vw,128px);line-height:1.15;margin-bottom:.3em}
.mtb-hero-type .mtb-btn{background:var(--c-accent-ink);color:var(--c-accent);border-color:var(--c-accent-ink)}
.mtb-hero-type .mtb-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:48px}
/* footer */
.mtb-footer{background:var(--c-ink);color:var(--c-bg);padding-block:56px 28px;font-size:15.5px}
.mtb-footer .mtb-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px;margin-bottom:34px}
.mtb-footer h3{color:var(--c-bg);font-size:17px}
.mtb-footer a{text-decoration:none;opacity:.85}.mtb-footer p{opacity:.8;margin:0 0 .4em}
.mtb-credit{border-top:1px solid color-mix(in srgb,var(--c-bg) 18%,transparent);padding-top:18px;font-size:14px;opacity:.7;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}
/* floating WhatsApp */
.mtb-float{position:fixed;inset-inline-end:18px;bottom:18px;z-index:40;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:10px 20px;border-radius:999px;background:#0b6b3a;color:#fff;font:600 16px/1 var(--f-text);text-decoration:none;box-shadow:0 6px 22px rgba(0,0,0,.18)}
.mtb-float svg{width:22px;height:22px}
/* helpers the studio inspector uses */
@media(max-width:760px){.mtb-hide-sm{display:none!important}.mtb-split{grid-template-columns:1fr}.mtb-nav{display:none}.mtb-in{padding-inline:18px}.mtb-hero-type .mtb-strip{grid-template-columns:1fr 1fr}.mtb-hero-type .mtb-strip>*:nth-child(3){display:none}.mtb-sec{padding-block:calc(var(--sp)*.68)}}
@media(min-width:761px){.mtb-hide-lg{display:none!important}}
@supports (animation-timeline:view()){
 .mtb-appear{animation:mtb-appear both cubic-bezier(.23,1,.32,1);animation-timeline:view();animation-range:entry 0% entry 38%}
 .mtb-appear-zoom{animation:mtb-zoom both cubic-bezier(.23,1,.32,1);animation-timeline:view();animation-range:entry 0% entry 40%}
}
@keyframes mtb-appear{from{opacity:0;transform:translateY(28px)}}
@keyframes mtb-zoom{from{opacity:0;transform:scale(.94)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
:focus-visible{outline:2px solid var(--c-accent);outline-offset:3px}
`;
/* Helpers for sites that were not made in the studio: visibility and appear classes only. */
MTB.helperCss = `@media(max-width:760px){.mtb-hide-sm{display:none!important}}@media(min-width:761px){.mtb-hide-lg{display:none!important}}@supports (animation-timeline:view()){.mtb-appear{animation:mtb-appear both cubic-bezier(.23,1,.32,1);animation-timeline:view();animation-range:entry 0% entry 38%}.mtb-appear-zoom{animation:mtb-zoom both cubic-bezier(.23,1,.32,1);animation-timeline:view();animation-range:entry 0% entry 40%}}@keyframes mtb-appear{from{opacity:0;transform:translateY(28px)}}@keyframes mtb-zoom{from{opacity:0;transform:scale(.94)}}@media(prefers-reduced-motion:reduce){.mtb-appear,.mtb-appear-zoom{animation:none!important}}`;

/* ---------- section library ---------- */
const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
MTB.waIcon = WA_ICON;
const wa = (n,msg)=>'https://wa.me/'+String(n||'201000000000').replace(/\D/g,'')+(msg?'?text='+encodeURIComponent(msg):'');

/* Every section: id, group, names, and html(ctx). ctx = {L:'ar'|'en', t(ar,en), wa} */
const S = [];
const add = (id,group,ar,en,html)=>S.push({id,group,ar,en,html});
MTB.sections = S;
MTB.groups = [
  ['top','الأعلى','Top'],['hero','الواجهة','Hero'],['content','محتوى','Content'],['sell','بيع وأسعار','Selling'],
  ['trust','ثقة','Trust'],['contact','تواصل','Contact'],['end','النهاية','Ending']
];

add('bar','top','شريط إعلان','Announcement bar',c=>`<div class="mtb-bar" data-mtb-section="bar"><p style="margin:0">${c.t('توصيل لكل المحافظات، والدفع عند الاستلام','Delivery everywhere, pay when it arrives')}</p></div>`);
add('header','top','الهيدر والقائمة','Header and menu',c=>`<header class="mtb-header" data-mtb-section="header"><div class="mtb-in"><a class="mtb-logo" href="#top"><img src="${ph(120,120)}" width="44" height="44" alt=""><bdi>${c.t('اسم المحل','Shop name')}</bdi></a><nav class="mtb-nav" aria-label="${c.t('القائمة','Menu')}"><a href="#menu">${c.t('المنيو','Menu')}</a><a href="#gallery">${c.t('الصور','Photos')}</a><a href="#visit">${c.t('العنوان','Visit')}</a></nav><a class="mtb-btn mtb-wa" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('واتساب','WhatsApp')}</a></div></header>`);

add('hero-photo','hero','صورة كاملة وعنوان','Full photo hero',c=>`<section class="mtb-hero-photo" id="top" data-mtb-section="hero-photo"><img src="${ph(1600,1000,'#5b5046')}" width="1600" height="1000" alt="${c.t('صورة المحل من جوه','Inside the shop')}"><div class="mtb-in"><h1>${c.t('أحلى فطار في الحي','The best breakfast on the street')}</h1><p>${c.t('مفتوحين كل يوم من ٨ الصبح، والطلبات بتوصل في نص ساعة.','Open every day from 8 am, with delivery in half an hour.')}</p><div class="mtb-row"><a class="mtb-btn" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('اطلب على واتساب','Order on WhatsApp')}</a><a class="mtb-btn mtb-ghost" href="#menu">${c.t('شوف المنيو','See the menu')}</a></div></div></section>`);
add('hero-split','hero','صورة وكلام جنب بعض','Split hero',c=>`<section class="mtb-sec" id="top" data-mtb-section="hero-split"><div class="mtb-in mtb-split"><div><h1>${c.t('قصة شعر نظيفة في نص ساعة','A clean cut in thirty minutes')}</h1><p class="mtb-lead">${c.t('احجز ميعادك على واتساب وتعالى من غير انتظار.','Book on WhatsApp and walk straight in.')}</p><div class="mtb-row"><a class="mtb-btn" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('احجز ميعاد','Book a time')}</a><a class="mtb-btn mtb-ghost" href="#prices">${c.t('الأسعار','Prices')}</a></div></div><img class="mtb-pic mtb-ratio-45" src="${ph(900,1125)}" width="900" height="1125" alt="${c.t('صورة من الشغل','A recent cut')}"></div></section>`);
add('hero-type','hero','اسم كبير على لون','Big name on colour',c=>`<section class="mtb-hero-type" id="top" data-mtb-section="hero-type"><div class="mtb-in"><h1>${c.t('اسم المحل','Shop name')}</h1><p class="mtb-lead" style="color:inherit;opacity:.9">${c.t('جملة واحدة تقول المحل بيعمل إيه ولمين.','One line on what you do and for whom.')}</p><a class="mtb-btn" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('كلمنا على واتساب','Message us on WhatsApp')}</a><div class="mtb-strip"><img class="mtb-pic mtb-ratio-1" src="${ph(600,600)}" width="600" height="600" alt=""><img class="mtb-pic mtb-ratio-1" src="${ph(600,600,'#ddd5ca')}" width="600" height="600" alt=""><img class="mtb-pic mtb-ratio-1" src="${ph(600,600,'#d6cdc1')}" width="600" height="600" alt=""></div></div></section>`);
add('hero-center','hero','عنوان في النص','Centred headline',c=>`<section class="mtb-sec mtb-center" id="top" data-mtb-section="hero-center"><div class="mtb-in"><h1>${c.t('عنوان واضح يقول الفكرة','A clear headline that says it')}</h1><p class="mtb-lead">${c.t('سطر واحد بيشرح أهم حاجة.','One line with the most important fact.')}</p><div class="mtb-row" style="justify-content:center"><a class="mtb-btn" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('ابدأ دلوقتي','Start now')}</a></div><img class="mtb-pic mtb-ratio-169" style="margin-top:44px" src="${ph(1600,900)}" width="1600" height="900" alt=""></div></section>`);

add('facts','content','أربع مميزات','Four facts',c=>`<section class="mtb-sec" data-mtb-section="facts" style="padding-block:40px;border-bottom:1px solid var(--c-line)"><div class="mtb-in mtb-grid" style="--col:200px"><div class="mtb-fact"><b>${c.t('توصيل للبيت','Home delivery')}</b><span>${c.t('لكل المحافظات','To every governorate')}</span></div><div class="mtb-fact"><b>${c.t('ادفع براحتك','Pay your way')}</b><span>${c.t('كاش أو إنستاباي','Cash or InstaPay')}</span></div><div class="mtb-fact"><b>${c.t('ضمان','Guarantee')}</b><span>${c.t('ضد عيوب الصناعة','Against manufacturing faults')}</span></div><div class="mtb-fact"><b>${c.t('محل تزوره','A real shop')}</b><span>${c.t('تعالى شوف بنفسك','Come and see')}</span></div></div></section>`);
add('about','content','عننا: صورة وكلام','About: photo and text',c=>`<section class="mtb-sec" id="about" data-mtb-section="about"><div class="mtb-in mtb-split"><img class="mtb-pic mtb-ratio-43" src="${ph(1000,750)}" width="1000" height="750" alt=""><div><h2>${c.t('بدأنا من محل صغير في الحي','We started as a small shop on this street')}</h2><p class="mtb-muted">${c.t('اكتب هنا قصة المحل في سطرين أو تلاتة: بدأ إمتى، وبيعمل إيه أحسن من غيره، ومين اللي بيشتغل فيه.','Tell the story in two or three lines: when it started, what it does best and who works there.')}</p><a class="mtb-btn mtb-ghost" href="#visit">${c.t('زورنا','Visit us')}</a></div></div></section>`);
add('text','content','عنوان وفقرة','Heading and text',c=>`<section class="mtb-sec" data-mtb-section="text"><div class="mtb-in" style="max-width:820px"><h2>${c.t('عنوان القسم','Section heading')}</h2><p class="mtb-muted">${c.t('اكتب الكلام هنا. دوس مرتين على أي كلمة عشان تعدلها.','Write here. Double tap any text to change it.')}</p></div></section>`);
add('gallery','content','معرض صور','Photo gallery',c=>`<section class="mtb-sec" id="gallery" data-mtb-section="gallery"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('من جوه المحل','Inside the shop')}</h2></div><div class="mtb-grid" style="--col:240px">${[0,1,2,3,4,5].map(i=>`<img class="mtb-pic mtb-ratio-1" loading="lazy" src="${ph(700,700,['#e7e1d8','#ddd5ca','#d6cdc1'][i%3])}" width="700" height="700" alt="">`).join('')}</div></div></section>`);
add('stats','content','أرقام','Numbers',c=>`<section class="mtb-sec mtb-alt mtb-center" data-mtb-section="stats"><div class="mtb-in mtb-grid" style="--col:180px"><div class="mtb-stat"><b>12</b><span class="mtb-muted">${c.t('سنة في الحي','years on the street')}</span></div><div class="mtb-stat"><b>4.8</b><span class="mtb-muted">${c.t('تقييم جوجل','Google rating')}</span></div><div class="mtb-stat"><b>30</b><span class="mtb-muted">${c.t('دقيقة توصيل','minute delivery')}</span></div></div><p class="mtb-muted" style="font-size:14px;margin-top:22px">${c.t('أرقام للعرض بس، غيرها بالأرقام الحقيقية.','Sample numbers, replace with real ones.')}</p></section>`);
add('video','content','فيديو','Video',c=>`<section class="mtb-sec" data-mtb-section="video"><div class="mtb-in" style="max-width:980px"><div class="mtb-head mtb-center"><h2>${c.t('شوف المحل في دقيقة','See the shop in a minute')}</h2></div><iframe class="mtb-video" src="https://www.youtube-nocookie.com/embed/ScMzIvxBSi4" title="${c.t('فيديو','Video')}" loading="lazy" allowfullscreen></iframe></div></section>`);

add('products','sell','منتجات','Products',c=>`<section class="mtb-sec" id="shop" data-mtb-section="products"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('المنتجات','Products')}</h2><p class="mtb-muted">${c.t('الأسعار للعرض بس.','Prices are samples.')}</p></div><div class="mtb-grid" style="--col:250px">${[1,2,3,4].map(i=>`<article class="mtb-card"><img class="mtb-pic mtb-ratio-45" loading="lazy" src="${ph(800,1000,['#e7e1d8','#ddd5ca','#d6cdc1','#e2dace'][i-1])}" width="800" height="1000" alt=""><div class="mtb-pad"><h3>${c.t('اسم المنتج '+i,'Product '+i)}</h3><p class="mtb-muted" style="font-size:15px">${c.t('وصف قصير في سطر.','A short line about it.')}</p><div class="mtb-row" style="justify-content:space-between"><span class="mtb-price">${c.t((i*150)+' ج.م','EGP '+(i*150))}</span><a class="mtb-btn mtb-ghost" style="min-height:44px;padding:6px 16px" href="${wa(c.wa,c.t('عايز أطلب: اسم المنتج '+i,'I would like to order: Product '+i))}" target="_blank" rel="noopener">${c.t('اطلب','Order')}</a></div></div></article>`).join('')}</div></div></section>`);
add('menu','sell','منيو بالأسعار','Menu with prices',c=>`<section class="mtb-sec" id="menu" data-mtb-section="menu"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('المنيو','Menu')}</h2><p class="mtb-muted">${c.t('الأسعار للعرض بس.','Sample prices.')}</p></div><div class="mtb-grid" style="--col:320px;gap:40px">${[[c.t('مشروبات سخنة','Hot drinks'),[[c.t('قهوة تركي','Turkish coffee'),40],[c.t('لاتيه','Latte'),65],[c.t('شاي بالنعناع','Mint tea'),30]]],[c.t('فطار','Breakfast'),[[c.t('فول وطعمية','Foul and falafel'),55],[c.t('شكشوكة','Shakshuka'),70],[c.t('كرواسون','Croissant'),45]]]].map(([h,items])=>`<div><h3>${h}</h3><ul class="mtb-list">${items.map(([n,p])=>`<li><span>${n}<small>${c.t('وصف قصير','Short note')}</small></span><span class="mtb-price">${c.t(p+' ج.م','EGP '+p)}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>`);
add('services','sell','خدمات بالأسعار','Services with prices',c=>`<section class="mtb-sec mtb-alt" id="prices" data-mtb-section="services"><div class="mtb-in" style="max-width:860px"><div class="mtb-head"><h2>${c.t('الخدمات والأسعار','Services and prices')}</h2></div><ul class="mtb-list">${[[c.t('قص شعر','Haircut'),c.t('٣٠ دقيقة','30 minutes'),150],[c.t('دقن','Beard trim'),c.t('١٥ دقيقة','15 minutes'),80],[c.t('قص ودقن','Cut and beard'),c.t('٤٥ دقيقة','45 minutes'),200],[c.t('تنظيف بشرة','Facial'),c.t('٤٠ دقيقة','40 minutes'),250]].map(([n,d,p])=>`<li><span>${n}<small>${d}</small></span><span class="mtb-price">${c.t(p+' ج.م','EGP '+p)}</span></li>`).join('')}</ul><p class="mtb-muted" style="font-size:14px;margin-top:14px">${c.t('أسعار للعرض بس.','Sample prices.')}</p></div></section>`);
add('plans','sell','باقات واشتراكات','Plans',c=>`<section class="mtb-sec" id="plans" data-mtb-section="plans"><div class="mtb-in"><div class="mtb-head mtb-center"><h2>${c.t('الاشتراكات','Memberships')}</h2></div><div class="mtb-grid" style="--col:260px">${[[c.t('شهر','1 month'),600],[c.t('٣ شهور','3 months'),1500],[c.t('سنة','1 year'),5000]].map(([n,p],i)=>`<div class="mtb-card" style="padding:28px${i==1?';border-color:var(--c-accent);border-width:2px':''}"><h3>${n}</h3><p class="mtb-stat"><b>${c.t(p+' ج.م','EGP '+p)}</b></p><ul style="padding-inline-start:18px;color:var(--c-muted)"><li>${c.t('دخول كل يوم','Daily entry')}</li><li>${c.t('مدرب في أول زيارة','Coach on your first visit')}</li></ul><a class="mtb-btn${i==1?'':' mtb-ghost'}" style="width:100%" href="${wa(c.wa,c.t('عايز أشترك: '+n,'I want to join: '+n))}" target="_blank" rel="noopener">${c.t('اشترك','Join')}</a></div>`).join('')}</div><p class="mtb-muted mtb-center" style="font-size:14px;margin-top:16px">${c.t('أسعار للعرض بس.','Sample prices.')}</p></div></section>`);
add('offer','sell','عرض أو خصم','Offer band',c=>`<section class="mtb-sec mtb-alt" data-mtb-section="offer"><div class="mtb-in mtb-split"><div><span class="mtb-tag">${c.t('عرض الأسبوع','This week')}</span><h2 style="margin-top:14px">${c.t('اكتب العرض هنا','Write the offer here')}</h2><p class="mtb-muted">${c.t('قول الخصم والمدة بوضوح.','Say the discount and the dates clearly.')}</p><a class="mtb-btn" href="${wa(c.wa,c.t('عايز أعرف عن العرض','Tell me about the offer'))}" target="_blank" rel="noopener">${c.t('اسأل عن العرض','Ask about the offer')}</a></div><img class="mtb-pic mtb-ratio-43" src="${ph(1000,750)}" width="1000" height="750" alt=""></div></section>`);

add('reviews','trust','آراء العملاء','Customer reviews',c=>`<section class="mtb-sec mtb-alt" data-mtb-section="reviews"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('الناس بتقول إيه','What people say')}</h2><p class="mtb-muted">${c.t('حط هنا رسايل حقيقية من العملاء.','Put real customer messages here.')}</p></div><div class="mtb-grid" style="--col:280px">${[1,2,3].map(i=>`<blockquote class="mtb-quote"><p>${c.t('اكتب رأي العميل هنا بكلامه.','The customer\'s words go here.')}</p><footer>${c.t('اسم العميل','Customer name')}</footer></blockquote>`).join('')}</div></div></section>`);
add('logos','trust','شركاء وماركات','Brands we carry',c=>`<section class="mtb-sec" data-mtb-section="logos" style="padding-block:48px"><div class="mtb-in mtb-center"><p class="mtb-muted">${c.t('ماركات عندنا','Brands we carry')}</p><div class="mtb-row" style="justify-content:center;gap:34px;opacity:.7">${[1,2,3,4,5].map(i=>`<img src="${ph(240,100,'#efeae3')}" width="120" height="50" alt="">`).join('')}</div></div></section>`);
add('faq','trust','أسئلة متكررة','Questions',c=>`<section class="mtb-sec" id="faq" data-mtb-section="faq"><div class="mtb-in mtb-faq" style="max-width:860px"><div class="mtb-head"><h2>${c.t('قبل ما تطلب','Before you order')}</h2></div>${[[c.t('التوصيل بياخد قد إيه؟','How long does delivery take?'),c.t('من يوم لتلات أيام حسب المحافظة.','One to three days, depending on where you are.')],[c.t('أدفع إزاي؟','How do I pay?'),c.t('كاش عند الاستلام أو إنستاباي.','Cash on delivery or InstaPay.')],[c.t('أقدر أبدل؟','Can I exchange?'),c.t('أيوه، خلال ١٤ يوم.','Yes, within 14 days.')]].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`);

add('hours','contact','المواعيد والعنوان','Hours and address',c=>`<section class="mtb-sec mtb-alt" id="visit" data-mtb-section="hours"><div class="mtb-in mtb-split" style="align-items:start"><div><h2>${c.t('تعالى زورنا','Come and visit')}</h2><p class="mtb-lead">${c.t('العنوان بالتفصيل هنا، جنب علامة مشهورة.','The full address, next to a landmark.')}</p><div class="mtb-row"><a class="mtb-btn" href="https://www.google.com/maps/search/?api=1&query=Giza" target="_blank" rel="noopener">${c.t('افتح الخريطة','Open the map')}</a><a class="mtb-btn mtb-ghost" href="tel:+201000000000"><bdi dir="ltr">0100 000 0000</bdi></a></div></div><ul class="mtb-list">${[[c.t('السبت للخميس','Saturday to Thursday'),c.t('١٠ ص - ١١ م','10 am - 11 pm')],[c.t('الجمعة','Friday'),c.t('٢ م - ١١ م','2 pm - 11 pm')]].map(([d,h])=>`<li><span>${d}</span><span>${h}</span></li>`).join('')}</ul></div></section>`);
add('map','contact','خريطة','Map',c=>`<section class="mtb-sec" data-mtb-section="map"><div class="mtb-in"><iframe class="mtb-map" loading="lazy" title="${c.t('الخريطة','Map')}" src="https://www.google.com/maps?q=${encodeURIComponent('Giza, Egypt')}&output=embed"></iframe></div></section>`);
add('steps','content','خطوات الطلب','How it works',c=>`<section class="mtb-sec mtb-center" id="how" data-mtb-section="steps"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('تطلب إزاي؟','How to order')}</h2></div><ol class="mtb-steps">${[[c.t('اختار','Pick'),c.t('شوف المنتجات واختار اللي عاجبك.','Look through the items and pick what you like.')],[c.t('ابعت','Message'),c.t('ابعتلنا على واتساب ونأكد معاك.','Send us a WhatsApp message and we confirm.')],[c.t('استلم','Receive'),c.t('بيوصلك لحد البيت وتدفع وقت الاستلام.','It comes to your door and you pay on delivery.')]].map(([h,p],i)=>`<li><b>${i+1}</b><h3>${h}</h3><p class="mtb-muted">${p}</p></li>`).join('')}</ol></div></section>`);
add('team','content','الفريق','Team',c=>`<section class="mtb-sec" id="team" data-mtb-section="team"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('مين بيخدمك','Who looks after you')}</h2></div><div class="mtb-grid" style="--col:220px">${[0,1,2].map(i=>`<figure class="mtb-member"><img class="mtb-pic mtb-ratio-1" loading="lazy" src="${ph(600,600)}" width="600" height="600" alt=""><figcaption><b>${c.t('الاسم','Name')}</b><span class="mtb-muted">${c.t('الدور','Role')}</span></figcaption></figure>`).join('')}</div></div></section>`);
add('beforeafter','content','قبل وبعد','Before and after',c=>`<section class="mtb-sec mtb-alt" id="results" data-mtb-section="beforeafter"><div class="mtb-in"><div class="mtb-head"><h2>${c.t('قبل وبعد','Before and after')}</h2><p class="mtb-muted">${c.t('حط صورة قبل الشغل وصورة بعده.','Add a photo from before the work and one from after.')}</p></div><div class="mtb-ba"><figure><img class="mtb-pic mtb-ratio-43" loading="lazy" src="${ph(900,675,'#d9d4cc')}" width="900" height="675" alt=""><figcaption>${c.t('قبل','Before')}</figcaption></figure><figure><img class="mtb-pic mtb-ratio-43" loading="lazy" src="${ph(900,675,'#e9e3d9')}" width="900" height="675" alt=""><figcaption>${c.t('بعد','After')}</figcaption></figure></div></div></section>`);
add('social','contact','لينكات السوشيال','Social links',c=>`<section class="mtb-sec mtb-center" data-mtb-section="social"><div class="mtb-in"><h2>${c.t('تابعنا','Follow us')}</h2><div class="mtb-row" style="justify-content:center;margin-top:18px"><a class="mtb-btn mtb-ghost" href="https://instagram.com/" target="_blank" rel="noopener">Instagram</a><a class="mtb-btn mtb-ghost" href="https://facebook.com/" target="_blank" rel="noopener">Facebook</a><a class="mtb-btn mtb-ghost" href="https://tiktok.com/" target="_blank" rel="noopener">TikTok</a><a class="mtb-btn mtb-wa" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('واتساب','WhatsApp')}</a></div></div></section>`);
add('order','contact','فورم طلب على واتساب','WhatsApp order form',c=>`<section class="mtb-sec mtb-alt" id="order" data-mtb-section="order"><div class="mtb-in" style="max-width:720px"><h2>${c.t('اطلب من هنا','Order here')}</h2><p class="mtb-lead">${c.t('اكتب طلبك ودوس إرسال، هيفتحلك واتساب والرسالة جاهزة.','Write your order and press send. WhatsApp opens with the message ready.')}</p><form class="mtb-form" action="${wa(c.wa)}" method="get" target="_blank"><label><span>${c.t('طلبك','Your order')}</span><textarea name="text" rows="5" required placeholder="${c.t('الاسم:\nالطلب:\nالعنوان:','Name:\nOrder:\nAddress:')}"></textarea></label><button class="mtb-btn mtb-wa" type="submit">${WA_ICON.replace('<svg','<svg width="20" height="20"')}${c.t('ابعت على واتساب','Send on WhatsApp')}</button></form></div></section>`);
add('contact','contact','تواصل معانا','Contact',c=>`<section class="mtb-sec mtb-center" id="contact" data-mtb-section="contact"><div class="mtb-in" style="max-width:760px"><h2>${c.t('عندك سؤال؟ كلمنا','Questions? Message us')}</h2><p class="mtb-lead">${c.t('بنرد على واتساب في خلال ساعة في مواعيد العمل.','We answer on WhatsApp within an hour during opening hours.')}</p><div class="mtb-row" style="justify-content:center"><a class="mtb-btn mtb-wa" href="${wa(c.wa)}" target="_blank" rel="noopener">${WA_ICON.replace('<svg','<svg width="20" height="20"')}${c.t('كلمنا على واتساب','Message on WhatsApp')}</a><a class="mtb-btn mtb-ghost" href="https://instagram.com/" target="_blank" rel="noopener">${c.t('إنستجرام','Instagram')}</a></div></div></section>`);
add('cta','end','دعوة للطلب','Call to action band',c=>`<section class="mtb-sec mtb-dark mtb-center" data-mtb-section="cta"><div class="mtb-in" style="max-width:780px"><h2>${c.t('جاهز تطلب؟','Ready to order?')}</h2><p class="mtb-muted">${c.t('ابعتلنا على واتساب وإحنا نكمل معاك.','Send us a WhatsApp message and we take it from there.')}</p><a class="mtb-btn" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('اطلب على واتساب','Order on WhatsApp')}</a></div></section>`);
add('footer','end','الفوتر','Footer',c=>`<footer class="mtb-footer" data-mtb-section="footer"><div class="mtb-in"><div class="mtb-cols"><div><h3>${c.t('اسم المحل','Shop name')}</h3><p>${c.t('سطر قصير عن المحل.','One short line about the shop.')}</p></div><div><h3>${c.t('العنوان','Address')}</h3><p>${c.t('الجيزة، مصر','Giza, Egypt')}</p></div><div><h3>${c.t('تواصل','Contact')}</h3><p><a href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('واتساب','WhatsApp')}</a></p><p><a href="https://instagram.com/" target="_blank" rel="noopener">${c.t('إنستجرام','Instagram')}</a></p></div></div><div class="mtb-credit"><span>© <span>${new Date().getFullYear()}</span> ${c.t('اسم المحل','Shop name')}</span><span>MT Bokra by Mohamed Tony</span></div></div></footer>`);

/* ---------- single elements ---------- */
MTB.elements = [
  {id:'h2',ar:'عنوان',en:'Heading',html:c=>`<h2>${c.t('عنوان جديد','New heading')}</h2>`},
  {id:'h3',ar:'عنوان صغير',en:'Small heading',html:c=>`<h3>${c.t('عنوان صغير','Small heading')}</h3>`},
  {id:'p',ar:'فقرة',en:'Paragraph',html:c=>`<p>${c.t('اكتب هنا.','Write here.')}</p>`},
  {id:'btn',ar:'زرار',en:'Button',html:c=>`<a class="mtb-btn" href="#">${c.t('زرار','Button')}</a>`},
  {id:'wabtn',ar:'زرار واتساب',en:'WhatsApp button',html:c=>`<a class="mtb-btn mtb-wa" href="${wa(c.wa)}" target="_blank" rel="noopener">${c.t('كلمنا على واتساب','Message on WhatsApp')}</a>`},
  {id:'img',ar:'صورة',en:'Image',html:c=>`<img class="mtb-pic mtb-ratio-43" src="${ph(1000,750)}" width="1000" height="750" alt="">`},
  {id:'list',ar:'قائمة',en:'List',html:c=>`<ul><li>${c.t('أول نقطة','First point')}</li><li>${c.t('تاني نقطة','Second point')}</li></ul>`},
  {id:'price',ar:'سطر سعر',en:'Price row',html:c=>`<ul class="mtb-list"><li><span>${c.t('اسم الصنف','Item')}</span><span class="mtb-price">${c.t('١٠٠ ج.م','EGP 100')}</span></li></ul>`},
  {id:'cols2',ar:'عمودين',en:'Two columns',html:c=>`<div class="mtb-split"><div><h3>${c.t('عمود أول','First column')}</h3><p>${c.t('كلام','Text')}</p></div><div><h3>${c.t('عمود تاني','Second column')}</h3><p>${c.t('كلام','Text')}</p></div></div>`},
  {id:'cols3',ar:'تلات كروت',en:'Three cards',html:c=>`<div class="mtb-grid" style="--col:220px">${[1,2,3].map(()=>`<div class="mtb-card"><div class="mtb-pad"><h3>${c.t('عنوان','Title')}</h3><p class="mtb-muted">${c.t('كلام قصير','Short text')}</p></div></div>`).join('')}</div>`},
  {id:'quote',ar:'رأي عميل',en:'Quote',html:c=>`<blockquote class="mtb-quote"><p>${c.t('كلام العميل','Customer words')}</p><footer>${c.t('الاسم','Name')}</footer></blockquote>`},
  {id:'spacer',ar:'مسافة',en:'Spacer',html:c=>`<div style="height:48px" aria-hidden="true"></div>`},
  {id:'hr',ar:'خط فاصل',en:'Divider',html:c=>`<hr class="mtb-hr">`},
  {id:'mapel',ar:'خريطة',en:'Map',html:c=>`<iframe class="mtb-map" loading="lazy" title="${c.t('الخريطة','Map')}" src="https://www.google.com/maps?q=Giza&output=embed"></iframe>`},
  {id:'videoel',ar:'فيديو يوتيوب',en:'YouTube video',html:c=>`<iframe class="mtb-video" loading="lazy" title="${c.t('فيديو','Video')}" src="https://www.youtube-nocookie.com/embed/ScMzIvxBSi4" allowfullscreen></iframe>`},
  {id:'code',ar:'كود HTML',en:'Custom HTML',html:c=>`<div data-mtb-code="1"><p>${c.t('اختار العنصر ده وعدل الكود من "متقدم".','Select this and edit its code under Advanced.')}</p></div>`}
];

/* ---------- templates ---------- */
MTB.templates = [
  {id:'blank',ar:'صفحة فاضية',en:'Blank page',desc:['هيدر وفوتر بس','Header and footer only'],palette:'ivory',fonts:['Alexandria','IBM Plex Sans Arabic'],sections:['header','hero-center','footer']},
  {id:'cafe',ar:'كافيه ومطعم',en:'Café or restaurant',desc:['المنيو بالأسعار من أول شاشة','Menu with prices up front'],palette:'coffee',fonts:['El Messiri','Readex Pro'],sections:['header','hero-photo','menu','gallery','reviews','hours','map','cta','footer']},
  {id:'barber',ar:'حلاق وصالون',en:'Barber or salon',desc:['حجز وخدمات بالأسعار','Booking and prices'],palette:'barber',fonts:['Reem Kufi','IBM Plex Sans Arabic'],sections:['header','hero-split','services','gallery','reviews','hours','footer']},
  {id:'shop',ar:'محل ومتجر',en:'Shop',desc:['منتجات وطلب على واتساب','Products, order on WhatsApp'],palette:'ivory',fonts:['Alexandria','IBM Plex Sans Arabic'],sections:['bar','header','hero-split','facts','products','offer','reviews','faq','hours','footer']},
  {id:'beauty',ar:'بيوتي سنتر',en:'Beauty centre',desc:['خدمات وصور شغل','Services and results'],palette:'blush',fonts:['Lemonada','Readex Pro'],sections:['header','hero-type','services','gallery','reviews','faq','hours','footer']},
  {id:'gym',ar:'جيم',en:'Gym',desc:['اشتراكات ومواعيد','Memberships and hours'],palette:'night',fonts:['Lalezar','Rubik'],sections:['header','hero-photo','plans','stats','gallery','hours','cta','footer']},
  {id:'finishing',ar:'تشطيب وديكور',en:'Finishing and interiors',desc:['قبل وبعد وخطوات الشغل','Before and after, how we work'],palette:'ivory',fonts:['Alexandria','IBM Plex Sans Arabic'],sections:['header','hero-photo','facts','beforeafter','steps','gallery','reviews','order','footer']},
  {id:'pharmacy',ar:'صيدلية',en:'Pharmacy',desc:['طلب على واتساب وتوصيل','WhatsApp orders and delivery'],palette:'clinic',fonts:['Noto Kufi Arabic','Noto Sans Arabic'],sections:['bar','header','hero-split','steps','order','hours','map','footer']},
  {id:'clinic',ar:'عيادة',en:'Clinic',desc:['خدمات وحجز','Services and booking'],palette:'clinic',fonts:['Noto Kufi Arabic','Noto Sans Arabic'],sections:['header','hero-split','facts','services','about','faq','hours','map','footer']}
];

MTB.ctx = function(lang,waNum){ return {L:lang, t:(a,e)=>lang==='en'?e:a, wa:waNum||'201000000000'}; };
MTB.sectionHtml = function(id,lang,waNum){ const s=S.find(x=>x.id===id); return s? s.html(MTB.ctx(lang,waNum)) : ''; };

/* Build a full studio page from a template */
MTB.buildPage = function(tplId, opts){
  opts = opts||{};
  const tpl = MTB.templates.find(t=>t.id===tplId) || MTB.templates[0];
  const lang = opts.lang||'ar', dir = lang==='en'?'ltr':'rtl';
  const pal = MTB.palettes.find(p=>p.id===tpl.palette)||MTB.palettes[0];
  const theme = Object.assign(MTB.defaultTheme(), pal.v, {palette:pal.id, display:tpl.fonts[0], text:tpl.fonts[1]});
  const outside = {bar:1,header:1,footer:1};
  const pre = tpl.sections.filter(id=>id==='bar'||id==='header').map(id=>MTB.sectionHtml(id,lang,opts.wa)).join('\n');
  const mid = tpl.sections.filter(id=>!outside[id]).map(id=>MTB.sectionHtml(id,lang,opts.wa)).join('\n');
  const post = tpl.sections.filter(id=>id==='footer').map(id=>MTB.sectionHtml(id,lang,opts.wa)).join('\n');
  const title = opts.title || (lang==='en'?'Shop name':'اسم المحل');
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="">
<meta property="og:title" content="${title}">
<meta name="generator" content="MT Bokra Studio by Mohamed Tony">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" id="mtb-fonts" href="${MTB.fontsHref([theme.display,theme.text])}">
<style id="mtb-theme" data-theme='${JSON.stringify(theme)}'>${MTB.themeCss(theme)}</style>
<style id="mtb-base">${MTB.baseCss}</style>
<style id="mtb-custom"></style>
</head>
<body class="mtb">
${pre}
<main>
${mid}
</main>
${post}
</body>
</html>`;
};
})();

/* small live previews of a section or a template, drawn in a scaled frame */
(function(){
  const MTB=window.MTB;
  MTB.previewDoc = function(inner, opts){
    opts=opts||{}; const lang=opts.lang||'ar', dir=lang==='en'?'ltr':'rtl';
    const th = Object.assign(MTB.defaultTheme(), opts.theme||{});
    return `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><style>${MTB.themeCss(th)}${MTB.baseCss}html,body{margin:0;overflow:hidden;pointer-events:none}.mtb-appear,.mtb-appear-zoom{animation:none!important}</style></head><body class="mtb">${inner}</body></html>`;
  };
  MTB.fitPreviews = function(root){
    requestAnimationFrame(()=>{ (root||document).querySelectorAll('.pvbox .pv').forEach(f=>{ const box=f.parentElement; const bw=box.clientWidth; if(!bw) return; const k=bw/(+f.dataset.w||900); f.style.transform='scale('+k+')'; f.style.height=Math.ceil(box.clientHeight/k)+'px'; }); });
  };
  window.addEventListener('resize', ()=>MTB.fitPreviews());
  MTB.previewFrame = function(html, w, scale){
    return `<iframe class="pv" data-w="${w}" loading="lazy" tabindex="-1" aria-hidden="true" scrolling="no" sandbox="" style="width:${w}px;height:${Math.round(1/scale*100)}%;transform:scale(${scale})" srcdoc="${html.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"></iframe>`;
  };
})();
