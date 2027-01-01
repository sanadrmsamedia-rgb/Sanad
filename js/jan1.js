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
function dedupeRendered(){['.news-card','article','tr','#impactList > *','#donorList > *'].forEach(function(sel){
 var seen={};$$(sel).forEach(function(el){var k=norm(el.textContent).slice(0,300);if(k.length<12)return;
  if(seen[k]){el.style.display='none';el.setAttribute('data-duplicate-hidden','1')}else seen[k]=1})})}

/* ---------- recurring: optional WhatsApp + reminder choice ---------- */

/* patch: gift designer for the live labels (رسالتك / اسم المُهدى إليه) */
(function(){function byLabel(t){var ls=document.querySelectorAll('label');for(var i=0;i<ls.length;i++){
 if(ls[i].textContent.indexOf(t)>-1){var id=ls[i].getAttribute('for');
  if(id&&document.getElementById(id))return document.getElementById(id);
  var n=ls[i].nextElementSibling;while(n&&!/INPUT|TEXTAREA/.test(n.tagName))n=n.nextElementSibling;if(n)return n}}return null}
function boot(){if(document.querySelector('.jan1-gift'))return;var msg=byLabel('رسالتك');if(!msg)return;
 var to=byLabel('اسم المُهدى إليه');var g=window.__jan1.gift;
 var box=document.createElement('div');box.className='jan1-box jan1-gift';
 box.innerHTML='<strong>تصميم رسالة المحب ومعاينة الشهادة</strong>'
 +'<label>نص الرسالة (قابل للتعديل)</label><textarea class="gm" rows="3"></textarea>'
 +'<label>الشكل</label><div class="jan1-row">'+[['arch','قوس'],['card','بطاقة'],['round','دائرة'],['frame','إطار']]
   .map(function(s){return '<button type="button" class="jan1-chip" data-shape="'+s[0]+'">'+s[1]+'</button>'}).join('')+'</div>'
 +'<label>الخلفية</label><div class="jan1-row">'+[['rose','وردي'],['violet','بنفسجي'],['mint','نعناعي'],['sand','رملي'],['night','ليلي']]
   .map(function(s){return '<button type="button" class="jan1-chip" data-bg="'+s[0]+'">'+s[1]+'</button>'}).join('')+'</div>'
 +'<label>اللون</label><div class="jan1-row">'+['#67439f','#df5e89','#1f7a5c','#b7791f','#2563eb','#111827']
   .map(function(c){return '<button type="button" class="jan1-swatch" data-color="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>'}).join('')+'</div>'
 +'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="ga" style="width:auto"> إرسال كمجهول (فاعل خير)</label>'
 +'<div class="gift-cert shape-arch"></div>'
 +'<div class="jan1-row" style="margin-top:10px"><button type="button" class="jan1-chip gd">⬇️ تحميل الشهادة</button>'
 +'<button type="button" class="jan1-chip gs">↗️ مشاركة الشهادة</button></div>';
 msg.parentNode.appendChild(box);
 var BGS={rose:'linear-gradient(160deg,#fff5f8,#fbe6ee)',violet:'linear-gradient(160deg,#f6f0ff,#e7dcfb)',
  mint:'linear-gradient(160deg,#f2fbf6,#dff3e8)',sand:'linear-gradient(160deg,#fffaf0,#f7ead2)',night:'linear-gradient(160deg,#2b2140,#171226)'};
 var ta=box.querySelector('.gm'),cert=box.querySelector('.gift-cert');ta.value=msg.value||'';
 function esc(s){return String(s||'').replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
 function render(){g.message=ta.value;if(msg.value!==ta.value){msg.value=ta.value;msg.dispatchEvent(new Event('input',{bubbles:true}))}
  cert.className='gift-cert shape-'+g.shape;cert.style.background=BGS[g.bg];cert.style.setProperty('--cert',g.color);
  cert.style.color=g.bg==='night'?'#f4eefc':'#2b2140';
  cert.innerHTML='<div>🌿 سند | Sanad</div><h3>شهادة إهداء</h3><div>إلى: <strong>'+esc((to&&to.value)||'من نحب')+'</strong></div>'
   +'<p class="cert-msg">'+esc(ta.value||'تبرعنا عنكم صدقةً جارية، تقبلها الله.')+'</p>'
   +'<div>من: <strong>'+(g.anonymous?'فاعل خير':'محبّ لكم')+'</strong></div>'}
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.shape)g.shape=b.dataset.shape;if(b.dataset.bg)g.bg=b.dataset.bg;if(b.dataset.color)g.color=b.dataset.color;render()});
 ta.addEventListener('input',render);if(to)to.addEventListener('input',render);
 msg.addEventListener('input',function(){if(ta.value!==msg.value){ta.value=msg.value;render()}});
 box.querySelector('.ga').addEventListener('change',function(e){g.anonymous=e.target.checked;render()});
 function canvas(){var c=document.createElement('canvas');c.width=1200;c.height=800;var x=c.getContext('2d');
  x.fillStyle=g.bg==='night'?'#241b38':'#fff5f8';x.fillRect(0,0,1200,800);x.strokeStyle=g.color;x.lineWidth=10;x.strokeRect(40,40,1120,720);
  x.textAlign='center';x.fillStyle=g.color;x.font='bold 54px sans-serif';x.fillText('شهادة إهداء — سند',600,150);
  x.fillStyle=g.bg==='night'?'#f4eefc':'#2b2140';x.font='36px sans-serif';
  [('إلى: '+((to&&to.value)||'من نحب'))].concat((ta.value||'').split('\n'))
   .concat(['من: '+(g.anonymous?'فاعل خير':'محبّ لكم')]).slice(0,9)
   .forEach(function(l,i){x.fillText(l,600,260+i*58)});return c}
 box.querySelector('.gd').onclick=function(){var a=document.createElement('a');a.download='sanad-gift-certificate.png';
  a.href=canvas().toDataURL('image/png');a.click()};
 box.querySelector('.gs').onclick=function(){canvas().toBlob(function(blob){
  var f=new File([blob],'sanad-gift-certificate.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'شهادة إهداء سند',text:ta.value});
  else if(navigator.share)navigator.share({title:'شهادة إهداء سند',text:ta.value,url:location.href});
  else alert(location.href)})};
 render()}
boot();new MutationObserver(function(){setTimeout(boot,400)}).observe(document.documentElement,{childList:true,subtree:true})})();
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

