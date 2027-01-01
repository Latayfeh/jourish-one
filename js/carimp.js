/* سيارات المحل من ملف مجهّز من الأكسس (fmt: j1-shop-cars): السيارة مع صورها، بالقائمة الجديدة وبشاشة المحل القديمة مع بعض.
   آمن يتعاد: اللي موجودة (نفس الشاصي أو اللوت) ما بتتكرر، وبينضاف الناقص من صورها بس إذا ما إلها صور. ما بيكتب أي حركة مالية. */
import * as data from './data.js';
import {KINDS} from './kinds.js';
import {LGTOP,lgHas} from './lg.js';
import {S,ST,loadS,save as lgSave} from './lg_shim.js';
import {prefs} from './prefs.js';
import {ask,toast,changes} from './ui.js';
import {refFile} from './carref.js';
const T=(a,e)=>prefs.lang==='en'?e:a,FMT='j1-shop-cars';
const nrm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,''),low=s=>String(s||'').trim().toLowerCase();
const live=()=>data.list('scar').filter(r=>!r._del);
/* نفس السيارة: رقمها من الأكسس، أو الشاصي كامل، أو رقم لوت حقيقي (والشاصي مش مختلف) */
export const same=(c,L,f=x=>x)=>L.find(r=>f(r).key===c.id)||L.find(r=>nrm(c.vin).length>=11&&nrm(f(r).vin)===nrm(c.vin))||L.find(r=>{const x=f(r);return /^\d{5,}$/.test(nrm(c.lot))&&nrm(x.lot)===nrm(c.lot)&&!(nrm(c.vin).length>=11&&nrm(x.vin).length>=11)&&!/^ac\d+$/.test(x.key||'')});
const nk=r=>({key:String(r.oid||'').replace(/^life:sc:/,''),vin:r.vin,lot:r.lot}),ok=r=>({key:r.id,vin:r.vin,lot:r.lot});
/* سجل الشاشة القديمة، ومنه نفس ترجمة الاستيراد للقائمة الجديدة */
const oldRec=c=>({id:c.id,ser:c.no,nm:c.name,yr:c.yr,lot:c.lot,vin:c.vin,ct:c.cls,pd:c.pd,usd:c.usd||0,aed:c.aed||0,cost:c.fee||0,st:c.st,note:c.note,parts:(c.parts||[]).map(p=>[p[0],1,p[2],'sold',p[2],p[1]]),...(c.sold||c.sd?{sold:{p:c.sold||0,d:c.sd||'',b:c.buyer||''}}:{})});
const newRec=(c,cur)=>{const m=n=>n?{n:Math.round(n*100),c:cur}:null,o={oid:'life:sc:'+c.id,name:c.name||c.no,no:c.no,lot:c.lot,vin:c.vin,yr:c.yr,cont:c.cls,pd:c.pd,st:c.st,usd:c.usd?String(c.usd):'',cost:m((c.aed||0)+(c.fee||0)),sold:m(c.sold),sd:c.sd,buyer:c.buyer,parts:(c.parts||[]).map(p=>p[0]+(p[2]?` (${p[2]})`:'')).join('\n'),memo:c.note};for(const k in o)if(o[k]===''||o[k]==null)delete o[k];return o};
const file=p=>new File([Uint8Array.from(atob(p.b),x=>x.charCodeAt(0))],p.n,{type:'image/jpeg'});
async function thumb(f){try{const b=await createImageBitmap(f),k=Math.min(1,96/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch{return ''}}
export function look(cars){const L=live(),R=cars.map(c=>({c,e:same(c,L,nk)}));return {R,add:R.filter(x=>!x.e).length,have:R.filter(x=>x.e).length,pics:R.reduce((a,x)=>a+(x.e?.photo?.length?0:(x.c.photos||[]).length),0)}}
export async function put(cars,say=()=>{}){
  const cur=lgHas('shop')&&(loadS(),S.shop?.cur)||'AED',{R}=look(cars);let add=0,pics=0,bad=0,k=0;const done=[];
  for(const {c,e} of R){say(++k,R.length);const ph=[];
    if(!e?.photo?.length)for(const p of c.photos||[])try{ph.push({...await data.addFile('scar',file(p)),n:p.n.replace(/\.\w+$/,'')})}catch(x){bad++;console.warn('car pic',x?.message)}
    const id=e?e.id:c.id;if(!e){await data.saveAll([['scar',id,{...newRec(c,cur),...(ph.length?{photo:ph}:{}),_del:false}]]);add++}else if(ph.length)await data.saveAll([['scar',id,{photo:ph}]]);
    pics+=ph.length;done.push([c,id])}
  /* الشاشة القديمة: نفس السيارة ونفس ملفات الصور */
  if(lgHas('shop')){loadS();if(S.shop&&typeof S.shop==='object'){const C=S.shop.cars=S.shop.cars||[];S.atts=S.atts||[];S.lgf=S.lgf||{};
    for(const [c,id] of done){let r=same(c,C,ok);if(!r){r=oldRec(c);C.push(r)}
      if(S.atts.some(a=>a.t==='shcar'&&a.rid===r.id))continue;const P=data.get('scar',id)?.photo||[];
      for(let i=0;i<P.length;i++){const f=P[i],path=`/patt/${f.i}.bin`,src=i?null:(c.photos||[])[0];S.lgf[path]={...f,raw:1};
        S.atts.push({id:'a'+f.i,t:'shcar',rid:r.id,name:(f.n||c.no)+'.jpg',type:'image/jpeg',size:f.s||0,date:new Date().toISOString().slice(0,10),path,thumb:src?await thumb(file(src)):''})}}
    lgSave()}}
  return {add,pics,bad}}
let busy=false;
changes.carImp=async inp=>{const f=inp.files[0];inp.value='';if(!f||busy)return;let o;try{o=JSON.parse(await f.text())}catch{}
  if(o?.fmt==='j1-shop-cars-ref')return refFile(o).catch(e=>{console.warn('car ref',e);toast(T('ما زبط، أعد نفس الملف.','It failed, pick the same file again.'))});
  if(o?.fmt!==FMT||!Array.isArray(o.cars)||!o.cars.every(c=>/^ac\d+$/.test(c?.id)))return toast(T('هالملف مش ملف سيارات من الأكسس.','This is not a cars file from Access.'));
  const n=look(o.cars);if(!n.add&&!n.pics)return toast(T('كل سيارات الملف موجودة مع صورها.','Every car in the file is already here with its photos.'));
  if(!await ask(T(`بالملف ${o.cars.length} سيارة: ${n.add} جديدة، و${n.have} موجودة عندك من قبل وما بتتكرر. بينضاف معهم ${n.pics} صورة. خلّي الصفحة مفتوحة لحد ما يخلص. نبلّش؟`,`The file has ${o.cars.length} cars: ${n.add} new, ${n.have} already here (not repeated), with ${n.pics} photos. Keep the page open until it finishes. Start?`),T('ابدأ','Start'),T('مش هلأ','Not now')))return;
  busy=true;const stay=e=>{e.preventDefault();e.returnValue=''};addEventListener('beforeunload',stay);
  try{const r=await put(o.cars,(i,m)=>{if(i%3===1||i===m)toast(`📥 ${i}/${m}…`)});toast(T(`انضافت ${r.add} سيارة و${r.pics} صورة.`,`Added ${r.add} cars and ${r.pics} photos.`)+(r.bad?' '+T(`${r.bad} صورة ما زبطت، أعد نفس الملف.`,`${r.bad} photos failed.`):''))}
  catch(e){console.warn('car import',e);toast(T('وقف بالنص. اختار نفس الملف مرة ثانية وبيكمّل بلا تكرار.','It stopped midway. Pick the same file again and it will continue without repeating.'))}
  finally{busy=false;removeEventListener('beforeunload',stay);data.redraw()}};
export const btn=()=>`<label class="btn">📥 ${T('سيارات من ملف الأكسس','Cars from the Access file')}<input type="file" class="vh" accept=".json,application/json" data-change="carImp"></label>`;
const h0=KINDS.scar.head;KINDS.scar.head=()=>(h0?h0():'')+`<p class="np">${btn()}</p>`;
const t0=LGTOP.shop;LGTOP.shop=()=>(ST.shTab==='cars'?`<p class="np">${btn()}</p>`:'')+(t0?.()||'');
