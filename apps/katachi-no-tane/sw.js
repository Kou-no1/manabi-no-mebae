'use strict';
const PREFIX='manabitane-mebae-bundle-shape-'+self.registration.scope+'-';
const CACHE=PREFIX+'v1.0.0';
const FILES=["./", "./app.js", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/workshop.webp", "./docs/catalog.json", "./engine.js", "./grid-engine.js", "./grid-tasks.js", "./grid-ui.js", "./index.html", "./manifest.webmanifest", "./portal-bridge.js", "./spatial-engine.js", "./spatial-tasks.js", "./spatial-ui.js", "./storage.js", "./style.css", "./sw.js", "./tasks.js"];
const urls=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...urls].map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);u.search='';u.hash='';if(!urls.has(u.href))return;e.respondWith(caches.open(CACHE).then(async c=>await c.match(u.href)||fetch(e.request)))});
