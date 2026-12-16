/* بصمة الجهاز. prf = البصمة نفسها بتعطي مفتاح التشفير (الأقوى).
   soft = الجهاز ما بيدعمها: المفتاح محفوظ بالمتصفح والبصمة بوابة قبله، فحمايته من قفل الجهاز. */
import {rand,b64,un64,hkdf,seal,unseal} from './crypto.js';
const LABEL='device';
export const supported=async()=>{try{return !!window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch{return false}};
async function ask(cred,salt){
  const r=await navigator.credentials.get({publicKey:{challenge:rand(32),allowCredentials:[{type:'public-key',id:cred,transports:['internal']}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
  if(!(new Uint8Array(r.response.authenticatorData)[32]&4))throw new Error('no user verification');
  return r.getClientExtensionResults().prf?.results?.first;
}
export async function register(name){
  const salt=rand(32),c=await navigator.credentials.create({publicKey:{rp:{name:'Jourish One'},user:{id:rand(16),name:'Jourish One · '+name,displayName:name},challenge:rand(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
  const id=new Uint8Array(c.rawId),x=c.getClientExtensionResults().prf;let secret=x?.results?.first;
  if(!secret&&x?.enabled)secret=await ask(id,salt);
  return {cred:b64(id),salt:b64(salt),secret:secret?new Uint8Array(secret):null};
}
export async function lockWith(reg,umk,uid){
  const base={cred:reg.cred,salt:reg.salt};
  if(reg.secret)return {...base,kind:'prf',box:await seal(await hkdf(reg.secret,LABEL),umk,'umk|dev|'+uid)};
  const dk=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return {...base,kind:'soft',dk,box:await seal(dk,umk,'umk|dev|'+uid)};
}
export async function unlockWith(d,uid){
  const s=await ask(un64(d.cred),un64(d.salt));
  if(d.kind==='prf'&&!s)throw new Error('no prf result');
  return unseal(d.kind==='prf'?await hkdf(new Uint8Array(s),LABEL):d.dk,d.box,'umk|dev|'+uid);
}
