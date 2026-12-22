/* Sanad — js/enhancements.js
   Pre-launch enhancements in one shared scope: home totals, guest/donate fixes, impact, news, committee ordering/grouping, admin edit/order. Must load last.
   Split from index-v3-edited.html without code changes; keep script order in index.html. */
(function(){
/* ===== نصوص إضافية بالعربي والإنجليزي ===== */
Object.assign(TX.ar,{
 tabs:["دخول","إنشاء حساب","ضيف"],btng:"المتابعة كضيف",copied:"اتنسخ ✓",
 alltime:"إجمالي ما دخل سند منذ انطلاقها",alltimeSub:"الفصل الأول + الفصل الحالي",
 cGoal:"المطلوب للفصل الحالي",cGot:"تم جمعه حتى الآن",cRem:"المتبقي للفصل",
 pLbl:"نسبة التقدم",
 pctDiff:"<b>الفرق بين النسبتين:</b> <b>نسبة التقدم</b> تقيس ما جُمع من المبلغ المطلوب للفصل الحالي، بينما <b>نسبة التغطية</b> تقيس عدد الطلاب الذين سُدِّدت رسومهم فعلياً من إجمالي الطلاب المسجلين في الفصل.",
 cj1t:"انسخ الكود",cj1d:"اختر المبلغ وانسخ كود تبرعك",
 cj2t:"حول واكتبه مع الإيصال",cj2d:"تأكد أن اسم صاحب الحساب الظاهر عند التحويل مطابق للاسم المكتوب هنا قبل الإرسال، وضع الكود في ملاحظة التحويل وارفع الإيصال",
 cj3t:"تابع أثرك بالكود",cj3d:"ابحث بالكود لمتابعة التحقق والأثر",
 copylink:"نسخ الرابط",copycode:"نسخ الكود",
 rxTitle:"اضغط هنا لرفع صورة الإيصال أو ملف PDF",
 rxSub:"لقطة شاشة مباشرة من بنكك أو فوري، أو ملف PDF (حتى 4 ميغابايت)",
 rxPicked:"تم إرفاق: {f} — اضغط لتغيير الملف",
 autoCode:"تم تعبئة كود التبرع تلقائياً ✓",
 sending:"جاري رفع الإيصال وتأكيد الإرسال… انتظر لحظة",
 searching:"جاري البحث…",
 emptyQ:"أدخل رمز التبرع أولاً للبحث (مثال: SND-4K8P2M).",
 noCtry:"سيظهر التوزيع حسب الدول فور توثيق التبرعات المحددة بدولة.",
 readMore:"اقرأ المزيد",readLess:"عرض أقل",
 fpLink:"نسيت كلمة المرور؟",fpTitle:"استعادة كلمة المرور",fpSend:"إرسال رمز الاستعادة",
 fpCodeLbl:"رمز الاستعادة (6 أرقام)",fpNewPw:"كلمة المرور الجديدة (8 أحرف على الأقل)",
 fpSave:"تحديث كلمة المرور",fpBack:"رجوع لتسجيل الدخول",fpOk:"تم تحديث كلمة المرور بنجاح. يمكنك الدخول الآن.",
 fpFallback:"إذا سجّلت بحساب Google اضغط «المتابعة باستخدام جوجل» مباشرة دون كلمة مرور، أو تواصل معنا لإعادة تعيينها فوراً، أو تابع كضيف الآن:",
 fpWa:"طلب إعادة تعيين عبر واتساب",
 comSearchPh:"ابحث باسم العضو أو اللجنة أو الدفعة…",comNoMatch:"لا يوجد أعضاء مطابقون لبحثك.",
 tierLead:"رئاسة اللجنة المنظمة",tierHeads:"رؤساء اللجان",
 cEdit:"تعديل",cCancel:"إلغاء التعديل",cSaveEdit:"حفظ التعديل",
 cCommLbl:"اللجنة",cPosLbl:"المنصب / الدور",cDetLbl:"تفصيل إضافي (مثل: الدفعة ٢٣ أو مركز كسلا - اختياري)",
 cOrdLbl:"الترتيب الرقمي (الأصغر يظهر أولاً)",cZoom:"تقريب وقص حول الوجه",cPanY:"إزاحة رأسية",cPanX:"إزاحة أفقية",
 cFaceBtn:"قص أقرب للوجه",cUseR1:"استخدام صورته من الدورة الأولى",cCurPh:"الصورة الحالية محفوظة (ارفع صورة جديدة فقط إذا أردت تغييرها أو قصها)",
 cDelMember:"هل تريد بالتأكيد حذف العضو «{n}» (الدورة {r})؟",
 admSearchPh:"بحث بالاسم في اللجنة…",admNewsSearchPh:"بحث في الأخبار…",admNeedSearchPh:"بحث في الاحتياجات…",
 admAllRounds:"كل الدورات",admAllComms:"كل اللجان",
 stR1Tot:"إجمالي تبرعات الدورات السابقة لحساب المبلغ الكلي منذ البداية (جنيه سوداني)",
 dlOgBtn:"تنزيل صورة مشاركة واتساب (og-image.png)"
});
Object.assign(TX.en,{
 tabs:["Sign in","Create account","Guest"],btng:"Continue as guest",copied:"Copied ✓",
 alltime:"Total raised since Sanad started",alltimeSub:"Term 1 + Current Term",
 cGoal:"Current term goal",cGot:"Raised so far",cRem:"Still needed",
 pLbl:"Progress",
 pctDiff:"<b>Progress vs. Coverage:</b> <b>Progress %</b> measures funds raised toward this term’s financial goal, whereas <b>Coverage %</b> measures how many registered students have had their tuition paid.",
 cj1t:"Copy the code",cj1d:"Pick an amount & copy your code",
 cj2t:"Transfer & attach receipt",cj2d:"Check the account-holder name shown by your bank matches the name here before sending, add the code to the transfer note & upload the receipt",
 cj3t:"Track your impact",cj3d:"Search with your code anytime",
 copylink:"Copy link",copycode:"Copy code",
 rxTitle:"Tap here to upload receipt photo or PDF",
 rxSub:"Direct screenshot from Bankak or Fawry, or PDF (max 4 MB)",
 rxPicked:"Attached: {f} — tap to change",
 autoCode:"Donation code filled automatically ✓",
 sending:"Uploading receipt, please wait…",
 searching:"Searching…",
 emptyQ:"Please enter a donation code first (for example: SND-4K8P2M).",
 noCtry:"Country breakdown will appear once verified donations include country details.",
 readMore:"Read more",readLess:"Show less",
 fpLink:"Forgot password?",fpTitle:"Reset password",fpSend:"Send reset code",
 fpCodeLbl:"Reset code (6 digits)",fpNewPw:"New password (at least 8 characters)",
 fpSave:"Update password",fpBack:"Back to sign in",fpOk:"Password updated. You can sign in now.",
 fpFallback:"If you used Google, tap Continue with Google (no password needed), message us on WhatsApp to reset, or continue as guest:",
 fpWa:"Request reset via WhatsApp",
 comSearchPh:"Search by member name, committee, or batch…",comNoMatch:"No matching members found.",
 tierLead:"Organizing Committee Leadership",tierHeads:"Committee Heads",
 cEdit:"Edit",cCancel:"Cancel edit",cSaveEdit:"Save changes",
 cCommLbl:"Committee",cPosLbl:"Role / Position",cDetLbl:"Detail (e.g. Batch 23 or Kassala Center - optional)",
 cOrdLbl:"Numeric order (lower shows first)",cZoom:"Face zoom & crop",cPanY:"Vertical offset",cPanX:"Horizontal offset",
 cFaceBtn:"Closer face crop",cUseR1:"Use Round 1 photo",cCurPh:"Current photo is kept (upload a new file only to replace or crop it)",
 cDelMember:"Are you sure you want to delete “{n}” (Round {r})?",
 admSearchPh:"Search committee members…",admNewsSearchPh:"Search news…",admNeedSearchPh:"Search urgent needs…",
 admAllRounds:"All rounds",admAllComms:"All committees",
 stR1Tot:"Previous rounds total donations for all-time counter (SDG)",
 dlOgBtn:"Download WhatsApp share image (og-image.png)"
});

/* ===== نسخ مع تأكيد «اتنسخ ✓» + توست ===== */
var toastEl=document.createElement("div");toastEl.className="copy-toast";toastEl.setAttribute("role","status");document.body.appendChild(toastEl);
var toastT=null;
function showToast(msg){toastEl.textContent=msg;toastEl.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("on")},2000)}
function copyText(val,btn,origTxt){
 var s=String(val||"");if(!s)return;
 function done(){
  var okTxt=t("copied")||"اتنسخ ✓";
  showToast(okTxt);
  if(btn){
   var keep=origTxt||btn.getAttribute("data-orig")||btn.textContent;
   if(keep!==okTxt)btn.setAttribute("data-orig",keep);
   btn.textContent=okTxt;btn.classList.add("copied-ok");
   clearTimeout(btn._ct);btn._ct=setTimeout(function(){btn.classList.remove("copied-ok");btn.textContent=btn.getAttribute("data-orig")||t("copy")},2200);
  }
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(s).then(done,function(){fallbackCopy(s,done)});
 }else fallbackCopy(s,done);
}
function fallbackCopy(s,cb){
 try{var ta=document.createElement("textarea");ta.value=s;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.focus();ta.select();document.execCommand("copy");ta.remove()}catch(e){}
 if(cb)cb();
}