/* ---------- gift ('رسالة المحب'): edit, certificate preview, shapes, backgrounds, colors, anonymous ---------- */
var BGS={rose:'linear-gradient(160deg,#fff5f8,#fbe6ee)',violet:'linear-gradient(160deg,#f6f0ff,#e7dcfb)',
 mint:'linear-gradient(160deg,#f2fbf6,#dff3e8)',sand:'linear-gradient(160deg,#fffaf0,#f7ead2)',night:'linear-gradient(160deg,#2b2140,#171226)'};
function field(id){return document.getElementById(id)}
function addGiftDesigner(){if($('.jan1-gift'))return;
 var msg=field('giftMessage')||$$('textarea').filter(function(t){return /رسالة|message/i.test(t.placeholder||'')})[0];
 if(!msg)return;var host=msg.closest('form')||msg.parentElement;
 var box=document.createElement('div');box.className='jan1-box jan1-gift';
 box.innerHTML='<strong>تصميم رسالة المحب ومعاينة الشهادة</strong>'
 +'<label>نص الرسالة (قابل للتعديل)</label><textarea class="jan1-gift-msg" rows="3" placeholder="اكتب رسالتك للمُهدى إليه"></textarea>'
 +'<label>الشكل</label><div class="jan1-row jan1-shapes"></div>'
 +'<label>الخلفية</label><div class="jan1-row jan1-bgs"></div>'
 +'<label>اللون</label><div class="jan1-row jan1-colors"></div>'
 +'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="jan1-anon" style="width:auto"> إرسال كمجهول (فاعل خير)</label>'
 +'<div class="gift-cert shape-arch" role="img" aria-label="معاينة شهادة الإهداء"></div>'
 +'<div class="jan1-row" style="margin-top:10px"><button type="button" class="jan1-chip jan1-download">⬇️ تحميل الشهادة</button>'
 +'<button type="button" class="jan1-chip jan1-share-cert">↗️ مشاركة الشهادة</button></div>';
 (msg.parentElement||host).appendChild(box);
 var g=window.__jan1.gift,ta=$('.jan1-gift-msg',box),cert=$('.gift-cert',box);
 ta.value=msg.value||'';
 function chipRow(sel,items,key){var row=$(sel,box);items.forEach(function(it){var b=document.createElement('button');
  b.type='button';b.className='jan1-chip';b.textContent=it[1];b.setAttribute('aria-pressed',g[key]===it[0]);
  b.onclick=function(){g[key]=it[0];$$('.jan1-chip',row).forEach(function(x){x.setAttribute('aria-pressed','false')});
   b.setAttribute('aria-pressed','true');render()};row.appendChild(b)})}
 chipRow('.jan1-shapes',[['arch','قوس'],['card','بطاقة'],['round','دائرة'],['frame','إطار']],'shape');
 chipRow('.jan1-bgs',[['rose','وردي'],['violet','بنفسجي'],['mint','نعناعي'],['sand','رملي'],['night','ليلي']],'bg');
 var crow=$('.jan1-colors',box);
 ['#67439f','#df5e89','#1f7a5c','#b7791f','#2563eb','#111827'].forEach(function(c){var b=document.createElement('button');
  b.type='button';b.className='jan1-swatch';b.style.background=c;b.title=c;b.setAttribute('aria-label','لون '+c);
  b.setAttribute('aria-pressed',g.color===c);b.onclick=function(){g.color=c;
   $$('.jan1-swatch',crow).forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');render()};
  crow.appendChild(b)});
 var savedFrom='';
 function render(){g.message=ta.value;if(msg.value!==ta.value){msg.value=ta.value;msg.dispatchEvent(new Event('input',{bubbles:true}))}
  var to=(field('giftTo')||{}).value||'من نحب';var from=g.anonymous?'فاعل خير':(((field('giftFrom')||{}).value)||'محبّ لكم');
  var occ=(field('giftOccasion')||{}).value||'';
  cert.className='gift-cert shape-'+g.shape;cert.style.background=BGS[g.bg];cert.style.setProperty('--cert',g.color);
  cert.style.color=g.bg==='night'?'#f4eefc':'#2b2140';
  cert.innerHTML='<div>🌿 سند | Sanad</div><h3>شهادة إهداء</h3><div>إلى: <strong>'+esc(to)+'</strong></div>'
   +(occ?'<div>'+esc(occ)+'</div>':'')+'<p class="cert-msg">'+esc(ta.value||'تبرعنا عنكم صدقةً جارية، تقبلها الله.')+'</p>'
   +'<div>من: <strong>'+esc(from)+'</strong></div>'}
 ta.addEventListener('input',render);
 ['giftTo','giftFrom','giftOccasion'].forEach(function(id){var el=field(id);if(el)el.addEventListener('input',render)});
 msg.addEventListener('input',function(){if(ta.value!==msg.value){ta.value=msg.value;render()}});
 $('.jan1-anon',box).addEventListener('change',function(e){g.anonymous=e.target.checked;var f=field('giftFrom');
  if(f){if(g.anonymous){savedFrom=f.value;f.value='فاعل خير';f.disabled=true}else{f.value=savedFrom;f.disabled=false}
   f.dispatchEvent(new Event('input',{bubbles:true}))}render()});
 function certCanvas(){var c=document.createElement('canvas');c.width=1200;c.height=800;var x=c.getContext('2d');
  x.fillStyle=g.bg==='night'?'#241b38':'#fff5f8';x.fillRect(0,0,1200,800);x.strokeStyle=g.color;x.lineWidth=10;
  x.strokeRect(40,40,1120,720);x.fillStyle=g.color;x.textAlign='center';x.font='bold 54px sans-serif';
  x.fillText('شهادة إهداء — سند',600,150);x.fillStyle=g.bg==='night'?'#f4eefc':'#2b2140';x.font='36px sans-serif';
  var lines=[('إلى: '+(((field('giftTo')||{}).value)||'من نحب'))].concat((ta.value||'').split('\n'))
   .concat(['من: '+(g.anonymous?'فاعل خير':(((field('giftFrom')||{}).value)||'محبّ لكم'))]);
  lines.slice(0,9).forEach(function(l,i){x.fillText(l,600,260+i*58)});return c}
 $('.jan1-download',box).onclick=function(){var a=document.createElement('a');a.download='sanad-gift-certificate.png';
  a.href=certCanvas().toDataURL('image/png');a.click()};
 $('.jan1-share-cert',box).onclick=function(){certCanvas().toBlob(function(blob){var file=new File([blob],'sanad-gift-certificate.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],title:'شهادة إهداء سند',text:ta.value});
  else if(navigator.share)navigator.share({title:'شهادة إهداء سند',text:ta.value,url:location.href});
  else alert('انسخ الرابط وشاركه: '+location.href)})};
 render()}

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
 if(!$('.jan1-top')){var b=document.createElement('button');b.type='button';b.className='theme-toggle jan1-top';
  b.textContent='↑';b.setAttribute('aria-label','العودة للأعلى');
  b.style.cssText='position:fixed;bottom:18px;inset-inline-end:18px;z-index:999;display:none';
  b.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(b);
  window.addEventListener('scroll',function(){b.style.display=window.scrollY>600?'':'none'},{passive:true})}}
function boot(){addThemeToggle();addPledgeExtras();addGiftDesigner();addShareBars();multiImageInputs();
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
function operational(){var old=document.getElementById('sanad-operational-donate');
 if(old){old.style.display='flex';old.style.visibility='visible';old.style.opacity='1';return}
 if(document.querySelector('.jan1-op-tab'))return;
 var b=document.createElement('button');b.type='button';b.className='jan1-op-tab';
 b.textContent='التبرعات التشغيلية';b.setAttribute('aria-label','التبرعات التشغيلية');
 b.onclick=function(){var m=document.createElement('div');m.className='jan1-modal';
  m.innerHTML='<div class="jan1-modal-box"><h3>التبرعات التشغيلية</h3>'
   +'<p>تبرعك التشغيلي يساعد في تغطية الرسوم الإدارية والتشغيلية للمبادرة حتى يصل تبرع الطلاب كاملًا إلى مستحقيه.</p>'
   +'<div class="jan1-row"><button type="button" class="jan1-chip op-go">متابعة التبرع</button>'
   +'<button type="button" class="jan1-chip op-close">إغلاق</button></div></div>';
  document.body.appendChild(m);
  m.querySelector('.op-close').onclick=function(){m.remove()};
  m.addEventListener('click',function(e){if(e.target===m)m.remove()});
  m.querySelector('.op-go').onclick=function(){m.remove();
   var tab=[].slice.call(document.querySelectorAll('button,a')).filter(function(x){return x.textContent.trim()==='تبرع'})[0];
   if(tab)tab.click();
   setTimeout(function(){var s=document.querySelector('#donate select,select');
    if(s){for(var i=0;i<s.options.length;i++){if(s.options[i].text.indexOf('تشغيل')>-1){s.selectedIndex=i;
     s.dispatchEvent(new Event('change',{bubbles:true}));break}}}},400)}};
 document.body.appendChild(b)}
/* gift certificate created & formatted AFTER a successful donation */
var giftSnapshot=null,giftShown=false;
document.addEventListener('click',function(e){var on=document.getElementById('gift_on');
 if(on&&on.checked){var to=document.getElementById('gift_to');
  giftSnapshot={to:to?to.value:'',gift:JSON.parse(JSON.stringify(window.__jan1.gift))};giftShown=false}},true);
function showGiftAfterDonation(){if(giftShown||!giftSnapshot)return;giftShown=true;
 var g=giftSnapshot.gift,BGS={rose:'linear-gradient(160deg,#fff5f8,#fbe6ee)',violet:'linear-gradient(160deg,#f6f0ff,#e7dcfb)',
  mint:'linear-gradient(160deg,#f2fbf6,#dff3e8)',sand:'linear-gradient(160deg,#fffaf0,#f7ead2)',night:'linear-gradient(160deg,#2b2140,#171226)'};
 var m=document.createElement('div');m.className='jan1-modal';
 m.innerHTML='<div class="jan1-modal-box"><h3>تم تبرعك، تقبله الله</h3><p>هذه رسالة المحب منسقة جاهزة للإرسال:</p>'
  +'<div class="gift-cert shape-'+g.shape+'" style="background:'+BGS[g.bg]+';--cert:'+g.color
  +';color:'+(g.bg==='night'?'#f4eefc':'#2b2140')+'">'
  +'<div>سند | Sanad</div><h3>شهادة إهداء</h3><div>إلى: <strong>'+esc(giftSnapshot.to||'من نحب')+'</strong></div>'
  +'<p class="cert-msg">'+esc(g.message||'تبرعنا عنكم صدقةً جارية، تقبلها الله.')+'</p>'
  +'<div>من: <strong>'+(g.anonymous?'فاعل خير':'محبّ لكم')+'</strong></div></div>'
  +'<div class="jan1-row" style="margin-top:12px"><button type="button" class="jan1-chip gc-dl">تحميل الشهادة</button>'
  +'<button type="button" class="jan1-chip gc-share">مشاركة الشهادة</button>'
  +'<button type="button" class="jan1-chip gc-close">إغلاق</button></div></div>';
 document.body.appendChild(m);
 function canvas(){var c=document.createElement('canvas');c.width=1200;c.height=800;var x=c.getContext('2d');
  x.fillStyle=g.bg==='night'?'#241b38':'#fff5f8';x.fillRect(0,0,1200,800);x.strokeStyle=g.color;x.lineWidth=10;
  x.strokeRect(40,40,1120,720);x.textAlign='center';x.fillStyle=g.color;x.font='bold 54px sans-serif';
  x.fillText('شهادة إهداء — سند',600,150);x.fillStyle=g.bg==='night'?'#f4eefc':'#2b2140';x.font='36px sans-serif';
  [('إلى: '+(giftSnapshot.to||'من نحب'))].concat((g.message||'').split('\n'))
   .concat(['من: '+(g.anonymous?'فاعل خير':'محبّ لكم')]).slice(0,9)
   .forEach(function(l,i){x.fillText(l,600,260+i*58)});return c}
 m.querySelector('.gc-close').onclick=function(){m.remove()};
 m.querySelector('.gc-dl').onclick=function(){var a=document.createElement('a');
  a.download='sanad-gift-certificate.png';a.href=canvas().toDataURL('image/png');a.click()};
 m.querySelector('.gc-share').onclick=function(){canvas().toBlob(function(blob){
  var f=new File([blob],'sanad-gift-certificate.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'شهادة إهداء سند'});
  else if(navigator.share)navigator.share({title:'شهادة إهداء سند',url:location.href})})}}
function watchDonationSuccess(){var done=document.getElementById('rdone');
 if(done&&!done.classList.contains('hide')&&done.offsetParent!==null)showGiftAfterDonation();
 var t=document.body?document.body.innerText:'';
 if(giftSnapshot&&/تم استلام تبرعك|تم إرسال تبرعك|شكرًا لتبرعك|شكرا لتبرعك/.test(t))showGiftAfterDonation()}
/* Friday charity share card on the same Quran-stand background as the banner */
function fridayBg(){var img=document.querySelector('#fri img.frq,img.frq');
 document.querySelectorAll('canvas').forEach(function(cv){if(cv.dataset.jan1Fri)return;
  var host=cv.closest('div');var label=host?host.parentElement.textContent:'';
  if(!img||label.indexOf('صدقة الجمعة')<0)return;cv.dataset.jan1Fri='1';
  var copy=document.createElement('canvas');copy.width=cv.width;copy.height=cv.height;
  copy.getContext('2d').drawImage(cv,0,0);
  var bg=new Image();bg.onload=function(){var x=cv.getContext('2d');
   var s=Math.max(cv.width/bg.width,cv.height/bg.height);
   x.drawImage(bg,(cv.width-bg.width*s)/2,(cv.height-bg.height*s)/2,bg.width*s,bg.height*s);
   x.fillStyle='rgba(43,25,80,.45)';x.fillRect(0,0,cv.width,cv.height);
   var m=54;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=36;
   x.drawImage(copy,m,m,cv.width-2*m,cv.height-2*m)};bg.src=img.src})}
function boot(){themeCircle();operational();watchDonationSuccess();fridayBg()}
boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
 setTimeout(function(){p=false;boot()},500)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true})})();

