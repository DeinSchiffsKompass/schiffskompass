/* Flotten-Globus (MapLibre): Satellitenbild, Tag/Nacht, Stadtlichter, Schiffe nach Fahrplan simuliert,
   Anflug bis zum 3D-Modell der Schiffsklasse (ohne Namen/Logos). Ersetzt den bisherigen Globus in „Wo ist die Flotte heute?“;
   fällt bei Fehlern auf den bisherigen Globus zurück. */
window.SKglobe4=function(MAPEL,INFO,BACK){let VIS=true;try{new IntersectionObserver(e=>{VIS=e[0].isIntersecting}).observe(MAPEL)}catch(e){}

const $=i=>({info:INFO,back:BACK})[i];
const CLASS={"Mein Schiff 1":"ms1","Mein Schiff 2":"ms1","Mein Schiff 7":"ms1","Mein Schiff 3":"ms3","Mein Schiff 4":"ms3","Mein Schiff 5":"ms3","Mein Schiff 6":"ms3","Mein Schiff Relax":"flow","Mein Schiff Flow":"flow"};
const SHORT=n=>n.replace("Mein Schiff ","MS ");
const D2R=Math.PI/180,mPerLon=lat=>111320*Math.cos(lat*D2R);
function place(pt,c,h){const s=Math.sin(h),k=Math.cos(h);const e=pt[0]*s+pt[1]*k,n=pt[0]*k-pt[1]*s;return[c[0]+e/mPerLon(c[1]),c[1]+n/111320]}
function shipGeo(cls,c,h){return SKShips.build(cls).parts.map(o=>{const r=o.poly.map(p=>place(p,c,h));r.push(r[0]);return{type:"Feature",properties:{b:o.b,t:o.t,c:o.c==="GLASS"?SKShips.COL.glass:o.c},geometry:{type:"Polygon",coordinates:[r]}}})}

/* ================= Landmaske (Natural Earth 1:50 Mio.) als Raster 0,1° – für Seewege ================= */
const RES=10,MW=360*RES,MH=180*RES;let MASK=null;
async function loadLand(){try{const tj=await (await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json")).json();const geo=topojson.feature(tj,tj.objects.land);
  const cv=document.createElement("canvas");cv.width=MW;cv.height=MH;const g=cv.getContext("2d");g.fillStyle="#000";
  const X=lon=>(lon+180)*RES,Y=lat=>(90-lat)*RES;
  (geo.features||[geo]).forEach(f=>{const G=f.geometry,P=G.type==="Polygon"?[G.coordinates]:G.coordinates;P.forEach(poly=>{g.beginPath();poly.forEach(r=>{r.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.closePath()});g.fill("evenodd")})});
  const d=g.getImageData(0,0,MW,MH).data;MASK=new Uint8Array(MW*MH);for(let i=0;i<MASK.length;i++)MASK[i]=d[i*4+3]>100?1:0}catch(e){MASK=null}}
const cell=(lon,lat)=>[Math.max(0,Math.min(MW-1,Math.floor((lon+180)*RES))),Math.max(0,Math.min(MH-1,Math.floor((90-lat)*RES)))];
const land=(x,y)=>MASK?MASK[y*MW+((x%MW)+MW)%MW]:0;
const lonOf=x=>x/RES-180+.5/RES,latOf=y=>90-y/RES-.5/RES;
function nearestWater(x,y){if(!land(x,y))return[x,y];for(let r=1;r<40;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(!land(x+dx,y+dy))return[x+dx,y+dy]}return[x,y]}
/* A* über Wasserzellen, Küstennähe leicht bestraft; Ergebnis vereinfacht */
function seaRoute(a,b){if(!MASK)return[a,b];let [ax,ay]=nearestWater(...cell(a[0],a[1])),[bx,by]=nearestWater(...cell(b[0],b[1]));
  const pad=60,x0=Math.min(ax,bx)-pad,x1=Math.max(ax,bx)+pad,y0=Math.max(0,Math.min(ay,by)-pad),y1=Math.min(MH-1,Math.max(ay,by)+pad),W=x1-x0+1,H=y1-y0+1;
  if(W*H>900000)return[a,b];
  const idx=(x,y)=>(y-y0)*W+(x-x0),G=new Float32Array(W*H).fill(1e9),F=new Int32Array(W*H).fill(-1),C=new Uint8Array(W*H);
  const near=(x,y)=>{for(let k=1;k<=2;k++)if(land(x+k,y)||land(x-k,y)||land(x,y+k)||land(x,y-k))return 1;return 0};
  const heap=[];const push=(f,i)=>{heap.push([f,i]);let n=heap.length-1;while(n){const p=(n-1)>>1;if(heap[p][0]<=heap[n][0])break;[heap[p],heap[n]]=[heap[n],heap[p]];n=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let n=0;for(;;){let a=2*n+1,b=a+1,m=n;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===n)break;[heap[m],heap[n]]=[heap[n],heap[m]];n=m}}return t};
  const hz=(x,y)=>Math.hypot((x-bx)*Math.cos(latOf(y)*D2R),y-by);
  const s=idx(ax,ay);G[s]=0;push(hz(ax,ay),s);const N=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];let found=false,it=0;
  while(heap.length&&it++<1500000){const [,i]=pop();if(C[i])continue;C[i]=1;const x=x0+i%W,y=y0+Math.floor(i/W);if(x===bx&&y===by){found=true;break}
    for(const [dx,dy] of N){const nx=x+dx,ny=y+dy;if(nx<x0||nx>x1||ny<y0||ny>y1)continue;const j=idx(nx,ny);if(C[j])continue;if(land(nx,ny)&&!(nx===bx&&ny===by))continue;
      const c=G[i]+Math.hypot(dx*Math.cos(latOf(ny)*D2R),dy)*(near(nx,ny)?1.6:1);if(c<G[j]){G[j]=c;F[j]=i;push(c+hz(nx,ny),j)}}}
  if(!found)return[a,b];let path=[],i=idx(bx,by);while(i>=0){path.push([lonOf(x0+i%W),latOf(y0+Math.floor(i/W))]);i=F[i]}path.reverse();
  const clear=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*RES*2);for(let k=1;k<n;k++){const t=k/n,[x,y]=cell(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);if(land(x,y))return false}return true};
  const out=[path[0]];let k=0;while(k<path.length-1){let j=path.length-1;while(j>k+1&&!clear(path[k],path[j]))j--;out.push(path[j]);k=j}
  return[a].concat(out.slice(1,-1),[b])}
