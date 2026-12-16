/* باب البيانات الوحيد للشاشات: list / get / save / remove. وبيشغّل المزامنة لحاله */
import db from './db.js';
import * as dbx from './dbx.js';
import * as V from './vault.js';
import {Engine} from './sync.js';
/* كل نوع سجل لأي مجموعة تشفير */
export const KINDS={dev:'main',user:'main',test:'main'};
let E=null,timer,faces={},onData=()=>{},onStatus=()=>{};
const chan=new BroadcastChannel('j1-data');
chan.onmessage=()=>E?.refresh();
export const engine=()=>E;
export const face=uid=>faces[uid]||'';
export function listen(d,s){onData=d;onStatus=s}
export async function boot(){faces=await db.get('faces')||{}}
export const soon=(ms=1500)=>{clearTimeout(timer);timer=setTimeout(()=>E?.sync(),ms)};
const devName=()=>{const a=navigator.userAgent;return /iPhone/.test(a)?'iPhone':/iPad/.test(a)||(/Mac/.test(a)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(a)?'Android':/Windows/.test(a)?'Windows':/Mac/.test(a)?'Mac':'Linux'};
/* صورة المستخدم: الأصل مشفّر مع البيانات، ونسخة على الجهاز لشاشة الدخول */
async function syncFaces(){
  let ch=false;for(const u of V.users()){const p=E?.log.get('user/'+u.id);if(p&&(p.photo||'')!==(faces[u.id]||'')){faces[u.id]=p.photo||'';ch=true}}
  if(ch)await db.set('faces',faces);
}
export async function start(){
  stop();const e=E=new Engine({db,dbx,keys:V.keys(),uid:V.me().id,vault:{push:V.pushNow,peek:V.peek,accept:V.accept,header:V.current},on:async k=>{
    if(E!==e)return;
    if(k==='status')return onStatus();
    if(k==='saved'){soon();onStatus()}else{await syncFaces();onData()}
    chan.postMessage(k);
  }});
  await e.start();if(E!==e)return;
  if(!e.log.recs.has('dev/'+e.dev))await save('dev',e.dev,{name:devName()});
  onData();onStatus();soon(0);
}
export function stop(){clearTimeout(timer);E?.stop();E=null}
export const list=c=>E?E.log.list(c):[];
export const get=(c,id)=>E?.log.get(c+'/'+id)||null;
export async function save(c,id,f){if(!E)throw new Error('closed');await E.put([{g:KINDS[c],c,id,f}])}
/* الحذف علامة بس، والسجل بيضل بالمحذوفات */
export const remove=(c,id)=>save(c,id,{_del:true});
export const conflicts=()=>E?E.log.conflicts().filter(x=>!x.k.startsWith('dev/')):[];
export const keepOne=async(k,f,v)=>{const i=k.indexOf('/');await save(k.slice(0,i),k.slice(i+1),{[f]:v})};
export const deviceName=d=>get('dev',d)?.name||'?';
export function status(){
  if(!dbx.linked())return 'local';
  if(!E)return 'wait';
  if(E.busy)return 'busy';
  if(E.err)return E.err==='offline'?'offline':'err';
  return E.pending||!E.last?'wait':'ok';
}
for(const e of ['online','focus'])addEventListener(e,()=>soon(300));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon(300)});
setInterval(()=>{if(E&&!document.hidden&&dbx.linked())E.sync()},30000);
