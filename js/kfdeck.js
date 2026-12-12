/* Kabinen-Finder: eigene, schematische Darstellung der Kabinenlage mit Zoom-Animation.
   Kein Deckplan der Reederei, sondern eine eigene Grafik aus Kabinennummer, Deck und Lage. */
(function(){
var NS="http://www.w3.org/2000/svg";
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function typ(c){c=c||"";return /Innen/.test(c)?"in":/Suite/.test(c)?"su":/Außen|Meerblick/.test(c)?"au":/Balkon|Veranda/.test(c)?"ba":"x"}
var COL={in:"#9FB3C8",au:"#5AA9F2",ba:"#1E9E5A",su:"#C9A227",x:"#9FB3C8"};
function make(ship,cab,data){
 cab=+cab;var deck=Math.floor(cab/1000),side=cab%2===0?"s":"b",D=(data&&typeof data==="object")?data:{};
 var keys=Object.keys(D).map(Number),decks={};keys.forEach(function(n){decks[Math.floor(n/1000)]=1});
 var dl=Object.keys(decks).map(Number).sort(function(a,b){return a-b});var top=Math.max(deck+3,dl.length?dl[dl.length-1]+3:15);
 var same=keys.filter(function(n){return Math.floor(n/1000)===deck});if(same.indexOf(cab)<0)same.push(cab);
 var W=1000,H=560,X0=150,X1=860;
 function xs(list){list.sort(function(a,b){return a-b});var m={},N=list.length;list.forEach(function(n,i){m[n]=X0+(N>1?i/(N-1):.5)*(X1-X0)});return m}
 var sb=xs(same.filter(function(n){return n%2===0})),bb=xs(same.filter(function(n){return n%2===1}));
 var wrap=document.createElement("div");wrap.className="kfdk";
 var svg=el("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Lage der Kabine "+cab+" auf Deck "+deck+" der "+ship});wrap.appendChild(svg);
 var defs=el("defs",{},svg),g1=el("linearGradient",{id:"kfsea",x1:0,y1:0,x2:0,y2:1},defs);el("stop",{offset:0,"stop-color":"#0B3D91"},g1);el("stop",{offset:1,"stop-color":"#06244F"},g1);
 el("rect",{x:-2000,y:-2000,width:5000,height:5000,fill:"url(#kfsea)"},svg);
 /* Wellen */
 var wv=el("g",{class:"kfwv",opacity:.35},svg);for(var i=0;i<9;i++)el("path",{d:"M-200 "+(40+i*62)+" q 25 -10 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0",fill:"none",stroke:"#5AA9F2","stroke-width":2},wv);
 /* Szene 1: Seitenansicht mit Decks */
 var s1=el("g",{class:"kfs1"},svg);
 var hy=430,dh=Math.min(20,260/top);
 el("path",{d:"M90 "+(hy-40)+" L 880 "+(hy-40)+" Q 930 "+(hy-40)+" 930 "+(hy-10)+" L 905 "+(hy+40)+" L 150 "+(hy+40)+" Q 110 "+(hy+40)+" 60 "+(hy-30)+" Z",fill:"#0A6FD8",stroke:"#fff","stroke-width":3},s1);
 el("rect",{x:180,y:hy-40-dh*(top-4),width:640,height:dh*(top-4),rx:14,fill:"#F4F8FD",stroke:"#fff","stroke-width":3},s1);
 for(var d=5;d<=top;d++){var y=hy-40-dh*(d-4);el("line",{x1:180,y1:y,x2:820,y2:y,stroke:"#C9D8EA","stroke-width":1},s1)}
 var ty=hy-40-dh*(deck-3);el("rect",{class:"kfhl",x:180,y:ty,width:640,height:dh,fill:"#FFD43B"},s1);
 var lt=el("text",{x:830,y:ty+dh*.75,fill:"#FFD43B","font-size":Math.max(16,dh),"font-weight":800},s1);lt.textContent="Deck "+deck;
 var nm=el("text",{x:500,y:hy+20,fill:"#fff","font-size":26,"font-weight":800,"text-anchor":"middle"},s1);nm.textContent=ship;
 var bw=el("text",{x:70,y:hy+75,fill:"#BFD9F7","font-size":20},s1);bw.textContent="◀ Bug";var hk=el("text",{x:930,y:hy+75,fill:"#BFD9F7","font-size":20,"text-anchor":"end"},s1);hk.textContent="Heck ▶";
 /* Szene 2: Deck von oben */
 var s2=el("g",{class:"kfs2",opacity:0},svg),cy=280,hw=120;
 el("path",{d:"M60 "+cy+" C 120 "+(cy-hw)+" 200 "+(cy-hw)+" 260 "+(cy-hw)+" L 900 "+(cy-hw)+" Q 940 "+(cy-hw)+" 940 "+(cy-hw+30)+" L 940 "+(cy+hw-30)+" Q 940 "+(cy+hw)+" 900 "+(cy+hw)+" L 260 "+(cy+hw)+" C 200 "+(cy+hw)+" 120 "+(cy+hw)+" 60 "+cy+" Z",fill:"#F4F8FD",stroke:"#fff","stroke-width":4},s2);
 el("rect",{x:X0-10,y:cy-14,width:X1-X0+20,height:28,rx:14,fill:"#E1EAF5"},s2);
 var gl=el("text",{x:(X0+X1)/2,y:cy+6,"font-size":15,fill:"#6B7F99","text-anchor":"middle","font-weight":700},s2);gl.textContent="Flur";
 /* Treppenhäuser aus den Lagecodes */
 var stw={};same.forEach(function(n){var r=D[String(n)];if(!r||!r[10])return;var m=/^([A-G])(\d+)([vh])$/.exec(r[10]);if(m&&+m[2]<=1){var x=(n%2?bb:sb)[n];(stw[m[1]]=stw[m[1]]||[]).push(x)}});
 var SX=Object.keys(stw).map(function(k){var a=stw[k];return[k,a.reduce(function(s,v){return s+v},0)/a.length]});SX.forEach(function(q){el("rect",{x:q[1]-11,y:cy-hw+8,width:22,height:2*hw-16,rx:6,fill:"#D6E4F5"},s2)});
 function row(map,isS){var N=Object.keys(map).length,cw=Math.max(2,Math.min(9,(X1-X0)/Math.max(1,N)*.72));Object.keys(map).forEach(function(n){var r=D[n],t=typ(r&&r[6]),x=map[n],inner=t==="in",y=isS?(inner?cy-60:cy-hw+10):(inner?cy+22:cy+hw-48),hgt=38;
  el("rect",{x:x-cw/2,y:y,width:cw,height:hgt,rx:Math.min(2,cw/3),fill:+n===cab?"#E8463A":COL[t],opacity:+n===cab?1:.85},s2)})}
 row(sb,true);row(bb,false);
 SX.forEach(function(q){el("circle",{cx:q[1],cy:cy,r:12,fill:"#0A6FD8"},s2);var tx=el("text",{x:q[1],y:cy+5,"font-size":13,"text-anchor":"middle",fill:"#fff","font-weight":800},s2);tx.textContent=q[0]});
 var lb1=el("text",{x:500,y:cy-hw-14,"font-size":18,fill:"#BFD9F7","text-anchor":"middle"},s2);lb1.textContent="Steuerbord (rechts in Fahrtrichtung)";
 var lb2=el("text",{x:500,y:cy+hw+28,"font-size":18,fill:"#BFD9F7","text-anchor":"middle"},s2);lb2.textContent="Backbord (links in Fahrtrichtung)";
 var bt=el("text",{x:40,y:cy-hw-14,"font-size":18,fill:"#BFD9F7"},s2);bt.textContent="◀ Bug";
 var me=D[String(cab)],mt=typ(me&&me[6]),mx=(side==="s"?sb:bb)[cab],my=side==="s"?(mt==="in"?cy-60:cy-hw+10):(mt==="in"?cy+22:cy+hw-48);
 var pin=el("g",{class:"kfpin",transform:"translate("+mx+" "+(my+19)+")"},s2);
 el("circle",{r:16,fill:"none",stroke:"#E8463A","stroke-width":4,class:"kfpulse"},pin);
 var tag=el("g",{transform:"translate(0 "+(side==="s"?48:-48)+")"},pin);el("rect",{x:-62,y:-17,width:124,height:34,rx:17,fill:"#E8463A"},tag);var tt=el("text",{y:6,"text-anchor":"middle","font-size":17,fill:"#fff","font-weight":800},tag);tt.textContent="Kabine "+cab;
 var leg=document.createElement("p");leg.className="kfdkleg";leg.innerHTML='<i style="background:#E8463A"></i>deine Kabine <i style="background:'+COL.ba+'"></i>Balkon <i style="background:'+COL.au+'"></i>Außen <i style="background:'+COL.in+'"></i>Innen <i style="background:'+COL.su+'"></i>Suite';
 wrap.appendChild(leg);var note=document.createElement("p");note.className="kfdknote";note.textContent="Eigene, schematische Darstellung – nicht maßstabsgetreu.";wrap.appendChild(note);
 var rb=document.createElement("button");rb.type="button";rb.className="kfdkre";rb.textContent="↻ Noch einmal zoomen";wrap.appendChild(rb);
 var V0=[0,0,W,H],V1=[Math.max(20,Math.min(mx-180,W-380)),cy-hw-40,360,2*hw+80],raf=0;
 function setVB(v){svg.setAttribute("viewBox",v.join(" "))}
 function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
 function play(){cancelAnimationFrame(raf);setVB(V0);s1.setAttribute("opacity",1);s2.setAttribute("opacity",0);wrap.classList.remove("done");
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){s1.setAttribute("opacity",0);s2.setAttribute("opacity",1);setVB(V1);wrap.classList.add("done");return}
  var t0=null;function f(ts){if(!t0)t0=ts;var t=(ts-t0)/1000;
   /* 0–1.4 s Seitenansicht, Deck blinkt; 1.4–2.2 s Überblendung; 2.4–4.4 s Zoom auf die Kabine */
   if(t<1.4){s1.setAttribute("opacity",1)}else if(t<2.2){var a=(t-1.4)/.8;s1.setAttribute("opacity",1-a);s2.setAttribute("opacity",a)}else{s1.setAttribute("opacity",0);s2.setAttribute("opacity",1)}
   if(t>2.4){var z=ease(Math.min(1,(t-2.4)/2));setVB(V0.map(function(v,i){return v+(V1[i]-v)*z}))}
   if(t<4.5)raf=requestAnimationFrame(f);else wrap.classList.add("done")}
  raf=requestAnimationFrame(f)}
 rb.addEventListener("click",play);
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();play()}},{threshold:.4});setTimeout(function(){io.observe(svg)},50)}else setTimeout(play,300);
 return wrap}
window.KFDeck={make:make};
})();
