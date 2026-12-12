/* Kabinen-Finder: eigene Darstellung der Kabinenlage mit Zoom-Animation.
   Kein Deckplan der Reederei: Die Grafik wird aus den Kabinendaten (Nummer, Seite, Art, Abstand zum nächsten
   Treppenhaus) berechnet. Kabinen, Treppenhäuser und Lücken liegen dadurch an der richtigen Stelle. */
(function(){
var NS="http://www.w3.org/2000/svg";
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function typ(c){c=c||"";return /Innen/.test(c)?"in":/Suite/.test(c)?"su":/Außen|Meerblick/.test(c)?"au":/Balkon|Veranda/.test(c)?"ba":"x"}
var COL={in:"#A9B8CC",au:"#5AA9F2",ba:"#22A565",su:"#D4A82A",x:"#A9B8CC"};
var SW=0.6; /* Breite eines Treppenhauses in Kabinenbreiten */
function code(r){var m=r&&r[10]?/^([A-G])(\d+)([vh])$/.exec(r[10]):null;return m?{l:m[1],n:+m[2],d:m[3]}:null}
/* Lage der Treppenhäuser aus aufeinanderfolgenden Kabinen ableiten (für das ganze Schiff gemittelt) */
function stairs(D){var rows={};Object.keys(D).forEach(function(k){var n=+k,c=code(D[k]);if(!c)return;var key=Math.floor(n/1000)+"_"+(n%2);(rows[key]=rows[key]||[]).push([n,c])});
 var del={};Object.keys(rows).forEach(function(k){var a=rows[k].sort(function(x,y){return x[0]-y[0]});for(var i=1;i<a.length;i++){var p=a[i-1][1],q=a[i][1];if(p.l!==q.l&&p.d==="v"&&q.d==="h"){var key=p.l+q.l;(del[key]=del[key]||[]).push(SW+p.n+q.n+2)}}});
 var X={A:0},L="ABCDEFG";for(var i=1;i<L.length;i++){var k=L[i-1]+L[i];if(del[k]&&X[L[i-1]]!==undefined){var v=del[k].slice().sort(function(a,b){return a-b});X[L[i]]=X[L[i-1]]+v[Math.floor(v.length/2)]}}
 return X}
function make(ship,cab,data){
 cab=+cab;var deck=Math.floor(cab/1000),side=cab%2===0?"s":"b",D=(data&&typeof data==="object")?data:{};
 var keys=Object.keys(D).filter(function(k){return /^\d+$/.test(k)}).map(Number),dset={};keys.forEach(function(n){dset[Math.floor(n/1000)]=1});var dl=Object.keys(dset).map(Number).sort(function(a,b){return a-b});
 var big=/Relax|Flow/.test(ship),top=Math.max(deck+2,dl.length?dl[dl.length-1]+1:15,big?17:15);
 var W=1000,H=560,BOW=55,STN=950,X0=BOW+95,X1=STN-25,ABS=!!(D[String(cab)]&&typeof D[String(cab)][11]==="number");
 var ST,xs={},minx=1e9,maxx=-1e9,cw=6,px;
 if(ABS){ST={};var acc={};keys.forEach(function(n){var r=D[String(n)],c=code(r);if(c&&c.n===0&&typeof r[11]==="number")(acc[c.l]=acc[c.l]||[]).push(r[11])});Object.keys(acc).forEach(function(k){var a=acc[k];ST[k]=a.reduce(function(s,v){return s+v},0)/a.length});if(!Object.keys(ST).length)ST=D._st||{};keys.forEach(function(n){var r=D[String(n)];if(r&&typeof r[11]==="number")xs[n]=r[11]});
  px=function(x){return BOW+x*(STN-BOW)};
  var sp=keys.filter(function(n){return Math.floor(n/1000)===deck&&n%2===cab%2&&xs[n]!==undefined}).map(function(n){return px(xs[n])}).sort(function(a,b){return a-b}),ds=[];for(var i=1;i<sp.length;i++){var g=sp[i]-sp[i-1];if(g>0.5)ds.push(g)}ds.sort(function(a,b){return a-b});cw=ds.length?Math.min(12,ds[Math.floor(ds.length*.3)]):6}
 else{ST=stairs(D);keys.forEach(function(n){var c=code(D[String(n)]);if(!c||ST[c.l]===undefined)return;var x=ST[c.l]+(c.d==="v"?1:-1)*(SW/2+c.n+.5);xs[n]=x;if(x<minx)minx=x;if(x>maxx)maxx=x});
  if(xs[cab]===undefined){minx=0;maxx=100}px=function(x){return X0+(x-minx)/((maxx-minx)||1)*(X1-X0)};cw=xs[cab]!==undefined?(X1-X0)/((maxx-minx)||1):6}
 var exact=xs[cab]!==undefined;
 var wrap=document.createElement("div");wrap.className="kfdk";
 var svg=el("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Lage der Kabine "+cab+" auf Deck "+deck+" der "+ship});wrap.appendChild(svg);
 var uid="k"+Math.random().toString(36).slice(2,7);
 var defs=el("defs",{},svg),g1=el("linearGradient",{id:uid+"sea",x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:0,"stop-color":"#0D4AA6"},g1);el("stop",{offset:1,"stop-color":"#062A5C"},g1);
 var g2=el("linearGradient",{id:uid+"sky",x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:0,"stop-color":"#5FB4F5"},g2);el("stop",{offset:1,"stop-color":"#D3EAFB"},g2);
 /* ---------- Szene 1: Seitenansicht ---------- */
 var s1=el("g",{},svg);
 el("rect",{x:-3000,y:-3000,width:7000,height:3432,fill:"url(#"+uid+"sky)"},s1);el("rect",{x:-3000,y:432,width:7000,height:3000,fill:"url(#"+uid+"sea)"},s1);
 var wl=432,L0=70,L1=935;
 /* Seitenansicht nach Bauform: Proportionen nach Seitenansichten der Schiffe, eigene Zeichnung (Bug links) */
 var CL=/Relax|Flow/.test(ship)?"r":/ [127]$/.test(ship)?"a":"b";
 var C={
  b:{BX:1345,SX:80,WL:298,NT:213,GT:118,gtd:12,
   hull:[[120,298],[84,290],[86,276],[110,262],[112,213],[1300,213],[1346,207],[1322,250],[1300,286],[1270,298]],
   sup:[[112,213],[118,204],[126,204],[128,194],[134,194],[136,184],[140,184],[142,172],[146,172],[148,160],[150,160],[152,140],[156,118],[1190,118],[1206,132],[1232,190],[1252,213]],
   up:[[222,118],[226,96],[420,96],[420,84],[612,84],[612,96],[905,96],[915,70],[1160,70],[1172,92],[1185,118]],
   fun:[[437,86],[446,24],[470,14],[500,12],[540,86]],funTop:[[452,10],[492,4]],domes:[[330,70,10],[580,68,9],[712,78,10]],mast:[1040,22,64],
   glass:[],bridge:[[1170,128],[1218,128],[1222,146],[1170,146]],boats:[[315,345],[360,400],[455,490],[505,545],[700,770],[820,890],[905,945],[955,995],[1005,1040]],stern:[]},
  a:{BX:1350,SX:78,WL:300,NT:213,GT:120,gtd:12,
   hull:[[118,300],[80,292],[84,278],[106,264],[110,213],[1305,213],[1350,208],[1326,252],[1302,288],[1272,300]],
   sup:[[110,213],[116,204],[124,204],[126,194],[132,194],[134,184],[138,184],[140,172],[144,172],[146,158],[150,140],[156,120],[1165,120],[1185,132],[1225,195],[1240,213]],
   up:[[205,120],[208,98],[400,98],[405,80],[580,80],[585,98],[895,98],[905,60],[1120,60],[1150,96],[1165,120]],
   fun:[[418,80],[430,22],[455,8],[480,4],[522,80]],funTop:[[440,6],[478,0]],domes:[[285,58,11],[697,72,10],[937,55,10]],mast:[1000,24,60],
   glass:[[215,100,410,74]],bridge:[[1150,132],[1200,132],[1205,150],[1150,150]],boats:[[300,345],[395,440],[478,520],[670,740],[765,835],[860,905],[915,958],[970,1010]],stern:[]},
  r:{BX:1352,SX:80,WL:298,NT:213,GT:120,gtd:15,
   hull:[[120,298],[84,290],[88,276],[106,262],[108,213],[1300,213],[1352,206],[1328,250],[1305,286],[1275,298]],
   sup:[[108,213],[118,200],[132,200],[136,186],[142,186],[146,172],[150,172],[154,150],[158,120],[1195,120],[1215,130],[1238,180],[1255,205]],
   up:[[200,120],[204,96],[270,96],[272,46],[300,46],[300,70],[360,70],[362,96],[455,96],[460,40],[600,40],[604,96],[740,96],[750,70],[900,70],[905,60],[1180,60],[1210,96],[1218,120]],
   fun:[[480,40],[492,18],[540,14],[570,40]],funTop:[[500,12],[538,8]],domes:[[345,60,8],[565,52,9],[618,52,9]],mast:[1065,30,60],
   glass:[[745,105,900,62],[355,108,450,92]],bridge:[[1205,126],[1240,126],[1246,140],[1205,140]],boats:[[245,300],[315,365],[378,430],[442,493],[508,562],[778,830],[846,902]],stern:[[600,228,690,268]],twin:[[830,60,846,36],[858,60,874,36]]}
 }[CL];
 var s=(L1-L0)/(C.BX-C.SX),WLs=432;function T(p){return[L0+(C.BX-p[0])*s,WLs+(p[1]-C.WL)*s]}
 function poly(a){return"M"+a.map(function(p){return T(p).map(function(v){return v.toFixed(1)}).join(" ")}).join(" L ")+" Z"}
 var kk=(C.NT-C.GT)/(C.gtd-4),k4=(C.WL-C.NT)/2.6;
 function yb(d){var y=d>=5?C.NT-(d-5)*kk:C.NT+(5-d)*k4;return WLs+(y-C.WL)*s}
 function yt(d){return d>=5?yb(d)-kk*s:yb(d)-k4*s}
 var hullP=poly(C.hull),supP=poly(C.sup),upP=poly(C.up);
 el("clipPath",{id:uid+"ship"},defs).appendChild(el("path",{d:hullP+" "+supP+" "+upP}));
 var gs=el("linearGradient",{id:uid+"wh",x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:0,"stop-color":"#FFFFFF"},gs);el("stop",{offset:1,"stop-color":"#E3EAF2"},gs);
 /* Unterwasserschiff andeuten */
 var uw=T([C.SX+50,C.WL]),uw2=T([C.BX-40,C.WL]);el("path",{d:"M"+uw[0]+" "+WLs+" L "+uw2[0]+" "+WLs+" Q "+(uw2[0]-6)+" "+(WLs+16)+" "+(uw2[0]-30)+" "+(WLs+18)+" L "+(uw[0]+24)+" "+(WLs+18)+" Z",fill:"#294536",opacity:.45},s1);
 el("path",{d:upP,fill:"url(#"+uid+"wh)",stroke:"#A9B9CC","stroke-width":1},s1);
 el("path",{d:supP,fill:"url(#"+uid+"wh)",stroke:"#A9B9CC","stroke-width":1},s1);
 var gw=el("g",{"clip-path":"url(#"+uid+"ship)"},s1);
 /* Balkonraster */
 for(var d=6;d<=C.gtd;d++){var y0=yt(d)+kk*s*.12,h=kk*s*.72;var xa=T([1180,0])[0],xb=T([150+(C.gtd-d)*0,0])[0];
  el("rect",{x:xa,y:y0,width:xb-xa,height:h,fill:"#5C6670"},gw);el("rect",{x:xa,y:y0+h*.6,width:xb-xa,height:h*.4,fill:"#9AA6B2"},gw);
  for(var x=xa;x<xb;x+=6.2)el("rect",{x:x,y:y0,width:1.1,height:h,fill:"#E9EEF3"},gw)}
 /* Fensterband oberes Deck */
 var ua=T([1170,0])[0],ub=T([215,0])[0],uy=WLs+(C.GT-14-C.WL)*s;el("rect",{x:ua,y:uy,width:ub-ua,height:8*s,fill:"#4E6A82"},gw);
 /* Rumpf dunkelblau mit weißer Zierlinie */
 el("path",{d:hullP,fill:"#16264F",stroke:"#0C1733","stroke-width":1},s1);
 var ln=[T([150,282]),T([700,270]),T([1050,262]),T([1335,214])];el("path",{d:"M"+ln[0][0]+" "+ln[0][1]+" C "+ln[1][0]+" "+ln[1][1]+" "+ln[2][0]+" "+ln[2][1]+" "+ln[3][0]+" "+ln[3][1],fill:"none",stroke:"#FFFFFF","stroke-width":1.6,opacity:.9},s1);
 var bl=[T([130,292]),T([1310,292])];el("line",{x1:bl[0][0],y1:bl[0][1],x2:bl[1][0],y2:bl[1][1],stroke:"#6EC1FF","stroke-width":1.4,opacity:.8},s1);
 for(var x=300;x<1260;x+=18){var p=T([x,250]);el("rect",{x:p[0],y:p[1],width:3*s,height:3*s,fill:"#8FB3D9",opacity:.7},s1)}
 /* Rettungsboot-Nische und Boote */
 var ra=T([1045,212]),rb=T([300,236]);el("rect",{x:ra[0],y:ra[1],width:rb[0]-ra[0],height:rb[1]-ra[1],fill:"#0E1A38"},s1);
 C.boats.forEach(function(b){var p=T([b[1],214]),q=T([b[0],231]);el("rect",{x:p[0],y:p[1],width:q[0]-p[0],height:q[1]-p[1],rx:4,fill:"#E8642C",stroke:"#B8461A","stroke-width":.8},s1);el("rect",{x:p[0]+1,y:p[1],width:q[0]-p[0]-2,height:(q[1]-p[1])*.4,rx:3,fill:"#F4F4F4"},s1)});
 C.stern.forEach(function(g){var p=T([g[2],g[1]]),q=T([g[0],g[3]]);el("rect",{x:p[0],y:p[1],width:q[0]-p[0],height:q[1]-p[1],fill:"#5E89B5",opacity:.9},s1)});
 /* Brücke, Glaskuppeln, Kuppeln, Mast, Schornstein */
 el("path",{d:poly(C.bridge),fill:"#FFFFFF",stroke:"#A9B9CC"},s1);var bw=T([1215,135]),bw2=T([1172,141]);el("rect",{x:bw[0],y:bw[1],width:bw2[0]-bw[0],height:bw2[1]-bw[1],fill:"#22344F"},s1);
 C.glass.forEach(function(g){var p=T([g[2],g[3]]),q=T([g[0],g[1]]);var cx=(p[0]+q[0])/2;el("path",{d:"M"+q[0]+" "+q[1]+" Q "+cx+" "+(p[1]-6)+" "+p[0]+" "+q[1]+" Z",fill:"#7FA7C9",stroke:"#FFFFFF","stroke-width":1.2,opacity:.95},s1)});
 C.domes.forEach(function(d){var p=T([d[0],d[1]]);el("line",{x1:p[0],y1:p[1],x2:p[0],y2:p[1]+d[2]*s*1.8,stroke:"#B9C6D5","stroke-width":2},s1);el("circle",{cx:p[0],cy:p[1],r:d[2]*s,fill:"#F7F9FB",stroke:"#B9C6D5"},s1)});
 var m=T([C.mast[0],C.mast[1]]),m2=T([C.mast[0],C.mast[2]]);el("line",{x1:m[0],y1:m[1],x2:m2[0],y2:m2[1],stroke:"#8495AA","stroke-width":2.5},s1);el("line",{x1:m[0]-7,y1:m[1]+8,x2:m[0]+7,y2:m[1]+8,stroke:"#8495AA","stroke-width":2},s1);
 (C.twin||[]).forEach(function(t){var p=T([t[2],t[3]]),q=T([t[0],t[1]]);el("rect",{x:p[0],y:p[1],width:q[0]-p[0],height:q[1]-p[1],rx:3,fill:"#D8C7A8",stroke:"#B9A685"},s1)});
 el("path",{d:poly(C.fun),fill:"#FFFFFF",stroke:"#A9B9CC"},s1);
 var fy=C.fun[0][1],fa=T([C.fun[1][0],C.fun[1][1]+ (fy-C.fun[1][1])*.05]);var fpts=C.fun.map(function(p){return[p[0],Math.min(p[1],fy-(fy-C.fun[2][1])*.35)]});
 el("path",{d:poly(C.fun.filter(function(p,i){return i>0&&i<C.fun.length-1}).concat([[C.fun[C.fun.length-1][0]-8,fy-(fy-C.fun[2][1])*.45],[C.fun[0][0]+6,fy-(fy-C.fun[2][1])*.45]])),fill:"#16264F"},s1);
 var ft=C.funTop;var f1=T(ft[1]),f2=T([ft[0][0],ft[0][1]+10]);el("rect",{x:f1[0],y:f1[1],width:f2[0]-f1[0],height:f2[1]-f1[1],fill:"#2A2F36",rx:2},s1);
 var wv=[T([C.fun[0][0]+10,fy-(fy-C.fun[2][1])*.62]),T([C.fun[4]?C.fun[4][0]-12:C.fun[3][0]-12,fy-(fy-C.fun[2][1])*.7])];el("path",{d:"M"+wv[0][0]+" "+wv[0][1]+" q "+((wv[1][0]-wv[0][0])/2)+" 6 "+(wv[1][0]-wv[0][0])+" "+(wv[1][1]-wv[0][1]),fill:"none",stroke:"#6EC1FF","stroke-width":2.4,"stroke-linecap":"round"},s1);
 /* Name am Bug */
 var nmp=T([1240,226]);var nmt=el("text",{x:nmp[0],y:nmp[1],fill:"#FFFFFF","font-size":9,"font-weight":700},s1);nmt.textContent=ship;
 function yd(d){return yb(d)}var dh=0;
 var hl=el("rect",{x:L0-20,y:yt(deck)+.5,width:L1-L0+40,height:Math.max(3,yb(deck)-yt(deck)-1),fill:"#FFD43B",opacity:.85,"clip-path":"url(#"+uid+"ship)"},s1);
 var tg=el("g",{},s1);el("rect",{x:L1-150,y:yt(deck)-44,width:130,height:32,rx:16,fill:"#0B2A72"},tg);var tt1=el("text",{x:L1-85,y:yt(deck)-22,"text-anchor":"middle","font-size":18,"font-weight":800,fill:"#FFD43B"},tg);tt1.textContent="Deck "+deck;
 el("line",{x1:L1-85,y1:yt(deck)-12,x2:L1-85,y2:(yt(deck)+yb(deck))/2,stroke:"#0B2A72","stroke-width":2},tg);
 var nm=el("text",{x:(L0+L1)/2,y:wl+70,fill:"#fff","font-size":22,"font-weight":800,"text-anchor":"middle"},s1);nm.textContent=ship;
 var b1=el("text",{x:L0,y:wl+70,fill:"#BFD9F7","font-size":16},s1);b1.textContent="◀ Bug";var b2=el("text",{x:L1,y:wl+70,fill:"#BFD9F7","font-size":16,"text-anchor":"end"},s1);b2.textContent="Heck ▶";
 /* ---------- Szene 2: Deck von oben ---------- */
 var s2=el("g",{opacity:0},svg),cy=280,hw=118;
 el("rect",{x:-3000,y:-3000,width:7000,height:7000,fill:"url(#"+uid+"sea)"},s2);
 var wv=el("g",{opacity:.25},s2);for(var i=0;i<10;i++)el("path",{d:"M-100 "+(20+i*58)+" q 20 -8 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0",fill:"none",stroke:"#7DB8F5","stroke-width":2},wv);
 var deckPath="M"+BOW+" "+cy+" C "+(BOW+40)+" "+(cy-hw*.55)+" "+(BOW+120)+" "+(cy-hw)+" "+(BOW+230)+" "+(cy-hw)+" L "+(STN-20)+" "+(cy-hw)+" Q "+STN+" "+(cy-hw)+" "+STN+" "+(cy-hw+24)+" L "+STN+" "+(cy+hw-24)+" Q "+STN+" "+(cy+hw)+" "+(STN-20)+" "+(cy+hw)+" L "+(BOW+230)+" "+(cy+hw)+" C "+(BOW+120)+" "+(cy+hw)+" "+(BOW+40)+" "+(cy+hw*.55)+" "+BOW+" "+cy+" Z";
 var HP=ABS&&D._hull&&D._hull[String(deck)],HWs=hw*0.9;
 function hx(x){return BOW+x*(STN-BOW)}
 if(HP&&HP.length>8)deckPath="M"+HP.map(function(p){return hx(p[0]).toFixed(1)+" "+(cy+p[1]*HWs).toFixed(1)}).join(" L ")+" Z";
 function edgeQ(x,isS){if(!HP)return isS?-hw/HWs:hw/HWs;var best=null;for(var i=0;i<HP.length;i++){var p=HP[i];if(Math.abs(hx(p[0])-x)<10&&(isS?p[1]<0:p[1]>0)){var v=Math.abs(p[1]);if(best===null||v>best)best=v}}return (best===null?1:best)*(isS?-1:1)}
 /* Rettungsboote: Lage aus der Seitenansicht der Bauform, außen am Rumpf auf Deck 5 und 6 */
 var LB=el("g",{},s2);
 if(deck===5||deck===6){C.boats.forEach(function(b){var xa=hx((C.BX-b[1])/(C.BX-C.SX)),xb=hx((C.BX-b[0])/(C.BX-C.SX));[true,false].forEach(function(isS){var m=0;for(var t=0;t<=4;t++)m=Math.max(m,Math.abs(edgeQ(xa+(xb-xa)*t/4,isS)));var e=cy+(isS?-m:m)*HWs,y=isS?e-18:e+4;el("rect",{x:xa,y:y,width:xb-xa,height:14,rx:7,fill:"#E8642C",stroke:"#FFFFFF","stroke-width":1.5},LB)})});
  var lbt=el("text",{x:hx((C.BX-C.boats[0][1])/(C.BX-C.SX)),y:cy-hw-44,"font-size":14,fill:"#FFB48A"},LB);lbt.textContent=deck===6?"Rettungsboote (hängen direkt unter Deck 6)":"Rettungsboote"}
 el("path",{d:deckPath,fill:"#EEF3F9",stroke:"#FFFFFF","stroke-width":5},s2);
 el("clipPath",{id:uid+"deck"},defs).appendChild(el("path",{d:deckPath}));
 var g=el("g",{"clip-path":"url(#"+uid+"deck)"},s2);
 /* Zeilen: außen | Flur | innen | innen | Flur | außen */
 var RO=44,RI=30,CO=16,yOutS=cy-hw+6,yCorS=yOutS+RO,yInS=yCorS+CO,yInB=cy+2,yCorB=yInB+RI,yOutB=yCorB+CO;
 el("rect",{x:X0-8,y:yCorS,width:X1-X0+16,height:CO,fill:"#D2DDEA"},g);el("rect",{x:X0-8,y:yCorB,width:X1-X0+16,height:CO,fill:"#D2DDEA"},g);
 el("rect",{x:X0-8,y:yInS,width:X1-X0+16,height:yCorB-yInS,fill:"#E2E9F2"},g);
 var same=keys.filter(function(n){return Math.floor(n/1000)===deck});if(same.indexOf(cab)<0)same.push(cab);
 function cabPos(n){var r=D[String(n)],t=typ(r&&r[6]),isS=n%2===0,inner=t==="in"||(r&&r[12]==="i"&&t!=="ba"&&t!=="su"&&t!=="au");var x=exact&&xs[n]!==undefined?px(xs[n]):null;
  if(x===null){if(n!==cab)return null;x=X0+Math.min(1,(n%1000)/260)*(X1-X0)}
  var y=isS?(inner?yInS:yOutS):(inner?yInB:yOutB);if(HP&&!inner){var e=cy+edgeQ(x,isS)*HWs;y=isS?Math.min(yOutS,e+4):Math.max(yOutB,e-4-RO)}
  return{x:x,y:y,h:inner?RI:RO,t:t}}
 same.forEach(function(n){var p=cabPos(n);if(!p)return;el("rect",{x:p.x-cw*.45,y:p.y,width:Math.max(1.5,cw*.9),height:p.h-2,rx:Math.min(1.5,cw*.2),fill:n===cab?"#E8463A":COL[p.t]},g)});
 if(exact)Object.keys(ST).forEach(function(k){if(ABS&&typeof ST[k]!=="number")return;var x=px(ST[k]);if(x<X0-20||x>X1+20)return;var w=Math.max(14,cw*2.5);el("rect",{x:x-w/2,y:yCorS,width:w,height:yCorB+CO-yCorS,rx:3,fill:"#BCCDE2"},g);el("circle",{cx:x,cy:cy,r:Math.max(9,w*.45),fill:"#0A6FD8"},g);var t=el("text",{x:x,y:cy+5,"text-anchor":"middle","font-size":13,fill:"#fff","font-weight":800},g);t.textContent=k});
 var l1=el("text",{x:(X0+X1)/2,y:cy-hw-26,"font-size":17,fill:"#CFE3FA","text-anchor":"middle"},s2);l1.textContent="Steuerbord (rechts in Fahrtrichtung)";
 var l2=el("text",{x:(X0+X1)/2,y:cy+hw+42,"font-size":17,fill:"#CFE3FA","text-anchor":"middle"},s2);l2.textContent="Backbord (links in Fahrtrichtung)";
 var l3=el("text",{x:BOW,y:cy-hw-14,"font-size":17,fill:"#CFE3FA"},s2);l3.textContent="◀ Bug";
 var l4=el("text",{x:STN,y:cy-hw-14,"font-size":17,fill:"#CFE3FA","text-anchor":"end"},s2);l4.textContent="Deck "+deck;
 var me=cabPos(cab),mx=me.x,my=me.y+me.h/2;
 var pin=el("g",{transform:"translate("+mx+" "+my+")"},s2);el("circle",{r:14,fill:"none",stroke:"#E8463A","stroke-width":4,class:"kfpulse"},pin);
 var dy=side==="s"?(me.h===RI?-46:-48):(me.h===RI?46:48);if(me.h!==RI)dy=side==="s"?-(me.h/2+24):(me.h/2+24);
 var tag=el("g",{transform:"translate(0 "+dy+")"},pin);el("rect",{x:-60,y:-16,width:120,height:32,rx:16,fill:"#E8463A",stroke:"#fff","stroke-width":2},tag);var tx=el("text",{y:6,"text-anchor":"middle","font-size":16,fill:"#fff","font-weight":800},tag);tx.textContent="Kabine "+cab;
 var leg=document.createElement("p");leg.className="kfdkleg";leg.innerHTML='<i style="background:#E8463A"></i>deine Kabine <i style="background:'+COL.ba+'"></i>Balkon <i style="background:'+COL.au+'"></i>Außen <i style="background:'+COL.in+'"></i>Innen <i style="background:'+COL.su+'"></i>Suite <i style="background:#0A6FD8;border-radius:50%"></i>Treppenhaus';
 wrap.appendChild(leg);var note=document.createElement("p");note.className="kfdknote";note.textContent=exact?"Eigene Darstellung aus den Kabinendaten – Kabinen, Lücken und Treppenhäuser an der richtigen Stelle, nicht maßstabsgetreu.":"Eigene, vereinfachte Darstellung – für dieses Schiff fehlen uns noch die genauen Kabinendaten.";wrap.appendChild(note);
 var rb=document.createElement("button");rb.type="button";rb.className="kfdkre";rb.textContent="↻ Noch einmal zoomen";wrap.appendChild(rb);
 var zw=400,V0=[0,0,W,H],V1=[Math.max(0,Math.min(mx-zw/2,W-zw)),cy-hw-34,zw,2*hw+68],raf=0;
 function setVB(v){svg.setAttribute("viewBox",v.join(" "))}
 function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
 function play(){cancelAnimationFrame(raf);setVB(V0);s1.setAttribute("opacity",1);s2.setAttribute("opacity",0);
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){s1.setAttribute("opacity",0);s2.setAttribute("opacity",1);setVB(V1);return}
  var t0=null;function f(ts){if(!t0)t0=ts;var t=(ts-t0)/1000;
   hl.setAttribute("opacity",t<1.6?(.55+.4*Math.abs(Math.sin(t*4))):.85);
   if(t<1.8){s1.setAttribute("opacity",1)}else if(t<2.6){var a=(t-1.8)/.8;s1.setAttribute("opacity",1-a);s2.setAttribute("opacity",a)}else{s1.setAttribute("opacity",0);s2.setAttribute("opacity",1)}
   if(t>2.8){var z=ease(Math.min(1,(t-2.8)/2));setVB(V0.map(function(v,i){return v+(V1[i]-v)*z}))}
   if(t<4.9)raf=requestAnimationFrame(f)}
  raf=requestAnimationFrame(f)}
 rb.addEventListener("click",play);
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();play()}},{threshold:.4});setTimeout(function(){io.observe(svg)},50)}else setTimeout(play,300);
 return wrap}
window.KFDeck={make:make};
})();
