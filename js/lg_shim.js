/* جسر بين كود الموقع القديم (lg_core.js) والموقع الجديد: الحالة S بتنحفظ مشفّرة بسجلات lgcy، والأحداث والستايلات بتمشي مع CSP */
import * as data from './data.js';
import {checkPw} from './vault.js';
export const S={},ST={sort:{}},A={},R={},UI={};
export const MODE='dbx',DBX={},DBX_APP_KEY='',LK='',VDEK=null,FILE=null;
export const LGD=(el,k)=>el.dataset[k]??'';
export const LGV=(el,k)=>{const v=LGD(el,k);return v!==''&&!isNaN(v)?+v:v==='true'?true:v==='false'?false:v};
export const LGFN=name=>{const p=String(name).split('.');let o=p[0]==='A'?A:p[0]==='R'?R:p[0]==='UI'?UI:globalThis[p[0]];for(const k of p.slice(1))o=o?.[k];return typeof o==='function'?o:()=>{}};
export const lsGet=(k,d)=>{try{const v=localStorage.getItem('j1.lg.'+k);return v==null?d:JSON.parse(v)}catch{return d}};
export const lsSet=(k,v)=>{try{localStorage.setItem('j1.lg.'+k,JSON.stringify(v))}catch{}};
export const hidSet=()=>{},apiArg=x=>JSON.stringify(x),dbxKey=()=>'',dbxToken=()=>'';
export const kdf=async()=>{throw new Error('no')},aesEnc=async()=>{throw new Error('no')},aesDec=async()=>{throw new Error('no')};
export const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
export const pinOK=async pw=>{try{await checkPw(pw);return true}catch{return false}};
/* الحالة: her و will (للتعديل) + ctx (نسخة للقراءة من الأشخاص والشجرة والمرفقات…) + files (ملفات المرفقات الجديدة) */
const PARTS=['her','will','ctx','files'];let CUR='heritage',loaded='';
const REC=k=>data.list('lgcy').filter(r=>!r._del&&r.name===k).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];
function sig(){return PARTS.map(k=>{const r=REC(k);return r?(r.id+':'+(r.at||'')+':'+(r.json||'').length):''}).join('|')}
export function loadS(){const g=sig();if(g===loaded)return;loaded=g;for(const k of Object.keys(S))delete S[k];
  const J=k=>{try{return JSON.parse(REC(k)?.json||'null')}catch{return null}};
  Object.assign(S,J('ctx')||{});S.her=J('her')||S.her||{};S.will=J('will')||S.will||{};S.lgf=J('files')||{};
  for(const k of ['people','tree','atts','reg','mort','docs','props','accounts','leases','tx','pseq'])S[k]=S[k]||(k==='tree'?{p:[]}:k==='pseq'?0:[]);S.settings=S.settings||{};S.tree.p=S.tree.p||[]}
let T=0;
export function save(){clearTimeout(T);T=setTimeout(async()=>{const at=new Date().toISOString(),id=k=>REC(k)?.id||'lg-'+k,L=[['lgcy',id('her'),{name:'her',json:JSON.stringify(S.her||{}),at}],['lgcy',id('will'),{name:'will',json:JSON.stringify(S.will||{}),at}],['lgcy',id('files'),{name:'files',json:JSON.stringify(S.lgf||{}),at}]];
  const c=REC('ctx');if(c){let o;try{o=JSON.parse(c.json)}catch{o={}}if(JSON.stringify(o.atts||[])!==JSON.stringify(S.atts||[])){o.atts=S.atts;L.push(['lgcy',c.id,{name:'ctx',json:JSON.stringify(o),at}])}}
  try{await data.saveAll(L);loaded=sig()}catch(e){console.warn('lg save',e?.message)}},300)}
export function setPage(p){CUR=p}
export function render(){const pg=document.getElementById('lgpage');if(!pg||!R[CUR])return;const y=scrollY;pg.innerHTML=R[CUR]();applyStyles(pg);scrollTo(0,y)}
export const go=p=>{if(p==='heritage'||p==='will'){location.hash=p==='will'?'#/docs/will':'#/property/inherit'}};
/* المرفقات: نفس مسارات Dropbox القديمة، بس الملف نفسه بنظام ملفات الموقع الجديد */
export async function dbxPutBin(path,bytes){const nm=String(path).split('/').pop(),r=await data.addFile('lgcy',new File([bytes],nm));S.lgf[path]=r;save();return {path_display:path}}
export async function dbxGetBin(path){const r=S.lgf?.[path];if(!r)throw new Error('missing');const u=await data.files().url(r);return new Uint8Array(await (await fetch(u)).arrayBuffer())}
export async function dbxDel(path){if(S.lgf)delete S.lgf[path];save()}
/* ستايل inline ممنوع بالـ CSP: data-lgs → el.style */
export function applyStyles(root){for(const el of root.querySelectorAll('[data-lgs]')){el.style.cssText=el.dataset.lgs;el.removeAttribute('data-lgs')}}
let LGT=null;export const setTable=t=>{LGT=t};
const EVS=['click','change','input','keydown','keyup','blur','focus','submit','mousedown','pointerdown','dragover','dragleave','drop','load','error','paste','dblclick','contextmenu'];
let on=false;export function install(){if(on)return;on=true;
  for(const ev of EVS)document.addEventListener(ev,e=>{if(!LGT)return;const el=e.target?.closest?.(`[data-lg-${ev}]`);if(!el||(ev==='load'||ev==='error')&&el!==e.target)return;try{const r=LGT[el.getAttribute('data-lg-'+ev)]?.(e,el);if(r===false)e.preventDefault()}catch(err){console.warn('lg',ev,err)}},true);
  document.addEventListener('click',e=>{const b=e.target.closest?.('.lgx [data-a]');if(!b)return;const {a,t,v}=b.dataset;if(a==='tab'){ST[t]=v;render()}else if(a==='sort'){const k=b.dataset.k,i=+b.dataset.i,o=ST.sort[k];ST.sort[k]=o&&o.i===i?(o.d===1?{i,d:-1}:null):{i,d:1};if(!ST.sort[k])delete ST.sort[k];render()}});
  new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1){if(n.dataset?.lgs!=null){n.style.cssText=n.dataset.lgs;n.removeAttribute('data-lgs')}applyStyles(n)}}).observe(document.body,{childList:true,subtree:true})}
