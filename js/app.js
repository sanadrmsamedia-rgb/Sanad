/* Sanad — js/app.js
   Core app: CONFIG (edit here for accounts/links), donate flow, impact, accounts, news/committee/admin core.
   Split from index-v3-edited.html without code changes; keep script order in index.html. */
/* ============ EDIT HERE: the only block you need for everyday updates ============ */
var CONFIG={
  API_URL: "https://script.google.com/macros/s/AKfycbzCNDvRYZMlL6NTuNLIKFkMUO8CQdt9hD6Y5k6Po676_fNDGhovtJbXEgNwl3RP3oNEew/exec",
 GOOGLE_CLIENT_ID: "26936922583-pq3jdko9raodhs4vjk53r0lgm9bh7275.apps.googleusercontent.com",
                 /* optional: Google sign-in client ID. Leave empty to hide the Google button */                          /* paste your Apps Script link that ends in /exec (a /dev link will not work). Empty = demo mode */
 PAY:[                                 /* payment methods shown to donors */
  {en:"Bankak",ar:"بنكك",account:"2654810",holder:"محمد آدم سبيل"},
  {en:"Fawry",ar:"فوري",account:"51558221",holder:"آلاء علي عبود"}
 ],
 EMAIL:"sanad.rmsa.media@gmail.com",
 SOCIAL:{facebook:"",instagram:"https://www.instagram.com/sanad.rmsa",telegram:"",whatsapp:"",x:"https://x.com/sanad_rmsa",youtube:"",tiktok:""}, /* paste each full link (https://...); empty ones are hidden */
 GOFUNDME:"https://www.gofundme.com/f/help-medical-students-in-the-sudan-war-sanad-initiative",
 RECEIPT_CHECK:"block",  /* "block" = reject receipts that do not look like Bankak or Fawry, "warn" = only flag them for you, "off" = no check */
 PHONE:"+249968366586",              /* contact phone and WhatsApp */            /* contact email for donors abroad */
 ONE_TIME:[10000,25000,50000,100000], /* one-time amount buttons in SDG (keep 4) */
 MONTHLY:[5000,10000,25000,50000],    /* monthly plans in SDG (keep 4) */
 YEARLY:[60000,120000,300000,600000]  /* yearly plans in SDG (keep 4) */
};
/* حسابات الدفع مصدرها الوحيد CONFIG.PAY أعلاه؛ إعدادات الأدمن/الشيت لا تستطيع تغييرها أو إظهار حساب قديم */
CONFIG.PAY.forEach(function(p){Object.freeze(p)});Object.freeze(CONFIG.PAY);
if(CONFIG.API_URL)D=[];/* لا بيانات تجريبية في وضع الإنتاج */
/* ============================================================================ */
Object.assign(TX.en,{signin:"Sign in",ad:"Before you donate",tabs:["Sign in","Create account","Guest"],pw:"Password",btnin:"Sign in",btnup:"Create account",btng:"Continue as guest",gn:"No account needed. Keep your donation code so you can track your donation later.",bademail:"The email is written incorrectly, please check it.",nameEmpty:"The name is empty",emailEmpty:"The email is empty",ae0:"Check your email and password.",ae1:"Enter your name and email. The password needs at least 8 characters.",ae2:"This email already has an account. Sign in instead.",net:"Could not complete the request. Please check your code and details, or try again using another browser (such as Chrome or Safari).",so:"Sign out",mh:"My donations",mt:"Hello, {n}. Verified total: {s}. Donations: {c}.",none:"No donations yet.",view:"View impact",close:"Close",
ch:"Impact in numbers",cn:"Tap or hover over a chart to see the figures.",ctabs:["Progress","Over time","By country"],raised2:"Raised",left:"Still needed",total:"Total",tipdef:"Select a part of the chart to see its figure."});
Object.assign(TX.ar,{nameEmpty:"الاسم فارغ",emailEmpty:"البريد الإلكتروني فارغ",signin:"تسجيل الدخول",ad:"قبل أن تتبرع",tabs:["دخول","إنشاء حساب","زائر"],pw:"كلمة المرور",btnin:"تسجيل الدخول",btnup:"إنشاء حساب",btng:"المتابعة كزائر",gn:"لا تحتاج إلى حساب. احتفظ برمز تبرعك لتتابعه لاحقاً.",bademail:"الإيميل مكتوب غلط، راجعو",ae0:"تحقق من البريد الإلكتروني وكلمة المرور.",ae1:"أدخل اسمك وبريدك الإلكتروني. كلمة المرور 8 أحرف على الأقل.",ae2:"هذا البريد لديه حساب بالفعل. سجّل الدخول.",net:"لم تكتمل العملية. تأكد من إدخال الكود والبيانات بشكل صحيح، أو حاول مرة أخرى من متصفح آخر (مثل Chrome أو Safari).",so:"تسجيل الخروج",mh:"تبرعاتي",mt:"مرحباً {n}. المجموع الموثّق: {s}. عدد التبرعات: {c}.",none:"لا توجد تبرعات بعد.",view:"عرض الأثر",close:"إغلاق",
ch:"الأثر بالأرقام",cn:"المس الرسم أو مرّر المؤشر فوقه لترى الأرقام.",ctabs:["التقدم","عبر الزمن","حسب الدولة"],raised2:"تم جمعه",left:"المتبقي",total:"المجموع",tipdef:"اختر جزءاً من الرسم لترى رقمه."});
var STU=0,STU_LEFT=0,user=null,guest=false,pend=null,ctab=0,COL=["#df5e89","#67439f","#f2a1bd","#a98bdc","#8a6bb8"],
M=[0,0,0,0,0,0],
CT=[];
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(x){return null}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(x){}}

/* ===== أرقام الرئيسية: آخر قيمة محفوظة تظهر فوراً، والتحديث في الخلفية بلا قلتش =====
   لقطة واحدة متماسكة (إحصائيات + إعدادات الأدمن) في localStorage؛ لا أرقام تجريبية. */
var HOME_CACHE_KEY="sanad-home-stats-v1",HOME_FROM_CACHE=false,STATS_ARRIVED=false,HOME_R1TOT=null,HOME_CACHED_SET=null,HOME_PUBLISH_TIMER=null;
function homeNum(v){var n=Number(v);return isFinite(n)&&n>=0?n:null}
function saveHomeCache(){
 if(!STATS_READY||!A[0]||!(A[0].goal>0))return;
 var s=(typeof SET!=="undefined"&&SET)||{};
 var snap={v:1,ts:Date.now(),
  areas:A.map(function(x){return{got:Math.max(0,+x.got||0),goal:Math.max(0,+x.goal||0)}}),
  base:BASE_GOT,ext:EXT_GOT,stu:STU,stuLeft:STU_LEFT,
  months:M,countries:CT,
  set:{goal:s.goal,ext:s.ext,paid:s.paid,wait:s.wait,r1tot:(s.r1tot!==undefined&&s.r1tot!=="")?s.r1tot:HOME_R1TOT}};
 lsSet(HOME_CACHE_KEY,snap);
}
function publishHomeTotals(save){
 STATS_READY=true;
 if(HOME_PUBLISH_TIMER){clearTimeout(HOME_PUBLISH_TIMER);HOME_PUBLISH_TIMER=null}
 if(save)saveHomeCache();
 apply();
}
(function restoreHomeCache(){
 var c=lsGet(HOME_CACHE_KEY);
 if(!c||c.v!==1||!Array.isArray(c.areas)||!c.areas.length)return;
 var areas=c.areas.map(function(x){return{got:homeNum(x&&x.got),goal:homeNum(x&&x.goal)}});
 if(areas.some(function(x){return x.got===null||x.goal===null})||!(areas[0].goal>0))return;
 A=areas;BASE_GOT=homeNum(c.base)||0;EXT_GOT=homeNum(c.ext)||0;
 STU=homeNum(c.stu)||0;STU_LEFT=homeNum(c.stuLeft)||0;
 if(Array.isArray(c.months)&&c.months.length)M=c.months;
 if(Array.isArray(c.countries))CT=c.countries;
 HOME_CACHED_SET=(c.set&&typeof c.set==="object")?c.set:null;
 if(HOME_CACHED_SET)HOME_R1TOT=homeNum(HOME_CACHED_SET.r1tot);
 HOME_FROM_CACHE=true;STATS_READY=true; /* عرض فوري بآخر قيمة؛ الخلفية تحدّث لاحقاً */
})();
function hash(s){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")})}
function ensC(r){r.forEach(function(x){C[x.c]=C[x.c]||{en:x.c,ar:x.c}})}
/* demo backend: accounts live in this browser only */
function demo(a,d){var U=lsGet("sanad-users")||{};
 if(a=="register")return hash(d.pw).then(function(h){if(U[d.email])return{ok:false,err:"exists"};U[d.email]={name:d.name,country:d.country,h:h};lsSet("sanad-users",U);return{ok:true,user:{name:d.name,email:d.email,country:d.country,token:"demo"}}});
 if(a=="login")return hash(d.pw).then(function(h){var u=U[d.email];return u&&u.h==h?{ok:true,user:{name:u.name,email:d.email,country:u.country,token:"demo"}}:{ok:false,err:"bad"}});
 if(a=="mine")return Promise.resolve({ok:true,rows:D.filter(function(x){return user&&x.email==user.email})});
 return Promise.resolve({ok:true})}
function api(a,d){if(!CONFIG.API_URL)return demo(a,d||{});if($("hp")&&$("hp").value)return Promise.resolve({ok:true});d=d||{};d.action=a;d.token=user&&user.token;
 var rd={content:1,stats:1,lookup:1,mine:1,profile:1,reportInfo:1}[a],u=CONFIG.API_URL+(CONFIG.API_URL.indexOf("?")>=0?"&":"?")+"_t="+Date.now()+"_"+Math.random().toString(36).slice(2,6);
 function goReq(tr){var ac=typeof AbortController!="undefined"?new AbortController():null,tm=ac?setTimeout(function(){ac.abort()},28000):null;
  return fetch(u,{method:"POST",cache:"no-store",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d),signal:ac?ac.signal:undefined}).then(function(r){if(tm)clearTimeout(tm);return r.json()}).catch(function(e){if(tm)clearTimeout(tm);if(tr>0)return new Promise(function(ok){setTimeout(ok,900)}).then(function(){return goReq(tr-1)});throw e})}
 return goReq(rd?1:0)}
/* charts */
function fmt(n){return n>=1e6?(n/1e6).toFixed(2).replace(/\.?0+$/,"")+"M":n>=1e3?Math.round(n/1e3)+"K":String(n)}
function ml(){var o=[];for(var i=5;i>=0;i--){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);o.push(d.toLocaleDateString(lang=="ar"?"ar":"en",{month:"short"}))}return o}
function cd(){if(ctab==0)return[{n:t("raised2"),v:A[0].got},{n:t("left"),v:Math.max(A[0].goal-A[0].got,0)}];if(ctab==1)return M.map(function(v,i){return{n:ml()[i],v:v}});var src=CT.slice();if(!src.length&&typeof D!=="undefined"){var mm={};D.forEach(function(x){var co=(typeof C!=="undefined"&&C[x.c])||null;if(co&&x.c&&x.c!=="-"){mm[x.c]=mm[x.c]||{n:co,v:0};mm[x.c].v+=+x.amt||0}});src=Object.keys(mm).map(function(k){return mm[k]})}return src.slice(0,6).map(function(c){return{n:c.n[lang]||c.n.en||c.n.ar,v:c.v}})}
function sel(i){var d=cd(),tot=d.reduce(function(a,x){return a+x.v},0)||1,x=d[i],e=$("cbox").querySelectorAll("[data-i]");
 for(var k=0;k<e.length;k++)e[k].classList.toggle("dim",e[k].getAttribute("data-i")!=i);
 $("tip").textContent=x.n+": "+money(x.v)+" ("+Math.round(x.v/tot*100)+"%)";
 if($("ctr")){$("ctr").textContent=fmt(x.v);$("ctr2").textContent=x.n}}
function renderCharts(){
 $("ctabs").innerHTML=t("ctabs").map(function(n,i){return'<button class="chip" type="button" data-t="'+i+'" aria-pressed="'+(i==ctab)+'">'+n+"</button>"}).join("");
 var tb=$("ctabs").querySelectorAll("button"),k;for(k=0;k<tb.length;k++)tb[k].onclick=function(){ctab=+this.getAttribute("data-t");renderCharts()};
 var d=cd(),tot=d.reduce(function(a,x){return a+x.v},0)||1,h="",lg="";
 if(ctab==0){var R=70,L=2*Math.PI*R,off=0;
  h='<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="'+t("ctabs")[0]+'"><g transform="rotate(-90 110 110)">';
  d.forEach(function(x,j){var l=x.v/tot*L;h+='<circle data-i="'+j+'" tabindex="0" cx="110" cy="110" r="'+R+'" fill="none" stroke="'+COL[j]+'" stroke-width="34" stroke-dasharray="'+Math.max(l-2,0)+" "+L+'" stroke-dashoffset="'+(-off)+'"/>';off+=l});
  h+='</g><text id="ctr" x="110" y="108" text-anchor="middle" class="cv"></text><text id="ctr2" x="110" y="128" text-anchor="middle" class="cl"></text></svg>';
  lg='<div class="leg">'+d.map(function(x,j){return'<button type="button" data-i="'+j+'"><i class="sw" style="background:'+COL[j]+'"></i><span>'+x.n+"</span><b>"+Math.round(x.v/tot*100)+"%</b></button>"}).join("")+"</div>"}
 else if(ctab==1){var top=Math.max.apply(null,d.map(function(x){return x.v})),mx=Math.max(300000,Math.ceil(top/300000)*300000),bw=36,g=(360-6*bw)/7;
  h='<svg viewBox="0 0 360 220" class="bars" role="img" aria-label="'+t("ctabs")[1]+'">';
  [0,1,2,3].forEach(function(q){var yy=190-q/3*170;h+='<line x1="0" x2="360" y1="'+yy+'" y2="'+yy+'" stroke="var(--line)"/>'});
  d.forEach(function(x,j){var bh=x.v/mx*170,p=lang=="ar"?5-j:j,xx=g+p*(bw+g);h+='<rect data-i="'+j+'" tabindex="0" x="'+xx+'" y="'+(190-bh)+'" width="'+bw+'" height="'+bh+'" rx="5" fill="'+COL[0]+'"/><text x="'+(xx+bw/2)+'" y="208" text-anchor="middle" class="cl">'+x.n+"</text>"});
  h+="</svg>"}
 else{var mv=Math.max.apply(null,d.map(function(x){return x.v}))||1;
  h='<div class="hbs">'+d.map(function(x,j){return'<button class="hb" type="button" data-i="'+j+'"><span>'+x.n+'</span><span class="tr"><i style="width:'+Math.round(x.v/mv*100)+"%;background:"+COL[j%5]+'"></i></span><b>'+fmt(x.v)+"</b></button>"}).join("")+"</div>"}
 $("cbox").innerHTML='<div class="cwrap">'+h+lg+"</div>";
 var els=$("cbox").querySelectorAll("[data-i]");for(k=0;k<els.length;k++)els[k].onmouseenter=els[k].onfocus=els[k].onclick=function(){sel(+this.getAttribute("data-i"))};
 $("tip").textContent=t("tipdef");if($("ctr")){$("ctr").textContent=fmt(tot);$("ctr2").textContent=t("total")}}