/* Friday share card preview/download/share on Quran-stand background */
(function(){function boot(){var bg=document.querySelector('#fri img.frq,img.frq');if(!bg)return;
 document.querySelectorAll('dialog img').forEach(function(im){
  if(im.dataset.jan1Fri||!im.src||im===bg)return;
  var dlg=im.closest('dialog');if(!dlg||dlg.textContent.indexOf('بطاقة المشاركة')<0)return;
  im.dataset.jan1Fri='1';var card=new Image();
  card.onload=function(){var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
   var x=c.getContext('2d');var b=new Image();
   b.onload=function(){var s=Math.max(W/b.width,H/b.height);
    x.drawImage(b,(W-b.width*s)/2,(H-b.height*s)/2,b.width*s,b.height*s);
    x.fillStyle='rgba(43,25,80,.45)';x.fillRect(0,0,W,H);
    var m=54;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=36;
    x.drawImage(card,m,m,W-2*m,H-2*m);
    var url=c.toDataURL('image/png');im.src=url;im.dataset.jan1Url=url};
   b.src=bg.src};card.src=im.src})}
 document.addEventListener('click',function(e){var btn=e.target.closest&&e.target.closest('button');
  if(!btn)return;var dlg=btn.closest('dialog');if(!dlg)return;
  var im=dlg.querySelector('img[data-jan1-url]');if(!im)return;
  if(btn.textContent.indexOf('تنزيل')>-1){e.preventDefault();e.stopImmediatePropagation();
   var a=document.createElement('a');a.download='sanad-friday.png';a.href=im.dataset.jan1Url;a.click()}
  else if(btn.textContent.indexOf('مشاركة الصورة')>-1&&navigator.canShare){
   e.preventDefault();e.stopImmediatePropagation();
   fetch(im.dataset.jan1Url).then(function(r){return r.blob()}).then(function(blob){
    var f=new File([blob],'sanad-friday.png',{type:'image/png'});
    if(navigator.canShare({files:[f]}))navigator.share({files:[f],title:'صدقة الجمعة — سند'})})}},true);
 boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
  setTimeout(function(){p=false;boot()},500)}).observe(document.documentElement,{childList:true,subtree:true})})();