/* ===== ٦) تنظيف وتوحيد بيانات الدول المجهولة ===== */
var CMAP={
 "sudan":{en:"Sudan",ar:"السودان"},"السودان":{en:"Sudan",ar:"السودان"},"سودان":{en:"Sudan",ar:"السودان"},"sd":{en:"Sudan",ar:"السودان"},
 "saudi arabia":{en:"Saudi Arabia",ar:"السعودية"},"ksa":{en:"Saudi Arabia",ar:"السعودية"},"saudi":{en:"Saudi Arabia",ar:"السعودية"},"السعودية":{en:"Saudi Arabia",ar:"السعودية"},"السعوديه":{en:"Saudi Arabia",ar:"السعودية"},"المملكة العربية السعودية":{en:"Saudi Arabia",ar:"السعودية"},
 "united kingdom":{en:"United Kingdom",ar:"بريطانيا"},"uk":{en:"United Kingdom",ar:"بريطانيا"},"britain":{en:"United Kingdom",ar:"بريطانيا"},"england":{en:"United Kingdom",ar:"بريطانيا"},"بريطانيا":{en:"United Kingdom",ar:"بريطانيا"},"المملكة المتحدة":{en:"United Kingdom",ar:"بريطانيا"},
 "qatar":{en:"Qatar",ar:"قطر"},"qa":{en:"Qatar",ar:"قطر"},"قطر":{en:"Qatar",ar:"قطر"},
 "egypt":{en:"Egypt",ar:"مصر"},"eg":{en:"Egypt",ar:"مصر"},"مصر":{en:"Egypt",ar:"مصر"},
 "uae":{en:"UAE",ar:"الإمارات"},"united arab emirates":{en:"UAE",ar:"الإمارات"},"الإمارات":{en:"UAE",ar:"الإمارات"},"الامارات":{en:"UAE",ar:"الإمارات"},
 "kuwait":{en:"Kuwait",ar:"الكويت"},"الكويت":{en:"Kuwait",ar:"الكويت"},
 "oman":{en:"Oman",ar:"سلطنة عُمان"},"عمان":{en:"Oman",ar:"سلطنة عُمان"},"سلطنة عمان":{en:"Oman",ar:"سلطنة عُمان"},
 "bahrain":{en:"Bahrain",ar:"البحرين"},"البحرين":{en:"Bahrain",ar:"البحرين"},
 "ireland":{en:"Ireland",ar:"أيرلندا"},"أيرلندا":{en:"Ireland",ar:"أيرلندا"},"ايرلندا":{en:"Ireland",ar:"أيرلندا"},
 "usa":{en:"United States",ar:"الولايات المتحدة"},"us":{en:"United States",ar:"الولايات المتحدة"},"united states":{en:"United States",ar:"الولايات المتحدة"},"أمريكا":{en:"United States",ar:"الولايات المتحدة"},"امريكا":{en:"United States",ar:"الولايات المتحدة"},"الولايات المتحدة":{en:"United States",ar:"الولايات المتحدة"},
 "canada":{en:"Canada",ar:"كندا"},"كندا":{en:"Canada",ar:"كندا"},
 "germany":{en:"Germany",ar:"ألمانيا"},"ألمانيا":{en:"Germany",ar:"ألمانيا"},"المانيا":{en:"Germany",ar:"ألمانيا"},
 "turkey":{en:"Turkey",ar:"تركيا"},"تركيا":{en:"Turkey",ar:"تركيا"},
 "malaysia":{en:"Malaysia",ar:"ماليزيا"},"ماليزيا":{en:"Malaysia",ar:"ماليزيا"}
};
var BAD_CT={"":1,"-":1,"—":1,"?":1,"unknown":1,"n/a":1,"na":1,"none":1,"null":1,"undefined":1,"other":1,"other countries":1,"دول أخرى":1,"دول اخرى":1,"غير معروف":1,"غير محدد":1,"مجهول":1,"لا يوجد":1};
function normCountryObj(raw){
 if(raw==null)return null;
 var s=String(raw).trim().replace(/\s+/g," ");
 var low=s.toLowerCase();
 if(!s||BAD_CT[low]||s.length<2||/^[\d\W_]+$/.test(s))return null;
 if(s.length===2&&/[\u0600-\u06FF]/.test(s)&&!CMAP[low])return null;
 if(C[low]&&!BAD_CT[(C[low].en||"").toLowerCase()])return C[low];
 if(CMAP[low])return CMAP[low];
 return{en:s,ar:s};
}
function cleanCountries(arr){
 var map={},order=[];
 (arr||[]).forEach(function(item){
  if(!item||!(item.v>0))return;
  var rawName=item.n?(item.n.ar||item.n.en||item.n):item.c;
  var co=normCountryObj(rawName)||(item.n&&normCountryObj(item.n.en));
  if(!co)return;
  var key=co.en.toLowerCase();
  if(!map[key]){map[key]={n:co,v:0};order.push(key)}
  map[key].v+=Number(item.v)||0;
 });
 return order.map(function(k){return map[k]}).sort(function(a,b){return b.v-a.v});
}
function cleanLedgerCountries(rows){
 (rows||[]).forEach(function(r){
  var co=normCountryObj(r.c);
  if(!co){r.c="-";C["-"]={en:"—",ar:"—"}}
  else{var k=co.en.toLowerCase();r.c=k;C[k]=co}
 });
 return rows;
}
CT=cleanCountries(CT);cleanLedgerCountries(D);

/* ===== ٢) حفظ اختيار «ضيف» + إضافة «نسيت كلمة المرور» ===== */
if(lsGet("sanad-guest")&&!user)guest=true;
$("bg").onclick=function(){guest=true;lsSet("sanad-guest",true);$("auth").close();var f=pend;pend=null;if(f)f()};
var _authed0=authed;
authed=function(u){lsSet("sanad-guest",false);_authed0(u)};
var _so0=$("so").onclick;
$("so").onclick=function(){lsSet("sanad-guest",false);if(_so0)_so0.apply(this,arguments)};

(function(){
 var p0=$("p0");if(!p0)return;
 var fpl=document.createElement("button");fpl.type="button";fpl.id="fp_link";fpl.className="link-btn";fpl.setAttribute("data-i18n","fpLink");
 p0.insertBefore(fpl,$("ae0x"));
 var p6=document.createElement("div");p6.id="p6";p6.className="hide";
 p6.innerHTML='<h4 style="margin:4px 0 10px" data-i18n="fpTitle"></h4>'+
  '<label for="fp_e" data-i18n="em"></label><input id="fp_e" type="email" autocomplete="email" style="direction:ltr">'+
  '<div id="fp_s1" class="row"><button class="btn" id="fp_send" type="button" data-i18n="fpSend"></button></div>'+
  '<div id="fp_s2" class="hide">'+
   '<p class="demonote hide" id="fp_demobox"><span data-i18n="vdemo"></span> <b id="fp_democode" class="ltr"></b></p>'+
   '<label for="fp_c" data-i18n="fpCodeLbl"></label><input id="fp_c" inputmode="numeric" maxlength="6" style="direction:ltr;letter-spacing:.25em;max-width:200px">'+
   '<label for="fp_p" data-i18n="fpNewPw"></label><input id="fp_p" type="password" autocomplete="new-password" style="direction:ltr">'+
   '<div class="row"><button class="btn" id="fp_go" type="button" data-i18n="fpSave"></button></div>'+
  '</div>'+
  '<div id="fp_fb" class="hide" style="margin-top:12px"><p class="note" style="margin:0 0 10px" data-i18n="fpFallback"></p><div class="row" style="margin-top:0"><a class="btn alt sm" id="fp_wa" target="_blank" rel="noopener" data-i18n="fpWa"></a><button class="btn sm" id="fp_guest" type="button" data-i18n="btng"></button></div></div>'+
  '<div class="err hide" id="fp_err"></div><p class="note hide" id="fp_ok" style="color:var(--ok);font-weight:600;margin-top:10px"></p>'+
  '<button type="button" class="link-btn" id="fp_back" data-i18n="fpBack"></button>';
 $("auth").appendChild(p6);
 var fpCode="";
 var _showPanel0=showPanel;
 showPanel=function(id){_showPanel0(id);$("p6").classList.toggle("hide",id!="p6")};
 var _setTab0=setTab;
 setTab=function(i){$("p6").classList.add("hide");_setTab0(i)};
 fpl.onclick=function(){
  $("fp_e").value=$("li_e").value.trim();$("fp_err").classList.add("hide");$("fp_ok").classList.add("hide");
  $("fp_s1").classList.remove("hide");$("fp_s2").classList.add("hide");$("fp_fb").classList.add("hide");
  showPanel("p6");
 };
 $("fp_back").onclick=function(){setTab(0)};
 $("fp_guest").onclick=function(){$("bg").click()};
 $("fp_send").onclick=function(){
  var e=$("fp_e").value.trim().toLowerCase();
  $("fp_err").classList.add("hide");$("fp_ok").classList.add("hide");
  if(!validEmail(e)){$("fp_err").textContent=t("bademail");$("fp_err").classList.remove("hide");return}
  var waMsg=(lang=="ar"?"مرحباً فريق سند، أرغب في إعادة تعيين كلمة المرور لحسابي: ":"Hello Sanad team, please reset the password for my account: ")+e;
  $("fp_wa").href="https://wa.me/"+CONFIG.PHONE.replace(/\D/g,"")+"?text="+encodeURIComponent(waMsg);
  if(!CONFIG.API_URL){
   var U=lsGet("sanad-users")||{};
   if(!U[e]){$("fp_err").textContent=t("ae0");$("fp_err").classList.remove("hide");return}
   fpCode=String(Math.floor(100000+Math.random()*900000));
   $("fp_democode").textContent=fpCode;$("fp_demobox").classList.remove("hide");
   $("fp_s1").classList.add("hide");$("fp_s2").classList.remove("hide");return;
  }
  api("forgotPw",{email:e}).then(function(r){
   if(r&&r.ok&&r.sent){$("fp_demobox").classList.add("hide");$("fp_s1").classList.add("hide");$("fp_s2").classList.remove("hide")}
   else{$("fp_fb").classList.remove("hide")}
  },function(){$("fp_fb").classList.remove("hide")});
 };
 $("fp_go").onclick=function(){
  var e=$("fp_e").value.trim().toLowerCase(),c=$("fp_c").value.trim(),p=$("fp_p").value;
  if(p.length<8){$("fp_err").textContent=t("ae1");$("fp_err").classList.remove("hide");return}
  if(!CONFIG.API_URL){
   if(c!==fpCode||!fpCode){$("fp_err").textContent=t("vbad");$("fp_err").classList.remove("hide");return}
   hash(p).then(function(h){var U=lsGet("sanad-users")||{};if(U[e]){U[e].h=h;lsSet("sanad-users",U)}$("fp_s2").classList.add("hide");$("fp_err").classList.add("hide");$("fp_ok").textContent=t("fpOk");$("fp_ok").classList.remove("hide");$("li_e").value=e});
   return;
  }
  api("resetPw",{email:e,code:c,pw:p}).then(function(r){
   if(r&&r.ok){$("fp_s2").classList.add("hide");$("fp_err").classList.add("hide");$("fp_ok").textContent=t("fpOk");$("fp_ok").classList.remove("hide");$("li_e").value=e}
   else{$("fp_err").textContent=t("vbad");$("fp_err").classList.remove("hide")}
  },function(){$("fp_err").textContent=t("net");$("fp_err").classList.remove("hide")});
 };
})();

/* ===== ٢) التعبئة التلقائية لكود التبرع وحفظه + تحسين رفع الإيصال ===== */
var autoBadge=document.createElement("div");autoBadge.id="rcode_auto";autoBadge.className="auto-pill hide";
if($("rcode"))$("rcode").insertAdjacentElement("afterend",autoBadge);

