(function(root){'use strict';
const configs={size:{skillId:'measure.size',title:'おおきいのは どっち？',desc:'たて・よこ・ひろさを くらべよう',levels:[1,2]},length:{skillId:'measure.length',title:'ながさくらべ',desc:'はしを そろえて くらべよう',levels:[2,3]},order:{skillId:'measure.order',title:'じゅんばんに ならべよう',desc:'ちいさいほうから、ならべよう',levels:[2,3]}};
Object.assign(configs,{
weight:{skillId:'measure.weight',title:'おもさくらべ',desc:'てんびんを みて おもさを くらべよう',levels:[2,3,4]},
balance:{skillId:'measure.balance',title:'てんびん・シーソー',desc:'おもりを のせて つりあわせよう',levels:[3,4,5]},
capacity:{skillId:'measure.capacity',title:'みずを くらべよう',desc:'かたちの ちがう コップを くらべよう',levels:[3,4]},
conserve:{skillId:'measure.conserve',title:'かたちが かわっても？',desc:'うつしたり ならべかえたり してみよう',levels:[4,5]}
});
function rng(seed){let a=Number(seed)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}}
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));const pick=(r,a)=>a[int(r,0,a.length-1)];function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){const j=int(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a;}
const metricName={height:'たかさ',width:'はば',area:'ひろさ',length:'ながさ',weight:'おもさ',torque:'つりあい',water:'みずの りょう',capacity:'はいりきる りょう',number:'かず',rope:'ながさ'};
const value=(x,m)=>m==='area'?x.w*x.h:m==='height'?x.h:m==='width'?x.w:m==='weight'?x.mass:m==='torque'?x.mass*x.arm:m==='water'?x.volume:m==='capacity'?x.cap:m==='number'?x.count:x.len;
function generate(mode,seed=Date.now(),opt={}){if(!configs[mode])throw Error('unknown mode');if(['weight','balance','capacity','conserve'].includes(mode))return extra(mode,seed,opt);let r=rng(seed),cfg=configs[mode],level=cfg.levels.includes(+opt.level)?+opt.level:cfg.levels[0],metric=mode==='size'?(level===1?'height':(['height','width','area'].includes(opt.metric)?opt.metric:pick(r,['height','width','area']))):mode==='length'?'length':(level===2?'height':(['height','width','length'].includes(opt.metric)?opt.metric:pick(r,['height','width','length']))),direction=mode==='order'?(level===2?'asc':opt.direction==='desc'?'desc':opt.direction==='asc'?'asc':level===3&&r()>.5?'desc':'asc'):'asc';let values=[],correct,options=[],hint='';
if(mode==='size'){const a={id:'a',w:int(r,2,6),h:int(r,2,6)},b={id:'b',w:int(r,2,6),h:int(r,2,6)};if(r()<.26){if(metric==='height')b.h=a.h;else if(metric==='width')b.w=a.w;else {b.w=a.h;b.h=a.w}}if(level===1){b.w=a.w}values=[a,b];hint=metric==='area'?'おなじ おおきさの マスを かぞえよう。':metric==='height'?'したを そろえて、うえまでの たかさを みよう。':'ひだりを そろえて、はしから はしまでを みよう。';}
if(mode==='length'){let a=int(r,2,8),b=r()<.25?a:int(r,2,8);values=[{id:'a',len:a,offset:int(r,0,3)},{id:'b',len:b,offset:int(r,1,3)}];if(values[0].offset===values[1].offset)values[1].offset=(values[0].offset+2)%4;hint='ひだりの はしを そろえよう。おなじ ものさしで くらべられるよ。';}
if(mode==='order'){let n=level===2?3:int(r,4,5),pool=shuffle(r,[2,3,4,5,6,7,8]).slice(0,n),ids=['a','b','c','d','e'];values=shuffle(r,pool.map((v,i)=>({id:ids[i],w:metric==='width'?v:3,h:metric==='height'?v:3,len:v})));correct=[...values].sort((a,b)=>(value(a,metric)-value(b,metric))*(direction==='asc'?1:-1)).map(v=>v.id);hint='まだ えらんでいない ものの なかから、'+(direction==='asc'?'いちばん ちいさい':'いちばん おおきい')+' ものを さがそう。';}
else{let a=value(values[0],metric),b=value(values[1],metric);correct=a===b?'same':a>b?'a':'b';options=['a','b','same'];}
let prompt=mode==='order'?metricName[metric]+'が '+(metric==='height'?(direction==='asc'?'ひくい':'たかい'):metric==='width'?(direction==='asc'?'せまい':'ひろい'):(direction==='asc'?'みじかい':'ながい'))+' ほうから ならべよう。':metricName[metric]+'が '+(metric==='height'?'たかい':metric==='length'?'ながい':metric==='width'?'ひろい':'おおきい')+' のは どっち？';return{mode,skillId:cfg.skillId,seed:Number(seed),level,metric,direction,values,correct,options,accepted:[correct],hint,prompt,generationOptions:{...opt,level}};}

const compare=(a,b)=>a===b?'same':a>b?'a':'b';
function extra(mode,seed,opt={}){
 const r=rng(seed),cfg=configs[mode],level=cfg.levels.includes(+opt.level)?+opt.level:cfg.levels[0];
 let values=[],metric='weight',variant='',prompt='',hint='',correct,options=['a','b','same'],target=null,initial=null,op='';
 if(mode==='weight'){
  variant=level===4?'chain':'scale';
  if(variant==='chain'){
   let masses=[int(r,1,6),int(r,1,6),int(r,1,6)].sort((a,b)=>a-b);if(r()<.5)masses.reverse();
   values=masses.map((mass,i)=>({id:'abc'[i],mass,arm:1,size:int(r,1,4)}));
   correct=compare(values[0].mass,values[2].mass);prompt='あ と う。おもいのは どっち？';hint='あ と い、い と う の てんびんを じゅんばんに みよう。';
  }else{
   const a=int(r,1,6),b=r()<.28?a:int(r,1,6);values=[{id:'a',mass:a,arm:1,size:int(r,1,4)},{id:'b',mass:b,arm:1,size:int(r,1,4)}];if(level===2)values[1].size=values[0].size;else if(a>b&&r()<.45){values[0].size=1;values[1].size=4}else if(b>a&&r()<.45){values[0].size=4;values[1].size=1}correct=compare(a,b);prompt='おもいのは どっち？';hint='おもい ほうの おさらが したに さがるよ。おおきさだけでは わからないね。';
  }
 }
 if(mode==='balance'){
  const a=int(r,1,6),b=r()<.27?a:int(r,1,6);
  if(level===4){variant='build';values=[{id:'a',mass:a,arm:1},{id:'b',mass:0,arm:1}];target=a;initial=0;correct=a;options=[];prompt='おもりで つりあわせよう。';hint='おなじ おもりを ひとつずつ のせて、てんびんが まっすぐに なるか みてね。';}
  else if(level===5){variant='seesaw';metric='torque';const armA=int(r,1,3),armB=int(r,1,3);values=[{id:'a',mass:a,arm:armA},{id:'b',mass:r()<.25&&a*armA%armB===0&&a*armA/armB<=6?a*armA/armB:b,arm:armB}];correct=compare(value(values[0],metric),value(values[1],metric));prompt='シーソーは どちらが さがる？';hint='おなじ おもりでも、まんなかから とおいほど さげる はたらきが おおきいよ。';}
  else{variant='predict';values=[{id:'a',mass:a,arm:1},{id:'b',mass:b,arm:1}];correct=compare(a,b);prompt='てんびんは どちらが さがる？';hint='おなじ おおきさの おもりを かぞえてみよう。おおい ほうが おもいよ。';}
 }
 if(mode==='capacity'){
  const widths=[2,3,4,6],w1=pick(r,widths),w2=pick(r,widths.filter(w=>w!==w1)),cap1=w1*6,cap2=w2*6;
  variant=level===4&&(opt.variant==='capacity'||opt.variant!=='water'&&r()<.34)?'capacity':'water';metric=variant;
  let a=int(r,2,cap1),b=r()<.25&&a<=cap2?a:int(r,2,cap2);values=[{id:'a',w:w1,cap:cap1,volume:a},{id:'b',w:w2,cap:cap2,volume:b}];
  if(variant==='capacity'){// Allow equal capacity by changing maximum height, while keeping distinct shapes.
   if(r()<.3){const equal=[12,24,36].find(n=>n/w1<=9&&n/w2<=9);if(equal){values[0].cap=values[1].cap=equal;}}
   for(const v of values)v.volume=Math.min(v.volume,v.cap);
   prompt='いっぱいまで はいるのは どっち？';hint='ふたつの いれものに いっぱいまで はいった みずを、おなじ かたちに うつして くらべよう。';
  }else{prompt='みずが おおいのは どっち？';hint='おなじ かたちの いれものに うつすと、みずの たかさで くらべられるよ。';}
  correct=compare(value(values[0],metric),value(values[1],metric));
 }
 if(mode==='conserve'){
  variant=['water','number','rope'].includes(opt.variant)?opt.variant:pick(r,['water','number','rope']);metric=variant;
  let before=int(r,4,8),after=before;op='move';
  if(level===5){op=pick(r,['move','move','add','remove']);if(op==='add')after=before+int(r,1,2);if(op==='remove')after=before-int(r,1,2);}
  if(variant==='water'){
   const w1=2,w2=4;before*=2;after*=2;
   // In removal situations the receiving vessel is filled to its smaller capacity; the remainder visibly spills.
   values=[{id:'a',w:w1,cap:20,volume:before},{id:'b',w:w2,cap:op==='remove'?after:24,volume:after}];
   prompt='うつした あとの みず。りょうは どうなった？';hint=op==='remove'?'こぼれた みずは、あとの いれものには はいっていないね。':op==='add'?'あとから みずを たしたね。':'こぼしたり たしたり しなければ、いれものが かわっても りょうは おなじだよ。';
  }else if(variant==='number'){
   values=[{id:'a',count:before},{id:'b',count:after}];prompt='ならべかえた あとの かず。どうなった？';hint=op==='move'?'はなして ならべても、ものを たしたり とったり しなければ かずは おなじだよ。':'ひとつずつ かぞえて、まえと あとの かずを くらべよう。';
  }else{
   values=[{id:'a',len:before},{id:'b',len:after}];prompt='まげた あとの ひも。ながさは どうなった？';hint='ひもの はしと はしの きょりではなく、ひも そのものの ながさを くらべよう。';
  }
  // answers a = before is more, b = after is more, same = unchanged
  correct=compare(before,after);
 }
 return {mode,skillId:cfg.skillId,seed:Number(seed),level,metric,variant,op,target,initial,values,correct,options,accepted:[correct],hint,prompt,generationOptions:{...opt,level}};
}

function grade(p,answer){return Array.isArray(p.correct)?Array.isArray(answer)&&p.correct.length===answer.length&&p.correct.every((x,i)=>x===answer[i]):answer===p.correct;}
const api={configs,metricName,value,compare,generate,grade};if(typeof module!=='undefined')module.exports=api;else root.MeasureEngine=api;})(globalThis);
