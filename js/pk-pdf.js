/* Packliste als PDF (ohne externe Bibliothek). A4, Helvetica. */
(function(){
var WR=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500],WB=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
var CP={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
var MAP={"μ":"µ","→":"»","←":"«","≈":"ca. ","⋮":"","✓":"","✔":"","−":"-","‑":"-"," ":" "," ":" "," ":" "};
function clean(s){s=String(s||"");var o="";for(var ch of s){if(MAP[ch]!=null){o+=MAP[ch];continue}var c=ch.codePointAt(0);if(c<256||CP[c])o+=ch}return o.replace(/[ ]/g," ").replace(/ {2,}/g," ").replace(/^\s+|\s+$/g,"")}
function code(ch){var c=ch.charCodeAt(0);return c<256?c:(CP[c]||63)}
function tw(s,size,bold){var W=bold?WB:WR,t=0;for(var i=0;i<s.length;i++)t+=W[code(s[i])]||500;return t*size/1000}
function esc(s){var o="";for(var i=0;i<s.length;i++){var c=code(s[i]);if(c===40||c===41||c===92)o+="\\"+String.fromCharCode(c);else if(c<32||c>126)o+="\\"+("00"+c.toString(8)).slice(-3);else o+=String.fromCharCode(c)}return o}
function wrap(s,size,bold,maxw){var words=s.split(" "),lines=[],cur="";words.forEach(function(w){var t=cur?cur+" "+w:w;if(tw(t,size,bold)<=maxw||!cur)cur=t;else{lines.push(cur);cur=w}});if(cur)lines.push(cur);return lines}
function hex(c){return[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255].map(function(x){return x.toFixed(3)}).join(" ")}
var PW=595.28,PH=841.89,M=36,CW=PW-2*M;
function Doc(){this.pages=[];this.img=null;this.newPage()}
Doc.prototype.newPage=function(){this.cur=[];this.pages.push(this.cur);this.y=M+20};
Doc.prototype.op=function(s){this.cur.push(s)};
Doc.prototype.rect=function(x,y,w,h,fill,stroke,r){var s="";if(fill)s+=hex(fill)+" rg ";if(stroke)s+=hex(stroke)+" RG 0.8 w ";var Y=PH-y-h;
 if(r){var k=0.5523*r;s+=(x+r)+" "+Y+" m "+(x+w-r)+" "+Y+" l "+(x+w-r+k)+" "+Y+" "+(x+w)+" "+(Y+r-k)+" "+(x+w)+" "+(Y+r)+" c "+(x+w)+" "+(Y+h-r)+" l "+(x+w)+" "+(Y+h-r+k)+" "+(x+w-r+k)+" "+(Y+h)+" "+(x+w-r)+" "+(Y+h)+" c "+(x+r)+" "+(Y+h)+" l "+(x+r-k)+" "+(Y+h)+" "+x+" "+(Y+h-r+k)+" "+x+" "+(Y+h-r)+" c "+x+" "+(Y+r)+" l "+x+" "+(Y+r-k)+" "+(x+r-k)+" "+Y+" "+(x+r)+" "+Y+" c "}
 else s+=x+" "+Y+" "+w+" "+h+" re ";s+=(fill&&stroke?"B":fill?"f":"S");this.op(s)};
Doc.prototype.text=function(s,x,y,size,bold,color){this.op("BT /"+(bold?"F2":"F1")+" "+size+" Tf "+hex(color||"#17233F")+" rg "+x.toFixed(2)+" "+(PH-y).toFixed(2)+" Td ("+esc(s)+") Tj ET")};
Doc.prototype.need=function(h){if(this.y+h>PH-M-40){this.newPage();return true}return false};
Doc.prototype.para=function(s,o){o=o||{};s=clean(s);if(!s)return;var size=o.size||10,lh=size*1.42,x=M+(o.ind||0),mw=(o.w||CW)-(o.ind||0),L=wrap(s,size,o.bold,mw),me=this;
 L.forEach(function(l){me.need(lh);me.text(l,x,me.y+size,size,o.bold,o.color);me.y+=lh});this.y+=(o.after!=null?o.after:4)};
Doc.prototype.bullet=function(s,col){s=clean(s);if(!s)return;var size=10,lh=14.2,mw=CW-16,L=wrap(s,size,false,mw),me=this;me.need(lh+2);
 me.rect(M+3,me.y+5.2,3.6,3.6,col||"#0A6FD8");L.forEach(function(l){me.need(lh);me.text(l,M+16,me.y+size,size,false);me.y+=lh});me.y+=3};
Doc.prototype.h=function(s,col){s=clean(s);if(!s)return;this.need(90);this.y+=10;this.text(s,M,this.y+13,13,true,col||"#0B2470");this.y+=18;this.rect(M,this.y,34,2.2,"#0A6FD8");this.y+=10};
Doc.prototype.h2=function(s){s=clean(s);if(!s)return;this.need(60);this.y+=4;this.text(s,M,this.y+10.5,10.5,true,"#0A6FD8");this.y+=17};
function b64bin(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function jpgSize(u){for(var i=2;i<u.length;){if(u[i]!==255)return null;var m=u[i+1],len=(u[i+2]<<8)+u[i+3];if(m>=192&&m<=195)return{h:(u[i+5]<<8)+u[i+6],w:(u[i+7]<<8)+u[i+8]};i+=2+len}return null}
Doc.prototype.build=function(){var objs=[],me=this;function add(s){objs.push(s);return objs.length}
 var f1=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),f2=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
 var im=null;if(this.img){im=add({img:this.img})}
 var pagesId=add(null),kids=[];
 this.pages.forEach(function(p){var c=p.join("\n");var cs=add({stream:c});var pg=add("<< /Type /Page /Parent "+pagesId+" 0 R /MediaBox [0 0 "+PW+" "+PH+"] /Resources << /Font << /F1 "+f1+" 0 R /F2 "+f2+" 0 R >>"+(im?" /XObject << /Im1 "+im+" 0 R >>":"")+" >> /Contents "+cs+" 0 R >>");kids.push(pg)});
 objs[pagesId-1]="<< /Type /Pages /Kids ["+kids.map(function(k){return k+" 0 R"}).join(" ")+"] /Count "+kids.length+" >>";
 var cat=add("<< /Type /Catalog /Pages "+pagesId+" 0 R >>"),info=add("<< /Title ("+esc(clean(me.title||"DEIN SchiffsKompass"))+") /Author (DEIN SchiffsKompass) /Creator (www.deinschiffskompass.de) >>");
 var parts=[],len=0,offs=[];function push(x){if(typeof x==="string"){var u=new Uint8Array(x.length);for(var i=0;i<x.length;i++)u[i]=x.charCodeAt(i)&255;x=u}parts.push(x);len+=x.length}
 push("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
 objs.forEach(function(o,i){offs.push(len);push((i+1)+" 0 obj\n");if(o&&o.stream!=null){push("<< /Length "+o.stream.length+" >>\nstream\n");push(o.stream);push("\nendstream")}
  else if(o&&o.img){push("<< /Type /XObject /Subtype /Image /Width "+o.img.w+" /Height "+o.img.h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+o.img.data.length+" >>\nstream\n");push(o.img.data);push("\nendstream")}
  else push(o);push("\nendobj\n")});
 var xr=len;push("xref\n0 "+(objs.length+1)+"\n0000000000 65535 f \n");offs.forEach(function(o){push(("0000000000"+o).slice(-10)+" 00000 n \n")});
 push("trailer\n<< /Size "+(objs.length+1)+" /Root "+cat+" 0 R /Info "+info+" 0 R >>\nstartxref\n"+xr+"\n%%EOF");
 return new Blob(parts,{type:"application/pdf"})};

Doc.prototype.line=function(x1,y1,x2,y2,col,w){this.op(hex(col)+" RG "+(w||1)+" w 1 J 1 j "+x1.toFixed(2)+" "+(PH-y1).toFixed(2)+" m "+x2.toFixed(2)+" "+(PH-y2).toFixed(2)+" l S")};
Doc.prototype.box=function(x,y,done,col){this.rect(x,y,8.5,8.5,done?"#1F9D55":"#FFFFFF",done?null:"#7A8BAA",1.6);if(done){this.line(x+2,y+4.4,x+3.7,y+6.3,"#FFFFFF",1.4);this.line(x+3.7,y+6.3,x+6.8,y+2.2,"#FFFFFF",1.4)}};
window.PKpdfBuild=function(D){var d=new Doc();d.title="Meine Kreuzfahrt-Packliste - DEIN SchiffsKompass";
 var src=(document.querySelector("header.nav img")||{}).src||"";if(/^data:image\/jpe?g;base64,/.test(src)){var u=b64bin(src.split(",")[1]),sz=jpgSize(u);if(sz)d.img={data:u,w:sz.w,h:sz.h}}
 var BOT=PH-46;
 /* Kopf */
 d.y=0;d.rect(0,0,PW,104,"#071A4F");d.rect(0,104,PW,4,"#FFD43B");
 var tx=M;if(d.img){d.rect(M-4,14,76,76,"#FFFFFF",null,38);d.op("q 68 0 0 68 "+M+" "+(PH-86)+" cm /Im1 Do Q");tx=M+86}
 d.text("DEIN SCHIFFSKOMPASS",tx,36,9,true,"#FFD43B");d.text("Meine Kreuzfahrt-Packliste",tx,62,21,true,"#FFFFFF");
 var sub=clean(D.sub||"");d.text(sub,tx,82,9.5,false,"#CFE0FF");
 var w1="www.deinschiffskompass.de",w2="Dein Hafen – Deine Träume – Deine Reise";d.text(w1,PW-M-tw(w1,9.5,true),36,9.5,true,"#FFFFFF");d.text(clean(w2),PW-M-tw(clean(w2),7.8,false),49,7.8,false,"#9FC2EE");
 d.y=120;
 /* Chips */
 var cx=M;(D.chips||[]).forEach(function(c,i){c=clean(c);var w=tw(c,8,true)+16;if(cx+w>PW-M){cx=M;d.y+=19}d.rect(cx,d.y,w,15,i===0?"#0A6FD8":"#F2F7FD",i===0?null:"#C9DBF3",7.5);d.text(c,cx+8,d.y+10.6,8,true,i===0?"#FFFFFF":"#0B2470");cx+=w+5});d.y+=26;
 /* Medikamente */
 if((D.meds&&D.meds.length)||(D.devs&&D.devs.length)){var y0=d.y,cols=[M+26,M+170,M+290,M+430],h=24;
  var rows=(D.meds||[]).map(function(m){var a=[wrap(clean(m.n),9,true,136),wrap(clean(m.d||"–"),9,false,112),wrap(clean(m.w||"–"),9,false,132),wrap(clean(m.q||"–"),9,false,80)];return{m:m,a:a,h:Math.max(a[0].length,a[1].length,a[2].length,a[3].length)*11.5+6}});
  if(rows.length)h+=16+rows.reduce(function(s,r){return s+r.h},0);
  var dl=(D.devs||[]).map(function(x){return{x:x,l:wrap(clean(x.t),9,false,CW-40)}});dl.forEach(function(r){h+=r.l.length*11.5+5});if(dl.length)h+=6;if(D.devWarn)h+=24;h+=6;
  d.rect(M,y0,CW,h,"#FFFFFF","#D63B3B",8);d.rect(M,y0,CW,20,"#D63B3B",null,8);d.rect(M,y0+10,CW,10,"#D63B3B");d.text("Meine Medikamente & medizinischen Geräte",M+12,y0+14,10.5,true,"#FFFFFF");
  var yy=y0+28;if(rows.length){["MEDIKAMENT","DOSIERUNG","EINNAHME","MENGE"].forEach(function(t,i){d.text(t,cols[i],yy+7,6.8,true,"#7A8BAA")});yy+=10;d.rect(M+12,yy,CW-24,0.6,"#E3C2C2");yy+=4;
   rows.forEach(function(r){d.box(M+12,yy+2,r.m.done);r.a.forEach(function(L,i){L.forEach(function(t,j){d.text(t,cols[i],yy+9+j*11.5,9,i===0,"#0B2470")})});yy+=r.h;d.rect(M+12,yy-2,CW-24,0.4,"#F0DADA")});yy+=4}
  dl.forEach(function(r){d.box(M+12,yy+1,r.x.done);r.l.forEach(function(t,j){d.text(t,M+26,yy+8+j*11.5,9,j===0&&false,"#0B2470")});yy+=r.l.length*11.5+5});
  if(D.devWarn){yy+=4;d.rect(M+12,yy,CW-24,17,"#FFF4D6",null,4);d.text(clean(D.devWarn),M+18,yy+11.5,7.6,false,"#7A5300")}
  d.y=y0+h+12}
 /* Bereiche in zwei Spalten */
 var GAP=14,CWc=(CW-GAP)/2,col=0,top=d.y,y=d.y;function cX(){return M+col*(CWc+GAP)}
 function room(hh){if(y+hh<=BOT)return;if(col===0){col=1;y=top}else{d.newPage();col=0;top=M;y=M}}
 (D.sections||[]).forEach(function(s){var c=s.c||"#0A6FD8";room(40);var x=cX();d.rect(x,y,CWc,18,c,null,5);d.text(clean(s.t),x+8,y+12.5,10,true,"#FFFFFF");var ct=clean(s.cnt||"");d.text(ct,x+CWc-8-tw(ct,8,true),y+12.3,8,true,"#FFFFFF");y+=23;
  var grp=null;s.items.forEach(function(it){if(it.grp&&it.grp!==grp){grp=it.grp;room(26);x=cX();d.text(clean(grp).toUpperCase(),x,y+8,6.8,true,c);y+=12}
   var L=wrap(clean(it.t),8.8,false,CWc-16),hh=L.length*10.8+3.5;room(hh);x=cX();d.box(x,y+0.6,it.done);L.forEach(function(t,j){d.text(t,x+14,y+7.8+j*10.8,8.8,false,it.done&&!D.only?"#7A8BAA":"#0B2470")});y+=hh;d.rect(x,y-1.4,CWc,0.35,"#D5E0EE")});y+=9});
 if(D.notes){room(84);var x=cX();d.rect(x,y,CWc,78,"#FFFFFF","#C9DBF3",7);d.text("Notizen",x+10,y+16,10,true,"#0B2470");for(var k=0;k<4;k++)d.rect(x+10,y+32+k*12,CWc-20,0.5,"#C9DBF3")}
 /* Fußzeile */
 var n=d.pages.length;d.pages.forEach(function(p,i){d.cur=p;d.rect(M,PH-32,CW,1,"#0A6FD8");d.text("DEIN SchiffsKompass · www.deinschiffskompass.de",M,PH-20,7.6,true,"#0B2470");var mid="WhatsApp +49 151 26978714 · mail@deinschiffskompass.de";d.text(mid,M,PH-10,7.6,false,"#56658A");var t="Seite "+(i+1)+" von "+n;d.text(t,PW-M-tw(t,7.6,false),PH-20,7.6,false,"#56658A")});
 return d.build()};
})();