/* Friday card = جمعة مباركة section design exactly */
(function(){function boot(){var bg=document.querySelector('#fri img.frq,img.frq');if(!bg)return;
 document.querySelectorAll('dialog img[data-jan1-url]').forEach(function(im){
  if(im.dataset.jan1Fri2)return;im.dataset.jan1Fri2='1';
  var orig=new Image();orig.onload=function(){var b=new Image();b.onload=function(){
   var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
   var s=Math.max(W/b.width,H/b.height);
   x.drawImage(b,(W-b.width*s)/2,(H-b.height*s)/2,b.width*s,b.height*s);
   var gr=x.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(36,18,72,.88)');
   gr.addColorStop(.55,'rgba(60,32,110,.62)');gr.addColorStop(1,'rgba(60,32,110,.18)');
   x.fillStyle=gr;x.fillRect(0,0,W,H);x.textAlign='center';x.fillStyle='#fff';
   x.font='700 44px Tahoma,Arial';x.fillText('سند | Sanad',W/2,110);
   x.font='700 96px Tahoma,Arial';x.fillText('جمعة مباركة',W/2,300);
   x.font='700 58px Tahoma,Arial';x.fillStyle='#ffd9e8';x.fillText('لا تنسوا صدقة الجمعة',W/2,410);
   x.fillStyle='#fff';x.font='40px Tahoma,Arial';
   x.fillText('قال رسول الله ﷺ: «ما نقص مال من صدقة»',W/2,520);
   var amt='';var ai=document.querySelector('#amount,input[name=amount]');
   if(ai&&ai.value)amt=Number(ai.value).toLocaleString('en-US');
   if(!amt){var sel=document.querySelector('[aria-pressed=true]');
    if(sel&&/[0-9]/.test(sel.textContent))amt=sel.textContent.trim()}
   if(amt){x.font='700 72px Tahoma,Arial';x.fillText(amt+' ج.س',W/2,660)}
   x.font='38px Tahoma,Arial';x.fillText('تبرعك اليوم سند لطالب طب',W/2,760);
   /* QR cropped from the generated card, on white like the banner section */
   x.fillStyle='#fff';x.beginPath();x.roundRect(W/2-150,830,300,300,24);x.fill();
   x.drawImage(orig,orig.width*.62,orig.height*.68,orig.width*.30,orig.height*.24,W/2-135,845,270,270);
   x.fillStyle='#fff';x.font='700 40px Tahoma,Arial';x.fillText('sanadrmsa.org',W/2,1220);
   var url=c.toDataURL('image/png');im.src=url;im.dataset.jan1Url=url};
   b.src=bg.src};orig.src=im.dataset.jan1Url})}
 boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
  setTimeout(function(){p=false;boot()},600)}).observe(document.documentElement,{childList:true,subtree:true})})();

