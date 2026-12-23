/* جلب مرفقات الموقعين القديمين من ملف .j1a: كل ملف بينفك على الجهاز، بينضاف مشفّر للموقع الجديد، وبيتربط بسجله وبالشاشة القديمة.
   الملف اللي انجاب قبل بيتخطى، فإذا انقطع النص كمّل من نفس الملف */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {fileField} from './attach.js';
import {loadS,S} from './lg_shim.js';
const te=new TextEncoder(),td=new TextDecoder(),MAGIC='J1ATT1\n',un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),u32=b=>new DataView(b.buffer,b.byteOffset,4).getUint32(0);
export const isAtt=async f=>/\.j1a$/i.test(f.name)||(await f.slice(0,7).text())===MAGIC;
/* نوع المرفق بالقديم ← بداية رقم السجل بالجديد */
const PRE={life:{people:['life:p:','life:t:'],tree:['life:t:','life:p:'],herLand:['life:hl:'],herDeed:['life:hd:'],herFam:['life:hf:'],emerg:['life:em:'],edu:['life:ed:'],diwan:['life:dw:'],mort:['life:m:'],shcar:['life:sc:'],shopCar:['life:sc:'],vals:['life:vl:']},home:{expenses:['home:e:'],vledger:['home:v:'],custody:['home:c:','home:x:'],bank:['home:b:'],transfers:['home:tf:']}};
const fail=k=>Object.assign(new Error(k),{key:k});
async function head(f,pw){
  if((await f.slice(0,7).text())!==MAGIC)throw fail('xNotOurs');const n=u32(new Uint8Array(await f.slice(7,11).arrayBuffer()));if(n>5000)throw fail('oldBad');
  const h=JSON.parse(td.decode(await f.slice(11,11+n).arrayBuffer())),base=await crypto.subtle.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveKey']);
  if(h.kdf.i>5e6)throw fail('oldBad');
  return {site:h.site,at:11+n,key:await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un(h.kdf.s),iterations:h.kdf.i},base,{name:'AES-GCM',length:256},false,['decrypt'])}}
async function* records(f,h){let p=h.at;const ad=te.encode('jourish-att|'+h.site);
  while(p<f.size){const z=u32(new Uint8Array(await f.slice(p,p+4).arrayBuffer()));if(!z||p+4+z>f.size)throw fail('oldBad');const b=new Uint8Array(await f.slice(p+4,p+4+z).arrayBuffer());p+=4+z;
    let o;try{o=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:ad},h.key,b.slice(12)))}catch{throw fail('oldBad')}
    const m=u32(o);yield {meta:JSON.parse(td.decode(o.slice(4,4+m))),bytes:o.slice(4+m),done:p/f.size}}}
/* سجلات الموقع الجديد برقمها القديم */
function index(){const O=new Map();
  for(const k in KINDS){const f=fileField(k);if(f)for(const r of data.list(k))if(!r._del&&(!r._arc||k==='car'))for(const o of [r.oid,...(r.oids||[])])if(o)O.set(o,[k,r.id,f])}
  return O}
const finder=O=>(site,m)=>{const id=String(m.rid||''),P=PRE[site]?.[m.t]||[site+':'];if(!id)return null;
    for(const p of P){const x=O.get(p+id);if(x)return x}if(site==='home')for(const p of P)for(const [o,x] of O)if(o.startsWith(p+id+':'))return x;return null};