/* accounts */
function setTab(i){["p0","p1","p2","p3","p4","p5"].forEach(function(p,j){$(p).classList.toggle("hide",j!=i)});var b=$("atabs").querySelectorAll("button");for(var k=0;k<b.length;k++)b[k].setAttribute("aria-pressed",k==i)}
function openAuth(cb){pend=cb;$("atabs").innerHTML=t("tabs").map(function(n,i){return'<button class="chip" type="button" data-t="'+i+'" aria-pressed="false">'+n+"</button>"}).join("");
 var b=$("atabs").querySelectorAll("button");for(var k=0;k<b.length;k++)b[k].onclick=function(){setTab(+this.getAttribute("data-t"))};setTab(0);$("auth").showModal()}
function authed(u){user=u;guest=false;lsSet("sanad-user",u);$("auth").close();renderAuth();var f=pend;pend=null;if(f)f()}
/* ===== تنبيه الإيميل الغلط: @ ونقطة قبل com وأخطاء النطاقات الشائعة ===== */
var EMAIL_TYPO_BASE={gmial:"gmail",gamil:"gmail",gmal:"gmail",gmai:"gmail",gmaill:"gmail",gmaik:"gmail",gnail:"gmail",gmeil:"gmail",gmaol:"gmail",googlemial:"googlemail",yaho:"yahoo",yahooo:"yahoo",yahho:"yahoo",yaoo:"yahoo",hotmial:"hotmail",hotmal:"hotmail",hotmaill:"hotmail",hotmai:"hotmail",hotnail:"hotmail",outlok:"outlook",outloook:"outlook",oulook:"outlook",icoud:"icloud",icluod:"icloud",protonmial:"protonmail"};
var EMAIL_PROVIDER={gmail:"gmail.com",googlemail:"googlemail.com",icloud:"icloud.com",protonmail:"protonmail.com",yahoo:"yahoo.com",hotmail:"hotmail.com",outlook:"outlook.com",live:"live.com",msn:"msn.com",aol:"aol.com"};
var EMAIL_TYPO_TLD={con:"com",cmo:"com",ocm:"com",comm:"com",coom:"com",comn:"com",vom:"com",xom:"com",cim:"com",clm:"com",ogr:"org",orgg:"org",nett:"net",eddu:"edu",infoo:"info"};
function emailSuggestion(e){
 e=(e||"").trim().toLowerCase();
 if(!e)return "";
 var at=e.lastIndexOf("@");
 if(at<0){ /* من غير @: rafaagmail.com أو rafaagmailcom */
  var m=e.match(/^(.+?)(gmail|googlemail|yahoo|hotmail|outlook|icloud|live|msn|aol|protonmail|gmial|gamil|hotmial|outlok)[.,]?(com|con|cmo|ocm|comm)$/);
  if(m)return m[1]+"@"+(EMAIL_PROVIDER[EMAIL_TYPO_BASE[m[2]]||m[2]]||"gmail.com");
  return "";
 }
 var local=e.slice(0,at),rawDomain=e.slice(at+1),domain=rawDomain.replace(/,/g,".");
 if(rawDomain.indexOf(",")>=0&&domain.indexOf(".")>0)return local+"@"+domain; /* gmail,com */
 if(!local||!domain)return "";
 if(domain.indexOf(".")<0){ /* من غير نقطة: gmailcom */
  if(EMAIL_PROVIDER[domain]||EMAIL_PROVIDER[EMAIL_TYPO_BASE[domain]])return local+"@"+EMAIL_PROVIDER[EMAIL_TYPO_BASE[domain]||domain];
  var m2=domain.match(/^(.+?)(com|con|cmo|ocm|comm|org|net)$/);
  if(m2&&(EMAIL_PROVIDER[m2[1]]||EMAIL_PROVIDER[EMAIL_TYPO_BASE[m2[1]]]))return local+"@"+EMAIL_PROVIDER[EMAIL_TYPO_BASE[m2[1]]||m2[1]];
  if(m2&&EMAIL_TYPO_TLD[m2[2]])return local+"@"+m2[1]+"."+EMAIL_TYPO_TLD[m2[2]];
  return "";
 }
 var parts=domain.split("."),tld=parts[parts.length-1],base=parts.slice(0,-1).join(".");
 var fixedBase=EMAIL_TYPO_BASE[base]||base;
 /* gmail.com.con ونحوها */
 if(EMAIL_PROVIDER[base]&&domain!==EMAIL_PROVIDER[base])return local+"@"+EMAIL_PROVIDER[base];
 /* مزوّد معروف بنهاية غلط: gmail.con / gmail.co / yahoo.cmo */
 if(EMAIL_PROVIDER[fixedBase]){
  var okDomain=(domain===EMAIL_PROVIDER[fixedBase])||/^(yahoo|hotmail|outlook|live)\.co\.(uk|jp|in|nz|za)$/.test(domain)||/^(yahoo|hotmail|outlook)\.com\.(au|br|mx|ar|eg|sa|kw|qa|ae)$/.test(domain);
  if(!okDomain)return local+"@"+EMAIL_PROVIDER[fixedBase];
  return "";
 }
 if(fixedBase!==base)return local+"@"+fixedBase+"."+(EMAIL_TYPO_TLD[tld]||tld);
 /* أي نطاق بنهاية غلط: company.con / company.cmo */
 if(EMAIL_TYPO_TLD[tld])return local+"@"+base+"."+EMAIL_TYPO_TLD[tld];
 return "";
}
function validEmail(e){
 e=(e||"").trim();
 if(e.indexOf("@")<1||e.indexOf("@")!==e.lastIndexOf("@"))return false; /* @ مطلوبة مرة واحدة */
 var local=e.slice(0,e.indexOf("@")),domain=e.slice(e.indexOf("@")+1);
 if(domain.indexOf(".")<1)return false; /* نقطة قبل com مطلوبة: gmail.com لا gmailcom */
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return false;
 if(e.indexOf("..")>=0||local.charAt(0)==="."||local.slice(-1)==="."||domain.charAt(0)==="."||domain.slice(-1)==="."||domain.indexOf("_")>=0)return false;
 if(emailSuggestion(e))return false; /* gmail.con / gmial.com إلخ */
 return true;
}
function fieldMsg(id,key){var inp=$(id);if(!inp)return;var m=$(id+"_msg");if(!m){m=document.createElement("div");m.id=id+"_msg";m.className="err";m.setAttribute("role","alert");inp.parentNode.insertBefore(m,inp.nextSibling)}if(key){m.textContent=t(key);m.classList.remove("hide");inp.setAttribute("aria-invalid","true")}else{m.textContent="";m.classList.add("hide");inp.removeAttribute("aria-invalid")}if(!inp.dataset.msgBound){inp.dataset.msgBound="1";inp.addEventListener("input",function(){fieldMsg(id,null)})}} function emailWarnText(e){
 e=(e||"").trim();
 var msg=t("bademail"),sug=emailSuggestion(e);
 if(e&&e.indexOf("@")<0)msg+=(lang==="ar"?" — لازم يكون فيه @":" — it must contain @");
 else if(e&&e.slice(e.indexOf("@")+1).indexOf(".")<0)msg+=(lang==="ar"?" — لازم نقطة قبل com":" — it needs a dot before com");
 if(sug&&sug!==e.toLowerCase())msg+=(lang==="ar"?"، قصدك ":" Did you mean ")+sug+(lang==="ar"?"؟":"?");
 return msg;
}
function bindEmailWarn(inp){
 if(!inp||inp.dataset.emailWarnBound)return;
 inp.dataset.emailWarnBound="1";
 var warn=document.createElement("div");
 warn.className="err hide email-warn";warn.setAttribute("role","alert");warn.setAttribute("aria-live","polite");
 inp.insertAdjacentElement("afterend",warn);
 function check(live){
  var v=inp.value.trim();
  if(!v){warn.classList.add("hide");inp.removeAttribute("aria-invalid");inp.style.borderColor="";return}
  var afterAt=v.indexOf("@")>=0?v.slice(v.indexOf("@")+1):"";
  var complete=!!emailSuggestion(v)||(v.indexOf("@")>0&&/\.[^\s@]{2,}$/.test(afterAt));
  if(!validEmail(v)&&(!live||complete||!warn.classList.contains("hide"))){
   warn.textContent=emailWarnText(v);warn.classList.remove("hide");
   inp.setAttribute("aria-invalid","true");inp.style.borderColor="#c0392b";
  }else if(validEmail(v)){
   warn.classList.add("hide");inp.removeAttribute("aria-invalid");inp.style.borderColor="";
  }
 }
 inp._emailRecheck=function(){if(!warn.classList.contains("hide"))check(false)};
 inp.addEventListener("blur",function(){check(false)});
 inp.addEventListener("change",function(){check(false)});
 inp.addEventListener("input",function(){check(true)});
}
function bindAllEmailWarn(){
 var list=document.querySelectorAll('input[type="email"]');
 for(var i=0;i<list.length;i++)bindEmailWarn(list[i]);
}
bindAllEmailWarn();
if(window.MutationObserver&&document.body)new MutationObserver(function(){bindAllEmailWarn()}).observe(document.body,{childList:true,subtree:true});
if($("lang"))$("lang").addEventListener("click",function(){setTimeout(function(){var list=document.querySelectorAll('input[type="email"]');for(var i=0;i<list.length;i++)if(list[i]._emailRecheck)list[i]._emailRecheck()},0)});
function aerr(id,k){$(id).textContent=t(k);$(id).classList.remove("hide")}
function renderAuth(){$("acct").textContent=user?user.name.split(" ")[0]:t("signin");$("mine").classList.toggle("hide",!user);if(!user&&tabNow=="mine")goTab("home");renderNav();
 if(!user)return;
 if(!$("nm").value)$("nm").value=user.name;if(!$("em").value)$("em").value=user.email;if(!$("co").value)$("co").value=user.country||"";
 api("mine").then(function(r){var rows=r.rows||[],s=0;rows.forEach(function(x){if(x.st=="ver")s+=x.amt});
  $("mh").textContent=t("mh");$("mt").textContent=fill(t("mt"),{n:user.name.split(" ")[0],s:money(s),c:rows.length});
  $("mlist").innerHTML=rows.length?rows.map(function(x){return'<div class="tier"><b style="direction:ltr;min-width:7em">'+esc(x.code)+"</b><span>"+money(x.amt)+" "+badge(x.st)+'</span><button class="btn alt sm" data-c="'+esc(x.code)+'" type="button">'+t("view")+"</button></div>"}).join(""):'<p class="note">'+t("none")+"</p>";
  var b=$("mlist").querySelectorAll("button");for(var k=0;k<b.length;k++)b[k].onclick=function(){var c=this.getAttribute("data-c");$("q").value=c;show(c);goTab("track")}})}
$("bin").onclick=function(){if(!validEmail($("li_e").value.trim())){aerr("ae0x","bademail");return}api("login",{email:$("li_e").value.trim().toLowerCase(),pw:$("li_p").value}).then(function(r){r.ok?authed(r.user):aerr("ae0x","ae0")},function(){aerr("ae0x","net")})};
$("bup").onclick=function(){var n=$("su_n").value.trim(),e=$("su_e").value.trim().toLowerCase(),p=$("su_p").value;if(!validEmail(e)){aerr("ae1x","bademail");return}if(!n||p.length<8){aerr("ae1x","ae1");return}
 api("register",{name:n,email:e,country:$("su_c").value.trim(),pw:p}).then(function(r){r.ok?authed(r.user):aerr("ae1x",r.err=="exists"?"ae2":"ae1")},function(){aerr("ae1x","net")})};
$("bg").onclick=function(){guest=true;$("auth").close();var f=pend;pend=null;if(f)f()};
$("ax").onclick=function(){pend=null;$("auth").close()};
$("acct").onclick=function(){user?goTab("mine"):openAuth(null)};
$("so").onclick=function(){user=null;guest=false;lsSet("sanad-user",null);renderAuth()};
/* donate gate, receipt sync, lookup */
var n1o=$("n1").onclick;
function nextStep(){n1o();if(step==2){code="SND-"+(Math.random().toString(36)+"000000").slice(2,8).toUpperCase();$("code").textContent=code;$("rform").classList.remove("hide");$("rdone").classList.add("hide");$("tx").value="";$("fl").value=""}}
$("n1").onclick=function(){if(!user&&!guest){openAuth(nextStep);return}nextStep()};
Object.assign(TX.ar,{badcode:"يوجد خطأ في إدخال رمز التبرع أو البيانات. تأكد أن الرمز يبدأ بـ SND- أو PLG- (مثل SND-4K8P2M) وحاول مرة أخرى.",dupcode:"رمز التبرع هذا تم إرساله من قبل. تأكد من الرمز أو احصل على رمز جديد من تبويب «تبرع».",waiterr:"محاولات كثيرة متتالية. انتظر قليلاً ثم حاول مرة أخرى."});
Object.assign(TX.en,{badcode:"There is an issue with the donation code or details entered. Make sure the code starts with SND- or PLG- (e.g. SND-4K8P2M) and try again.",dupcode:"This donation code was already submitted. Check your code or get a new one in the Donate tab.",waiterr:"Too many attempts. Please wait a moment and try again."});
$("n3").onclick=function(){
 var btn=this;if(btn.disabled)return;
 var rc=$("rcode").value.trim().toUpperCase(),a=+$("ra").value,n=$("nm").value.trim(),e=$("em").value.trim(),x=$("tx").value.trim();
 fieldMsg("nm",n?null:"nameEmpty");fieldMsg("em",!e?"emailEmpty":(!validEmail(e)?"bademail":null));fieldMsg("gift_em",($("gift_em").value.trim()&&!validEmail($("gift_em").value.trim()))?"bademail":null);if(!validEmail(e)||($("gift_em").value.trim()&&!validEmail($("gift_em").value.trim()))){$("e3").classList.add("hide");$(!validEmail(e)?"em":"gift_em").focus();return}
  if(!n){$("e3").classList.add("hide");$("nm").focus();return}if(!rc||!(a>=1)){$("e3").textContent=t("e3");$("e3").classList.remove("hide");return}
 $("e3").classList.add("hide");
 var ini=n.split(/\s+/).map(function(w){return w.charAt(0).toUpperCase()+"."}).join("").slice(0,6);
 var cv=$("co").value.trim()||"-";C[cv]=C[cv]||{en:cv,ar:cv};
 var l={code:rc,ini:ini,c:cv,amt:a,st:"pen",area:rc==code?+cur.area:-1};
 if(user)l.email=user.email;l.need=cur.need||"";
 var gw=giftNow(l);
 function finishOk(){
  D.push(l);renderLedger();lsSet("sanad-active-code",null);
  $("thanks").textContent=fill(t("thanks"),{n:n.split(/\s+/)[0],c:rc});
  $("see").setAttribute("data-c",rc);
  $("rform").classList.add("hide");$("rdone").classList.remove("hide");
  if(typeof window._onReceiptSuccess==="function")window._onReceiptSuccess(rc);
 }
 if(!CONFIG.API_URL){var m=lsGet("sanad-don")||[];m.push(l);lsSet("sanad-don",m);finishOk();if(user)renderAuth();return}
 var f=$("fl").files[0];
 btn.disabled=true;btn.textContent=t("sending")||"...";
 api("donate",{code:l.code,name:n,email:e,country:$("co").value.trim(),amount:l.amt,area:l.area,txn:x,giftTo:gw.to,giftMsg:gw.msg,giftPhone:gw.ph,giftEmail:gw.em,need:l.need,rcheck:RC.kind,file:f&&RC.file?RC.file:null}).then(function(r){
  btn.disabled=false;btn.textContent=t("send");
  if(!r||!r.ok){var mk=r&&r.err=="dup_txn"?"duptxn":r&&r.err=="dup"?"dupcode":r&&r.err=="bad"?"badcode":r&&r.err=="wait"?"waiterr":"net";$("e3").textContent=t(mk);$("e3").classList.remove("hide");return}
  finishOk();if(user)renderAuth();
 },function(){
  btn.disabled=false;btn.textContent=t("send");
  $("e3").textContent=t("net");$("e3").classList.remove("hide");
 });
};
var showO=show;
show=function(c){if(!CONFIG.API_URL)return showO(c);c=c.trim().toUpperCase();
 api("lookup",{code:c}).then(function(r){D=D.filter(function(x){return x.code!=c});if(r.ok){ensC([r.row]);D.push(r.row)}showO(c)},function(){$("res").innerHTML='<div class="err">'+t("net")+"</div>"})};
