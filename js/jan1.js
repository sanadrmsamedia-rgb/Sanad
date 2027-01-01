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
 if(!$('.jan1-top')){var b=document.createElement('button');b.type='button';b.className='jan1-top';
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
function boot(){themeCircle();watchDonationSuccess()}
boot();var p=false;new MutationObserver(function(){if(p)return;p=true;
 setTimeout(function(){p=false;boot()},500)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true})})();

/* large vertical certificate with Sanad + association logos */
(function(){function logos(){return Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2)}
function decorate(){document.querySelectorAll('.gift-cert:not([data-logos])').forEach(function(c){var ls=logos();if(!ls.length)return;c.setAttribute('data-logos','1');var row=document.createElement('div');row.className='cert-logos';ls.forEach(function(im){var n=document.createElement('img');n.src=im.src;n.alt=im.alt||'';row.appendChild(n)});c.insertBefore(row,c.firstChild)})}
setInterval(decorate,700);decorate();
function wrap(x,t,cx,y,mw,lh){var words=String(t).split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function makePng(cb){var c=document.querySelector('.gift-cert');if(!c){cb(null);return}var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');var g=x.createLinearGradient(0,0,0,1520);g.addColorStop(0,'#fff7fa');g.addColorStop(1,'#f3eafd');x.fillStyle=g;x.fillRect(0,0,1080,1520);var col=getComputedStyle(c).getPropertyValue('--cert')||'#67439f';x.strokeStyle=col.trim()||'#67439f';x.lineWidth=10;x.strokeRect(36,36,1008,1448);x.lineWidth=2;x.strokeRect(62,62,956,1396);x.textAlign='center';x.fillStyle='#2b2140';var ls=logos(),done=0;function text(){var lines=Array.prototype.slice.call(c.children).filter(function(e){return !e.classList.contains('cert-logos')}).map(function(e){return e.innerText.trim()}).filter(Boolean);var y=430;lines.forEach(function(t,i){x.font=(i===0?'700 64px':'400 44px')+' Tahoma,Arial';x.fillStyle=i===0?(col.trim()||'#67439f'):'#2b2140';y=wrap(x,t,540,y,860,i===0?88:72)+36});x.font='700 34px Tahoma,Arial';x.fillStyle=col.trim()||'#67439f';x.fillText('sanadrmsa.org',540,1430);cv.toBlob(cb,'image/png')}
if(!ls.length){text();return}ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=150,w=h*n.width/n.height;if(w>400){w=400;h=w*n.height/n.width}x.drawImage(n,i===0?920-w:160,110,w,h)}if(++done===ls.length)text()};n.src=im.src})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a');if(!b)return;var t=b.textContent||'';if(!/شهادة/.test(t)||!/تنزيل|تحميل|مشاركة|PNG/i.test(t))return;if(!document.querySelector('.gift-cert'))return;e.preventDefault();e.stopImmediatePropagation();var share=/مشاركة/.test(t);makePng(function(blob){if(!blob)return;var f=new File([blob],'sanad-certificate.png',{type:'image/png'});if(share&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'شهادة سند'}).catch(function(){})}else{var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sanad-certificate.png';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}})},true);})();


/* Remove emojis site-wide */
;(function(){var r=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu;function clean(n){if(!n)return;if(n.nodeType===3){var v=n.nodeValue;if(v&&/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/u.test(v))n.nodeValue=v.replace(r,'').replace(/ {2,}/g,' ')}else if(n.childNodes&&!/SCRIPT|STYLE|TEXTAREA/.test(n.nodeName)){Array.prototype.forEach.call(n.childNodes,clean)}}function run(){if(document.body)clean(document.body)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);run();setInterval(run,1500)})();

