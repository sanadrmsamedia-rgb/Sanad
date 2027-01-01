/* Sanad Jan 1 updates: theme, duplicate guard, recurring WhatsApp/reminder,
   gift certificate designer, sharing, committee dropdown, avatar fix. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var norm=function(s){return String(s||'').replace(/\s+/g,' ').trim()};
window.__jan1={whatsapp:'',reminderChannel:'email',reminderTiming:'day-before',gift:{shape:'arch',bg:'rose',color:'#67439f',anonymous:false,message:''}};

/* ---------- white / dark site theme ---------- */
function applyTheme(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('sanad-theme',t)}catch(e){}
 var b=$('.theme-toggle');if(b){b.textContent=t==='dark'?'☀️ أبيض':'🌙 ليلي';b.setAttribute('aria-pressed',t==='dark')}}
(function(){var saved=null;try{saved=localStorage.getItem('sanad-theme')}catch(e){}
 applyTheme(saved||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))})();
function addThemeToggle(){if($('.theme-toggle'))return;var host=$('header .actions')||$('header')||document.body;
 var b=document.createElement('button');b.type='button';b.className='theme-toggle';b.setAttribute('aria-label','تبديل المظهر الأبيض والليلي');
 b.onclick=function(){applyTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')};
 host.appendChild(b);applyTheme(document.documentElement.getAttribute('data-theme')||'light')}

/* ---------- duplicate prevention + extra fields on submissions ---------- */
var sent={};
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
function fingerprint(obj){var o={};Object.keys(obj||{}).sort().forEach(function(k){
 if(/time|date|timestamp|clientRequestId|requestId|nonce/i.test(k))return;
 var v=obj[k];if(typeof v==='string'&&v.length>400)v=v.slice(0,120)+':'+v.length;o[k]=v});return hash(JSON.stringify(o))}
function extras(){var j=window.__jan1;return{whatsapp:j.whatsapp||'',reminderChannel:j.reminderChannel,reminderTiming:j.reminderTiming,
 giftDesign:JSON.stringify(j.gift),giftAnonymous:j.gift.anonymous?'1':'',theme:document.documentElement.getAttribute('data-theme')||'light'}}
var origFetch=window.fetch;
if(origFetch&&!window.__jan1Fetch){window.__jan1Fetch=true;window.fetch=function(input,init){
 try{var url=typeof input==='string'?input:(input&&input.url)||'';var method=((init&&init.method)||(input&&input.method)||'GET').toUpperCase();
 if(method==='POST'&&init&&init.body&&(url.indexOf('script.google')>-1||url.indexOf('googleusercontent')>-1)){
  var body=init.body,obj=null,isJson=false;
  if(typeof body==='string'){try{obj=JSON.parse(body);isJson=true}catch(e){obj={};new URLSearchParams(body).forEach(function(v,k){obj[k]=v})}}
  else if(body instanceof URLSearchParams){obj={};body.forEach(function(v,k){obj[k]=v})}
  else if(window.FormData&&body instanceof FormData){obj={};body.forEach(function(v,k){obj[k]=typeof v==='string'?v:(v&&v.name?('file:'+v.name+':'+v.size):'')})}
  if(obj){var action=String(obj.action||obj.type||'submit');
   var mutating=/donat|pledge|recurr|gift|submit|register|join|contact|news|member/i.test(action)||!!obj.amount||!!obj.email;
   if(mutating){var ex=extras();Object.keys(ex).forEach(function(k){if(obj[k]==null||obj[k]==='')obj[k]=ex[k]});
    var key=action+':'+fingerprint(obj);obj.clientRequestId='sanad-'+key;
    var prev=sent[key],now=Date.now();
    if(prev&&(prev.pending||now-prev.at<10*60*1000)){alert('تم استلام هذا الطلب من قبل، ولن يتم إرساله مرة أخرى منعًا للتكرار.');
     return Promise.reject(new Error('duplicate-submission-blocked'))}
    sent[key]={at:now,pending:true};
    if(isJson)init.body=JSON.stringify(obj);
    else if(body instanceof URLSearchParams){Object.keys(ex).forEach(function(k){body.set(k,ex[k])});body.set('clientRequestId',obj.clientRequestId)}
    else if(window.FormData&&body instanceof FormData){Object.keys(ex).forEach(function(k){body.set(k,ex[k])});body.set('clientRequestId',obj.clientRequestId)}
    else init.body=new URLSearchParams(obj).toString();
    return origFetch.call(this,input,init).then(function(r){sent[key].pending=false;return r},function(err){delete sent[key];throw err});
   }}} }catch(e){if(e&&e.message==='duplicate-submission-blocked')throw e}
 return origFetch.apply(this,arguments)}}
/* disable submit buttons briefly after click (double-tap guard) */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[type=submit],input[type=submit]');
 if(!b||b.dataset.jan1Lock)return;b.dataset.jan1Lock='1';var old=b.disabled;
 setTimeout(function(){b.disabled=true},0);setTimeout(function(){b.disabled=old;delete b.dataset.jan1Lock},4000)},true);