var apO=apply;apply=function(){apO();renderCharts();renderAuth()};
user=lsGet("sanad-user");
if(!CONFIG.API_URL)(lsGet("sanad-don")||[]).forEach(function(x){ensC([x]);D.push(x)});
else api("stats").then(function(r){if(!r||!r.ok||!Array.isArray(r.areas)||!r.areas.length)return;
 var keepGoal=A[0]?A[0].goal:0,keepStu=STU,keepStuLeft=STU_LEFT;
 var sx=Number(r.external||0);if(SET.ext===undefined&&r.external!==undefined)EXT_GOT=sx;
 r.areas.forEach(function(a,i){if(!A[i])A[i]={got:0,goal:0};if(i===0){BASE_GOT=Math.max(0,(+a.got||0)-sx);A[0].got=BASE_GOT+EXT_GOT}else A[i].got=+a.got||0;A[i].goal=+a.goal||0});
 M=r.months||M;CT=r.countries||[];D=r.ledger||[];ensC(D);STU=+r.students||0;STU_LEFT=+r.studentsLeft||0;
 /* إعدادات الأدمن هي المرجع للهدف/الطلاب: لا تُستبدل بقيم الإحصائيات أياً كان ترتيب الوصول */
 if(SETTINGS_READY){if(+SET.goal>0)A[0].goal=+SET.goal;if(SET.paid!==undefined&&SET.paid!=="")STU=+SET.paid;if(SET.wait!==undefined&&SET.wait!=="")STU_LEFT=+SET.wait}
 else if(HOME_FROM_CACHE){if(keepGoal>0)A[0].goal=keepGoal;STU=keepStu;STU_LEFT=keepStuLeft}
 STATS_ARRIVED=true;
 if(SETTINGS_READY)publishHomeTotals(true);
 else if(HOME_FROM_CACHE)publishHomeTotals(false); /* لا نحفظ لقطة ناقصة فوق لقطة الأدمن */
 else{apply(); /* تبقى «…» حتى تصل الإعدادات، فلا تظهر مجموعة ثم تتبدل */
  HOME_PUBLISH_TIMER=setTimeout(function(){if(!STATS_READY)publishHomeTotals(false)},3500)}
});
/* regular giving */
Object.assign(TX.en,{gh:"Give regularly",gnn:"Pledge a monthly or yearly gift. Bank apps can’t charge you automatically, so we email a reminder with your code and the transfer details each time. You transfer, then upload the receipt.",gfreq:["Monthly","Yearly"],gper:["per month","per year"],
gperk:["Monthly impact update by email","Monthly update and a quarterly spending report","Everything above, plus your name on the supporters list if you agree","Everything above, plus an invitation to our yearly announcement of results"],
gchoose:"Choose",gsum:"Your pledge: {a} {p}",gann:"Send me announcements and impact updates by email.",ggo:"Start my pledge",gerr:"Add your name and a valid email.",gthx:"Thank you, {n}. Your pledge code is {c}.",gaft:"We will email you a reminder {w} with the transfer details. After each transfer, upload the receipt with this code.",gw:["every month","every year"],gup:"Upload a receipt now"});
Object.assign(TX.ar,{gh:"تبرع بانتظام",gnn:"التزم بتبرع شهري أو سنوي. لا يمكن لبنكك أو فوري السحب تلقائياً، لذلك نرسل لك تذكيراً برمزك وبيانات التحويل في كل مرة. تحوّل ثم ترفع الإيصال.",gfreq:["شهري","سنوي"],gper:["شهرياً","سنوياً"],
gperk:["تحديث شهري عن الأثر بالبريد الإلكتروني","تحديث شهري وتقرير ربع سنوي عن أوجه الصرف","كل ما سبق مع إدراج اسمك في قائمة الداعمين إذا وافقت","كل ما سبق مع دعوة لإعلان النتائج السنوي"],
gchoose:"اختر",gsum:"التزامك: {a} {p}",gann:"أرسلوا لي الإعلانات وتحديثات الأثر بالبريد الإلكتروني.",ggo:"ابدأ التزامي",gerr:"أضف اسمك وبريداً إلكترونياً صحيحاً.",gthx:"شكراً {n}. رمز التزامك {c}.",gaft:"سنرسل لك تذكيراً {w} مع بيانات التحويل. بعد كل تحويل ارفع الإيصال بهذا الرمز.",gw:["كل شهر","كل سنة"],gup:"ارفع إيصالاً الآن"});
var GP=[[5000,10000,25000,50000],[60000,120000,300000,600000]],gf=0,gsel=-1,gc=0;
function gamt(){return gsel==99?gc:GP[gf][gsel]}
function renderReg(){
 $("gfreq").innerHTML=t("gfreq").map(function(n,i){return'<button class="chip" type="button" data-f="'+i+'" aria-pressed="'+(i==gf)+'">'+n+"</button>"}).join("");
 var fb=$("gfreq").querySelectorAll("button"),k;for(k=0;k<fb.length;k++)fb[k].onclick=function(){gf=+this.getAttribute("data-f");gsel=-1;$("gform").classList.add("hide");$("gdone").classList.add("hide");renderReg()};
 $("gplans").innerHTML=GP[gf].map(function(a,i){return'<div class="tier pl"><b>'+money(a)+" "+t("gper")[gf]+"</b><span>"+t("gperk")[i]+'</span><button class="btn'+(i==gsel?"":" alt")+' sm" data-p="'+i+'" type="button">'+t("gchoose")+"</button></div>"}).join("");
 var pb=$("gplans").querySelectorAll("button");for(k=0;k<pb.length;k++)pb[k].onclick=function(){gsel=+this.getAttribute("data-p");renderReg();pick()};
 if(gsel>=0)$("gsum").textContent=fill(t("gsum"),{a:money(gamt()),p:t("gper")[gf]})}
function pick(){$("gform").classList.remove("hide");$("gdone").classList.add("hide");
 if(user){if(!$("gn_n").value)$("gn_n").value=user.name;if(!$("gn_e").value)$("gn_e").value=user.email;if(!$("gn_c").value)$("gn_c").value=user.country||""}
 $("gform").scrollIntoView({block:"nearest"})}
function startPledge(){var n=$("gn_n").value.trim(),e=$("gn_e").value.trim().toLowerCase();
 fieldMsg("gn_n",n?null:"nameEmpty");fieldMsg("gn_e",!e?"emailEmpty":(!validEmail(e)?"bademail":null));if(!validEmail(e)){$("gerr").classList.add("hide");$("gn_e").focus();return}
  if(!n){$("gerr").classList.add("hide");$("gn_n").focus();return}
 $("gerr").classList.add("hide");
 var p={code:"PLG-"+(Math.random().toString(36)+"000000").slice(2,8).toUpperCase(),name:n,email:e,country:$("gn_c").value.trim(),plan:gf==0?"Monthly":"Yearly",amount:gamt(),ann:$("gn_a").checked};
 var fin=function(){$("gform").classList.add("hide");$("gdone").classList.remove("hide");$("gthx").textContent=fill(t("gthx"),{n:n.split(/\s+/)[0],c:p.code});$("gaft").textContent=fill(t("gaft"),{w:t("gw")[gf]});$("gup").setAttribute("data-c",p.code);$("gup").setAttribute("data-a",p.amount)};
 if(!CONFIG.API_URL){var m=lsGet("sanad-pledges")||[];m.push(p);lsSet("sanad-pledges",m);fin()}
 else api("pledge",p).then(function(r){if(r.ok)fin();else{$("gerr").textContent=t(r.err=="bad"?"gerr":"net");$("gerr").classList.remove("hide")}},function(){$("gerr").textContent=t("net");$("gerr").classList.remove("hide")})}
$("ggo").onclick=function(){if(gsel<0)return;if(!user&&!guest){openAuth(startPledge);return}startPledge()};
$("gup").onclick=function(){$("rcode").value=this.getAttribute("data-c");$("ra").value=this.getAttribute("data-a");$("rform").classList.remove("hide");$("rdone").classList.add("hide");goTab("receipt")};
Object.assign(TX.en,{gown:"Or choose your own amount (SDG)",guse:"Use this amount"});Object.assign(TX.ar,{gown:"أو اختر مبلغاً آخر (جنيه سوداني)",guse:"استخدم هذا المبلغ"});
$("gcb").onclick=function(){var v=+$("gcust").value;if(!(v>=1000)){$("gcerr").textContent=t("e1");$("gcerr").classList.remove("hide");return}$("gcerr").classList.add("hide");gc=v;gsel=99;renderReg();pick()};
var ap2=apply;apply=function(){ap2();renderReg()};
TIERS=CONFIG.ONE_TIME;cur.amt=TIERS[1]||TIERS[0];GP=[CONFIG.MONTHLY,CONFIG.YEARLY];
["en","ar"].forEach(function(l){TX[l].abroad=TX[l].abroad.replace("sanad.rmsa.media@gmail.com",CONFIG.EMAIL)});
 Object.assign(TX.en,{gfmh:"Donating from outside Sudan?",gfmt:"Give securely by card on our GoFundMe page. No transfer or receipt needed.",gfmb:"Donate on GoFundMe"});
Object.assign(TX.ar,{gfmh:"تتبرع من خارج السودان؟",gfmt:"تبرّع بأمان عبر البطاقة من صفحتنا على GoFundMe. لا حاجة لتحويل أو إيصال.",gfmb:"تبرّع عبر GoFundMe"});
if(CONFIG.GOFUNDME){$("gfmb").href=CONFIG.GOFUNDME}else{$("gfm").classList.add("hide")}
/* ---- profile, points, sharing ---- */
var PTS=10,LV=[[0,"Supporter","داعم"],[30,"Companion","رفيق سند"],[100,"Pillar","ركن سند"],[300,"Champion","قائد الخير"]],PROF={photo:"",last:null};
Object.assign(TX.en,{pnl:"Your name",pph:"Change photo",psv:"Save",ptot:"Total donated",pcnt:"Donations",ppts:"Points",pnext:"{p} more points to reach {l}",ptop:"Top level reached",psaved:"Saved",pbad:"Could not save. Try a smaller photo.",shn:"Share",shneed:"Help cover this urgent need at Sanad: {n}",shtot:"Together we raised {a} of {b} to keep Sudan’s medical students in college. Join us:"});
Object.assign(TX.ar,{pnl:"اسمك",pph:"تغيير الصورة",psv:"حفظ",ptot:"إجمالي ما تبرعت به",pcnt:"عدد التبرعات",ppts:"النقاط",pnext:"باقي {p} نقطة للوصول إلى {l}",ptop:"وصلت لأعلى مستوى",psaved:"تم الحفظ",pbad:"تعذّر الحفظ. جرّب صورة أصغر.",shn:"مشاركة",shneed:"ساهم معنا في تغطية هذه الحاجة العاجلة في سند: {n}",shtot:"معاً جمعنا {a} من {b} لنبقي طلاب الطب في السودان على مقاعد الدراسة. شاركنا:"});
function paintAv(){$("pav").innerHTML=PROF.photo?'<img alt="" src="'+PROF.photo+'">':esc((user&&user.name||"?").trim().charAt(0).toUpperCase())}
function renderProf(r){PROF.last=r;PROF.photo=r.photo||"";$("pname").value=user.name;paintAv();var p=r.points||0,i=0,L=lang=="ar"?2:1;LV.forEach(function(l,k){if(p>=l[0])i=k});var nx=LV[i+1];
 $("p_tot").textContent=money(r.total||0);$("p_cnt").textContent=r.count||0;$("p_pts").textContent=p;$("p_lvl").textContent=LV[i][L];
 $("p_next").textContent=nx?fill(t("pnext"),{p:nx[0]-p,l:nx[L]}):t("ptop");$("p_bar").style.width=(nx?Math.round((p-LV[i][0])/(nx[0]-LV[i][0])*100):100)+"%"}
function loadProf(){if(user)api("profile").then(function(r){if(r&&r.ok)renderProf(r)},function(){})}
var ra0=renderAuth;renderAuth=function(){ra0();loadProf()};
var gt0=goTab;goTab=function(){gt0.apply(null,arguments);if(arguments[0]=="mine")loadProf()};
var apProf=apply;apply=function(){apProf();if(user&&PROF.last)renderProf(PROF.last)};
$("pphoto").onclick=function(){$("pfile").click()};
$("pfile").onchange=function(){var f=this.files[0];if(!f)return;$("pmsg").textContent="";var im=new Image(),u=URL.createObjectURL(f);im.onerror=function(){URL.revokeObjectURL(u);$("pmsg").textContent=t("pimg")};
 im.onload=function(){var m=Math.min(im.width,im.height),z=256,q=.85,d="";URL.revokeObjectURL(u);
  for(var k=0;k<8;k++){var c=document.createElement("canvas");c.width=c.height=z;c.getContext("2d").drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);d=c.toDataURL("image/jpeg",q);if(d.length<38000)break;q-=.1;if(q<.45){q=.7;z=Math.round(z*.8)}}
  PROF.photo=d;paintAv()};im.src=u};
$("psave").onclick=function(){var n=$("pname").value.trim();if(!n)return;api("saveProfile",{name:n,photo:PROF.photo}).then(function(r){$("pmsg").textContent=t(r&&r.ok?"psaved":(r&&r.err=="photo"?"pbad":"pfail"));if(r&&r.ok){user.name=n;lsSet("sanad-user",user);renderAuth()}},function(){$("pmsg").textContent=t("net")})};
var dm0=demo;demo=function(a,d){if(a=="profile"||a=="saveProfile"){var P=lsGet("sanad-prof")||{},e=user&&user.email;if(!e)return Promise.resolve({ok:false});
 if(a=="saveProfile"){P[e]={photo:d.photo||""};lsSet("sanad-prof",P);var U=lsGet("sanad-users")||{};if(U[e]){U[e].name=d.name;lsSet("sanad-users",U)}return Promise.resolve({ok:true})}
 var rw=D.filter(function(x){return x.email==e&&x.st=="ver"}),tt=0;rw.forEach(function(x){tt+=x.amt});return Promise.resolve({ok:true,photo:(P[e]||{}).photo||"",total:tt,count:rw.length,points:rw.length*PTS})}return dm0(a,d)};
var BASE=location.origin+location.pathname,DL=new URLSearchParams(location.search).get("need");
function doShare(x,u){if(navigator.share){navigator.share({title:"Sanad",text:x,url:u}).catch(function(){})}else window.open("https://wa.me/?text="+encodeURIComponent(x+" "+u),"_blank")}
$("shr").onclick=function(){doShare(fill(t("shtot"),{a:money(A[0].got),b:money(A[0].goal)}),BASE)};
var rn0=renderNeeds;renderNeeds=function(){rn0();var bs=$("needslist").querySelectorAll("button[data-need]");for(var i=0;i<bs.length;i++)(function(b){var h=document.createElement("button");h.type="button";h.className="btn alt shbtn";h.textContent=t("shn");h.onclick=function(){doShare(fill(t("shneed"),{n:b.getAttribute("data-nt")}),BASE+"?need="+encodeURIComponent(b.getAttribute("data-need")))};b.after(h)})(bs[i]);
 if(DL){var n=(CNT.needs||[]).filter(function(x){return String(x.id)==DL&&!x.done})[0];if(n){DL=null;cur.need=String(n.id);cur.needT=n.title;renderNeedBanner();goTab("donate")}}};