/* Gift: no shape, Sanad shades only, download reflects edits, email now or WhatsApp */
(function(){
var SANAD=['#67439f','#df5e89','#2b2140','#9b7ed9','#c2436f','#f2a7c0'];
var BGS={rose:['#fff5f8','#ffe3ee','#2b2140'],violet:['#f7f2ff','#e9ddff','#2b2140'],night:['#241433','#3b2560','#f4eefc']};
function gift(){return window.__jan1&&window.__jan1.gift}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function wrap(x,t,cx,y,mw,lh){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function makePng(cb){var g=gift()||{bg:'violet',color:'#67439f',message:'',anonymous:false};if(!BGS[g.bg])g.bg='violet';if(SANAD.indexOf(g.color)<0)g.color='#67439f';var to=(document.getElementById('gift_to')||{}).value||'من نحب';var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');var gr=x.createLinearGradient(0,0,0,1520);gr.addColorStop(0,BGS[g.bg][0]);gr.addColorStop(1,BGS[g.bg][1]);x.fillStyle=gr;x.fillRect(0,0,1080,1520);x.strokeStyle=g.color;x.lineWidth=14;x.strokeRect(42,42,996,1436);x.lineWidth=3;x.strokeRect(72,72,936,1376);x.textAlign='center';x.direction='rtl';
function text(){x.fillStyle=g.color;x.font='bold 72px Tajawal,sans-serif';x.fillText('شهادة إهداء',540,360);x.fillStyle=BGS[g.bg][2];x.font='44px Tajawal,sans-serif';x.fillText('إلى: '+to,540,470);x.font='46px Tajawal,sans-serif';var y=wrap(x,g.message||'تبرعنا عنكم صدقةً جارية، تقبلها الله.',540,620,820,72);x.font='44px Tajawal,sans-serif';x.fillText('من: '+(g.anonymous?'فاعل خير':'محبّ لكم'),540,Math.max(y+90,1120));x.fillStyle=g.color;x.font='bold 36px Tajawal,sans-serif';x.fillText('sanadrmsa.org',540,1400);cv.toBlob(function(b){cb(b,cv)},'image/png')}
var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);if(!ls.length){text();return}var done=0;ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=150,w=h*n.width/n.height;if(w>400){w=400;h=w*n.height/n.width}x.drawImage(n,i===0?1080-90-w:90,95,w,h)}if(++done===ls.length)text()};n.src=im.src})}
function download(){makePng(function(b){var a=document.createElement('a');a.download='sanad-gift-certificate.png';a.href=URL.createObjectURL(b);a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a');if(!b)return;var t=b.textContent||'';if(b.classList.contains('gd')||b.classList.contains('gc-dl')||/تنزيل الشهادة|تحميل الشهادة/.test(t)){e.preventDefault();e.stopImmediatePropagation();download()}},true);
function apiUrl(){try{return CONFIG.API_URL}catch(e){return ''}}
function sendEmail(panel){var g=gift()||{};var email=panel.querySelector('.gc-email').value.trim();var note=panel.querySelector('.gc-note');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){note.textContent='أدخل إيميل المستلم أولًا، أو أرسل واتساب.';return}note.textContent='جاري إرسال الشهادة بالإيميل...';makePng(function(blob){var r=new FileReader();r.onload=function(){var payload={action:'giftCertificate',email:email,to:(document.getElementById('gift_to')||{}).value||'',message:g.message||'',anonymous:!!g.anonymous,bg:g.bg,color:g.color,image:String(r.result).split(',')[1],clientRequestId:'gift-'+Date.now()+'-'+Math.random().toString(36).slice(2)};fetch(apiUrl(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(res){return res.json()}).then(function(d){note.textContent=d&&d.ok?'تم إرسال الشهادة بالإيميل، وهي قابلة للتنزيل أيضًا.':'تعذر الإرسال بالإيميل، نزّل الشهادة أو أرسلها واتساب.'}).catch(function(){note.textContent='تعذر الإرسال بالإيميل، نزّل الشهادة أو أرسلها واتساب.'})};r.readAsDataURL(blob)})}
function sendWhats(panel){var g=gift()||{};var num=panel.querySelector('.gc-wa').value.replace(/[^0-9]/g,'');var note=panel.querySelector('.gc-note');var msg='شهادة إهداء من سند: '+(g.message||'')+' sanadrmsa.org';makePng(function(blob){var f=new File([blob],'sanad-gift-certificate.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'شهادة إهداء سند',text:msg}).catch(function(){})}else{download();note.textContent='تم تنزيل الشهادة، أرفقها في واتساب.';window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank')}})}
function addPanel(after){if(!after||after.parentNode.querySelector('.gc-delivery'))return;var p=document.createElement('div');p.className='gc-delivery';p.style.cssText='margin-top:14px;display:grid;gap:8px';p.innerHTML='<label>إيميل المستلم (لو موجود تُرسل الشهادة طوالي)</label><input class="gc-email" type="email" dir="ltr" placeholder="name@email.com"><label>واتساب المستلم (لو ما في إيميل)</label><input class="gc-wa" type="tel" dir="ltr" placeholder="249...">'+'<div class="jan1-row"><button type="button" class="jan1-chip gc-send-email">إرسال بالإيميل الآن</button><button type="button" class="jan1-chip gc-send-wa">إرسال واتساب</button></div><p class="gc-note" style="margin:0"></p>';after.parentNode.insertBefore(p,after.nextSibling);p.querySelector('.gc-send-email').onclick=function(){sendEmail(p)};p.querySelector('.gc-send-wa').onclick=function(){sendWhats(p)}}
function tidy(){var g=gift();document.querySelectorAll('.gift-label').forEach(function(l){if(/^(الشكل|Shape)$/.test(l.textContent.trim())){l.style.display='none';if(l.nextElementSibling)l.nextElementSibling.style.display='none'}});if(g&&g.shape!=='card'){g.shape='card';var c=document.querySelector('.gift-cert');if(c){c.className=c.className.replace(/shape-\w+/,'shape-card')}}
document.querySelectorAll('[data-bg]').forEach(function(b){if(!BGS[b.dataset.bg])b.style.display='none'});if(g&&!BGS[g.bg]){var v=document.querySelector('[data-bg="violet"]');if(v)v.click()}
var row=document.querySelector('.gift-colors');if(row){row.querySelectorAll('[data-color]').forEach(function(b){if(SANAD.indexOf(b.dataset.color)<0)b.style.display='none'});SANAD.forEach(function(col){if(!row.querySelector('[data-color="'+col+'"]')){var b=document.createElement('button');b.type='button';b.className='gift-color';b.dataset.color=col;b.title=col;b.style.background=col;b.onclick=function(){if(g)g.color=col;row.querySelectorAll('[data-color]').forEach(function(o){o.classList.toggle('on',o.dataset.color===col)});var cert=document.querySelector('.gift-cert');if(cert)cert.style.setProperty('--cert',col)};row.appendChild(b)}})}
if(g&&SANAD.indexOf(g.color)<0){var p=document.querySelector('[data-color="#67439f"]');if(p)p.click()}
addPanel(document.querySelector('.gift-actions'));var gc=document.querySelector('.gc-dl');if(gc)addPanel(gc.parentNode)}
setInterval(tidy,700);tidy();})();

/* Gift tidy with live classes */
(function(){var SANAD=['#67439f','#df5e89','#2b2140','#9b7ed9','#c2436f','#f2a7c0'];function g(){return window.__jan1&&window.__jan1.gift}function tidy(){document.querySelectorAll('.jan1-gift label').forEach(function(l){if(/^(الشكل|Shape)$/.test(l.textContent.trim())){l.style.display='none';if(l.nextElementSibling)l.nextElementSibling.style.display='none'}});var sw=document.querySelector('.jan1-gift [data-color]');var row=sw&&sw.parentNode;if(row){row.querySelectorAll('[data-color]').forEach(function(b){if(SANAD.indexOf(b.dataset.color)<0)b.style.display='none'});SANAD.forEach(function(col){if(!row.querySelector('[data-color="'+col+'"]')){var b=document.createElement('button');b.type='button';b.className='jan1-swatch';b.dataset.color=col;b.title=col;b.style.background=col;b.onclick=function(){var gg=g();if(gg)gg.color=col;row.querySelectorAll('[data-color]').forEach(function(o){o.classList.toggle('on',o.dataset.color===col)});var cert=document.querySelector('.gift-cert');if(cert)cert.style.setProperty('--cert',col)};row.appendChild(b)}})}var gd=document.querySelector('.jan1-gift .gd');if(gd&&!gd.parentNode.parentNode.querySelector('.gc-delivery')){var ev=new Event('sanad-gift-panel');document.dispatchEvent(ev);var host=gd.parentNode;var p=document.createElement('div');p.className='gc-delivery';p.style.cssText='margin-top:14px;display:grid;gap:8px';p.innerHTML='<label>إيميل المستلم (لو موجود تُرسل الشهادة طوالي)</label><input class="gc-email" type="email" dir="ltr" placeholder="name@email.com"><label>واتساب المستلم (لو ما في إيميل، اختار التعديلات وأرسل واتساب)</label><input class="gc-wa" type="tel" dir="ltr" placeholder="249...">'+'<div class="jan1-row"><button type="button" class="jan1-chip gc-send-email">إرسال بالإيميل الآن</button><button type="button" class="jan1-chip gc-send-wa">إرسال واتساب</button></div><p class="gc-note" style="margin:0"></p>';host.parentNode.insertBefore(p,host.nextSibling);p.querySelector('.gc-send-email').onclick=function(){window.__sanadGiftSendEmail&&window.__sanadGiftSendEmail(p)};p.querySelector('.gc-send-wa').onclick=function(){window.__sanadGiftSendWhats&&window.__sanadGiftSendWhats(p)}}}
setInterval(tidy,700);tidy();})();