/* hide exact duplicate cards/rows rendered twice */
function dedupeRendered(){['.news-card','article','#impactList > *','#donorList > *'].forEach(function(sel){
 var seen={};$$(sel).forEach(function(el){var k=norm(el.textContent).slice(0,300);if(k.length<12)return;
  if(seen[k]){el.style.display='none';el.setAttribute('data-duplicate-hidden','1')}else seen[k]=1})})}

/* ---------- recurring: optional WhatsApp + reminder choice ---------- */

function addPledgeExtras(){$$('button').forEach(function(btn){if(norm(btn.textContent).indexOf('ابدأ التزامك')<0)return;
 var form=btn.closest('form')||btn.parentElement;if(!form||$('.jan1-pledge',form))return;
 var box=document.createElement('div');box.className='jan1-box jan1-pledge';
 box.innerHTML='<label>رقم واتساب (اختياري)</label><input type="tel" inputmode="tel" dir="ltr" placeholder="+9665xxxxxxxx" class="jan1-whatsapp">'
 +'<label>طريقة التذكير</label><select class="jan1-reminder"><option value="email">الإيميل</option><option value="whatsapp">واتساب</option>'
 +'<option value="both">الإيميل وواتساب</option><option value="none">بدون تذكير</option></select>'
 +'<label>وقت التذكير</label><select class="jan1-timing"><option value="day-before">قبل الموعد بيوم</option>'
 +'<option value="same-day">يوم الموعد</option><option value="week-before">قبل الموعد بأسبوع</option></select>'
 +'<small>الواتساب اختياري، ويُستخدم فقط للتذكير إذا اخترته.</small>';
 btn.parentNode.insertBefore(box,btn);
 var sync=function(){window.__jan1.whatsapp=norm($('.jan1-whatsapp',box).value);
  window.__jan1.reminderChannel=$('.jan1-reminder',box).value;window.__jan1.reminderTiming=$('.jan1-timing',box).value};
 box.addEventListener('input',sync);box.addEventListener('change',sync);sync();
 btn.addEventListener('click',function(e){sync();var ch=window.__jan1.reminderChannel;
  if((ch==='whatsapp'||ch==='both')&&window.__jan1.whatsapp.replace(/\D/g,'').length<9){
   e.preventDefault();e.stopImmediatePropagation();alert('اخترت التذكير عبر واتساب، فضلًا أدخل رقم واتساب صحيحًا أو غيّر طريقة التذكير.');
   $('.jan1-whatsapp',box).focus()}},true)})}

/* ---------- share impact & news, multiple images ---------- */
function shareData(card){var h=card.querySelector('h1,h2,h3,h4');var p=card.querySelector('p');
 var imgs=$$('img',card).map(function(i){return i.currentSrc||i.src}).filter(Boolean);
 return{title:norm(h?h.textContent:'سند | Sanad'),text:norm(p?p.textContent:card.textContent).slice(0,280),url:location.href,images:imgs}}