/* Flussreviere, die in der groben Landmaske fehlen: Kurs von Liegeplatz bis See */
const RIVER={"Hamburg":[[9.9950,53.5386],[9.9880,53.5403],[9.9800,53.5425],[9.9700,53.5444],[9.9550,53.5450],[9.9420,53.5437],[9.922,53.5428],[9.890,53.5446],[9.840,53.5520],[9.795,53.5560],[9.740,53.5638],[9.690,53.5662],[9.600,53.5880],[9.530,53.6250],[9.450,53.7100],[9.390,53.7900],[9.240,53.8650],[9.130,53.8920],[8.900,53.8980],[8.700,53.9020],[8.480,53.9600],[8.100,54.0100]]};
function seaRouteP(A,B){const ra=RIVER[A.n],rb=RIVER[B.n];const a=ra?ra[ra.length-1]:A.c,b=rb?rb[rb.length-1]:B.c;let m=seaRoute(a,b);
  if(ra)m=ra.concat(m.slice(1));if(rb)m=m.slice(0,-1).concat(rb.slice().reverse());return m}
function pathLen(P){let L=[0];for(let i=1;i<P.length;i++){const la=(P[i][1]+P[i-1][1])/2;L.push(L[i-1]+Math.hypot((P[i][0]-P[i-1][0])*mPerLon(la),(P[i][1]-P[i-1][1])*111320))}return L}
function along(P,L,f){const d=f*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const a=P[i-1],b=P[i],t=(d-L[i-1])/((L[i]-L[i-1])||1),la=(a[1]+b[1])/2;return{p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h:Math.atan2((b[0]-a[0])*mPerLon(la),(b[1]-a[1])*111320)}}

