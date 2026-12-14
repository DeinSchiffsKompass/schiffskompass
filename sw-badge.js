/* Nachrichten-Fach und Zahl am App-Symbol.
   Jede Push-Nachricht wird hier nur auf dem Gerät abgelegt (Cache "sk-badge").
   Die Zahl am App-Symbol zeigt alle Nachrichten, die nach dem letzten Öffnen
   des Nachrichten-Fachs angekommen sind (siehe index.html, inbox-js). */
var SKB_C="sk-badge",SKB_I="/__sk-inbox",SKB_S="/__sk-seen";
function skbRead(k,d){return caches.open(SKB_C).then(function(c){return c.match(k)}).then(function(r){return r?r.json():d}).catch(function(){return d})}
function skbWrite(k,v){return caches.open(SKB_C).then(function(c){return c.put(k,new Response(JSON.stringify(v),{headers:{"Content-Type":"application/json"}}))}).catch(function(){})}
function skbParse(e){var j=null;try{j=e.data?e.data.json():null}catch(x){try{j={alert:e.data.text()}}catch(y){}}j=j||{};
  var c=j.custom||{},a=c.a||j.data||{};
  return{id:String(c.i||j.id||("p"+Date.now())),t:String(j.title||j.heading||a.title||"DEIN SchiffsKompass").slice(0,140),b:String(j.alert||j.body||j.message||a.body||"").slice(0,600),u:String(c.u||j.url||a.url||j.launchURL||""),at:Date.now()}}
self.addEventListener("push",function(e){
  var m=skbParse(e);
  e.waitUntil(Promise.all([skbRead(SKB_I,[]),skbRead(SKB_S,0)]).then(function(r){
    var L=Array.isArray(r[0])?r[0]:[],seen=+r[1]||0;
    if(!L.some(function(x){return x.id===m.id}))L.unshift(m);
    L=L.slice(0,60);
    var n=L.filter(function(x){return x.at>seen}).length;
    return skbWrite(SKB_I,L).then(function(){
      var p=[];
      if(self.navigator&&self.navigator.setAppBadge)p.push(self.navigator.setAppBadge(Math.min(n,99)).catch(function(){}));
      p.push(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){cs.forEach(function(c){c.postMessage({skInbox:1})})}).catch(function(){}));
      return Promise.all(p)})
  }).catch(function(){}));
});