function genSanadCode(){return"SND-"+(Math.random().toString(36)+"000000").slice(2,8).toUpperCase()}
function syncCodeToReceipt(c,amt){
 if(!c)return;
 code=c;
 if($("code"))$("code").textContent=c;
 if($("rcode")){$("rcode").value=c;autoBadge.textContent=t("autoCode");autoBadge.classList.remove("hide")}
 if(amt&&amt>=1&&$("ra"))$("ra").value=amt;
 lsSet("sanad-active-code",{code:c,amt:amt||cur.amt,area:cur.area,ts:Date.now()});
}
var savedActive=lsGet("sanad-active-code");
if(savedActive&&savedActive.code&&(Date.now()-(savedActive.ts||0)<14*86400000)){
 code=savedActive.code;
 if($("rcode")&&!$("rcode").value){$("rcode").value=savedActive.code;autoBadge.textContent=t("autoCode");autoBadge.classList.remove("hide")}
 if($("ra")&&!$("ra").value&&savedActive.amt)$("ra").value=savedActive.amt;
}
if($("rcode"))$("rcode").addEventListener("input",function(){autoBadge.classList.add("hide")});

nextStep=function(){
 if(!(cur.amt>=1000)){$("e1").textContent=t("e1");$("e1").classList.remove("hide");return}
 $("e1").classList.add("hide");
 var c=genSanadCode();
 $("sumAmt").textContent=money(cur.amt);
 go(2);
 syncCodeToReceipt(c,cur.amt);
 $("rform").classList.remove("hide");$("rdone").classList.add("hide");$("tx").value="";$("fl").value="";
 updateRxDropLabel();
};
$("n1").onclick=function(){if(!user&&!guest){openAuth(nextStep);return}nextStep()};
$("qgo").onclick=function(){
 var v=$("qcust").value?+$("qcust").value:cur.amt;
 if(!(v>=1000)){$("qerr").textContent=t("e1");$("qerr").classList.remove("hide");return}
 $("qerr").classList.add("hide");cur.amt=v;$("custom").value=TIERS.indexOf(v)>=0?"":v;renderChips();
 goTab("donate");
 $("n1").click();
};
$("n2").onclick=function(){syncCodeToReceipt(code||genSanadCode(),cur.amt);goTab("receipt");if($("receipt"))$("receipt").scrollIntoView({behavior:"smooth"})};
if($("sk_d"))$("sk_d").onclick=function(){
 if(!$("rcode").value){var sc=lsGet("sanad-active-code");syncCodeToReceipt(sc&&sc.code?sc.code:genSanadCode(),sc&&sc.amt?sc.amt:cur.amt)}
 goTab("receipt");setTimeout(function(){if($("receipt"))$("receipt").scrollIntoView({behavior:"smooth"})},60);
};

new MutationObserver(function(){
 var c=$("gup")&&$("gup").getAttribute("data-c"),a=+($("gup")&&$("gup").getAttribute("data-a")||0);
 if(c&&!$("gdone").classList.contains("hide")){
  syncCodeToReceipt(c,a);
  if(!$("copy_plg")){
   var b=document.createElement("button");b.type="button";b.id="copy_plg";b.className="btn alt";
   b.onclick=function(){copyText($("gup").getAttribute("data-c"),this,t("copycode"))};
   $("gup").parentNode.insertBefore(b,$("gup"));
  }
  $("copy_plg").textContent=t("copycode");
 }
}).observe($("gdone"),{attributes:true,attributeFilter:["class"]});

window._onReceiptSuccess=function(){
 autoBadge.classList.add("hide");
 if(!$("copy_rc_done")){
  var b=document.createElement("button");b.type="button";b.id="copy_rc_done";b.className="btn alt";
  b.onclick=function(){copyText($("see").getAttribute("data-c"),this,t("copycode"))};
  $("see").parentNode.insertBefore(b,$("see"));
 }
 $("copy_rc_done").textContent=t("copycode");
};

/* مربع رفع الإيصال الكبير القابل للضغط بالكامل بالعربي والإنجليزي */
var rxDrop=null;
function updateRxDropLabel(){
 if(!rxDrop)return;
 var f=$("fl")&&$("fl").files&&$("fl").files[0];
 rxDrop.classList.toggle("has-file",!!f);
 rxDrop.querySelector(".rx-ico").textContent=f?"✓":"⇪";
 rxDrop.querySelector("b").textContent=f?fill(t("rxPicked"),{f:f.name}):t("rxTitle");
 rxDrop.querySelector("small").textContent=t("rxSub");
}
(function(){
 var fl=$("fl");if(!fl)return;
 var lbl=document.querySelector('label[for="fl"]');
 fl.classList.add("sr-file");
 rxDrop=document.createElement("label");
 rxDrop.setAttribute("for","fl");rxDrop.className="rx-drop";rxDrop.id="rx_drop";
 rxDrop.innerHTML='<span class="rx-ico" aria-hidden="true">⇪</span><b></b><small></small>';
 fl.parentNode.insertBefore(rxDrop,fl);
 if(lbl)lbl.style.marginBottom="2px";
 fl.addEventListener("change",updateRxDropLabel);
 ["dragenter","dragover"].forEach(function(ev){rxDrop.addEventListener(ev,function(e){e.preventDefault();rxDrop.classList.add("drag")})});
 ["dragleave","drop"].forEach(function(ev){rxDrop.addEventListener(ev,function(e){e.preventDefault();rxDrop.classList.remove("drag")})});
 rxDrop.addEventListener("drop",function(e){
  if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){
   try{fl.files=e.dataTransfer.files;fl.dispatchEvent(new Event("change"))}catch(x){}
  }
 });
 updateRxDropLabel();
})();

/* أزرار النسخ مع تأكيد «اتنسخ ✓» */
$("copy").onclick=function(){copyText(code,this,t("copy"))};
$("copyacc").onclick=function(){copyText(CONFIG.PAY[payIdx].account,this,t("copy"))};
if($("sk_c"))$("sk_c").onclick=function(){
 var accTxt=$("sk_n")?$("sk_n").textContent.trim():CONFIG.PAY[0].account;
 copyText(accTxt,this,t("copy"));
};

/* ===== ١) الشاشة الرئيسية + رحلة الكود في ٣ خطوات + زر نسخ الرابط + زر تبرع الآن للموبايل ===== */
function makeStepsHtml(){
 return'<ol class="csteps"><li><i>1</i><div><b>'+esc(t("cj1t"))+'</b><span>'+esc(t("cj1d"))+'</span></div></li>'+
  '<li><i>2</i><div><b>'+esc(t("cj2t"))+'</b><span>'+esc(t("cj2d"))+'</span></div></li>'+
  '<li><i>3</i><div><b>'+esc(t("cj3t"))+'</b><span>'+esc(t("cj3d"))+'</span></div></li></ol>';
}
(function(){
 var dcard=$("dcard"),gcard=document.querySelector(".gcard");
 if(dcard){
  var jBox=document.createElement("div");jBox.id="home_csteps";
  var tbox=dcard.querySelector(".tbox");
  if(tbox)dcard.insertBefore(jBox,tbox);else dcard.appendChild(jBox);
 }
 var donSec=$("donate");
 if(donSec){
  var jBox2=document.createElement("div");jBox2.id="don_csteps";jBox2.style.maxWidth="640px";
  var panel=donSec.querySelector(".panel");
  if(panel)donSec.insertBefore(jBox2,panel);
 }
 if(gcard){
  var at=document.createElement("div");at.id="sk_alltime";at.className="alltime-box";
  gcard.insertBefore(at,gcard.firstChild);
  var doEl=$("sk_do");
  if(doEl){
   var col=document.createElement("div");col.className="donut-col";
   doEl.parentNode.insertBefore(col,doEl);col.appendChild(doEl);
   var dl=document.createElement("span");dl.id="sk_plbl";dl.className="donut-lbl";col.appendChild(dl);
  }
  var fin=document.createElement("div");fin.id="sk_fin_wrap";
  var stuSec=$("stu");
  if(stuSec)gcard.insertBefore(fin,stuSec);else gcard.appendChild(fin);
  var diff=document.createElement("div");diff.id="sk_diff";diff.className="pct-diff";
  gcard.appendChild(diff);
 }
 var acts=document.querySelector(".ws .acts")||document.querySelector(".acts");
 if(acts&&!$("copylink")){
  var cl=document.createElement("button");cl.type="button";cl.id="copylink";cl.className="btn alt sm";
  cl.onclick=function(){copyText(BASE,this,t("copylink"))};
  acts.appendChild(cl);
 }
 var mb=document.createElement("div");mb.id="mob_cta";mb.className="mob-donate-bar";
 mb.innerHTML='<button type="button" id="mob_cta_btn"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z"/></svg><span id="mob_cta_txt"></span></button>';
 document.body.appendChild(mb);
 $("mob_cta_btn").onclick=function(){goTab("donate")};
})();

function getR1Total(){var v=(SET&&SET.r1tot!==undefined&&SET.r1tot!=="")?+SET.r1tot:(typeof HOME_R1TOT!=="undefined"?HOME_R1TOT:null);return v>0?v:36266540} /* صفر/فارغ من الإعدادات أو الكاش لا يلغي وارد الدورة الأولى */
function updateHomeCards(){
 var got=0,goal=0;A.forEach(function(x){got+=x.got;goal+=x.goal});
 if(!STATS_READY){if($("sk_alltime"))$("sk_alltime").innerHTML='<div><small>'+esc(t("alltime"))+'</small><strong aria-busy="true">…</strong></div>';if($("sk_fin_wrap"))$("sk_fin_wrap").innerHTML='<div class="fin-grid" aria-busy="true"><div><span>'+esc(t("cGoal"))+'</span><b>…</b></div><div><span>'+esc(t("cGot"))+'</span><b>…</b></div><div class="rem"><span>'+esc(t("cRem"))+'</span><b>…</b></div></div>';if($("home_csteps"))$("home_csteps").innerHTML=makeStepsHtml();if($("don_csteps"))$("don_csteps").innerHTML=makeStepsHtml();if($("mob_cta_txt"))$("mob_cta_txt").textContent=t("cta1");updateMobBar();return}
 var rem=Math.max(goal-got,0),p=goal?Math.min(100,Math.round(got/goal*1000)/10):0;
 var r1Tot=getR1Total(),allTime=r1Tot+got;
 if($("sk_alltime"))$("sk_alltime").innerHTML='<div><small>'+esc(t("alltime"))+'</small><strong>'+money(allTime)+'</strong></div>';
 if($("sk_plbl"))$("sk_plbl").textContent=t("pLbl");
 if($("sk_fin_wrap"))$("sk_fin_wrap").innerHTML='<div class="fin-grid"><div><span>'+esc(t("cGoal"))+'</span><b>'+money(goal)+'</b></div><div><span>'+esc(t("cGot"))+'</span><b>'+money(got)+'</b></div><div class="rem"><span>'+esc(t("cRem"))+'</span><b>'+money(rem)+'</b></div></div><div class="fin-bar"><i style="width:'+p+'%"></i></div>';
 if($("sk_diff"))$("sk_diff").innerHTML=t("pctDiff");
 if($("home_csteps"))$("home_csteps").innerHTML=makeStepsHtml();
 if($("don_csteps"))$("don_csteps").innerHTML=makeStepsHtml();
 if($("copylink")&&!$("copylink").classList.contains("copied-ok"))$("copylink").textContent=t("copylink");
 if($("mob_cta_txt"))$("mob_cta_txt").textContent=t("cta1");
 if($("needs"))$("needs").classList.toggle("empty-needs",!(CNT.needs&&CNT.needs.length));
 updateMobBar();
}
function updateMobBar(){
 var hideBar=(tabNow==="donate"||tabNow==="admin");
 if($("mob_cta"))$("mob_cta").classList.toggle("hide",hideBar);
 document.body.classList.toggle("in-donate-tab",hideBar);
}

