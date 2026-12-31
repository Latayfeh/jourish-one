/* باب البيانات الوحيد للشاشات: list / get / save / remove. وبيشغّل المزامنة لحاله */
import db from './db.js';
import * as dbx from './dbx.js';
import * as V from './vault.js';
import {Engine} from './sync.js';
import {KINDS,fieldsOf} from './kinds.js';
import {sealJson,unsealJson} from './crypto.js';
import {Files} from './files.js';
let E=null,X=null,timer,faces={},drafts=new Map(),coin='JOD',onData=()=>{},onStatus=()=>{};
const chan=new BroadcastChannel('j1-data');
chan.onmessage=()=>E?.refresh();
export const engine=()=>E;
/* المرفقات */
export const files=()=>X;
export const addFile=(kind,f)=>X?X.add(f,KINDS[kind].g):Promise.reject(new Error('closed'));
/* أرقام الملفات المذكورة بسجل: أي ملف انحفظ رقمه بسجل لازم يضل وينرفع، من أي شاشة انضاف */
const FID=/"i":"([a-z0-5]{24})"/g;
export function fileIds(f){const L=[];for(const k in f){const v=f[k];if(Array.isArray(v)){for(const x of v)if(x?.i&&x.g)L.push(x.i)}else if(k==='json'&&typeof v==='string'&&v.includes('"g":"'))for(const m of v.matchAll(FID))L.push(m[1])}return L}
async function keepOf(L){const ids=L.flatMap(fileIds);if(ids.length&&X)await X.keep(ids)}
export const pending=()=>(E?.pending||0)+(X?.left||0);
export const face=uid=>faces[uid]||'';
export const logo=uid=>faces[uid+':logo']||'';
export const shown=uid=>faces[uid+':name']||'';
export let redraw=()=>{};
export function listen(d,s,r){onData=d;onStatus=s;redraw=r}
export const ready=()=>!!E?.ok;
export async function boot(){faces=await db.get('faces')||{}}
/* آخر عملة انستعملت على هالجهاز */
export const lastCoin=()=>coin;
export const setCoin=c=>{coin=c;return db.set('coin',c)};
/* المسودات: مشفّرة، وعلى هالجهاز بس */
export const draftKey=kind=>E?.keys[KINDS[kind].g];
export const draft=k=>drafts.get(k)||null;
export async function putDraft(k,d,enc){
  if(E)d?drafts.set(k,d):drafts.delete(k);
  if(d)await db.set('draft|'+k,await sealJson(enc,d,'draft|'+k));else await db.del('draft|'+k);
}
async function loadDrafts(){const M=new Map();for(const [k,x] of await db.all('kv'))if(String(k).startsWith('draft|')){const n=k.slice(6),key=draftKey(n.split('|')[0]);if(key)try{M.set(n,await unsealJson(key,x,k))}catch(e){console.warn('draft:',e?.name)}}return M}
export const soon=(ms=1500)=>{clearTimeout(timer);timer=setTimeout(()=>E?.sync(),ms)};
const devName=()=>{const a=navigator.userAgent;return /iPhone/.test(a)?'iPhone':/iPad/.test(a)||(/Mac/.test(a)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(a)?'Android':/Windows/.test(a)?'Windows':/Mac/.test(a)?'Mac':'Linux'};
/* صورة المستخدم: الأصل مشفّر مع البيانات، ونسخة على الجهاز لشاشة الدخول */
async function syncFaces(){
  let ch=false;for(const u of V.users()){const p=E?.log.get('user/'+u.id);if(!p)continue;for(const [f,k] of [['photo',u.id],['logo',u.id+':logo'],['shown',u.id+':name']])if((p[f]||'')!==(faces[k]||'')){faces[k]=p[f]||'';ch=true}}
  if(ch)await db.set('faces',faces);
}
/* شغلات بتنعمل مرة بعد الفتح (تصليح بيانات قديمة…) */
export const onStart=[];
/* قبل الحفظ: banks.js بيعطي رقم القيد للحركات الجديدة */
export const pre=[];const prep=L=>pre.reduce((x,f)=>f(x),L);
export async function start(){
  stop();const e=E=new Engine({db,dbx,keys:V.keys(),uid:V.me().id,vault:{push:V.pushNow,peek:V.peek,accept:V.accept,header:V.current},on:async k=>{
    if(E!==e)return;
    if(k==='status')return onStatus();
    if(k==='saved'){soon();onStatus()}else{await syncFaces();onData()}
    chan.postMessage(k);
  }});
  const x=X=e.files=new Files({db,dbx,keys:V.keys(),on:()=>{if(X===x)onStatus()}});
  await e.start();if(E!==e)return;
  const D=await loadDrafts();coin=await db.get('coin')||coin;if(E!==e)return;drafts=D;
  /* ملف مذكور بسجل وعلامته لسا «مسودة» (نسخ قبل 1.49.0): بيرجع ينرفع بدل ما ينمسح */
  await x.keep(Object.keys(KINDS).flatMap(k=>e.log.list(k).flatMap(fileIds)));if(E!==e)return;
  await x.start(new Set([...D.values()].flatMap(d=>Object.values(d.raw)).flatMap(v=>Array.isArray(v)?v.map(y=>y?.i).filter(Boolean):[])));if(E!==e)return;e.ok=true;
  if(!e.log.recs.has('dev/'+e.dev))await save('dev',e.dev,{name:devName()});
  for(const f of onStart)try{await f()}catch(x){console.error(x)}
  onData();onStatus();soon(0);
}
export function stop(){clearTimeout(timer);E?.stop();X?.stop();E=X=null;drafts=new Map()}
export const list=c=>E?E.log.list(c):[];
export const deleted=c=>E?E.log.list(c,true):[];
export const heads=(c,id,f)=>E?E.log.heads(c+'/'+id,f).map(h=>h.i):[];
export const history=(c,id)=>E?E.log.history(c+'/'+id):[];
export const before=(o,f)=>E?.log.before(o,f);
export const recent=n=>E?[...E.log.ops.values()].sort((a,b)=>b.t-a.t).slice(0,n):[];
export const get=(c,id)=>E?.log.get(c+'/'+id)||null;
/* base = التعديلات اللي كانت ظاهرة لما انفتحت شاشة التعديل */
export async function save(c,id,f,base){if(!E)throw new Error('closed');const L=prep([[c,id,f]]);await keepOf(L.map(x=>x[2]));await E.put(L.map(([c,id,f],i)=>i?{g:KINDS[c].g,c,id,f}:{g:KINDS[c].g,c,id,f,b:base}))}
/* عدة سجلات مرة وحدة: يا كلها بتنحفظ يا ولا وحدة */
export async function saveAll(L){if(!E)throw new Error('closed');L=prep(L);if(L.length){await keepOf(L.map(x=>x[2]));await E.put(L.map(([c,id,f])=>({g:KINDS[c].g,c,id,f})))}}
/* كم سجل مربوط بكل شخص أو بند أو دولة أو عملة. اللي عليه روابط ما بينحذف */
export function uses(){
  const M=new Map(),add=x=>x&&M.set(x,(M.get(x)||0)+1);
  for(const k in KINDS)if(KINDS[k].sections){const F=fieldsOf(k);for(const r of list(k))for(const f in F){const v=r[f];if(!v)continue;const x=F[f].t;if(x==='person'||x==='pick'||x==='acct'||x==='rec')add(v);else if(x==='coin')add('cm-'+v);else if(x==='tags')v.forEach(add);else if(F[f].ol)for(const z of [v].flat()){add(z);add(F[f].ol+'-'+z)}else if(x==='country')add('cc-'+v);else if(x==='money')add('cm-'+v.c)}}
  for(const r of list('list'))add(r.cat);
  return M;
}
export const drafts4=k=>[...drafts].filter(([x])=>x===k+'|new'||x.startsWith(k+'|new|')).map(([x,d])=>({tok:x.slice(k.length+5),t:d.t}));
/* الحذف علامة بس، والسجل بيضل بالمحذوفات */
export const remove=(c,id)=>save(c,id,{_del:true});
export const conflicts=()=>E?E.log.conflicts().filter(x=>!x.k.startsWith('dev/')&&!(x.k.startsWith('fx/')&&x.f!=='me')):[];
export const keepOne=async(k,f,v)=>{const i=k.indexOf('/');await save(k.slice(0,i),k.slice(i+1),{[f]:v})};
export const deviceName=d=>get('dev',d)?.name||'?';
export function status(){
  if(!dbx.linked())return 'local';
  if(!E)return 'wait';
  if(E.busy||X?.busy)return 'busy';
  if(E.err)return E.err==='offline'?'offline':'err';
  return pending()||!E.last?'wait':'ok';
}
for(const e of ['online','focus'])addEventListener(e,()=>soon(300));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon(300)});
setInterval(()=>{if(E&&!document.hidden&&dbx.linked())E.sync()},30000);