/* ================= Fahrplan → Position zu jeder Uhrzeit ================= */
let W=window;
function coord(name){if(!W)return null;const P=W.SKPOS||{},A=W.SKPOSA||{};const n=String(name).split(",")[0].trim();
  const tries=[n,n.replace(/\s*\(.*\)/,"").trim(),(n.match(/\(([^)]+)\)/)||[])[1]].filter(Boolean);for(const t of tries){const c=P[t]||A[t];if(c)return[c[1],c[0]]}return null}
function times(z){const m=String(z||"").match(/(\d{1,2}):(\d{2})/g)||[];const ab=/Abfahrt|bis/i.test(z),an=/Ankunft/i.test(z);
  if(m.length>=2)return{an:m[0].padStart(5,"0"),ab:m[1].padStart(5,"0")};if(m.length===1){const v=m[0].padStart(5,"0");return ab?{an:"00:00",ab:v}:an?{an:v,ab:"23:59"}:{an:v,ab:"23:59"}}return{an:"08:00",ab:"18:00"}}
/* Uhrzeiten im Fahrplan sind Ortszeit des Hafens → in echte Zeit umrechnen */
function ccOf(name){if(!W)return"";const P=W.SKPOS||{},A=W.SKPOSA||{};const n=String(name).split(",")[0].trim();const c=P[n]||A[n]||P[n.replace(/\s*\(.*\)/,"").trim()];return c&&c[2]||""}
const flagOf=cc=>cc&&cc.length===2?String.fromCodePoint(...[...cc.toUpperCase()].map(ch=>0x1F1E6+ch.charCodeAt(0)-65)):"";
function zoneFor(name,c){try{if(W&&W.zoneOf)return W.zoneOf({type:"port",ort:name,flag:flagOf(ccOf(name)),lon:c[0],lat:c[1]})}catch(e){}return"Europe/Berlin"}
function off(tz,ms){try{const d=new Date(ms),f=o=>new Date(d.toLocaleString("en-US",Object.assign({timeZone:o}))).getTime();return f(tz)-f("UTC")}catch(e){return 36e5}}
const T=(d,hm,tz)=>{const u=Date.parse(d+"T"+hm+":00Z");return u-off(tz,u)};
/* gleichnamige Häfen: der zur Region der Nachbarhäfen passende */
const ALT={"Cartagena":[[-75.535,10.41],[-0.98,37.59]]};
function plan(s){let rows=((s.rt&&s.rt.s)||[]).filter(r=>r[2]&&!/Seetag/i.test(r[2])).map(r=>({r,c:coord(r[2])})).filter(x=>x.c);
  rows.forEach((x,i)=>{const n=x.r[2].split(",")[0].trim(),alt=ALT[n];if(!alt)return;const nb=(rows[i-1]||rows[i+1]);if(!nb)return;x.c=alt.slice().sort((a,b)=>Math.hypot(a[0]-nb.c[0],a[1]-nb.c[1])-Math.hypot(b[0]-nb.c[0],b[1]-nb.c[1]))[0]});
  rows=rows.map(({r,c})=>{const t=times(r[3]),tz=zoneFor(r[2],c),nm=r[2].split(",")[0].trim();if(RIVER[nm])c=RIVER[nm][0];return{n:nm,c,an:T(r[0],t.an,tz),ab:T(r[0],t.ab,tz)}});
  const M=[];rows.forEach(r=>{const l=M[M.length-1];if(l&&l.n===r.n){l.ab=r.ab}else M.push(r)});return M}
function stateAt(s,t){const P=s.plan;if(!P||!P.length)return null;
  for(let i=0;i<P.length;i++){const r=P[i];if(t>=r.an&&t<=r.ab)return{port:r,p:r.c,h:0};
    const nx=P[i+1];if(nx&&t>r.ab&&t<nx.an){if(!r.route||r.rm!==!!MASK){r.route=seaRouteP(r,nx);r.L=pathLen(r.route);r.rm=!!MASK}const f=(t-r.ab)/(nx.an-r.ab);const q=along(r.route,r.L,f);return{sea:{from:r,to:nx,f},p:q.p,h:q.h,route:r.route}}}
  return null}

