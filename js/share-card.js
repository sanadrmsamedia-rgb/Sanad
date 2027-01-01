/* Sanad — js/share-card.js
   Share cards: the share buttons generate a 1080x1350 PNG card (canvas)
   for an urgent need, Friday sadaqah, or general donation, with the real
   Sanad + RMSA logos and a QR code linking straight to the donate page.
   Friday card uses the site Friday banner style (solid violet, warm dots,
   hadith text) with NO Quran image. Must load last (after enhancements.js). */
(function(){
"use strict";
Object.assign(TX.ar,{scUrgent:"حوجة عاجلة",scFriday:"صدقة الجمعة",scGeneral:"خليك سند",
 scScan:"امسح وتبرع طوالي",scRaised:"اتجمع",scLeft:"فاضل",scNeedAmt:"المبلغ المحتاج: {a} جنيه",
 scFrTitle:"تبرّع بصدقة الجمعة",scFrSub:"تبرعك اليوم سند لطالب طب",
 scGenTitle:"تبرعك بيخلي طالب طب يكمّل",scGenSub:"كل مبلغ يصنع فرقاً",
 scTitle:"بطاقة المشاركة",scMaking:"لحظة، بنجهز البطاقة…",scDl:"تنزيل الصورة",
 scShare:"مشاركة الصورة",scCopy:"نسخ الرابط",scCopied:"اتنسخ الرابط ✓"});
Object.assign(TX.en,{scUrgent:"Urgent need",scFriday:"Friday sadaqah",scGeneral:"Be their Sanad",
 scScan:"Scan to donate now",scRaised:"Raised",scLeft:"Still needed",scNeedAmt:"Amount needed: SDG {a}",
 scFrTitle:"Give this Friday's sadaqah",scFrSub:"Your gift today supports a medical student",
 scGenTitle:"Your gift keeps a medical student enrolled",scGenSub:"Every amount makes a difference",
 scTitle:"Share card",scMaking:"One moment, preparing the card…",scDl:"Download image",
 scShare:"Share image",scCopy:"Copy link",scCopied:"Link copied ✓"});

var VIOLET="#67439f",DARK="#3a2368",ROSE="#df5e89",LAV="#f3edff",INK="#241a33",MUT="#6a5f7d";
var FONT='"IBM Plex Sans Arabic",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif';

/* ================= QR code encoder (byte mode, ECC level M, v1-10) ================= */
var QR_ECC=[-1,10,16,26,18,24,16,18,22,22,26];      /* ECC codewords per block, M */
var QR_BLK=[-1,1,1,1,2,2,4,4,4,5,5];                 /* number of blocks, M */
function qrRawModules(ver){
 var r=(16*ver+128)*ver+64;
 if(ver>=2){var n=Math.floor(ver/7)+2;r-=(25*n-10)*n-55;if(ver>=7)r-=36}
 return r;
}
function qrDataCodewords(ver){
 return Math.floor(qrRawModules(ver)/8)-QR_ECC[ver]*QR_BLK[ver];
}
function qrRsDivisor(deg){
 var res=[];for(var i=0;i<deg-1;i++)res.push(0);res.push(1);
 var root=1;
 for(var i=0;i<deg;i++){
  for(var j=0;j<res.length;j++){
   res[j]=qrGfMul(res[j],root);
   if(j+1<res.length)res[j]^=res[j+1];
  }
  root=qrGfMul(root,2);
 }
 return res;
}
function qrGfMul(x,y){
 var z=0;
 for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);if(((y>>>i)&1)!==0)z^=x}
 return z;
}
function qrRsRemainder(data,div){
 var res=div.map(function(){return 0});
 data.forEach(function(b){
  var factor=b^res.shift();res.push(0);
  div.forEach(function(coef,i){res[i]^=qrGfMul(coef,factor)});
 });
 return res;
}
function qrEncode(text){
 var bytes=[],i;
 var utf=unescape(encodeURIComponent(text));
 for(i=0;i<utf.length;i++)bytes.push(utf.charCodeAt(i));
 var ver=0;
 for(var v=1;v<=10;v++){
  var capBits=qrDataCodewords(v)*8;
  var lenBits=v<=9?8:16;
  if(4+lenBits+bytes.length*8<=capBits){ver=v;break}
 }
 if(!ver)return null;
 /* bit stream */
 var bits=[];
 function push(val,len){for(var i=len-1;i>=0;i--)bits.push((val>>>i)&1)}
 push(4,4);push(bytes.length,ver<=9?8:16);
 bytes.forEach(function(b){push(b,8)});
 var capBits=qrDataCodewords(ver)*8;
 push(0,Math.min(4,capBits-bits.length));
 while(bits.length%8!==0)bits.push(0);
 for(var pad=0xEC;bits.length<capBits;pad^=0xEC^0x11)push(pad,8);
 var data=[];
 for(i=0;i<bits.length;i+=8){
  var byte=0;for(var j=0;j<8;j++)byte=(byte<<1)|bits[i+j];data.push(byte);
 }
 /* split into blocks, add ECC, interleave */
 var numBlocks=QR_BLK[ver],eccLen=QR_ECC[ver];
 var rawCw=Math.floor(qrRawModules(ver)/8);
 var shortBlockLen=Math.floor(rawCw/numBlocks);
 var longBlocks=rawCw%numBlocks;
 var div=qrRsDivisor(eccLen),blocks=[],k=0;
 for(i=0;i<numBlocks;i++){
  var datLen=shortBlockLen-eccLen+(i>=numBlocks-longBlocks?1:0);
  var block=data.slice(k,k+datLen);k+=datLen;
  var ecc=qrRsRemainder(block,div);
  if(i<numBlocks-longBlocks)block.push(0); /* pad short blocks for interleaving */
  blocks.push(block.concat(ecc));
 }
 var result=[];
 for(i=0;i<blocks[0].length;i++){
  blocks.forEach(function(block,j){
   if(i!==shortBlockLen-eccLen||j>=numBlocks-longBlocks)result.push(block[i]);
  });
 }
 /* draw matrix, try all masks, keep lowest penalty */
 var best=null,bestPenalty=Infinity;
 for(var mask=0;mask<8;mask++){
  var m=qrDraw(ver,result,mask);
  var pen=qrPenalty(m);
  if(pen<bestPenalty){bestPenalty=pen;best=m}
 }
 return best;
}
function qrDraw(ver,data,mask){
 var size=ver*4+17,x,y,i;
 var mod=[],fn=[];
 for(y=0;y<size;y++){mod.push(new Array(size).fill(false));fn.push(new Array(size).fill(false))}
 function set(x,y,v){if(0<=x&&x<size&&0<=y&&y<size){mod[y][x]=v;fn[y][x]=true}}
 /* timing */
 for(i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 /* finder patterns */
 function finder(cx,cy){
  for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){
   var dist=Math.max(Math.abs(dx),Math.abs(dy));
   set(cx+dx,cy+dy,dist!==2&&dist!==4);
  }
 }
 finder(3,3);finder(size-4,3);finder(3,size-4);
 /* alignment patterns */
 var align=qrAlignPos(ver,size);
 align.forEach(function(cy){align.forEach(function(cx){
  if(fn[cy][cx])return;
  for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)
   set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
 })});
 /* reserve format bits */
 for(i=0;i<6;i++)set(8,i,true);
 set(8,7,true);set(8,8,true);set(7,8,true);
 for(i=9;i<15;i++)set(14-i,8,true);
 for(i=0;i<8;i++)set(size-1-i,8,true);
 for(i=8;i<15;i++)set(8,size-15+i,true);
 set(8,size-8,true);
 /* version info */
 if(ver>=7){
  var rem=ver;
  for(i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);
  var bits=ver<<12|rem;
  for(i=0;i<18;i++){
   var bit=((bits>>>i)&1)!==0;
   set(size-11+i%3,Math.floor(i/3),bit);
   set(Math.floor(i/3),size-11+i%3,bit);
  }
 }
 /* data bits with mask */
 var bitsAll=[];
 data.forEach(function(b){for(var i=7;i>=0;i--)bitsAll.push((b>>>i)&1)});
 i=0;
 for(var right=size-1;right>=1;right-=2){
  if(right===6)right=5;
  for(var vert=0;vert<size;vert++){
   for(var j=0;j<2;j++){
    x=right-j;
    var upward=((right+1)&2)===0;
    y=upward?size-1-vert:vert;
    if(!fn[y][x]&&i<bitsAll.length){
     var bit=bitsAll[i++]===1;
     if(qrMaskBit(mask,x,y))bit=!bit;
     mod[y][x]=bit;
    }
   }
  }
 }
 /* format bits (ECC M = 0) */
 var fdata=mask,rem2=fdata;
 for(i=0;i<10;i++)rem2=(rem2<<1)^((rem2>>>9)*0x537);
 var fbits=(fdata<<10|rem2)^0x5412;
 function fbit(i){return ((fbits>>>i)&1)!==0}
 for(i=0;i<6;i++)set(8,i,fbit(i));
 set(8,7,fbit(6));set(8,8,fbit(7));set(7,8,fbit(8));
 for(i=9;i<15;i++)set(14-i,8,fbit(i));
 for(i=0;i<8;i++)set(size-1-i,8,fbit(i));
 for(i=8;i<15;i++)set(8,size-15+i,fbit(i));
 set(8,size-8,true);
 return mod;
}
function qrAlignPos(ver,size){
 if(ver===1)return[];
 var num=Math.floor(ver/7)+2;
 var step=ver===32?26:Math.ceil((ver*4+4)/(num*2-2))*2;
 var result=[6];
 for(var i=0,pos=size-7;i<num-1;i++,pos-=step)result.splice(1,0,pos);
 return result;
}
function qrMaskBit(mask,x,y){
 switch(mask){
  case 0:return (x+y)%2===0;
  case 1:return y%2===0;
  case 2:return x%3===0;
  case 3:return (x+y)%3===0;
  case 4:return (Math.floor(x/3)+Math.floor(y/2))%2===0;
  case 5:return x*y%2+x*y%3===0;
  case 6:return (x*y%2+x*y%3)%2===0;
  default:return ((x+y)%2+x*y%3)%2===0;
 }
}
function qrPenalty(mod){
 var size=mod.length,result=0,x,y,i;
 var runHistory=new Array(7).fill(0);
 function finderPenalty(countHistory){
  var n=countHistory[1];
  var core=n>0&&countHistory[2]===n&&countHistory[3]===n*3&&countHistory[4]===n&&countHistory[5]===n;
  return (core&&countHistory[0]>=n*4&&countHistory[6]>=n?40:0)+
         (core&&countHistory[6]>=n*4&&countHistory[0]>=n?40:0);
 }
 function terminateAndCount(runColor,runLen,history){
  if(runColor){history.pop();history.unshift(runLen);return 0}
  var penalty=0;
  if(history[0]===0)penalty+=finderPenalty(history);
  history.pop();history.unshift(runLen);
  return penalty;
 }
 /* rows */
 for(y=0;y<size;y++){
  var runColor=false,runX=0;
  runHistory=new Array(7).fill(0);
  for(x=0;x<size;x++){
   if(mod[y][x]===runColor){
    runX++;
    if(runX===5)result+=3;else if(runX>5)result++;
   }else{
    result+=terminateAndCount(runColor,runX,runHistory);
    runColor=mod[y][x];runX=1;
   }
  }
  result+=terminateAndCount(runColor,runX,runHistory)+finderPenalty(runHistory);
 }
 /* columns */
 for(x=0;x<size;x++){
  var runColor2=false,runY=0;
  runHistory=new Array(7).fill(0);
  for(y=0;y<size;y++){
   if(mod[y][x]===runColor2){
    runY++;
    if(runY===5)result+=3;else if(runY>5)result++;
   }else{
    result+=terminateAndCount(runColor2,runY,runHistory);
    runColor2=mod[y][x];runY=1;
   }
  }
  result+=terminateAndCount(runColor2,runY,runHistory)+finderPenalty(runHistory);
 }
 /* 2x2 blocks */
 for(y=0;y<size-1;y++)for(x=0;x<size-1;x++){
  var c=mod[y][x];
  if(c===mod[y][x+1]&&c===mod[y+1][x]&&c===mod[y+1][x+1])result+=3;
 }
 /* balance */
 var dark=0;
 mod.forEach(function(row){row.forEach(function(c){if(c)dark++})});
 var total=size*size;
 var k=Math.ceil(Math.abs(dark*20-total*10)/total)-1;
 result+=k*10;
 return result;
}