/* ---- receipt check: Bankak = green, or white with red header; Fawry = purple ---- */
Object.assign(TX.en,{pimg:"Could not read this image. Try a JPG or PNG photo.",pfail:"Could not save. Please try again or try another browser.",rcbad:"This doesn’t look like a Bankak or Fawry receipt. Please upload the original screenshot from the app.",rcreq:"Please upload your Bankak or Fawry receipt.",rcwait:"One moment, checking your receipt…",rcbig:"This PDF is too large (max 4 MB). Upload a screenshot instead.",duptxn:"This transaction number was already used."});
Object.assign(TX.ar,{pimg:"تعذّر قراءة هذه الصورة. جرّب صورة JPG أو PNG.",pfail:"تعذّر الحفظ. حاول مرة أخرى أو جرّب متصفحاً آخر.",rcbad:"هذا لا يشبه إيصال بنكك أو فوري. ارفع لقطة الشاشة الأصلية من التطبيق.",rcreq:"ارفع إيصال بنكك أو فوري.",rcwait:"لحظة، نتحقق من الإيصال…",rcbig:"ملف PDF كبير (الحد 4 ميغابايت). ارفع لقطة شاشة بدلاً منه.",duptxn:"رقم العملية هذا مستخدم من قبل."});
var RC={kind:"",file:null,busy:false};
function rcMsg(k){var e=$("e3");e.textContent=t(k);e.classList.remove("hide")}
function rcHue(r,g,b,mx,c){var h;if(mx==r)h=((g-b)/c)%6;else if(mx==g)h=(b-r)/c+2;else h=(r-g)/c+4;h*=60;return h<0?h+360:h}
function rcKind(d,w,h){var n=w*h,N=0,G=0,P=0,R=0,topR=0,tn=0,tl=w*Math.floor(h*.28),i,r,g,b,mx,c,hh,k;
 for(i=0;i<n;i++){r=d[i*4];g=d[i*4+1];b=d[i*4+2];mx=Math.max(r,g,b);c=mx-Math.min(r,g,b);k=0;
  if(c<26)k=1;else{hh=rcHue(r,g,b,mx,c);if(c>=32&&hh>=52&&hh<=172)k=2;else if(c>=25&&((hh>=235&&hh<=342)||(mx==b&&r>g+12)))k=3;else if((hh<=22||hh>=338)&&c>=70&&mx>130)k=4}
  if(k==1)N++;else if(k==2)G++;else if(k==3)P++;else if(k==4)R++;
  if(i<tl){tn++;if(k==4)topR++}}
 N/=n;G/=n;P/=n;R/=n;topR=tn?topR/tn:0;
 if(G>=.22&&G+N>=.72&&G>P*2&&G>R*2)return"bankak";
 if(P>=.22&&P+N+G>=.72&&P>G*1.5)return"fawry";
 if(N>=.55&&N+R+G>=.80&&topR>=.14)return"bankak";
 return"other"}
