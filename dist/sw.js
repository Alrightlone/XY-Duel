'use strict';
importScripts('./offline-files.js?v=26');
const root=new URL(self.registration.scope);
const prefix='xy-duel:game:'+root.pathname+':';
const cacheName=prefix+self.XY_OFFLINE.release;
const files=new Map(Object.entries(self.XY_OFFLINE.files).map(([file,size])=>[new URL(file,root).href,size]));
const entry=new URL('index.html',root);
const total=Array.from(files.values()).reduce((sum,size)=>sum+size,0);
let preparing;

async function progress(bytes){
  const views=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const view of views){
    if(view.url.startsWith(root.href))view.postMessage({type:'xy-progress',bytes,total});
  }
}
async function prepare(){
  const cache=await caches.open(cacheName);
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=[...files.keys()].filter(url=>!existing.has(url));
  if(!missing.length)return;
  let bytes=total-missing.reduce((sum,url)=>sum+files.get(url),0);
  await progress(bytes);
  // A failed download can be resumed. Never publish a partial release.
  async function download(){
    while(missing.length){
      const url=missing.shift();
      const response=await fetch(url,{cache:'no-cache',credentials:'same-origin'});
      if(response.status!==200||response.redirected||response.type!=='basic')
        throw Error('Unavailable game resource: '+url);
      const size=(await response.clone().arrayBuffer()).byteLength;
      if(size!==files.get(url))throw Error('Game resource changed: '+url);
      await cache.put(url,response);
      bytes+=size;
      await progress(bytes);
    }
  }
  await Promise.all(Array.from({length:4},download));
}
function ensureGame(){
  if(!preparing)preparing=prepare().finally(()=>{preparing=null;});
  return preparing;
}
self.addEventListener('install',event=>event.waitUntil(ensureGame()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // Let open games finish on their old version before cleaning its assets.
  for(const name of await caches.keys()){
    if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data?.type!=='xy-verify'||!event.source)return;
  event.waitUntil(ensureGame().then(
    ()=>event.source.postMessage({type:'xy-verified',ok:true,total}),
    ()=>event.source.postMessage({type:'xy-verified',ok:false})
  ));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==root.origin)return;
  // Map both the icon launch and bookmarked links with a query to the shell.
  const home=req.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===entry.pathname);
  const key=home?entry.href:url.href;
  if(!files.has(key))return;
  event.respondWith((async()=>{
    const cached=await caches.match(key,{cacheName});
    return cached||fetch(req);
  })());
});
