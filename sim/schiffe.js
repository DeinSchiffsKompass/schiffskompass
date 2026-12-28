/* Eigene 3D-Modelle der Mein-Schiff-Klassen für die Simulation – ohne Namen, Schriftzüge und Logos.
   Maße in Metern, x längs (Heck −L/2 … Bug +L/2), y quer, z Höhe über Wasser.
   Vorlage: Fotos der Schiffe (Seitenansichten); Proportionen nach Länge/Breite der Klassen. */
(function(){
const COL={navy:"#13214A",white:"#F3F5F7",rail:"#AFC0D2",glass:"#3F6E91",glassLit:"#FFD98A",boat:"#E9562E",deck:"#D9DEE4",teak:"#B9946A",pool:"#3FA9D6",grey:"#C9D0D8"};
/* Klassen nach Fotos:
   flow   = Mein Schiff Relax / Flow (InTUItion-Klasse)
   ms1    = Mein Schiff 1 / 2 / 7
   ms3    = Mein Schiff 3 / 4 / 5 / 6 */
const CLS={
  flow:{n:"Relax/Flow-Klasse",L:333,B:41.4,hullH:18,hullBow:21,boats:[.20,.46],sup:[.035,.80],front:"steps",dk:11,deckH:3.0,top:61,glassTop:[.55,.86],funnel:.14,funnelH:71,mast:.70,domes:[.24,.30]},
  ms1: {n:"Mein Schiff 1/2/7",L:316,B:35.8,hullH:16,hullBow:19,boats:[.30,.66],sup:[.03,.82],front:"round",dk:10,deckH:2.95,top:54,glassTop:[.42,.80],funnel:.22,funnelH:64,mast:.74,domes:[.30,.36]},
  ms3: {n:"Mein Schiff 3/4/5/6",L:295,B:35.8,hullH:16,hullBow:19,boats:[.26,.68],sup:[.025,.68],front:"block",dk:9,deckH:2.95,top:50,glassTop:[.38,.72],funnel:.17,funnelH:60,mast:.62,domes:[.26,.36]}
};
function hullOutline(L,B,pad){const h=B/2+(pad||0),b=L/2,s=-L/2,o=[];
  o.push([s,-h*.92]);o.push([s+3,-h]);o.push([b-L*.24,-h]);
  for(let i=1;i<=10;i++){const t=i/10;o.push([b-L*.24+t*L*.24,-h*(1-Math.pow(t,1.9))])}
  for(let i=9;i>=1;i--){const t=i/10;o.push([b-L*.24+t*L*.24,h*(1-Math.pow(t,1.9))])}
  o.push([b-L*.24,h]);o.push([s+3,h]);o.push([s,h*.92]);return o}
const R=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const E=(cx,cy,rx,ry,n)=>Array.from({length:n||16},(_,i)=>[cx+rx*Math.cos(i/(n||16)*Math.PI*2),cy+ry*Math.sin(i/(n||16)*Math.PI*2)]);
function build(key){const c=CLS[key]||CLS.flow,L=c.L,B=c.B,X=f=>-L/2+f*L,P=[],add=(poly,b,t,col)=>P.push({poly,b,t,c:col});
  /* Rumpf: dunkelblau bis zum Rettungsboot-Deck, vorne höher (Back) */
  /* Rumpf in Scheiben: Bug und Heck nach oben ausladend (Steven-Fall) */
  [[0,3,.93],[3,7,.96],[7,11,.985],[11,c.hullH,1]].forEach(([b,t,f])=>add(hullOutline(L*f,B*(f<1?.985:1)).map(p=>[p[0]+(f<1?L*(1-f)*.15:0),p[1]]),b,t,COL.navy));
  add(R(X(.80),L/2-L*.06,-B/2+2,B/2-2).map(p=>[p[0],p[1]*(1-Math.max(0,(p[0]-X(.80))/(L*.2))*.6)]),c.hullH,c.hullBow,COL.navy);
  /* weiße Linie am Rumpf */
  add(hullOutline(L*.96,B,.25).map(p=>[p[0]+L*.04*.15,p[1]]),4.2,4.8,COL.white);
  /* Rettungsboote: orange in der Nische an beiden Seiten */
  for(let x=X(c.boats[0]);x<X(c.boats[1]);x+=15){[-1,1].forEach(sd=>{add(R(x,x+11,sd<0?-B/2-.4:B/2-3.6,sd<0?-B/2+3.6:B/2+.4),c.hullH-4.2,c.hullH-1.6,COL.boat);add(R(x+.5,x+10.5,sd<0?-B/2-.2:B/2-3.4,sd<0?-B/2+3.4:B/2+.2),c.hullH-1.6,c.hullH-1,COL.white)})}
  /* Balkonblock: weiß mit grauen Geländerbändern */
  const x0=X(c.sup[0]),x1=X(c.sup[1]),W=B-1.5;
  add(R(x0,x1,-W/2+1.2,W/2-1.2),c.hullH,c.hullH+c.dk*c.deckH,COL.white);
  for(let k=0;k<c.dk;k++){const z=c.hullH+k*c.deckH;["GLASS",COL.white].forEach((col,j)=>{const zb=z+(j?1.2:0),zt=z+(j?c.deckH:1.2);add(R(x0,x1,-W/2,-W/2+1.2),zb,zt,j?COL.white:COL.rail);add(R(x0,x1,W/2-1.2,W/2),zb,zt,j?COL.white:COL.rail)})}
  const zTop=c.hullH+c.dk*c.deckH;
  /* Vorderer Abschluss je Klasse */
  if(c.front==="steps"){/* Relax/Flow: gestufte Terrassen nach vorn, oben breite Glasfront */
    for(let k=0;k<5;k++)add(R(x1,x1+(5-k)*3.2,-W/2+2,W/2-2),c.hullH+k*c.deckH*2,c.hullH+(k+1)*c.deckH*2,k%2?COL.white:COL.rail);
    add(R(x1-6,x1+4,-B/2-3,B/2+3),zTop+1,zTop+4.5,COL.white);add(R(x1-5.5,x1+3.6,-B/2-2.6,B/2+2.6),zTop+1.8,zTop+4,"GLASS");}
  else if(c.front==="round"){/* MS 1/2/7: abgerundete weiße Front mit Brücke */
    add([[x1-2,W/2]].concat(Array.from({length:13},(_,i)=>{const a=Math.PI/2-i*Math.PI/12;return[x1+9*Math.cos(a),W/2*Math.sin(a)]}),[[x1-2,-W/2]]),c.hullH,zTop,COL.white);
    add(R(x1-8,x1+5,-B/2-3,B/2+3),zTop-6,zTop-2,COL.white);add(R(x1-7.5,x1+4.6,-B/2-2.6,B/2+2.6),zTop-5.3,zTop-2.8,"GLASS");}
  else{/* MS 3–6: hoher weißer Frontblock mit Fensterreihen, weit auskragende Brückennocken */
    add(R(x1,x1+15,-W/2+1,W/2-1),c.hullH,zTop-4,COL.white);for(let k=0;k<6;k++)add(R(x1+15,x1+15.2,-W/2+4,W/2-4),c.hullH+2+k*3.6,c.hullH+3+k*3.6,COL.rail);
    add(R(x1+2,x1+16,-B/2-5,B/2+5),zTop-4,zTop,COL.white);add(R(x1+2.5,x1+15.6,-B/2-4.6,B/2+4.6),zTop-3.3,zTop-.8,"GLASS");}
  /* Oberdecks: Glasbänder, Sonnendeck, Pool */
  add(R(X(c.glassTop[0]),X(c.glassTop[1]),-W/2+2,W/2-2),zTop,zTop+3.2,"GLASS");
  add(R(X(c.glassTop[0])+2,X(c.glassTop[1])-4,-W/2+3,W/2-3),zTop+3.2,zTop+4,COL.white);
  add(R(X(c.glassTop[0])+4,X(c.glassTop[1])-10,-W/2+4,W/2-4),zTop+4,zTop+7,"GLASS");
  add(R(X(.18),X(c.glassTop[0]),-W/2+2,W/2-2),zTop,zTop+1.2,COL.deck);add(R(X(.30),X(.40),-8,8),zTop+1.2,zTop+1.6,COL.teak);add(R(X(.32),X(.37),-5,5),zTop+1.2,zTop+1.8,COL.pool);
  /* Schornstein achtern: weiß, dunkler Abschluss (ohne Logo) */
  add(E(X(c.funnel),0,10,6.5,18),zTop,c.funnelH-2.5,COL.white);add(E(X(c.funnel),0,10,6.5,18),c.funnelH-2.5,c.funnelH,COL.navy);
  /* Radarkuppeln und Mast */
  c.domes.forEach((f,i)=>add(E(X(f),i%2?6:-6,2.6,2.6,12),zTop+7,zTop+11,COL.white));
  add(R(X(c.mast)-1.5,X(c.mast)+1.5,-1.5,1.5),zTop+7,c.top+6,COL.grey);add(R(X(c.mast)-1,X(c.mast)+1,-7,7),c.top+3,c.top+4,COL.grey);
  return{cls:c,parts:P}}
function lights(key){const c=CLS[key]||CLS.flow,L=c.L,B=c.B,X=f=>-L/2+f*L,o=[];const xb=X(c.sup[1])+4;
  o.push({p:[xb,-B/2-3],c:"#FF3B30",r:3},{p:[xb,B/2+3],c:"#30D158",r:3},{p:[L/2-3,0],c:"#FFFFFF",r:3},{p:[-L/2+2,0],c:"#FFFFFF",r:2.5});
  for(let x=X(c.sup[0]);x<X(c.sup[1]);x+=14)o.push({p:[x,-B/2-6],c:"#FFD98A",r:5,g:1},{p:[x,B/2+6],c:"#FFD98A",r:5,g:1});return o}
window.SKShips={CLS,COL,build,lights};
})();