/* ================= Wellen & Kielwasser ================= */
const WAVE=Array.from({length:6},(_,k)=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.strokeStyle="rgba(255,255,255,.55)";g.lineCap="round";
  let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};
  for(let i=0;i<26;i++){const x=rnd()*128,y=rnd()*128,ph=(rnd()+k/6)%1,a=Math.sin(ph*Math.PI);g.globalAlpha=.25+.75*a;g.lineWidth=1+a*1.4;const w=6+rnd()*10;
    [-128,0,128].forEach(ox=>[-128,0,128].forEach(oy=>{g.beginPath();g.moveTo(x-w+ox,y+oy+ph*3);g.quadraticCurveTo(x+ox,y-3+oy+ph*3,x+w+ox,y+oy+ph*3);g.stroke()}))}return c});
function wakeGeo(cls,p,h,t){const c=SKShips.CLS[cls]||SKShips.CLS.flow,L=c.L,B=c.B,F=[];
  /* Schaum: hinter dem Heck breiter werdend, nach hinten ausblendend, leicht pulsierend */
  const n=10;for(let i=0;i<n;i++){const x0=-L/2-i*55,x1=-L/2-(i+1)*55,w0=B*.45+i*9,w1=B*.45+(i+1)*9,wob=Math.sin(t/600+i)*3;
    F.push({type:"Feature",properties:{k:"foam",o:.55*(1-i/n)},geometry:{type:"Polygon",coordinates:[[place([x0,-w0+wob],p,h),place([x1,-w1+wob],p,h),place([x1,w1+wob],p,h),place([x0,w0+wob],p,h),place([x0,-w0+wob],p,h)]]}})}
  /* Bugwelle */
  F.push({type:"Feature",properties:{k:"foam",o:.6},geometry:{type:"Polygon",coordinates:[[place([L/2+4,0],p,h),place([L/2-40,-B/2-7],p,h),place([L/2-70,-B/2-3],p,h),place([L/2-20,0],p,h),place([L/2-70,B/2+3],p,h),place([L/2-40,B/2+7],p,h),place([L/2+4,0],p,h)]]}});
  /* Kelvin-Wellen: zwei Arme ±19,5°, wandern nach hinten */
  const a=19.5*D2R,len=900,ph=(t/1200)%1;[-1,1].forEach(sd=>{for(let j=0;j<6;j++){const r0=(j+ph)/6*len,r1=r0+len/14;
    F.push({type:"Feature",properties:{k:"arm",o:.7*(1-r0/len)},geometry:{type:"LineString",coordinates:[place([-L/2+80-r0*Math.cos(a),sd*(B/2+r0*Math.sin(a))],p,h),place([-L/2+80-r1*Math.cos(a),sd*(B/2+r1*Math.sin(a))],p,h)]}})}});
  return{type:"FeatureCollection",features:F}}

/* ================= Karte ================= */
let SH=[],ready=false,sel=-1,lastMove=Date.now();
const map=new maplibregl.Map({container:MAPEL,cooperativeGestures:false,center:[10,25],zoom:1.4,maxPitch:75,attributionControl:false,
  style:{version:8,projection:{type:"globe"},glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources:{sat:{type:"raster",tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],tileSize:256,maxzoom:19},omt:{type:"vector",url:"https://tiles.openfreemap.org/planet"}},
    layers:[{id:"bg",type:"background",paint:{"background-color":"#02060F"}},{id:"sat",type:"raster",source:"sat"},
      {id:"water",type:"fill",source:"omt","source-layer":"water",paint:{"fill-color":"#000","fill-opacity":0}}]}});
map.on("style.load",()=>{try{map.setProjection({type:"globe"})}catch(e){}});

/* ---- Nacht mit Dämmerung und Stadtlichtern: eigenes Bild, jede Minute neu ---- */
function sun(t){const d=t/864e5+2440587.5-2451545,g=(357.529+.98560028*d)*D2R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D2R,e=(23.439-36e-8*d)*D2R;
  const dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),gmst=(18.697374558+24.06570982441908*d)%24;let lon=(ra/D2R-gmst*15)%360;if(lon>180)lon-=360;if(lon<-180)lon+=360;return{dec,lon}}
