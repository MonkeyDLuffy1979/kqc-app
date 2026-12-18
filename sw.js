// 電波が無くても開けるように、暗号化したままのファイルを端末に置く
const C='dq-v1',U=u=>new URL(u,self.registration.scope).href;
const fill=async()=>{const c=await caches.open(C),r=await fetch(U('ver.json'),{cache:'no-store'});if(!r.ok)return;const v=await r.clone().json(),need=[v.app,v.img,v.chk].map(U);
  for(const u of need)if(!await c.match(u))await c.add(u);
  for(const u of ['./','manifest.webmanifest','icon.png'])await c.add(new Request(U(u),{cache:'no-store'}));
  await c.put(U('ver.json'),r);   // 全部そろってから新しい版に切り替える
  for(const q of await c.keys())if(q.url.endsWith('.enc')&&!need.includes(q.url))await c.delete(q)};
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim().then(fill).catch(()=>{})));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||!u.href.startsWith(self.registration.scope))return;
  const key=e.request.mode=='navigate'?U('./'):u.origin+u.pathname;
  if(key.endsWith('.enc')){e.respondWith(caches.match(key).then(r=>r||fetch(e.request)));return}
  // 先に通信、4秒で返らなければ端末の控え。新しい版は裏でそろえる
  e.respondWith((async()=>{const old=await caches.match(key);const net=fetch(e.request).then(r=>{if(!r.ok)throw 0;return r});
    if(!old)return net;try{return await Promise.race([net,new Promise((_,n)=>setTimeout(n,4000))])}catch(x){return old}})());
  if(key.endsWith('/ver.json'))e.waitUntil(fill().catch(()=>{}))});