$("fl").onchange=function(){RC={kind:"",file:null,busy:false};$("e3").classList.add("hide");var f=this.files[0];if(!f)return;
 if(f.type=="application/pdf"||/\.pdf$/i.test(f.name)){if(f.size>4e6){RC.kind="big";rcMsg("rcbig");return}RC.busy=true;var fr=new FileReader();fr.onload=function(){RC.file={name:f.name,type:"application/pdf",data:String(fr.result).split(",")[1]};RC.kind="pdf";RC.busy=false};fr.readAsDataURL(f);return}
 if(f.type&&!/^image\//.test(f.type)){RC.kind="other";rcMsg("rcbad");return}
 RC.busy=true;
 function processImg(im,u){var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,1200/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  var k=document.createElement("canvas"),kx;k.width=96;k.height=Math.max(1,Math.round(96*c.height/c.width));kx=k.getContext("2d");kx.drawImage(c,0,0,k.width,k.height);
  RC.kind=rcKind(kx.getImageData(0,0,k.width,k.height).data,k.width,k.height);RC.file={name:"receipt.jpg",type:"image/jpeg",data:c.toDataURL("image/jpeg",.78).split(",")[1]};RC.busy=false;if(u)URL.revokeObjectURL(u);
  if(RC.kind=="other"&&CONFIG.RECEIPT_CHECK!="off")rcMsg("rcbad")}
 var u=URL.createObjectURL(f),im=new Image();
 im.onload=function(){processImg(im,u)};
 im.onerror=function(){URL.revokeObjectURL(u);var r=new FileReader();r.onload=function(){var im2=new Image();im2.onload=function(){processImg(im2,null)};im2.onerror=function(){RC.busy=false;RC.kind="other";rcMsg("rcbad")};im2.src=r.result};r.onerror=function(){RC.busy=false;RC.kind="other";rcMsg("rcbad")};r.readAsDataURL(f)};
 im.src=u};
$("rform").addEventListener("click",function(e){if(!e.target.closest("#n3"))return;var f=$("fl").files[0];if(!f)RC={kind:"",file:null,busy:false};var m=CONFIG.RECEIPT_CHECK||"block",bad=null;
 if(f&&RC.busy)bad="rcwait";else if(RC.kind=="big")bad="rcbig";else if(m=="block"){if(!f)bad="rcreq";else if(RC.kind=="other")bad="rcbad"}
 if(bad){e.stopPropagation();e.preventDefault();fieldMsg("nm",$("nm").value.trim()?null:"nameEmpty");fieldMsg("em",!($("em").value.trim())?"emailEmpty":(!validEmail($("em").value.trim())?"bademail":null));rcMsg(bad)}},true);

/* ---- Friday giving: banner shows on Fridays (Sudan time) ---- */
Object.assign(TX.en,{frg:"Blessed Friday",frq:"The Messenger of Allah (peace be upon him) said:",frh:"\u201cCharity never decreases wealth.\u201d",frs:"Narrated by Muslim",frb:"Give this Friday\u2019s sadaqah",frsh:"Share",frshare:"The Messenger of Allah (peace be upon him) said: \u201cCharity never decreases wealth.\u201d Join us this Friday in supporting Sudan\u2019s medical students:",pfri:"Friday gifts: {n}"});
Object.assign(TX.ar,{frg:"جمعة مباركة",frq:"قال رسول الله صلى الله عليه وسلم:",frh:"«ما نقصت صدقةٌ من مالٍ»",frs:"رواه مسلم",frb:"تبرّع بصدقة الجمعة",frsh:"مشاركة",frshare:"قال رسول الله صلى الله عليه وسلم: «ما نقصت صدقةٌ من مالٍ». شاركنا صدقة الجمعة لدعم طلاب الطب في السودان:",pfri:"تبرعات الجمعة: {n}"});
function isFri(d){if(/[?&]friday=1/.test(location.search))return true;try{return new Intl.DateTimeFormat("en-US",{timeZone:"Africa/Khartoum",weekday:"short"}).format(d||new Date())=="Fri"}catch(e){return(d||new Date()).getDay()==5}}
function frUpdate(){$("fri").classList.toggle("hide",!isFri())}
$("frgo").onclick=function(){goTab("donate")};
$("frsh").onclick=function(){doShare(t("frshare"),BASE)};
var rp0=renderProf;renderProf=function(r){rp0(r);$("p_fri").textContent=r.fri?fill(t("pfri"),{n:r.fri}):""};
var apFri=apply;apply=function(){apFri();frUpdate()};
frUpdate();setInterval(frUpdate,300000);

/* ---- admin: regular donors report (edit the email, send it to their inboxes) ---- */
Object.assign(TX.en,{rph:"Regular donors report",rpn:"Edit the email Sanad sends to people who give regularly, then send it straight to their inboxes.",rpcount:"{n} regular donors, {m} of them opted in to updates. Only those {m} receive it.",rpsub:"Subject",rpar:"Message in Arabic",rpen:"Message in English",rptag:"Write {name} where you want the donor\u2019s first name.",rpsave:"Save draft",rptest:"Send a test to me",rpsend:"Send to regular donors",rpsaved:"Draft saved.",rptested:"Test sent to the admin email.",rpsent:"Sent to {n} regular donors.",rpconf:"Send this report to {n} regular donors now? This cannot be undone.",rpnone:"No regular donor has opted in to updates yet.",rpquota:"Daily email limit reached: only {q} emails left today. Try again tomorrow.",rpempty:"Write a subject and a message first.",rpdsub:"Sanad update for our regular donors",rpdar:"السلام عليكم {name}،\n\nشكراً لعطائك المنتظم لمبادرة سند. بفضلك وبفضل أمثالك يواصل طلاب الطب دراستهم.\n\nمستجدات هذا الشهر:\n- \n- \n\nجزاك الله خيراً،\nفريق سند",rpden:"Dear {name},\n\nThank you for giving regularly to Sanad. Because of you and donors like you, medical students keep studying.\n\nThis month\u2019s update:\n- \n- \n\nWith gratitude,\nThe Sanad team"});
Object.assign(TX.ar,{rph:"تقرير المتبرعين المنتظمين",rpn:"عدّل الرسالة التي ترسلها سند للمتبرعين المنتظمين، ثم أرسلها مباشرة إلى بريدهم.",rpcount:"{n} متبرعاً منتظماً، منهم {m} وافقوا على استلام المستجدات. الرسالة تصل لهؤلاء {m} فقط.",rpsub:"عنوان الرسالة",rpar:"الرسالة بالعربية",rpen:"الرسالة بالإنجليزية",rptag:"اكتب {name} في المكان الذي تريد أن يظهر فيه الاسم الأول للمتبرع.",rpsave:"حفظ المسودة",rptest:"أرسل لي نسخة تجريبية",rpsend:"إرسال للمتبرعين المنتظمين",rpsaved:"تم حفظ المسودة.",rptested:"أُرسلت نسخة تجريبية إلى بريد الإدارة.",rpsent:"أُرسلت إلى {n} متبرعاً منتظماً.",rpconf:"إرسال هذا التقرير إلى {n} متبرعاً منتظماً الآن؟ لا يمكن التراجع.",rpnone:"لم يوافق أي متبرع منتظم على استلام المستجدات بعد.",rpquota:"وصلت للحد اليومي للرسائل: المتبقي {q} فقط اليوم. حاول غداً.",rpempty:"اكتب عنواناً ورسالة أولاً.",rpdsub:"مستجدات سند للمتبرعين المنتظمين",rpdar:"السلام عليكم {name}،\n\nشكراً لعطائك المنتظم لمبادرة سند. بفضلك وبفضل أمثالك يواصل طلاب الطب دراستهم.\n\nمستجدات هذا الشهر:\n- \n- \n\nجزاك الله خيراً،\nفريق سند",rpden:"Dear {name},\n\nThank you for giving regularly to Sanad. Because of you and donors like you, medical students keep studying.\n\nThis month\u2019s update:\n- \n- \n\nWith gratitude,\nThe Sanad team"});
var RPL=false,RPN=0;
function rpMsg(ok,m){$("rperr").classList.add("hide");$("rpok").classList.add("hide");var e=$(ok?"rpok":"rperr");e.textContent=m;e.classList.remove("hide")}
function rpBody(test){return{key:adkey,subject:$("rp_sub").value.trim(),ar:$("rp_ar").value,en:$("rp_en").value,test:!!test}}
function rpLoad(){cApi("reportInfo",{key:adkey}).then(function(r){if(!r||!r.ok)return;var d=r.draft||{};$("rp_sub").value=d.subject||t("rpdsub");$("rp_ar").value=d.ar||t("rpdar");$("rp_en").value=d.en||t("rpden");RPN=r.optedIn||0;$("rpcount").textContent=fill(t("rpcount"),{n:r.regular||0,m:r.optedIn||0})},function(){})}
function rpErr(r){rpMsg(false,r&&r.err=="quota"?fill(t("rpquota"),{q:r.quota}):r&&r.err=="none"?t("rpnone"):r&&r.err=="empty"?t("rpempty"):t("netfail"))}
$("rpsave").onclick=function(){var b=rpBody();if(!b.subject)return rpMsg(false,t("rpempty"));cApi("saveReport",b).then(function(r){r&&r.ok?rpMsg(true,t("rpsaved")):rpErr(r)},function(){rpErr()})};
$("rptest").onclick=function(){var b=rpBody(true);if(!b.subject)return rpMsg(false,t("rpempty"));cApi("sendReport",b).then(function(r){r&&r.ok?rpMsg(true,t("rptested")):rpErr(r)},function(){rpErr()})};
$("rpsend").onclick=function(){var b=rpBody(false);if(!b.subject||!(b.ar.trim()||b.en.trim()))return rpMsg(false,t("rpempty"));if(!RPN)return rpMsg(false,t("rpnone"));if(!confirm(fill(t("rpconf"),{n:RPN})))return;var bt=this;bt.disabled=true;cApi("sendReport",b).then(function(r){bt.disabled=false;r&&r.ok?rpMsg(true,fill(t("rpsent"),{n:r.sent})):rpErr(r)},function(){bt.disabled=false;rpErr()})};
var ral0=renderAdminLists;renderAdminLists=function(){ral0();if(!adkey){RPL=false;return}if(!RPL){RPL=true;rpLoad()}};
Object.assign(TX.en,{navt:["Home","How it helps","Donate","Give regularly","Upload receipt","Charts","Track","Ledger"],navmine:"My donations"});
Object.assign(TX.ar,{navt:["الرئيسية","أثر تبرعك","تبرع","تبرع بانتظام","رفع الإيصال","الإحصاءات","تتبع","السجل"],navmine:"تبرعاتي"});
var TABS={home:["home","needs","stu"],donate:["donate","regular","receipt"],impact:["impact","charts","round1","ledger"],news:["news","committee"],track:["track"],faq:["faq"],mine:["mine"],admin:["admin"]},TABN=["home","donate","impact","news","track","faq"],tabNow="home";
function goTab(id){var tab=TABS[id]?id:null,k;if(!tab)for(k in TABS)if(TABS[k].indexOf(id)>=0)tab=k;tab=tab||"home";tabNow=tab;
 var p=document.querySelectorAll(".pane");for(var i=0;i<p.length;i++)p[i].classList.toggle("on",TABS[tab].indexOf(p[i].id)>=0);
 renderNav();if(tab!=id&&$(id))$(id).scrollIntoView();else window.scrollTo(0,0)}
function renderNav(){var ids=TABN.concat(user?["mine"]:[]);
 $("tabs").innerHTML=ids.map(function(id){var i=TABN.indexOf(id);return'<button type="button" role="tab" data-t="'+id+'" aria-selected="'+(id==tabNow)+'">'+ico(id)+"<span>"+(i>=0?t("navt")[i]:t("navmine"))+"</span></button>"}).join("");
 var b=$("tabs").querySelectorAll("button");for(var k=0;k<b.length;k++){b[k].onclick=function(){goTab(this.getAttribute("data-t"))};if(b[k].getAttribute("aria-selected")=="true"&&k>0)b[k].scrollIntoView({block:"nearest",inline:"nearest"})}}
var gb=document.querySelectorAll("[data-go]");for(var gi=0;gi<gb.length;gi++)gb[gi].onclick=function(e){e.preventDefault();goTab(this.getAttribute("data-go"))};
var ap3=apply;apply=function(){ap3();renderNav()};
Object.assign(TX.en,{navt:["Home","Donate","Impact","Track","FAQ"],qh:"Donate in seconds",share:"Share",sharetxt:"Help medical students stay in school with Sanad",fh:"Questions and policies",fcon:"Questions? Contact us:",
fq:[["Where does my donation go?","Every donation pays tuition fees for medical students who cannot afford to continue their studies."],
["Will students’ names or photos be published?","Never. We share only group totals and anonymous updates to protect every student’s privacy."],
["How do I donate?","Choose an amount, transfer through Bankak or Fawry with your donation code in the transfer note, then upload the receipt. Donors abroad can donate by card on our GoFundMe page, or email us for bank-transfer details."],
["How long does verification take?","We check each transfer by hand, usually within a few days. You will get an email receipt and your donation page will show Verified."],
["Can I give every month or every year?","Yes. Choose a plan in Give regularly. We email you a reminder with your code before each gift, and you can pause or cancel any time by replying to that email."],
["What if the goal is already reached?","Extra funds carry over to the next semester’s tuition support, so no gift is wasted."],
["Can I get a refund?","If you made a mistake, contact us within 5 days with your donation code and receipt."]]});
Object.assign(TX.ar,{navt:["الرئيسية","تبرع","الأثر","تتبع","الأسئلة"],qh:"تبرع في ثوانٍ",share:"مشاركة",sharetxt:"ساهم في بقاء طلاب الطب على مقاعد الدراسة مع سند",fh:"الأسئلة والسياسات",fcon:"لديك سؤال؟ تواصل معنا:",
fq:[["أين يذهب تبرعي؟","يُدفع كل تبرع كرسوم دراسية لطلاب الطب الذين لا يستطيعون مواصلة دراستهم."],
["هل تُنشر أسماء الطلاب أو صورهم؟","أبداً. ننشر مجاميع جماعية وتحديثات مجهولة الهوية فقط حفاظاً على خصوصية كل طالب."],
["كيف أتبرع؟","اختر مبلغاً، وحوّل عبر بنكك أو فوري مع كتابة رمز التبرع في ملاحظة التحويل، ثم ارفع الإيصال. يمكن للمتبرعين من الخارج التبرع عبر البطاقة من صفحة GoFundMe، أو مراسلتنا لبيانات التحويل البنكي."],
["كم يستغرق التحقق؟","نراجع كل تحويل يدوياً، وعادة خلال أيام. ستصلك رسالة إيصال بالبريد وتظهر صفحة تبرعك بحالة تم التحقق."],
["هل يمكنني التبرع كل شهر أو كل سنة؟","نعم. اختر خطة في قسم تبرع بانتظام. نرسل لك تذكيراً برمزك قبل كل تبرع، ويمكنك الإيقاف أو الإلغاء في أي وقت بالرد على الرسالة."],
["ماذا لو اكتمل الهدف؟","تُرحَّل الأموال الإضافية لدعم رسوم الفصل الدراسي التالي، فلا يضيع أي تبرع."],
["هل يمكنني استرداد تبرعي؟","إذا أخطأت في التحويل، تواصل معنا خلال 5 أيام مع رمز التبرع والإيصال."]]});
function renderQuick(){$("qchips").innerHTML=TIERS.map(function(a){return'<button class="chip" type="button" data-a="'+a+'" aria-pressed="'+(cur.amt==a&&!$("qcust").value)+'">'+money(a)+"</button>"}).join("");
 var c=$("qchips").querySelectorAll("button");for(var i=0;i<c.length;i++)c[i].onclick=function(){cur.amt=+this.getAttribute("data-a");$("qcust").value="";renderQuick()}}
$("qcust").oninput=function(){renderQuick()};
$("qgo").onclick=function(){var v=$("qcust").value?+$("qcust").value:cur.amt;if(!(v>=1000)){$("qerr").textContent=t("e1");$("qerr").classList.remove("hide");return}
 $("qerr").classList.add("hide");cur.amt=v;$("custom").value=TIERS.indexOf(v)>=0?"":v;renderChips();goTab("donate")};

function renderFaq(){$("faqlist").innerHTML=faqItems().map(function(x){return"<details><summary>"+esc(x[0])+"</summary><p>"+esc(x[1])+"</p></details>"}).join("");
 var ct=t("fcon")+' <a class="ltr" href="mailto:'+esc(CONFIG.EMAIL)+'">'+esc(CONFIG.EMAIL)+'</a> &nbsp;|&nbsp; <a class="ltr" href="https://wa.me/'+CONFIG.PHONE.replace(/\D/g,"")+'">'+esc(CONFIG.PHONE)+"</a>";
 $("fcontact").innerHTML=ct;$("fcontact2").innerHTML=ct}
var ap4=apply;apply=function(){ap4();renderQuick();renderFaq()};
var SOC={facebook:["فيسبوك","Facebook"],instagram:["إنستغرام","Instagram"],telegram:["تيليجرام","Telegram"],whatsapp:["واتساب","WhatsApp"],x:["إكس","X"],youtube:["يوتيوب","YouTube"],tiktok:["تيك توك","TikTok"]};
var SOCICO={instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',x:'<path fill="currentColor" stroke="none" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',facebook:'<path d="M14 8.5h3V4.5h-3a4 4 0 0 0-4 4v2H7v4h3V21h4v-6.5h3l1-4h-4v-2a.5.5 0 0 1 .5-.5z"/>',telegram:'<path d="M21.5 3.5 2.5 10.8l5.6 2 2 6.2 3.2-3.6 4.6 3.4z"/><path d="m8.1 12.8 8.4-5.6"/>',youtube:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',whatsapp:'<path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z" fill="currentColor" stroke="none"/>',tiktok:'<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.5 2 4 4.5 4.2"/>'};
function renderSocial(){var o=CONFIG.SOCIAL||{},i=lang=="ar"?0:1,h="";Object.keys(SOC).forEach(function(k){if(/^https:\/\//.test(o[k]||""))h+='<a href="'+esc(o[k])+'" target="_blank" rel="noopener noreferrer" aria-label="'+SOC[k][i]+'" title="'+SOC[k][i]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SOCICO[k]+"</svg></a>"});$("fsocial").innerHTML=h?"<b>"+(i?"Follow us":"تابعنا")+":</b> "+h:""}
var apSoc=apply;apply=function(){apSoc();renderSocial()};
Object.assign(TX.en,{giftq:"This is a gift in someone’s name",giftto:"Recipient’s name",giftmsg:"Your message (optional)",giftnote:"Your gift certificate will appear on the Track tab, with this code, once we verify your donation. Use the same phone or computer.",
certh:"Your gift certificate",certnote:"Your donation is verified. Save the image and share it with the person.",certdl:"Download certificate",certtitle:"Gift donation certificate",certline:"A donation for medical students’ tuition fees has been made to Sanad in the name of",certfrom:"From",certorg:"Ribat Medical Students Association",
sth:"Students: fees paid and still waiting",stn:"Each circle is one student (scaled down if there are more than 100).",stpaid:"students whose fees are paid",stleft:"students still waiting",stpct:"covered"});
Object.assign(TX.ar,{giftq:"هذا تبرع إهداء باسم شخص",giftto:"اسم المُهدى إليه",giftmsg:"رسالتك (اختياري)",giftnote:"ستظهر شهادة الإهداء في تبويب تتبع، مع هذا الرمز، بعد التحقق من تبرعك. استخدم نفس الهاتف أو الحاسوب.",
certh:"شهادة الإهداء",certnote:"تم التحقق من تبرعك. احفظ الصورة وشاركها مع الشخص.",certdl:"تنزيل الشهادة",certtitle:"شهادة تبرع إهداء",certline:"تم التبرع لمبادرة سند لدعم الرسوم الدراسية لطلاب الطب باسم",certfrom:"من",certorg:"رابطة طلاب كلية الطب جامعة الرباط الوطني",
sth:"الطلاب: من سُددت رسومهم ومن ينتظر",stn:"كل دائرة تمثل طالباً (مع تصغير النسبة إذا زاد العدد على 100).",stpaid:"طالباً سُددت رسومه",stleft:"طالباً ينتظر",stpct:"نسبة التغطية"});
$("gift_on").onchange=function(){$("giftbox").classList.toggle("hide",!this.checked)};
function giftNow(l){var g={to:"",msg:"",ph:"",em:""};
 if($("gift_on").checked&&$("gift_to").value.trim()&&/^SND-/.test(l.code)){g={to:$("gift_to").value.trim().slice(0,80),msg:$("gift_msg").value.trim().slice(0,140),ph:$("gift_ph").value.trim().slice(0,25),em:$("gift_em").value.trim().slice(0,120)};
  var m=lsGet("sanad-gifts")||{};m[l.code]={to:g.to,msg:g.msg,ph:g.ph,em:g.em,from:$("nm").value.trim(),date:new Date().toISOString()};lsSet("sanad-gifts",m);$("giftnote").classList.remove("hide")}
 else $("giftnote").classList.add("hide");return g}
function wrapT(x,txt,maxW){var w=txt.split(" "),l=[],c="";w.forEach(function(s){var u=c?c+" "+s:s;if(x.measureText(u).width>maxW&&c){l.push(c);c=s}else c=u});if(c)l.push(c);return l}
function drawCert(g,code){var c=$("certc"),x=c.getContext("2d"),W=900,H=1400,F='"IBM Plex Sans Arabic",system-ui,sans-serif',A=TX.ar,E=TX.en;c.width=W;c.height=H;
 x.fillStyle="#fff";x.fillRect(0,0,W,H);x.lineWidth=14;x.strokeStyle="#df5e89";x.strokeRect(24,24,W-48,H-48);x.lineWidth=3;x.strokeStyle="#67439f";x.strokeRect(46,46,W-92,H-92);
 var im=document.querySelectorAll(".bar img");
 try{var r=(im[1]&&im[1].naturalWidth/im[1].naturalHeight)||1.65,w2=110*r,x0=(W-(110+30+w2))/2;if(im[0])x.drawImage(im[0],x0,90,110,110);if(im[1])x.drawImage(im[1],x0+140,90,w2,110)}catch(e){}
 x.textAlign="center";
 function line(txt,rtl,font,col,y){x.direction=rtl?"rtl":"ltr";x.font=font;x.fillStyle=col;x.fillText(txt,W/2,y)}
 function para(txt,rtl,font,col,y,lh){x.direction=rtl?"rtl":"ltr";x.font=font;x.fillStyle=col;wrapT(x,txt,660).forEach(function(s){x.fillText(s,W/2,y);y+=lh});return y}
 line(A.certtitle,true,"700 58px "+F,"#67439f",340);
 line(E.certtitle,false,"600 32px "+F,"#df5e89",392);
 var y=para(A.certline,true,"400 30px "+F,"#6a5f7d",480,46);
 y=para(E.certline,false,"400 26px "+F,"#6a5f7d",y+10,38);
 var nm=g.to,fs=76;x.direction="ltr";x.font="700 "+fs+"px "+F;while(x.measureText(nm).width>700&&fs>30){fs-=4;x.font="700 "+fs+"px "+F}
 x.fillStyle="#2b2140";x.fillText(nm,W/2,y+90);y+=150;
 if(g.msg)y=para("“"+g.msg+"”",/[\u0600-\u06FF]/.test(g.msg),"400 34px "+F,"#2b2140",y+10,50);
 y=Math.max(y+50,980);
 line(A.certfrom+": "+(g.from||""),true,"600 30px "+F,"#2b2140",y);
 line(E.certfrom+": "+(g.from||""),false,"600 26px "+F,"#2b2140",y+42);
 line(new Date(g.date).toLocaleDateString("en-GB")+"   |   "+code,false,"400 22px "+F,"#6a5f7d",y+88);
 line(A.certorg,true,"700 28px "+F,"#67439f",H-110);
 line(E.certorg,false,"600 22px "+F,"#67439f",H-70)}
function afterShow(d){if(d.st!="ver")return;var g=(lsGet("sanad-gifts")||{})[d.code];
 if(!g&&!CONFIG.API_URL&&d.code=="SND-1041")g={to:lang=="ar"?"د. أحمد":"Dr. Ahmed",msg:lang=="ar"?"بارك الله في عطائك":"With gratitude and best wishes",from:"A.M.",ph:"0912345678",em:"friend@example.com",date:new Date().toISOString()};
 if(!g)return;
 $("res").innerHTML+='<div class="certbox"><h3>'+t("certh")+'</h3><p class="note">'+t("certnote")+'</p><canvas id="certc" role="img" aria-label="'+t("certh")+'"></canvas><div class="row"><button class="btn" id="certdl" type="button">'+t("certdl")+"</button>"+(g.ph?'<a class="btn alt" target="_blank" rel="noopener" href="'+waLink(g)+'">'+t("certwa")+"</a>":"")+"</div>"+(g.em?'<p class="note">'+t("certem")+"</p>":"")+"</div>";
 drawCert(g,d.code);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){drawCert(g,d.code)});
 $("certdl").onclick=function(){$("certc").toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="sanad-certificate-"+d.code+".png";document.body.appendChild(a);a.click();a.remove()})}}
function renderStu2(){if(!STATS_READY){$("stbox").innerHTML='<div class="stn" aria-busy="true"><div><b>…</b></div></div>';return}var p=STU,l=STU_LEFT,tot=(p+l)||1,pct=Math.round(p/tot*100);
 $("stbox").innerHTML='<div class="stn"><div><b>'+p+"</b><span>"+t("stpaid")+"</span></div><div><b>"+l+"</b><span>"+t("stleft")+"</span></div><div><b>"+pct+"%</b><span>"+t("stpct")+"</span></div></div>"}
var ap5=apply;apply=function(){ap5();renderStu2()};
var payIdx=0;
function renderPay(){var P=CONFIG.PAY;$("paytabs").innerHTML=P.map(function(p,i){return'<button class="chip" type="button" data-i="'+i+'" aria-pressed="'+(i==payIdx)+'">'+p[lang]+"</button>"}).join("");
 var b=$("paytabs").querySelectorAll("button");for(var k=0;k<b.length;k++)b[k].onclick=function(){payIdx=+this.getAttribute("data-i");renderPay()};
 $("payholder").textContent=P[payIdx].holder;$("acn").textContent=P[payIdx].account;$("copyacc").textContent=t("copy")}
$("copyacc").onclick=function(){try{navigator.clipboard.writeText(CONFIG.PAY[payIdx].account)}catch(x){}this.textContent=t("copied")};
var ap6=apply;apply=function(){ap6();renderPay()};
/* news, committee, admin */
Object.assign(TX.en,{navt:["Home","Donate","Impact","News & committee","Track","FAQ"],stn:"",
nh:"Sanad news",nn:"Updates from the Sanad team.",nonews:"No news yet.",ch2:"Organizing committee",cn2:"The students and volunteers behind each round of Sanad.",nocom:"The committee will be listed here soon.",
round:"Organizing committee, {o} round",ords:["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth"],
adminl:"Admin",adh:"Admin: publish news and committee",adkey:"Admin key",adin:"Enter",aderr:"Wrong admin key.",adhint:"Keep this key private. Demo mode accepts the key: demo",
adnews:"Publish news",ntitle:"Title",ntext:"News text",nphoto:"Photo (optional)",npub:"Publish",nbad:"Add a title and the news text.",
adcom:"Add a committee member",cround:"Round number (1 = first round)",cname:"Name",crole:"Role (optional)",cphoto:"Photo",cadd:"Add member",cbad:"Add the round number and the name.",
adout:"Sign out of admin",del:"Delete",delq:"Delete this item?",netfail:"Could not complete the action. Please try again or use another browser."});
Object.assign(TX.ar,{navt:["الرئيسية","تبرع","الأثر","الأخبار واللجنة","تتبع","الأسئلة"],stn:"",
nh:"أخبار سند",nn:"آخر مستجدات فريق سند.",nonews:"لا توجد أخبار بعد.",ch2:"اللجنة المنظمة",cn2:"الطلاب والمتطوعون خلف كل دورة من دورات سند.",nocom:"ستُعرض اللجنة هنا قريباً.",
round:"اللجنة المنظمة للدورة {o}",ords:["الأولى","الثانية","الثالثة","الرابعة","الخامسة","السادسة","السابعة","الثامنة","التاسعة","العاشرة"],
adminl:"الإدارة",adh:"الإدارة: نشر الأخبار واللجنة",adkey:"مفتاح الإدارة",adin:"دخول",aderr:"مفتاح الإدارة غير صحيح.",adhint:"احتفظ بهذا المفتاح سراً. في النسخة التجريبية المفتاح هو: demo",
adnews:"نشر خبر",ntitle:"العنوان",ntext:"نص الخبر",nphoto:"صورة (اختياري)",npub:"نشر",nbad:"أضف العنوان ونص الخبر.",
adcom:"إضافة عضو للجنة",cround:"رقم الدورة (1 = الدورة الأولى)",cname:"الاسم",crole:"المنصب (اختياري)",cphoto:"الصورة",cadd:"إضافة العضو",cbad:"أضف رقم الدورة والاسم.",
adout:"تسجيل الخروج من الإدارة",del:"حذف",delq:"هل تريد حذف هذا العنصر؟",netfail:"لم تكتمل العملية. حاول مرة أخرى أو جرّب متصفحاً آخر."});
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function okImg(u){return typeof u=="string"&&(u.indexOf("https://")==0||u.indexOf("data:image/")==0)}
var CNT={news:[],committee:[]},adkey=null;

function dc(){return lsGet("sanad-content")||{news:[{id:"n1",date:new Date().toISOString(),title:"انطلاق مبادرة سند",text:"بدأت مبادرة سند لدعم الرسوم الدراسية لطلاب الطب. تابعوا هنا آخر الأخبار.",image:""},{id:"n2",date:"2026-05-05T09:00:00.000Z",title:"صدور التقرير الختامي للدورة الأولى",text:"أصدرت اللجنة المنظمة التقرير الختامي للدورة الأولى من مبادرة سند، ويتضمن ملخص عمل المبادرة والتقرير المالي والتوصيات. تجدون أبرز الأرقام في تبويب الأثر.",image:""}],committee:[{id:"m1",round:1,name:"اسم العضو",role:"رئيس اللجنة",photo:""},{id:"m2",round:1,name:"اسم العضو",role:"أمين المال",photo:""}]}}
function cApi(a,d){if(CONFIG.API_URL)return api(a,d);d=d||{};var c=dc(),id="x"+Date.now();c.needs=c.needs||defNeeds();
 if(a=="content")return Promise.resolve({ok:true,news:c.news.slice().reverse(),committee:c.committee,needs:c.needs,settings:c.settings||{}});
 if(a=="adminCheck")return Promise.resolve({ok:d.key=="demo"});
 if(d.key!="demo")return Promise.resolve({ok:false});
 if(a=="reportInfo")return Promise.resolve({ok:true,draft:c.report||null,regular:3,optedIn:2});
 if(a=="saveReport"){c.report={subject:d.subject,ar:d.ar,en:d.en};lsSet("sanad-content",c);return Promise.resolve({ok:true})}
 if(a=="sendReport")return Promise.resolve({ok:true,sent:d.test?1:2});
 if(a=="addNews")c.news.push({id:id,date:new Date().toISOString(),title:d.title,text:d.text,image:d.image?"data:image/jpeg;base64,"+d.image.data:""});
 if(a=="addMember")c.committee.push({id:id,round:+d.round,name:d.name,role:d.role||"",photo:d.photo?"data:image/jpeg;base64,"+d.photo.data:""});
 if(a=="deleteNews")c.news=c.news.filter(function(x){return x.id!=d.id});
 if(a=="deleteMember")c.committee=c.committee.filter(function(x){return x.id!=d.id});
 if(a=="addNeed")c.needs.push({id:id,title:d.title,text:d.text||"",goal:+d.goal,raised:+d.raised||0,batch:d.batch||"",center:d.center||"",kind:d.kind||"",deadline:d.deadline||"",urgent:!!d.urgent,done:false});
 if(a=="deleteNeed")c.needs=c.needs.filter(function(x){return x.id!=d.id});
 if(a=="completeNeed")c.needs.forEach(function(x){if(x.id==d.id)x.done=!x.done});
 if(a=="saveSettings")c.settings=d.settings;
 lsSet("sanad-content",c);return Promise.resolve({ok:true})}
function loadContent(){cApi("content").then(function(r){if(r&&r.ok){CNT={news:r.news||[],committee:r.committee||[],needs:r.needs||[]};if(r.settings)applySettings(r.settings);if(r.settings&&r.settings.impactTiers&&r.settings.impactTexts){try{var tArr=r.settings.impactTiers.split(",").map(function(s){return s.trim()});var dArr=r.settings.impactTexts.split("|").map(function(s){return s.trim()});var cards=document.querySelectorAll("#impact .box, #impact .card, #impact div");var matches=[];cards.forEach(function(el){if(el.children.length===0&&el.textContent.indexOf("ج.س")!==-1&&el.parentElement){matches.push(el.parentElement)}});if(matches.length>=4){for(var i=0;i<4;i++){if(tArr[i])matches[i].children[0].textContent=Number(tArr[i]).toLocaleString()+" ج.س";if(dArr[i])matches[i].children[1].textContent=dArr[i]}}}catch(x){}}renderNews();renderCom();renderNeeds();renderAdminLists()}},function(){})}
function ordTxt(n){return t("ords")[n-1]||n}
function fmtNewsDate(d){var x=new Date(d);if(isNaN(x))return"";try{return x.toLocaleDateString(lang=="ar"?"ar-u-ca-gregory-nu-latn":"en-GB",{day:"numeric",month:"long",year:"numeric"})}catch(e){return x.toISOString().slice(0,10)}}
function renderNews(){var n=CNT.news;$("newslist").innerHTML=n.length?n.map(function(x){return'<article class="nitem">'+(okImg(x.image)?'<img src="'+esc(x.image)+'" alt="" loading="lazy" onerror="this.remove()">':"")+"<div><small>"+fmtNewsDate(x.date)+"</small><h3>"+esc(x.title)+"</h3><p>"+esc(x.text).replace(/\n/g,"<br>")+"</p></div></article>"}).join(""):'<p class="note">'+t("nonews")+"</p>"}
function renderCom(){var g={};CNT.committee.forEach(function(m){(g[m.round]=g[m.round]||[]).push(m)});
 var rs=Object.keys(g).map(Number).sort(function(a,b){return b-a});
 $("comlist").innerHTML=rs.length?rs.map(function(r){return'<h3 class="rh">'+fill(t("round"),{o:ordTxt(r)})+'</h3><div class="mgrid">'+g[r].map(function(m){
  var ph=okImg(m.photo)?'<img src="'+esc(m.photo)+'" alt="'+esc(m.name)+'" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;av&quot;>'+esc(String(m.name).trim().charAt(0))+'</span>\'">':'<span class="av">'+esc(String(m.name).trim().charAt(0))+"</span>";
  return'<div class="mem">'+ph+"<b>"+esc(m.name)+"</b>"+(m.role?"<span>"+esc(m.role)+"</span>":"")+"</div>"}).join("")+"</div>"}).join(""):'<p class="note">'+t("nocom")+"</p>"}
function renderAdminLists(){if(!adkey){stFilled=false;return}renderNeedAdmin();fillSettings();renderFaqAdmin();
 $("nwlist").innerHTML=CNT.news.map(function(x){return'<div class="arow"><span>'+esc(x.title)+'</span><button class="btn alt sm" data-k="news" data-id="'+esc(x.id)+'" type="button">'+t("del")+"</button></div>"}).join("");
 $("cmlist").innerHTML=CNT.committee.map(function(m){return'<div class="arow"><span>'+esc(m.round)+" - "+esc(m.name)+'</span><button class="btn alt sm" data-k="member" data-id="'+esc(m.id)+'" type="button">'+t("del")+"</button></div>"}).join("");
 var b=document.querySelectorAll("#nwlist button,#cmlist button");for(var i=0;i<b.length;i++)b[i].onclick=function(){if(!confirm(t("delq")))return;
  cApi(this.getAttribute("data-k")=="news"?"deleteNews":"deleteMember",{key:adkey,id:this.getAttribute("data-id")}).then(loadContent)}}
function showAdmin(on){$("adlogin").classList.toggle("hide",on);$("adbody").classList.toggle("hide",!on);if(on)renderAdminLists()}
function aerr(id,k){$(id).textContent=t(k);$(id).classList.remove("hide")}
function shrink(file,max,cb){if(!file){cb(null);return}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);cb({name:"p.jpg",type:"image/jpeg",data:c.toDataURL("image/jpeg",.82).split(",")[1]})};im.onerror=function(){cb(null)};im.src=r.result};r.readAsDataURL(file)}
(function(){var l=$("adminlink");if(l){l.classList.add("hide");l.setAttribute("aria-hidden","true");l.tabIndex=-1}if(location.hash==="#admin")setTimeout(function(){goTab("admin")},0)})();
$("adminlink").onclick=function(e){e.preventDefault();goTab("admin");if(adkey)cApi("adminCheck",{key:adkey}).then(function(r){showAdmin(!!(r&&r.ok))})};
$("adgo").onclick=function(){var k=$("adkey").value;cApi("adminCheck",{key:k}).then(function(r){
 if(r&&r.ok){adkey=k;$("aderr").classList.add("hide");showAdmin(true)}else aerr("aderr","aderr")},function(){aerr("aderr","netfail")})};
