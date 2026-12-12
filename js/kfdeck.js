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
 el("rect",{x:-3000,y:-3000,width:7000,height:3460,fill:"url(#"+uid+"sky)"},s1);el("rect",{x:-3000,y:460,width:7000,height:3000,fill:"url(#"+uid+"sea)"},s1);
 var wl=455,dh=Math.min(24,320/top),L0=80,L1=930;function yd(d){return wl-dh*(d-1)}
 var hullTop=yd(5),topY=yd(top+1),supL=L0+120,supR=L1-40;
 var hull="M"+(L0+40)+" "+(wl+22)+" C "+(L0+12)+" "+(wl+5)+" "+(L0-8)+" "+(hullTop+40)+" "+(L0-14)+" "+hullTop+" L "+(L1-6)+" "+hullTop+" L "+L1+" "+(wl-6)+" L "+(L1-18)+" "+(wl+22)+" Z";
 var sup="M"+(L0+10)+" "+hullTop+" L "+(supL-60)+" "+yd(9)+" L "+(supL-30)+" "+yd(top-1)+" L "+supL+" "+topY+" L "+(supR-90)+" "+topY+" L "+(supR-90)+" "+yd(top-1)+" L "+(supR-40)+" "+yd(top-1)+" L "+(supR-40)+" "+yd(top-3)+" L "+supR+" "+yd(top-3)+" L "+supR+" "+yd(top-5)+" L "+(L1-14)+" "+yd(top-5)+" L "+(L1-6)+" "+hullTop+" Z";
 el("clipPath",{id:uid+"ship"},defs).appendChild(el("path",{d:hull+" "+sup}));
 el("path",{d:sup,fill:"#FFFFFF",stroke:"#B9C8DA","stroke-width":1.5},s1);
 el("path",{d:hull,fill:"#FFFFFF",stroke:"#B9C8DA","stroke-width":1.5},s1);
 el("path",{d:"M"+(L0+30)+" "+(wl+10)+" L "+(L1-10)+" "+(wl+10)+" L "+(L1-14)+" "+(wl+22)+" L "+(L0+46)+" "+(wl+22)+" Z",fill:"#0B2A72"},s1);
 el("path",{d:"M"+(L0+20)+" "+(wl-6)+" C "+(L0+260)+" "+(wl-26)+" "+(L0+420)+" "+(wl+6)+" "+(L1-8)+" "+(wl-14),fill:"none",stroke:"#2F8FEA","stroke-width":5,"stroke-linecap":"round"},s1);
 var gw=el("g",{"clip-path":"url(#"+uid+"ship)"},s1);
 for(var d=3;d<=top;d++){var y=yd(d)+dh*.28,bal=d>=6&&d<=top-4;for(var x=L0+30;x<L1-20;x+=bal?9:14){el("rect",{x:x,y:y,width:bal?6:5,height:dh*(bal?.5:.32),rx:1,fill:bal?"#3C5C86":"#5E7FA6",opacity:bal?.85:.7},gw)}}
 for(var x=L0+230;x<L1-180;x+=34)el("rect",{x:x,y:yd(5)+2,width:28,height:dh*.7,rx:dh*.3,fill:"#F28C28",stroke:"#C96A12","stroke-width":1},s1);
 el("rect",{x:supL-26,y:yd(top-1)+3,width:70,height:dh*.45,fill:"#0B2A72",rx:2},s1);
 var fx=L1-260;el("path",{d:"M"+fx+" "+topY+" L "+(fx+10)+" "+(topY-48)+" L "+(fx+72)+" "+(topY-48)+" L "+(fx+84)+" "+topY+" Z",fill:"#0B2A72"},s1);el("rect",{x:fx+12,y:topY-40,width:58,height:9,fill:"#2F8FEA"},s1);
 var hl=el("rect",{x:L0-20,y:yd(deck)+1,width:L1-L0+40,height:dh-2,fill:"#FFD43B",opacity:.85,"clip-path":"url(#"+uid+"ship)"},s1);
 var tg=el("g",{},s1);el("rect",{x:L1-150,y:yd(deck)-dh-30,width:130,height:32,rx:16,fill:"#0B2A72"},tg);var tt1=el("text",{x:L1-85,y:yd(deck)-dh-8,"text-anchor":"middle","font-size":18,"font-weight":800,fill:"#FFD43B"},tg);tt1.textContent="Deck "+deck;
 el("line",{x1:L1-85,y1:yd(deck)-dh+2,x2:L1-85,y2:yd(deck)+dh*.4,stroke:"#0B2A72","stroke-width":2},tg);
 var nm=el("text",{x:(L0+L1)/2,y:wl+52,fill:"#fff","font-size":22,"font-weight":800,"text-anchor":"middle"},s1);nm.textContent=ship;
 var b1=el("text",{x:L0,y:wl+52,fill:"#BFD9F7","font-size":16},s1);b1.textContent="◀ Bug";var b2=el("text",{x:L1,y:wl+52,fill:"#BFD9F7","font-size":16,"text-anchor":"end"},s1);b2.textContent="Heck ▶";
 /* ---------- Szene 2: Deck von oben ---------- */
 var s2=el("g",{opacity:0},svg),cy=280,hw=118;
 el("rect",{x:-3000,y:-3000,width:7000,height:7000,fill:"url(#"+uid+"sea)"},s2);
 var wv=el("g",{opacity:.25},s2);for(var i=0;i<10;i++)el("path",{d:"M-100 "+(20+i*58)+" q 20 -8 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0",fill:"none",stroke:"#7DB8F5","stroke-width":2},wv);
 var deckPath="M"+BOW+" "+cy+" C "+(BOW+40)+" "+(cy-hw*.55)+" "+(BOW+120)+" "+(cy-hw)+" "+(BOW+230)+" "+(cy-hw)+" L "+(STN-20)+" "+(cy-hw)+" Q "+STN+" "+(cy-hw)+" "+STN+" "+(cy-hw+24)+" L "+STN+" "+(cy+hw-24)+" Q "+STN+" "+(cy+hw)+" "+(STN-20)+" "+(cy+hw)+" L "+(BOW+230)+" "+(cy+hw)+" C "+(BOW+120)+" "+(cy+hw)+" "+(BOW+40)+" "+(cy+hw*.55)+" "+BOW+" "+cy+" Z";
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
  return{x:x,y:isS?(inner?yInS:yOutS):(inner?yInB:yOutB),h:inner?RI:RO,t:t}}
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