/* ===== ٦) التتبع: صيغة الكود الحقيقية + منع البحث بكود فارغ ===== */
if($("q"))$("q").placeholder="SND-4K8P2M";
show=function(c){
 var raw=String(c==null?"":c).trim().toUpperCase();
 if(!raw){
  $("res").innerHTML='<div class="err">'+esc(t("emptyQ"))+'</div>';
  if($("q"))$("q").focus();
  return;
 }
 if(!CONFIG.API_URL){showO(raw);addTrackCopyBtn(raw);return}
 var goBtn=$("go");
 if(goBtn){goBtn.disabled=true;goBtn.textContent=t("searching")}
 api("lookup",{code:raw}).then(function(r){
  if(goBtn){goBtn.disabled=false;goBtn.textContent=t("find")}
  D=D.filter(function(x){return x.code!=raw});
  if(r&&r.ok&&r.row){cleanLedgerCountries([r.row]);D.push(r.row)}
  showO(raw);addTrackCopyBtn(raw);
 },function(){
  if(goBtn){goBtn.disabled=false;goBtn.textContent=t("find")}
  $("res").innerHTML='<div class="err">'+esc(t("net"))+'</div>';
 });
};
function addTrackCopyBtn(c){
 var kv=$("res")&&$("res").querySelector(".kv");
 if(!kv||kv.querySelector(".tk-copy"))return;
 var b=document.createElement("button");b.type="button";b.className="btn alt xs tk-copy";b.textContent=t("copycode");
 b.onclick=function(){copyText(c,this,t("copycode"))};
 kv.appendChild(b);
}

/* ===== ٦) الأثر: ملء الكرت + منع قفزة الصفحة عند تبديل العرض + تنظيف الدول ===== */
renderCharts=function(){
 CT=cleanCountries(CT);
 $("ctabs").innerHTML=t("ctabs").map(function(n,i){return'<button class="chip" type="button" data-t="'+i+'" aria-pressed="'+(i==ctab)+'">'+n+"</button>"}).join("");
 var tb=$("ctabs").querySelectorAll("button"),k;
 for(k=0;k<tb.length;k++)tb[k].onclick=function(){
  var y=window.scrollY,idx=+this.getAttribute("data-t");
  ctab=idx;renderCharts();
  window.scrollTo(0,y);
  var nb=$("ctabs").querySelector('[data-t="'+idx+'"]');if(nb&&nb.focus)try{nb.focus({preventScroll:true})}catch(e){}
 };
 var d=cd(),tot=d.reduce(function(a,x){return a+x.v},0)||1,h="",lg="";
 if(ctab==0){
  var R=72,L=2*Math.PI*R,off=0;
  h='<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="'+esc(t("ctabs")[0])+'"><g transform="rotate(-90 110 110)">';
  d.forEach(function(x,j){var l=x.v/tot*L;h+='<circle data-i="'+j+'" tabindex="0" cx="110" cy="110" r="'+R+'" fill="none" stroke="'+COL[j]+'" stroke-width="32" stroke-dasharray="'+Math.max(l-2,0)+" "+L+'" stroke-dashoffset="'+(-off)+'"/>';off+=l});
  h+='</g><text id="ctr" x="110" y="106" text-anchor="middle" class="cv"></text><text id="ctr2" x="110" y="128" text-anchor="middle" class="cl"></text></svg>';
  lg='<div class="leg">'+d.map(function(x,j){var pct=Math.round(x.v/tot*100);return'<button type="button" data-i="'+j+'"><i class="sw" style="background:'+COL[j]+'"></i><span><b>'+esc(x.n)+'</b><br><small style="color:var(--muted)">'+money(x.v)+'</small></span><b style="font-size:18px;color:var(--vtext)">'+pct+'%</b></button>'}).join("")+"</div>";
 }else if(ctab==1){
  var top=Math.max.apply(null,d.map(function(x){return x.v}).concat([0])),mx=top>0?top*1.15:1,W=720,bw=68,g=(W-6*bw)/7;
  h='<svg viewBox="0 0 '+W+' 245" class="bars" role="img" aria-label="'+esc(t("ctabs")[1])+'">';
  [0,1,2,3].forEach(function(q){var yy=202-q/3*164;h+='<line x1="12" x2="'+(W-12)+'" y1="'+yy+'" y2="'+yy+'" stroke="var(--line)"/>'});
  d.forEach(function(x,j){var bh=Math.max(4,x.v/mx*164),p=lang=="ar"?5-j:j,xx=g+p*(bw+g);
   h+='<rect data-i="'+j+'" tabindex="0" x="'+xx+'" y="'+(202-bh)+'" width="'+bw+'" height="'+bh+'" rx="8" fill="'+COL[j%2?1:0]+'"/>'+
      '<text x="'+(xx+bw/2)+'" y="'+(194-bh)+'" text-anchor="middle" class="cl" style="font-weight:700;fill:var(--ink)">'+fmt(x.v)+'</text>'+
      '<text x="'+(xx+bw/2)+'" y="224" text-anchor="middle" class="cl" style="font-size:12px">'+esc(x.n)+'</text>';
  });
  h+="</svg>";
 }else{
  if(!d.length){
   h='<p class="note" style="margin:auto;text-align:center;width:100%">'+esc(t("noCtry"))+'</p>';
  }else{
   var mv=Math.max.apply(null,d.map(function(x){return x.v}).concat([1]));
   h='<div class="hbs">'+d.map(function(x,j){var pct=Math.round(x.v/tot*100);return'<button class="hb" type="button" data-i="'+j+'"><span>'+esc(x.n)+'</span><span class="tr"><i style="width:'+Math.round(x.v/mv*100)+"%;background:"+COL[j%5]+'"></i></span><b style="width:7.2em">'+fmt(x.v)+' ('+pct+'%)</b></button>'}).join("")+"</div>";
  }
 }
 $("cbox").innerHTML='<div class="cwrap">'+h+lg+"</div>";
 var els=$("cbox").querySelectorAll("[data-i]");
 for(k=0;k<els.length;k++)els[k].onmouseenter=els[k].onfocus=els[k].onclick=function(){var idx=+this.getAttribute("data-i");if(cd()[idx])sel(idx)};
 $("tip").textContent=t("tipdef");
 if($("ctr")){$("ctr").textContent=fmt(tot);$("ctr2").textContent=t("total")}
};
var _renderR1_0=renderRound1;
renderRound1=function(){
 var y=window.scrollY;_renderR1_0();
 var tb=$("r1t").querySelectorAll("button");
 for(var k=0;k<tb.length;k++)tb[k].onclick=function(){
  var sy=window.scrollY,idx=+this.getAttribute("data-i");
  r1tab=idx;renderRound1();window.scrollTo(0,sy);
  var nb=$("r1t").querySelector('[data-i="'+idx+'"]');if(nb&&nb.focus)try{nb.focus({preventScroll:true})}catch(e){}
 };
 window.scrollTo(0,y);
};
function isTestLedgerEntry(d){var hay=[d&&d.code,d&&d.ini,d&&d.name,d&&d.email].join(" ").toLowerCase();return /(^|[^a-z])(test|demo|testing)([^a-z]|$)|تجريب|اختبار/.test(hay)}
renderLedger=function(){
 cleanLedgerCountries(D);
 D=D.filter(function(d){return !isTestLedgerEntry(d)}); /* إخفاء القيود التجريبية المعرّفة صراحة فقط */
 $("lhead").innerHTML="<tr>"+t("cols").map(function(c){return"<th>"+c+"</th>"}).join("")+"</tr>";
 $("lbody").innerHTML=D.map(function(d){var co=(C[d.c]&&C[d.c][lang])||"—";return'<tr><td class="l">'+esc(d.code)+'</td><td class="l">'+esc(d.ini)+"</td><td>"+esc(co)+"</td><td>"+money(d.amt)+"</td><td>"+badge(d.st)+"</td></tr>"}).join("");
};

