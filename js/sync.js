/* المزامنة. كل جهاز بيكتب بمجلده هو بس (ops/<جهاز>/<رقم>.json)، فما في جهاز بيكتب فوق الثاني.
   التعديل بينحفظ على الجهاز أول (pend)، وبعدها بينجمع بدفعة (batches)، وبعدها بينرفع. */
import {sealJson,unsealJson,newId} from './crypto.js';
import {Log} from './log.js';
const OPS=/^\/ops\/([a-z0-9]{16})\/(\d{8})\.json$/,BK=/^\/backups\/(\d{4}-\d\d-\d\d)\.json$/,KEY=/^[a-z0-9]{16}\/\d{8}$/,HEAD='/header.json';
export const newDevice=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>'abcdefghijklmnopqrstuvwxyz012345'[x&31]).join('');
export const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pathOf=k=>'/ops/'+k+'.json';
async function pool(L,n,f){let i=0;await Promise.all(Array.from({length:Math.min(n,L.length)},async()=>{while(i<L.length)await f(L[i++])}))}
/* شو النسخ اللي بتنشال: بيضل آخر 14، وأول نسخة من كل شهر لآخر 12 شهر */
export function stale(days){const s=[...days].sort(),keep=new Set(s.slice(-14)),m=new Map();for(const d of s)if(!m.has(d.slice(0,7)))m.set(d.slice(0,7),d);for(const d of [...m.values()].slice(-12))keep.add(d);return s.filter(d=>!keep.has(d))}

