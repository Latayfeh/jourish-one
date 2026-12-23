/* جسر بين كود الموقع القديم (lg_core.js) والموقع الجديد: الحالة S بتنحفظ مشفّرة بسجلات lgcy، والأحداث والستايلات بتمشي مع CSP */
import * as data from './data.js';
import {checkPw} from './vault.js';
import {toast} from './ui.js';
import {sniff} from './files.js';
export const S={},ST={sort:{},prel:'',pc:'',pbal:'',mem:null,memY:'',unrc:false,prop:null,ply:'',ctry:'',q:'',type:'',pty:'',acc:'',from:'',to:'',bankC:null,acct:null,person:null,pq:'',ptag:'',dc:'',dp:'',rev:{},ar:'',arT:'daily',stab:'lists',tr:''},A={},R={},UI={};
export const MODE='dbx',DBX={},DBX_APP_KEY='',LK='',VDEK=null,FILE=null;
export const LGPASS=async b=>b;
export const LGD=(el,k)=>el.dataset[k]??'';
export const LGV=(el,k)=>{const v=LGD(el,k);return v!==''&&!isNaN(v)?+v:v==='true'?true:v==='false'?false:v};
export const LGFN=name=>{const p=String(name).split('.');let o=p[0]==='A'?A:p[0]==='R'?R:p[0]==='UI'?UI:globalThis[p[0]];for(const k of p.slice(1))o=o?.[k];return typeof o==='function'?o:()=>{}};
export const lsGet=(k,d)=>{try{const v=localStorage.getItem('j1.lg.'+k);return v==null?d:JSON.parse(v)}catch{return d}};
export const lsSet=(k,v)=>{try{localStorage.setItem('j1.lg.'+k,JSON.stringify(v))}catch{}};
export const hidSet=()=>{},apiArg=x=>JSON.stringify(x),dbxKey=()=>'',dbxToken=()=>'';
export const kdf=async()=>{throw new Error('no')},aesEnc=async()=>{throw new Error('no')},aesDec=async()=>{throw new Error('no')};
export const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
export const pinOK=async pw=>{try{await checkPw(pw);return true}catch{return false}};
/* الحالة: كل مفتاح من بيانات القديم (her, will, people, mort, docs, cars, atts, tx…) بسجل lgcy لحاله، و files = ملفات المرفقات الجديدة.
   ctx (من 1.44.0) نسخة قديمة مجمّعة، بتنقرا إذا ما في سجل للمفتاح لحاله. */
let loaded='',SNAP={},CUR='heritage';
const RECS=()=>{const M=new Map();for(const r of data.list('lgcy'))if(!r._del&&r.name){const o=M.get(r.name);if(!o||String(r.at||'').localeCompare(String(o.at||''))>0)M.set(r.name,r)}return M};
const REC=k=>RECS().get(k);
function sig(){return [...RECS().values()].map(r=>r.id+':'+(r.at||'')+':'+(r.json||'').length).sort().join('|')}
export function loadS(){const g=sig();if(g===loaded)return;loaded=g;for(const k of Object.keys(S))delete S[k];SNAP={};
  const M=RECS(),J=r=>{try{return JSON.parse(r?.json||'null')}catch{return null}};
  const ctx=J(M.get('ctx'))||{};Object.assign(S,ctx);
  for(const [k,r] of M)if(k!=='ctx'&&k!=='files'&&!/^[oh]:/.test(k)){const v=J(r);if(v!==null)S[k]=v}
  S.lgf=J(M.get('files'))||{};
  for(const k of ['people','atts','reg','mort','docs','props','accounts','leases','tx','cars','trips','occ','recur','rates','links','ss','edu','custx','vals','wed','memo','snaps','deposits','stocks'])if(!Array.isArray(S[k]))S[k]=S[k]&&typeof S[k]==='object'&&k==='rates'?S[k]:[];
  S.tree=S.tree||{p:[]};S.tree.p=S.tree.p||[];S.her=S.her||{};S.will=S.will||{};S.settings=S.settings||{};const ST0=S.settings;ST0.countries=ST0.countries||{};for(const k of ['currencies','docTypes','tags','cats','occTypes','occRoles','rels'])ST0[k]=ST0[k]||[];S.pseq=S.pseq||0;
  if(S.shop&&typeof S.shop==='object')for(const k of ['acc','pt','emp','cont','cars','tx','bank'])if(!Array.isArray(S.shop[k]))S.shop[k]=[];
  for(const k of Object.keys(S))SNAP[k]=JSON.stringify(S[k])}
const SKIP=new Set(['lgf']);let T=0;
export function save(){clearTimeout(T);T=setTimeout(async()=>{const at=new Date().toISOString(),L=[],M=RECS();
  const put=(k,j)=>L.push(['lgcy',M.get(k)?.id||'lg-'+k,{name:k,json:j,at,_del:false}]);
  for(const k of Object.keys(S)){if(SKIP.has(k))continue;const j=JSON.stringify(S[k]);if(j!==SNAP[k]){put(k,j);SNAP[k]=j}}
  const fj=JSON.stringify(S.lgf||{});if(fj!==SNAP.lgf){put('files',fj);SNAP.lgf=fj}
  if(!L.length)return;try{await data.saveAll(L);loaded=sig()}catch(e){console.warn('lg save',e?.message)}},300)}
