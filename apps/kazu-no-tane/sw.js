'use strict';
const PREFIX='manabitane-mebae-bundle-kazu-'+self.registration.scope+'-';
const CACHE=PREFIX+'v1.0.0';
const FILES=["./", "./app.js", "./assets/bear.svg", "./assets/cover.webp", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon.svg", "./docs/catalog.json", "./engine.js", "./index.html", "./manifest.webmanifest", "./portal-bridge.js", "./storage.js", "./style.css", "./sw.js"];
const urls=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...urls].map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);u.search='';u.hash='';if(!urls.has(u.href))return;e.respondWith(caches.open(CACHE).then(async c=>await c.match(u.href)||fetch(e.request)))});