const NC=document.createElement("canvas");NC.width=1024;NC.height=1024;const NG=NC.getContext("2d");let LIGHTS=null;
const ML=85.0511;
(function loadLights(){const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>{try{const c=document.createElement("canvas");c.width=1024;c.height=1024;const g=c.getContext("2d");g.drawImage(img,0,0,1024,1024);LIGHTS=g.getImageData(0,0,1024,1024).data;drawNight()}catch(e){LIGHTS=null}};
  img.src="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=VIIRS_Black_Marble&STYLES=&SRS=EPSG:3857&BBOX=-20037508.34,-20037508.34,20037508.34,20037508.34&WIDTH=1024&HEIGHT=1024&FORMAT=image/jpeg"})();
const ROWLAT=Array.from({length:1024},(_,y)=>Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/1024)))/D2R);
function drawNight(){const S=sun(Date.now()),id=NG.createImageData(1024,1024),o=id.data,sd=Math.sin(S.dec),cd=Math.cos(S.dec);
  for(let y=0;y<1024;y++){const la=ROWLAT[y]*D2R,sl=Math.sin(la),cl=Math.cos(la);
    for(let x=0;x<1024;x++){const lon=-180+(x+.5)/1024*360,alt=Math.asin(sl*sd+cl*cd*Math.cos((lon-S.lon)*D2R))/D2R;
      /* Tag hell, Dämmerung bis −12°, dann tiefe Nacht */
      const n=alt>=1?0:alt<=-12?1:(1-alt)/13;const dark=.72*n*n*(3-2*n),i=(y*1024+x)*4;
      let L=0;if(LIGHTS&&n>.25){const v=LIGHTS[i]+LIGHTS[i+1]+LIGHTS[i+2];L=Math.min(1,Math.max(0,(v/765-.12)*2.2))*Math.min(1,(n-.25)/.5)}
      o[i]=3+(255-3)*L;o[i+1]=8+(205-8)*L;o[i+2]=26+(130-26)*L;o[i+3]=255*Math.max(dark,L*.95)}}
  NG.putImageData(id,0,0);const s=map.getSource("night");if(s){s.play();setTimeout(()=>s.pause(),300)}
  const sp=map.getSource("sunpt");if(sp)sp.setData({type:"Feature",geometry:{type:"Point",coordinates:[S.lon,S.dec/D2R]}})}
function lines(){const L=(lat,n)=>({type:"Feature",properties:{n},geometry:{type:"LineString",coordinates:Array.from({length:181},(_,i)=>[-180+i*2,lat])}});
  return{type:"FeatureCollection",features:[L(0,"Äquator"),L(23.44,"Wendekreis des Krebses"),L(-23.44,"Wendekreis des Steinbocks"),L(66.56,"Nördlicher Polarkreis"),L(-66.56,"Südlicher Polarkreis"),
    {type:"Feature",properties:{n:"Datumsgrenze"},geometry:{type:"LineString",coordinates:Array.from({length:171},(_,i)=>[180,-85+i])}}]}}