export class Engine{
  constructor({db,dbx,keys,uid,vault,on=()=>{}}){Object.assign(this,{db,dbx,keys,uid,vault,on});this.log=new Log();this.done=new Set();this.bad=new Set();this.err=null;this.busy=false;this.stopped=false;this.pending=0}
  async start(){
    this.dev=await this.db.get('dev');
    if(!this.dev){this.dev=newDevice();await this.db.set('dev',this.dev)}
    this.last=await this.db.get('last')||null;await this.refresh();
  }
  stop(){this.stopped=true;this.keys={};this.log=new Log();this.on=()=>{}}
  /* بيقرا اللي على الجهاز وما انقرا لسا (كمان لما نافذة ثانية تحفظ شي) */
  async refresh(){
    let n=0;const B=await this.db.all('batches'),P=await this.db.all('pend');
    for(const [k,x] of B)if(!this.done.has(k))n+=await this.read(k,x.text);
    for(const [k,x] of P)if(!this.done.has(k))n+=await this.read(k,x);
    this.pending=P.length+B.filter(([,x])=>!x.up).length;
    if(n&&!this.stopped)this.on('data');return n;
  }
  async read(k,text){
    let n=0,ok=true;
    try{const F=JSON.parse(text);for(const g in F.parts)if(this.keys[g])for(const o of await unsealJson(this.keys[g],F.parts[g],`ops|${k}|${g}`))if(o.g===g&&this.log.add(o))n++}catch(e){ok=false;console.warn('sync: unreadable',k,e?.name)}
    this.done.add(k);ok?this.bad.delete(k):this.bad.add(k);return n;
  }
  async pack(k,ops){const parts={};for(const o of ops)(parts[o.g]||=[]).push(o);for(const g in parts)parts[g]=await sealJson(this.keys[g],parts[g],`ops|${k}|${g}`);return JSON.stringify({v:1,parts})}
  /* الحفظ: [{g,c,id,f}]. بيرجع بعد ما ينحفظ على الجهاز */
  async put(list){
    const ops=list.filter(x=>Object.keys(x.f).length).map(({g,c,id,f,b:seen})=>{if(!this.keys[g])throw new Error('no key '+g);const k=c+'/'+id,b={};for(const x in f){const h=seen?.[x]||this.log.heads(k,x).map(y=>y.i);if(h.length)b[x]=h}return {i:newId(),t:this.log.tick(),d:this.dev,u:this.uid,g,k,f,b}});
    if(!ops.length)return;
    const key='p'+String(ops[0].t).padStart(15,'0')+newId(),text=await this.pack(key,ops);
    await this.db.tx('readwrite',s=>{s('pend').put(text,key)});
    for(const o of ops)this.log.add(o);this.done.add(key);this.pending++;this.on('data');this.on('saved');
  }
  async freeze(){
    const P=await this.db.all('pend');if(!P.length)return;
    const ops=[],use=[];for(const [k,x] of P)try{const F=JSON.parse(x);let all=true;const L=[];for(const g in F.parts)this.keys[g]?L.push(...await unsealJson(this.keys[g],F.parts[g],`ops|${k}|${g}`)):all=false;if(all){ops.push(...L);use.push(k)}}catch{this.bad.add(k)}
    if(!use.length)return;
    const n=(await this.db.get('n')||0)+1,key=this.dev+'/'+String(n).padStart(8,'0'),text=await this.pack(key,ops);
    await this.db.tx('readwrite',s=>{s('batches').put({up:0,text},key);s('kv').put(n,'n');use.forEach(k=>s('pend').delete(k))});this.done.add(key);
  }
  async sync(){
    if(this.stopped||!this.dbx.linked())return;
    return navigator.locks.request('j1-sync-'+this.db.name,{ifAvailable:true},async l=>{
      if(!l)return;
      this.busy=true;this.on('status');
      try{await this.cycle();if(!this.stopped){this.err=null;this.last=Date.now();await this.db.set('last',this.last)}}
      catch(e){if(e?.kind==='reset')await this.db.del('cursor');this.err=e?.kind||(e?.message==='other'||e?.message==='tampered'?e.message:'fail');console.warn('sync:',e?.message)}
      finally{this.busy=false;this.on('status')}
      return true;
    }).then(async ran=>{
      /* المرفقات بعد التعديلات وبقفل لحالها، حتى ما تأخّرهم */
      if(!ran||this.err||!this.files||this.stopped)return;
      await this.files.push();if(!this.stopped&&this.files.err){this.err=this.files.err;this.on('status')}
    });
  }
  alive(){if(this.stopped)throw new Error('stopped')}
  async cycle(){
    const {db,dbx}=this,cur=await db.get('cursor'),R=await dbx.list(cur);this.alive();
    const head=R.entries.findLast(e=>e.path===HEAD);
    if(head&&!head.gone){if(head.rev!==await db.get('hrev'))await this.header()}
    else if(head||!cur)await this.vault.push();
    this.alive();await this.freeze();
    const have=new Map(await db.all('batches')),want=new Set(),lost=new Set(),listed=new Set();let bks=new Set(cur?await db.get('bks')||[]:[]);
    for(const e of R.entries){
      const o=OPS.exec(e.path),b=BK.exec(e.path);
      if(b)e.gone?bks.delete(b[1]):bks.add(b[1]);
      if(o){const k=o[1]+'/'+o[2];if(e.gone){want.delete(k);lost.add(k)}else{listed.add(k);lost.delete(k);if(!have.has(k))want.add(k)}}
    }
    /* ملف انمسح من Dropbox وموجود هون: بينرفع من جديد */
    if(!cur)for(const [k,x] of have)if(x.up&&!listed.has(k))lost.add(k);
    await this.files?.reconcile(R.entries,!cur);
    const save=(k,text,up)=>db.tx('readwrite',s=>{s('batches').put({up,text},k)});
    for(const k of lost)if(have.get(k)?.up)await save(k,have.get(k).text,0);
    if(want.size>40&&bks.size)try{const Z=JSON.parse((await dbx.download('/backups/'+[...bks].sort().at(-1)+'.json')).text);await db.tx('readwrite',s=>{for(const k in Z.batches)if(want.has(k)&&KEY.test(k)){s('batches').put({up:1,text:Z.batches[k]},k);want.delete(k)}})}catch(e){if(e?.kind==='offline'||e?.kind==='auth')throw e}
    let missed=0;
    await pool([...want].sort(),5,async k=>{this.alive();try{await save(k,(await dbx.download(pathOf(k))).text,1)}catch(e){if(e?.kind==='missing')missed++;else throw e}});
    await this.refresh();this.alive();
    for(const [k,x] of await db.all('batches'))if(!x.up){this.alive();await dbx.upload(pathOf(k),x.text);await save(k,x.text,1)}
    await db.tx('readwrite',s=>{s('kv').put(R.cursor,'cursor');s('kv').put([...bks],'bks')});
    this.pending=(await db.all('pend')).length;
    await this.backup(false);
  }
  async header(){
    const {h,rev}=await this.vault.peek();
    await this.vault.accept(h,rev);
  }
  async bundle(){return JSON.stringify({v:1,kind:'jourish-one-backup',at:new Date().toISOString(),header:this.vault.header(),batches:Object.fromEntries((await this.db.all('batches')).map(([k,x])=>[k,x.text]))})}
  /* نسخة كل يوم فيه تعديل. النسخة مشفّرة زي الأصل */
  async backup(force){
    const {db,dbx}=this,bks=new Set(await db.get('bks')||[]),d=day(),n=(await db.all('batches')).length;
    if(!n||(!force&&(bks.has(d)||n===await db.get('bkn'))))return false;
    const p='/backups/'+d+'.json',text=await this.bundle();
    let rev;if(bks.has(d))rev=(await dbx.download(p)).rev;
    try{await dbx.upload(p,text,rev)}catch(e){if(e?.kind!=='conflict')throw e}
    bks.add(d);
    if(!this.bad.size)for(const x of stale(bks)){try{await dbx.remove('/backups/'+x+'.json')}catch(e){if(e?.kind!=='missing')throw e}bks.delete(x)}
    await db.tx('readwrite',s=>{s('kv').put([...bks],'bks');s('kv').put(n,'bkn')});return true;
  }
  /* فحص نسخة: بيفتحها وبيعدّ اللي فيها بدون ما يغيّر شي */
  async check(d){
    const Z=JSON.parse((await this.dbx.download('/backups/'+d+'.json')).text),L=new Log();let n=0;
    for(const k in Z.batches){const F=JSON.parse(Z.batches[k]);for(const g in F.parts)if(this.keys[g])for(const o of await unsealJson(this.keys[g],F.parts[g],`ops|${k}|${g}`)){L.add(o);n++}}
    return {ops:n,recs:[...L.recs.keys()].filter(k=>!k.startsWith('dev/')).length};
  }
}
/* ملف نسخة احتياطية من الجهاز */
export function readBackup(text){
  let Z;try{Z=JSON.parse(text)}catch{}
  if(Z?.kind!=='jourish-one-backup'||Z.v!==1||!Z.header?.users?.length||!Z.batches||Object.entries(Z.batches).some(([k,x])=>!KEY.test(k)||typeof x!=='string'))throw new Error('badfile');
  return Z;
}