/* ===== ٦) الأخبار: زر «اقرأ المزيد» بدل القص في منتصف الجملة ===== */
var openNews={};
function smartExcerpt(txt,limit){
 var s=String(txt||"").trim();
 if(s.length<=limit)return{short:s,more:false};
 var cut=s.slice(0,limit+40);
 var pIdx=Math.max(cut.lastIndexOf("."),cut.lastIndexOf("۔"),cut.lastIndexOf("\n"),cut.lastIndexOf("!"));
 if(pIdx>=Math.floor(limit*0.58))return{short:cut.slice(0,pIdx+1).trim(),more:true};
 var sp=s.lastIndexOf(" ",limit);
 if(sp<50)sp=limit;
 return{short:s.slice(0,sp).trim()+"…",more:true};
}
renderNews=function(){
 var n=CNT.news||[];
 $("newslist").innerHTML=n.length?n.map(function(x,idx){
  var id=String(x.id||idx),isOpen=!!openNews[id],ex=smartExcerpt(x.text,230);
  var bodyTxt=isOpen||!ex.more?x.text:ex.short;
  return'<article class="nitem">'+(okImg(x.image)?'<img src="'+esc(optImgUrl(x.image,480))+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">':"")+
   '<div><small>'+fmtNewsDate(x.date)+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(bodyTxt).replace(/\n/g,"<br>")+'</p>'+
   (ex.more?'<button type="button" class="nmore" data-nid="'+esc(id)+'">'+esc(t(isOpen?"readLess":"readMore"))+'</button>':"")+'</div></article>';
 }).join(""):'<p class="note">'+esc(t("nonews"))+"</p>";
 var bs=$("newslist").querySelectorAll(".nmore");
 for(var i=0;i<bs.length;i++)bs[i].onclick=function(){var id=this.getAttribute("data-nid");openNews[id]=!openNews[id];renderNews()};
};

/* ===== ٤ و ٥) اللجنة المنظمة + إصلاح البيانات + الهرم + البحث + لوحة الإدارة المحدثة ===== */
var COMMS=[
 {id:"lead",ar:"رئاسة اللجنة المنظمة",en:"Organizing Committee Leadership"},
 {id:"fin_ext",ar:"لجنة الشؤون المالية والعلاقات الخارجية",en:"Finance & External Relations Committee"},
 {id:"scr",ar:"لجنة الحصر والتوثيق",en:"Screening & Documentation Committee"},
 {id:"med",ar:"اللجنة الإعلامية",en:"Media Committee"},
 {id:"fin",ar:"اللجنة المالية",en:"Finance Committee"},
 {id:"ext",ar:"لجنة العلاقات الخارجية",en:"External Relations Committee"}
];
function commLabel(cid){for(var i=0;i<COMMS.length;i++)if(COMMS[i].id===cid)return COMMS[i][lang];return cid}
function normAr(s){
 return String(s||"").trim()
  .replace(/[\u064B-\u065F\u0670\u0640]/g,"")
  .replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/\s+/g," ").toLowerCase();
}
function optImgUrl(u,w){
 if(!okImg(u))return"";
 if(u.indexOf("https://drive.google.com/thumbnail?")===0)return u.replace(/&sz=w\d+/,"")+"&sz=w"+(w||240);
 return u;
}
function getComMeta(){
 var raw=SET&&SET.comMeta;
 if(typeof raw==="string"){try{raw=JSON.parse(raw)}catch(x){raw=null}}
 var server=(raw&&typeof raw==="object"&&!Array.isArray(raw))?raw:{};
 /* saveSettings may not round-trip nested comMeta through the sheet backend,
    so a fresh reload can lose ord. Fall back to the last ord saved in this
    browser (server values always win); heads render first regardless. */
 var cached=lsGet("sanad-com-meta-v1");
 if(cached&&typeof cached==="object"&&!Array.isArray(cached)){
  var merged={};
  Object.keys(server).forEach(function(k){merged[k]=Object.assign({},server[k])});
  Object.keys(cached).forEach(function(k){
   var co=cached[k]&&cached[k].ord;
   if(co===undefined||co==="")return;
   if(!merged[k])merged[k]={ord:co};
   else if(merged[k].ord===undefined||merged[k].ord==="")merged[k].ord=co;
  });
  return merged;
 }
 return server;
}
function cacheComMeta(meta){lsSet("sanad-com-meta-v1",meta||{})}
function posRank(m){var rk={pres:0,vp:1,fnd:2,sup:2,head:0,vhead:1,mem:2,rep:3};return rk[m._pos]!==undefined?rk[m._pos]:2}
function comSort(a,b){return(a._tier-b._tier)||(posRank(a)-posRank(b))||(a._ord-b._ord)||(a._idx-b._idx)}

function getNormalizedCommittee(){
 var raw=(CNT.committee||[]).map(function(m){return Object.assign({},m)});if(raw.length&&!raw.some(function(m){return normAr(m.name).indexOf("اسراء عثمان")>=0}))raw.push({id:"SND-2-033",round:2,name:"إسراء عثمان محمد عبد الحفيظ - دفعة ٢٥",role:"عضو اللجنة الإعلامية",photo:"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><rect width='240' height='240' fill='%2367439f'/><text x='120' y='155' font-size='110' fill='white' text-anchor='middle' font-family='sans-serif'>إ</text></svg>"});
 var meta=getComMeta();
 var r1Photos={};
 raw.forEach(function(m){
  if(+m.round===1&&okImg(m.photo)){
   var nm=normAr(m.name);
   if(nm.indexOf("رافه عادل")>=0)r1Photos.rafa=m.photo;
   if(nm.indexOf("شقيقه")>=0||nm.indexOf("شقيفه")>=0)r1Photos.shaqifa=m.photo;
  }
 });
 return raw.map(function(m,idx){
  var nm=normAr(m.name),rl=String(m.role||"").trim();
  /* ١. حذف لجنة الخريجين من منصب آلاء محمد */
  if(nm.indexOf("الاء محمد")>=0&&rl.indexOf("الخريجين")>=0){
   rl=rl.replace(/\s*و?\s*عضو\s+لجن[ةه]\s+الخريجين/g,"").replace(/\s*و?\s*لجن[ةه]\s+الخريجين/g,"").trim()||"عضو لجنة الحصر";
  }
  /* قبس غاندي: عضو اللجنة الإعلامية فقط */
  if(nm.indexOf("قبس غاندي")>=0){rl="عضو اللجنة الإعلامية";m._comm="med";m._pos="mem"}
  /* تصحيح إملاء شقيفة في أي دورة */
  if(m.name)m.name=String(m.name).replace(/شقيقة/g,"شقيفة");
  m.role=rl;
  /* ٢. توحيد صورتي رأفة عادل ومحمد شقيفة في الدورة الثانية مع صور الدورة الأولى */
  if(+m.round===2){
   if(nm.indexOf("رافه عادل")>=0&&r1Photos.rafa)m.photo=r1Photos.rafa;
   if((nm.indexOf("شقيقه")>=0||nm.indexOf("شقيفه")>=0)&&r1Photos.shaqifa)m.photo=r1Photos.shaqifa;
  }
  /* ٣. قص أقرب للوجه تلقائياً لشذى وأحمد أنور إلى حين رفع صورة مقصوصة جديدة */
  var isShaza=nm.indexOf("شذي")>=0||nm.indexOf("شذى")>=0;
  var isAnwar=nm.indexOf("احمد انور")>=0;
  m._faceZoom=(isShaza||isAnwar)&&String(m.photo||"").indexOf("data:image/")!==0;
  var ov=meta[m.id];
  if(ov){
   if(ov.round)m.round=+ov.round;
   if(ov.name)m.name=ov.name;
   if(ov.role!==undefined&&ov.role!=="")m.role=ov.role;
   if(ov.photoUrl){m.photo=ov.photoUrl;if(ov.cropped)m._faceZoom=false}
   if(ov.cropped)m._faceZoom=false;
   if(ov.comm)m._comm=ov.comm;
   if(ov.pos)m._pos=ov.pos;
   if(ov.det!==undefined)m._det=ov.det;
   if(ov.ord!==undefined&&ov.ord!==""&&!isNaN(+ov.ord)){m._ord=+ov.ord;m._customOrd=true}
  }
  if(nm.indexOf("قبس غاندي")>=0){m.role="عضو اللجنة الإعلامية";m._comm="med";m._pos="mem"}
  /* رؤساء لجان الدورة الثانية: أول قسمهم دائماً، مهما كان ord/comMeta المحفوظ أو غاب بعد إعادة التحميل */
  if(+m.round===2){
   if(nm.indexOf("محمد ادم")>=0){m._comm="fin_ext";m._pos="head";if(normAr(m.role).indexOf("رئيس")<0)m.role="رئيس لجنة الشؤون المالية والعلاقات الخارجية"}
   else if(nm.indexOf("دعاء")>=0&&nm.indexOf("زبال")>=0){m._comm="scr";m._pos="head";if(normAr(m.role).indexOf("رئيس")<0)m.role="ممثلة الدفعة ٢٠ ورئيسة لجنة الحصر"}
   else if(nm.indexOf("رافه عادل")>=0){m._comm="med";m._pos="head";if(normAr(m.role).indexOf("رئيس")<0)m.role="رئيس اللجنة الإعلامية"}
  }
  m._idx=idx;
  var cl=classifyMember(m);
  m._tier=cl.tier;m._sub=cl.sub;m._comm=cl.comm;m._pos=cl.pos;
  if(m._ord===undefined||isNaN(m._ord))m._ord=cl.tier*1000+cl.sub*100+idx;
  return m;
 });
}

function classifyMember(m){
 var rl=normAr(m.role),comm=m._comm||"",pos=m._pos||"";
 if(!comm){
  if(rl.indexOf("اللجنه المنظمه")>=0||rl.indexOf("موسس")>=0||rl.indexOf("مشرف")>=0)comm="lead";
  else if(rl.indexOf("الماليه")>=0&&rl.indexOf("الخارجيه")>=0)comm="fin_ext";
  else if(rl.indexOf("الماليه")>=0||rl.indexOf("امين المال")>=0)comm=+m.round===1?"fin":"fin_ext";
  else if(rl.indexOf("العلاقات الخارجيه")>=0)comm=+m.round===1?"ext":"fin_ext";
  else if(rl.indexOf("الاعلاميه")>=0&&rl.indexOf("الحصر")<0)comm="med";
  else if(rl.indexOf("الحصر")>=0||rl.indexOf("التوثيق")>=0||rl.indexOf("ممثل")>=0)comm="scr";
  else if(rl.indexOf("اعلام")>=0)comm="med";
  else comm="scr";
 }
 if(comm==="lead"){
  if(pos==="vp"||rl.indexOf("نائب")>=0)return{tier:1,sub:2,comm:"lead",pos:"vp"};
  if(pos==="sup"||pos==="fnd"||rl.indexOf("موسس")>=0||rl.indexOf("مشرف")>=0)return{tier:1,sub:3,comm:"lead",pos:rl.indexOf("موسس")>=0?"fnd":"sup"};
  return{tier:1,sub:1,comm:"lead",pos:"pres"};
 }
 var cOrder={fin_ext:1,fin:2,ext:3,scr:4,med:5}[comm]||6;
 if(pos==="head"||((rl.indexOf("رئيس")>=0||rl.indexOf("head")>=0)&&rl.indexOf("نائب")<0&&rl.indexOf("vice")<0))return{tier:2,sub:cOrder,comm:comm,pos:"head"};
 if(pos==="vhead"||rl.indexOf("نائب")>=0)return{tier:3,sub:cOrder*10+1,comm:comm,pos:"vhead"};
 if(pos==="rep"||rl.indexOf("ممثل")>=0)return{tier:3,sub:cOrder*10+3,comm:comm,pos:"rep"};
 return{tier:3,sub:cOrder*10+2,comm:comm,pos:"mem"};
}

var comQuery="",openRounds={2:true};
(function(){
 var sec=$("committee"),cl=$("comlist");if(!sec||!cl)return;
 var sb=document.createElement("div");sb.className="com-search";
 sb.innerHTML='<input id="com_q" type="search"><button type="button" id="com_q_clr" class="hide" aria-label="Clear">×</button>';
 sec.insertBefore(sb,cl);
 $("com_q").oninput=function(){comQuery=this.value;this.nextElementSibling.classList.toggle("hide",!comQuery);renderCom()};
 $("com_q_clr").onclick=function(){$("com_q").value="";comQuery="";this.classList.add("hide");renderCom();$("com_q").focus()};
})();

function renderMemCard(m){
 var url=optImgUrl(m.photo,240);
 var ini=esc(String(m.name||"?").trim().charAt(0)),fb=' onerror="var s=document.createElement(\'span\');s.className=\'av\';s.textContent=\''+ini+'\';(this.closest(\'.img-w\')||this).replaceWith(s)"';
 var ph=url?(m._faceZoom?'<span class="img-w"><img src="'+esc(url)+'" alt="'+esc(m.name)+'" loading="lazy" decoding="async" width="96" height="96"'+fb+'></span>':'<img src="'+esc(url)+'" alt="'+esc(m.name)+'" loading="lazy" decoding="async" width="96" height="96"'+fb+'>'):'<span class="av">'+ini+"</span>";
 return'<div class="mem'+(m._faceZoom?" face-zoom":"")+'">'+ph+"<b>"+esc(m.name)+"</b>"+(m.role?"<span>"+esc(m.role)+"</span>":"")+"</div>";
}

