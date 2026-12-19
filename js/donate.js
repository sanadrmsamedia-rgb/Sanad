/* Sanad — js/donate.js
   Donate UI helpers: custom-amount placeholder + donate skin. Must load after app.js.
   Split from index-v3-edited.html without code changes; keep script order in index.html. */
(function(){var q=document.getElementById("qcust");if(!q)return;function p(){var a=document.documentElement.lang!=="en";q.placeholder=a?"أو اكتب مبلغاً آخر":"Or type another amount"}p();new MutationObserver(p).observe(document.documentElement,{attributes:true,attributeFilter:["lang","dir"]})})();

/* ===== donate skin (original block id="skinjs") ===== */
(function(){
var L={ar:{title:"تبرع مباشر للرسوم الدراسية",seg:["مرة واحدة","شهري","سنوي"],copy:"نسخ",copied:"تم النسخ",note:"تأكد أن اسم صاحب الحساب الظاهر عند التحويل هو الاسم المكتوب هنا قبل الإرسال. واضغط «تبرع الآن» لتحصل على رمز التبرع، واكتبه في ملاحظة التحويل.",dt:"حوّلت بالفعل؟ ارفع الإيصال",ds:"صورة أو ملف PDF",target:"الهدف: ",gof:"التبرع من خارج السودان عبر GoFundMe ↗"},
en:{title:"Direct tuition donation",seg:["One-time","Monthly","Yearly"],copy:"Copy",copied:"Copied",note:"Check the account-holder name shown by your bank matches the name here before sending. Press “Donate now” to get your donation code, and write it in the transfer note.",dt:"Already transferred? Upload your receipt",ds:"Image or PDF",target:"Goal: ",gof:"Donating from outside Sudan? GoFundMe ↗"}};
function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstElementChild}
var home=$("home"),hero=home.querySelector(".hero"),ws=el('<div class="ws"><div></div><div></div></div>'),A1=ws.children[0],B=ws.children[1];
var d=el('<div class="card" id="dcard"><div class="chead"><h1 id="sk_t"></h1><div class="seg" id="sk_seg"></div></div></div>');
d.appendChild(hero.querySelector(".lead"));d.appendChild(hero.querySelector(".quick"));
d.appendChild(el('<div class="tbox"><div class="bsel" id="sk_b"></div><div class="acc"><div><b id="sk_n"></b><span id="sk_h"></span></div><button class="btn alt sm" type="button" id="sk_c"></button></div><small id="sk_note"></small></div>'));
d.appendChild(el('<button type="button" class="drop" id="sk_d"><i aria-hidden="true">⇪</i><span><b id="sk_dt"></b><em id="sk_ds"></em></span></button>'));
d.appendChild(el('<a class="gofl" id="sk_g" target="_blank" rel="noopener noreferrer"></a>'));
A1.appendChild(d);
var g=el('<div class="card gcard"><div class="goal"><div class="donut2" id="sk_do"><b id="sk_p"></b></div><div><strong id="sk_r"></strong><span id="sk_to"></span></div></div></div>');
g.appendChild($("stu"));B.appendChild(g);B.appendChild($("needs"));B.appendChild(hero.querySelector(".acts"));
home.appendChild(ws);
var bank=0;
function draw(){var s=L[lang],P=CONFIG.PAY,got=0,goal=0;A.forEach(function(x){got+=x.got;goal+=x.goal});var p=goal?Math.round(got/goal*1000)/10:0;
 $("sk_t").textContent=s.title;
 $("sk_seg").innerHTML=s.seg.map(function(n,i){return'<button type="button" aria-pressed="'+(i==0)+'" data-i="'+i+'">'+n+"</button>"}).join("");
 [].forEach.call($("sk_seg").children,function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(!i)return;gf=i-1;gsel=-1;renderReg();goTab("regular")}});
 if(!P[bank])bank=0;
 $("sk_b").innerHTML=P.map(function(x,i){return'<button type="button" aria-pressed="'+(i==bank)+'" data-i="'+i+'">'+esc(x[lang])+"</button>"}).join("");
 [].forEach.call($("sk_b").children,function(b){b.onclick=function(){bank=+b.getAttribute("data-i");draw()}});
 $("sk_n").textContent=P[bank].account;$("sk_h").textContent=P[bank].holder;$("sk_c").textContent=s.copy;
 $("sk_note").textContent=s.note;$("sk_dt").textContent=s.dt;$("sk_ds").textContent=s.ds;
 $("sk_g").textContent=s.gof;if(/^https:/.test(CONFIG.GOFUNDME||""))$("sk_g").href=CONFIG.GOFUNDME;else $("sk_g").classList.add("hide");
 $("sk_do").style.setProperty("--p",Math.min(p,100));$("sk_p").textContent=STATS_READY?p+"%":"…";$("sk_r").textContent=STATS_READY?money(got):"…";$("sk_to").textContent=STATS_READY?s.target+money(goal):""}
$("sk_c").onclick=function(){try{navigator.clipboard.writeText(CONFIG.PAY[bank].account)}catch(x){}this.textContent=L[lang].copied};
$("sk_d").onclick=function(){goTab("receipt")};
new MutationObserver(draw).observe($("tot"),{childList:true});
draw();
})();