$("adout").onclick=function(){adkey=null;$("adkey").value="";showAdmin(false);goTab("home")};
$("nwgo").onclick=function(){var ti=$("nw_t").value.trim(),tx=$("nw_x").value.trim();if(!ti||!tx){aerr("nwerr","nbad");return}$("nwerr").classList.add("hide");
 shrink($("nw_f").files[0],1000,function(img){cApi("addNews",{key:adkey,title:ti,text:tx,image:img}).then(function(r){
  if(r&&r.ok){$("nw_t").value="";$("nw_x").value="";$("nw_f").value="";loadContent()}else aerr("nwerr","netfail")},function(){aerr("nwerr","netfail")})})};
$("cmgo").onclick=function(){var r=+$("cm_r").value,n=$("cm_n").value.trim();if(!(r>=1)||!n){aerr("cmerr","cbad");return}$("cmerr").classList.add("hide");
 shrink($("cm_f").files[0],700,function(img){cApi("addMember",{key:adkey,round:r,name:n,role:$("cm_o").value.trim(),photo:img}).then(function(x){
  if(x&&x.ok){$("cm_n").value="";$("cm_o").value="";$("cm_f").value="";loadContent()}else aerr("cmerr","netfail")},function(){aerr("cmerr","netfail")})})};
var ap7=apply;apply=function(){ap7();renderNews();renderCom();renderAdminLists()};
loadContent();
if(adkey)cApi("adminCheck",{key:adkey}).then(function(r){if(r&&r.ok)showAdmin(true);else adkey=null},function(){});
if(CONFIG.API_URL){TX.en.adhint="Keep this key private.";TX.ar.adhint="احتفظ بهذا المفتاح سراً."}
/* preview round 2: urgent needs, gifts to phone/email, google + code sign-in, icons */
Object.assign(TX.en,{nedh:"Urgent needs",nedn:"Cases that need support right now. We never publish student names or photos.",nednone:"No urgent needs at the moment. Thank you for your support.",nedu:"Urgent",nedd:"Completed",nedof:"of",nedleft:"Remaining:",neddl:"Deadline",nedgo:"Donate to this need",nedfor:"Donating to:",nedclr:"Clear",
adneed:"Publish an urgent need",adneedn:"Describe the need without any name or detail that could identify a student.",ndt:"Title (for example: Semester tuition for a 4th-year student)",ndx:"Short description",ndg:"Amount needed (SDG)",ndb:"Batch (for example: Batch 25)",ndd:"Deadline (optional)",ndo:"Already raised outside the site (SDG, optional)",ndu:"Mark as urgent (emergency)",ndgo:"Publish need",ndbad:"Add a title and the amount needed (at least 1,000 SDG).",ndclose:"Mark completed",ndreopen:"Reopen",
giftph:"Recipient’s WhatsApp number (optional)",giftem:"Recipient’s email (optional)",gifthint:"Once we verify your donation you can send the certificate on WhatsApp in one tap. If you add their email, we also email it to them automatically.",certwa:"Send on WhatsApp",certem:"The recipient also gets the certificate by email automatically once the donation is verified.",
gcont:"Continue with Google",gor:"or",gdemo:"Preview only: this simulates Google sign-in. On the live site it opens your own Google account chooser, with no password.",
vsent:"We sent a 6-digit code to",vdemo:"Preview only. Your code is",vlabel:"Verification code",vgo:"Verify and create account",vbad:"That code is not right. Try again."});
Object.assign(TX.ar,{nedh:"احتياجات عاجلة",nedn:"حالات تحتاج إلى دعم الآن. لا ننشر أبداً أسماء الطلاب أو صورهم.",nednone:"لا توجد احتياجات عاجلة حالياً. شكراً لدعمكم.",nedu:"عاجل",nedd:"مكتمل",nedof:"من",nedleft:"المتبقي:",neddl:"آخر موعد",nedgo:"تبرع لهذه الحاجة",nedfor:"تتبرع لـ:",nedclr:"إلغاء",
adneed:"نشر حاجة عاجلة",adneedn:"صف الحاجة دون أي اسم أو تفصيل قد يكشف هوية الطالب.",ndt:"العنوان (مثال: رسوم فصل دراسي لطالب في السنة الرابعة)",ndx:"وصف مختصر",ndg:"المبلغ المطلوب (جنيه)",ndb:"الدفعة (مثال: الدفعة 25)",ndd:"آخر موعد (اختياري)",ndo:"ما جُمع خارج الموقع (جنيه، اختياري)",ndu:"تحديدها كحالة عاجلة (طارئة)",ndgo:"نشر الحاجة",ndbad:"أضف العنوان والمبلغ المطلوب (1,000 جنيه على الأقل).",ndclose:"تحديد كمكتملة",ndreopen:"إعادة فتح",
giftph:"رقم واتساب المُهدى إليه (اختياري)",giftem:"بريد المُهدى إليه (اختياري)",gifthint:"بعد التحقق من تبرعك يمكنك إرسال الشهادة عبر واتساب بلمسة واحدة. وإذا أضفت بريده نرسلها له تلقائياً.",certwa:"إرسال عبر واتساب",certem:"يصل المُهدى إليه نسخة من الشهادة بالبريد تلقائياً بعد التحقق من التبرع.",
gcont:"المتابعة باستخدام جوجل",gor:"أو",gdemo:"للمعاينة فقط: هذا يحاكي تسجيل الدخول بجوجل. في الموقع الفعلي تظهر لك حسابات جوجل الخاصة بك دون كلمة مرور.",
vsent:"أرسلنا رمزاً من 6 أرقام إلى",vdemo:"للمعاينة فقط. رمزك هو",vlabel:"رمز التحقق",vgo:"تحقق وأنشئ الحساب",vbad:"الرمز غير صحيح. حاول مرة أخرى."});
cur.need=null;cur.needT="";
function fdate2(d){try{return new Date(d+"T00:00:00").toLocaleDateString(lang=="ar"?"ar":"en",{year:"numeric",month:"long",day:"numeric"})}catch(e){return d}}
function defNeeds(){return[{id:"d1",title:"رسوم فصل دراسي لطالب في السنة الرابعة",text:"طالب متفوق تعثّر في سداد رسوم الفصل الدراسي ويحتاج إلى دعم عاجل ليواصل دراسته.",goal:450000,raised:180000,batch:"الدفعة 25",center:"دنقلا",kind:"full",deadline:"",urgent:true,done:false},
 {id:"d2",title:"رسوم الامتحانات النهائية لطالبة في السنة السادسة",text:"رسوم تسجيل الامتحانات النهائية قبل الموعد المحدد.",goal:300000,raised:90000,batch:"الدفعة 22",center:"كسلا",kind:"partial",deadline:"",urgent:false,done:false}]}