/* ================= Card drawing ================= */
function rr(x,a,b,w,h,r){
 x.beginPath();
 x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);
 x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();
}
function loadImg(src){
 return new Promise(function(res){
  if(!src)return res(null);
  var im=new Image();
  im.onload=function(){res(im)};
  im.onerror=function(){res(null)};
  im.src=src;
 });
}
function fmtNum(n){return Number(n||0).toLocaleString("en-US")}
function wrapText(x,text,maxW,maxLines){
 var words=String(text||"").split(/\s+/).filter(Boolean),lines=[],line="";
 words.forEach(function(w){
  var test=line?line+" "+w:w;
  if(x.measureText(test).width>maxW&&line){lines.push(line);line=w}
  else line=test;
 });
 if(line)lines.push(line);
 if(lines.length>maxLines){
  lines=lines.slice(0,maxLines);
  lines[maxLines-1]=lines[maxLines-1].replace(/\s*\S*$/,"")+"…";
 }
 return lines;
}
function drawQr(x,url,cx,top,box){
 var qr=qrEncode(url);
 x.fillStyle="#fff";rr(x,cx-box/2,top,box,box,26);x.fill();
 x.strokeStyle=VIOLET;x.lineWidth=5;rr(x,cx-box/2,top,box,box,26);x.stroke();
 if(!qr)return;
 var n=qr.length,quiet=2,cell=(box-36)/(n+quiet*2);
 var ox=cx-(n+quiet*2)*cell/2,oy=top+(box-(n+quiet*2)*cell)/2;
 x.fillStyle=DARK;
 for(var j=0;j<n;j++)for(var i=0;i<n;i++)
  if(qr[j][i])x.fillRect(ox+(i+quiet)*cell,oy+(j+quiet)*cell,cell+0.5,cell+0.5);
}