renderCom=function(){
 if($("com_q"))$("com_q").placeholder=t("comSearchPh");
 var all=getNormalizedCommittee(),q=normAr(comQuery);
 if(!all.length){$("comlist").innerHTML='<p class="note">'+esc(t("nocom"))+"</p>";return}
 var filtered=q?all.filter(function(m){return normAr(m.name+" "+m.role+" "+commLabel(m._comm)).indexOf(q)>=0}):all;
 if(!filtered.length){$("comlist").innerHTML='<p class="note">'+esc(t("comNoMatch"))+"</p>";return}
 var byR={};filtered.forEach(function(m){(byR[m.round]=byR[m.round]||[]).push(m)});
 var rs=Object.keys(byR).map(Number).sort(function(a,b){return b-a});
 $("comlist").innerHTML=rs.map(function(r){
  var list=byR[r].slice().sort(comSort);
  var lead=list.filter(function(m){return m._tier===1});
  /* الرئيس داخل قسم لجنته وأوله دائماً (tier/posRank قبل ord)، لا قسم منفصل */
  var rest=list.filter(function(m){return m._tier>=2});
  var groups={},gOrder=["fin_ext","fin","ext","scr","med"];
  rest.forEach(function(m){(groups[m._comm]=groups[m._comm]||[]).push(m)});
  var bodyHtml="";
  if(lead.length)bodyHtml+='<div class="pyr-tier"><div class="pyr-title"><span>'+esc(t("tierLead"))+'</span></div><div class="mgrid top-lead">'+lead.map(renderMemCard).join("")+"</div></div>";
  gOrder.forEach(function(cid){
   if(!groups[cid]||!groups[cid].length)return;
   groups[cid].sort(comSort);
   bodyHtml+='<div class="pyr-tier"><div class="pyr-title"><span>'+esc(commLabel(cid))+'</span><small>'+groups[cid].length+'</small></div><div class="mgrid">'+groups[cid].map(renderMemCard).join("")+"</div></div>";
  });
  var isOpen=q?true:(r===2?openRounds[2]!==false:!!openRounds[r]);
  return'<details class="round-acc" data-r="'+r+'"'+(isOpen?" open":"")+'><summary><span>'+esc(fill(t("round"),{o:ordTxt(r)}))+' <span class="round-cnt">'+list.length+'</span></span></summary><div class="round-body">'+bodyHtml+"</div></details>";
 }).join("");
 var dets=$("comlist").querySelectorAll("details.round-acc");
 for(var i=0;i<dets.length;i++)dets[i].addEventListener("toggle",function(){if(!q)openRounds[+this.getAttribute("data-r")]=this.open});
};

/* ===== ٥) لوحة الإدارة: تعديل عضو، ترتيب رقمي، رفع/خفض، قص الوجه، فلترة وبحث ===== */
var editMid=null,editOrigRole="",roleDirty=false,cropImg=null,r1OverrideUrl="",admQ="",admR="",admC="",admNewsQ="",admNeedQ="";
function buildRoleText(comm,pos,det){
 var d=String(det||"").trim();
 if(comm==="lead"){
  if(pos==="vp")return"نائب رئيس اللجنة المنظمة";
  if(pos==="sup")return"مشرف المبادرة";
  if(pos==="fnd")return"مؤسسة المبادرة";
  return"رئيس اللجنة المنظمة";
 }
 var cname={fin_ext:"لجنة الشؤون المالية والعلاقات الخارجية",scr:"لجنة الحصر والتوثيق",med:"اللجنة الإعلامية",fin:"اللجنة المالية",ext:"لجنة العلاقات الخارجية"}[comm]||"اللجنة";
 if(pos==="head")return"رئيس "+cname;
 if(pos==="vhead")return"نائب رئيس "+cname;
 if(pos==="rep")return d?(d.indexOf("ممثل")===0?d:"ممثل "+d):"ممثل دفعة - "+cname;
 return"عضو "+cname+(d?" ("+d+")":"");
}

(function(){
 var cmPanel=$("cm_r")&&$("cm_r").closest(".panel");
 if(!cmPanel)return;
 var h3=cmPanel.querySelector("h3");if(h3)h3.id="cm_form_h";
 var rLbl=cmPanel.querySelector('label[for="cm_r"]'),rIn=$("cm_r");
 rIn.value="2";
 var topGrid=document.createElement("div");topGrid.className="adm-grid2";
 var col1=document.createElement("div"),col2=document.createElement("div");
 rLbl.parentNode.insertBefore(topGrid,rLbl);
 col1.appendChild(rLbl);col1.appendChild(rIn);rIn.style.maxWidth="none";
 col2.innerHTML='<label for="cm_ord" data-i18n="cOrdLbl"></label><input id="cm_ord" type="number" min="1" inputmode="numeric" style="direction:ltr">';
 topGrid.appendChild(col1);topGrid.appendChild(col2);

 var oLbl=cmPanel.querySelector('label[for="cm_o"]'),oIn=$("cm_o");
 oLbl.classList.add("hide");oIn.classList.add("hide");
 var roleWrap=document.createElement("div");
 roleWrap.innerHTML='<div class="adm-grid2"><div><label for="cm_comm" data-i18n="cCommLbl"></label><select id="cm_comm"></select></div><div><label for="cm_pos" data-i18n="cPosLbl"></label><select id="cm_pos"></select></div></div>'+
  '<div id="cm_det_box"><label for="cm_det" data-i18n="cDetLbl"></label><input id="cm_det" maxlength="60"></div>';
 oIn.parentNode.insertBefore(roleWrap,oIn);

 var fIn=$("cm_f");
 var curPh=document.createElement("div");curPh.id="cm_cur_ph";curPh.className="cur-ph-box hide";
 fIn.insertAdjacentElement("afterend",curPh);

 var cropDiv=document.createElement("div");cropDiv.id="cm_crop_box";cropDiv.className="crop-box hide";
 cropDiv.innerHTML='<canvas id="cm_prev" width="240" height="240"></canvas><div class="crop-ctrls">'+
  '<div class="row" style="margin:0 0 6px"><button type="button" class="btn alt xs" id="cm_face_btn" data-i18n="cFaceBtn"></button></div>'+
  '<label for="cm_zoom" data-i18n="cZoom"></label><input id="cm_zoom" type="range" min="1" max="2.8" step="0.05" value="1.35">'+
  '<label for="cm_pany" data-i18n="cPanY"></label><input id="cm_pany" type="range" min="-0.45" max="0.45" step="0.02" value="0.08">'+
  '<label for="cm_panx" data-i18n="cPanX"></label><input id="cm_panx" type="range" min="-0.45" max="0.45" step="0.02" value="0">'+
  '</div>';
 curPh.insertAdjacentElement("afterend",cropDiv);

 var r1BtnWrap=document.createElement("div");r1BtnWrap.style.marginTop="8px";
 r1BtnWrap.innerHTML='<button type="button" class="btn alt xs hide" id="cm_use_r1_top" data-i18n="cUseR1"></button> <span id="cm_r1_note" class="note" style="font-size:12.5px"></span>';
 cropDiv.insertAdjacentElement("afterend",r1BtnWrap);

 var cancelBtn=document.createElement("button");cancelBtn.type="button";cancelBtn.id="cm_cancel";cancelBtn.className="btn alt hide";cancelBtn.setAttribute("data-i18n","cCancel");
 $("cmgo").insertAdjacentElement("afterend",cancelBtn);

 var flt=document.createElement("div");flt.className="adm-filters";
 flt.innerHTML='<input id="adm_cm_q" type="search"><select id="adm_cm_r"></select><select id="adm_cm_c"></select>';
 $("cmlist").parentNode.insertBefore(flt,$("cmlist"));

 if($("nwlist")){
  var nwf=document.createElement("div");nwf.className="adm-subsearch";
  nwf.innerHTML='<input id="adm_nw_q" type="search">';
  $("nwlist").parentNode.insertBefore(nwf,$("nwlist"));
 }
 if($("ndlist")){
  var ndf=document.createElement("div");ndf.className="adm-subsearch";
  ndf.innerHTML='<input id="adm_nd_q" type="search">';
  $("ndlist").parentNode.insertBefore(ndf,$("ndlist"));
 }

 var stWait=$("st_wait");
 if(stWait){
  var r1Wrap=document.createElement("div");
  r1Wrap.innerHTML='<label for="st_r1tot" data-i18n="stR1Tot"></label><input id="st_r1tot" type="number" min="0" inputmode="numeric" style="direction:ltr;max-width:240px">';
  stWait.insertAdjacentElement("afterend",r1Wrap);
 }
 var stSaveRow=$("stsave")&&$("stsave").parentNode;
 if(stSaveRow){
  var ogBtn=document.createElement("button");ogBtn.type="button";ogBtn.id="dl_og_btn";ogBtn.className="btn alt";ogBtn.setAttribute("data-i18n","dlOgBtn");
  stSaveRow.appendChild(ogBtn);
  ogBtn.onclick=downloadOgImage;
 }
})();

function populateCommDropdowns(){
 var cs=$("cm_comm"),ps=$("cm_pos");if(!cs||!ps)return;
 var curC=cs.value||"scr",curP=ps.value;
 cs.innerHTML=COMMS.map(function(c){return'<option value="'+c.id+'">'+esc(c[lang])+"</option>"}).join("");
 cs.value=curC;
 var opts=cs.value==="lead"?
  [["pres","رئيس اللجنة المنظمة","Organizing Committee President"],["vp","نائب رئيس اللجنة المنظمة","Vice President"],["sup","مشرف المبادرة","Initiative Supervisor"],["fnd","مؤسسة المبادرة","Initiative Founder"]]:
  [["head","رئيس اللجنة","Committee Head"],["vhead","نائب رئيس اللجنة","Committee Vice Head"],["mem","عضو اللجنة","Committee Member"],["rep","ممثل دفعة / مركز","Batch / Center Representative"]];
 ps.innerHTML=opts.map(function(o){return'<option value="'+o[0]+'">'+esc(lang=="ar"?o[1]:o[2])+"</option>"}).join("");
 if(curP&&opts.some(function(o){return o[0]===curP}))ps.value=curP;
 syncRoleInput();
}
function syncRoleInput(){
 if(!$("cm_comm")||!$("cm_o"))return;
 if(editMid&&!roleDirty&&editOrigRole&&editOrigRole.indexOf("الخريجين")<0&&!(editOrigRole.indexOf("الحصر")>=0&&editOrigRole.indexOf("الإعلامية")>=0)){$("cm_o").value=editOrigRole;return}
 $("cm_o").value=buildRoleText($("cm_comm").value,$("cm_pos").value,$("cm_det").value);
}
if($("cm_comm"))$("cm_comm").onchange=function(){roleDirty=true;populateCommDropdowns()};
if($("cm_pos"))$("cm_pos").onchange=function(){roleDirty=true;syncRoleInput()};
if($("cm_det"))$("cm_det").oninput=function(){roleDirty=true;syncRoleInput()};