map.on("load",()=>{ready=true;
  map.addSource("night",{type:"canvas",canvas:NC,animate:false,coordinates:[[-180,ML],[180,ML],[180,-ML],[-180,-ML]]});
  map.addLayer({id:"night",type:"raster",source:"night",maxzoom:10,paint:{"raster-opacity":1,"raster-fade-duration":0}});
  map.addSource("lines",{type:"geojson",data:lines()});
  map.addLayer({id:"lines",type:"line",source:"lines",maxzoom:9,paint:{"line-color":["match",["get","n"],"Äquator","#FFD24A","Datumsgrenze","#FF8A8A","#BFD6FF"],"line-width":["match",["get","n"],"Äquator",1.8,1],"line-dasharray":[3,3],"line-opacity":.85}});
  map.addLayer({id:"linel",type:"symbol",source:"lines",maxzoom:9,layout:{"symbol-placement":"line","text-field":["get","n"],"text-font":["Noto Sans Regular"],"text-size":12,"symbol-spacing":600},paint:{"text-color":"#fff","text-halo-color":"#000","text-halo-width":1.5}});
  map.addSource("sunpt",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addLayer({id:"sun",type:"circle",source:"sunpt",maxzoom:9,paint:{"circle-radius":10,"circle-color":"#FFD24A","circle-blur":.35,"circle-stroke-color":"#fff","circle-stroke-width":1}});
  map.addSource("route",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addLayer({id:"route",type:"line",source:"route",paint:{"line-color":["case",["==",["get","k"],"done"],"#FFFFFF","#7FB2FF"],"line-width":2.2,"line-dasharray":[2,1.5],"line-opacity":.9}});
  map.addSource("ships",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addLayer({id:"sg",type:"circle",source:"ships",maxzoom:12,paint:{"circle-radius":16,"circle-color":["get","c"],"circle-opacity":.35,"circle-blur":.6}});
  map.addLayer({id:"sd",type:"circle",source:"ships",maxzoom:12,paint:{"circle-radius":7,"circle-color":["get","c"],"circle-stroke-color":"#fff","circle-stroke-width":2.5}});
  map.addLayer({id:"sl",type:"symbol",source:"ships",maxzoom:12,layout:{"text-field":["get","k"],"text-font":["Noto Sans Bold"],"text-size":13,"text-offset":[0,1.2],"text-anchor":"top"},paint:{"text-color":"#fff","text-halo-color":"#0B2470","text-halo-width":2}});
  /* Wellen: animiertes Muster auf dem Meer (nur auf See, nah) */
  WAVE.forEach((cv,k)=>map.addImage("wave"+k,{width:cv.width,height:cv.height,data:cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data},{pixelRatio:2}));
  map.addLayer({id:"waves",type:"fill",source:"omt","source-layer":"water",paint:{"fill-pattern":"wave0","fill-opacity":0}},"night");
  /* Kielwasser: Schaumspur und V-förmige Heckwellen */
  map.addSource("wake",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addLayer({id:"foam",type:"fill",source:"wake",filter:["==",["get","k"],"foam"],paint:{"fill-color":"#FFFFFF","fill-opacity":["get","o"]}});
  map.addLayer({id:"kelvin",type:"line",source:"wake",filter:["==",["get","k"],"arm"],paint:{"line-color":"#FFFFFF","line-opacity":["get","o"],"line-width":["interpolate",["exponential",2],["zoom"],12,1,16,6],"line-dasharray":[2,1.5]}});
  map.addSource("model",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addLayer({id:"model",type:"fill-extrusion",source:"model",minzoom:11,paint:{"fill-extrusion-color":["get","c"],"fill-extrusion-base":["get","b"],"fill-extrusion-height":["get","t"],"fill-extrusion-vertical-gradient":true}});
  ["sd","sg"].forEach(l=>map.on("click",l,e=>go(+e.features[0].properties.i)));
  drawNight();setInterval(drawNight,60000);tick();setInterval(tick,20000);requestAnimationFrame(spin)});

/* ---- Flottendaten direkt aus der App ---- */
function waitApp(n){W=window;const s=W.GL&&W.GL.ships;
  if(s&&s.length){SH=s.map(x=>({n:x.n,lat:+x.lat,lon:+x.lon,type:x.type,ort:x.ort,zeit:x.zeit,rt:x.rt,stx:x.st,fix:null}));SH.forEach(x=>{x.plan=plan(x)});tick();return}
  if(n>120)return;setTimeout(()=>waitApp(n+1),500)}
waitApp(0);
loadLand().then(()=>tick());

/* Position jedes Schiffs jetzt: im Hafen am (genäherten) Liegeplatz, auf See entlang des Seewegs nach Fahrplan */
function now(s){const st=stateAt(s,Date.now());if(st){s.st=st;if(st.port){if(s.fix&&s.fix.port===st.port.n)return{p:s.fix.p,h:s.fix.h};return{p:st.p,h:0}}return{p:st.p,h:st.h}}
  s.st=null;let p=[s.lon,s.lat];if(MASK){const [x,y]=nearestWater(...cell(p[0],p[1]));p=[lonOf(x),latOf(y)]}return{p,h:0}}
function tick(){if(!ready||!SH.length)return;const F=[],M=[];
  SH.forEach((s,i)=>{const q=(sel===i&&s.hold&&Date.now()-s.hold<60000)?s.cur:now(s);s.cur=q;F.push({type:"Feature",properties:{i,k:SHORT(s.n),c:s.stx==="ausfall"||s.stx==="werft"?"#E04848":s.stx==="wechsel"?"#22A653":(s.st&&s.st.sea)?"#2E9BFF":"#F0A63A"},geometry:{type:"Point",coordinates:q.p}});M.push(...shipGeo(CLASS[s.n]||"flow",q.p,q.h))});
  map.getSource("ships").setData({type:"FeatureCollection",features:F});map.getSource("model").setData({type:"FeatureCollection",features:M});
  if(sel>=0)showRoute(sel)}
function showRoute(i){const s=SH[i],st=s.st;if(!st||!st.sea){map.getSource("route").setData({type:"FeatureCollection",features:[]});return}
  const R=st.route,L=pathLen(R),d=st.sea.f*L[L.length-1];const done=[],todo=[];R.forEach((p,k)=>{(L[k]<=d?done:todo).push(p)});done.push(s.cur.p);todo.unshift(s.cur.p);
  map.getSource("route").setData({type:"FeatureCollection",features:[{type:"Feature",properties:{k:"done"},geometry:{type:"LineString",coordinates:done.length>1?done:[s.cur.p,s.cur.p]}},{type:"Feature",properties:{k:"todo"},geometry:{type:"LineString",coordinates:todo}}]})}
const isW=(x,y)=>map.queryRenderedFeatures([[x-1,y-1],[x+1,y+1]],{layers:["water"]}).length>0;
/* Liegeplatz: Position und Richtung so wählen, dass der ganze Schiffsrumpf (Bug, Heck, beide Seiten) im Wasser liegt –
   gesucht in Ringen um die Hafenkoordinate; im ersten Ring mit Treffern gewinnt die Lage am nächsten an der Kaikante. */
function berth(p,cls,pref){const c=SKShips.CLS[cls]||SKShips.CLS.flow,L=c.L,B=c.B,FP=[];for(let k=0;k<=8;k++){const x=-L/2+k*L/8;FP.push([x,0],[x,-B/2-6],[x,B/2+6])}
  const okAt=(q,h)=>FP.every(pt=>{const g=place(pt,q,h),s=map.project(g);return isW(s.x,s.y)});
  const sideLand=(q,h)=>{let n=0;for(let k=1;k<8;k++){const x=-L/2+k*L/8;[[x,-B/2-28],[x,B/2+28]].forEach(pt=>{const s=map.project(place(pt,q,h));if(!isW(s.x,s.y))n++})}return n};
  if(pref!=null&&okAt(p,pref))return{p,h:pref};
  const c0=map.project(p);
  for(let r=0;r<=520;r+=12){const n=r?Math.max(8,Math.round(r/8)):1;let best=null;
    for(let a=0;a<n;a++){const x=c0.x+r*Math.cos(a/n*2*Math.PI),y=c0.y+r*Math.sin(a/n*2*Math.PI);if(!isW(x,y))continue;const ll=map.unproject([x,y]),q=[ll.lng,ll.lat];
      for(let hd=0;hd<180;hd+=10){const h=hd*D2R;if(!okAt(q,h))continue;const sc=sideLand(q,h);if(!best||sc>best.sc)best={p:q,h,sc}}}
    if(best)return best}
  return null}
function snap(p){const c=map.project(p);if(isW(c.x,c.y)&&isW(c.x+25,c.y)&&isW(c.x-25,c.y)&&isW(c.x,c.y+25)&&isW(c.x,c.y-25))return{p,h:null};
  for(let r=8;r<=420;r+=8)for(let a=0;a<360;a+=10){const ax=Math.cos(a*D2R),ay=Math.sin(a*D2R),x=c.x+r*ax,y=c.y+r*ay;
    if(isW(x,y)){let k=0;while(k<60&&isW(x+ax*(k+4),y+ay*(k+4)))k+=4;const d=Math.min(k/2,30),q=map.unproject([x+ax*d,y+ay*d]);return{p:[q.lng,q.lat],h:Math.atan2(ax,-ay)+Math.PI/2+map.getBearing()*D2R}}}
  return{p,h:null}}
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const dm=t=>{const d=new Date(t);return d.getDate()+"."+(d.getMonth()+1)+"."};
function go(i){sel=i;lastMove=Date.now();const s=SH[i],q=s.cur||now(s),st=s.st;showRoute(i);
  const line=st&&st.sea?"Auf See: "+st.sea.from.n+" → "+st.sea.to.n+" · Ankunft "+dm(st.sea.to.an)+" "+hm(st.sea.to.an)+" Uhr":st&&st.port?"Im Hafen: "+st.port.n+" · bis "+hm(st.port.ab)+" Uhr":(s.type==="sea"?s.ort:"Im Hafen: "+s.ort);
  INFO.innerHTML="";const hb=document.createElement("h3");hb.textContent=s.n;const pp=document.createElement("p");pp.textContent=line;const ga=document.createElement("a");ga.className="g3go";ga.href="#flotte";ga.textContent="Zur Schiffskarte ↓";ga.addEventListener("click",e=>{e.preventDefault();try{window.SKgoShip&&window.SKgoShip(s.n.replace("Mein Schiff ",""))}catch(x){}});INFO.appendChild(hb);INFO.appendChild(pp);INFO.appendChild(ga);
  const sea=!!(st&&st.sea);s.atSea=false;
  /* Auf offener See hat das Satellitenbild bei starkem Zoom keine Kacheln („Map data not yet available“) – dort Meer aus den OpenStreetMap-Wasserflächen zeichnen */
  map.setPaintProperty("water","fill-color","#0F3E63");map.setPaintProperty("water","fill-opacity",sea?["interpolate",["linear"],["zoom"],9,0,10.5,1]:0);
  map.flyTo({center:q.p,zoom:sea?13.4:15,pitch:58,bearing:-20,duration:6500,curve:1.5,essential:true});
  map.once("moveend",()=>{const fin=()=>{let p=s.cur.p,h=s.cur.h;const bb=berth(p,CLASS[s.n]||"flow",sea?h:null);if(bb){p=bb.p;h=bb.h}else{const r=snap(p);p=r.p;if(!sea&&r.h!=null)h=r.h}if(!sea&&st&&st.port)s.fix={port:st.port.n,p,h};
      s.cur={p,h};s.hold=Date.now();s.atSea=sea;if(sea){const raw=now(s);s.off=[p[0]-raw.p[0],p[1]-raw.p[1]]}tick();map.easeTo({center:p,zoom:sea?14.4:15.6,bearing:h/D2R+35,pitch:62,duration:2600})};if(map.loaded())setTimeout(fin,150);else map.once("idle",fin)})}
BACK.onclick=()=>{INFO.innerHTML="";map.setPaintProperty("water","fill-opacity",0);map.setPaintProperty("waves","fill-opacity",0);SH.forEach(x=>x.atSea=false);sel=-1;map.getSource("route").setData({type:"FeatureCollection",features:[]});map.flyTo({center:map.getCenter(),zoom:1.4,pitch:0,bearing:0,duration:4500});lastMove=Date.now()-8000};
/* Globus dreht sich langsam, solange niemand ihn bewegt */
["mousedown","touchstart","wheel"].forEach(ev=>map.getCanvas().addEventListener(ev,()=>{lastMove=Date.now()},{passive:true}));
let lt=0,wf=0,wl=0;function spin(t){if(!VIS){lt=0;requestAnimationFrame(spin);return}const dt=lt?(t-lt)/1000:0;lt=t;
  if(ready&&sel>=0&&SH[sel].atSea&&map.getZoom()>10){const s=SH[sel],raw=now(s),off=s.off||[0,0],p=[raw.p[0]+off[0],raw.p[1]+off[1]],h=raw.h,cls=CLASS[s.n]||"flow";
    s.cur={p,h};map.getSource("wake").setData(wakeGeo(cls,p,h,t));
    if(t-wl>250){wl=t;map.getSource("model").setData({type:"FeatureCollection",features:SH.flatMap((x,i)=>shipGeo(CLASS[x.n]||"flow",i===sel?p:(x.cur||now(x)).p,i===sel?h:(x.cur||now(x)).h))})}
    if(!map.isMoving()&&!map.isZooming())map.setCenter(p)}
  else if(ready&&map.getSource("wake")&&wl>=0){map.getSource("wake").setData({type:"FeatureCollection",features:[]});wl=-1}if(VIS&&ready&&sel<0&&map.getZoom()<3.2&&Date.now()-lastMove>5000&&!map.isMoving()){const c=map.getCenter();map.setCenter([c.lng+dt*4,c.lat])}requestAnimationFrame(spin)}

return map};