/* Friday card: same layout as the Jumuah banner, follows the dark / white theme */
async function drawFriday(){
 if(document.fonts&&document.fonts.load){try{await Promise.all([document.fonts.load('700 100px "IBM Plex Sans Arabic"'),document.fonts.load('400 50px "IBM Plex Sans Arabic"')])}catch(e){}}
 var dark=document.documentElement.getAttribute("data-theme")==="dark",ar=lang==="ar";
 var el=function(q){var n=document.querySelector(q);return loadImg(n&&n.src)};
 var im=await Promise.all([el("header .bar > img"),el(".rmsa img"),el("#fri img.frq")]);
 var W=1080,H=1600,c=document.createElement("canvas");c.width=W;c.height=H;
 var x=c.getContext("2d"),ink=dark?"#FFFFFF":"#4A2B68",soft=dark?"#D9D0EC":"#6B5A8C";
 x.fillStyle=dark?"#221B3A":"#FFFFFF";x.fillRect(0,0,W,H);
 x.fillStyle=dark?"#DCC897":"#D9B45F";
 [[150,430],[575,525],[95,905],[815,1025],[985,290]].forEach(function(p){x.beginPath();x.arc(p[0],p[1],9,0,7);x.fill()});
 if(im[1])x.drawImage(im[1],W-200,60,120,120*im[1].height/im[1].width);
 if(im[0]){var sw=300,sh=sw*im[0].height/im[0].width,lc=document.createElement("canvas");lc.width=im[0].width;lc.height=im[0].height;
  var lx=lc.getContext("2d");lx.drawImage(im[0],0,0);lx.globalCompositeOperation="source-in";lx.fillStyle=dark?"#FFFFFF":"#67439F";lx.fillRect(0,0,lc.width,lc.height);
  x.drawImage(lc,80,120-sh/2,sw,sh)}
 x.direction=ar?"rtl":"ltr";x.textAlign=ar?"right":"left";var tx=ar?W-80:80;
 function line(k,font,color,y){var size=font;do{x.font=(font>55?"700 ":"400 ")+size+"px "+FONT;size-=2}while(x.measureText(t(k)).width>W-160&&size>24);x.fillStyle=color;x.fillText(t(k),tx,y)}
 line("frg",104,ink,315);line("frq",46,soft,410);line("frh",58,ink,500);line("frs",36,soft,575);
 if(im[2]){var s=Math.min(780/im[2].width,590/im[2].height),w=im[2].width*s,h=im[2].height*s;x.drawImage(im[2],(W-w)/2,620+(590-h)/2,w,h)}
 /* donation code: QR + Bankak account, in place of the donate button */
 x.fillStyle=dark?"#FFFFFF":"#F6F1FB";rr(x,80,1255,W-160,285,36);x.fill();
 var qx=ar?100:W-360;drawQr(x,BASE+"#donate",qx+130,1267,260);
 var cx=ar?660:420;x.textAlign="center";x.fillStyle="#4A2B68";x.font="700 40px "+FONT;
 x.fillText(ar?"امسح الرمز للتبرع":"Scan to donate",cx,1335);
 x.font="400 32px "+FONT;x.fillStyle="#6B5A8C";x.fillText(ar?"أو حوّل عبر بنكك":"or transfer via Bankak",cx,1390);
 x.direction="ltr";x.font="700 66px "+FONT;x.fillStyle="#4A2B68";x.fillText("2938718",cx,1465);
 x.direction=ar?"rtl":"ltr";x.font="400 28px "+FONT;x.fillStyle="#6B5A8C";x.fillText(ar?"رأفة عادل سيداحمد":"Raafa Adil Sidahmed",cx,1510);
 return c;
}

