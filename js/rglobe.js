/* Reise-Globus als Einbau-Animation für die Angebote.
   RGlobe.create(stageElement) -> {play(reise, onEnd), stop()}
   Lädt d3, Erdkarte und Hafenkoordinaten selbst nach; berechnet Seewege im Browser. */
(function(){
"use strict";
var DEPS=null,LAND=null,HAF=null,SEA=null,COAST=null,IMG=[];
var GW=1440,GH=720;
function script(src){return new Promise(function(res,rej){if(document.querySelector('script[src="'+src+'"]')&&window.d3&&window.d3.geoOrthographic&&window.d3.bisectLeft)return res();var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function deps(){if(DEPS)return DEPS;var t="?t="+Math.floor(Date.now()/6e5);
  DEPS=script("js/d3-array.min.js").then(function(){return script("js/d3-geo.min.js")}).then(function(){return Promise.all([fetch("geo/land.json").then(function(r){return r.json()}),fetch("data/haefen.json"+t).then(function(r){return r.json()})])}).then(function(a){LAND=a[0];HAF=a[1]});
  DEPS.catch(function(){DEPS=null});return DEPS}
function loadImg(src,cb){var im=new Image();im.onload=function(){cb(im)};im.src=src}
var texWait=[];function onTex(cb){if(IMG.length)cb(IMG[IMG.length-1]);texWait.push(cb)}
loadImg("img/globus/erde-2048.jpg",function(a){IMG.push(a);texWait.forEach(function(f){f(a)});if(!(window.innerWidth<500)){loadImg("img/globus/erde-4096.jpg",function(b){IMG.push(b);texWait.forEach(function(f){f(b)})})}});

var HOME=["FRA","Deutschland",8.57,50.03];
var AIR={"La Romana":[-68.91,18.45,"La Romana"],"Las Palmas":[-15.39,27.93,"Gran Canaria"],"Palma":[2.74,39.55,"Palma"],"Santa Cruz":[-16.34,28.48,"Teneriffa"],"Montego Bay":[-77.91,18.5,"Montego Bay"],"Bridgetown":[-59.49,13.07,"Barbados"],"Heraklion":[25.18,35.34,"Heraklion"],"Leixões":[-8.68,41.24,"Porto"],"Triest":[13.47,45.83,"Triest"],"Singapur":[103.99,1.36,"Singapur"]};
var DE_PORTS=["Hamburg","Kiel","Warnemünde","Bremerhaven"];
var WD=["So","Mo","Di","Mi","Do","Fr","Sa"];
function base(n){return String(n).split(" (")[0]}
function portXY(n){return HAF[n]||HAF[base(n)]||null}

/* ---------- Seewege: Wasser-Raster 0,25°, A* ---------- */
function mask(){if(SEA)return;var c=document.createElement("canvas");c.width=GW;c.height=GH;var x=c.getContext("2d");
  var pr=d3.geoEquirectangular().scale(GW/(2*Math.PI)).translate([GW/2,GH/2]).precision(.1);x.fillStyle="#000";x.beginPath();d3.geoPath(pr,x)(LAND);x.fill();
  var a=x.getImageData(0,0,GW,GH).data,i;SEA=new Uint8Array(GW*GH);for(i=0;i<GW*GH;i++)SEA[i]=a[i*4+3]<150?1:0;
  COAST=new Uint8Array(GW*GH);for(var y=1;y<GH-1;y++)for(var x0=0;x0<GW;x0++){i=y*GW+x0;if(!SEA[i])continue;outer:for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++){if(!SEA[(y+dy)*GW+((x0+dx+GW)%GW)]){COAST[i]=1;break outer}}}}
function cx(lon){return Math.max(0,Math.min(GW-1,Math.floor((lon+180)/360*GW)))}function cy(lat){return Math.max(0,Math.min(GH-1,Math.floor((90-lat)/180*GH)))}
function lonOf(x){return(x+.5)/GW*360-180}function latOf(y){return 90-(y+.5)/GH*180}
function snap(p){var x0=cx(p[0]),y0=cy(p[1]);if(SEA[y0*GW+x0])return y0*GW+x0;var cl=Math.cos(p[1]*Math.PI/180);
  for(var r=1;r<40;r++){var best=-1,bd=1e9;for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;var y=y0+dy;if(y<0||y>=GH)continue;var i=y*GW+((x0+dx+GW)%GW);if(SEA[i]){var d=dx*dx*cl*cl+dy*dy;if(d<bd){bd=d;best=i}}}if(best>=0)return best}return -1}
function astar(s,t){if(s<0||t<0)return null;if(s===t)return[s];var N=GW*GH,g=new Float32Array(N).fill(1e30),from=new Int32Array(N).fill(-1),cl=new Uint8Array(N),tx=t%GW,ty=(t/GW)|0;
  function hc(i){var x=i%GW,y=(i/GW)|0,dx=Math.abs(x-tx);dx=Math.min(dx,GW-dx);return Math.hypot(dx*Math.cos(latOf((y+ty)/2)*Math.PI/180),y-ty)}
  var H=[],F=[];function push(i,f){H.push(i);F.push(f);var k=H.length-1;while(k){var p=(k-1)>>1;if(F[p]<=F[k])break;var a=H[p];H[p]=H[k];H[k]=a;a=F[p];F[p]=F[k];F[k]=a;k=p}}
  function pop(){var top=H[0],li=H.pop(),lf=F.pop();if(H.length){H[0]=li;F[0]=lf;var k=0;for(;;){var l=2*k+1,r=l+1,m=k;if(l<H.length&&F[l]<F[m])m=l;if(r<H.length&&F[r]<F[m])m=r;if(m===k)break;var a=H[m];H[m]=H[k];H[k]=a;a=F[m];F[m]=F[k];F[k]=a;k=m}}return top}
  g[s]=0;push(s,hc(s));var it=0;
  while(H.length&&it++<3e6){var i=pop();if(cl[i])continue;if(i===t)break;cl[i]=1;var x=i%GW,y=(i/GW)|0,cs=Math.cos(latOf(y)*Math.PI/180);
    for(var dy=-1;dy<=1;dy++){var ny=y+dy;if(ny<0||ny>=GH)continue;for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var j=ny*GW+((x+dx+GW)%GW);if(!SEA[j]||cl[j])continue;
      var ng=g[i]+Math.hypot(dx*cs,dy)*(COAST[j]&&j!==t?1.35:1);if(ng<g[j]){g[j]=ng;from[j]=i;push(j,ng+hc(j))}}}}
  if(from[t]<0)return null;var out=[t];i=t;while(i!==s){i=from[i];out.push(i)}return out.reverse()}
function clear(a,b){var ax=a%GW,ay=(a/GW)|0,bx=b%GW,by=(b/GW)|0;if(Math.abs(ax-bx)>GW/2)return false;var n=Math.max(Math.abs(bx-ax),Math.abs(by-ay));
  for(var k=1;k<n;k++){var x=Math.round(ax+(bx-ax)*k/n),y=Math.round(ay+(by-ay)*k/n);if(!SEA[y*GW+x]||COAST[y*GW+x])return false}return true}
function simplify(c){if(c.length<3)return c;var o=[c[0]],i=0;while(i<c.length-1){var j=Math.min(c.length-1,i+60);while(j>i+1&&!clear(c[i],c[j]))j--;o.push(c[j]);i=j}return o}
var APPROACH={"Hamburg":[[9.97,53.545],[9.7,53.56],[9.5,53.62],[9.25,53.83],[8.95,53.88],[8.55,53.95],[8.2,54.0]]};
var CACHE={};
function prepare(r){var key=r.code||(r.schiff+r.start);if(CACHE[key])return CACHE[key];mask();
  var ports={},tage=[];(r.tage||[]).forEach(function(t){if(t==="Seetag"||/^seetag/i.test(t)){tage.push("Seetag");return}var q=portXY(t);if(q){ports[t]=q;tage.push(t)}});
  if(Object.keys(ports).length<2)return null;
  var names=[];tage.forEach(function(t){if(t!=="Seetag"&&names[names.length-1]!==t)names.push(t)});
  var legs=[];for(var k=0;k<names.length-1;k++){var A=names[k],B=names[k+1],pa=ports[A],pb=ports[B],appA=APPROACH[base(A)],appB=APPROACH[base(B)],sa=appA?appA[appA.length-1]:pa,sb=appB?appB[appB.length-1]:pb;
    var cells=astar(snap(sa),snap(sb)),mid=cells?simplify(cells).map(function(i){return[lonOf(i%GW),latOf((i/GW)|0)]}):[sa,sb];
    legs.push((appA?appA.slice():[pa]).concat(mid,appB?appB.slice().reverse():[pb]))}
  return CACHE[key]={schiff:r.schiff,naechte:r.naechte,route:r.route,start:r.start,tage:tage,ports:ports,legs:legs}}

/* ---------- Animation ---------- */
function chaikin(l,n){for(var k=0;k<n;k++){var o=[l[0]];for(var i=0;i<l.length-1;i++){var a=l[i],b=l[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(l[l.length-1]);l=o}return l}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}function sine(t){return .5-.5*Math.cos(Math.PI*t)}
function km(a,b){return d3.geoDistance(a,b)*6371}
function hrs(k){var h=k/780+.45,m=Math.round(h*60/5)*5;return"ca. "+Math.floor(m/60)+" Std."+(m%60?" "+m%60+" Min.":"")}
var PLANE,SHIP;

function create(stage){
  stage.classList.add("rgx");
  stage.innerHTML='<canvas role="img" aria-label="Animierte Weltkugel mit Flug und Schiffsroute"></canvas><div class="rgcap" aria-live="polite"><b></b><small hidden></small></div><div class="rgbar"><i></i></div>';
  var cv=stage.querySelector("canvas"),ctx=cv.getContext("2d"),capB=stage.querySelector(".rgcap b"),capS=stage.querySelector(".rgcap small"),bar=stage.querySelector(".rgbar i");
  if(!PLANE){PLANE=new Path2D("M0-11c.8 0 1.4.7 1.4 1.6V-4l7.6 4.6v2L1.4.3v4.8l2.2 1.7V8L0 7l-3.6 1V6.8l2.2-1.7V.3L-9 2.6v-2L-1.4-4v-5.4c0-.9.6-1.6 1.4-1.6z");SHIP=new Path2D("M0-12C4-8 5.2-3 5.2 3V10Q0 12.4-5.2 10V3C-5.2-3-4-8 0-12z")}
  var proj=d3.geoOrthographic().clipAngle(90).precision(.3),path=d3.geoPath(proj,ctx);
  var W=0,H=0,dpr=1,R0=1,OY=22;
  var glc=document.createElement("canvas"),gl=null,glu={},tex=null,texOK=false;
  function glInit(){try{gl=glc.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return false;
    var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error("shader");return o};
    var p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 p;varying vec2 v;uniform vec2 k;uniform float o;void main(){v=vec2(p.x*k.x,p.y*k.y+o);gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,"precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 rot;uniform float px;void main(){float r=length(v);if(r>1.){gl_FragColor=vec4(0.);return;}float sz=sqrt(max(0.,1.-r*r));float c=cos(rot.y),s=sin(rot.y);float x=sz*c+v.y*s,y=v.x,z=v.y*c-sz*s;float lon=atan(y,x)-rot.x,lat=asin(clamp(z,-1.,1.));vec3 col=texture2D(t,vec2(fract((lon+3.14159265)/6.28318531),(1.57079633-lat)/3.14159265)).rgb;col*=1.12;col*=.7+.3*sz;float a=clamp((1.-r)/px,0.,1.);gl_FragColor=vec4(col*a,a);}"));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return false;gl.useProgram(p);
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var lp=gl.getAttribLocation(p,"p");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    ["k","t","rot","px","o"].forEach(function(n){glu[n]=gl.getUniformLocation(p,n)});return true}catch(e){gl=null;return false}}
  onTex(function(im){try{if(!gl&&!glInit())return;if(!tex)tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);texOK=true;dirty=true}catch(e){texOK=false}});
  function size(){var r=stage.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);if(!r.width||(r.width===W&&r.height===H&&d===dpr))return;
    W=r.width;H=r.height;dpr=d;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);R0=Math.min(W,H)*.45;dirty=true;if(P)buildViews()}
  try{new ResizeObserver(size).observe(stage)}catch(e){}
  var vis=true;try{new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){last=0;kick()}}).observe(stage)}catch(e){}

  function fit(pts,c,pad){var p=d3.geoOrthographic().clipAngle(null).scale(1).translate([0,0]).rotate([-c[0],-c[1]]),mx=1e-4,my=1e-4;
    pts.forEach(function(q){if(d3.geoDistance(q,c)>1.45)return;var v=p(q);mx=Math.max(mx,Math.abs(v[0]));my=Math.max(my,Math.abs(v[1]))});
    return Math.max(.82,Math.min(60,Math.min((W/2-pad)/(R0*mx),(H/2-OY-pad)/(R0*my))))}
  function lerpView(a,b,e,bump){var c=d3.geoInterpolate(a.c,b.c)(e),lz=Math.log(a.z)+(Math.log(b.z)-Math.log(a.z))*e;if(bump)lz=Math.min(lz,lz*(1-Math.sin(Math.PI*e))+Math.log(bump)*Math.sin(Math.PI*e));return{c:c,z:Math.exp(lz)}}

  var dayCb=null,lastDayCb=-9,nod=false;var P=null,T=0,playing=false,dirty=true,last=0,PH=[],TOTAL=1,views={},endCb=null,raf=0;
  function prep(r){
    var legs=r.legs.map(function(l){var s=chaikin(l,3),cum=[0];for(var i=1;i<s.length;i++)cum.push(cum[i-1]+d3.geoDistance(s[i-1],s[i]));return{pts:s,cum:cum,len:cum[cum.length-1]}});
    var visits=[];r.tage.forEach(function(t,i){if(t==="Seetag")return;var v=visits[visits.length-1];if(v&&v.name===t&&v.last===i-1)v.last=i;else visits.push({name:t,first:i,last:i})});
    var moves=visits.slice(1).map(function(v,k){return{k:k,dep:visits[k].last+.78,arr:v.first+.3}});
    var first=visits[0].name,lastP=visits[visits.length-1].name,flyOut=DE_PORTS.indexOf(base(first))<0,flyBack=DE_PORTS.indexOf(base(lastP))<0;
    function ap(n){return AIR[base(n)]?AIR[base(n)].slice(0,2):r.ports[n]}
    var start=new Date(r.start+"T12:00:00"),days=r.tage.map(function(t,i){var d=new Date(start);d.setDate(d.getDate()+i);return{t:t,lbl:WD[d.getDay()]+" "+("0"+d.getDate()).slice(-2)+"."+("0"+(d.getMonth()+1)).slice(-2)+"."}});
    return{r:r,legs:legs,visits:visits,moves:moves,days:days,flyOut:flyOut,flyBack:flyBack,a1:ap(first),a2:ap(lastP),first:first,lastP:lastP,N:r.tage.length-1}}
  function buildViews(){if(!P||!W)return;var all=[].concat.apply([],P.legs.map(function(l){return l.pts})),c=d3.geoCentroid({type:"MultiPoint",coordinates:all}),h=[HOME[2],HOME[3]];
    views.cruise={c:c,z:fit(all,c,34)};views.home={c:P.flyOut?h:P.r.ports[P.first],z:Math.min(5,views.cruise.z)};
    views.a1={c:P.a1,z:Math.max(4,Math.min(views.cruise.z*.7,9))};views.a2={c:P.a2,z:views.a1.z};views.homeEnd={c:h,z:5};
    function fz(a,b){var m=d3.geoInterpolate(a,b)(.5);return fit([a,b],m,40)}views.bOut=fz(h,P.a1);views.bBack=fz(P.a2,h);
    var SPD=1.5,ph=[{id:"intro",d:1.4}];if(P.flyOut)ph.push({id:"out",d:2.2+km(h,P.a1)/2800});ph.push({id:"in",d:1.8});ph.push({id:"cruise",d:(P.N+.55)*SPD});
    if(P.flyBack){ph.push({id:"up",d:1.4});ph.push({id:"back",d:2.2+km(P.a2,h)/2800});ph.push({id:"land",d:.7})}ph.push({id:"end",d:2.2});
    var t=0;ph.forEach(function(p){p.t0=t;t+=p.d});PH=ph;TOTAL=t;dirty=true}
  function along(leg,u){var L=u*leg.len,i=Math.max(1,d3.bisectLeft(leg.cum,L)),j=Math.min(i,leg.pts.length-1),a=leg.cum[j-1],b=leg.cum[j];return d3.geoInterpolate(leg.pts[j-1],leg.pts[j])(b>a?(L-a)/(b-a):0)}
  function shipAt(d){for(var q=0;q<P.moves.length;q++){var m=P.moves[q];if(d<m.dep)return{pos:P.r.ports[P.visits[m.k].name],leg:m.k,u:0,port:P.visits[m.k].name};
      if(d<m.arr){var x=(d-m.dep)/(m.arr-m.dep),u=x*.7+sine(x)*.3,leg=P.legs[m.k];return{pos:along(leg,u),leg:m.k,u:u,head:along(leg,Math.min(1,u+.015)),port:null}}}
    var v=P.visits[P.visits.length-1];return{pos:P.r.ports[v.name],leg:P.legs.length,u:0,port:v.name}}
  function state(T){var p=PH.filter(function(q){return T<q.t0+q.d})[0]||PH[PH.length-1],f=Math.max(0,Math.min(1,(T-p.t0)/p.d)),h=[HOME[2],HOME[3]],cr=PH.filter(function(q){return q.id==="cruise"})[0];
    var s={ph:p.id,f:f,cam:null,plane:null,ship:null,day:-1,dayF:0};
    if(p.id==="intro")s.cam=views.home;
    else if(p.id==="out"){var e=sine(f);s.cam=lerpView(views.home,views.a1,e,views.bOut);s.plane={a:h,b:P.a1,f:e}}
    else if(p.id==="in")s.cam=lerpView(P.flyOut?views.a1:views.home,views.cruise,ease(f));
    else if(p.id==="cruise"){var d=f*(P.N+.55);s.day=Math.min(P.N,Math.floor(d));s.dayF=d;s.ship=shipAt(d);s.cam={c:d3.geoInterpolate(views.cruise.c,s.ship.pos)(.3),z:views.cruise.z}}
    else if(p.id==="up"){s.cam=lerpView(views.cruise,views.a2,ease(f));s.dayF=P.N+.6}
    else if(p.id==="back"){var e2=sine(f);s.cam=lerpView(views.a2,views.homeEnd,e2,views.bBack);s.plane={a:P.a2,b:h,f:e2};s.dayF=P.N+.6}
    else if(p.id==="land"){s.cam=views.homeEnd;s.dayF=P.N+.6;s.plane={a:P.a2,b:h,f:1}}
    else{s.cam=lerpView(P.flyBack?views.homeEnd:views.cruise,views.cruise,ease(Math.min(1,f*1.4)));s.dayF=P.N+.6}
    if(s.ship==null&&T>=cr.t0+cr.d)s.ship=shipAt(P.N+.55);return s}
  function line(coords,style,w,dash){if(coords.length<2)return;ctx.beginPath();path({type:"LineString",coordinates:coords});ctx.setLineDash(dash||[]);ctx.lineWidth=w;ctx.strokeStyle=style;ctx.stroke();ctx.setLineDash([])}
  function visible(q,c){return d3.geoDistance(q,c)<Math.PI/2-.02}
  function draw(s){var R=R0*s.cam.z,c=s.cam.c;proj.translate([W/2,H/2+OY]).scale(R).rotate([-c[0],-c[1]]);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    if(R<Math.max(W,H)*1.2){var g=ctx.createRadialGradient(W/2,H/2+OY,R*.97,W/2,H/2+OY,R*1.1);g.addColorStop(0,"rgba(125,214,255,.45)");g.addColorStop(1,"rgba(125,214,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(W/2,H/2+OY,R*1.1,0,7);ctx.fill()}
    var ok=false;
    if(texOK&&gl){var Dw=Math.round(W*dpr),Dh=Math.round(H*dpr);if(glc.width!==Dw||glc.height!==Dh){glc.width=Dw;glc.height=Dh}
      gl.viewport(0,0,Dw,Dh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(glu.k,(W/2)/R,(H/2)/R);gl.uniform1i(glu.t,0);gl.uniform2f(glu.rot,-c[0]*Math.PI/180,-c[1]*Math.PI/180);gl.uniform1f(glu.px,1.5/(R*dpr));gl.uniform1f(glu.o,OY/R);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);ctx.drawImage(glc,0,0,W,H);ok=true}
    if(!ok){ctx.beginPath();path({type:"Sphere"});ctx.fillStyle="#1360C4";ctx.fill();ctx.beginPath();path(LAND);ctx.fillStyle="#EFE6D2";ctx.fill()}
    if(ok&&s.cam.z>3.5){var a=Math.min(.72,(s.cam.z-3.5)/6);ctx.beginPath();path(LAND);ctx.globalAlpha=a;ctx.fillStyle="#C9B98A";ctx.fill();ctx.globalAlpha=Math.min(1,a*1.3);ctx.strokeStyle="#F6EED5";ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1}
    ctx.beginPath();path({type:"Sphere"});ctx.strokeStyle="rgba(190,235,255,.5)";ctx.lineWidth=1;ctx.stroke();ctx.lineJoin=ctx.lineCap="round";
    P.legs.forEach(function(l){line(l.pts,"rgba(255,255,255,.55)",1.4,[4,5])});
    var sh=s.ship,doneLegs=sh?sh.leg:-1;
    for(var k=0;k<P.legs.length;k++){var pts=null;if(k<doneLegs)pts=P.legs[k].pts;else if(sh&&k===doneLegs&&sh.u>0){var l=P.legs[k],L=sh.u*l.len;pts=l.pts.filter(function(q,i){return l.cum[i]<L}).concat([sh.pos])}
      if(pts){line(pts,"rgba(6,20,54,.75)",5);line(pts,"#FFD43B",2.6)}}
    var h=[HOME[2],HOME[3]];
    function fl(a,b,f,on){if(!on)return;var pts=d3.range(0,1.0001,.02).map(function(t){return d3.geoInterpolate(a,b)(t)});line(pts,"rgba(255,255,255,.75)",1.3,[2,6]);if(f>0)line(pts.filter(function(q,i){return i/50<=f}),"rgba(51,196,255,.95)",2)}
    var ph=s.ph,outF=ph==="intro"?0:ph==="out"?s.plane.f:1,backF=["up","intro","out","in","cruise"].indexOf(ph)>=0?0:ph==="back"?s.plane.f:1;
    fl(h,P.a1,outF,P.flyOut&&["intro","out","in"].indexOf(ph)>=0);fl(P.a2,h,backF,P.flyBack&&["up","back","land"].indexOf(ph)>=0);
    var boxes=[],labels=[];
    function dot(q,r,fill){if(!visible(q,c))return null;var p=proj(q);ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle="#061436";ctx.stroke();boxes.push({x:p[0]-r-2,y:p[1]-r-2,w:2*r+4,h:2*r+4});return p}
    if(P.flyOut||P.flyBack){var hp=dot(h,4.5,"#33C4FF");if(hp)labels.push({p:hp,t:HOME[1],w:700})}
    function visited(n){return P.visits.some(function(v){return v.name===n&&v.first<=s.dayF+.05})}
    Object.keys(P.r.ports).forEach(function(n){var on=sh&&sh.port===n,p=dot(P.r.ports[n],on?6:4.5,visited(n)?"#FFD43B":"#FFFFFF");if(p)labels.push({p:p,t:base(n),w:on?800:600,on:on})});
    labels.sort(function(a,b){return(b.on|0)-(a.on|0)}).forEach(function(Lb){ctx.font=Lb.w+" "+(Lb.on?13:11.5)+"px Figtree,system-ui,sans-serif";var tw=ctx.measureText(Lb.t).width,th=Lb.on?15:13,x=Lb.p[0],y=Lb.p[1];
      var cand=[[x+8,y-th/2],[x-8-tw,y-th/2],[x-tw/2,y-th-8],[x-tw/2,y+8]];
      function free(b){return b.x>2&&b.y>2&&b.x+b.w<W-2&&b.y+b.h<H-2&&!boxes.some(function(o){return b.x<o.x+o.w&&b.x+b.w>o.x&&b.y<o.y+o.h&&b.y+b.h>o.y})}
      for(var i=0;i<cand.length;i++){var q=cand[i],b={x:q[0]-3,y:q[1]-1,w:tw+6,h:th+2};if(free(b)){boxes.push(b);ctx.lineWidth=3.5;ctx.strokeStyle="rgba(6,20,54,.9)";ctx.textBaseline="top";ctx.strokeText(Lb.t,q[0],q[1]);ctx.fillStyle=Lb.on?"#FFD43B":"#fff";ctx.fillText(Lb.t,q[0],q[1]);break}}});
    if(sh&&visible(sh.pos,c)&&ph!=="back"&&ph!=="land"){var p=proj(sh.pos),ang=-Math.PI/2;
      if(sh.head){var q=proj(sh.head);if(Math.hypot(q[0]-p[0],q[1]-p[1])>.3)ang=Math.atan2(q[1]-p[1],q[0]-p[0])}
      if(sh.port){var kk=(performance.now()/1300)%1;ctx.beginPath();ctx.arc(p[0],p[1],8+kk*18,0,7);ctx.strokeStyle="rgba(255,212,59,"+(1-kk).toFixed(2)+")";ctx.lineWidth=2.2;ctx.stroke()}
      ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(ang+Math.PI/2);ctx.scale(1.15,1.15);
      if(!sh.port){ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-4,10);ctx.lineTo(-9,23);ctx.moveTo(4,10);ctx.lineTo(9,23);ctx.stroke()}
      ctx.fillStyle="#fff";ctx.fill(SHIP);ctx.lineWidth=1.2;ctx.strokeStyle="#061436";ctx.stroke(SHIP);ctx.fillStyle="#0A6FD8";ctx.fillRect(-3.2,-4,6.4,11);ctx.fillStyle="#FFD43B";ctx.fillRect(-1.6,-1,3.2,3);ctx.restore()}
    if(s.plane&&(ph==="out"||ph==="back")){var pl=s.plane,pq=d3.geoInterpolate(pl.a,pl.b)(pl.f);if(visible(pq,c)){var pp=proj(pq),n=proj(d3.geoInterpolate(pl.a,pl.b)(Math.min(1,pl.f+.01))),an=Math.atan2(n[1]-pp[1],n[0]-pp[0]),alt=Math.sin(Math.PI*pl.f),lift=20*alt,sc=1.3+.6*alt;
      ctx.save();ctx.translate(pp[0],pp[1]);ctx.rotate(an+Math.PI/2);ctx.scale(1.2,1.2);ctx.fillStyle="rgba(0,0,0,.35)";ctx.fill(PLANE);ctx.restore();
      ctx.save();ctx.translate(pp[0],pp[1]-lift);ctx.rotate(an+Math.PI/2);ctx.scale(sc,sc);ctx.fillStyle="#fff";ctx.fill(PLANE);ctx.lineWidth=.9;ctx.strokeStyle="#061436";ctx.stroke(PLANE);ctx.restore()}}
    caption(s)}
  var lastCap="";
  function caption(s){var r=P.r,k1=km([HOME[2],HOME[3]],P.a1),k2=km(P.a2,[HOME[2],HOME[3]]),b="",m="";
    function an(n){return(AIR[base(n)]||[0,0,base(n)])[2]}
    if(s.ph==="intro"){b=P.flyOut?"Abflug ab Deutschland":"Start in "+base(P.first);m=P.flyOut?"Flug nach "+an(P.first)+" · "+hrs(k1):"Anreise mit Bahn oder Auto"}
    else if(s.ph==="out"){b="Flug nach "+an(P.first);m=Math.round(k1).toLocaleString("de-DE")+" km · "+hrs(k1)}
    else if(s.ph==="in"){b="Einschiffung in "+base(P.first);m=r.schiff+" · "+r.naechte+" Nächte"}
    else if(s.ph==="cruise"){var d=P.days[s.day],sh=s.ship;if(nod&&sh&&sh.port&&d.t==="Seetag")d={t:sh.port};b=nod?(sh&&!sh.port?"Auf See":base(sh?sh.port:d.t)):"Tag "+(s.day+1)+" · "+d.lbl+" · "+(d.t==="Seetag"?"Seetag":base(d.t));m=sh&&!sh.port?"Unterwegs nach "+base(P.visits[sh.leg+1].name):(s.day===0?"Leinen los am Abend":s.day===P.N?"Ankunft, Ausschiffung":"Liegezeit im Hafen")}
    else if(s.ph==="up"||s.ph==="back"){b="Rückflug nach Deutschland";m=Math.round(k2).toLocaleString("de-DE")+" km · "+hrs(k2)}
    else{b=r.naechte+" Nächte · "+Object.keys(r.ports).map(base).filter(function(v,i,a){return a.indexOf(v)===i}).length+" Häfen";m=r.schiff}
    var dd=s.ph==="cruise"?s.day:(["intro","out","in"].indexOf(s.ph)>=0?-1:P.N+1);if(dd!==lastDayCb){lastDayCb=dd;if(dayCb)try{dayCb(dd)}catch(e){}}
    var key=b+"|"+m;if(key!==lastCap){lastCap=key;capB.textContent=b;capS.textContent=m;capS.hidden=!m}}
  function frame(ts){raf=0;var dt=last?Math.min(.1,(ts-last)/1000):0;last=ts;if(!P)return;size();if(!W)return;
    if(playing&&vis&&!document.hidden){T+=dt;if(T>=TOTAL){T=TOTAL-.001;playing=false;var cb=endCb;endCb=null;if(cb)setTimeout(cb,600)}dirty=true}
    var s=state(T);if(dirty||(s.ship&&s.ship.port)){draw(s);dirty=false;bar.style.width=(T/TOTAL*100).toFixed(1)+"%"}
    if(playing||(s.ship&&s.ship.port&&vis))kick()}
  function kick(){if(!raf)raf=requestAnimationFrame(frame)}
  var rm=false;try{rm=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
  return{
    play:function(r,onEnd,onDay,opt){var me=this;endCb=null;playing=false;dayCb=onDay||null;lastDayCb=-9;nod=!!(opt&&opt.nodates);
      deps().then(function(){var t=prepare(r);if(!t)throw new Error("route");P=prep(t);size();buildViews();lastCap="";
        if(rm){T=TOTAL-.01;dirty=true;kick();if(onEnd)setTimeout(onEnd,8000);return}
        T=0;last=0;endCb=onEnd||null;playing=true;dirty=true;kick()}).catch(function(){stage.classList.add("rgfail");if(onEnd)setTimeout(onEnd,8000)})},
    stop:function(){playing=false;endCb=null},
    holdFor:function(){}};
}
window.RGlobe={create:create};
})();
