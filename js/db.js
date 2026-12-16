/* تخزين الجهاز (IndexedDB). كل اللي بينحط هون يا مشفّر يا مفتاح ما بينقرا. */
let p;
const open=()=>p||=new Promise((ok,no)=>{const r=indexedDB.open('j1-vault',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();p=null};ok(r.result)};r.onerror=()=>{p=null;no(r.error)}});
async function run(mode,f){const d=await open();return new Promise((ok,no)=>{const x=d.transaction('kv',mode),r=f(x.objectStore('kv'));x.oncomplete=()=>ok(r?.result);x.onerror=x.onabort=()=>no(x.error)})}
export const get=k=>run('readonly',s=>s.get(k));
export const set=(k,v)=>run('readwrite',s=>s.put(v,k));
export const del=(...k)=>run('readwrite',s=>{k.forEach(x=>s.delete(x))});