async function drawCard(kind,d){
 if(kind==="friday")return drawFriday();
 if(document.fonts&&document.fonts.load){
  try{await Promise.all([document.fonts.load('700 60px "IBM Plex Sans Arabic"'),
   document.fonts.load('400 40px "IBM Plex Sans Arabic"')])}catch(e){}
 }
 var rmsaEl=document.querySelector(".rmsa img");
 var sanadEl=document.querySelector("header .bar > img");
 var logos=await Promise.all([loadImg(sanadEl&&sanadEl.src),loadImg(rmsaEl&&rmsaEl.src)]);
 var sanad=logos[0],rmsa=logos[1];

 var W=1080,H=1350,c=document.createElement("canvas");
 c.width=W;c.height=H;
 var x=c.getContext("2d"),ar=lang==="ar";
 x.fillStyle=LAV;x.fillRect(0,0,W,H);
 x.fillStyle="#fff";rr(x,42,42,W-84,H-84,44);x.fill();
 x.save();rr(x,42,42,W-84,H-84,44);x.clip();

 var headerH=kind==="friday"?384:292;
 x.fillStyle=VIOLET;x.fillRect(42,42,W-84,headerH);
 if(kind==="friday"){
  /* warm dots like the site Friday banner */
  x.fillStyle="rgba(255,233,168,.85)";
  [[150,150],[470,105],[640,190],[900,130],[250,300],[820,320],[560,350]].forEach(function(p){
   x.beginPath();x.arc(p[0],p[1],5,0,7);x.fill();
  });
 }
 /* logos: Sanad left, RMSA right (as in the approved previews) */
 if(sanad){
  var sw=kind==="friday"?330:560,sh=sw*sanad.height/sanad.width;
  /* header logo is violet; recolor to white so it shows on the violet header */
  var lc=document.createElement("canvas");lc.width=sanad.width;lc.height=sanad.height;
  var lx=lc.getContext("2d");lx.drawImage(sanad,0,0);
  lx.globalCompositeOperation="source-in";lx.fillStyle="#fff";lx.fillRect(0,0,lc.width,lc.height);
  x.drawImage(lc,90,(kind==="friday"?70:42+(headerH-sh)/2),sw,sh);
 }
 if(rmsa){
  var rd=kind==="friday"?112:172,rcx=W-90-rd/2,rcy=kind==="friday"?70+rd/2:42+headerH/2;
  x.fillStyle="#fff";x.beginPath();x.arc(rcx,rcy,rd/2,0,7);x.fill();
  x.save();x.beginPath();x.arc(rcx,rcy,rd/2-3,0,7);x.clip();
  x.drawImage(rmsa,rcx-rd/2,rcy-rd/2,rd,rd);x.restore();
 }
 x.textAlign="center";x.direction=ar?"rtl":"ltr";
 if(kind==="friday"){
  x.fillStyle="#fff";x.font="700 76px "+FONT;
  x.fillText(t("frg"),W/2,238);
  x.font="400 34px "+FONT;x.globalAlpha=.92;
  x.fillText(t("frq"),W/2,296);
  x.font="700 44px "+FONT;x.globalAlpha=1;
  x.fillText(t("frh"),W/2,352);
  x.font="400 28px "+FONT;x.globalAlpha=.85;
  x.fillText(t("frs"),W/2,392);
  x.globalAlpha=1;
 }

 var y=42+headerH+(kind==="friday"?56:64);
 /* badge */
 var badge=kind==="urgent"?t("scUrgent"):kind==="friday"?t("scFriday"):t("scGeneral");
 x.font="700 36px "+FONT;
 var bw=x.measureText(badge).width+72;
 x.fillStyle="#fdeef3";rr(x,(W-bw)/2,y-46,bw,64,32);x.fill();
 x.fillStyle=ROSE;x.fillText(badge,W/2,y);
 y+=kind==="friday"?48:58;
 /* title (shrink to fit, max 2 lines) */
 var titleSize=kind==="friday"?56:62,lines=[];
 while(titleSize>=38){
  x.font="700 "+titleSize+"px "+FONT;
  lines=wrapText(x,d.title,880,2);
  if(lines.every(function(l){return x.measureText(l).width<=880}))break;
  titleSize-=6;
 }
 x.fillStyle=INK;
 lines.forEach(function(l){y+=titleSize+14;x.fillText(l,W/2,y)});
 y+=kind==="friday"?42:52;
 if(d.subtitle){
  x.font="400 38px "+FONT;x.fillStyle=MUT;
  wrapText(x,d.subtitle,860,2).forEach(function(l){x.fillText(l,W/2,y);y+=50});
  y+=14;
 }
 var hasStats=d.goal>0;
 if(hasStats){
  var raised=Math.min(d.raised||0,d.goal),left=Math.max(d.goal-raised,0);
  var pct=Math.min(100,Math.round(raised/d.goal*100));
  /* raised / left boxes: raised on the right in RTL, as in the previews */
  var boxW=420,boxH=128,gap=36,x1=(W-boxW*2-gap)/2,x2=x1+boxW+gap;
  [[ar?x2:x1,t("scRaised"),raised],[ar?x1:x2,t("scLeft"),left]].forEach(function(b){
   x.fillStyle=LAV;rr(x,b[0],y,boxW,boxH,26);x.fill();
   x.font="400 34px "+FONT;x.fillStyle=MUT;x.fillText(b[1],b[0]+boxW/2,y+50);
   x.font="700 48px "+FONT;x.fillStyle=VIOLET;x.direction="ltr";
   x.fillText(fmtNum(b[2]),b[0]+boxW/2,y+104);x.direction=ar?"rtl":"ltr";
  });
  y+=boxH+44;
  /* progress bar, fills from the right in RTL */
  var barX=102,barW=W-204,barH=42;
  x.fillStyle="#e9def7";rr(x,barX,y,barW,barH,21);x.fill();
  var fw=Math.max(barH,barW*pct/100);
  if(pct>0){x.fillStyle=ROSE;rr(x,ar?barX+barW-fw:barX,y,fw,barH,21);x.fill()}
  y+=barH+48;
  x.font="700 38px "+FONT;x.fillStyle=ROSE;x.direction="ltr";
  x.fillText(pct+"%",W/2,y);x.direction=ar?"rtl":"ltr";
  y+=30;
 }
 /* QR + scan line, anchored near the bottom like the previews */
 var qrBox=kind==="friday"&&hasStats?220:hasStats?238:300;
 var qrTop=Math.max(y+8,H-42-qrBox-92);
 var qrAvail=H-42-70-qrTop;
 if(qrBox>qrAvail)qrBox=Math.max(170,qrAvail);
 drawQr(x,d.url,W/2,qrTop,qrBox);
 x.font="700 42px "+FONT;x.fillStyle=VIOLET;
 x.fillText(t("scScan"),W/2,qrTop+qrBox+58);
 x.restore();
 return c;
}

