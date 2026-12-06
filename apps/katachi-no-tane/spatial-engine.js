/* Phase 3C. Deterministic solid stacks, convex intersections, orthographic shadows and reflection. */
(function(root){'use strict';const E=typeof module!=='undefined'?require('./engine.js'):root.ShapeEngine,G=typeof module!=='undefined'?require('./grid-engine.js'):root.ShapeGrid;
const eps=1e-7;
function layers(heights){if(!Array.isArray(heights)||heights.length!==9||heights.some(h=>!Number.isInteger(h)||h<0||h>3))throw Error('invalid solid stack');return Array.from({length:Math.max(...heights)},(_,z)=>heights.map(h=>+(h>z)))}
const count=h=>layers(h).flat().reduce((s,v)=>s+v,0);
function clean(p){let q=p.filter((v,i)=>!i||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>eps);if(q.length>1&&Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<eps)q.pop();return q.filter((v,i)=>{let a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length];return Math.abs((v[0]-a[0])*(b[1]-v[1])-(v[1]-a[1])*(b[0]-v[0]))>eps})}
function intersection(a,b){return clean(E.intersect(a,b))}
// Translation invariant but NOT rotation or reflection invariant, unlike polygonKey.
function outlineKey(p){let q=clean(p),b=E.bounds(q);if(q.length<3||E.area(q)<eps)return '';let norm=q.map(([x,y])=>[Math.round((x-b.minX)*1e6),Math.round((y-b.minY)*1e6)]);return Array.from({length:norm.length},(_,i)=>[1,-1].map(d=>JSON.stringify(Array.from({length:norm.length},(_,j)=>norm[(i+d*j+norm.length)%norm.length])))).flat().sort()[0]}
// For preschool outline choices, ignore size but preserve proportions and orientation.
function choiceKey(p){const b=E.bounds(p),scale=Math.max(b.maxX-b.minX,b.maxY-b.minY);return scale>eps?outlineKey(p.map(([x,y])=>[(x-b.minX)/scale,(y-b.minY)/scale])):''}
function reflectCell(i,n,axis){let x=i%n,y=Math.floor(i/n);return axis==='vertical'?y*n+n-1-x:(n-1-y)*n+x}
function sourceSide(i,n,axis){return axis==='vertical'?i%n<n/2:Math.floor(i/n)<n/2}
function mirror(source,n,axis){if(n!==4||!['vertical','horizontal'].includes(axis)||!Array.isArray(source)||source.some(i=>!Number.isInteger(i)||i<0||i>=n*n||!sourceSide(i,n,axis))||new Set(source).size!==source.length)throw Error('invalid reflection source');return source.map(i=>reflectCell(i,n,axis)).sort((a,b)=>a-b)}
function sameCells(a,b){return Array.isArray(a)&&new Set(a).size===a.length&&a.length===b.length&&a.every(i=>Number.isInteger(i)&&b.includes(i))}
function distinctOptions(answer,candidates){let options=[answer],seen=new Set([choiceKey(answer)]);for(let p of candidates){let k=choiceKey(p);if(k&&!seen.has(k)){seen.add(k);options.push(p)}if(options.length===3)break}if(!seen.has(choiceKey(answer))||!choiceKey(answer)||options.length!==3)throw Error('ambiguous polygon options');return options}
function evaluate(t,a){if(t.kind==='blocks')return Number.isInteger(a)&&t.options[a]===count(t.heights);if(t.kind==='overlay'||t.kind==='shadow'&&t.mode==='outline')return Number.isInteger(a)&&!!t.options[a]&&choiceKey(t.options[a])===choiceKey(t.kind==='overlay'?intersection(t.a,t.b):t.outline);if(t.kind==='shadow'&&t.mode==='mirror')return sameCells(a,mirror(t.source,t.size,t.axis));return false}
const api={layers,count,clean,intersection,outlineKey,choiceKey,reflectCell,sourceSide,mirror,sameCells,distinctOptions,evaluate};if(typeof module!=='undefined')module.exports=api;else root.ShapeSpatial=api})(globalThis);