async function shareCard(card){var d=shareData(card);
 try{if(d.images.length&&navigator.canShare){var files=[];
  for(var i=0;i<Math.min(d.images.length,5);i++){try{var r=await origFetch(d.images[i]);var b=await r.blob();
   files.push(new File([b],'sanad-'+(i+1)+'.jpg',{type:b.type||'image/jpeg'}))}catch(e){}}
  if(files.length&&navigator.canShare({files:files})){await navigator.share({files:files,title:d.title,text:d.text});return}}
  if(navigator.share){await navigator.share({title:d.title,text:d.text,url:d.url});return}}catch(e){if(e&&e.name==='AbortError')return}
 window.open('https://wa.me/?text='+encodeURIComponent(d.title+'\n'+d.text+'\n'+d.url),'_blank')}
function addShareBars(){var cards=$$('.news-card,article,[class*=news-card],[id*=impact] .card,#impact');
 cards.forEach(function(card){if($('.share-bar',card)||norm(card.textContent).length<20)return;
  var bar=document.createElement('div');bar.className='share-bar';
  bar.innerHTML='<button type="button" class="jan1-share">↗️ مشاركة</button>'
   +'<a target="_blank" rel="noopener" class="jan1-wa">واتساب</a>'
   +'<button type="button" class="jan1-copy">نسخ الرابط</button>';
  card.appendChild(bar);var d=shareData(card);
  $('.jan1-wa',bar).href='https://wa.me/?text='+encodeURIComponent(d.title+'\n'+d.url);
  $('.jan1-share',bar).onclick=function(){shareCard(card)};
  $('.jan1-copy',bar).onclick=function(){var done=function(){alert('تم نسخ الرابط')};
   if(navigator.clipboard)navigator.clipboard.writeText(d.url).then(done,done);else prompt('انسخ الرابط',d.url)};
  /* multiple images: gallery when a card carries several (or a separated list) */
  $$('img',card).forEach(function(img){var src=img.getAttribute('src')||'';
   var parts=src.split(/[|\n]/).map(norm).filter(function(s){return /^https?:|^\.|^\//.test(s)});
   if(parts.length>1&&!$('.news-gallery',card)){img.src=parts[0];var gal=document.createElement('div');gal.className='news-gallery';
    parts.forEach(function(u){var im=document.createElement('img');im.src=u;im.loading='lazy';im.alt=d.title;
     im.onclick=function(){window.open(u,'_blank')};gal.appendChild(im)});img.after(gal)}})})}
/* allow choosing multiple images in admin/news forms, with previews */
function multiImageInputs(){$$('input[type=file][accept*=image]').forEach(function(inp){
 if(inp.dataset.jan1Multi)return;inp.dataset.jan1Multi='1';inp.multiple=true;
 inp.addEventListener('change',function(){var old=inp.parentNode.querySelector('.news-gallery');if(old)old.remove();
  if(!inp.files||inp.files.length<2)return;var gal=document.createElement('div');gal.className='news-gallery';
  Array.prototype.forEach.call(inp.files,function(f){var im=document.createElement('img');im.src=URL.createObjectURL(f);gal.appendChild(im)});
  inp.after(gal)})})}

/* ---------- committees dropdown ---------- */
var COMMITTEES=['كل اللجان','الإعلام والعلاقات العامة','الشؤون الإدارية والمالية','الشراكات والرعايات','إدارة المشاريع',
 'تقنية المعلومات','البحث والتطوير','التدقيق والامتثال','الموارد البشرية','اللجنة التنفيذية'];
function memberCards(){return $$('img').map(function(img){return img.closest('article,li,.card,div')})
 .filter(function(el,i,a){return el&&a.indexOf(el)===i&&norm(el.textContent).length>5&&norm(el.textContent).length<220})}
function addCommitteeDropdown(){if($('.committee-select'))return;
 var anchor=$$('button,h2,h3').filter(function(el){return /الدورة الثانية|لجنة سند/.test(el.textContent)})[0];
 if(!anchor)return;var wrap=document.createElement('div');wrap.className='jan1-committee';
 wrap.innerHTML='<label style="font-weight:700">اختر اللجنة / الدورة</label>'
  +'<select class="committee-select" aria-label="اختر اللجنة">'
  +'<option value="cycle2">الدورة الثانية</option><option value="cycle1">الدورة الأولى</option>'
  +COMMITTEES.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join('')+'</select>';
 anchor.parentNode.insertBefore(wrap,anchor);
 $('.committee-select',wrap).addEventListener('change',function(e){var v=e.target.value;
  var btns=$$('button');
  if(v==='cycle1'||v==='cycle2'){var label=v==='cycle1'?'الدورة الأولى':'الدورة الثانية';
   var b=btns.filter(function(x){return norm(x.textContent).indexOf(label)>-1&&!x.closest('.jan1-committee')})[0];
   if(b)b.click();memberCards().forEach(function(c){c.style.display=''});return}
  memberCards().forEach(function(c){c.style.display=(v==='كل اللجان'||c.textContent.indexOf(v)>-1)?'':'none'})})}

/* ---------- fix Mohamed Emad photo + avatar alt text ---------- */
var BOY='member/photos/SND-2-022.jpg';
function fixMohamed(){$$('*').forEach(function(el){if(el.children.length||norm(el.textContent).indexOf('محمد عماد')<0)return;
 var card=el.closest('article,li,.card,div');if(!card)return;var img=card.querySelector('img');if(!img)return;
 if(img.src.indexOf('SND-2-022')<0)img.src=BOY;
 img.alt='محمد عماد عبدالرحيم';img.style.objectFit='cover';img.style.objectPosition='top center';
 var a=card.closest('a')||card.querySelector('a');
 if(a&&/member/.test(a.getAttribute('href')||'')&&!/mohamed|emad/i.test(a.getAttribute('href'))){a.removeAttribute('href');a.style.cursor='default'}});
 $$('img').forEach(function(img){img.loading=img.loading||'lazy';
  var card=img.closest('article,li,.card,div');if(!card)return;var h=card.querySelector('h3,h4,strong');
  if(h&&norm(h.textContent)&&img.alt&&card.textContent.indexOf(img.alt)<0)img.alt=norm(h.textContent)})}

/* ---------- UI polish + boot ---------- */
function polish(){document.documentElement.style.scrollBehavior='smooth';
 if(!$('.jan1-top')){var b=document.createElement('button');b.type='button';b.className='jan1-top';
  b.textContent='↑';b.setAttribute('aria-label','العودة للأعلى');
  b.style.cssText='position:fixed;bottom:18px;inset-inline-end:18px;z-index:999;display:none';
  b.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(b);
  window.addEventListener('scroll',function(){b.style.display=window.scrollY>600?'':'none'},{passive:true})}}
function boot(){addThemeToggle();addPledgeExtras();addShareBars();multiImageInputs();
 addCommitteeDropdown();fixMohamed();dedupeRendered();polish()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
var pending=false;new MutationObserver(function(){if(pending)return;pending=true;
 setTimeout(function(){pending=false;boot()},600)}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* patch: recurring extras (live button ابدأ التزامي) + committees dropdown */
(function(){function boot(){
 document.querySelectorAll('button').forEach(function(btn){
  if(btn.textContent.indexOf('ابدأ التزام')<0)return;var form=btn.closest('form')||btn.parentElement;
  if(!form||form.querySelector('.jan1-pledge'))return;
  var box=document.createElement('div');box.className='jan1-box jan1-pledge';
  box.innerHTML='<label>رقم واتساب (اختياري)</label><input type="tel" inputmode="tel" dir="ltr" placeholder="+9665xxxxxxxx" class="jw">'
   +'<label>طريقة التذكير</label><select class="jr"><option value="email">الإيميل</option><option value="whatsapp">واتساب</option>'
   +'<option value="both">الإيميل وواتساب</option><option value="none">بدون تذكير</option></select>'
   +'<label>وقت التذكير</label><select class="jt"><option value="day-before">قبل الموعد بيوم</option>'
   +'<option value="same-day">يوم الموعد</option><option value="week-before">قبل الموعد بأسبوع</option></select>'
   +'<small>الواتساب اختياري، ويُستخدم فقط للتذكير إذا اخترته.</small>';
  btn.parentNode.insertBefore(box,btn);
  function sync(){window.__jan1.whatsapp=box.querySelector('.jw').value.trim();
   window.__jan1.reminderChannel=box.querySelector('.jr').value;
   window.__jan1.reminderTiming=box.querySelector('.jt').value}
  box.addEventListener('input',sync);box.addEventListener('change',sync);sync();
  btn.addEventListener('click',function(e){sync();var ch=window.__jan1.reminderChannel;
   if((ch==='whatsapp'||ch==='both')&&window.__jan1.whatsapp.replace(/\D/g,'').length<9){
    e.preventDefault();e.stopImmediatePropagation();
    alert('اخترت التذكير عبر واتساب، فضلًا أدخل رقم واتساب صحيحًا أو غيّر طريقة التذكير.');
    box.querySelector('.jw').focus()}},true)});
 if(!document.querySelector('.committee-select')){
  var search=document.querySelector('input[type=search],input[placeholder*="ابحث باسم العضو"]');
  if(search){var wrap=document.createElement('div');
   wrap.innerHTML='<label style="font-weight:700">اختر اللجنة / الدورة</label>'
    +'<select class="committee-select" aria-label="اختر اللجنة">'
    +'<option value="">كل اللجان</option><option value="cycle2">الدورة الثانية</option>'
    +'<option value="cycle1">الدورة الأولى</option>'
    +['رئاسة اللجنة المنظمة','لجنة الشؤون المالية والعلاقات الخارجية','لجنة الحصر والتوثيق','اللجنة الإعلامية']
      .map(function(c){return '<option value="'+c+'">'+c+'</option>'}).join('')+'</select>';
   search.parentNode.insertBefore(wrap,search);
   wrap.querySelector('select').addEventListener('change',function(e){var v=e.target.value;
    if(v==='cycle1'||v==='cycle2'){var label=v==='cycle1'?'الدورة الأولى':'الدورة الثانية';
     document.querySelectorAll('summary,button').forEach(function(s){
      if(s.textContent.indexOf('اللجنة المنظمة ل'+label)>-1){
       var d=s.closest('details');if(d&&!d.open)s.click()}});
     search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));return}
    search.value=v;search.dispatchEvent(new Event('input',{bubbles:true}))})}}
}
boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
 setTimeout(function(){p=false;boot()},500)}).observe(document.documentElement,{childList:true,subtree:true})})();

