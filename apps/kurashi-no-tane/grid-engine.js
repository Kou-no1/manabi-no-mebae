/* Phase 3B: integer-grid segments, shape tiles, and convex polygon cuts. */
(function(root){'use strict';
const gcd=(a,b)=>b?gcd(b,a%b):a;
const point=(i,n)=>[i%n,Math.floor(i/n)];
const edge=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
function segments(a,b,n){if(![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<n*n)||a===b)return [];const [x,y]=point(a,n),[u,v]=point(b,n),d=gcd(Math.abs(u-x),Math.abs(v-y));const step=(u-x)/d+n*(v-y)/d;return Array.from({length:d},(_,i)=>edge(a+i*step,a+(i+1)*step));}
function normalizeEdges(edges,n){if(!Array.isArray(edges))return null;let out=new Set;for(const e of edges){if(typeof e!=='string'||!/^\d+:\d+$/.test(e))return null;const [a,b]=e.split(':').map(Number),parts=segments(a,b,n);if(!parts.length)return null;for(const p of parts)out.add(p)}return [...out].sort()}
function sameEdges(a,b,n){let aa=normalizeEdges(a,n),bb=normalizeEdges(b,n);return !!aa&&!!bb&&aa.length===bb.length&&aa.every((e,i)=>e===bb[i])}
function pathsToEdges(paths,n){return normalizeEdges(paths.flatMap(p=>p.slice(1).map((b,i)=>edge(p[i],b))),n)}
const sameTiles=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>Number.isInteger(x)&&x===b[i]);
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const area=p=>Math.abs(p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2);
function clean(poly){let p=poly.filter((a,i)=>!i||Math.hypot(a[0]-poly[i-1][0],a[1]-poly[i-1][1])>1e-8);if(p.length>1&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-8)p.pop();return p.filter((b,i)=>Math.abs(cross(p[(i+p.length-1)%p.length],b,p[(i+1)%p.length]))>1e-8)}
function half(poly,a,b,side){let out=[];for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length],u=side*cross(a,b,p),v=side*cross(a,b,q);if(u>=-1e-8)out.push(p.slice());if((u>1e-8&&v<-1e-8)||(u<-1e-8&&v>1e-8)){let t=u/(u-v);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}}return clean(out)}
function split(poly,line){const [a,b]=line;if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8)return null;const sides=[half(poly,a,b,1),half(poly,a,b,-1)];return sides.every(p=>p.length>=3&&area(p)>1e-7)&&Math.abs(sides.reduce((s,p)=>s+area(p),0)-area(poly))<1e-7?sides:null}
// Complete vertex distance matrix in cyclic order. Invariant to translation, rotation,
// reflection, starting vertex and winding, but not to scaling. Rounded at 1e-6.
function polygonKey(p){const n=p.length,keys=[];for(let start=0;start<n;start++)for(let dir of [1,-1]){const a=Array.from({length:n},(_,i)=>p[(start+dir*i+n)%n]);keys.push(JSON.stringify([n,...a.flatMap((v,i)=>a.slice(i+1).map(w=>Math.round(((v[0]-w[0])**2+(v[1]-w[1])**2)*1e6))) ]))}return keys.sort()[0]}
const pairKey=pair=>JSON.stringify(pair.map(polygonKey).sort());
function makeSplit(poly,cut,candidates){const answer=split(poly,cut);if(!answer)throw Error('invalid cut');const seen=new Set([pairKey(answer)]),options=[answer];for(const line of candidates){let p=split(poly,line);if(!p)continue;let key=pairKey(p);if(!seen.has(key)){seen.add(key);options.push(p)}if(options.length===3)break}if(options.length!==3)throw Error('not enough distinct cut options');return {answer,options}}
function evaluate(t,a){if(t.kind==='dot')return sameEdges(a,t.edges,t.size);if(t.kind==='copy')return sameTiles(a,t.tiles);if(t.kind==='split')return Number.isInteger(a)&&a>=0&&a<t.options.length&&pairKey(t.options[a])===pairKey(t.parts);return false}
const api={point,edge,segments,normalizeEdges,sameEdges,pathsToEdges,sameTiles,area,split,polygonKey,pairKey,makeSplit,evaluate};if(typeof module!=='undefined')module.exports=api;else root.ShapeGrid=api;})(globalThis);