function drawCropPreview(){
 var cv=$("cm_prev");if(!cv||!cropImg)return;
 var ctx=cv.getContext("2d"),W=240,H=240;
 ctx.fillStyle="#fbe6ee";ctx.fillRect(0,0,W,H);
 var iw=cropImg.naturalWidth||cropImg.width,ih=cropImg.naturalHeight||cropImg.height;
 var z=+($("cm_zoom").value||1.35),px=+($("cm_panx").value||0),py=+($("cm_pany").value||0);
 var base=Math.max(W/iw,H/ih)*z,dw=iw*base,dh=ih*base;
 var dx=(W-dw)/2+px*dw*0.5,dy=(H-dh)/2+py*dh*0.5;
 ctx.drawImage(cropImg,dx,dy,dw,dh);
}
function getCroppedMemberData(){
 if(!cropImg)return null;
 drawCropPreview();
 return{name:"member.jpg",type:"image/jpeg",data:$("cm_prev").toDataURL("image/jpeg",0.78).split(",")[1]};
}
if($("cm_f")){
 $("cm_f").onchange=function(){
  var f=this.files&&this.files[0];
  if(!f){cropImg=null;$("cm_crop_box").classList.add("hide");return}
  r1OverrideUrl="";$("cm_r1_note").textContent="";$("cm_cur_ph").classList.add("hide");
  var r=new FileReader();
  r.onload=function(){
   var im=new Image();
   im.onload=function(){cropImg=im;$("cm_zoom").value="1.35";$("cm_pany").value="0.08";$("cm_panx").value="0";$("cm_crop_box").classList.remove("hide");drawCropPreview()};
   im.src=r.result;
  };
  r.readAsDataURL(f);
 };
 ["cm_zoom","cm_pany","cm_panx"].forEach(function(id){if($(id))$(id).oninput=drawCropPreview});
 if($("cm_face_btn"))$("cm_face_btn").onclick=function(){$("cm_zoom").value="1.65";$("cm_pany").value="0.16";$("cm_panx").value="0";drawCropPreview()};
}

function findR1PhotoByName(name){
 var target=normAr(name).split("-")[0].trim();
 if(target.length<4)return"";
 var list=CNT.committee||[];
 for(var i=0;i<list.length;i++){
  if(+list[i].round===1&&okImg(list[i].photo)){
   var n1=normAr(list[i].name).split("-")[0].trim();
   if(n1===target||n1.indexOf(target)===0||target.indexOf(n1)===0)return list[i].photo;
  }
 }
 return"";
}
function checkR1Match(){
 var btn=$("cm_use_r1_top");if(!btn)return;
 var u=+$("cm_r").value!==1?findR1PhotoByName($("cm_n").value):"";
 btn.classList.toggle("hide",!u);
 btn.onclick=function(){r1OverrideUrl=u;cropImg=null;$("cm_f").value="";$("cm_crop_box").classList.add("hide");$("cm_r1_note").textContent="✓ "+(lang=="ar"?"سيتم استخدام صورة الدورة الأولى":"Round 1 photo selected")};
}
if($("cm_n"))$("cm_n").addEventListener("input",checkR1Match);
if($("cm_r"))$("cm_r").addEventListener("input",checkR1Match);

function resetCmForm(){
 editMid=null;editOrigRole="";roleDirty=false;cropImg=null;r1OverrideUrl="";
 $("cm_n").value="";$("cm_det").value="";$("cm_ord").value="";$("cm_f").value="";$("cm_o").value="";
 if($("cm_cur_ph"))$("cm_cur_ph").innerHTML="";
 if($("cm_zoom"))$("cm_zoom").value="1.35";if($("cm_pany"))$("cm_pany").value="0.08";if($("cm_panx"))$("cm_panx").value="0";
 var _cv=$("cm_prev");if(_cv){var _ctx=_cv.getContext("2d");_ctx.clearRect(0,0,_cv.width,_cv.height)}
 $("cm_r1_note").textContent="";$("cm_crop_box").classList.add("hide");$("cm_cur_ph").classList.add("hide");$("cm_use_r1_top").classList.add("hide");
 $("cm_cancel").classList.add("hide");
 $("cm_form_h").textContent=t("adcom");$("cmgo").textContent=t("cadd");
 populateCommDropdowns();
}
if($("cm_cancel"))$("cm_cancel").onclick=resetCmForm;

function startEditMember(m){
 editMid=m.id;editOrigRole=m.role||"";roleDirty=false;cropImg=null;r1OverrideUrl="";
 $("cm_f").value="";$("cm_crop_box").classList.add("hide");
 $("cm_r").value=m.round;
 $("cm_n").value=m.name;
 populateCommDropdowns();
 $("cm_comm").value=m._comm||"scr";
 populateCommDropdowns();
 $("cm_pos").value=m._pos||"mem";
 var detVal=m._det||"";
 if(!detVal&&m._pos==="rep")detVal=String(m.role||"").replace(/^ممثل\s+/,"").trim();
 $("cm_det").value=detVal;
 $("cm_ord").value=(m._dispOrd!==undefined?m._dispOrd:(m._customOrd?m._ord:""));
 syncRoleInput();
 $("cm_r1_note").textContent="";
 var curUrl=optImgUrl(m.photo,160);
 if(curUrl){$("cm_cur_ph").innerHTML='<img src="'+esc(curUrl)+'" alt=""><span>'+esc(t("cCurPh"))+'</span>';$("cm_cur_ph").classList.remove("hide")}
 else $("cm_cur_ph").classList.add("hide");
 checkR1Match();
 $("cm_form_h").textContent=(lang=="ar"?"تعديل بيانات العضو: ":"Edit member: ")+m.name;
 $("cmgo").textContent=t("cSaveEdit");
 $("cm_cancel").classList.remove("hide");
 $("cm_form_h").scrollIntoView({behavior:"smooth",block:"center"});
}

$("cmgo").onclick=function(){
 var r=+$("cm_r").value,n=$("cm_n").value.trim();
 if(!(r>=1)||!n){aerr("cmerr","cbad");return}
 $("cmerr").classList.add("hide");
 syncRoleInput();
 var roleTxt=$("cm_o").value.trim(),comm=$("cm_comm").value,pos=$("cm_pos").value,det=$("cm_det").value.trim();
 var ordVal=$("cm_ord").value!==""?+$("cm_ord").value:"";
 var imgObj=getCroppedMemberData();
 var btn=this;btn.disabled=true;

 function saveMetaFor(targetId,extra){
  var meta=Object.assign({},getComMeta());
  meta[targetId]=Object.assign({},meta[targetId]||{},extra);
  var nextSet=Object.assign({},SET,{comMeta:meta});
  cacheComMeta(meta);
  return cApi("saveSettings",{key:adkey,settings:nextSet}).then(function(){SET=nextSet});
 }

 if(editMid&&!imgObj){
  var ov={round:r,name:n,role:roleTxt,comm:comm,pos:pos,det:det,ord:ordVal};
  if(r1OverrideUrl)ov.photoUrl=r1OverrideUrl;
  saveMetaFor(editMid,ov).then(function(){btn.disabled=false;resetCmForm();loadContent()},function(){btn.disabled=false;aerr("cmerr","netfail")});
  return;
 }

 var oldId=editMid;
 var beforeIds={};(CNT.committee||[]).forEach(function(x){beforeIds[x.id]=1});
 cApi("addMember",{key:adkey,round:r,name:n,role:roleTxt,photo:imgObj}).then(function(res){
  if(!(res&&res.ok)){btn.disabled=false;aerr("cmerr","netfail");return}
  var cleanup=oldId?cApi("deleteMember",{key:adkey,id:oldId}):Promise.resolve();
  cleanup.then(function(){return cApi("content")}).then(function(cr){
   if(cr&&cr.ok){
    CNT={news:cr.news||[],committee:cr.committee||[],needs:cr.needs||[]};
    var newRow=(CNT.committee||[]).filter(function(x){return!beforeIds[x.id]&&x.name===n})[0];
    var meta=Object.assign({},getComMeta());
    if(oldId)delete meta[oldId];
    if(newRow){
     var entry={round:r,name:n,role:roleTxt,comm:comm,pos:pos,det:det,ord:ordVal,cropped:!!imgObj};
     if(!imgObj&&r1OverrideUrl)entry.photoUrl=r1OverrideUrl;
     meta[newRow.id]=entry;
    }
    var nextSet=Object.assign({},SET,{comMeta:meta});
    cacheComMeta(meta);
    return cApi("saveSettings",{key:adkey,settings:nextSet}).then(function(){SET=nextSet});
   }
  }).then(function(){btn.disabled=false;resetCmForm();loadContent()},function(){btn.disabled=false;resetCmForm();loadContent()});
 },function(){btn.disabled=false;aerr("cmerr","netfail")});
};

function setDirectOrder(mid,val){
 var meta=Object.assign({},getComMeta());
 meta[mid]=Object.assign({},meta[mid]||{},{ord:val===""?"":+val});
 var nextSet=Object.assign({},SET,{comMeta:meta});
 cacheComMeta(meta);
 SET=nextSet;renderCom();drawCmAdminRows();
 cApi("saveSettings",{key:adkey,settings:nextSet});
}

function moveMemberOrder(mid,dir){
 var all=getNormalizedCommittee();
 var target=all.filter(function(x){return String(x.id)===String(mid)})[0];if(!target)return;
 var sameRound=all.filter(function(x){return x.round===target.round}).sort(comSort);
 sameRound.forEach(function(x,i){x._seq=(i+1)*10});
 var idx=-1;for(var i=0;i<sameRound.length;i++)if(String(sameRound[i].id)===String(mid))idx=i;
 var swapIdx=idx+dir;
 if(idx<0||swapIdx<0||swapIdx>=sameRound.length)return;
 var tmp=sameRound[idx]._seq;sameRound[idx]._seq=sameRound[swapIdx]._seq;sameRound[swapIdx]._seq=tmp;
 var meta=Object.assign({},getComMeta());
 sameRound.forEach(function(x){meta[x.id]=Object.assign({},meta[x.id]||{},{ord:x._seq})});
 var nextSet=Object.assign({},SET,{comMeta:meta});
 cacheComMeta(meta);
 SET=nextSet;renderCom();drawCmAdminRows();
 cApi("saveSettings",{key:adkey,settings:nextSet});
}