function renderNeeds(){var n=(CNT.needs||[]).slice().sort(function(a,b){return(b.urgent?1:0)-(a.urgent?1:0)});
 $("needslist").innerHTML=n.length?n.map(function(x){var left=Math.max(x.goal-x.raised,0),p=x.goal>0?Math.min(100,Math.round(x.raised/x.goal*100)):0,done=x.done||left==0,u=x.urgent&&!done;
  return'<article class="need'+(u?" urgent":"")+'"><div class="tags">'+(u?'<span class="tag u">'+t("nedu")+"</span>":"")+(done?'<span class="tag d">'+t("nedd")+"</span>":"")+(x.batch?'<span class="tag">'+esc(x.batch)+"</span>":"")+(x.center?'<span class="tag">'+esc(x.center)+"</span>":"")+(x.kind?'<span class="tag">'+t(x.kind=="full"?"kfull":"kpart")+"</span>":"")+"</div><h3>"+esc(x.title)+"</h3>"+(x.text?"<p>"+esc(x.text)+"</p>":"")+
  '<div class="prog"><i style="width:'+p+'%"></i></div><div class="nrow"><span><b>'+money(x.raised)+"</b> "+t("nedof")+" "+money(x.goal)+"</span><span>"+p+'%</span></div><div class="nrow"><span>'+(done?"":t("nedleft")+" "+money(left))+"</span><span>"+(x.deadline?t("neddl")+" "+esc(fdate2(x.deadline)):"")+"</span></div>"+
  (done?"":'<button class="btn" type="button" data-need="'+esc(x.id)+'" data-nt="'+esc(x.title)+'">'+t("nedgo")+"</button>")+"</article>"}).join(""):'<p class="note">'+t("nednone")+"</p>";
 var b=$("needslist").querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].onclick=function(){cur.need=this.getAttribute("data-need");cur.needT=this.getAttribute("data-nt");renderNeedBanner();goTab("donate")}}
function renderNeedBanner(){$("needbanner").classList.toggle("hide",!cur.need);$("needbtxt").textContent=cur.need?t("nedfor")+" "+cur.needT:""}
$("needclr").onclick=function(){cur.need=null;cur.needT="";renderNeedBanner()};
function renderNeedAdmin(){$("ndlist").innerHTML=(CNT.needs||[]).map(function(x){return'<div class="arow"><span>'+esc(x.title)+(x.done?" ("+t("nedd")+")":"")+'</span><span><button class="btn alt sm" data-k="done" data-id="'+esc(x.id)+'" type="button">'+t(x.done?"ndreopen":"ndclose")+'</button> <button class="btn alt sm" data-k="del" data-id="'+esc(x.id)+'" type="button">'+t("del")+"</button></span></div>"}).join("");
 var b=$("ndlist").querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].onclick=function(){var k=this.getAttribute("data-k"),id=this.getAttribute("data-id");if(k=="del"&&!confirm(t("delq")))return;cApi(k=="del"?"deleteNeed":"completeNeed",{key:adkey,id:id}).then(loadContent)}}
$("ndgo").onclick=function(){var ti=$("nd_t").value.trim(),g=+$("nd_g").value;if(!ti||!(g>=1000)){aerr("nderr","ndbad");return}$("nderr").classList.add("hide");
 cApi("addNeed",{key:adkey,title:ti,text:$("nd_x").value.trim(),goal:g,batch:$("nd_b").value.trim(),center:$("nd_c").value.trim(),kind:$("nd_k").value,deadline:$("nd_d").value,raised:+$("nd_o").value||0,urgent:$("nd_u").checked}).then(function(r){
  if(r&&r.ok){["nd_t","nd_x","nd_g","nd_b","nd_c","nd_k","nd_d","nd_o"].forEach(function(i){$(i).value=""});loadContent()}else aerr("nderr","netfail")},function(){aerr("nderr","netfail")})};