/* large vertical certificate with Sanad + association logos */
(function(){function logos(){return Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2)}
function decorate(){document.querySelectorAll('.gift-cert:not([data-logos])').forEach(function(c){var ls=logos();if(!ls.length)return;c.setAttribute('data-logos','1');var row=document.createElement('div');row.className='cert-logos';ls.forEach(function(im){var n=document.createElement('img');n.src=im.src;n.alt=im.alt||'';row.appendChild(n)});c.insertBefore(row,c.firstChild)})}
setInterval(decorate,700);decorate();
function wrap(x,t,cx,y,mw,lh){var words=String(t).split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function makePng(cb){var c=document.querySelector('.gift-cert');if(!c){cb(null);return}var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');var g=x.createLinearGradient(0,0,0,1520);g.addColorStop(0,'#fff7fa');g.addColorStop(1,'#f3eafd');x.fillStyle=g;x.fillRect(0,0,1080,1520);var col=getComputedStyle(c).getPropertyValue('--cert')||'#67439f';x.strokeStyle=col.trim()||'#67439f';x.lineWidth=10;x.strokeRect(36,36,1008,1448);x.lineWidth=2;x.strokeRect(62,62,956,1396);x.textAlign='center';x.fillStyle='#2b2140';var ls=logos(),done=0;function text(){var lines=Array.prototype.slice.call(c.children).filter(function(e){return !e.classList.contains('cert-logos')}).map(function(e){return e.innerText.trim()}).filter(Boolean);var y=430;lines.forEach(function(t,i){x.font=(i===0?'700 64px':'400 44px')+' Tahoma,Arial';x.fillStyle=i===0?(col.trim()||'#67439f'):'#2b2140';y=wrap(x,t,540,y,860,i===0?88:72)+36});x.font='700 34px Tahoma,Arial';x.fillStyle=col.trim()||'#67439f';x.fillText('sanadrmsa.org',540,1430);cv.toBlob(cb,'image/png')}
if(!ls.length){text();return}ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=150,w=h*n.width/n.height;if(w>400){w=400;h=w*n.height/n.width}x.drawImage(n,i===0?920-w:160,110,w,h)}if(++done===ls.length)text()};n.src=im.src})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a');if(!b)return;var t=b.textContent||'';if(!/شهادة/.test(t)||!/تنزيل|تحميل|مشاركة|PNG/i.test(t))return;if(!document.querySelector('.gift-cert'))return;e.preventDefault();e.stopImmediatePropagation();var share=/مشاركة/.test(t);makePng(function(blob){if(!blob)return;var f=new File([blob],'sanad-certificate.png',{type:'image/png'});if(share&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'شهادة سند'}).catch(function(){})}else{var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sanad-certificate.png';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}})},true);})();