function drawFilteredNewsAdmin(){
 if(!$("nwlist"))return;
 var q=normAr(admNewsQ);
 var list=(CNT.news||[]).filter(function(x){return!q||normAr(x.title+" "+x.text).indexOf(q)>=0});
 $("nwlist").innerHTML=list.map(function(x){return'<div class="arow"><span>'+esc(x.title)+'</span><button class="btn alt sm" data-id="'+esc(x.id)+'" data-title="'+esc(x.title)+'" type="button">'+esc(t("del"))+"</button></div>"}).join("");
 var b=$("nwlist").querySelectorAll("button");
 for(var i=0;i<b.length;i++)b[i].onclick=function(){
  var ti=this.getAttribute("data-title");
  if(!confirm((lang=="ar"?"حذف الخبر «"+ti+"»؟":"Delete “"+ti+"”?")))return;
  cApi("deleteNews",{key:adkey,id:this.getAttribute("data-id")}).then(loadContent);
 };
}
function drawFilteredNeedsAdmin(){
 if(!$("ndlist"))return;
 var q=normAr(admNeedQ);
 var list=(CNT.needs||[]).filter(function(x){return!q||normAr(x.title+" "+x.batch+" "+x.center).indexOf(q)>=0});
 $("ndlist").innerHTML=list.map(function(x){return'<div class="arow"><span>'+esc(x.title)+(x.done?" ("+esc(t("nedd"))+")":"")+'</span><span><button class="btn alt sm" data-k="done" data-id="'+esc(x.id)+'" type="button">'+esc(t(x.done?"ndreopen":"ndclose"))+'</button> <button class="btn alt sm" data-k="del" data-id="'+esc(x.id)+'" data-title="'+esc(x.title)+'" type="button">'+esc(t("del"))+"</button></span></div>"}).join("");
 var b=$("ndlist").querySelectorAll("button");
 for(var i=0;i<b.length;i++)b[i].onclick=function(){
  var k=this.getAttribute("data-k"),id=this.getAttribute("data-id"),ti=this.getAttribute("data-title");
  if(k=="del"&&!confirm((lang=="ar"?"حذف الحاجة «"+ti+"»؟":"Delete “"+ti+"”?")))return;
  cApi(k=="del"?"deleteNeed":"completeNeed",{key:adkey,id:id}).then(loadContent);
 };
}

var _ralPrev=renderAdminLists;
renderAdminLists=function(){
 _ralPrev();
 if(!adkey)return;
 populateCommDropdowns();
 if($("st_r1tot")&&document.activeElement!==$("st_r1tot"))$("st_r1tot").value=getR1Total();
 if($("adm_nw_q")){
  if(document.activeElement!==$("adm_nw_q")){$("adm_nw_q").placeholder=t("admNewsSearchPh");$("adm_nw_q").value=admNewsQ}
  $("adm_nw_q").oninput=function(){admNewsQ=this.value;drawFilteredNewsAdmin()};
  drawFilteredNewsAdmin();
 }
 if($("adm_nd_q")){
  if(document.activeElement!==$("adm_nd_q")){$("adm_nd_q").placeholder=t("admNeedSearchPh");$("adm_nd_q").value=admNeedQ}
  $("adm_nd_q").oninput=function(){admNeedQ=this.value;drawFilteredNeedsAdmin()};
  drawFilteredNeedsAdmin();
 }
 var all=getNormalizedCommittee();
 var qIn=$("adm_cm_q"),rSel=$("adm_cm_r"),cSel=$("adm_cm_c");
 if(qIn&&document.activeElement!==qIn){qIn.placeholder=t("admSearchPh");qIn.value=admQ}
 if(rSel){
  var rounds=Array.from(new Set(all.map(function(m){return m.round}))).sort(function(a,b){return b-a});
  rSel.innerHTML='<option value="">'+esc(t("admAllRounds"))+'</option>'+rounds.map(function(r){return'<option value="'+r+'">'+esc(fill(t("round"),{o:ordTxt(r)}))+"</option>"}).join("");
  rSel.value=admR;
 }
 if(cSel){
  cSel.innerHTML='<option value="">'+esc(t("admAllComms"))+'</option>'+COMMS.map(function(c){return'<option value="'+c.id+'">'+esc(c[lang])+"</option>"}).join("");
  cSel.value=admC;
 }
 if(qIn)qIn.oninput=function(){admQ=this.value;drawCmAdminRows()};
 if(rSel)rSel.onchange=function(){admR=this.value;drawCmAdminRows()};
 if(cSel)cSel.onchange=function(){admC=this.value;drawCmAdminRows()};
 drawCmAdminRows();
};

function drawCmAdminRows(){
 var all=getNormalizedCommittee().sort(function(a,b){return(b.round-a.round)||comSort(a,b)});
 /* ترقيم تسلسلي واضح لكل عضو داخل دورته لعرضه في حقل الترتيب الرقمي */
 var seqByRound={};
 all.forEach(function(m){seqByRound[m.round]=(seqByRound[m.round]||0)+1;m._dispOrd=m._customOrd?m._ord:seqByRound[m.round]});
 var q=normAr(admQ);
 var list=all.filter(function(m){
  if(admR&&String(m.round)!==String(admR))return false;
  if(admC&&m._comm!==admC)return false;
  if(q&&normAr(m.name+" "+m.role+" "+commLabel(m._comm)).indexOf(q)<0)return false;
  return true;
 });
 $("cmlist").innerHTML=list.map(function(m){
  var u=optImgUrl(m.photo,120);
  var av=u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<span class="mini-av">'+esc(String(m.name||"?").charAt(0))+'</span>';
  return'<div class="arow cm-adm-row"><div class="cm-adm-info">'+av+'<div><b>'+esc(m.name)+'</b><br><small style="color:var(--muted)">'+esc(ordTxt(m.round))+" — "+esc(m.role||commLabel(m._comm))+'</small></div></div>'+
   '<div class="cm-adm-btns">'+
    '<input type="number" class="ord-in" min="1" value="'+esc(m._dispOrd)+'" data-oid="'+esc(m.id)+'" aria-label="Order">'+
    '<button class="btn alt xs" type="button" data-act="up" data-id="'+esc(m.id)+'" title="رفع">↑</button>'+
    '<button class="btn alt xs" type="button" data-act="dn" data-id="'+esc(m.id)+'" title="خفض">↓</button>'+
    '<button class="btn xs" type="button" data-act="edit" data-id="'+esc(m.id)+'">'+esc(t("cEdit"))+'</button>'+
    '<button class="btn alt xs" type="button" data-act="del" data-id="'+esc(m.id)+'">'+esc(t("del"))+'</button>'+
   '</div></div>';
 }).join("");
 var oIns=$("cmlist").querySelectorAll(".ord-in");
 for(var j=0;j<oIns.length;j++)oIns[j].onchange=function(){setDirectOrder(this.getAttribute("data-oid"),this.value)};
 var bs=$("cmlist").querySelectorAll("button[data-act]");
 for(var i=0;i<bs.length;i++)bs[i].onclick=function(){
  var act=this.getAttribute("data-act"),id=this.getAttribute("data-id");
  var m=all.filter(function(x){return String(x.id)===String(id)})[0];if(!m)return;
  if(act==="edit")startEditMember(m);
  else if(act==="up")moveMemberOrder(m.id,-1);
  else if(act==="dn")moveMemberOrder(m.id,1);
  else if(act==="del"){
   if(!confirm(fill(t("cDelMember"),{n:m.name,r:ordTxt(m.round)})))return;
   cApi("deleteMember",{key:adkey,id:m.id}).then(loadContent);
  }
 };
}

var _stsave0=$("stsave").onclick;
$("stsave").onclick=function(){
 if($("st_r1tot")){var rv=Math.round(+$("st_r1tot").value||0);SET.r1tot=rv>0?rv:36266540}
 if(_stsave0)_stsave0.apply(this,arguments);
};

/* توليد صورة مشاركة واتساب (og-image.png بمقاس 1200x630) بشعاري الرابطة وسند */
function roundRectPath(ctx,x,y,w,h,r){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function downloadOgImage(){
 var c=document.createElement("canvas");c.width=1200;c.height=630;
 var x=c.getContext("2d"),F='"IBM Plex Sans Arabic",system-ui,sans-serif';
 var grd=x.createLinearGradient(0,0,1200,630);
 grd.addColorStop(0,"#4a2b68");grd.addColorStop(0.55,"#67439f");grd.addColorStop(1,"#df5e89");
 x.fillStyle=grd;x.fillRect(0,0,1200,630);
 x.fillStyle="rgba(255,255,255,0.08)";
 x.beginPath();x.arc(1060,90,240,0,Math.PI*2);x.fill();
 x.beginPath();x.arc(140,560,190,0,Math.PI*2);x.fill();
 x.fillStyle="#ffffff";
 roundRectPath(x,70,60,1060,510,32);x.fill();
 var imgs=document.querySelectorAll(".bar img");
 try{
  if(imgs[0])x.drawImage(imgs[0],965,95,95,95);
  if(imgs[1]){var r=(imgs[1].naturalWidth/imgs[1].naturalHeight)||3.38;x.drawImage(imgs[1],110,100,82*r,82)}
 }catch(e){}
 x.direction="rtl";x.textAlign="right";
 x.fillStyle="#67439f";x.font="700 24px "+F;
 x.fillText("رابطة طلاب كلية الطب — جامعة الرباط الوطني",940,152);
 x.fillStyle="#2b2140";x.font="700 52px "+F;
 x.fillText("مبادرة سند | ندعم طالب الطب ليواصل دراسته",1060,295);
 x.fillStyle="#6a5f7d";x.font="400 28px "+F;
 x.fillText("ساهم في سداد الرسوم الدراسية لطلاب الطب المتعثرين وتابع أثر تبرعك بشفافية كاملة.",1060,365);
 x.fillStyle="#df5e89";
 roundRectPath(x,750,430,310,74,37);x.fill();
 x.fillStyle="#ffffff";x.textAlign="center";x.font="700 30px "+F;
 x.fillText("تبرع الآن عبر سند",905,478);
 c.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="og-image.png";document.body.appendChild(a);a.click();a.remove()},"image/png");
}

/* ===== التحديث الشامل عند تبديل اللغة أو التبويبات ===== */
var _goTabLast=goTab;
goTab=function(id){
 _goTabLast.apply(null,arguments);
 updateMobBar();
 if(tabNow==="news"||tabNow==="admin")loadContent();
};
var _applyLast=apply;
apply=function(){
 CT=cleanCountries(CT);
 cleanLedgerCountries(D);
 _applyLast();
 updateRxDropLabel();
 updateHomeCards();
 renderNews();
 renderCom();
};
new MutationObserver(updateHomeCards).observe($("tot"),{childList:true});
populateCommDropdowns();
apply();
})();
