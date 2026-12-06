/* Original Phase 3C fixed tasks. No AI illustration is used for grading. */
(function(root){'use strict';const A=typeof module!=='undefined'?require('./spatial-engine.js'):root.ShapeSpatial;
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],tri=(x,y,w,h)=>[[x,y],[x+w,y],[x,y+h]],diamond=(x,y,r)=>[[x,y-r],[x+r,y],[x,y+r],[x-r,y]];
const base=(kind,i,level,title,prompt,hint,explanation,realActivity)=>({id:`mebae-shape-${kind}-${String(i).padStart(2,'0')}`,kind,skillId:'shape.'+kind,activityId:'shape.'+kind+'.play',level,title,prompt,hint,explanation,realActivity});
const blocks=[
[3,'ひとつずつ かぞえよう',[1,1,1,0,0,0,0,0,0]],
[3,'たかい つみき',[2,0,1,0,0,0,0,0,0]],
[3,'つみきの かいだん',[1,2,3,0,0,0,0,0,0]],
[3,'ふたつの とう',[3,0,2,0,0,0,0,0,0]],
[4,'うしろにも あるよ',[1,1,0,2,0,1,0,0,0]],
[4,'にだんの ひろば',[2,1,0,1,2,0,0,0,0]],
[4,'かくれた つみき',[2,0,1,2,1,0,0,1,0]],
[4,'みっつの たかさ',[3,1,0,2,0,1,0,0,0]],
[5,'おおきな かいだん',[1,2,3,1,2,0,0,1,0]],
[5,'もりの おしろ',[3,1,3,1,2,1,0,1,0]],
[5,'みえない ところも',[2,2,1,3,1,2,1,0,1]],
[5,'さんだんの たてもの',[3,2,1,2,3,2,1,2,3]],
].map(([level,title,heights],i)=>{const n=A.count(heights);return {...base('blocks',i+1,level,title,level===3?'つみきは ぜんぶで いくつ？':'したにも つみきが あるよ。だんごとの ずも みて、ぜんぶで いくつ？','うえだけでなく、したの だんも ひとつずつ かぞえよう。',`つみきは ぜんぶで ${n}こ。だんごとに かぞえると わかるね。`,'おうちの人と積み木を積んで、上・横・後ろから見たり、段ごとに分けて数えたりしましょう。'),heights,showLayers:level>3,answer:n,options:[n,Math.max(0,n-1),n+1]}});
const overlaySpecs=[
[3,'しかくと しかく',rect(0,0,3,3),rect(1,1,3,3)],
[3,'よこながの かさなり',rect(0,0,4,2),rect(1,1,3,3)],
[3,'たてと よこの おび',rect(1,0,2,4),rect(0,1,4,2)],
[3,'さんかくと しかく',tri(0,0,4,4),rect(0,0,2,2)],
[4,'ななめの かさなり',tri(0,0,4,4),rect(1,1,3,3)],
[4,'さんかくの なか',tri(0,0,4,4),rect(0,0,4,4)],
[4,'ひしがたの かさなり',diamond(2,2,2),rect(1,1,2,2)],
[4,'かどを かさねよう',diamond(2,2,2),rect(2,0,2,4)],
[5,'さんかく ふたつ',tri(0,0,4,4),[[0,0],[4,0],[4,4]]],
[5,'ひしがた ふたつ',diamond(1.5,2,1.5),diamond(2.5,2,1.5)],
[5,'みっつの かど',tri(0,0,4,4),[[0,2],[4,2],[2,0]]],
[5,'ちいさな かさなり',diamond(2,2,2),rect(0,0,3,2)],
];
const alternatives=[rect(0,0,1,1),rect(0,0,2,2),rect(0,0,3,1),rect(0,0,1,3),tri(0,0,2,2),diamond(2,2,1),[[0,0],[2,0],[2,1],[1,2],[0,2]],tri(0,0,4,4)];
const overlay=overlaySpecs.map(([level,title,a,b],i)=>{const answer=A.intersection(a,b);return {...base('overlay',i+1,level,title,'あかと あおの かたち。かさなった ところと おなじ かたち・むきは どれ？','どちらにも はいっている ところの へりを みよう。おおきさは ちがっても いいよ。','ふたつに かさなった ところだけが こたえだよ。','色の違う透ける紙を重ね、両方が重なる部分を指で囲んでみましょう。'),a,b,options:A.distinctOptions(answer,[a,b,...alternatives])}});
const shadowSpecs=[
[2,'しかくの かげ',rect(0,0,2,2)],
[2,'ながい かげ',rect(0,0,3,1)],
[2,'さんかくの かげ',tri(0,0,3,3)],
[3,'ななめの かげ',diamond(2,2,1.5)],
[3,'へこんだ かげ',[[0,0],[1,0],[1,2],[3,2],[3,3],[0,3]]],
[3,'むきが だいじ',[[0,0],[3,0],[3,2]]],
];
const shadows=shadowSpecs.map(([level,title,outline],i)=>({...base('shadow',i+1,level,title,'うすい かたちに まうえから ひかりを あてたよ。おなじ かたち・むきの かげは どれ？','そとの へりと、かどの むきを みよう。おおきさは ちがっても いいよ。','まうえからの ひかりでは、かたちと おなじ むきの かげが できるね。','大人と紙の形を用意し、真上から光を当てたときの影の輪郭を見比べましょう。強い光を直接見ないでください。'),mode:'outline',outline,options:A.distinctOptions(outline,[outline.map(([x,y])=>[-x,y]),outline.map(([x,y])=>[-y,x]),...alternatives])}));
const mirrors=[
[3,'かがみの まる','vertical',[4,5]],
[3,'かがみの かいだん','vertical',[0,4,5]],
[4,'はなれた かたち','vertical',[0,5,8,13]],
[4,'かがみの はしご','vertical',[0,1,4,8,12,13]],
[5,'うえと したの かがみ','horizontal',[0,1,5]],
[5,'むこうがわの もよう','horizontal',[0,2,3,4,5,7]],
].map(([level,title,axis,source],i)=>({...base('shadow',i+7,level,title,axis==='vertical'?'まんなかの せんは かがみ。ひだりと おなじ かがみの かたちを みぎに つくろう。':'よこの せんは かがみ。うえの かたちを したに うつそう。','かがみの せんから おなじ だけ はなれた マスを おそう。','せんからの きょりが おなじ ばしょに うつったね。','紙を折って開き、折り目の両側に同じ模様を作ってみましょう。'),mode:'mirror',axis,size:4,source,answer:A.mirror(source,4,axis)}));
const tasks=[...blocks,...overlay,...shadows,...mirrors];if(typeof module!=='undefined')module.exports=tasks;else root.ShapeSpatialTasks=tasks})(globalThis);