(function(){var BGS={rose:['#fff5f8','#ffe3ee','#2b2140'],violet:['#f7f2ff','#e9ddff','#2b2140'],night:['#241433','#3b2560','#f4eefc']};function gift(){return window.__jan1&&window.__jan1.gift}function wrap(x,t,y){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>820&&line){x.fillText(line,540,y);y+=72;line=w}else line=s});if(line){x.fillText(line,540,y);y+=72}return y}function png(cb){var g=gift()||{bg:'violet',color:'#67439f'};if(!BGS[g.bg])g.bg='violet';var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');var gr=x.createLinearGradient(0,0,0,1520);gr.addColorStop(0,BGS[g.bg][0]);gr.addColorStop(1,BGS[g.bg][1]);x.fillStyle=gr;x.fillRect(0,0,1080,1520);x.strokeStyle=g.color;x.lineWidth=14;x.strokeRect(42,42,996,1436);x.lineWidth=3;x.strokeRect(72,72,936,1376);x.textAlign='center';x.direction='rtl';function text(){x.fillStyle=g.color;x.font='bold 72px Tajawal,sans-serif';x.fillText('شهادة إهداء',540,360);x.fillStyle=BGS[g.bg][2];x.font='44px Tajawal,sans-serif';x.fillText('إلى: '+((document.getElementById('gift_to')||{}).value||'من نحب'),540,470);x.font='46px Tajawal,sans-serif';var y=wrap(x,g.message||'تبرعنا عنكم صدقةً جارية، تقبلها الله.',620);x.font='44px Tajawal,sans-serif';x.fillText('من: '+(g.anonymous?'فاعل خير':'محبّ لكم'),540,Math.max(y+90,1120));x.fillStyle=g.color;x.font='bold 36px Tajawal,sans-serif';x.fillText('sanadrmsa.org',540,1400);cv.toBlob(cb,'image/png')}var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);if(!ls.length){text();return}var done=0;ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=150,w=h*n.width/n.height;if(w>400){w=400;h=w*n.height/n.width}x.drawImage(n,i===0?1080-90-w:90,95,w,h)}if(++done===ls.length)text()};n.src=im.src})}
window.__sanadGiftSendEmail=function(panel){var g=gift()||{};var email=panel.querySelector('.gc-email').value.trim();var note=panel.querySelector('.gc-note');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){note.textContent='أدخل إيميل المستلم أولًا، أو أرسل واتساب.';return}note.textContent='جاري إرسال الشهادة بالإيميل...';png(function(blob){var r=new FileReader();r.onload=function(){var url='';try{url=CONFIG.API_URL}catch(e){}fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'giftCertificate',email:email,to:(document.getElementById('gift_to')||{}).value||'',message:g.message||'',anonymous:!!g.anonymous,bg:g.bg,color:g.color,image:String(r.result).split(',')[1],clientRequestId:'gift-'+Date.now()+'-'+Math.random().toString(36).slice(2)})}).then(function(res){return res.json()}).then(function(d){note.textContent=d&&d.ok?'تم إرسال الشهادة بالإيميل، وهي قابلة للتنزيل أيضًا.':'تعذر الإرسال بالإيميل، نزّل الشهادة أو أرسلها واتساب.'}).catch(function(){note.textContent='تعذر الإرسال بالإيميل، نزّل الشهادة أو أرسلها واتساب.'})};r.readAsDataURL(blob)})};
window.__sanadGiftSendWhats=function(panel){var g=gift()||{};var num=panel.querySelector('.gc-wa').value.replace(/[^0-9]/g,'');var note=panel.querySelector('.gc-note');var msg='شهادة إهداء من سند: '+(g.message||'')+' sanadrmsa.org';png(function(blob){var f=new File([blob],'sanad-gift-certificate.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'شهادة إهداء سند',text:msg}).catch(function(){})}else{var a=document.createElement('a');a.download='sanad-gift-certificate.png';a.href=URL.createObjectURL(blob);a.click();note.textContent='تم تنزيل الشهادة، أرفقها في واتساب.';window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank')}})};})();

/* Certificate exactly like reference: white, pink/purple frame, logos */
(function(){var st=document.createElement('style');st.textContent='.gift-cert{background:#fff!important;color:#2b2140!important;border:6px solid #df5e89!important;outline:3px solid #67439f;outline-offset:-18px;border-radius:24px}.gift-cert *{color:#2b2140!important}.gift-cert h3{color:#67439f!important}.ref-logos{display:flex;justify-content:space-between;align-items:center;direction:ltr;padding:6px 10px}.ref-logos img{height:64px;width:auto;max-width:42%;object-fit:contain}.ref-foot{margin-top:18px;font-size:14px;color:#67439f!important;font-weight:700}';document.head.appendChild(st);
function logos(){return Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2)}
function decorate(){document.querySelectorAll('.gift-cert').forEach(function(c){var h=c.querySelector('h3');if(h&&h.textContent.trim()!=='شهادة تبرع إهداء')h.textContent='شهادة تبرع إهداء';c.querySelectorAll('*').forEach(function(el){if(el.children.length===0&&/^(سند \| Sanad|Sanad \| سند)$/.test(el.textContent.trim()))el.style.display='none'});if(!c.querySelector('.ref-logos')){var ls=logos();if(ls.length>=2){var d=document.createElement('div');d.className='ref-logos';var a=document.createElement('img');a.src=ls[0].src;a.alt='RMSA';var b=document.createElement('img');b.src=ls[1].src;b.alt='Sanad';d.appendChild(a);d.appendChild(b);c.insertBefore(d,c.firstChild)}}if(!c.querySelector('.ref-foot')){var f=document.createElement('div');f.className='ref-foot';f.textContent='رابطة طلاب كلية الطب بجامعة الرباط الوطني | sanadrmsa.org';c.appendChild(f)}});document.querySelectorAll('.gd').forEach(function(b){b.classList.remove('gd');b.classList.add('gc-ref')})}
setInterval(decorate,600);decorate();
function wrap(x,t,cx,y,mw,lh){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function make(cb){var g=(window.__jan1&&window.__jan1.gift)||{};var to=(document.getElementById('gift_to')||{}).value||'';var msg=g.message||'';var sender=g.anonymous?'فاعل خير':'محبّ لكم';var m=msg.match(/^من\s+(.+)$/);if(m&&!g.anonymous){sender=m[1];msg=''}var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,1080,1520);x.strokeStyle='#df5e89';x.lineWidth=14;x.strokeRect(28,28,1024,1464);x.strokeStyle='#67439f';x.lineWidth=5;x.strokeRect(58,58,964,1404);x.textAlign='center';function text(){x.fillStyle='#67439f';x.font='bold 76px Tajawal,sans-serif';x.fillText('شهادة تبرع إهداء',540,360);x.fillStyle='#2b2140';x.font='44px Tajawal,sans-serif';x.fillText('إلى:',540,500);x.fillStyle='#67439f';x.font='bold 96px Tajawal,sans-serif';var y=wrap(x,to,540,640,860,115);x.fillStyle='#2b2140';x.font='48px Tajawal,sans-serif';y=wrap(x,msg,540,y+70,820,74);x.font='bold 52px Tajawal,sans-serif';x.fillText('من: '+sender,540,y+110);x.fillStyle='#67439f';x.font='bold 34px Tajawal,sans-serif';x.fillText('رابطة طلاب كلية الطب بجامعة الرباط الوطني',540,1400);x.font='30px Tajawal,sans-serif';x.fillText('sanadrmsa.org',540,1452);cv.toBlob(cb,'image/png')}var ls=logos();if(ls.length<2){text();return}var done=0;ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=130,w=h*n.width/n.height;if(w>380){w=380;h=w*n.height/n.width}x.drawImage(n,i===0?90:990-w,90,w,h)}if(++done===ls.length)text()};n.src=im.src})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gc-ref');if(!b)return;e.preventDefault();e.stopPropagation();make(function(blob){var a=document.createElement('a');a.download='sanad-gift-certificate.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})},true);})();