/* patch: committee dropdown opens the chosen cycle */
(function(){document.addEventListener('change',function(e){
 if(!e.target.classList||!e.target.classList.contains('committee-select'))return;
 var v=e.target.value;if(v!=='cycle1'&&v!=='cycle2')return;
 var label=v==='cycle1'?'الدورة الأولى':'الدورة الثانية';
 setTimeout(function(){document.querySelectorAll('summary').forEach(function(s){
  if(s.textContent.indexOf(label)>-1){var d=s.closest('details');if(d)d.open=true;
   s.scrollIntoView({behavior:'smooth',block:'start'})}})},150)},true)})();

/* patch2: open chosen cycle disclosure (custom element) */
(function(){document.addEventListener('change',function(e){
 if(!e.target.classList||!e.target.classList.contains('committee-select'))return;
 var v=e.target.value;if(v!=='cycle1'&&v!=='cycle2')return;
 var label='اللجنة المنظمة ل'+(v==='cycle1'?'لدورة الأولى':'لدورة الثانية');
 setTimeout(function(){var els=document.querySelectorAll('summary,button,[role=button],[aria-expanded],details,div');
  for(var i=0;i<els.length;i++){var el=els[i];
   if(el.textContent.indexOf(label)>-1&&el.textContent.length<80){
    var d=el.closest('details');if(d)d.open=true;
    if(el.getAttribute('aria-expanded')==='false')el.click();
    else if(el.tagName==='SUMMARY'&&d&&!d.open)el.click();
    el.scrollIntoView({behavior:'smooth',block:'start'});break}}},250)},true)})();

