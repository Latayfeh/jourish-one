/* الخزنة: مين بيقدر يفتح، والجلسة المفتوحة. المفاتيح بالذاكرة بس، وبتروح مع القفل أو تسكير الصفحة.
   header = ملف المستخدمين (الاسم ظاهر، والباقي مشفّر). device = بصمة هالجهاز. */
import * as C from './crypto.js';
import db from './db.js';
import * as dbx from './dbx.js';
import * as P from './passkey.js';
let header=null,unsaved=null,device=null,session=null,keep0=null,onChange=()=>{};
const chan=new BroadcastChannel('j1');
export class Wrong extends Error{}
export const exists=()=>!!header;
export const isOpen=()=>!!session;
export const users=()=>header?header.users.map(u=>({id:u.id,name:u.name,role:u.role})):[];
export const me=()=>session&&users().find(u=>u.id===session.uid);
export const can=g=>!!session?.keys[g];
export const bioFor=uid=>device&&device.vault===header?.id&&device.uid===uid?device.kind:null;
const find=(id,h=header)=>h.users.find(u=>u.id===id);
export async function load(cb){onChange=cb||onChange;header=unsaved?.header||await db.get('header')||null;device=await db.get('device')||null;keep0=await db.get('keep')||null}
chan.onmessage=async e=>{if(e.data==='lock')lock(true);else if(e.data==='header'){await load();if(!header)session=null;onChange()}};
const tries=async f=>{try{return await f()}catch(e){throw e?.name==='OperationError'?new Wrong():e}};
/* ---- ملف الحساب على Dropbox ---- */
const HEAD='/header.json',good=h=>h?.v===1&&typeof h.id==='string'&&Array.isArray(h.users)&&h.users.length;
let rev=null;
export const current=()=>header;
export const keys=()=>session?.keys;
export async function peek(){const r=await dbx.download(HEAD),h=JSON.parse(r.text);if(!good(h))throw new Error('tampered');return {h,rev:r.rev}}
/* آخر نسخة من الحساب قبل أي تغيير عليه. إذا الجهاز مربوط لازم نت */
async function latest(){
  if(!dbx.linked())return header;
  try{const p=await peek();if(p.h.id!==header.id)throw new Error('other');rev=p.rev;return (p.h.n||0)>=(header.n||0)?p.h:header}catch(e){if(e.kind==='missing'){rev=null;return header}throw e}
}
async function push(h){if(!dbx.linked())return;try{const r=await dbx.upload(HEAD,JSON.stringify(h),rev);rev=r.rev;await db.set('hrev',rev)}catch(e){throw e.kind==='conflict'?new Error('changed'):e}}
/* من المزامنة */
export async function pushNow(){rev=null;await push(header)}
export async function accept(h,r){
  if(h.id!==header.id)throw new Error('other');
  if(!await C.stampOk(h,session.mac))throw new Error('tampered');
  if((h.n||0)>(header.n||0)){await db.set('header',h);header=h;chan.postMessage('header')}
  else if((h.n||0)<(header.n||0)){rev=r;return push(header)}
  await db.set('hrev',r);
}
/* جهاز جديد: الحساب جاي من Dropbox أو من ملف، وبينحفظ بس بعد ما تنفتح كلمة السر */
export function offer(h,batches){if(!good(h))throw new Error('badfile');header=h;unsaved={header:h,batches};device=null}
export function drop(){if(unsaved){unsaved=null;header=null}}
export const offered=()=>!!unsaved;
async function keep(){
  if(!unsaved)return;const {header:h,batches={}}=unsaved;
  await db.tx('readwrite',s=>{s('kv').put(h,'header');for(const k in batches)s('batches').put({up:0,text:batches[k]},k)});unsaved=null;chan.postMessage('header');
}
async function enter(h,uid,umk){const {keys,mac}=await C.openGroups(find(uid,h),umk);if(!await C.stampOk(h,mac))throw new Error('tampered');return {uid,keys,mac}}
const bump=(h,mac)=>C.stamp({...h,n:(h.n||0)+1},mac);
async function save(h){await push(h);await keep();await db.set('header',h);header=h;chan.postMessage('header')}

