/* الخزنة: مين بيقدر يفتح، والجلسة المفتوحة. المفاتيح بالذاكرة بس، وبتروح مع القفل أو تسكير الصفحة.
   header = ملف المستخدمين (الاسم ظاهر، والباقي مشفّر). device = بصمة هالجهاز. */
import * as C from './crypto.js';
import * as db from './db.js';
import * as P from './passkey.js';
let header=null,device=null,session=null,onChange=()=>{};
const chan=new BroadcastChannel('j1');
export class Wrong extends Error{}
export const exists=()=>!!header;
export const isOpen=()=>!!session;
export const users=()=>header?header.users.map(u=>({id:u.id,name:u.name,role:u.role})):[];
export const me=()=>session&&users().find(u=>u.id===session.uid);
export const can=g=>!!session?.keys[g];
export const bioFor=uid=>device&&device.vault===header?.id&&device.uid===uid?device.kind:null;
const find=(id,h=header)=>h.users.find(u=>u.id===id);
export async function load(cb){onChange=cb||onChange;header=await db.get('header')||null;device=await db.get('device')||null}
chan.onmessage=async e=>{if(e.data==='lock')lock(true);else if(e.data==='header'){await load();if(!header)session=null;onChange()}};
const tries=async f=>{try{return await f()}catch(e){throw e?.name==='OperationError'?new Wrong():e}};
async function enter(h,uid,umk){const {keys,mac}=await C.openGroups(find(uid,h),umk);if(!await C.stampOk(h,mac))throw new Error('tampered');return {uid,keys,mac}}
async function save(h){await db.set('header',h);header=h;chan.postMessage('header')}

/* المسودة: ما بينحفظ شي لحد ما المستخدم يأكد إنه كتب مفتاح الاسترجاع */
export async function draftNew(name,password,iter){
  const recovery=C.newRecovery(),{user,umk}=await C.newUser({name,role:'owner',password,recovery,iter});
  for(const g of ['main','private']){const raw=C.rand(32);await C.grant(user,g,raw);raw.fill(0)}
  const {keys,mac}=await C.openGroups(user,umk);umk.fill(0);
  const h=await C.stamp({v:1,id:C.newId(),created:new Date().toISOString(),users:[user]},mac);
  return {header:h,session:{uid:user.id,keys,mac},recovery,name};
}
async function redraft(uid,umk,s,password){
  const h=structuredClone(header),u=find(uid,h),recovery=C.newRecovery();
  u.umk.rk=await C.wrapRk(umk,recovery,uid);if(password)u.umk.pw=await C.wrapPw(umk,password,uid);umk.fill(0);
  return {header:await C.stamp(h,s.mac),session:s,recovery,name:u.name};
}
export async function draftRecover(uid,code,password){return tries(async()=>{const umk=await C.openRk(find(uid),code),s=await enter(header,uid,umk);return redraft(uid,umk,s,password)})}
export async function checkRecovery(uid,code){return tries(async()=>{(await C.openRk(find(uid),code)).fill(0)})}
export async function draftRecovery(password){return tries(async()=>{const umk=await C.openPw(find(session.uid),password);return redraft(session.uid,umk,session)})}
export async function commit(d){if(header&&header.id!==d.header.id)throw new Error('exists');await save(d.header);session=d.session;navigator.storage?.persist?.()}

export async function unlock(uid,password){return tries(async()=>{const umk=await C.openPw(find(uid),password);session=await enter(header,uid,umk);umk.fill(0)})}
export async function unlockBio(uid){const umk=await P.unlockWith(device,uid);session=await enter(header,uid,umk);umk.fill(0)}
export function lock(fromOther){if(!session)return;session=null;if(!fromOther)chan.postMessage('lock');onChange()}
export async function changePassword(old,next){return tries(async()=>{const uid=session.uid,umk=await C.openPw(find(uid),old),h=structuredClone(header);find(uid,h).umk.pw=await C.wrapPw(umk,next,uid);umk.fill(0);await save(await C.stamp(h,session.mac))})}

/* البصمة: لازم كلمة السر أول. ready بيسأل المستخدم إذا الجهاز بيدعم الأخف بس */
export async function enableBio(password,okSoft){
  const uid=session.uid,umk=await tries(()=>C.openPw(find(uid),password)),reg=await P.register(me().name);
  if(!reg.secret&&!await okSoft()){umk.fill(0);return false}
  const d={...await P.lockWith(reg,umk,uid),vault:header.id,uid};umk.fill(0);await db.set('device',d);device=d;return true;
}
export async function disableBio(){await db.del('device');device=null}
export async function wipe(){await db.del('header','device');header=device=session=null;chan.postMessage('header');onChange()}