/* Jan 1 follow-up: theme circle, operational box, gift after donation, Friday Quran bg */
(function(){
function esc(s){return String(s||'').replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function themeCircle(){var b=document.querySelector('.theme-toggle');if(b&&b.textContent)b.textContent=''}
function boot(){themeCircle();}
boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
 setTimeout(function(){p=false;boot()},500)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true})})();

/* Remove emojis site-wide */
;(function(){var r=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu;function clean(n){if(!n)return;if(n.nodeType===3){var v=n.nodeValue;if(v&&/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/u.test(v))n.nodeValue=v.replace(r,'').replace(/ {2,}/g,' ')}else if(n.childNodes&&!/SCRIPT|STYLE|TEXTAREA/.test(n.nodeName)){Array.prototype.forEach.call(n.childNodes,clean)}}function run(){if(document.body)clean(document.body)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);run();setInterval(run,1500)})();

/* Gift certificate: one form, one preview. The preview is the exact image that gets saved. */
(function(){
var box=document.getElementById('giftbox');if(!box)return;
var $=function(i){return document.getElementById(i)},val=function(i){var e=$(i);return e?e.value.trim():''};
var BG={rose:['#fff5f8','#ffe3ee','#2b2140','وردي'],violet:['#f7f2ff','#e9ddff','#2b2140','بنفسجي'],night:['#241433','#3b2560','#f4eefc','ليلي']};
var g=window.__jan1.gift,timer,last='',sid=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
var ui=document.createElement('div');
ui.innerHTML='<p><b>الخلفية</b></p><div class="gf-bg"></div><p><b>اللون</b></p><div class="gf-col"></div><label class="chk"><input type="checkbox" class="gf-anon"><span>إرسال كمجهول (فاعل خير)</span></label><canvas width="1080" height="1520" role="img" aria-label="معاينة شهادة الإهداء" style="display:block;width:100%;max-width:360px;height:auto;margin:12px auto;border-radius:8px"></canvas>';
box.appendChild(ui);var c=ui.querySelector('canvas'),x=c.getContext('2d');
function chip(host,key,value,text,style){var b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',text||value);b.style.cssText='min-width:44px;min-height:44px;margin:0 0 6px 6px;border-radius:22px;border:2px solid #9b7ed9;padding:0 14px;'+style;
 b.onclick=function(){g[key]=value;mark();draw();queue()};b.dataset.k=key;b.dataset.v=value;ui.querySelector(host).appendChild(b)}
Object.keys(BG).forEach(function(k){chip('.gf-bg','bg',k,BG[k][3],'background:'+BG[k][0]+';color:'+BG[k][2])});
['#67439f','#df5e89','#9b7ed9','#c2436f'].forEach(function(col){chip('.gf-col','color',col,'','background:'+col)});
function mark(){ui.querySelectorAll('button').forEach(function(b){var on=g[b.dataset.k]===b.dataset.v;b.setAttribute('aria-pressed',on);b.style.boxShadow=on?'0 0 0 3px #2b2140':'none'})}
function text(t,y,size,weight,col,lh){x.font=weight+' '+size+'px Tajawal,"IBM Plex Sans Arabic",Arial';x.fillStyle=col;x.direction=/[\u0600-\u06FF]/.test(t)?'rtl':'ltr';
 var line='';String(t).split(/\s+/).forEach(function(w){var s=line?line+' '+w:w;if(line&&x.measureText(s).width>860){x.fillText(line,540,y,860);y+=lh;line=w}else line=s});x.fillText(line,540,y,860)}
function draw(){var b=BG[g.bg]||BG.rose,col=g.bg==='night'?'#f4eefc':g.color,gr=x.createLinearGradient(0,0,0,1520);gr.addColorStop(0,b[0]);gr.addColorStop(1,b[1]);
 x.fillStyle=gr;x.fillRect(0,0,1080,1520);x.strokeStyle='#df5e89';x.lineWidth=24;x.strokeRect(20,20,1040,1480);x.strokeStyle=g.color;x.lineWidth=6;x.strokeRect(56,56,968,1408);
 var im=[].slice.call(document.querySelectorAll('.bar img'),0,2).filter(function(i){return i.complete&&i.naturalWidth});
 var w=im.map(function(i){return 130*i.naturalWidth/i.naturalHeight}),left=540-(w.reduce(function(a,n){return a+n},0)+40*(im.length-1))/2;
 if(g.bg==='night'&&im.length){x.fillStyle='#fff';x.fillRect(180,90,720,170)}
 im.forEach(function(i,n){if(n===1){x.save();x.translate(left+w[n],0);x.scale(-1,1);x.drawImage(i,0,110,w[n],130);x.restore()}else x.drawImage(i,left,110,w[n],130);left+=w[n]+40});
 x.textAlign='center';text('شهادة تبرع إهداء',380,68,800,col);text('Gift donation certificate',472,36,600,col);
 text('تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم',540,36,400,b[2],56);
 text(val('gift_to')||'........................',720,72,800,col,86);
 text(val('gift_msg')||'تبرعنا عنكم صدقةً جارية، تقبلها الله.',900,42,400,b[2],64);
 text('من: '+(g.anonymous?'فاعل خير':val('nm')||'محب لكم'),1200,40,700,b[2]);
 text('رابطة طلاب كلية الطب جامعة الرباط الوطني',1360,34,700,b[2]);text('Ribat Medical Students Association',1438,28,400,b[2])}
/* send the final design once the donation is accepted, tied to its code */
function save(code){var url='';try{url=CONFIG.API_URL}catch(e){}
 if(!url||!$('gift_on').checked||!val('gift_to')||!/^SND-/.test(code))return;
 var d={action:'certificateEdit',code:code,to:val('gift_to'),message:val('gift_msg'),anonymous:g.anonymous,bg:g.bg,color:g.color,email:val('gift_em'),giftEmail:val('gift_em'),whatsapp:val('gift_ph'),giftPhone:val('gift_ph'),donorEmail:val('em'),confirmEmail:val('em'),sender:val('nm'),clientRequestId:'cert-'+sid+'-'+code};
 draw();try{d.png=c.toDataURL('image/png').split(',')[1]}catch(e){}
 var body=JSON.stringify(d),tries=0;
 (function send(){fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body}).then(function(r){return r.json()}).then(function(r){if(!r||!r.ok)throw 0}).catch(function(){if(++tries<3){d.clientRequestId+='r';body=JSON.stringify(d);setTimeout(send,4000*tries)}})})()}