/* ================= Dialog: preview + download / share / copy ================= */
var dlg=null,curBlob=null,curFile="sanad-card.png",curUrl="",curText="";
function ensureDialog(){
 if(dlg)return dlg;
 dlg=document.createElement("dialog");
 dlg.id="scdlg";dlg.setAttribute("aria-label","Share card");
 dlg.innerHTML='<div class="dh"><b id="sctitle"></b>'+
  '<button class="btn alt sm" id="scx" type="button"></button></div>'+
  '<p class="note" id="scmaking"></p>'+
  '<img id="scimg" alt="" style="display:none;width:100%;border-radius:18px">'+
  '<div class="row" id="scbtns" style="display:none;flex-wrap:wrap">'+
  '<button class="btn" id="scdl" type="button"></button>'+
  '<button class="btn alt" id="scshare" type="button"></button>'+
  '<button class="btn alt" id="sccopy" type="button"></button></div>';
 document.body.appendChild(dlg);
 dlg.querySelector("#scx").onclick=function(){dlg.close()};
 dlg.querySelector("#scdl").onclick=function(){
  if(!curBlob)return;
  var a=document.createElement("a");
  a.href=URL.createObjectURL(curBlob);a.download=curFile;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
 };
 dlg.querySelector("#scshare").onclick=async function(){
  if(!curBlob)return;
  var file=new File([curBlob],curFile,{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({title:"Sanad",text:curText,url:curUrl,files:[file]});return}
   catch(e){if(e&&e.name==="AbortError")return}
  }
  if(navigator.share){
   try{await navigator.share({title:"Sanad",text:curText,url:curUrl});return}
   catch(e){if(e&&e.name==="AbortError")return}
  }
  dlg.querySelector("#scdl").click();
 };
 dlg.querySelector("#sccopy").onclick=function(){
  var btn=this;
  function done(){btn.textContent=t("scCopied");
   setTimeout(function(){btn.textContent=t("scCopy")},2000)}
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(curUrl).then(done,function(){});
  else{
   var ta=document.createElement("textarea");ta.value=curUrl;
   document.body.appendChild(ta);ta.select();
   try{document.execCommand("copy");done()}catch(e){}
   ta.remove();
  }
 };
 return dlg;
}
async function openCard(kind,d){
 ensureDialog();
 curUrl=d.url;curText=d.shareText||"";curFile=d.file;curBlob=null;
 dlg.querySelector("#sctitle").textContent=t("scTitle");
 dlg.querySelector("#scx").textContent=t("close");
 dlg.querySelector("#scmaking").textContent=t("scMaking");
 dlg.querySelector("#scmaking").style.display="";
 dlg.querySelector("#scimg").style.display="none";
 dlg.querySelector("#scbtns").style.display="none";
 dlg.querySelector("#scdl").textContent=t("scDl");
 dlg.querySelector("#scshare").textContent=t("scShare");
 dlg.querySelector("#sccopy").textContent=t("scCopy");
 if(!dlg.open)dlg.showModal();
 var canvas=await drawCard(kind,d);
 canvas.toBlob(function(blob){
  if(!blob)return;
  curBlob=blob;
  var img=dlg.querySelector("#scimg");
  img.src=URL.createObjectURL(blob);
  img.style.display="";
  dlg.querySelector("#scmaking").style.display="none";
  dlg.querySelector("#scbtns").style.display="flex";
 },"image/png");
}

