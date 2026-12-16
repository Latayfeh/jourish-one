/* تخزين الجهاز (IndexedDB). البيانات فيه مشفّرة.
   kv = إعدادات وحساب · batches = دفعات التعديلات (key = جهاز/رقم) · pend = تعديلات لسا ما انجمعت بدفعة · files = المرفقات المشفّرة · fmeta = حالة كل مرفق */
const ALL=['kv','batches','pend','files','fmeta'];
export function make(name){
  let p;
  const open=()=>p||=new Promise((ok,no)=>{
    const r=indexedDB.open(name,3);
    r.onupgradeneeded=()=>{for(const s of ALL)if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s)};
    r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();p=null};ok(r.result)};
    r.onerror=()=>{p=null;no(r.error)};
  });
  /* tx: كل اللي جوّا f يا بينحفظ كله يا ولا شي */
  const tx=async(mode,f)=>{const d=await open();return new Promise((ok,no)=>{const x=d.transaction(ALL,mode),r=f(s=>x.objectStore(s));x.oncomplete=()=>ok(r?.result);x.onerror=x.onabort=()=>no(x.error)})};
  return {name,tx,
    get:k=>tx('readonly',s=>s('kv').get(k)),
    set:(k,v)=>tx('readwrite',s=>s('kv').put(v,k)),
    del:(...k)=>tx('readwrite',s=>{k.forEach(x=>s('kv').delete(x))}),
    all:async store=>{let k;const v=await tx('readonly',s=>{const q=s(store).getAllKeys();q.onsuccess=()=>{k=q.result};return s(store).getAll()});return v.map((x,i)=>[k[i],x])},
    clear:()=>tx('readwrite',s=>{ALL.forEach(x=>s(x).clear())})};
}
const D=make('j1-vault');
export default D;
export const {get,set,del}=D;
