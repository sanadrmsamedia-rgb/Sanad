/* Sanad — js/admin.js
   Profile/photo fixes and cartoon avatars. Must load after app.js.
   Split from index-v3-edited.html without code changes; keep script order in index.html. */
(function(){
var M={ar:{load:"جاري تجهيز الصورة…",ready:"الصورة جاهزة. اضغط «حفظ».",save:"جاري الحفظ…",img:"تعذّر قراءة هذا الملف. جرّب لقطة شاشة للصورة.",lost:"لم يُحفظ التعديل. حاول مرة أخرى أو جرّب متصفحاً آخر.",srv:"لم يكتمل الحفظ، حاول مرة أخرى أو جرّب متصفحاً آخر. السبب: "},
en:{load:"Preparing photo…",ready:"Photo ready. Press Save.",save:"Saving…",img:"Could not read this file. Try a screenshot of the photo.",lost:"The change was not saved. Please try again or use another browser.",srv:"Could not save, please try again or use another browser. Reason: "}};
function say(s){$("pmsg").textContent=s}
var dirtyP=false,dirtyN=false,busy=false;
/* a late server reply must not wipe what the user has just picked or typed */
var rp=renderProf;renderProf=function(r){var p=PROF.photo,n=$("pname").value;rp(r);if(dirtyP){PROF.photo=p;paintAv()}if(dirtyN)$("pname").value=n};
$("pname").addEventListener("input",function(){dirtyN=true});
function shrink(im){var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,m=Math.min(w,h),z=256,q=.85,d="";
 for(;;){var c=document.createElement("canvas");c.width=c.height=z;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,z,z);x.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,z,z);d=c.toDataURL("image/jpeg",q);
  if(d.length<38000||z<=64)return d;if(q>.5)q-=.1;else{q=.75;z=Math.round(z*.8)}}}
function load(src){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im)};im.onerror=no;im.src=src})}
$("pfile").setAttribute("accept","image/*,.heic,.heif");
$("pfile").onchange=function(){var f=this.files[0],input=this;if(!f)return;busy=true;say(M[lang].load);
 var u=URL.createObjectURL(f);
 load(u).catch(function(){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){load(r.result).then(ok,no)};r.onerror=no;r.readAsDataURL(f)})})
 .then(function(im){PROF.photo=shrink(im);dirtyP=true;paintAv();say(M[lang].ready)},function(){say(M[lang].img)})
 .then(function(){busy=false;input.value="";URL.revokeObjectURL(u)})};
$("psave").onclick=function(){var n=$("pname").value.trim(),b=this,photo=PROF.photo,sentP=dirtyP;if(!n||busy||!user)return;b.disabled=true;say(M[lang].save);
 function end(s){b.disabled=false;say(s)}
 api("saveProfile",{name:n,photo:photo}).then(function(r){
  if(!r||!r.ok)return end(M[lang].srv+String(r&&(r.err||r.error)||"unknown"));
  return api("profile").then(function(p){
   if(p&&p.ok&&sentP&&(p.photo||"")!==photo)return end(M[lang].lost+" (photo)");
   if(p&&p.ok&&p.name&&p.name!==n)return end(M[lang].lost+" (name)");
   dirtyP=dirtyN=false;user.name=n;lsSet("sanad-user",user);if(p&&p.ok)PROF.last=p;else if(PROF.last)PROF.last.photo=photo;renderAuth();end(t("psaved"))})
 }).catch(function(){end(t("net"))})};