/* Certificate reference v2: square, thick pink then thin purple, bilingual lines */
(function(){var st=document.createElement('style');st.textContent='.gift-cert{border:12px solid #df5e89!important;outline:3px solid #67439f!important;outline-offset:-24px;border-radius:0!important;background:#fff!important}.gift-cert>img{display:none!important}.ref2-sub{color:#df5e89!important;font-weight:700;font-size:20px;margin:2px 0 14px}.ref2-ar{font-size:19px;line-height:1.8}.ref2-en{font-size:15px;color:#67439f!important;margin:4px 0 10px}';document.head.appendChild(st);
function decorate(){document.querySelectorAll('.gift-cert').forEach(function(c){var h=c.querySelector('h3');if(h&&!c.querySelector('.ref2-sub')){var s=document.createElement('div');s.className='ref2-sub';s.textContent='Gift donation certificate';h.after(s);var a=document.createElement('div');a.className='ref2-ar';a.textContent='تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم';s.after(a);var e=document.createElement('div');e.className='ref2-en';e.textContent="A donation for medical students' tuition fees has been made to Sanad in the name of";a.after(e)}var f=c.querySelector('.ref-foot');if(f)f.innerHTML='رابطة طلاب كلية الطب جامعة الرباط الوطني<br>Ribat Medical Students Association'});document.querySelectorAll('.gc-ref').forEach(function(b){b.classList.remove('gc-ref');b.classList.add('gc-ref2')})}
setInterval(decorate,500);decorate();
function wrap(x,t,cx,y,mw,lh){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function make(cb){var g=(window.__jan1&&window.__jan1.gift)||{};var to=(document.getElementById('gift_to')||{}).value||'';var msg=g.message||'';var sender=g.anonymous?'فاعل خير':'محبّ لكم';var m=msg.match(/^من\s+(.+)$/);if(m&&!g.anonymous){sender=m[1];msg=''}var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1080,1520);x.strokeStyle='#df5e89';x.lineWidth=30;x.strokeRect(15,15,1050,1490);x.strokeStyle='#67439f';x.lineWidth=4;x.strokeRect(48,48,984,1424);x.textAlign='center';function text(){x.fillStyle='#67439f';x.font='bold 80px Tajawal,sans-serif';x.fillText('شهادة تبرع إهداء',540,350);x.fillStyle='#df5e89';x.font='bold 42px Tajawal,sans-serif';x.fillText('Gift donation certificate',540,420);x.fillStyle='#2b2140';x.font='44px Tajawal,sans-serif';var y=wrap(x,'تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم',540,530,880,64);x.fillStyle='#67439f';x.font='34px Tajawal,sans-serif';y=wrap(x,"A donation for medical students' tuition fees has been made to Sanad in the name of",540,y+16,860,48);x.fillStyle='#67439f';x.font='bold 104px Tajawal,sans-serif';y=wrap(x,to,540,y+130,880,122);x.fillStyle='#2b2140';x.font='48px Tajawal,sans-serif';y=wrap(x,msg,540,y+60,820,74);y+=90;x.font='bold 52px Tajawal,sans-serif';x.fillText('من: '+sender,540,y);x.strokeStyle='#df5e89';x.lineWidth=4;x.setLineDash([2,12]);x.beginPath();x.moveTo(300,y+26);x.lineTo(780,y+26);x.stroke();x.setLineDash([]);x.fillStyle='#67439f';x.font='bold 36px Tajawal,sans-serif';x.fillText('رابطة طلاب كلية الطب جامعة الرباط الوطني',540,1372);x.font='32px Tajawal,sans-serif';x.fillText('Ribat Medical Students Association',540,1428);cv.toBlob(cb,'image/png')}var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);if(ls.length<2){text();return}var done=0;ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=130,w=h*n.width/n.height;if(w>380){w=380;h=w*n.height/n.width}x.drawImage(n,i===0?85:995-w,80,w,h)}if(++done===ls.length)text()};n.src=im.src})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gc-ref2');if(!b)return;e.preventDefault();e.stopPropagation();make(function(blob){var a=document.createElement('a');a.download='sanad-gift-certificate.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})},true);})();

/* Fill blank certificate: name 46%, message 58%, from 76% on dots */
(function(){function dec(){document.querySelectorAll('.gc-ref2,.gc-ref,.gd').forEach(function(b){b.classList.remove('gc-ref2','gc-ref','gd');b.classList.add('gc-ref3')})}setInterval(dec,500);dec();
function wrap(x,t,cx,y,mw,lh){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line){x.fillText(line,cx,y);y+=lh}return y}
function make(cb){var g=(window.__jan1&&window.__jan1.gift)||{};var to=(document.getElementById('gift_to')||{}).value||'';var msg=g.message||'';var sender=g.anonymous?'فاعل خير':'محبّ لكم';var m=msg.match(/^من\s+(.+)$/);if(m&&!g.anonymous){sender=m[1];msg=''}var cv=document.createElement('canvas');cv.width=1080;cv.height=1520;var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1080,1520);x.strokeStyle='#df5e89';x.lineWidth=30;x.strokeRect(15,15,1050,1490);x.strokeStyle='#67439f';x.lineWidth=4;x.strokeRect(48,48,984,1424);x.textAlign='center';function text(){x.fillStyle='#67439f';x.font='bold 80px Tajawal,sans-serif';x.fillText('شهادة تبرع إهداء',540,300);x.fillStyle='#df5e89';x.font='bold 42px Tajawal,sans-serif';x.fillText('Gift donation certificate',540,368);x.fillStyle='#2b2140';x.font='44px Tajawal,sans-serif';wrap(x,'تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم',540,468,880,62);x.fillStyle='#67439f';x.font='33px Tajawal,sans-serif';wrap(x,"A donation for medical students' tuition fees has been made to Sanad in the name of",540,548,860,46);x.fillStyle='#67439f';x.font='bold 104px Tajawal,sans-serif';wrap(x,to,540,700,880,120);x.fillStyle='#2b2140';x.font='48px Tajawal,sans-serif';wrap(x,msg,540,882,820,74);x.font='bold 52px Tajawal,sans-serif';x.fillText('من: '+sender,540,1155);x.strokeStyle='#df5e89';x.lineWidth=4;x.setLineDash([2,12]);x.beginPath();x.moveTo(300,1182);x.lineTo(780,1182);x.stroke();x.setLineDash([]);x.fillStyle='#67439f';x.font='bold 36px Tajawal,sans-serif';x.fillText('رابطة طلاب كلية الطب جامعة الرباط الوطني',540,1372);x.font='32px Tajawal,sans-serif';x.fillText('Ribat Medical Students Association',540,1428);cv.toBlob(cb,'image/png')}var ls=Array.prototype.slice.call(document.querySelectorAll('header img')).slice(0,2);if(ls.length<2){text();return}var done=0;ls.forEach(function(im,i){var n=new Image();n.onload=n.onerror=function(){if(n.width){var h=120,w=h*n.width/n.height;if(w>360){w=360;h=w*n.height/n.width}x.drawImage(n,i===0?85:995-w,72,w,h)}if(++done===ls.length)text()};n.src=im.src})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gc-ref3');if(!b)return;e.preventDefault();e.stopPropagation();make(function(blob){var a=document.createElement('a');a.download='sanad-gift-certificate.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})},true);})();