var done=window._onReceiptSuccess;
window._onReceiptSuccess=function(code){save(code);if(done)return done.apply(this,arguments)};
function queue(){}
function changed(){g.message=val('gift_msg');draw();queue()}
['gift_to','gift_msg','gift_em','nm','em'].forEach(function(i){var e=$(i);if(e)e.addEventListener('input',changed)});
ui.querySelector('.gf-anon').onchange=function(){g.anonymous=this.checked;draw();queue()};
$('gift_on').addEventListener('change',function(){draw();if(document.fonts)document.fonts.ready.then(draw)});
mark();draw();
})();

/* Gift needs a recipient name plus an email OR phone, otherwise the donation is not sent */
(function(){
var $=function(i){return document.getElementById(i)};if(!$('gift_ct'))return;
Object.assign(TX.ar,{giftct:'إيميل أو رقم واتساب المُهدى إليه (مطلوب)',gifthint:'الشهادة حتترسل من فريق سند للمُهدى إليه بعد التحقق من التبرع.',giftnoname:'اكتب اسم المُهدى إليه.',giftnoct:'اكتب إيميل صحيح أو رقم واتساب للمُهدى إليه.'});
Object.assign(TX.en,{giftct:'Recipient’s email or WhatsApp number (required)',gifthint:'The Sanad team will send the certificate to the recipient after verifying your donation.',giftnoname:'Enter the recipient’s name.',giftnoct:'Enter a valid email or WhatsApp number for the recipient.'});
function digits(v){return v.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)})}
function read(){var v=digits($('gift_ct').value.trim()),em=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),n=v.replace(/\D/g,'').length,ph=/^\+?[\d\s\-()]+$/.test(v)&&n>=9&&n<=15;
 $('gift_em').value=em?v:'';$('gift_ph').value=ph?v:'';return em||ph}
$('gift_ct').addEventListener('input',function(){read();$('gift_err').classList.add('hide');$('gift_ct').dispatchEvent(new Event('change',{bubbles:true}));$('gift_em').dispatchEvent(new Event('input'))});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#n1,#n3');if(!b||!$('gift_on').checked)return;
 var bad=!$('gift_to').value.trim()?'giftnoname':!read()?'giftnoct':'';if(!bad){$('gift_err').classList.add('hide');return}
 e.preventDefault();e.stopImmediatePropagation();
 if(b.id==='n3'){alert(t(bad));return}
 $('gift_err').textContent=t(bad);$('gift_err').classList.remove('hide');$(bad==='giftnoname'?'gift_to':'gift_ct').focus()},true);
apply();
})();
