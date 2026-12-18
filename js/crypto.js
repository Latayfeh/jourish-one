/* التشفير: WebCrypto بس، بدون أي مكتبة خارجية.
   كلمة السر أو مفتاح الاسترجاع أو البصمة ← بيفتحوا مفتاح المستخدم (UMK)
   ← بيفتح المفتاح الخاص (RSA) ← بيفتح مفتاح كل مجموعة (main، private).
   هيك المالك بيقدر يعطي مجموعة لمستخدم ثاني بدون ما يعرف كلمة سره. */
const S=crypto.subtle,te=new TextEncoder(),td=new TextDecoder();
export const ITER=600000;
export const rand=n=>crypto.getRandomValues(new Uint8Array(n));
/* المتصفحات الجديدة فيها تحويل سريع جاهز. القديمة: بقطع كبيرة بدل حرف حرف */
export const b64=b=>{const u=new Uint8Array(b);if(u.toBase64)return u.toBase64();const L=[];for(let i=0;i<u.length;i+=32768)L.push(String.fromCharCode.apply(null,u.subarray(i,i+32768)));return btoa(L.join(''))};
export const un64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
export const newId=()=>b64(rand(9)).replace(/\+/g,'-').replace(/\//g,'_');
export const aesKey=raw=>S.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
/* كل تشفير مربوط بمكانه (aad)، فما بينفع حدا ينقل قطعة مشفّرة لمكان ثاني */
export async function seal(key,data,aad){const iv=rand(12),ct=await S.encrypt({name:'AES-GCM',iv,additionalData:te.encode('j1|'+aad)},key,data);return {iv:b64(iv),ct:b64(ct)}}
export async function unseal(key,box,aad){return new Uint8Array(await S.decrypt({name:'AES-GCM',iv:un64(box.iv),additionalData:te.encode('j1|'+aad)},key,un64(box.ct)))}
export const sealJson=(key,o,aad)=>seal(key,te.encode(JSON.stringify(o)),aad);
export const unsealJson=async(key,box,aad)=>JSON.parse(td.decode(await unseal(key,box,aad)));
async function pwKey(pw,salt,iterations){
  const k=await S.importKey('raw',te.encode(pw.normalize('NFKC')),'PBKDF2',false,['deriveKey']);
  return S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
/* سر قوي أصلاً (مفتاح الاسترجاع، ناتج البصمة) */
export async function hkdf(bytes,info,use='aes'){
  const k=await S.importKey('raw',bytes,'HKDF',false,['deriveKey']),p={name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:te.encode('j1|'+info)};
  return use==='mac'?S.deriveKey(p,k,{name:'HMAC',hash:'SHA-256',length:256},false,['sign','verify']):S.deriveKey(p,k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
/* مفتاح الاسترجاع: 24 خانة (120 بت) بدون أحرف بتتشابه */
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const newRecovery=()=>[...rand(24)].map(x=>AB[x&31]).join('').replace(/(.{4})(?=.)/g,'$1-');
export function cleanRecovery(s){return String(s).replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'')}
export async function wrapPw(umk,pw,uid,iter=ITER){const salt=rand(16);return {salt:b64(salt),iter,...await seal(await pwKey(pw,salt,iter),umk,'umk|pw|'+uid)}}
export const openPw=async(u,pw)=>unseal(await pwKey(pw,un64(u.umk.pw.salt),u.umk.pw.iter),u.umk.pw,'umk|pw|'+u.id);
export const wrapRk=async(umk,code,uid)=>seal(await hkdf(te.encode(cleanRecovery(code)),'recovery|'+uid),umk,'umk|rk|'+uid);
export const openRk=async(u,code)=>unseal(await hkdf(te.encode(cleanRecovery(code)),'recovery|'+u.id),u.umk.rk,'umk|rk|'+u.id);
const RSA={name:'RSA-OAEP',hash:'SHA-256'},label=(g,uid)=>te.encode('j1|group|'+g+'|'+uid);
export async function newUser({name,role,password,recovery,iter}){
  const id=newId(),umk=rand(32),p=await S.generateKey({...RSA,modulusLength:3072,publicExponent:new Uint8Array([1,0,1])},true,['encrypt','decrypt']);
  const user={id,name,role,pub:b64(await S.exportKey('spki',p.publicKey)),priv:await seal(await aesKey(umk),await S.exportKey('pkcs8',p.privateKey),'priv|'+id),umk:{pw:await wrapPw(umk,password,id,iter),rk:await wrapRk(umk,recovery,id)},groups:{}};
  return {user,umk};
}
export async function grant(user,group,raw){const k=await S.importKey('spki',un64(user.pub),RSA,false,['encrypt']);user.groups[group]=b64(await S.encrypt({...RSA,label:label(group,user.id)},k,raw))}
/* بيرجّع مفاتيح المجموعات المسموحة بس. المفاتيح الخام ما بتطلع لبرّا */
export async function openGroups(user,umk){
  const priv=await S.importKey('pkcs8',await unseal(await aesKey(umk),user.priv,'priv|'+user.id),RSA,false,['decrypt']),keys={};let mac;
  for(const g in user.groups){const raw=new Uint8Array(await S.decrypt({...RSA,label:label(g,user.id)},priv,un64(user.groups[g])));keys[g]=await aesKey(raw);if(g==='main')mac=await hkdf(raw,'header-mac','mac');raw.fill(0)}
  return {keys,mac};
}
/* ختم على ملف المستخدمين: إذا حدا لعب فيه من برّا بينكشف */
const body=h=>{const {mac,...r}=h;return te.encode(JSON.stringify(r))};
export const stamp=async(h,mac)=>({...h,mac:b64(await S.sign('HMAC',mac,body(h)))});
export const stampOk=(h,mac)=>S.verify('HMAC',mac,un64(h.mac||''),body(h));
