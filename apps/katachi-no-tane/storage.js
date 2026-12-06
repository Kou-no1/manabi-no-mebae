(function(root){'use strict';const KEY='manabitane-mebae-shape-v1';const uid=()=>globalThis.crypto?.randomUUID?.()||'p-'+Date.now()+'-'+Math.random().toString(36).slice(2);const fresh=()=>({schemaVersion:1,moduleId:'shape',rev:0,updatedAt:new Date().toISOString(),activeId:null,profiles:[],settings:{mute:false,reduce:false,formula:false,pictures:false},history:[]});
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);const nonnegative=x=>Number.isSafeInteger(x)&&x>=0;const ids=new Set(['shape.find','shape.tangram','shape.dot','shape.copy','shape.split','shape.blocks','shape.overlay','shape.shadow']);const valid=s=>isObject(s)&&s.schemaVersion===1&&s.moduleId==='shape'&&nonnegative(s.rev)&&typeof s.updatedAt==='string'&&Array.isArray(s.profiles)&&s.profiles.every(p=>isObject(p)&&typeof p.id==='string'&&p.id.length>0&&typeof p.name==='string'&&isObject(p.skills)&&Array.isArray(p.real)&&Object.entries(p.skills).every(([id,x])=>ids.has(id)&&isObject(x)&&x.skillId===id&&Number.isInteger(x.level)&&x.level>=1&&x.level<=5&&['attempts','correctIndependent','correctWithHint','completedActivities'].every(k=>nonnegative(x[k]))&&['hintUses','skips'].every(k=>x[k]===undefined||nonnegative(x[k]))&&x.correctIndependent+x.correctWithHint<=x.attempts&&typeof x.lastPlayed==='string')&&p.real.every(x=>isObject(x)&&ids.has(x.skillId)&&typeof x.at==='string'))&&new Set(s.profiles.map(p=>p.id)).size===s.profiles.length&&(s.activeId===null?s.profiles.length===0:s.profiles.some(p=>p.id===s.activeId))&&Array.isArray(s.history)&&isObject(s.settings)&&['mute','reduce','formula','pictures'].every(k=>typeof s.settings[k]==='boolean');
function addProfile(s,name){const p={id:uid(),name:String(name).trim().slice(0,20)||'きつね',avatar:'fox',skills:{},real:[]};s.profiles.push(p);s.activeId=p.id;return p;}
function active(s){return s.profiles.find(p=>p.id===s.activeId);}
function record(s,p,outcome,answer=null){const prof=active(s);if(!prof)return;const id=p.skillId,now=new Date().toISOString(),x=prof.skills[id]||{skillId:id,level:p.level,attempts:0,correctIndependent:0,correctWithHint:0,hintUses:0,skips:0,completedActivities:0,lastPlayed:now};x.level=p.level;x.lastPlayed=now;if(outcome==='attempt')x.attempts++;if(outcome==='independent')x.correctIndependent++;if(outcome==='hinted')x.correctWithHint++;if(outcome==='hint')x.hintUses=(x.hintUses||0)+1;if(outcome==='skip')x.skips=(x.skips||0)+1;if(outcome==='complete')x.completedActivities++;if(!outcome.startsWith('parent'))prof.skills[id]=x;s.history.push({profileId:prof.id,skillId:id,activityId:p.activityId,taskId:p.id,answer,outcome,at:now});if(s.history.length>600)s.history.splice(0,s.history.length-600);}
function exchange(s){const p=active(s);return{schemaVersion:1,moduleId:'shape',profileId:p?.id||null,updatedAt:s.updatedAt,skills:Object.values(p?.skills||{}),realActivities:p?.real||[]};}
// A blocked initial read is different from corrupt data. Retry only when an
// empty store can be proven; never overwrite a record that appeared meanwhile.
class Store {
  constructor(storage) {
    this.storage=storage; this.raw=null; this.rawKnown=false; this.blocked=false;
    this.error=''; this.state=fresh(); this.load();
  }
  load() {
    try {
      this.raw=this.storage.getItem(KEY); this.rawKnown=true;
      const next=this.raw===null?fresh():JSON.parse(this.raw);
      if(!valid(next))throw Error('保存データが破損しているか、未対応のバージョンです');
      this.state=next;this.blocked=false;this.error='';return true;
    } catch(e) {this.blocked=true;this.error=e.message;return false;}
  }
  save() {
    try {
      if(this.blocked) {
        if(this.rawKnown)return false; // corrupt or unsupported: explicit restore only
        const current=this.storage.getItem(KEY);
        if(current!==null)throw Error('保存先に以前の記録があります。現在の記録を書き出してから再読み込みしてください。');
        this.raw=null;this.rawKnown=true;this.blocked=false;
      }
      if(this.storage.getItem(KEY)!==this.raw)throw Error('別のタブで記録が変わりました。書き出してから再読み込みしてください。');
      const next={...this.state,rev:this.state.rev+1,updatedAt:new Date().toISOString()};
      if(!valid(next))throw Error('記録の形式を確認してください');
      const raw=JSON.stringify(next);this.storage.setItem(KEY,raw);
      this.state=next;this.raw=raw;this.error='';return true;
    }catch(e){this.error=e.message;return false;}
  }
  restore(raw){
    try {
      const next=JSON.parse(raw);if(!valid(next))throw Error('未対応または破損したデータです');
      const current=this.storage.getItem(KEY);
      if(current!==this.raw||(!this.rawKnown&&current!==null))throw Error('別のタブで記録が変わりました');
      const replacement={...next,rev:Math.max(next.rev,this.state.rev)+1,updatedAt:new Date().toISOString()};
      if(!valid(replacement))throw Error('未対応の記録です');
      if(current!==null)this.storage.setItem(KEY+'-backup',current);
      const v=JSON.stringify(replacement);this.storage.setItem(KEY,v);
      this.state=replacement;this.raw=v;this.rawKnown=true;this.blocked=false;this.error='';return true;
    }catch(e){this.error=e.message;return false;}
  }
}
const api={KEY,valid,fresh,addProfile,active,record,exchange,Store};if(typeof module!=='undefined')module.exports=api;else root.ShapeStorage=api;})(globalThis);