/* If a person edits their certificate, save the edit to the sheet */
(function(){var timer=null,last='',sid=Math.random().toString(36).slice(2)+Date.now().toString(36);function val(sel){var e=document.querySelector(sel);return e?String(e.value||'').trim():''}function snap(){var g=(window.__jan1&&window.__jan1.gift)||{};return{to:val('#gift_to'),message:g.message||val('#gift_msg'),anonymous:!!g.anonymous,bg:g.bg||'',color:g.color||'',email:val('.gc-email'),whatsapp:val('.gc-wa')}}function save(force){var s=snap();if(!s.to&&!s.message)return;var key=JSON.stringify(s);if(!force&&key===last)return;last=key;var url='';try{url=CONFIG.API_URL}catch(e){}if(!url)return;var payload={action:'certificateEdit',to:s.to,message:s.message,anonymous:s.anonymous,bg:s.bg,color:s.color,email:s.email,whatsapp:s.whatsapp,clientRequestId:'cert-edit-'+sid+'-'+Math.abs(key.split('').reduce(function(a,c){return((a<<5)-a+c.charCodeAt(0))|0},0)),editedAt:new Date().toISOString(),page:location.href};fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),keepalive:true}).catch(function(){last=''})}function schedule(){clearTimeout(timer);timer=setTimeout(function(){save(false)},2500)}document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('.jan1-gift,.gc-delivery,#gift_to,#gift_msg'))schedule()},true);document.addEventListener('change',function(e){if(e.target.closest&&e.target.closest('.jan1-gift,.gc-delivery'))schedule()},true);document.addEventListener('click',function(e){var t=e.target;if(t.closest&&t.closest('[data-bg],[data-color],.jan1-swatch,.jan1-chip'))schedule();if(t.closest&&t.closest('.gc-ref3,.gs,.gc-send-email,.gc-send-wa'))save(true)},true);window.__sanadSaveCertificateEdit=function(){save(true)}})();

/* Certificate shape = blank template, no name label; name large centered only when filled */
(function(){var st=document.createElement('style');st.textContent='.ref-name{font-size:44px;font-weight:800;color:#67439f!important;min-height:64px;line-height:1.4;margin:8px 0}';document.head.appendChild(st);function dec(){document.querySelectorAll('.gift-cert').forEach(function(c){c.querySelectorAll('*').forEach(function(el){if(el.children.length===0&&/^إلى\s*:/.test(el.textContent.trim()))el.style.display='none'});var en=c.querySelector('.ref2-en');if(en&&!c.querySelector('.ref-name')){var d=document.createElement('div');d.className='ref-name';en.after(d)}var rn=c.querySelector('.ref-name');if(rn){var v=(document.getElementById('gift_to')||{}).value||'';if(rn.textContent!==v)rn.textContent=v}})}setInterval(dec,400);dec()})();

/* Send choice: show delivered with details + confirmation email, recorded in sheet */
(function(){function addField(){document.querySelectorAll('.gc-delivery').forEach(function(p){if(p.querySelector('.gc-confirm-email'))return;var l=document.createElement('label');l.textContent='إيميلك لإرسال تأكيد الوصول';var i=document.createElement('input');i.className='gc-confirm-email';i.type='email';i.placeholder='name@email.com';i.style.cssText='width:100%;padding:12px;border:1px solid #d9cfee;border-radius:12px;margin:6px 0 12px';var note=p.querySelector('.gc-note');p.insertBefore(l,note);p.insertBefore(i,note)})}setInterval(addField,600);addField();document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gc-send-email,.gc-send-wa');if(!b)return;var panel=b.closest('.gc-delivery');var via=b.classList.contains('gc-send-wa')?'whatsapp':'email';var g=(window.__jan1&&window.__jan1.gift)||{};var to=(document.getElementById('gift_to')||{}).value||'';var email=panel&&panel.querySelector('.gc-email')?panel.querySelector('.gc-email').value.trim():'';var wa=panel&&panel.querySelector('.gc-wa')?panel.querySelector('.gc-wa').value.trim():'';var sentTo=via==='whatsapp'?wa:email;if(!sentTo)return;var confirm=panel&&panel.querySelector('.gc-confirm-email')?panel.querySelector('.gc-confirm-email').value.trim():'';if(!confirm){var donor=document.querySelector('input[type=email]:not(.gc-email):not(.gc-confirm-email)');if(donor)confirm=donor.value.trim()}var url='';try{url=CONFIG.API_URL}catch(err){}if(!url)return;var payload={action:'certificateEdit',to:to,message:g.message||'',anonymous:!!g.anonymous,bg:g.bg||'',color:g.color||'',email:email,whatsapp:wa,sentVia:via,sentTo:sentTo,confirmEmail:confirm,clientRequestId:'cert-send-'+Date.now().toString(36)+Math.random().toString(36).slice(2),editedAt:new Date().toISOString(),page:location.href};setTimeout(function(){fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(r){return r.json()}).then(function(res){var note=panel&&panel.querySelector('.gc-note');if(note){var channel=via==='whatsapp'?'واتساب':'الإيميل';note.textContent='رسالتك وصلت إلى '+(to||'من نحب')+' عبر '+channel+' إلى '+sentTo+' في '+new Date().toLocaleString('ar-EG')+'.'+(confirm?' تم إرسال إيميل تأكيد إلى '+confirm+'.':'')+' وسُجلت التفاصيل في الشيت.'}}).catch(function(){})},1200)},true)})();

/* Certificate save v2: match transaction by code/email/phone, save fast and on submit/leave */
(function(){var timer=null,last='';function v(sel){var e=document.querySelector(sel);return e?String(e.value||'').trim():''}function code(){var m=document.body.innerText.match(/SND-[A-Z0-9]{6}/);if(m)return m[0];try{for(var i=0;i<localStorage.length;i++){var s=localStorage.getItem(localStorage.key(i))||'';var mm=s.match(/SND-[A-Z0-9]{6}/);if(mm)return mm[0]}}catch(e){}return ''}function save(){var g=(window.__jan1&&window.__jan1.gift)||{};var to=v('#gift_to'),msg=g.message||v('#gift_msg');if(!to&&!msg)return;var donorEmail='';document.querySelectorAll('input[type=email]').forEach(function(e){if(!donorEmail&&!e.classList.contains('gc-email')&&!e.classList.contains('gc-confirm-email'))donorEmail=e.value.trim()});var payload={action:'certificateEdit',code:code(),donorEmail:donorEmail,donorName:v('#donor_name')||v('[name=name]'),giftPhone:v('#gift_phone'),giftEmail:v('#gift_email'),to:to,message:msg,anonymous:!!g.anonymous,bg:g.bg||'',color:g.color||'',email:v('.gc-email'),whatsapp:v('.gc-wa'),confirmEmail:v('.gc-confirm-email')||donorEmail,clientRequestId:'cert-edit2-'+Math.abs(JSON.stringify([to,msg,donorEmail,code()]).split('').reduce(function(a,c){return((a<<5)-a+c.charCodeAt(0))|0},0))+'-'+Math.floor(Date.now()/60000),editedAt:new Date().toISOString(),page:location.href};var key=JSON.stringify(payload);if(key===last)return;last=key;var url='';try{url=CONFIG.API_URL}catch(e){}if(url)fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),keepalive:true}).catch(function(){last=''})}function schedule(){clearTimeout(timer);timer=setTimeout(save,700)}document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('.jan1-gift,.gc-delivery,#gift_to,#gift_msg,#gift_phone,#gift_email'))schedule()},true);document.addEventListener('change',schedule,true);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('button'))setTimeout(save,300)},true);document.addEventListener('visibilitychange',function(){if(document.hidden)save()});window.addEventListener('beforeunload',save)})();

