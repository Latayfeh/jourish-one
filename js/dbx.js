/* Dropbox: مجلد التطبيق بس. KEY عام مش سري (الدخول بطريقة PKCE). */
import {rand,b64} from './crypto.js';
import * as db from './db.js';
export const API={key:'9f8cky5bnu9lc8l',login:'https://www.dropbox.com/oauth2/authorize',rpc:'https://api.dropboxapi.com',content:'https://content.dropboxapi.com',go:u=>location.assign(u)};
export class DbxError extends Error{constructor(kind,info=''){super(kind+' '+info);this.kind=kind}}
let rt=null,at=null,exp=0;
const url64=b=>b64(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),here=()=>location.origin+location.pathname.replace(/index\.html$/,''),PK='j1.pkce',wait=ms=>new Promise(r=>setTimeout(r,ms));
export const ready=()=>!!API.key;
export const linked=()=>!!rt;
export async function load(){rt=(await db.get('dbx'))?.rt||null}
async function net(u,o,size=0){try{return await fetch(u,{...o,signal:AbortSignal.timeout(90000+size/20)})}catch(e){throw new DbxError('offline',e?.name)}}
export async function connect(){
  const ver=url64(rand(48)),st=url64(rand(16)),ch=url64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver)));
  localStorage.setItem(PK,JSON.stringify({ver,st,t:Date.now()}));
  API.go(API.login+'?'+new URLSearchParams({client_id:API.key,response_type:'code',code_challenge:ch,code_challenge_method:'S256',redirect_uri:here(),token_access_type:'offline',state:st}));
}
/* الرجعة من صفحة Dropbox: null = ما في شي، true = انربط، false = انلغى أو مش صالح */
export async function finish(search=location.search){
  const q=new URLSearchParams(search);if(!q.get('state')||!(q.get('code')||q.get('error')))return null;
  let p={};try{p=JSON.parse(localStorage.getItem(PK))||{}}catch{}
  localStorage.removeItem(PK);history.replaceState(null,'',here()+'#/settings/sync');
  if(!q.get('code')||p.st!==q.get('state')||Date.now()-p.t>30*60000)return false;
  const r=await net(API.rpc+'/oauth2/token',{method:'POST',body:new URLSearchParams({code:q.get('code'),grant_type:'authorization_code',client_id:API.key,code_verifier:p.ver,redirect_uri:here()})});
  if(!r.ok)return false;
  const j=await r.json();if(!j.refresh_token)return false;
  rt=j.refresh_token;at=j.access_token;exp=Date.now()+(j.expires_in-120)*1000;await db.set('dbx',{rt});return true;
}
export const keepLink=()=>db.set('dbx',{rt});
async function token(){
  if(at&&Date.now()<exp)return at;
  if(!rt)throw new DbxError('auth');
  const r=await net(API.rpc+'/oauth2/token',{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:rt,client_id:API.key})});
  if(r.status===400||r.status===401)throw new DbxError('auth');
  if(!r.ok)throw new DbxError('busy',r.status);
  const j=await r.json();at=j.access_token;exp=Date.now()+(j.expires_in-120)*1000;return at;
}
export async function unlink(){
  if(rt&&navigator.onLine)try{await net(API.rpc+'/2/auth/token/revoke',{method:'POST',headers:{Authorization:'Bearer '+await token()}})}catch{}
  rt=at=null;await db.del('dbx','cursor','hrev','bks');
}
async function call(base,path,headers,body){
  for(let n=0;;n++){
    const r=await net(base+path,{method:'POST',headers:{Authorization:'Bearer '+await token(),...headers},body},body?.size);
    if(r.ok)return r;
    if(r.status===401&&!n){at=null;continue}
    if((r.status===429||r.status>=500)&&n<3){await wait(Math.min(30,+r.headers.get('retry-after')||2**n)*1000);continue}
    const tx=await r.text().catch(()=>'');
    throw new DbxError(r.status===401?'auth':r.status===409?(/not_found/.test(tx)?'missing':/reset/.test(tx)?'reset':/insufficient_space/.test(tx)?'full':'conflict'):'busy',r.status+' '+tx.slice(0,120));
  }
}
const rpc=async(p,o)=>(await call(API.rpc,p,{'Content-Type':'application/json'},JSON.stringify(o))).json();
/* كل التغييرات من آخر مرة. cursor فاضي = كل الملفات */
export async function list(cursor){
  const L=[];let j=cursor?await rpc('/2/files/list_folder/continue',{cursor}):await rpc('/2/files/list_folder',{path:'',recursive:true,limit:2000});
  for(;;){L.push(...j.entries);if(!j.has_more)break;j=await rpc('/2/files/list_folder/continue',{cursor:j.cursor})}
  return {cursor:j.cursor,entries:L.filter(e=>e['.tag']!=='folder').map(e=>({gone:e['.tag']==='deleted',path:e.path_lower,rev:e.rev,size:e.size}))};
}
export async function download(path){const r=await call(API.content,'/2/files/download',{'Dropbox-API-Arg':JSON.stringify({path})});let m={};try{m=JSON.parse(r.headers.get('dropbox-api-result'))||{}}catch{}return {text:await r.text(),rev:m.rev}}
export async function downloadBin(path){const r=await call(API.content,'/2/files/download',{'Dropbox-API-Arg':JSON.stringify({path})},new Blob([],{type:'application/octet-stream'}));try{return new Uint8Array(await r.arrayBuffer())}catch(e){throw new DbxError('offline',e?.name)}}
/* rev: نص = بس إذا ما تغيّر الملف، وفاضي = ملف جديد */
export async function upload(path,text,rev){const r=await call(API.content,'/2/files/upload',{'Content-Type':'application/octet-stream','Dropbox-API-Arg':JSON.stringify({path,mode:rev?{'.tag':'update',update:rev}:'add',autorename:false,mute:true})},new Blob([text]));return r.json()}
export const remove=path=>rpc('/2/files/delete_v2',{path});