/* Friday card: real QR to sanadrmsa.org + selected amount */
(function(){function fix(){document.querySelectorAll('dialog img[data-jan1-fri2]:not([data-qrfix])').forEach(function(img){img.setAttribute('data-qrfix','1');var base=new Image();base.onload=function(){var qr=new Image();qr.crossOrigin='anonymous';qr.onload=function(){try{var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);var amt='';var p=document.querySelector('[aria-pressed=true]');document.querySelectorAll('[aria-pressed=true]').forEach(function(e){if(/[0-9]/.test(e.textContent)&&/ج/.test(e.textContent))amt=e.textContent.trim()});if(amt){x.textAlign='center';x.font='700 52px Tahoma,Arial';x.fillStyle='#ffd9e6';x.fillText(amt,540,855)}x.fillStyle='#ffffff';x.beginPath();x.roundRect(405,885,270,270,28);x.fill();x.drawImage(qr,425,905,230,230);var url=cv.toDataURL('image/png');img.src=url;img.dataset.jan1Url=url}catch(e){}};qr.src='https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data='+encodeURIComponent('https://sanadrmsa.org/')};base.src=img.src})}setInterval(fix,800)})();

/* Friday card final: exact section writing, black QR on white + account number */
(function(){function fix(){document.querySelectorAll('dialog img[data-qrfix]:not([data-frifinal])').forEach(function(img){img.setAttribute('data-frifinal','1');var base=new Image();base.onload=function(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);x.fillStyle='rgba(35,20,60,.88)';x.fillRect(90,500,900,230);x.textAlign='center';x.fillStyle='#ffffff';x.font='400 44px Tahoma,Arial';x.fillText('قال رسول الله صلى الله عليه وسلم:',540,565);x.font='700 62px Tahoma,Arial';x.fillText('«ما نقصت صدقةٌ من مالٍ»',540,645);x.font='400 36px Tahoma,Arial';x.fillText('رواه مسلم',540,705);x.fillStyle='rgba(35,20,60,.92)';x.fillRect(190,1160,700,150);x.fillStyle='#ffffff';x.font='700 54px Tahoma,Arial';x.fillText('بنكك 2938718',540,1235);x.font='700 34px Tahoma,Arial';x.fillText('sanadrmsa.org',540,1290);var url=cv.toDataURL('image/png');img.src=url;img.dataset.jan1Url=url};base.src=img.src})}setInterval(fix,900)})();