/* faceless cartoon avatars */
function svg(bg,body){return'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100"><rect width="100" height="100" fill="'+bg+'"/>'+body+'</svg>'}
var SKIN="#b9795a",NECK='<rect x="43" y="55" width="14" height="17" rx="6" fill="#a96b4e"/>';
function top(c){return'<path d="M16 100c2-22 16-31 34-31s32 9 34 31z" fill="'+c+'"/>'}
function head(){return'<ellipse cx="50" cy="45" rx="18" ry="21" fill="'+SKIN+'"/>'}
var AV=[
 {ar:"بنت بطرحة",en:"Girl with headscarf",s:svg("#fbe6ee",'<path d="M50 14c-21 0-30 16-30 34 0 17-4 28-9 35 9 7 22 6 28 3h22c6 3 19 4 28-3-5-7-9-18-9-35 0-18-9-34-30-34z" fill="#67439f"/>'+top("#67439f")+'<ellipse cx="50" cy="47" rx="17" ry="21" fill="'+SKIN+'"/><path d="M32 45c0-17 8-24 18-24s18 7 18 24c-3-11-9-16-18-16s-15 5-18 16z" fill="#df5e89"/><path d="M35 62c5 9 25 9 30 0l5 15c-11 9-29 9-40 0z" fill="#7a52b3"/>')},
 {ar:"بنت",en:"Girl",s:svg("#eee6f4",'<path d="M50 17c-20 0-28 15-27 32 1 15-4 22-6 29 8 6 20 4 24-2h18c4 6 16 8 24 2-2-7-7-14-6-29 1-17-7-32-27-32z" fill="#2b2140"/>'+NECK+top("#df5e89")+head()+'<path d="M31 43c0-16 8-21 19-21s19 5 19 21c-9-1-17-5-21-12-3 7-9 11-17 12z" fill="#2b2140"/>')},
 {ar:"ولد",en:"Boy",s:svg("#e4eefb",NECK+top("#67439f")+'<circle cx="32" cy="47" r="4" fill="'+SKIN+'"/><circle cx="68" cy="47" r="4" fill="'+SKIN+'"/>'+head()+'<path d="M31 44c-3-18 7-26 19-26 14 0 23 8 19 27-2-8-4-11-7-13-8 3-18 3-25 0-3 3-5 6-6 12z" fill="#2b2140"/>')},
 {ar:"ولد بعمة",en:"Boy with turban",s:svg("#e2f4ea",NECK+top("#ffffff")+head()+'<path d="M29 38c-2-15 8-23 21-23s23 8 21 23c-12-7-30-7-42 0z" fill="#ffffff"/><path d="M31 31c11-8 27-8 38 0M35 23c9-5 21-5 30 0" stroke="#d5d0de" stroke-width="2" fill="none" stroke-linecap="round"/>')}];
var box=document.createElement("div");box.id="avs";
$("pmsg").parentNode.insertBefore(box,$("pmsg"));
function drawAv(){box.innerHTML='<small>'+(lang=="ar"?"أو اختار صورة كرتونية":"Or pick a cartoon avatar")+'</small><div>'+AV.map(function(a,i){return'<button type="button" data-i="'+i+'" aria-label="'+a[lang]+'" title="'+a[lang]+'"><img alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(a.s)+'"></button>'}).join("")+"</div>";
 [].forEach.call(box.querySelectorAll("button"),function(b){b.onclick=function(){if(busy)return;busy=true;
  load(b.firstChild.src).then(function(im){PROF.photo=shrink(im);dirtyP=true;paintAv();say(M[lang].ready)},function(){say(M[lang].img)}).then(function(){busy=false})}})}
var apAv=apply;apply=function(){apAv();drawAv()};drawAv();
var st=document.createElement("style");st.textContent="#avs{margin-top:12px}#avs small{color:var(--muted);display:block;margin-bottom:6px}#avs div{display:flex;gap:10px;flex-wrap:wrap}#avs button{padding:0;width:54px;height:54px;border-radius:50%;overflow:hidden;border:2px solid var(--line);background:none;cursor:pointer;transition:transform .15s,border-color .2s}#avs button:hover,#avs button:focus-visible{border-color:var(--rose)}#avs button:active{transform:scale(.92)}#avs img{width:100%;height:100%;display:block}";
document.head.appendChild(st);
var so=$("so").onclick;$("so").onclick=function(){dirtyP=dirtyN=false;PROF.photo="";PROF.last=null;if(so)so.apply(this,arguments)};
})();
