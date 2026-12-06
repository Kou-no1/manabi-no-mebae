(function(root){
'use strict';
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
const triples=[];for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)if(a+b+c===12)triples.push([a,b,c]);
const configs={
 solo:['kazu.dice.solo',1,'ひとりでサイコロ','てんは いくつ？'],sum:['kazu.dice.sum',3,'おやこで ころころ','あわせて いくつ？'],diceCompare:['kazu.dice.compare',2,'どっちがおおい？','てんが おおいのは どっち？'],target:['kazu.dice.complement',4,'あといくつ？','あと いくつで できるかな？'],twelve:['kazu.dice.twelve',4,'12をつくろう','さいごの サイコロは いくつ？'],free12:['kazu.dice.free12',5,'じゆうに12をつくろう','3つの サイコロで 12を つくろう'],
 count:['kazu.count',1,'いくつある？','ひとつずつ かぞえよう'],match:['kazu.match',2,'おなじかずをみつけよう','おなじ かずの えは どれ？'],compare:['kazu.compare',2,'どっちがおおい？','かずが おおいのは どっち？'],compose:['kazu.compose',3,'いくつといくつ？','あと いくつで いっぱい？'],change:['kazu.change',3,'ふえた？へった？','いまは いくつ？'],share:['kazu.share',3,'おかしをわけよう','みんなに おなじ かずずつ わけよう'],shop:['kazu.shop',4,'おかいものごっこ','おねがいされた かずを かごに いれよう'],board:['kazu.dice.board',3,'サイコロすごろく','でた かずだけ すすもう'],hidden:['kazu.dice.hidden',4,'かくれたかず','かくれた サイコロは いくつ？']};
function generate(mode,seed,opt={}){if(!configs[mode])throw Error('unknown mode');const r=rng(seed),n=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[n(0,a.length-1)],max=[3,5,10].includes(+opt.max)?+opt.max:5,goal=[5,10].includes(+opt.goal)?+opt.goal:5;let p={mode,seed:seed>>>0,generationOptions:{...opt},skillId:configs[mode][0],level:configs[mode][1],question:configs[mode][3],options:[],hint:'ひとつずつ かぞえてみよう'};
const numeric=(correct,a,b)=>{p.correct=correct;p.options=range(a,b);};const compare=(a,b)=>{p.values=[a,b];p.correct=a===b?'same':a>b?'left':'right';p.options=['left','right','same'];p.hint='ひだりと みぎを ひとつずつ ならべよう';};
switch(mode){case 'solo':{const m=[3,5,6].includes(+opt.diceMax)?+opt.diceMax:6;numeric(n(1,m),1,m);p.values=[p.correct];break;}case 'sum':{const a=n(1,6),b=n(1,6);p.values=[a,b];numeric(a+b,2,12);p.hint='ふたつの てんを つなげて かぞえよう';break;}case 'diceCompare':compare(n(1,6),n(1,6));break;
case 'target':{const t=[5,7,10].includes(+opt.target)?+opt.target:7;const a=n(Math.max(1,t-6),Math.min(6,t-1));p.values=[a];p.target=t;numeric(t-a,1,6);p.hint='ぜんぶで '+t+' になるように てんを たそう';break;}
case 'twelve':{const [a,b,c]=pick(triples);p.values=[a,b];p.target=12;numeric(c,1,6);break;}case 'free12':p.values=[];p.target=12;p.correct=12;p.options=[];p.hint='6と4と2など、いろいろな くみあわせが あるよ';break;
case 'count':p.values=[n(1,max)];numeric(p.values[0],0,max);p.level=max===10?2:1;break;
case 'match':{let a=n(max===3?1:0,max),pool=range(max===3?1:0,max).filter(x=>x!==a),opts=[a];while(opts.length<3){let i=n(0,pool.length-1);opts.push(pool.splice(i,1)[0]);}for(let i=opts.length-1;i>0;i--){let j=n(0,i);[opts[i],opts[j]]=[opts[j],opts[i]];}p.values=[a];p.correct=a;p.options=opts;p.hint='うえの えと したの えを ひとつずつ かぞえよう';break;}
case 'compare':compare(n(0,max),n(0,max));break;
case 'compose':{let a=n(0,goal);p.values=[a];p.target=goal;numeric(goal-a,0,goal);p.level=goal===10?4:3;p.hint='あいている ところに ひとつずつ いれてみよう';break;}
case 'change':{let a=n(1,8),plus=n(0,1)===1,b=plus?n(1,10-a):n(1,a),after=plus?a+b:a-b,variant=opt.changeType==='before'?'before':'after';p.values=[a,b,after];p.op=plus?'plus':'minus';p.variant=variant;numeric(variant==='before'?a:after,0,10);p.level=variant==='before'?5:3;p.question=variant==='before'?'はじめは いくつ あった？':'いまは いくつ？';p.hint=variant==='before'?'いまの かずから もどしてみよう':'ひとつずつ ふやしたり へらしたり しよう';break;}
case 'share':{let people=n(2,4),each=n(1,3),rem=opt.remainder==='yes'?n(1,people-1):0;p.values=[people*each+rem,people];p.correct={each,rem};p.level=rem?4:3;p.hint='ひとりに ひとつずつ くばろう。あまりは そのままで いいよ';break;}
case 'shop':{let a=n(1,5),b=opt.shopType==='total'?n(1,5):0;p.values=[a,b];p.correct=a+b;p.level=b?5:4;p.question=b?'ふたつの おねがいを あわせて いくつ？':'おねがいされた かずを かごに いれよう';break;}
case 'board':p.values=[n(1,6)];p.correct=p.values[0];p.hint='ひとつずつ マスを すすもう';break;
case 'hidden':{let a=n(1,6),b=n(1,6);p.values=[a];p.target=a+b;numeric(b,1,6);p.hint='ぜんぶの かずから みえている てんを へらそう';break;}}
p.accepted=mode==='free12'?triples.map(t=>t.slice()):[p.correct];return p;}
function grade(p,answer){if(p.mode==='free12')return Array.isArray(answer)&&answer.length===3&&answer.every(x=>Number.isInteger(x)&&x>=1&&x<=6)&&answer.reduce((s,x)=>s+x,0)===12;if(p.mode==='share')return answer&&answer.each===p.correct.each&&answer.rem===p.correct.rem;if(p.mode==='board')return answer===p.correct;return answer===p.correct;}
function withDice(p,a,b){let q={...p,values:p.mode==='solo'?[a]:[a,b]};q.correct=p.mode==='solo'?a:p.mode==='sum'?a+b:a===b?'same':a>b?'left':'right';q.accepted=[q.correct];return q;}
const api={range,rng,triples,configs,generate,grade,withDice};if(typeof module!=='undefined')module.exports=api;else root.KazuEngine=api;
})(globalThis);
