/* Geometry adapted from katachi-no-hoshi src/geometry/puzzle.ts and src/learning/content-a.ts (206ec88). Convex clipping, containment, non-overlap and covered area. */
(function(root){'use strict';const eps=1e-7;
function rotate([x,y],r){let n=((r%360)+360)%360;return n===0?[x,y]:n===90?[-y,x]:n===180?[-x,-y]:[y,-x]}
function transform(points,p){return points.map(([x,y])=>{const a=rotate([p.flip?-x:x,y],p.rotation);return[a[0]+p.x,a[1]+p.y]})}
function signed(p){return p.reduce((s,[x,y],i)=>{let [u,v]=p[(i+1)%p.length];return s+x*v-y*u},0)/2}const area=p=>Math.abs(signed(p));const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function intersect(subject,clip){let result=subject.map(p=>p.slice()),orientation=signed(clip)>=0?1:-1;for(let e=0;e<clip.length;e++){let a=clip[e],b=clip[(e+1)%clip.length],input=result;result=[];for(let i=0;i<input.length;i++){let s=input[i],t=input[(i+1)%input.length],c=cross(a,b,s)*orientation,d=cross(a,b,t)*orientation,si=c>=-1e-8,ti=d>=-1e-8;if(si!==ti){let f=c/(c-d);result.push([s[0]+f*(t[0]-s[0]),s[1]+f*(t[1]-s[1])])}if(ti)result.push(t)}}return result}
function evaluate(task,answer){if(task.kind==='shape')return Number.isInteger(answer)&&task.answers.includes(answer);if(!Array.isArray(answer)||answer.length!==task.pieces.length||answer.some(p=>!p||![p.x,p.y,p.rotation].every(Number.isFinite)||p.rotation%90!==0||typeof p.flip!=='boolean'))return false;let polys=task.pieces.map((p,i)=>transform(p.points,answer[i])),covered=0;for(let i=0;i<polys.length;i++){let p=polys[i],a=area(p),inside=area(intersect(p,task.target));if(a<=eps||Math.abs(inside-a)>eps)return false;covered+=inside;for(let j=0;j<i;j++)if(area(intersect(p,polys[j]))>eps)return false}return Math.abs(covered-area(task.target))<=eps}
function bounds(p){return{minX:Math.min(...p.map(x=>x[0])),maxX:Math.max(...p.map(x=>x[0])),minY:Math.min(...p.map(x=>x[1])),maxY:Math.max(...p.map(x=>x[1]))}}
function center(p){let b=bounds(p);return[(b.minX+b.maxX)/2,(b.minY+b.maxY)/2]}
const snap=v=>Math.round(v*2)/2;
function atCenter(points,pose,x,y){let c=center(transform(points,{...pose,x:0,y:0}));return{...pose,x:snap(x-c[0]),y:snap(y-c[1])}}
function within(points,pose){let b=bounds(transform(points,pose));return b.minX>=-eps&&b.minY>=-eps&&b.maxX<=6+eps&&b.maxY<=4+eps}
function clampPose(points,pose){let b=bounds(transform(points,pose));return{...pose,x:pose.x+Math.max(0,-b.minX)-Math.max(0,b.maxX-6),y:pose.y+Math.max(0,-b.minY)-Math.max(0,b.maxY-4)}}
const api={rotate,transform,area,intersect,evaluate,bounds,center,snap,atCenter,within,clampPose};if(typeof module!=='undefined')module.exports=api;else root.ShapeEngine=api;})(globalThis);