/* gifts to a phone or email */
function waNum(p){var d=String(p).replace(/\D/g,"");if(/^0\d{9}$/.test(d))d="249"+d.slice(1);return d}
function waLink(g){var m=(lang=="ar"?"تم التبرع لمبادرة سند باسمك من "+g.from+(g.msg?": "+g.msg:""):g.from+" made a donation to Sanad in your name"+(g.msg?": "+g.msg:""))+"\n"+location.href;return"https://wa.me/"+waNum(g.ph)+"?text="+encodeURIComponent(m)}
/* icons for the tab bar */
var ICO={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',donate:'<path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z"/>',impact:'<path d="M5 20V10M12 20V4M19 20v-7"/>',news:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',track:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.3-4.3"/>',faq:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',mine:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',admin:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
function ico(id){return'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO[id]||"")+"</svg>"}
/* google + email code (preview simulation; real versions need the backend) */
var vcode="";
function showPanel(id){["p0","p1","p2","p3","p4","p5"].forEach(function(p){$(p).classList.toggle("hide",p!=id)})}
if(CONFIG.API_URL&&!CONFIG.GOOGLE_CLIENT_ID){$("bgl").classList.add("hide");$("gor").classList.add("hide")}
function loadGIS(cb){if(window.google&&google.accounts&&google.accounts.id)return cb();var sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client";sc.async=true;sc.onload=cb;document.head.appendChild(sc)}
$("bgl").onclick=function(){if(CONFIG.API_URL&&CONFIG.GOOGLE_CLIENT_ID){showPanel("p5");loadGIS(function(){google.accounts.id.initialize({client_id:CONFIG.GOOGLE_CLIENT_ID,callback:function(r){api("googleLogin",{credential:r.credential}).then(function(x){x.ok?authed(x.user):aerr("aegx2","net")},function(){aerr("aegx2","net")})}});google.accounts.id.renderButton($("gbtnbox"),{theme:"outline",size:"large",width:280})});return}showPanel("p3")};
$("bgo2").onclick=function(){var e=$("gg_e").value.trim().toLowerCase(),n=$("gg_n").value.trim();if(!validEmail(e)){aerr("aegx","bademail");return}authed({name:n||e.split("@")[0],email:e,country:"",token:"demo"})};
var bupO=$("bup").onclick;
$("bup").onclick=function(){var n=$("su_n").value.trim(),e=$("su_e").value.trim().toLowerCase(),p=$("su_p").value;
 if(!validEmail(e)){aerr("ae1x","bademail");return}if(!n||p.length<8){aerr("ae1x","ae1");return}
 $("vmail").textContent=e;$("vc").value="";$("aevx").classList.add("hide");
 if(!CONFIG.API_URL){vcode=String(Math.floor(100000+Math.random()*900000));$("vdemo").textContent=vcode;$("vdemobox").classList.remove("hide");showPanel("p4");return}
 $("vdemobox").classList.add("hide");
 api("sendCode",{email:e}).then(function(r){if(r.ok)showPanel("p4");else aerr("ae1x",r.err=="exists"?"ae2":r.err=="wait"?"vwait":"net")},function(){aerr("ae1x","net")})};
$("bvf").onclick=function(){
 if(!CONFIG.API_URL){if($("vc").value.trim()==vcode&&vcode)bupO();else aerr("aevx","vbad");return}
 api("register",{name:$("su_n").value.trim(),email:$("su_e").value.trim().toLowerCase(),country:$("su_c").value.trim(),pw:$("su_p").value,code:$("vc").value.trim()}).then(function(r){r.ok?authed(r.user):aerr("aevx",r.err=="code"?"vbad":r.err=="exists"?"ae2":"net")},function(){aerr("aevx","net")})};
Object.assign(TX.en,{vwait:"Please wait a minute before asking for another code."});Object.assign(TX.ar,{vwait:"انتظر دقيقة قبل طلب رمز آخر."});
var ap8=apply;apply=function(){ap8();renderNeeds();renderNeedBanner()};
/* round 1 report, FAQ from the regulations, needs by center and type */
Object.assign(TX.en,{r1h:"First round at a glance",r1n:"Key figures from the final report of the first round. Group numbers only, never names.",k1:"students supported with direct payments",k2:"spent on tuition payments",k3:"received in donations",k4:"estimated beneficiaries, including facilitations from the centers (an estimate)",
r1t:["Needs by batch","Needs by center","Spending by batch"],r1s:"Source: final report of the first round, 5 May 2026. The needs survey was taken on 9 June 2024, and fees have risen since.",r1stu:"students",batch:"Batch",
ndc:"Center (for example: Cairo, Riyadh, Dongola, Kassala)",ndk:"Type of need",kfull:"Full need",kpart:"Partial need",knone:"Not specified",
fq:[["Who runs Sanad?","Sanad is an initiative of the Ribat Medical Students Association at the National Ribat University. An organizing committee appointed by the association’s executive committee runs it, under the supervision of the executive committee’s deputy president. Each committee serves for one year."],
["Where does my donation go?","Every donation pays tuition fees for medical students who cannot afford to continue their studies."],
["Who can receive support?","Students of the Faculty of Medicine, National Ribat University, who are members of the association’s general assembly and are struggling to pay their fees."],
["How are cases chosen?","Each student fills in a standard form. The screening and documentation committee checks the information and ranks the cases using set criteria, such as family income, absence of a breadwinner, other financial obligations and the number of dependents. Urgent cases and students at risk of suspension are considered first."],
["Will students’ names or photos be published?","Never. Student data is kept confidential and is seen only by the head of the screening committee and authorized representatives. We share only group totals and anonymous updates."],
["How do you make sure the money reaches the fees?","Every payment gets a numbered invoice, kept with its bank notice, and is recorded in a register by batch. Money is spent only within the approved budget and only for registered students."],
["How do I donate?","Choose an amount, transfer through Bankak or Fawry with your donation code in the transfer note, then upload the receipt. Donors abroad can donate by card on our GoFundMe page, or email us for bank-transfer details."],
["How long does verification take?","We check each transfer by hand, usually within a few days. You will get an email receipt and your donation page will show Verified."],
["Can I give every month or every year?","Yes. Choose a plan in Give regularly. We email you a reminder with your code before each gift, and you can pause or cancel any time by replying to that email."],
["Which reports do you publish?","The organizing committee sends a monthly and a quarterly report to the executive committee, and publishes a final report at the end of each round. See “First round at a glance” in the Impact tab."],
["What if the goal is already reached?","Extra funds carry over to the next semester’s tuition support, so no gift is wasted."],
["Can I get a refund?","If you made a mistake, contact us within 5 days with your donation code and receipt."]]});
Object.assign(TX.ar,{r1h:"الدورة الأولى في أرقام",r1n:"أبرز أرقام التقرير الختامي للدورة الأولى.",k1:"طالباً حصلوا على دعم مالي مباشر",k2:"صُرفت على سداد الرسوم",k3:"إجمالي التبرعات الواردة",k4:"عدد المستفيدين التقديري شاملاً التسهيلات من المراكز (تقدير)",
r1t:["الحوجات حسب الدفعة","الحوجات حسب المركز","الصرف حسب الدفعة"],r1s:"المصدر: التقرير الختامي للدورة الأولى، 5 مايو 2026. أُجري حصر الحوجات في 9 يونيو 2024 وقد ارتفعت الرسوم منذ ذلك الحين.",r1stu:"طالب",batch:"الدفعة",
ndc:"المركز (مثال: القاهرة، الرياض، دنقلا، كسلا)",ndk:"نوع الحوجة",kfull:"حوجة كاملة",kpart:"حوجة جزئية",knone:"غير محدد",
fq:[["من يدير مبادرة سند؟","سند مبادرة من رابطة طلاب كلية الطب بجامعة الرباط الوطني. تديرها لجنة منظمة تشكّلها اللجنة التنفيذية للرابطة وتعمل تحت إشراف نائب رئيس اللجنة التنفيذية. مدة عمل كل لجنة عام واحد."],
["أين يذهب تبرعي؟","يُدفع كل تبرع كرسوم دراسية لطلاب الطب الذين لا يستطيعون مواصلة دراستهم."],
["من يحق له الحصول على الدعم؟","طلاب كلية الطب بجامعة الرباط الوطني من أعضاء الجمعية العمومية للرابطة الذين يواجهون عجزاً في سداد الرسوم."],
["كيف يتم اختيار الحالات؟","يعبّئ كل طالب استمارة موحدة، وتتحقق لجنة الحصر والتوثيق من البيانات وترتّب الحالات وفق معايير محددة مثل الدخل الأسري وغياب المعيل والالتزامات المالية الأخرى وعدد المعالين. وتُقدَّم الحالات الطارئة والمهددة بالإيقاف."],
["هل تُنشر أسماء الطلاب أو صورهم؟","أبداً. بيانات الطلاب سرية ولا يطّلع عليها إلا رئيس لجنة الحصر ومن يخوّلهم. ننشر مجاميع جماعية وتحديثات مجهولة الهوية فقط."],
["كيف تتأكدون من وصول المال إلى الرسوم؟","لكل عملية صرف فاتورة مرقّمة تُحفظ مع إشعارها البنكي، وتُسجَّل في سجل حسب الدفعة. ولا يُصرف المال إلا ضمن الميزانية المعتمدة ولطلاب مسجلين فقط."],
["كيف أتبرع؟","اختر مبلغاً، وحوّل عبر بنكك أو فوري مع كتابة رمز التبرع في ملاحظة التحويل، ثم ارفع الإيصال. يمكن للمتبرعين من الخارج التبرع عبر البطاقة من صفحة GoFundMe، أو مراسلتنا لبيانات التحويل البنكي."],
["كم يستغرق التحقق؟","نراجع كل تحويل يدوياً، وعادة خلال أيام. ستصلك رسالة إيصال بالبريد وتظهر صفحة تبرعك بحالة تم التحقق."],
["هل يمكنني التبرع كل شهر أو كل سنة؟","نعم. اختر خطة في قسم تبرع بانتظام. نرسل لك تذكيراً برمزك قبل كل تبرع، ويمكنك الإيقاف أو الإلغاء في أي وقت بالرد على الرسالة."],
["ما التقارير التي تنشرونها؟","ترفع اللجنة المنظمة تقريراً شهرياً وآخر فصلياً إلى اللجنة التنفيذية، وتنشر تقريراً ختامياً في نهاية كل دورة. راجع «الدورة الأولى في أرقام» في تبويب الأثر."],
["ماذا لو اكتمل الهدف؟","تُرحَّل الأموال الإضافية لدعم رسوم الفصل الدراسي التالي، فلا يضيع أي تبرع."],
["هل يمكنني استرداد تبرعي؟","إذا أخطأت في التحويل، تواصل معنا خلال 5 أيام مع رمز التبرع والإيصال."]]});
var R1={batch:[["17/18",17,18460],["19",15,10690],["20",14,9960],["21",14,12270],["22",19,10325],["23",12,6810]],
 center:[["dongola",24,6095],["kassala",17,4490],["riyadh",10,14150],["cairo",40,43780]],
 spend:[["17/18",7.4,2250000],["19",9,2739000],["20",19.1,5775000],["21",19.5,5900000],["22",36.1,10600000],["23",9.7,2930000]]},r1tab=0,
 CNAME={en:{dongola:"Dongola",kassala:"Kassala",riyadh:"Riyadh (Saudi center)",cairo:"Cairo (Egypt center)"},ar:{dongola:"دنقلا",kassala:"كسلا",riyadh:"الرياض (مركز السعودية)",cairo:"القاهرة (مركز مصر)"}};
function usd(n){var v=Number(n).toLocaleString("en-US");return"\u2068"+(lang=="ar"?v+" دولار":"USD "+v)+"\u2069"}
function renderRound1(){
 $("r1k").innerHTML=[[82,t("k1")],[money(30272990),t("k2")],[money(36266540),t("k3")],["~150",t("k4")]].map(function(k){return"<div><b>"+k[0]+"</b><span>"+k[1]+"</span></div>"}).join("");
 $("r1t").innerHTML=t("r1t").map(function(n,i){return'<button class="chip" type="button" data-i="'+i+'" aria-pressed="'+(i==r1tab)+'">'+n+"</button>"}).join("");
 var tb=$("r1t").querySelectorAll("button");for(var k=0;k<tb.length;k++)tb[k].onclick=function(){r1tab=+this.getAttribute("data-i");renderRound1()};
 var rows=r1tab==0?R1.batch.map(function(r){return{n:t("batch")+" "+r[0],v:r[2],txt:usd(r[2])+" ("+r[1]+" "+t("r1stu")+")"}}):r1tab==1?R1.center.map(function(r){return{n:CNAME[lang][r[0]],v:r[2],txt:usd(r[2])+" ("+r[1]+" "+t("r1stu")+")"}}):R1.spend.map(function(r){return{n:t("batch")+" "+r[0],v:r[2],txt:money(r[2])+" ("+r[1]+"%)"}});
 var mx=Math.max.apply(null,rows.map(function(r){return r.v}));
 $("r1b").innerHTML=rows.map(function(r,i){return'<div class="r1row"><span>'+r.n+'</span><span class="tr"><i style="width:'+Math.round(r.v/mx*100)+"%;background:"+COL[i%5]+'"></i></span><b>'+r.txt+"</b></div>"}).join("");
 $("r1s").textContent=t("r1s")}
var ap9=apply;apply=function(){ap9();renderRound1()};
/* site settings without code: texts, amounts, numbers, FAQ */
Object.assign(TX.en,{sth2:"Site settings",stpay:"Payment accounts (Bankak and Fawry) are not editable here on purpose. If someone got hold of the admin key, they could swap the account numbers and redirect donations. Change them in the Settings tab of the Google Sheet, which is protected by your Google account.",
stem:"Contact email",stwa:"WhatsApp / phone number",stone:"One-time amounts: 4 numbers in SDG, separated by commas",stmon:"Monthly plans: 4 numbers in SDG",styr:"Yearly plans: 4 numbers in SDG",stgoal:"Tuition goal (SDG)",stext:"Total external donations (SDG)",stpaid2:"Students whose fees are paid",stwait:"Students still waiting",stsave:"Save settings",
stbad:"Check the values: each list needs exactly 4 numbers of at least 1,000, and the email must be valid.",stok:"Saved. The site now uses these settings.",
fqh2:"Edit the questions and answers (FAQ)",fqqa:"Question in Arabic",fqaa:"Answer in Arabic",fqqe:"Question in English",fqae:"Answer in English",fqadd:"Add question",fqreset:"Restore the default questions",fqbad:"Add a question and an answer, in at least one language.",
txh:"Edit page texts",txk:"Which text",txar:"Arabic text",txen:"English text",txsave:"Save text",txreset:"Restore the original"});
Object.assign(TX.ar,{sth2:"إعدادات الموقع",stpay:"حسابات الدفع (بنكك وفوري) غير قابلة للتعديل من هنا عمداً. فلو وقع مفتاح الإدارة في يد شخص آخر لاستطاع تبديل أرقام الحسابات وتحويل التبرعات إليه. غيّرها من تبويب Settings في ملف جوجل شيت، فهو محمي بحسابك في جوجل.",
stem:"البريد الإلكتروني للتواصل",stwa:"رقم الواتساب / الهاتف",stone:"مبالغ التبرع لمرة واحدة: 4 أرقام بالجنيه تفصل بينها فواصل",stmon:"خطط التبرع الشهري: 4 أرقام بالجنيه",styr:"خطط التبرع السنوي: 4 أرقام بالجنيه",stgoal:"هدف الرسوم الدراسية (جنيه)",stext:"إجمالي التبرعات الخارجية (جنيه سوداني)",stpaid2:"عدد الطلاب الذين سُددت رسومهم",stwait:"عدد الطلاب الذين ينتظرون",stsave:"حفظ الإعدادات",
stbad:"راجع القيم: كل قائمة تحتاج 4 أرقام بالضبط، كل رقم 1,000 أو أكثر، ويجب أن يكون البريد صحيحاً.",stok:"تم الحفظ. يستخدم الموقع هذه الإعدادات الآن.",
fqh2:"تعديل الأسئلة والأجوبة الشائعة",fqqa:"السؤال بالعربية",fqaa:"الجواب بالعربية",fqqe:"السؤال بالإنجليزية",fqae:"الجواب بالإنجليزية",fqadd:"إضافة سؤال",fqreset:"استعادة الأسئلة الأصلية",fqbad:"أضف سؤالاً وجواباً، بلغة واحدة على الأقل.",
txh:"تعديل نصوص الصفحات",txk:"أي نص",txar:"النص بالعربية",txen:"النص بالإنجليزية",txsave:"حفظ النص",txreset:"استعادة الأصل"});
var SET=HOME_CACHED_SET?Object.assign({},HOME_CACHED_SET):{},stFilled=false,TKEYS=["h1","lead","dn","gnn","nedn","stn","r1n"],TXD={en:{},ar:{}};
TKEYS.forEach(function(k){TXD.en[k]=TX.en[k];TXD.ar[k]=TX.ar[k]});
var TLAB={en:{h1:"Headline on the home page",lead:"Intro under the headline",dn:"Note at the top of the Donate tab",gnn:"Intro of Give regularly",nedn:"Note under Urgent needs",stn:"Note under the students numbers",r1n:"Note under First round at a glance"},
 ar:{h1:"عنوان الصفحة الرئيسية",lead:"التعريف تحت العنوان",dn:"ملاحظة أعلى تبويب التبرع",gnn:"تعريف قسم التبرع بانتظام",nedn:"ملاحظة تحت الاحتياجات العاجلة",stn:"ملاحظة تحت أرقام الطلاب",r1n:"ملاحظة تحت الدورة الأولى في أرقام"}};
function nums(v){var a=String(v||"").split(/[\s,،]+/).filter(Boolean).map(Number);return a.length==4&&a.every(function(n){return n>=1000})?a:null}
function fixAr(x){return typeof x==="string"?x.replace(/(^|\s)اخر(?=\s|$|[.،:؛!?؟])/g,"$1آخر").replace(/(^|\s)الأن(?=\s|$|[.،:؛!?؟])/g,"$1الآن").replace(/\.\s*\./g,"."):x}
function applySettings(s){var emOld=CONFIG.EMAIL;SET=s||{};["pay","PAY","bankak","fawry","accounts","payment"].forEach(function(k){delete SET[k]});
 if(/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(SET.email||""))CONFIG.EMAIL=SET.email;if(/^\+?[0-9 ]{7,20}$/.test(SET.phone||""))CONFIG.PHONE=SET.phone;
 ["en","ar"].forEach(function(l){TX[l].abroad=TX[l].abroad.split(emOld).join(CONFIG.EMAIL)});
 var one=nums(SET.one),mon=nums(SET.mon),yr=nums(SET.yr);
 if(one){TIERS=one;if(TIERS.indexOf(cur.amt)<0)cur.amt=TIERS[1]}if(mon)GP[0]=mon;if(yr)GP[1]=yr;
 SETTINGS_READY=true;if(+SET.goal>0)A[0].goal=+SET.goal;if(SET.ext!==undefined&&SET.ext!==""&&+SET.ext>=0){EXT_GOT=Math.round(+SET.ext);if(STATS_ARRIVED||HOME_FROM_CACHE)A[0].got=BASE_GOT+EXT_GOT}if(SET.paid!==undefined&&SET.paid!=="")STU=+SET.paid;if(SET.wait!==undefined&&SET.wait!=="")STU_LEFT=+SET.wait;if(SET.r1tot!==undefined&&SET.r1tot!=="")HOME_R1TOT=homeNum(SET.r1tot);
 TKEYS.forEach(function(k){["en","ar"].forEach(function(l){var o=SET.texts&&SET.texts[k]&&SET.texts[k][l];TX[l][k]=fixAr(o||TXD[l][k])})});
 if(STATS_ARRIVED&&!STATS_READY)publishHomeTotals(true);else{if(STATS_READY)saveHomeCache();apply()}}
function pk(en,ar){return lang=="ar"?(ar||en||""):(en||ar||"")}
function faqItems(){if(SET.faq&&SET.faq.length)return SET.faq.map(function(x){var q=lang=="ar"?(x.qa||x.qe):(x.qe||x.qa),a=lang=="ar"?(x.aa||x.ae):(x.ae||x.aa);return[fixAr(q),fixAr(a).replace(/Wise/g,"GoFundMe")]});return t("fq")}
function defFaq(){return TX.ar.fq.map(function(q,i){return{qa:q[0],aa:q[1],qe:TX.en.fq[i][0],ae:TX.en.fq[i][1]}})}
function fillText(){var sel=$("tx_k"),c0=sel.value;sel.innerHTML=TKEYS.map(function(k){return'<option value="'+k+'">'+TLAB[lang][k]+"</option>"}).join("");sel.value=c0||TKEYS[0];$("tx_ar").value=TX.ar[sel.value];$("tx_en").value=TX.en[sel.value]}
function fillSettings(force){if(stFilled&&!force)return;stFilled=true;
 $("st_em").value=CONFIG.EMAIL;$("st_wa").value=CONFIG.PHONE;$("st_one").value=TIERS.join(", ");$("st_mon").value=GP[0].join(", ");$("st_yr").value=GP[1].join(", ");$("st_goal").value=A[0].goal;$("st_ext").value=EXT_GOT;$("st_paid").value=STU;$("st_wait").value=STU_LEFT;fillText()}
function saveSet(s,showOk){cApi("saveSettings",{key:adkey,settings:s}).then(function(r){
 if(r&&r.ok){applySettings(s);fillSettings(true);renderFaqAdmin();if(showOk){$("stok").textContent=t("stok");$("stok").classList.remove("hide")}}else aerr("sterr","netfail")},function(){aerr("sterr","netfail")})}
$("tx_k").onchange=function(){$("tx_ar").value=TX.ar[this.value];$("tx_en").value=TX.en[this.value]};
$("stsave").onclick=function(){$("stok").classList.add("hide");
 var s=Object.assign({},SET,{email:$("st_em").value.trim(),phone:$("st_wa").value.trim(),one:$("st_one").value,mon:$("st_mon").value,yr:$("st_yr").value,goal:$("st_goal").value,ext:$("st_ext").value===""?0:Math.max(0,Math.round(+$("st_ext").value||0)),paid:$("st_paid").value,wait:$("st_wait").value});
 if(!validEmail(s.email)){aerr("sterr","bademail");return}if(!nums(s.one)||!nums(s.mon)||!nums(s.yr)){aerr("sterr","stbad");return}$("sterr").classList.add("hide");saveSet(s,true)};
$("txsave").onclick=function(){var k=$("tx_k").value,tx=Object.assign({},SET.texts||{});tx[k]={ar:$("tx_ar").value.trim(),en:$("tx_en").value.trim()};saveSet(Object.assign({},SET,{texts:tx}),true)};
$("txreset").onclick=function(){var tx=Object.assign({},SET.texts||{});delete tx[$("tx_k").value];saveSet(Object.assign({},SET,{texts:tx}),true)};
function renderFaqAdmin(){var L=SET.faq&&SET.faq.length?SET.faq:defFaq();
 $("fqlist").innerHTML=L.map(function(x,i){return'<div class="arow"><span>'+esc(pk(x.qe,x.qa))+'</span><button class="btn alt sm" data-i="'+i+'" type="button">'+t("del")+"</button></div>"}).join("");
 var b=$("fqlist").querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].onclick=function(){if(!confirm(t("delq")))return;var l=L.slice();l.splice(+this.getAttribute("data-i"),1);saveSet(Object.assign({},SET,{faq:l}),false)}}
$("fqadd").onclick=function(){var x={qa:$("fq_qa").value.trim(),aa:$("fq_aa").value.trim(),qe:$("fq_qe").value.trim(),ae:$("fq_ae").value.trim()};
 if(!(x.qa||x.qe)||!(x.aa||x.ae)){aerr("fqerr","fqbad");return}$("fqerr").classList.add("hide");
 var l=(SET.faq&&SET.faq.length?SET.faq:defFaq()).concat([x]);["fq_qa","fq_aa","fq_qe","fq_ae"].forEach(function(i){$(i).value=""});saveSet(Object.assign({},SET,{faq:l}),false)};
$("fqreset").onclick=function(){if(!confirm(t("delq")))return;saveSet(Object.assign({},SET,{faq:[]}),false)};
/* security hardening */
Object.assign(TX.en,{adwait:"Too many attempts. Wait a minute and try again."});
Object.assign(TX.ar,{adwait:"محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة."});
var adgoO=$("adgo").onclick,adTries=0,adLock=0;
$("adgo").onclick=function(){if(Date.now()<adLock){aerr("aderr","adwait");return}if(++adTries>5){adLock=Date.now()+60000;adTries=0;aerr("aderr","adwait");return}adgoO()};
[["nm",80],["em",120],["co",60],["tx",60],["rcode",20],["gift_to",80],["gift_msg",140],["gift_ph",25],["gift_em",120],["su_n",80],["su_e",120],["su_c",60],["su_p",128],["li_e",120],["li_p",128],["gn_n",80],["gn_e",120],["gn_c",60],["adkey",128],["gg_n",80],["gg_e",120]].forEach(function(p){var e=$(p[0]);if(e&&e.setAttribute)e.setAttribute("maxlength",p[1])});
/* security: lock the admin area after 15 minutes without activity */
var idleT;function bumpIdle(){clearTimeout(idleT);if(adkey)idleT=setTimeout(function(){adkey=null;try{sessionStorage.removeItem("sanad-ak")}catch(x){}showAdmin(false);goTab("home")},900000)}
document.addEventListener("click",bumpIdle);document.addEventListener("keydown",bumpIdle);
/* refine: every dot is a student, driven by scroll */
Object.assign(TX.en,{skip:"Skip to content",how1:"Pick an amount",how2:"Transfer by Bankak or Fawry",how3:"Track it with your donation code"});
Object.assign(TX.ar,{skip:"تخطَّ إلى المحتوى",how1:"اختر المبلغ",how2:"حوّل عبر بنكك أو فوري",how3:"تابع تبرعك برمز التبرع"});
apply();