(function(){var seen=new WeakMap();setInterval(function(){document.querySelectorAll('dialog img[data-qrfix]').forEach(function(img){if(seen.get(img)===img.src.length)return;seen.set(img,img.src.length);img.removeAttribute('data-frifinal')})},1000)})();

/* Friday card: association + Sanad logos at top */
(function(){var done=new WeakMap();function fix(){document.querySelectorAll('dialog img[data-frifinal]').forEach(function(img){if(done.get(img)===img.src.length)return;done.set(img,img.src.length);var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);if(!ls.length)return;var base=new Image();base.onload=function(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.roundRect(48,42,984,150,36);x.fill();var n=0;ls.forEach(function(im,i){var t=new Image();t.onload=t.onerror=function(){if(t.width){var h=110,w=h*t.width/t.height;if(w>420){w=420;h=w*t.height/t.width}x.drawImage(t,i===0?1000-w:80,62+(110-h)/2,w,h)}if(++n===ls.length){var url=cv.toDataURL('image/png');done.set(img,url.length);img.src=url;img.dataset.jan1Url=url}};t.src=im.src})};base.src=img.src})}setInterval(fix,1000)})();

/* Friday card barcode: reuse the site Bankak QR image/canvas */
(function(){var done=new WeakMap();function qrSrc(){var c=document.querySelector('#donate canvas,canvas');if(c&&c.width>50)return c.toDataURL();var ims=Array.prototype.slice.call(document.querySelectorAll('img')).filter(function(i){return !i.closest('header')&&!i.closest('dialog')});var hit=ims.filter(function(i){return /qr|bankak|2938718|باركود/i.test((i.alt||'')+' '+(i.src||'').slice(0,80))})[0];if(hit)return hit.src;var sq=ims.filter(function(i){return i.naturalWidth>80&&Math.abs(i.naturalWidth-i.naturalHeight)<20})[0];return sq?sq.src:null}
function fix(){document.querySelectorAll('dialog img[data-frifinal]').forEach(function(img){if(done.get(img)===img.src.length)return;var src=qrSrc();if(!src)return;done.set(img,img.src.length);var base=new Image();base.onload=function(){var qr=new Image();qr.onload=function(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);x.fillStyle='#ffffff';x.beginPath();x.roundRect(405,885,270,270,28);x.fill();x.drawImage(qr,425,905,230,230);var url=cv.toDataURL('image/png');done.set(img,url.length);img.src=url;img.dataset.jan1Url=url};qr.src=src};base.src=img.src})}setInterval(fix,1100)})();