/* المسودة: ما بينحفظ شي لحد ما المستخدم يأكد إنه كتب مفتاح الاسترجاع */
export async function draftNew(name,password,iter){
  const recovery=C.newRecovery(),{user,umk}=await C.newUser({name,role:'owner',password,recovery,iter});
  for(const g of ['main','private']){const raw=C.rand(32);await C.grant(user,g,raw);raw.fill(0)}
  const {keys,mac}=await C.openGroups(user,umk);umk.fill(0);
  const h=await C.stamp({v:1,n:1,id:C.newId(),created:new Date().toISOString(),users:[user]},mac);
  return {header:h,session:{uid:user.id,keys,mac},recovery,name};
}
async function redraft(base,uid,umk,s,password){
  const h=structuredClone(base),u=find(uid,h),recovery=C.newRecovery();
  u.umk.rk=await C.wrapRk(umk,recovery,uid);if(password)u.umk.pw=await C.wrapPw(umk,password,uid);umk.fill(0);
  return {header:await bump(h,s.mac),session:s,recovery,name:u.name};
}
export async function draftRecover(uid,code,password){return tries(async()=>{const h=await latest(),umk=await C.openRk(find(uid,h),code),s=await enter(h,uid,umk);return redraft(h,uid,umk,s,password)})}
export async function checkRecovery(uid,code){return tries(async()=>{(await C.openRk(find(uid),code)).fill(0)})}
async function trusted(){const h=await latest();if(h!==header&&!await C.stampOk(h,session.mac))throw new Error('tampered');return h}
export async function draftRecovery(password){return tries(async()=>{const h=await trusted(),umk=await C.openPw(find(session.uid,h),password);return redraft(h,session.uid,umk,session)})}
export async function commit(d){if(header&&header.id!==d.header.id)throw new Error('exists');await save(d.header);session=d.session;navigator.storage?.persist?.()}

async function openWith(h,uid,password){const umk=await C.openPw(find(uid,h),password),s=await enter(h,uid,umk);umk.fill(0);return s}
export async function unlock(uid,password){
  let s,h=header;
  try{s=await tries(()=>openWith(h,uid,password))}
  catch(e){ /* يمكن كلمة السر تغيّرت من جهاز ثاني */
    if(!(e instanceof Wrong)||!dbx.linked()||unsaved)throw e;
    h=await latest().catch(()=>null);if(!h||h===header||!find(uid,h))throw e;
    s=await tries(()=>openWith(h,uid,password));await db.set('header',h);header=h;
  }
  await keep();session=s;navigator.storage?.persist?.();
}
export async function unlockBio(uid){const umk=await P.unlockWith(device,uid);session=await enter(header,uid,umk);umk.fill(0)}
/* تأكيد كلمة السر للأقسام المقفولة (الخزنة) بدون ما نسكّر الجلسة */
export async function checkPw(password){if(!session)throw new Error('closed');const k=await C.openPw(find(session.uid),password);k?.fill?.(0);return true}
export function lock(fromOther){if(!session)return;session=null;dispatchEvent(new Event('j1lock'));if(!fromOther)chan.postMessage('lock');onChange()}
export async function changePassword(old,next){return tries(async()=>{const uid=session.uid,h=structuredClone(await trusted()),umk=await C.openPw(find(uid,h),old);find(uid,h).umk.pw=await C.wrapPw(umk,next,uid);umk.fill(0);await save(await bump(h,session.mac))})}

/* البصمة: لازم كلمة السر أول. ready بيسأل المستخدم إذا الجهاز بيدعم الأخف بس */
export async function enableBio(password,okSoft){
  const uid=session.uid,umk=await tries(()=>C.openPw(find(uid),password)),reg=await P.register(me().name);
  if(!reg.secret&&!await okSoft()){umk.fill(0);return false}
  const d={...await P.lockWith(reg,umk,uid),vault:header.id,uid};umk.fill(0);await db.set('device',d);device=d;return true;
}
export async function disableBio(){await db.del('device');device=null}
/* «تذكّرني على هالجهاز»: المفتاح مختوم بمفتاح جهاز ما بينطلع من المتصفح، لمدة 30 يوم. ما في كلمة سر محفوظة. */
const DAYS=30;
export const kept=uid=>!!keep0&&keep0.vault===header?.id&&keep0.uid===uid&&keep0.until>Date.now();
export const keptUntil=()=>keep0?.until||0;
export async function remember(uid,password){const umk=await C.openPw(find(uid),password),dk=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);const d={vault:header.id,uid,dk,box:await C.seal(dk,umk,'umk|keep|'+uid),until:Date.now()+DAYS*864e5};umk.fill(0);await db.set('keep',d);keep0=d}
export async function unlockKept(uid){if(!kept(uid))throw new Error('expired');const umk=await C.unseal(keep0.dk,keep0.box,'umk|keep|'+uid);session=await enter(header,uid,umk);umk.fill(0)}
export async function forget(){await db.del('keep');keep0=null}
/* الجهاز عليه حساب غير اللي على Dropbox: بياخد حساب Dropbox وبيمسح المحلي */
export async function useRemote(){const p=await peek();await db.clear();await dbx.keepLink();session=null;chan.postMessage('header');offer(p.h);onChange()}
export async function wipe(){await dbx.unlink();await db.clear();header=device=session=unsaved=null;chan.postMessage('header');onChange()}
