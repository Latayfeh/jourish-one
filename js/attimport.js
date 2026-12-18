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
const PRE={life:{people:['life:p:','life:t:'],tree:['life:t:','life:p:'],herLand:['life:hl:'],herDeed:['life:hd:'],herFam:['life:hf:'],emerg:['life:em:'],edu:['life:ed:'],diwan:['life:dw:'],mort:['life:m:'],shcar:['life:sc:'],shopCar:['life:sc:']},home:{expenses:['home:e:'],vledger:['home:v:'],custody:['home:c:','home:x:'],bank:['home:b:'],transfers:['home:tf:']}};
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
export async function importAtts(files,pw,onStep=()=>{}){
  const R={n:0,same:0,linked:0,loose:0,bad:[]},O=new Map();
  for(const k in KINDS){const f=fileField(k);if(f)for(const r of data.list(k))if(r.oid&&!r._del&&!r._arc)O.set(r.oid,[k,r.id,f])}
  const find=(site,m)=>{const id=String(m.rid||''),P=PRE[site]?.[m.t]||[site+':'];if(!id)return null;
    for(const p of P){const x=O.get(p+id);if(x)return x}if(site==='home')for(const p of P)for(const [o,x] of O)if(o.startsWith(p+id+':'))return x;return null};
  loadS();let lgf={...S.lgf},atts=[...S.atts],add=new Map(),loose=[],left=0;const ids=new Set(atts.map(a=>a.id));
  const rid=(k,d)=>data.list('lgcy').filter(r=>!r._del&&r.name===k).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0]?.id||d;
  const flush=async()=>{if(!left)return;const at=new Date().toISOString(),L=[['lgcy',rid('files','lg-files'),{name:'files',json:JSON.stringify(lgf),at}],['lgcy',rid('atts','lg-atts'),{name:'atts',json:JSON.stringify(atts),at}]];
    for(const [,[k,id,f,N]] of add)L.push([k,id,{[f]:[...(data.get(k,id)?.[f]||[]),...N]}]);
    if(loose.length)L.push(['note',newId(),{title:'📎 مرفقات من الموقع القديم بلا سجل',date:today(),body:'هالملفات كانت مرفقة بسجلات مش موجودة هون. افتح كل ملف وحطه بمكانه.',files:loose}]);
    await data.saveAll(L);add=new Map();loose=[];left=0};
  navigator.storage?.persist?.();
  for(const f of files){const h=await head(f,pw);
    for await(const {meta:m,bytes,done} of records(f,h)){onStep(done,R.n);if(!m.path)continue;if(lgf[m.path]){R.same++;continue}
      const to=find(h.site,m);let it;try{it=await data.addFile(to?.[0]||'note',new File([bytes],m.name||'file',{type:m.type||''}))}catch(e){R.bad.push(m.name||'?');continue}
      if(!it.n&&m.name)it={...it,n:m.name.replace(/\.[^.]+$/,'').slice(0,120)};
      lgf={...lgf,[m.path]:it};if(h.site==='life'&&!ids.has(m.id)){ids.add(m.id);atts.push(m)}
      if(to){const q=to[0]+'/'+to[1];(add.get(q)||add.set(q,[...to,[]]).get(q))[3].push(it);R.linked++}else{loose.push(it);R.loose++}
      R.n++;if(++left>=25)await flush()}}
  await flush();return R}