const has=(to,it)=>(data.get(to[0],to[1])?.[to[2]]||[]).some(x=>x.i===it.i);
/* بعد بداية نظيفة: الملفات محفوظة أصلاً، فبترجع تنربط بسجلاتها الجديدة بلا ملف المرفقات */
/* وثائق قديمة محفوظة جوّا ملف البيانات نفسه (مش على Dropbox): بتنقل بلا ملف مرفقات */
export const legIn=()=>{loadS();return (S.docs||[]).flatMap(d=>(d?.att||[]).map((x,i)=>({d,x,path:'leg/'+d.id+'/'+i}))).concat((S.cars||[]).filter(c=>/^data:image/.test(c?.photo||'')).map(c=>({d:c,t:'cars',x:{data:c.photo,name:'car.jpg',type:c.photo.slice(5).split(';')[0]},path:'leg/car/'+c.id}))).filter(o=>o.x&&!S.lgf?.[o.path])};
let legBusy=false;
export async function pullLeg(){if(legBusy)return 0;legBusy=true;try{const L=legIn().filter(o=>/^data:/.test(o.x.data||''));if(!L.length)return 0;const find=finder(index()),lgf={...S.lgf},atts=[...S.atts],M=new Map(),at=new Date().toISOString();let n=0;
  for(const {d,x,path,t:T='docs'} of L)try{const [h,b]=x.data.split(','),to=find('life',{t:T,rid:d.id}),nm=x.name||'file',it=await data.addFile(to?.[0]||'lgcy',new File([un(b)],nm,{type:x.type||h.slice(5).split(';')[0]}));if(!it.n)it.n=nm.replace(/\.[^.]+$/,'').slice(0,120);
    lgf[path]=it;atts.push({id:'leg-'+d.id+'-'+path.split('/').pop(),t:T,rid:d.id,name:nm,type:x.type||'',path});if(to){const q=to[0]+'/'+to[1];(M.get(q)||M.set(q,[...to,[]]).get(q))[3].push(it)}n++}catch(e){console.warn('leg',e?.message)}
  if(n){const rid=(k,d)=>data.list('lgcy').filter(r=>!r._del&&r.name===k).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0]?.id||d;
    await data.saveAll([['lgcy',rid('files','lg-files'),{name:'files',json:JSON.stringify(lgf),at,_del:false}],['lgcy',rid('atts','lg-atts'),{name:'atts',json:JSON.stringify(atts),at,_del:false}],...[...M.values()].map(([k,id,f,N])=>[k,id,{[f]:[...(data.get(k,id)?.[f]||[]),...N]}])]);loadS()}
  return n}finally{legBusy=false}}
export async function relinkAtts(){await pullLeg();loadS();const find=finder(index()),M=new Map();let n=0;
  for(const a of S.atts||[]){const it=S.lgf?.[a.path],to=it&&find('life',a);if(!to||has(to,it))continue;const q=to[0]+'/'+to[1],x=M.get(q)||M.set(q,[...to,[]]).get(q);if(x[3].some(y=>y.i===it.i))continue;x[3].push(it);n++}
  if(M.size)await data.saveAll([...M.values()].map(([k,id,f,N])=>[k,id,{[f]:[...(data.get(k,id)?.[f]||[]),...N]}]));return n}
export async function importAtts(files,pw,onStep=()=>{}){
  const R={n:0,same:0,linked:0,loose:0,bad:[]},find=finder(index());
  loadS();let lgf={...S.lgf},atts=[...S.atts],add=new Map(),loose=[],left=0;const ids=new Set(atts.map(a=>a.id));
  const rid=(k,d)=>data.list('lgcy').filter(r=>!r._del&&r.name===k).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0]?.id||d;
  const flush=async()=>{if(!left)return;const at=new Date().toISOString(),L=[['lgcy',rid('files','lg-files'),{name:'files',json:JSON.stringify(lgf),at,_del:false}],['lgcy',rid('atts','lg-atts'),{name:'atts',json:JSON.stringify(atts),at,_del:false}]];
    for(const [,[k,id,f,N]] of add)L.push([k,id,{[f]:[...(data.get(k,id)?.[f]||[]),...N]}]);
    if(loose.length)L.push(['note',newId(),{title:'📎 مرفقات من الموقع القديم بلا سجل',date:today(),body:'هالملفات كانت مرفقة بسجلات مش موجودة هون. افتح كل ملف وحطه بمكانه.',files:loose}]);
    await data.saveAll(L);add=new Map();loose=[];left=0};
  navigator.storage?.persist?.();
  for(const f of files){const h=await head(f,pw);
    for await(const {meta:m,bytes,done} of records(f,h)){onStep(done,R.n);if(!m.path)continue;const to=find(h.site,m);if(lgf[m.path]){R.same++;const it=lgf[m.path];if(to&&!has(to,it)){const q=to[0]+'/'+to[1],x=add.get(q)||add.set(q,[...to,[]]).get(q);if(!x[3].some(y=>y.i===it.i)){x[3].push(it);R.linked++;if(++left>=25)await flush()}}continue}
      let it;try{it=await data.addFile(to?.[0]||'note',new File([bytes],m.name||'file',{type:m.type||''}))}catch(e){R.bad.push(m.name||'?');continue}
      if(!it.n&&m.name)it={...it,n:m.name.replace(/\.[^.]+$/,'').slice(0,120)};
      lgf={...lgf,[m.path]:it};if(h.site==='life'&&!ids.has(m.id)){ids.add(m.id);atts.push(m)}
      if(to){const q=to[0]+'/'+to[1];(add.get(q)||add.set(q,[...to,[]]).get(q))[3].push(it);R.linked++}else{loose.push(it);R.loose++}
      R.n++;if(++left>=25)await flush()}}
  await flush();return R}