export function setPage(p){CUR=p}
export function render(){const pg=document.getElementById('lgpage');if(!pg||!R[CUR])return;const y=scrollY;pg.innerHTML=R[CUR]();applyStyles(pg);scrollTo(0,y)}
const GO={heritage:'#/property/inherit',will:'#/docs/will',mort:'#/people/deaths/old',docs:'#/docs/papers/old',cars:'#/property/cars/old',people:'#/people/all/old',ss:'#/accounts/ss',cx:'#/daily/custody/ext'};
export const go=p=>{if(GO[p]){if(location.hash===GO[p])render();else location.hash=GO[p]}};
/* المرفقات: نفس مسارات Dropbox القديمة، بس الملف نفسه بنظام ملفات الموقع الجديد */
/* كود القديم بيحط 12 حرف قدام الملف (مفتاح تشفيره القديم) وبيقصّهم وقت العرض. هون الملف بينحفظ نظيف، وبنرجّعهم بس لما يطلبه */
export async function dbxPutBin(path,bytes){const b=bytes.slice(12),k=sniff(b),nm=String(path).split('/').pop().replace(/\.bin$/,k?'.'+k.ext:'.bin'),r={...await data.addFile('lgcy',new File([b],nm,{type:k?.mime||''})),raw:1};S.lgf[path]=r;save();return {path_display:path}}
export async function dbxGetBin(path){const r=S.lgf?.[path];if(!r){toast?.('الملف نفسه لسا ما انجاب من القديم. بدّه ملف المرفقات (j1a).',{label:'جيبه هلأ',fn:()=>{location.hash='#/settings/import'}});throw new Error('missing')}let b=new Uint8Array(await (await data.files().blob(r)).arrayBuffer());if(!r.raw&&r.e==='bin'&&!sniff(b)&&b.length===r.s&&path.endsWith('/'+r.n+'.bin'))b=b.slice(12);const o=new Uint8Array(12+b.length);o.set(b,12);return o}
export async function dbxDel(path){if(S.lgf)delete S.lgf[path];save()}
/* تنسيق الموقع كنص، لملفات التقارير اللي بتنبعت لحالها (دايماً نهاري) */
const sheet=L=>[...L].filter(r=>!/prefers-color-scheme/.test(r.conditionText||'')&&!(r instanceof CSSFontFaceRule)).map(r=>r.cssText).join('\n');
export const LGCSS=()=>[...document.styleSheets].map(s=>{try{return sheet(s.cssRules)}catch{return ''}}).join('\n');
/* ستايل inline ممنوع بالـ CSP: data-lgs → el.style */
export function applyStyles(root){for(const el of root.querySelectorAll('[data-lgs]')){el.style.cssText=el.dataset.lgs;el.removeAttribute('data-lgs')}}
let LGT=null;export const setTable=t=>{LGT=t};
const EVS=['toggle','mouseenter','mouseleave','click','change','input','keydown','keyup','blur','focus','submit','mousedown','pointerdown','dragover','dragleave','drop','load','error','paste','dblclick','contextmenu'];
let on=false;export function install(){if(on)return;on=true;
  for(const ev of EVS)document.addEventListener(ev,e=>{if(!LGT)return;const el=e.target?.closest?.(`[data-lg-${ev}]`);if(!el||['load','error','toggle','mouseenter','mouseleave'].includes(ev)&&el!==e.target)return;try{const r=LGT[el.getAttribute('data-lg-'+ev)]?.(e,el);if(r===false)e.preventDefault()}catch(err){console.warn('lg',ev,err)}},true);
  document.addEventListener('click',e=>{const b=e.target.closest?.('.lgx [data-a]');if(!b){const tr=e.target.closest?.('#lgpage tr[data-row]'),r=tr?.dataset.row;if(tr&&['docs','people'].includes(r)&&!e.target.closest('button,a,input,select,[data-lg-click]'))try{A.dact?.(r==='people'?'person':'edit',r,tr.dataset.id,tr)}catch(x){console.warn('lg row',x)}return}const {a,t,v}=b.dataset;if(a==='tab'){ST[t]=v;render()}else if(a==='sort'){const k=b.dataset.k,i=+b.dataset.i,o=ST.sort[k];ST.sort[k]=o&&o.i===i?(o.d===1?{i,d:-1}:null):{i,d:1};if(!ST.sort[k])delete ST.sort[k];render()}else if(['add','edit','del','person'].includes(a)){e.preventDefault();try{A.dact?.(a,t,b.dataset.id,b)}catch(x){console.warn('lg act',x)}}});
  new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1){if(n.dataset?.lgs!=null){n.style.cssText=n.dataset.lgs;n.removeAttribute('data-lgs')}applyStyles(n)}}).observe(document.body,{childList:true,subtree:true})}
/* أزرار القديم اللي كودها مكتوب كنص (ما في eval): A.fn('a','b') أو ST.k=ST.k==='v'?'':'v' */
export function LGRUN(code){code=String(code||'').trim();let m=code.match(/^A\.([\w$]+)\((.*)\)$/s);
  if(m){const args=[...m[2].matchAll(/'((?:\\.|[^'])*)'|(-?\d+(?:\.\d+)?)/g)].map(x=>x[1]!==undefined?x[1].replace(/\\(.)/g,'$1'):+x[2]);return A[m[1]]?.(...args)}
  m=code.match(/^ST\.([\w$]+)=ST\.\1==='((?:\\.|[^'])*)'\?'':'\2'$/s);if(m){ST[m[1]]=ST[m[1]]===m[2]?'':m[2];return}
  console.warn('lg: unsupported',code)}
