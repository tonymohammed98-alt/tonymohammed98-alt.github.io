/* MT Bokra Studio by Mohamed Tony. Interface words in Arabic and English. */
(function(){
const MTB = window.MTB = window.MTB || {};
const D = {
 projects:['المشاريع','Projects'], undo:['رجوع (Ctrl+Z)','Undo (Ctrl+Z)'], redo:['إعادة (Ctrl+Y)','Redo (Ctrl+Y)'],
 phone:['موبايل','Phone'], tablet:['تابلت','Tablet'], desktop:['كمبيوتر','Desktop'], preview:['معاينة زي الزائر','Preview as a visitor'],
 client:['وضع العميل: الصفحة بس وتعدل قدامه','Client mode: just the page, edit in front of them'], uilang:['English','عربي'],
 claude:['Claude','Claude'], export:['تصدير','Export'], publish:['نشر','Publish'], add:['إضافة','Add'], layers:['الطبقات','Layers'], edit:['تعديل','Edit'],
 theme:['الألوان والخطوط','Theme'], page:['الصفحة','Page'], media:['الصور','Photos'], done:['تمام','Done'], exit:['خروج','Exit'],
 saved:['اتحفظ','Saved'], saving:['بيتحفظ…','Saving…'], sections:['أقسام','Sections'], elements:['عناصر','Elements'], myblocks:['بلوكاتي','My blocks'],
 search:['دور…','Search…'], addHint:['الإضافة بتنزل بعد القسم المختار.','New items go after the selected section.'],
 noMyBlocks:['اختار أي جزء ودوس "احفظه كبلوك" عشان يظهر هنا وتستخدمه في أي موقع.','Select any part and press "Save as block" to reuse it on any site.'],
 selectSomething:['دوس على أي حاجة في الصفحة عشان تعدلها.','Tap anything on the page to edit it.'],
 selectTip:['دوس مرة عشان تختار، ودوس تاني على الكلام عشان تكتب.','Tap once to select, tap the text again to type.'],
 content:['المحتوى','Content'], style:['الشكل','Style'], layout:['الترتيب','Layout'], advanced:['متقدم','Advanced'],
 text:['الكلام','Text'], font:['الخط','Font'], size:['الحجم','Size'], weight:['السُمك','Weight'], lineh:['المسافة بين السطور','Line height'],
 letter:['مسافة الحروف','Letter spacing'], color:['اللون','Colour'], bg:['الخلفية','Background'], align:['المحاذاة','Align'],
 bgimg:['صورة خلفية','Background photo'], opacity:['الشفافية','Opacity'], border:['الإطار','Border'], radius:['الدوران','Corner radius'],
 shadow:['الظل','Shadow'], none:['ولا حاجة','None'], soft:['خفيف','Soft'], medium:['متوسط','Medium'], strong:['قوي','Strong'],
 padding:['المسافة جوه','Padding'], margin:['المسافة بره','Margin'], width:['العرض','Width'], maxw:['أقصى عرض','Max width'],
 height:['الارتفاع','Height'], minh:['أقل ارتفاع','Min height'], display:['طريقة العرض','Display'], direction:['الاتجاه','Direction'],
 gap:['المسافة بين العناصر','Gap'], justify:['التوزيع','Justify'], items:['محاذاة العناصر','Align items'], columns:['أعمدة','Columns'],
 visibility:['الظهور','Visibility'], hidePhone:['اخفيه على الموبايل','Hide on phone'], hideDesk:['اخفيه على الكمبيوتر','Hide on desktop'],
 animation:['حركة عند الظهور','Appear on scroll'], animUp:['يطلع لفوق','Slide up'], animZoom:['يكبر','Zoom in'],
 link:['اللينك','Link'], newtab:['يفتح في صفحة جديدة','Open in a new tab'], linkType:['نوع اللينك','Link type'],
 lt_url:['صفحة','Web page'], lt_wa:['واتساب','WhatsApp'], lt_tel:['تليفون','Phone call'], lt_mail:['إيميل','Email'], lt_sec:['قسم في الصفحة','Section on this page'],
 waNum:['رقم الواتساب','WhatsApp number'], waMsg:['الرسالة الجاهزة','Ready message'], number:['الرقم','Number'],
 image:['الصورة','Image'], replace:['غير الصورة','Replace photo'], crop:['قص','Crop'], alt:['وصف الصورة','Photo description'],
 fit:['ملء الصورة','Photo fit'], cover:['تملى المكان','Fill'], contain:['كاملة','Fit whole'], fromUrl:['من لينك','From a link'],
 fromPage:['من صور الصفحة','From this page'], upload:['ارفع صورة','Upload a photo'], remove:['شيل','Remove'],
 embed:['لينك الخريطة أو الفيديو','Map or video'], mapPlace:['اسم المكان على الخريطة','Place on the map'], ytUrl:['لينك يوتيوب','YouTube link'],
 id:['الاسم (id)','Name (id)'], classes:['الكلاسات','Classes'], css:['CSS للعنصر ده','CSS for this element'], html:['كود العنصر','Element code'],
 apply:['طبّق','Apply'], copyStyle:['انسخ الشكل','Copy style'], pasteStyle:['الصق الشكل','Paste style'], saveBlock:['احفظه كبلوك','Save as block'],
 blockName:['اسم البلوك','Block name'], duplicate:['كرر','Duplicate'], delete:['امسح','Delete'], moveUp:['لفوق','Move up'], moveDown:['لتحت','Move down'],
 parent:['اختار اللي حواليه','Select parent'], editText:['اكتب','Type'], hide:['اخفي','Hide'], show:['اظهر','Show'],
 palettes:['ألوان جاهزة','Ready palettes'], colors:['الألوان','Colours'], fonts:['الخطوط','Fonts'], fDisplay:['خط العناوين','Heading font'], fText:['خط الكلام','Text font'],
 baseSize:['حجم الكلام','Text size'], corners:['دوران الزوايا','Corners'], maxWidth:['عرض الصفحة','Page width'], spacing:['المسافة بين الأقسام','Section spacing'],
 siteVars:['ألوان الموقع','Site colours'], noVars:['الموقع ده مفيهوش ألوان متغيرة. تقدر تغير لون أي عنصر من "الشكل".','This site has no colour variables. Change any element from Style.'],
 overrideFonts:['غير خطوط الموقع كله','Change the whole site font'], keep:['زي ما هو','Keep as is'],
 pTitle:['عنوان الصفحة','Page title'], pDesc:['وصف الصفحة لجوجل','Description for Google'], ogImg:['صورة المشاركة','Share image'],
 favicon:['أيقونة الموقع','Site icon'], plang:['لغة الصفحة','Page language'], arabic:['عربي','Arabic'], english:['إنجليزي','English'],
 floatWa:['زرار واتساب ثابت','Floating WhatsApp button'], customCss:['CSS إضافي للصفحة','Extra CSS for the page'],
 findReplace:['دور واستبدل','Find and replace'], find:['دور على','Find'], replaceWith:['بدله بـ','Replace with'], replaceAll:['بدل الكل','Replace all'],
 replaced:['اتبدل {n} مرة','Replaced {n} times'], check:['فحص الصفحة','Page check'], runCheck:['افحص','Check'],
 versions:['النسخ','Versions'], saveVersion:['احفظ نسخة','Save a version'], restore:['ارجع لها','Restore'], noVersions:['مفيش نسخ لسه.','No versions yet.'],
 pagePhotos:['صور الصفحة','Photos on this page'], library:['مكتبة الصور','Photo library'], uploadHint:['الصور بتصغر لوحدها عشان الموقع يفتح بسرعة.','Photos are resized so the site loads fast.'],
 newSite:['موقع جديد','New site'], fromTemplate:['ابدأ من قالب','Start from a template'], openSite:['افتح موقع موجود','Open a site'],
 importFile:['افتح ملف','Open a file'], recent:['مشاريعك','Your projects'], open:['افتح','Open'], rename:['غير الاسم','Rename'],
 empty:['لسه مفيش مشاريع.','No projects yet.'], siteUrl:['لينك الموقع','Site link'], openHint:['أي صفحة على موقعك في جيتهب. مثلا: {u}','Any page on your GitHub site, for example {u}'],
 snapshot:['خد الصفحة زي ما بتظهر (للمواقع المبنية بجافاسكريبت)','Take the page as it shows (for sites built with JavaScript)'],
 snapshotHint:['بيحول الصفحة لنسخة ثابتة تقدر تعدل كل حاجة فيها. السلة والفلاتر الخاصة بالموقع الأصلي مش هتشتغل في النسخة.','Turns the page into a static copy you can fully edit. The original cart and filters will not work in the copy.'],
 loading:['بيحمل…','Loading…'], loadFail:['مقدرتش أفتح اللينك ده. اتأكد إنه على نفس موقعك.','Could not open that link. Check it is on your own site.'],
 cancel:['إلغاء','Cancel'], ok:['تمام','OK'], close:['قفل','Close'], yes:['أيوه','Yes'], name:['الاسم','Name'],
 exportHtml:['نزّل الصفحة كملف HTML','Download the page as HTML'], exportHtmlHint:['ملف واحد، الصور جواه. تفتحه على أي جهاز أو ترفعه على أي استضافة.','One file with the photos inside. Opens anywhere and uploads to any host.'],
 exportProject:['نزّل ملف المشروع','Download the project file'], exportProjectHint:['عشان تكمل عليه في نسخة تانية من الاستوديو.','To continue in another copy of the studio.'],
 copyHtml:['انسخ الكود','Copy the code'], copied:['اتنسخ','Copied'],
 ghTitle:['النشر على جيتهب','Publish to GitHub'], ghSetup:['إعداد جيتهب','GitHub setup'], ghOwner:['صاحب الريبو','Repository owner'], ghRepo:['الريبو','Repository'],
 ghBranch:['البرانش','Branch'], ghToken:['مفتاح جيتهب (Token)','GitHub token'], ghRemember:['افتكره على الجهاز ده','Remember on this device'],
 ghTokenHint:['اعمل مفتاح "Fine-grained" من جيتهب، اختار الريبو بتاعك بس، واديله Contents: Read and write. المفتاح بيفضل على جهازك بس ومش بيتحط في الكود.','Create a fine-grained token on GitHub for your Pages repo only, with Contents: Read and write. It stays on your device and is never put in the code.'],
 ghMake:['اعمل مفتاح على جيتهب','Create a token on GitHub'], folder:['اسم الفولدر','Folder name'], folderHint:['الموقع هيبقى على: {u}','The site will be at: {u}'],
 copyAssets:['انسخ الصور جوه فولدر الموقع','Copy the photos into the site folder'], publishNow:['انشر دلوقتي','Publish now'],
 protected:['فولدرات محمية (مايتكتبش عليها)','Protected folders (never overwritten)'],
 isProtected:['الفولدر ده محمي عشان الموقع الأصلي. اختار اسم تاني.','This folder is protected to keep the original safe. Choose another name.'],
 exists:['الفولدر ده فيه موقع بالفعل. اكتب اسمه تاني عشان تأكد إنك عايز تكتب عليه:','This folder already has a site. Type its name again to replace it:'],
 publishing:['بينشر…','Publishing…'], uploadingFile:['بيرفع {f}','Uploading {f}'], published:['اتنشر. الموقع هيظهر في خلال دقيقة على:','Published. The site appears within a minute at:'],
 pubFail:['النشر موقفش. السبب: {e}','Publishing stopped: {e}'], needToken:['محتاج مفتاح جيتهب الأول.','A GitHub token is needed first.'],
 slugBad:['اسم الفولدر يكون حروف إنجليزي صغيرة وأرقام و - بس.','Use small English letters, numbers and - only.'],
 artifactPublish:['النشر على جيتهب بيشتغل من نسخة الاستوديو اللي على جيتهب. من هنا: نزّل ملف المشروع وافتحه هناك، أو انسخ الكود.','Publishing to GitHub works from the studio on your GitHub site. From here, download the project file and open it there, or copy the code.'],
 aiTitle:['اشتغل مع Claude','Work with Claude'], aiPlaceholder:['اكتب اللي عايزه… مثلا: خلي الهيدر أغمق وكبر العنوان','Say what you want… for example: make the header darker and the heading bigger'],
 send:['ابعت','Send'], aiUseSel:['ركز على العنصر المختار','Focus on the selected element'], aiThinking:['Claude بيشتغل…','Claude is working…'],
 aiDone:['خلصت','Done'], aiError:['حصلت مشكلة: {e}','Something went wrong: {e}'], aiStop:['وقّف','Stop'],
 aiOffTitle:['Claude جوه الاستوديو','Claude inside the studio'],
 aiOff:['الشات المباشر مع Claude بيشتغل في نسخة الاستوديو اللي على Claude. هنا تقدر تبعت طلبك لClaude Duet وهو يعدل الموقع على جيتهب، وتشوف تعديلاته هنا.','The live Claude chat works in the Claude copy of the studio. Here you can send your request to Claude Duet; it edits the site on GitHub and you load its changes here.'],
 aiCopy:['انسخ الطلب لClaude','Copy the request for Claude'], aiCopyHint:['بينسخ طلبك ومكان الموقع والجزء المختار. الصقه في شات Claude Duet.','Copies your request, the site folder and the selected part. Paste it in your Claude Duet chat.'],
 aiPaste:['الصق كود من Claude','Paste code from Claude'], aiPasteHint:['لو Claude بعتلك كود HTML لجزء، الصقه هنا وهيتحط مكان العنصر المختار.','If Claude sends HTML for a part, paste it here to replace the selected element.'],
 aiPull:['حمّل تعديلات Claude من جيتهب','Load Claude\'s changes from GitHub'], aiOpenClaude:['افتح نسخة Claude','Open the Claude copy'],
 aiWatch:['تابع جيتهب وقولي لما Claude يعدل','Watch GitHub and tell me when Claude edits'], aiChanged:['Claude غير الموقع على جيتهب.','Claude changed the site on GitHub.'],
 aiLoadIt:['حمّل التعديل','Load the change'], aiNoFolder:['انشر الموقع على جيتهب مرة الأول عشان Claude يشتغل عليه.','Publish the site to GitHub once so Claude can work on it.'],
 aiHello:['أهلا، أنا Claude. قولي عايز تغير إيه في الصفحة وأنا أعدله قدامك.','Hi, I am Claude. Tell me what to change on the page and I will do it right here.'],
 shortcuts:['اختصارات','Shortcuts'], welcome:['أهلا بيك في MT Bokra Studio','Welcome to MT Bokra Studio'],
 welcomeSub:['ابدأ موقع جديد، أو افتح موقع عميل وعدل عليه قدامه.','Start a new site, or open a client site and edit it in front of them.'],
 sample:['نسخة جولدن باج للتجربة','Golden Bag practice copy'], sampleDesc:['نسخة منفصلة من موقع جولدن باج. الأصلي مش بيتلمس.','A separate copy of the Golden Bag site. The original is never touched.'],
 confirmDelete:['متأكد إنك عايز تمسح "{n}"؟','Delete "{n}"?'], deleted:['اتمسح','Deleted'], undoAction:['رجوع','Undo'],
 copyOf:['نسخة من {n}','Copy of {n}'], untitled:['موقع جديد','New site'], tplPicked:['اختار شكل وابدأ','Pick a look and start'],
 cropTitle:['قص الصورة','Crop the photo'], free:['حر','Free'], cropFail:['الصورة دي من موقع تاني ومينفعش تتقص هنا. ارفعها من جهازك الأول.','This photo is from another site and can not be cropped here. Upload it from your device first.'],
 html_import_done:['اتفتح','Opened'], pasteFail:['مفيش كود صالح.','No usable code.'], emptyPage:['الصفحة فاضية. ضيف قسم من "إضافة".','The page is empty. Add a section from Add.'],
 checkH1:['لازم يكون في عنوان رئيسي واحد (h1). عندك {n}.','There should be one main heading (h1). Found {n}.'],
 checkAlt:['{n} صورة من غير وصف.','{n} photos have no description.'], checkTitle:['عنوان الصفحة ناقص أو طويل.','The page title is missing or too long.'],
 checkDesc:['وصف جوجل ناقص.','The Google description is missing.'], checkLinks:['{n} زرار لينكه فاضي (#).','{n} buttons link nowhere (#).'],
 checkOk:['كله تمام.','All good.'], checkWa:['مفيش زرار واتساب في الصفحة.','No WhatsApp button on the page.'],
 kb_undo:['رجوع','Undo'], kb_redo:['إعادة','Redo'], kb_dup:['كرر العنصر','Duplicate'], kb_del:['امسح العنصر','Delete'], kb_esc:['اخرج من الكتابة أو الاختيار','Stop typing or deselect'],
 kb_enter:['ابدأ تكتب في الكلام المختار','Start typing in the selected text'], kb_move:['حرك العنصر لفوق أو تحت','Move the element up or down'],
 kb_copy:['انسخ والصق العنصر','Copy and paste the element'], kb_save:['احفظ نسخة','Save a version'], kb_parent:['اختار اللي حواليه','Select the parent'],
 imgTooBig:['الصورة كبيرة، بصغرها…','Large photo, resizing…'], noSel:['اختار عنصر الأول.','Select an element first.'],
 sectionAdded:['اتضاف','Added'], storageFull:['المساحة على الجهاز خلصت. نزّل ملف المشروع ومسح مشاريع قديمة.','Device storage is full. Download the project file and delete old projects.'],
 scripts:['شغّل سكريبتات الموقع وانا بعدل','Run the site scripts while editing'], scriptsHint:['مقفولة عشان التعديل يبقى مضبوط. السكريبتات بترجع في الملف اللي بيتنشر.','Off so editing stays exact. The scripts are kept in the published file.'],
 connected:['متوصل','Connected'], notConnected:['مش متوصل','Not connected'], test:['جرب','Test'],
 pubSaved:['النسخة دي اتنشرت على جيتهب','This version is on GitHub'], lastPub:['آخر نشر: {d}','Last published: {d}'],
 claudeLive:['Claude متوصل','Claude is connected'], claudeLiveHint:['Claude بيقرا الصفحة ويعدلها بنفسه، وكل تعديل يترجع بـ Ctrl+Z.','Claude reads the page and edits it itself. Every change can be undone.'],
 examples:['أمثلة','Examples'], ex1:['غير ألوان الموقع لألوان كافيه دافية','Give the site warm café colours'], ex2:['اكتب قسم "عننا" لمحل حلويات','Write an "about" section for a sweet shop'],
 ex3:['ترجم الصفحة كلها للإنجليزي','Translate the whole page to English'], ex4:['اعمل قسم أسعار فيه ٦ أصناف','Add a price list with 6 items'],
 bilingualTip:['صفحة بلغتين؟ اكتب الإنجليزي في صفحة تانية واربط بينهم بزرار.','Two languages? Make an English copy as a second page and link them with a button.'],
 dupProject:['كرر المشروع','Duplicate the project'], projFile:['ملف مشروع','Project file'], fileBad:['الملف ده مش صفحة HTML ولا مشروع استوديو.','That file is not an HTML page or a studio project.']
};
let lang = 'ar';
try{ lang = localStorage.getItem('mtb.uilang') || (navigator.language||'ar').slice(0,2)==='en' && 'en' || 'ar'; }catch(e){}
MTB.uiLang = ()=>lang;
MTB.T = function(k, vars){
  const v = D[k]; let s = v ? v[lang==='en'?1:0] : k;
  if(vars) for(const n in vars) s = s.split('{'+n+'}').join(vars[n]);
  return s;
};
MTB.setUiLang = function(l){
  lang = l; try{localStorage.setItem('mtb.uilang',l);}catch(e){}
  document.documentElement.lang = l; document.documentElement.dir = l==='en'?'ltr':'rtl';
  MTB.applyI18n();
};
MTB.applyI18n = function(root){
  (root||document).querySelectorAll('[data-t]').forEach(el=>{ el.textContent = MTB.T(el.dataset.t); });
  (root||document).querySelectorAll('[data-tip]').forEach(el=>{ const s=MTB.T(el.dataset.tip); el.title=s; el.setAttribute('aria-label',s); });
};
MTB.dict = D;
})();