/* Mobile: gift-on-behalf option always visible and prominent */
(function(){var st=document.createElement('style');st.textContent='#gift_on{display:inline-block!important;width:22px;height:22px;min-width:22px;accent-color:#67439f;vertical-align:middle}.gift-mobile-btn{display:block;width:100%;margin:14px 0;padding:14px;border:1px solid #e6def2;border-radius:14px;background:#ffffff;color:#2b2140;font-weight:700;font-size:16px;box-shadow:none;text-align:center;cursor:pointer}html[data-theme=dark] .gift-mobile-btn{background:#2e2450;color:#f5f0ff}@media(max-width:760px){#gift_on{width:26px;height:26px}.gift-mobile-btn{font-size:15px;padding:13px}}';document.head.appendChild(st);function fix(){var cb=document.getElementById('gift_on');if(!cb)return;var wrap=cb.closest('label')||cb.parentElement;if(wrap){wrap.style.display='flex';wrap.style.alignItems='center';wrap.style.gap='10px';wrap.style.visibility='visible';wrap.style.opacity='1';wrap.style.fontSize='17px';wrap.style.fontWeight='700';wrap.style.margin='14px 0'}if(!document.querySelector('.gift-mobile-btn')){var b=document.createElement('button');b.type='button';b.className='gift-mobile-btn';b.textContent='تبرع عن عزيز — هذا تبرع إهداء باسم شخص';b.onclick=function(){cb.checked=!cb.checked;cb.dispatchEvent(new Event('change',{bubbles:true}));cb.scrollIntoView({behavior:'smooth',block:'center'})};var anchor=wrap||cb;anchor.parentNode.insertBefore(b,anchor)}}setInterval(fix,600);fix()})();

/* Also show gift option clearly before receipt upload */
(function(){function add(){if(document.querySelector('.gift-before-receipt'))return;var heads=Array.prototype.slice.call(document.querySelectorAll('h2,h3'));var h=heads.filter(function(x){return x.textContent.indexOf('ارفع إيصال')>-1})[0];if(!h)return;var b=document.createElement('button');b.type='button';b.className='gift-mobile-btn gift-before-receipt';b.textContent='تبرع عن عزيز؟ فعّل إهداء باسم شخص قبل رفع الإيصال';b.onclick=function(){var cb=document.getElementById('gift_on');if(cb){cb.checked=true;cb.dispatchEvent(new Event('change',{bubbles:true}));cb.scrollIntoView({behavior:'smooth',block:'center'})}};h.parentNode.insertBefore(b,h)}setInterval(add,700);add()})();

/* Note: certificate will be sent by Sanad team */
(function(){function add(){document.querySelectorAll('.gift-mobile-btn').forEach(function(b){if(b.nextElementSibling&&b.nextElementSibling.classList.contains('gift-team-note'))return;var n=document.createElement('div');n.className='gift-team-note';n.textContent='الشهادة حتترسل من فريق سند';n.style.cssText='text-align:center;font-size:13px;margin:-6px 0 12px;opacity:.85';b.after(n)})}setInterval(add,700);add()})();

/* Remove certificate download/share: Sanad team sends it */
(function(){var st=document.createElement('style');st.textContent='.gc-ref3,.gc-ref2,.gc-ref,.gd,.gs,.gc-dl{display:none!important}';document.head.appendChild(st);function hide(){document.querySelectorAll('button').forEach(function(b){if(/تحميل الشهادة|مشاركة الشهادة/.test(b.textContent))b.style.display='none'})}setInterval(hide,600);hide()})();

/* Only preview and format the certificate; Sanad team sends it */
(function(){var st=document.createElement('style');st.textContent='.gc-delivery{display:none!important}';document.head.appendChild(st)})();



/* Sender email only: hide recipient email/WhatsApp duplicates */
(function(){function hide(){document.querySelectorAll('label').forEach(function(l){var t=l.textContent;if(/رقم واتساب المُهدى إليه|بريد المُهدى إليه|إيميل المستلم|واتساب المستلم/.test(t)){l.style.display='none';var n=l.nextElementSibling;if(n&&(n.tagName==='INPUT'||n.tagName==='TEXTAREA'))n.style.display='none'}});document.querySelectorAll('#gift_phone,#gift_email,#gift_wa,.gc-email,.gc-wa,.gc-send-email,.gc-send-wa').forEach(function(e){e.style.display='none'});var p=document.querySelector('.gc-delivery');if(p){p.style.display='block';p.querySelectorAll('label').forEach(function(l){if(l.textContent.indexOf('إيميلك')>-1)l.textContent='إيميل المرسل'});var note=p.querySelector('.gc-note');if(note)note.style.display='none'}}setInterval(hide,600);hide()})();

