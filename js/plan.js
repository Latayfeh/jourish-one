/* الاستيراد: من أسطر الإكسل لخطة حفظ. ما بيحفظ إشي، بس بيحسب شو رح يصير.
   القاعدة: الموجود بالموقع ما بيتغيّر، بس الفاضي بيتعبّى. */
import * as data from './data.js';
import {fieldsOf,today} from './kinds.js';
import {OLD} from './templates.js';
import {TYPES,allCodes,items,west,isEmpty,showField} from './fields.js';
import {marOf} from './people.js';
import {SHEETS,LATER,ROLES,CC,YES,NO,EXAMPLE,TREE,WORDS} from './templates.js';
import {serial} from './xlsx.js';
import {newId} from './crypto.js';
import {norm} from './ui.js';
import {planMoney} from './moneyplan.js';
export const FIRST=6;
const clean=v=>west(v).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').replace(/\s+/g,' ').trim();
/* الأوراق ← أسطر. المفاتيح من السطر 3 المخفي، مش من العناوين */
export function rowsOf(sheets){
  const rows=[],later=[],notes=[];let known=0;
  for(const s of sheets){
    const m=/^jourish:(\w+):/.exec(s.rows.get(3)?.A||'');if(!m){const T=treeRows(s,rows.length);if(T){known++;rows.push(...T)}continue}const k=m[1];
    if(!SHEETS[k]){if(LATER[k])later.push({name:s.name,n:LATER[k]});continue}
    known++;const H=Object.entries(s.rows.get(3)).filter(([c])=>c!=='A'),E=EXAMPLE[k],ec=H.find(h=>h[1]===E[0])?.[0],ex=s.rows.get(5)?.[ec];
    if(ex&&norm(ex)!==norm(E[1]))notes.push({name:s.name});
    for(const [n,r] of [...s.rows].sort((a,b)=>a[0]-b[0])){
      if(n<FIRST)continue;const v={};for(const [c,key] of H){const x=r[c];if(typeof x==='number')v[key]=x;else if(x!==undefined&&clean(x))v[key]=String(x).trim()}
      if(Object.keys(v).length)rows.push({key:k[0]+rows.length,k,n,v,id:newId(),p1904:s.p1904});
    }
  }
  return {rows,later,notes,known};
}
/* شجرة العائلة من الموقع القديم ← أسطر أشخاص وزواج. ref = الربط بالسطر نفسه، مش بالاسم */
function treeRows(s,n0){
  const H=s.rows.get(1)||{},C={};for(const k in TREE)C[k]=Object.keys(H).find(c=>clean(H[c])===TREE[k]);if(!C.no||!C.name||!C.full||!C.fa)return null;
  const by=new Map(),L=[],out=[],pairs=new Set(),get=(r,k)=>{const x=r[C[k]];return x===undefined?'':typeof x==='number'?x:String(x).trim()},yes=x=>norm(x)===norm(WORDS.yes);
  for(const [n,r] of [...s.rows].sort((a,b)=>a[0]-b[0]))if(n>1&&clean(get(r,'name'))){const x={n,r,id:newId()};L.push(x);by.set(clean(get(r,'no')),x)}
  const rel=(x,k)=>by.get(clean(get(x.r,k))),full=(x,d=0)=>{const f=clean(get(x.r,'full'));if(f)return f;const p=d<3&&rel(x,'fa');return clean(get(x.r,'name'))+(p?' '+full(p,d+1):'')},isF=x=>norm(get(x.r,'g'))===norm(WORDS.female);
  const add=(k,x,id,v,ref)=>out.push({key:k[0]+(n0+out.length),k,n:x.n,id,v,ref,tree:true,p1904:s.p1904});
  for(const x of L){
    const r=x.r,v={full:full(x),g:get(r,'g'),role:WORDS.fam},fa=rel(x,'fa'),mo=rel(x,'mo'),memo=[get(r,'note')];
    const y=k=>{const d=toDate(get(r,k),s.p1904);return d.y||+(d.d||'').slice(0,4)||''};
    if(get(r,'dob')!=='')yes(get(r,'dobA'))?v.doby=y('dob'):v.dob=get(r,'dob');
    if(get(r,'dod')!==''){v.alive=WORDS.no;if(yes(get(r,'dodA')))memo.push(WORDS.dodAbout+y('dod'));else v.dod=get(r,'dod')}
    for(const k of ['pob','burial'])if(get(r,k)!=='')v[k]=get(r,k);
    if(fa)v.fa=full(fa);if(mo)v.mo=full(mo);const m=memo.filter(Boolean).join('\n');if(m)v.note=m;
    add('people',x,x.id,v,{fa:fa?.id,mo:mo?.id});
  }
  for(const x of L)for(const no of clean(get(x.r,'sp')).split(/[,\u060C\s]+/)){
    const o=no&&by.get(no);if(!o||o===x)continue;const [h,w]=isF(x)?[o,x]:[x,o],k=h.id+w.id;if(pairs.has(k))continue;pairs.add(k);add('marriages',x,newId(),{h:full(h),w:full(w),st:WORDS.cur},{h:h.id,w:w.id});
  }
  return out;
}
/* تاريخ: رقم إكسل، أو 2026-12-25، أو 25/12/2026. السنة لحالها بترجع {y} */
export function toDate(x,p1904){
  if(typeof x==='number'||/^\d{4}$/.test(clean(x))){const n=+clean(x);if(Number.isInteger(n)&&n>=1700&&n<=2100)return {y:n};return {d:serial(n,p1904)}}
  const s=clean(x);let m=/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ].*)?$/.exec(s),a=m&&[+m[1],+m[2],+m[3]];
  if(!a&&(m=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s)))a=[+m[3],+m[2],+m[1]];
  if(!a)return {d:''};const d=new Date(Date.UTC(a[0],a[1]-1,a[2]));return {d:a[0]>=1800&&d.getUTCMonth()===a[1]-1&&d.getUTCDate()===a[2]?d.toISOString().slice(0,10):''};
}
const bare=s=>norm(s).replace(/\u0647$/,'');
const option=(f,x)=>f.o.find(([k,n])=>k&&n.some(a=>norm(a)===norm(x)||a.split('/').some(p=>bare(p)===bare(x))))?.[0];
let CN;
function country(x){
  if(!CN){CN=new Map();for(const l of ['en','ar']){const N=new Intl.DisplayNames(l,{type:'region'});for(const {v} of allCodes('country'))CN.set(norm(N.of(v)),v)}for(const k in CC)CN.set(norm(k),CC[k])}
  return CN.get(norm(x))||(/^[A-Za-z]{2}$/.test(x)&&allCodes('country').some(c=>c.v===x.toUpperCase())?x.toUpperCase():'');
}
const year=r=>r.dob?+r.dob.slice(0,4):r.doby||0;
/* شبيه: نفس الاسم الأول، وكل كلمات القصير موجودة بالطويل بنفس الترتيب (مثل: سامي المثال / سامي نبيل المثال) */
export function alike(a,b){
  let A=norm(a).split(' '),B=norm(b).split(' ');if(A.length>B.length)[A,B]=[B,A];
  if(A.length<2||A[0]!==B[0])return false;let i=0;for(const w of B)if(w===A[i])i++;return i===A.length;
}
export function plan(S){
  const out=[],W=new Map(),put=(c,id,f)=>{const k=c+'/'+id,w=W.get(k);w?Object.assign(w[2],f):W.set(k,[c,id,{...f}])};
  const EX=data.list('person'),byId=new Map(EX.map(r=>[r.id,r])),EM=data.list('marriage'),PF=fieldsOf('person'),MF=fieldsOf('marriage'),missing=new Map(),names=new Map(),now=today();
  const reg=(n,id,g)=>{if(!id)return;const k=norm(n);names.has(k)||names.set(k,new Map());names.get(k).set(id,g)};
  for(const r of EX)reg(r.name,r.id,r.g);
  const line=(r,title)=>{const o={key:r.key,k:r.k,n:r.n,title,msgs:[],bad:false,id:r.id,v:{},opts:[]};out.push(o);return o};
  const say=(o,k,v)=>o.msgs.push([k,v]);
  /* ---- الأشخاص: القراءة والمطابقة ---- */
  const P=[];
  for(const r of S.rows.filter(r=>r.k==='people')){
    const x=r.v,c=k=>x[k]===undefined?'':clean(x[k]),o=line(r,c('full')||'—'),v=o.v;P.push(o);
    const use=(f,k,fn)=>{const s=c(k);if(!s)return;try{const y=fn(s);if(y===undefined||y===''||y===null)throw 0;v[f]=y}catch{say(o,'iUnread',{f,x:s})}};
    const date=(f,k)=>{if(x[k]===undefined)return;const d=toDate(x[k],r.p1904);if(d.y&&f==='dob'){v.doby=d.y;say(o,'iYearOnly',{x:d.y});return}if(!d.d)return say(o,'iUnread',{f,x:c(k)});if(d.d>now)return say(o,'iFuture',{f,x:d.d});v[f]=d.d};
    if(!c('full')){o.bad=true;say(o,'iNoName')}else v.name=c('full');
    if(!c('g')&&r.askG&&!r.notPerson&&!S.ch[r.key+'g']){o.nog=true;say(o,'iNoGyet')}else if(!c('g')&&r.askG){const ch=S.ch[r.key+'g'];o.pk=r.key+'g';if(ch==='m'||ch==='f')x.g=ch==='m'?OLD.male:OLD.female;else{o.gq=true;o.opts=['m','f','skip'];o.act=ch==='skip'||!ch&&r.notPerson?'skip':'';o.auto=r.notPerson?'skip':'';say(o,r.notPerson?'iNotPerson':'iAskG')}}
    if(o.gq||o.nog){}else if(!c('g')){o.bad=true;say(o,'iNoG')}else{use('g','g',s=>/^[mf]$/i.test(s)?s.toLowerCase():option(PF.g,s));if(!v.g)o.bad=true}
    for(const [f,k] of [['nick','nick'],['en','en'],['pob','pob'],['burial','burial'],['dplace','dplace'],['dcause','dcause'],['obit','obit'],['email','email'],['job','job'],['nat','nat'],['addr','addr'],['moN','moN']])use(f,k,s=>s);
    if(x.note!==undefined)v.memo=west(x.note).trim();
    const roles=new Set();for(const w of c('role').split(/[\u060C,;+]/).map(s=>s.trim()).filter(Boolean)){const y=Object.entries(ROLES).find(([a])=>norm(a)===norm(w));y?y[1]&&roles.add(y[1]):say(o,'iUnread',{f:'roles',x:w})}
    use('ord','ord',s=>TYPES.int.value(s));use('doby','doby',s=>TYPES.year.value(s));date('dob','dob');if(v.dob){if(v.doby&&v.doby!==year({dob:v.dob}))say(o,'iYearDiff');delete v.doby}
    use('mar','mar',s=>/^[smdw]$/.test(s)?s:option(PF.mar,s));use('rel','rel',s=>{const w=bare(s),y=items('rel').find(i=>[i.ar,i.en].some(a=>a&&(bare(a)===w||bare(a)===w.replace(/^\u0627\u0644/,''))));return y?.id});
    if(c('trade')){const w=norm(c('trade')),y=items('trade').find(i=>[i.ar,i.en].some(a=>a&&norm(a)===w));if(y)v.trade=y.id;else{v.trade=S.extra['tr:'+w]||=newId();o.newTrade=[v.trade,c('trade')]}}use('country','cty',country);use('phone','tel',s=>TYPES.phone.value(s));use('phone2','tel2',s=>TYPES.phone.value(s));
    date('dod','dod');const al=c('alive').toLowerCase();let dead=roles.has('dead')||!!v.dod;
    if(NO.some(w=>norm(w)===norm(al)))dead=true;else if(YES.some(w=>norm(w)===norm(al))){if(dead){o.bad=true;say(o,'iAliveDead')}}else if(al)say(o,'iUnread',{f:'dod',x:al});
    if(v.dod&&year(v)&&(v.dob?v.dod<v.dob:+v.dod.slice(0,4)<v.doby)){o.bad=true;say(o,'iDodBefore')}
    if(dead)roles.add('dead');if(roles.size)v.roles=PF.roles.o.map(a=>a[0]).filter(k=>roles.has(k));
    o.fa=c('fa');o.mo=c('mo');o.ref=r.ref;o.tree=r.tree;o.oid=r.oid;o.was=r.was;
  }
  /* نفس الشخص أكيد؟ (شجرة + سجل وفيات/جهات): الاسم طويل وما في ولا معلومة بتتعارض. غير هيك بنسأل */
  const dd=r=>!!r.dod||(r.roles||[]).includes('dead'),sure=(a,b,exact,tree)=>{
    if(tree||a.g&&b.g&&a.g!==b.g)return false;const ya=year(a),yb=year(b),da=+(a.dod||'').slice(0,4),db=+(b.dod||'').slice(0,4);if(ya&&yb&&Math.abs(ya-yb)>1||da&&db&&Math.abs(da-db)>1)return false;
    const n=Math.min(norm(a.name).split(' ').length,norm(b.name).split(' ').length),same=ya&&yb||da&&db,A=dd(a),B=dd(b);
    return exact?n>=4||n>=3&&(!!same||A===B)||!A&&!B:n>=3&&(!!same||A&&B)};
  const open=new Set(),seen=new Map(),clash=(a,b)=>(a.g&&b.g&&a.g!==b.g)||(year(a)&&year(b)&&year(a)!==year(b))||(a.dob&&b.dob&&a.dob!==b.dob);
  /* الشخص اللي انسحب قبل: برقمه القديم، وإذا قديم بلا رقم، بنفس الاسم والجنس والميلاد والأب */
  const claimed=new Set(),fan=r=>norm(byId.get(r.fa)?.name||''),mine=o=>{if(!o.oid)return null;let e=EX.find(r=>r.oid===o.oid||r.oids?.includes(o.oid));
    if(!e)e=EX.find(r=>!r.oid&&!claimed.has(r.id)&&(norm(r.name)===norm(o.v.name)||o.was&&norm(r.name)===norm(o.was))&&(!r.g||!o.v.g||r.g===o.v.g)&&(r.dob||'')===(o.v.dob||'')&&String(r.doby||'')===String(o.v.doby||'')&&fan(r)===norm(o.fa||''));if(e)claimed.add(e.id);return e};
  for(const o of P){
    if(o.gq){const e=o.oid&&(EX.find(r=>r.oid===o.oid)||mine(o));if(!e){o.to=null;continue}o._e=e;o.gq=false;o.v.g=e.g;o.msgs=o.msgs.filter(m=>m[0]!=='iAskG'&&m[0]!=='iNotPerson')}
    if(!o.bad){const e=o._e||mine(o);if(e){o.opts=['upd','skip'];const ch=S.ch[o.key];o.act=ch==='skip'?'skip':'upd';o.auto='upd';o.to=o.act==='upd'?e.id:null;o.ex=o.act==='upd'?e:null;o.mine=true;if(o.to){reg(o.v.name,o.to,o.v.g);seen.set(norm(o.v.name)+o.v.g,o)}continue}}
    if(o.bad){if(o.v.name)for(const g of o.v.g?[o.v.g]:['m','f'])open.add(norm(o.v.name)+g);continue}
    const v=o.v,k=norm(v.name),pk=k+v.g;let prev=seen.get(pk)||(v.g?seen.get(k+'undefined'):seen.get(k+'m')||seen.get(k+'f')),like=false;const exact=EX.filter(r=>norm(r.name)===k&&(!r.g||!v.g||r.g===v.g)),near=exact.length||prev?[]:EX.filter(r=>(!r.g||!v.g||r.g===v.g)&&(alike(r.name,v.name)||(v.phone&&r.phone===v.phone&&norm(r.name).split(' ')[0]===k.split(' ')[0])));
    let def,to=null;
    /* اسم شبيه بسطر قبله بنفس الملف (مثلاً بالشجرة مع اسم العيلة وبالوفيات بدونه) */
    if(!prev&&!exact.length&&!near.length&&!o.tree&&o.oid){const L=[...new Set(seen.values())].filter(q=>q.to&&(!q.v.g||!v.g||q.v.g===v.g)&&alike(q.v.name,v.name)),Y=L.filter(q=>sure(q.v,v,false,false));const q=Y.length===1?Y[0]:!Y.length&&L.length===1&&norm(v.name).split(' ').length>2&&norm(L[0].v.name).split(' ').length>2&&!clash(L[0].v,v)?L[0]:null;if(q){prev=q;like=true}}
    if(prev&&prev.to&&o.oid&&prev.oid&&sure(prev.v,v,!like,o.tree&&prev.tree)){o.twin=prev;o.opts=['upd','new','skip'];def='upd';say(o,'iAuto',{n:prev.n,x:prev.v.name})}
    else if(like){o.twin=prev;o.opts=['upd','new','skip'];def='';say(o,'iLike',{n:prev.n,x:prev.v.name})}
    else if(prev){o.twin=prev;o.opts=prev.to&&!(o.tree&&prev.tree)?['upd','new','skip']:['skip','new'];const same=JSON.stringify([prev.v,prev.fa,prev.mo])===JSON.stringify([v,o.fa,o.mo]);def=o.tree&&prev.tree?'new':same?'skip':'';say(o,o.tree&&prev.tree?'iTwin':same?'iTwice':'iTwiceDiff',{n:prev.n})}
    else if(exact.length===1){to=exact[0];o.opts=['upd','new','skip'];def=clash(to,v)?'':'upd';if(!def)say(o,'iClash',{id:to.id})}
    else if(exact.length>1){o.opts=['new','skip'];def='';say(o,'iMany',{n:exact.length})}
    else if(near.length){to=near[0];o.opts=['upd','new','skip'];def=o.oid&&near.length===1&&alike(to.name,v.name)&&sure(to,v,false,o.tree&&to.oid?.startsWith('life:t:'))?'upd':'';say(o,def?'iAutoEx':'iNear',{id:to.id})}
    else{o.opts=['new','skip'];def='new'}
    const ch=S.ch[o.key];o.act=o.opts.includes(ch)?ch:def;o.auto=def;
    o.to=o.act==='new'?o.id:o.act==='upd'?(prev?prev.to:to.id):prev?prev.to:exact.length===1&&o.act==='skip'?to.id:null;o.ex=o.act==='upd'&&!prev?to:null;
    if(!prev||o.act==='new')if(o.to||!prev)seen.set(pk,o);
    if(o.to)reg(v.name,o.to,v.g);else open.add(pk);
  }
  /* ---- الربط بالأسماء ---- */
  const newFam=new Set();
  const byRow=new Map(P.map(o=>[o.id,o]));
  function who(name,g,self,fam,ref){
    if(ref){const q=byRow.get(ref);return q.bad||q.v.g!==g?{why:'iLinkNone'}:q.to?{id:q.to}:{why:'iLinkAsk'}}
    const L=[...(names.get(norm(name))||[])].filter(([id,y])=>id!==self&&(!y||y===g));
    if(open.has(norm(name)+g))return {why:'iLinkAsk'};if(L.length===1)return {id:L[0][0]};if(L.length)return {why:'iLinkMany'};
    const k=norm(name)+g,m=missing.get(k)||missing.set(k,{name:clean(name),g,id:S.extra[k]||=newId(),n:0}).get(k);m.n++;if(fam)newFam.add(m.id);
    return S.add?{id:m.id}:{why:'iLinkNone'};
  }
  const acc=new Map(),merged=o=>o.ex?{...o.ex,...o.set}:o.v;
  for(const o of P){
    if(o.bad||o.gq||!o.act||o.act==='skip')continue;
    for(const [f,g] of [['fa','m'],['mo','f']])if(o[f]){const y=who(o[f],g,o.to,o.v.roles?.includes('fam'),o.ref?.[f]);if(y.id)o.v[f]=y.id;else say(o,y.why,{f,x:o[f]})}
    /* نفس شخص سطر قبله: بيكمّل اللي ناقص عنده */
    if(o.twin&&o.act==='upd'){const b=acc.get(o.to)||{...(byId.get(o.to)||{}),...(o.twin.set||{}),id:o.to};o.ex=b}
    if(!o.ex){o.set=o.oid?{...o.v,oid:o.oid}:o.v;continue}
    o.set={};const keep=[];
    for(const f in o.v){
      const a=o.ex[f],b=o.v[f];
      if(f==='roles'){const u=PF.roles.o.map(y=>y[0]).filter(k=>(a||[]).includes(k)||b.includes(k));if(u.length>(a||[]).length)o.set.roles=u}
      else if(f==='doby'&&o.ex.dob)continue;
      else if(isEmpty(a))o.set[f]=b;else if(f==='name'?norm(a)!==norm(b):String(a)!==String(b))keep.push(f);
    }
    if(o.set.dob&&o.ex.doby)o.set.doby='';
    if(o.oid&&o.ex.oid!==o.oid&&!o.ex.oids?.includes(o.oid)){if(o.ex.oid)o.set.oids=[...(o.ex.oids||[]),o.oid];else o.set.oid=o.oid}
    if(o.twin)acc.set(o.to,{...o.ex,...o.set});
    if(o.mine&&o.was&&norm(o.ex.name)!==norm(o.v.name))o.set.name=o.v.name;
    if(keep.length&&!o.mine)say(o,'iKeep',{fs:keep});
  }
  /* ما حدا بيصير جد حاله */
  const now2=new Map(EX.map(r=>[r.id,r]));for(const o of P)if(o.set)now2.set(o.to,merged(o));
  for(const o of P)if(o.set)for(const f of ['fa','mo'])if(o.set[f]){
    const q=[o.set[f]],sn=new Set();let hit=false;while(q.length){const id=q.pop();if(id===o.to){hit=true;break}if(!id||sn.has(id))continue;sn.add(id);const r=now2.get(id);if(r)q.push(r.fa,r.mo)}
    if(hit){say(o,'iCycle',{f,x:o[f]});delete o.set[f];now2.set(o.to,merged(o))}
  }
  const all=[...EX,...P.map(o=>o.v).filter(v=>v.name)];for(const m of missing.values())m.near=all.find(r=>(!r.g||r.g===m.g)&&alike(r.name,m.name))?.name;
  for(const o of P){o.st=o.bad?'bad':o.gq?(o.act==='skip'?'skip':'ask'):!o.act?'ask':o.act==='skip'?'skip':o.act==='new'?'new':Object.keys(o.set).length?'upd':'same';if(o.st==='new'||o.st==='upd'){put('person',o.to,o.set);if(o.newTrade&&o.set.trade===o.newTrade[0])put('list',o.newTrade[0],{list:'trade',ar:o.newTrade[1]})}}
  /* ---- الزواج ---- */
  const M=new Map(EM.map(m=>[m.id,{...m}])),touched=new Set(),pairs=new Map();
  const isDead=id=>now2.get(id)?.roles?.includes('dead');
  for(const r of S.rows.filter(r=>r.k==='marriages')){
    const x=r.v,c=k=>x[k]===undefined?'':clean(x[k]),o=line(r,(c('h')||'—')+' 💍 '+(c('w')||'—')),v=o.v;
    const date=(f,k)=>{if(x[k]===undefined)return;const d=toDate(x[k],r.p1904);if(!d.d)return say(o,'iUnread',{f,x:c(k)});if(d.d>now)return say(o,'iFuture',{f,x:d.d});v[f]=d.d};
    for(const [f,g] of [['h','m'],['w','f']]){if(!c(f)){o.bad=true;say(o,'iNoSpouse');continue}const y=who(c(f),g,null,true,r.ref?.[f]);if(y.id)v[f]=y.id;else{o.bad=true;say(o,y.why,{f,x:c(f)})}}
    v.st=c('st')?option(MF.st,c('st')):'cur';if(!v.st){v.st='cur';say(o,'iUnread',{f:'st',x:c('st')});o.bad=true}
    date('date','date');if(v.st!=='cur')date('end','end');else if(x.end!==undefined)say(o,'iEndCur');
    if(v.date&&v.end&&v.end<v.date){delete v.end;say(o,'iEndBefore')}
    if(x.note!==undefined)v.memo=west(x.note).trim();
    if(o.bad){o.st='bad';continue}
    const was=v.st==='cur';if(v.st==='cur'&&(isDead(v.h)||isDead(v.w))){v.st='dead';const d=[v.h,v.w].map(i=>isDead(i)&&now2.get(i).dod).filter(Boolean).sort()[0];if(d&&!(v.date&&d<v.date))v.end=d;say(o,'iEnded')}
    const pk=v.h+v.w,prev=pairs.get(pk),ex=EM.filter(m=>m.h===v.h&&m.w===v.w),hit=ex.find(m=>m.st===v.st&&(!m.date||!v.date||m.date===v.date))||ex.find(m=>m.st==='cur'||m.date===v.date)
      /* القديم لسا كاتبه قائم وهون انتهى (طلاق): نفس الزواج، إلا إذا تاريخه بعد ما انتهى */
      ||(was?ex.filter(m=>m.st!=='cur'&&(!v.date||!m.end||v.date<=m.end)).pop():null);
    if(prev&&(!v.date||!prev.v.date||v.date===prev.v.date||v.st==='cur'&&prev.v.st==='cur')){o.opts=['skip'];o.st='skip';say(o,'iTwice',{n:prev.n});continue}
    pairs.set(pk,o);o.opts=[hit?'upd':'new','skip'];o.auto=o.opts[0];o.act=S.ch[o.key]==='skip'?'skip':o.auto;
    if(o.act==='skip'){o.st='skip';continue}
    o.to=hit?hit.id:o.id;o.set=v;
    if(hit){o.ex=hit;o.set={};const keep=[];for(const f in v)if(isEmpty(hit[f])){if(f!=='end'||hit.st!=='cur'&&hit.st===v.st)o.set[f]=v[f]}else if(String(hit[f])!==String(v[f]))keep.push(f);if(keep.length)say(o,'iKeep',{fs:keep})}
    o.st=!hit?'new':Object.keys(o.set).length?'upd':'same';if(o.st==='same')continue;
    put('marriage',o.to,o.set);M.set(o.to,{...hit,...o.set,id:o.to});touched.add(v.h);touched.add(v.w);
  }
  /* اللي طلع بالملف متوفى: زواجه القائم بينتهي */
  for(const o of P)if(o.set&&o.ex&&isDead(o.to)&&!(o.ex.roles||[]).includes('dead'))for(const m of M.values())if(m.st==='cur'&&(m.h===o.to||m.w===o.to)){const d=now2.get(o.to).dod,f={st:'dead',...(d&&!(m.date&&d<m.date)?{end:d}:{})};Object.assign(m,f);put('marriage',m.id,f);touched.add(m.h);touched.add(m.w);say(o,'iEnded')}
  /* ---- الحسابات والحركات ---- */
  const pid=(name,soft)=>{const L=[...(names.get(norm(name))||new Map()).keys()];if(L.length===1)return {id:L[0]};if(L.length)return {why:'iLinkMany'};if(soft)return {};const k=norm(name)+'?',m=missing.get(k)||missing.set(k,{name:clean(name),id:S.extra[k]||=newId(),n:0,party:true}).get(k);m.n++;return S.add?{id:m.id}:{why:'iLinkNone'}};
  const byOid=new Map(P.filter(o=>o.oid&&o.to).map(o=>[o.oid,o.to]));
  planMoney(S,{line,say,put,pid,rowOid:byOid});
  if(S.add)for(const m of missing.values())put('person',m.id,{name:m.name,...(m.g?{g:m.g}:{}),...(newFam.has(m.id)?{roles:['fam']}:m.party?{roles:['party']}:{})});
  for(const id of touched){const s=marOf([...M.values()].filter(m=>m.h===id||m.w===id)),cur=W.get('person/'+id)?.[2].mar??byId.get(id)?.mar;if(s&&cur!==s&&!(isDead(id)&&s==='w'))put('person',id,{mar:s})}
  /* ---- الأقسام والبنود ---- */
  const C=[...items('cat'),...items('cat',true)].map(c=>({...c})),I=[...items('item'),...items('item',true)].map(c=>({...c})),hit=(L,a,e)=>L.find(x=>x.ar&&norm(x.ar)===norm(a))||(e?L.find(x=>!x.ar&&x.en&&norm(x.en)===norm(e)):null)||L.find(x=>x.en&&norm(x.en)===norm(a));
  const lang=s=>/[\u0600-\u06FF]/.test(s)||!s?'ar':'en';
  for(const r of S.rows.filter(r=>r.k==='categories')){
    const c=k=>r.v[k]===undefined?'':clean(r.v[k]),o=line(r,(c('cat')||'—')+' ← '+(c('item')||'—'));
    if(!c('cat')||!c('item')){o.bad=true;o.st='bad';say(o,c('cat')?'iNoItem':'iNoCat');continue}
    const ty=S.types.find(([,n])=>n.some(a=>norm(a)===norm(c('type'))))?.[0],type=ty||'out';if(c('type')&&!ty)say(o,'iUnread',{f:'type',x:c('type')});
    const ct=hit(C,c('cat'),c('cat_en')),it=ct&&hit(I.filter(i=>i.cat===ct.id),c('item'),c('item_en')),n=it?.n;
    o.opts=[it&&!n?'upd':'new','skip'];if(n){o.opts=['skip'];o.st='skip';say(o,'iTwice',{n});continue}
    o.auto=o.opts[0];o.act=S.ch[o.key]==='skip'?'skip':o.auto;if(o.act==='skip'){o.st='skip';continue}
    let cid=ct?.id,chg=false;const add=(L,rec,en)=>{const f={};if(en&&!rec.en&&norm(en)!==norm(rec.ar))f.en=en;if(Object.keys(f).length){Object.assign(rec,f);put('list',rec.id,f);chg=true}};
    if(!ct){cid=S.extra['cat:'+norm(c('cat'))]||=newId();const f={list:'cat',[lang(c('cat'))]:c('cat'),o:C.length,type};if(c('cat_en')&&!f.en)f.en=c('cat_en');C.push({id:cid,...f});put('list',cid,f);say(o,'iNewCat')}
    else{add(C,ct,c('cat_en'));if(W.get('list/'+cid)?.[2].list&&ct.type!==type&&ct.type!=='both'){ct.type='both';put('list',cid,{type:'both'})}if(ct._arc)say(o,'iCatArc')}
    if(it){add(I,it,c('item_en'));if(it.type&&ty&&it.type!==type)say(o,'iKeep',{fs:['type']});it.n=r.n;o.st=chg?'upd':'same'}
    else{const f={list:'item',cat:cid,[lang(c('item'))]:c('item'),o:I.filter(i=>i.cat===cid).length,type};if(c('item_en')&&!f.en)f.en=c('item_en');if(c('note'))f.memo=c('note');if(NO.some(w=>norm(w)===norm(c('act')))){f._arc=true;say(o,'iArc')}I.push({id:o.id,n:r.n,...f});put('list',o.id,f);o.st='new';if(!f.en)say(o,'iNoEn')}
  }
  /* ---- المذكرات ---- */
  const N=data.list('note');
  for(const r of S.rows.filter(r=>r.k==='notes')){
    const v=r.v,o=line(r,v.title||'—'),d=toDate(v.date||'').d;o.opts=['new','skip'];
    if(!d){o.bad=true;o.st='bad';say(o,'iUnread',{f:'date',x:v.date||'—'});continue}
    if(N.some(n=>norm(n.title)===norm(v.title)&&n.date===d)){o.opts=['skip'];o.st='same';continue}
    o.auto='new';o.act=S.ch[o.key]==='skip'?'skip':'new';o.st=o.act==='skip'?'skip':'new';o.set={title:v.title,date:d,...(v.body?{body:v.body}:{})};if(o.st==='new')put('note',o.id,o.set);
  }
  const num=k=>out.filter(o=>o.st===k).length;
  return {lines:out,writes:[...W.values()],missing:[...missing.values()],count:Object.fromEntries(['ask','bad','new','upd','same','skip'].map(k=>[k,num(k)]))};
}
/* للتراجع: الجديد بينحذف، والمعدّل بيرجع زي ما كان */
export const inverse=w=>w.map(([c,id,f])=>{const r=data.get(c,id);return [c,id,r&&!r._del?Object.fromEntries(Object.keys(f).map(k=>[k,r[k]??''])):{_del:true}]});
/* الاسم والقيمة للعرض */
/* نسخ مكررة من نفس الشخص (من استيراد قديم): نفس الاسم والجنس والميلاد والأب والأم، وما إلها أي استعمال */
export function dupPeople(){
  const out=[];let L=data.list('person');
  for(let pass=0;pass<4;pass++){const U=data.uses(),gone=new Set(out),by=new Map(),nm=id=>norm(data.get('person',id)?.name||'');
    for(const r of L){if(gone.has(r.id))continue;const k=[norm(r.name),r.g||'',r.dob||'',r.doby||'',nm(r.fa),nm(r.mo)].join('|');(by.get(k)||by.set(k,[]).get(k)).push(r)}
    let more=false;for(const G of by.values()){if(G.length<2)continue;G.sort((a,b)=>(b.oid?1:0)-(a.oid?1:0)||(U.get(b.id)||0)-(U.get(a.id)||0));
      for(const r of G.slice(1))if(!r.oid&&!(U.get(r.id)>0)&&!Object.keys(r).some(f=>['tel','memo','note','files'].includes(f)&&r[f]&&r[f]!==G[0][f])){out.push(r.id);more=true}}
    if(!more)break;L=L.filter(r=>!out.includes(r.id))}
  return out;
}
export const fieldOf=(k,f)=>fieldsOf(k==='stg'?'stage':['cost','deal','vbill'].includes(k)?k:k==='marriages'?'marriage':k==='notes'?'note':k==='accts'?'acct':k==='txs'?'tx':'person')[f];
export const brief=o=>{if(o.k==='categories'||o.k==='stg'||o.k==='deal'||o.k==='vbill')return '';if(o.k==='cost')return [o.v?.date,o.v?.amt].filter(Boolean).join(' · ');if(o.k==='accts')return o.coin?'\u2068'+(o.oldBal??0).toLocaleString('en',{maximumFractionDigits:3})+' '+o.coin+'\u2069':'';if(o.k==='txs')return o.rec?.amount?'\u2068'+o.rec.date+' · '+showField(fieldsOf('tx').amount,o.rec.amount)+'\u2069':'';if(o.k==='notes')return o.v.date||'';const F=fieldsOf(o.k==='marriages'?'marriage':'person');return Object.keys(o.set||o.v).filter(f=>F[f]&&f!=='name'&&!['fa','mo','h','w','ord','memo'].includes(f)&&!isEmpty((o.set||o.v)[f])).map(f=>'\u2068'+showField(F[f],(o.set||o.v)[f])+'\u2069').join(' · ')};
