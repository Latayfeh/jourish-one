/* «خياراتي»: أزرار الاختيار (الصفة، النوع، العقار، الوثيقة، طريقة الدفعة) من قوائم الإعدادات.
   الأصلي رقمه بالقائمة oX-المفتاح: بيتغيّر اسمه ورمزه وترتيبه أو بينخفى، ومفتاحه بيضل. اللي بتضيفه مفتاحه رقم سجله.
   f.o بينحسب وقت القراءة: [المفتاح، [عربي، إنجليزي]، مخفي]. اللي مخفي بيضل اسمه ظاهر وين ما هو مستعمل */
import {SEEDS,OPT,TP,fieldsOf} from './kinds.js';
import * as data from './data.js';
const nm=r=>{const i=(r.ic||'🔹')+' ';return [i+(r.ar||r.en||'?'),i+(r.en||r.ar||'?')]},C=new Map();
function calc(list,base){
  const S=new Map(SEEDS.filter(s=>s.list===list).map(s=>[s.k,s])),B=new Map(),own=[];
  for(const r of data.list('list'))if(r.list===list)r.id.startsWith(list+'-')?B.set(r.id.slice(list.length+1),r):own.push(r);
  const O=base.map(([k,n],i)=>{const s=S.get(k),r=B.get(k);return {o:r?.o??i,v:[k,s&&r?nm({...s,...r}):n,!!(s&&!s.lock&&r?._arc)]}});
  for(const r of own)O.push({o:r.o??999,v:[r.id,nm(r),!!r._arc]});
  return O.sort((a,b)=>a.o-b.o).map(x=>x.v)}
for(const [list,[kind,f]] of Object.entries(OPT)){const F=fieldsOf(kind)[f],base=F.o;F.ol=list;
  Object.defineProperty(F,'o',{enumerable:true,get(){let x=C.get(list);if(!x){x=calc(list,base);C.set(list,x);queueMicrotask(()=>C.delete(list))}return x}})}
/* أسماء الأنواع (شخص، جهة، خدمة) وين ما بتظهر */
const own=k=>{const r=data.get('list','oType-'+k);return r&&!r._del?{...SEEDS.find(s=>s.id==='oType-'+k),...r}:null};
for(const k of ['p','org','svc']){const [i,n]=TP[k];Object.defineProperty(TP[k],0,{get:()=>own(k)?.ic||i});Object.defineProperty(TP[k],1,{get:()=>{const r=own(k);return r?[r.ar||r.en,r.en||r.ar]:n}})}