/* Preview: colors and background apply immediately */
(function(){var BGS={rose:['#fff5f8','#ffe3ee','#2b2140'],violet:['#f7f2ff','#e9ddff','#2b2140'],night:['#241433','#3b2560','#f4eefc']};var st=document.createElement('style');st.textContent='.gift-cert.bg-rose{background:linear-gradient(160deg,#fff5f8,#ffe3ee)!important;color:#2b2140!important}.gift-cert.bg-violet{background:linear-gradient(160deg,#f7f2ff,#e9ddff)!important;color:#2b2140!important}.gift-cert.bg-night{background:linear-gradient(160deg,#241433,#3b2560)!important;color:#f4eefc!important}.gift-cert.bg-night *{color:#f4eefc!important}.gift-cert h3,.gift-cert .ref-name{color:var(--cert,#67439f)!important}.gift-cert{border-color:var(--cert,#df5e89)!important}';document.head.appendChild(st);function apply(){var g=(window.__jan1&&window.__jan1.gift)||{};document.querySelectorAll('.gift-cert').forEach(function(c){if(g.bg){c.classList.remove('bg-rose','bg-violet','bg-night');c.classList.add('bg-'+g.bg);var b=BGS[g.bg];if(b){c.style.setProperty('background','linear-gradient(160deg,'+b[0]+','+b[1]+')','important');c.style.setProperty('color',b[2],'important')}}if(g.color){c.style.setProperty('--cert',g.color);c.style.setProperty('border-color',g.color,'important');var h=c.querySelector('h3');if(h)h.style.setProperty('color',g.color,'important');var n=c.querySelector('.ref-name');if(n)n.style.setProperty('color',g.color,'important')}})}document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bg],[data-color]');if(!b)return;setTimeout(apply,30);setTimeout(apply,250)},true);setInterval(apply,700);apply()})();

/* Ready certificate PNG saved to Drive with every certificate edit save */
(function(){var BGS={rose:['#fff5f8','#ffe3ee','#2b2140'],violet:['#f7f2ff','#e9ddff','#2b2140'],night:['#241433','#3b2560','#f4eefc']};function wrap(x,t,cx,y,mw,lh){var words=String(t||'').split(/\s+/),line='';words.forEach(function(w){var s=line?line+' '+w:w;if(x.measureText(s).width>mw&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=s});if(line)x.fillText(line,cx,y);return y}function png(d){try{var g=(window.__jan1&&window.__jan1.gift)||{};var to=d.to||d.recipient||(document.getElementById('gift_to')||{}).value||'';var msg=d.message||g.message||'';var sender=(d.anonymous||g.anonymous)?'فاعل خير':'محب لكم';var m=String(msg).match(/من:\s*(.+)$/);if(m&&!(d.anonymous||g.anonymous)){sender=m[1].trim()}else if(!(d.anonymous||g.anonymous)){var dn=document.querySelector('input[autocomplete=name]');if(d.sender||d.donorName||(dn&&dn.value))sender=d.sender||d.donorName||dn.value}var bg=BGS[d.bg||d.background||g.bg]||BGS.rose;var col=d.color||g.color||'#df5e89';var c=document.createElement('canvas');c.width=1080;c.height=1520;var x=c.getContext('2d');var gr=x.createLinearGradient(0,0,0,1520);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);x.fillStyle=gr;x.fillRect(0,0,1080,1520);x.strokeStyle=col;x.lineWidth=30;x.strokeRect(15,15,1050,1490);x.strokeStyle='#67439f';x.lineWidth=4;x.strokeRect(48,48,984,1424);var imgs=document.querySelectorAll('header img');try{if(imgs[0])x.drawImage(imgs[0],80,80,150,150);if(imgs[1])x.drawImage(imgs[1],850,80,150,150)}catch(e){}x.textAlign='center';x.fillStyle=bg[2]==='#f4eefc'?'#f4eefc':col;x.font='800 64px Tajawal,Arial';x.fillText('شهادة تبرع إهداء',540,300);x.fillStyle='#df5e89';x.font='700 34px Tajawal,Arial';x.fillText('Gift donation certificate',540,368);x.fillStyle=bg[2];x.font='700 36px Tajawal,Arial';wrap(x,'تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم',540,468,860,52);x.font='400 25px Arial';wrap(x,"A donation for medical students' tuition fees has been made to Sanad in the name of",540,548,860,36);x.fillStyle=bg[2]==='#f4eefc'?'#f4eefc':col;x.font='800 76px Tajawal,Arial';wrap(x,to,540,700,880,92);x.fillStyle=bg[2];x.font='400 42px Tajawal,Arial';wrap(x,msg,540,882,860,64);x.font='700 40px Tajawal,Arial';x.fillText('من: '+sender,540,1155);x.strokeStyle='#df5e89';x.setLineDash([4,10]);x.lineWidth=3;x.beginPath();x.moveTo(300,1185);x.lineTo(780,1185);x.stroke();x.setLineDash([]);x.fillStyle=bg[2];x.font='700 34px Tajawal,Arial';x.fillText('رابطة طلاب كلية الطب جامعة الرباط الوطني',540,1372);x.font='400 26px Arial';x.fillText('Ribat Medical Students Association',540,1428);return c.toDataURL('image/png').split(',')[1]}catch(e){return ''}}var of=window.fetch;window.fetch=function(u,o){try{if(o&&typeof o.body==='string'){var d=JSON.parse(o.body);if(d&&d.action==='certificateEdit'&&!d.png){d.png=png(d);o=Object.assign({},o,{body:JSON.stringify(d)})}}}catch(e){}return of(u,o)}})();

/* Recipient phone and email: back, once only */
(function(){var st=document.createElement('style');st.textContent='.gc-delivery{display:block!important}.gc-delivery .gc-email,.gc-delivery .gc-wa{display:block!important;width:100%}.gc-delivery button,.gc-delivery .gc-confirm-email{display:none!important}';document.head.appendChild(st);function fix(){document.querySelectorAll('.gc-delivery').forEach(function(p,i){p.style.display=i?'none':'block';p.querySelectorAll('label').forEach(function(l){var t=l.textContent;if(/إيميلك|المرسل|تأكيد/.test(t))l.style.display='none';else l.style.display='block'});p.querySelectorAll('button,.gc-confirm-email').forEach(function(b){b.style.display='none'});var em=p.querySelector('.gc-email'),wa=p.querySelector('.gc-wa');if(em&&!em.dataset.once){em.dataset.once=1;em.placeholder='إيميل المستلم';em.addEventListener('input',function(){['gift_email','giftEmail'].forEach(function(id){var e=document.getElementById(id);if(e)e.value=em.value})})}if(wa&&!wa.dataset.once){wa.dataset.once=1;wa.placeholder='رقم واتساب المستلم بالمفتاح';wa.addEventListener('input',function(){['gift_phone','giftPhone'].forEach(function(id){var e=document.getElementById(id);if(e)e.value=wa.value})})}})}setInterval(fix,600);fix()})();

/* Sender email for confirmation; recipient email OR number optional */
(function(){var st=document.createElement('style');st.textContent='.gc-delivery .gc-confirm-email{display:block!important;width:100%}';document.head.appendChild(st);function fix(){document.querySelectorAll('.gc-delivery').forEach(function(p){var c=p.querySelector('.gc-confirm-email');if(c){c.style.display='block';c.required=false;c.placeholder='إيميل المرسل للتأكيد';var l=c.closest('label');if(l){l.style.display='block';if(l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent='إيميل المرسل للتأكيد'}}var em=p.querySelector('.gc-email'),wa=p.querySelector('.gc-wa');if(em){em.required=false;em.placeholder='إيميل المستلم (اختياري)'}if(wa){wa.required=false;wa.placeholder='رقم واتساب المستلم بالمفتاح (اختياري)'}p.querySelectorAll('label').forEach(function(l){var t=l.textContent;if(/إيميل المستلم|واتساب المستلم/.test(t)&&!/اختياري/.test(t)){if(l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent=l.firstChild.textContent+' (اختياري)'}})})}setInterval(fix,400);fix()})();

/* Certificate autosave v3: sheet + ready PNG in Drive on every edit */
(function(){var timer=null,last='';function v(s){var e=document.querySelector(s);return e?String(e.value||'').trim():''}function api(){try{var r=performance.getEntriesByType('resource').map(function(x){return x.name}).filter(function(u){return u.indexOf('script.google.com/macros')>-1});if(r.length)return r[r.length-1].split('?')[0]}catch(e){}return (window.CONFIG&&CONFIG.API_URL)||window.SANAD_API||window.API_URL||''}function save(){var on=document.getElementById('gift_on');if(on&&!on.checked)return;var g=(window.__jan1&&window.__jan1.gift)||{};var to=v('#gift_to');if(!to)return;var d={action:'certificateEdit',clientRequestId:'cert-'+Date.now()+'-'+Math.random().toString(36).slice(2),to:to,message:v('.jan1-gift textarea')||g.message||'',anonymous:!!g.anonymous,bg:g.bg||'rose',color:g.color||'#df5e89',email:v('.gc-email'),giftEmail:v('.gc-email'),whatsapp:v('.gc-wa'),giftPhone:v('.gc-wa'),confirmEmail:v('.gc-confirm-email'),donorEmail:v('.gc-confirm-email'),sender:v('input[autocomplete=name]')};var m=document.body.innerText.match(/SND-[A-Z0-9]{6}/);if(m)d.code=m[0];var key=JSON.stringify([d.to,d.message,d.bg,d.color,d.email,d.whatsapp,d.confirmEmail]);if(key===last)return;last=key;var u=api();if(!u)return;fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)}).catch(function(){last=''})}function queue(){clearTimeout(timer);timer=setTimeout(save,1200)}document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('.jan1-gift,#gift_to,.gc-delivery'))queue()},true);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-bg],[data-color]'))queue()},true);document.addEventListener('change',function(e){if(e.target.closest&&e.target.closest('.jan1-gift,.gc-delivery'))queue()},true)})();