/* ================= Wire the existing share buttons ================= */
function generalData(){
 var ready=typeof STATS_READY!=="undefined"&&STATS_READY&&A[0].goal>0;
 return{title:t("scGenTitle"),subtitle:t("scGenSub"),
  goal:ready?A[0].goal:0,raised:ready?A[0].got:0,
  url:BASE+"#donate",file:"sanad-share.png",
  shareText:fill(t("shtot"),{a:money(A[0].got),b:money(A[0].goal)})};
}
function fridayData(){
 var ready=typeof STATS_READY!=="undefined"&&STATS_READY&&A[0].goal>0;
 return{title:t("scFrTitle"),subtitle:t("scFrSub"),
  goal:ready?A[0].goal:0,raised:ready?A[0].got:0,
  url:BASE+"#donate",file:"sanad-friday.png",shareText:t("frshare")};
}
function needData(n){
 return{title:n.title,
  subtitle:fill(t("scNeedAmt"),{a:fmtNum(n.goal)}),
  goal:Number(n.goal)||0,raised:Number(n.raised)||0,
  url:BASE+"?need="+encodeURIComponent(n.id),
  file:"sanad-need-"+String(n.id).replace(/[^\w-]/g,"")+".png",
  shareText:fill(t("shneed"),{n:n.title})};
}
if($("shr"))$("shr").onclick=function(){openCard("general",generalData())};
if($("frsh"))$("frsh").onclick=function(){openCard("friday",fridayData())};

function bindNeedShare(){
 var bs=$("needslist")?$("needslist").querySelectorAll(".shbtn"):[];
 for(var i=0;i<bs.length;i++)(function(h){
  var b=h.previousElementSibling;
  var id=b&&b.getAttribute?b.getAttribute("data-need"):null;
  if(!id)return;
  h.onclick=function(){
   var n=(CNT.needs||[]).filter(function(x){return String(x.id)===String(id)})[0];
   if(n)openCard("urgent",needData(n));
  };
 })(bs[i]);
}
var _renderNeeds=renderNeeds;
renderNeeds=function(){_renderNeeds();bindNeedShare()};
bindNeedShare();

/* QR / shared link straight to the donate tab */
window.SanadQR={draw:drawQr};if(location.hash==="#donate")goTab("donate");
})();
