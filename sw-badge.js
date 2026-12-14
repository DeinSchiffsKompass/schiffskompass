/* Zahl am App-Symbol: jede neue Push-Nachricht zählt eins hoch.
   Beim Öffnen der App wird die Zahl wieder gelöscht (siehe index.html, badge-addon). */
var SKB_C="sk-badge",SKB_K="/__sk-badge-count";
function skbGet(){return caches.open(SKB_C).then(function(c){return c.match(SKB_K)}).then(function(r){return r?r.text():"0"}).then(function(t){return parseInt(t,10)||0}).catch(function(){return 0})}
function skbSet(n){return caches.open(SKB_C).then(function(c){return c.put(SKB_K,new Response(String(n)))}).catch(function(){})}
self.addEventListener("push",function(e){
  if(!self.navigator||!self.navigator.setAppBadge)return;
  e.waitUntil(skbGet().then(function(n){n=Math.min(n+1,99);return skbSet(n).then(function(){return self.navigator.setAppBadge(n)})}).catch(function(){}));
});