/* Details before certificate preview */
(function(){function move(){var cert=document.querySelector('.gift-cert');var det=document.querySelector('.gc-delivery');if(cert&&det&&cert.parentNode&&det.nextElementSibling!==cert){cert.parentNode.insertBefore(det,cert)}}/* superseded */})();

/* Recipient contact before the message: email OR WhatsApp, one required */
(function(){function move(){var det=document.querySelector('.gc-delivery');if(!det)return;var ta=document.querySelector('.jan1-gift textarea');if(!ta)return;var lab=ta.previousElementSibling;var target=(lab&&/نص الرسالة|رسالتك/.test(lab.textContent))?lab:ta;if(det.nextElementSibling!==target&&target.parentNode)target.parentNode.insertBefore(det,target);if(!det.querySelector('.gc-one-note')){var n=document.createElement('p');n.className='gc-one-note';n.style.cssText='font-weight:700;margin:4px 0 10px';n.textContent='إيميل المستلم (اختياري) أو رقم الواتساب (اختياري) — لازم وحدة منهم';det.insertBefore(n,det.firstChild)}det.querySelectorAll('label').forEach(function(l){if(l.querySelector('.gc-email')&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent='إيميل المستلم (اختياري)';if(l.querySelector('.gc-wa')&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent='أو رقم الواتساب (اختياري)'})}document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||!/متابعة|التالي|إرسال الإيصال/.test(b.textContent))return;var on=document.getElementById('gift_on');if(!on||!on.checked)return;var em=document.querySelector('.gc-email'),wa=document.querySelector('.gc-wa');if((em&&em.value.trim())||(wa&&wa.value.trim()))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var det=document.querySelector('.gc-delivery');if(det){det.scrollIntoView({behavior:'smooth',block:'center'});det.style.outline='2px solid #c2436f';det.style.outlineOffset='6px'}alert('إيميل المستلم (اختياري) أو رقم الواتساب (اختياري) — لازم وحدة منهم')},true)})();

/* Sender email right after the recipient name */
(function(){function move(){var name=document.getElementById('gift_to');var c=document.querySelector('.gc-confirm-email');if(!name||!c||!name.parentNode)return;var wrap=c.closest('label')||c;if(wrap.previousElementSibling!==name)name.parentNode.insertBefore(wrap,name.nextSibling);wrap.style.display='block';c.style.display='block';c.placeholder='إيميل المرسل للتأكيد';if(wrap.tagName==='LABEL'&&wrap.firstChild&&wrap.firstChild.nodeType===3)wrap.firstChild.textContent='إيميل المرسل للتأكيد'}setInterval(move,250);move()})();

/* Like Ehsan: emails only, no verification code */
(function(){function fix(){var det=document.querySelector('.gc-delivery');if(det){var note=det.querySelector('.gc-one-note');if(note)note.textContent='';det.querySelectorAll('label').forEach(function(l){if(l.querySelector('.gc-wa'))l.style.display='none';if(l.querySelector('.gc-email')&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent='إيميل المستلم'});var wa=det.querySelector('.gc-wa');if(wa)wa.style.display='none';var em=det.querySelector('.gc-email');if(em){em.required=true;em.placeholder='إيميل المستلم'}var labs=Array.prototype.slice.call(document.querySelectorAll('label')).filter(function(l){return /رسالتك/.test(l.textContent)});if(labs.length&&det.nextElementSibling!==labs[0]&&labs[0].parentNode)labs[0].parentNode.insertBefore(det,labs[0])}var confirms=document.querySelectorAll('.gc-confirm-email');confirms.forEach(function(c,i){if(i>0){var w=c.closest('label')||c;w.style.display='none'}})}setInterval(fix,200);fix();document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||!/متابعة|التالي|إرسال الإيصال/.test(b.textContent))return;var on=document.getElementById('gift_on');if(!on||!on.checked)return;var em=document.querySelector('.gc-email');if(em&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim()))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(em){em.scrollIntoView({behavior:'smooth',block:'center'});em.style.outline='2px solid #c2436f'}alert('ضيفي إيميل المستلم — الإيميلات بس، من غير رمز تحقق')},true)})();

/* Final order: name, sender email, recipient email, message, preview. Emails only. */
(function(){var st=document.createElement('style');st.textContent='.gc-delivery .gc-wa{display:none!important}';document.head.appendChild(st);function fix(){var det=document.querySelector('.gc-delivery');if(det){det.querySelectorAll('label').forEach(function(l){if(l.querySelector('.gc-wa'))l.style.setProperty('display','none','important')});var labs=Array.prototype.slice.call(document.querySelectorAll('label')).filter(function(l){return /رسالتك/.test(l.textContent)});if(labs.length&&det.nextElementSibling!==labs[0]&&labs[0].parentNode)labs[0].parentNode.insertBefore(det,labs[0])}document.querySelectorAll('.gc-confirm-email').forEach(function(c,i){if(i>0){var w=c.closest('label')||c;w.style.setProperty('display','none','important')}})}setInterval(fix,100);fix()})();

(function(){function fix(){var det=document.querySelector('.gc-delivery');if(!det)return;Array.prototype.slice.call(det.querySelectorAll('*')).forEach(function(el){if(/واتساب المستلم/.test(el.textContent)&&!el.querySelector('.gc-email'))el.style.setProperty('display','none','important')})}setInterval(fix,100);fix()})();

(function(){var st=document.createElement('style');st.textContent='.gc-one-note{display:none!important}';document.head.appendChild(st)})();


/* Clean old gift texts */
(function(){function fix(){document.querySelectorAll('label,p,div,span').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/إيميل المستلم \(لو موجود/.test(t))el.textContent='إيميل المستلم';if(/بعد التحقق من تبرعك يمكنك إرسال الشهادة عبر واتساب/.test(t))el.textContent='الشهادة حتترسل من فريق سند إلى إيميل المستلم بعد التحقق من التبرع.'})}setInterval(fix,300);fix()})();

(function(){function fix(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){if(/إيميل المستلم \(لو موجود/.test(n.nodeValue))n.nodeValue='إيميل المستلم';if(/بعد التحقق من تبرعك يمكنك إرسال الشهادة عبر واتساب/.test(n.nodeValue))n.nodeValue='الشهادة حتترسل من فريق سند إلى إيميل المستلم بعد التحقق من التبرع.'}}setInterval(fix,300);fix()})();