/* progress circle percentage: dark text on the white circle in night mode */
(function(){function fix(){if(document.documentElement.getAttribute('data-theme')!=='dark')return;document.querySelectorAll('main *').forEach(function(e){if(e.children.length===0&&/^\d+(\.\d+)?%$/.test(e.textContent.trim())){e.style.setProperty('color','#2b2140','important');if(e.parentElement)e.parentElement.style.setProperty('color','#2b2140','important')}})}setInterval(fix,900);fix()})();

(function(){function fix(){if(document.documentElement.getAttribute('data-theme')!=='dark')return;var list=Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function(e){return e.children.length===0&&/^\d+(\.\d+)?%$/.test(e.textContent.trim())});list.forEach(function(e,i){e.style.setProperty('color',i===0?'#2b2140':'#f5f0ff','important')})}setInterval(fix,1000)})();

/* Friday card: black QR on white using site encoder */
(function(){var done=new WeakMap();function fix(){if(!window.SanadQR)return;document.querySelectorAll('dialog img[data-frifinal]').forEach(function(img){if(done.get(img)===img.src.length)return;done.set(img,img.src.length);var base=new Image();base.onload=function(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);window.SanadQR.draw(x,'https://sanadrmsa.org/',540,880,250);var url=cv.toDataURL('image/png');done.set(img,url.length);img.src=url;img.dataset.jan1Url=url};base.src=img.src})}setInterval(fix,1200)})();

(function(){function fix(){if(document.documentElement.getAttribute('data-theme')!=='dark')return;var list=Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function(e){return e.children.length===0&&/^\d+(\.\d+)?%$/.test(e.textContent.trim())});list.forEach(function(e,i){e.style.setProperty('color',i===0?'#2b2140':'#f5f0ff','important')})}setInterval(fix,400)})();

/* Friday card final combined: logos + exact writing + QR + account, redrawn together */
(function(){var done=new WeakMap();function fix(){if(!window.SanadQR)return;document.querySelectorAll('dialog img[data-frifinal]').forEach(function(img){if(done.get(img)===img.src.length)return;done.set(img,img.src.length);var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);var base=new Image();base.onload=function(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var x=cv.getContext('2d');x.drawImage(base,0,0,1080,1350);x.fillStyle='rgba(35,20,60,.88)';x.fillRect(90,500,900,230);x.textAlign='center';x.fillStyle='#ffffff';x.font='400 44px Tahoma,Arial';x.fillText('قال رسول الله صلى الله عليه وسلم:',540,565);x.font='700 62px Tahoma,Arial';x.fillText('«ما نقصت صدقةٌ من مالٍ»',540,645);x.font='400 36px Tahoma,Arial';x.fillText('رواه مسلم',540,705);window.SanadQR.draw(x,'https://sanadrmsa.org/',540,880,250);x.fillStyle='rgba(35,20,60,.92)';x.fillRect(190,1160,700,150);x.fillStyle='#ffffff';x.font='700 54px Tahoma,Arial';x.fillText('بنكك 2938718',540,1235);x.font='700 34px Tahoma,Arial';x.fillText('sanadrmsa.org',540,1290);x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.roundRect(48,42,984,150,36);x.fill();var n=0;function fin(){var url=cv.toDataURL('image/png');done.set(img,url.length);img.src=url;img.dataset.jan1Url=url}if(!ls.length){fin();return}ls.forEach(function(im,i){var t=new Image();t.onload=t.onerror=function(){if(t.width){var h=110,w=h*t.width/t.height;if(w>420){w=420;h=w*t.height/t.width}x.drawImage(t,i===0?1000-w:80,62+(110-h)/2,w,h)}if(++n===ls.length)fin()};t.src=im.src})};base.src=img.src})}setInterval(fix,500)})();
