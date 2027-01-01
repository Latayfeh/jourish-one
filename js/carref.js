/* بيع كل سيارة كمرجع من الأكسس (fmt: j1-shop-cars-ref): ماكينة وباقي القطع والمجموع، بحقول rse/rso/rst/rsl على السيارة نفسها.
   للعلم بس: ما بيلمس سعر البيع ولا حركات المحل ولا أي مجموع. المطابقة باللوت أو الشاصي أو رقم صورة الأكسس، والمشكوك فيه ما بينكتب. */
import * as data from './data.js';
import {KINDS} from './kinds.js';
import {moneyText} from './fields.js';
import {LGTOP,lgHas} from './lg.js';
import {S,ST,R as LR,loadS} from './lg_shim.js';
import {prefs} from './prefs.js';
import {$,esc,ask,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,nrm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const live=()=>data.list('scar').filter(r=>!r._del),mm=v=>v?.n?moneyText(v)+' '+v.c:'';
export const NOTE=()=>T('للعلم فقط، غير محسوبة بالمبيعات','For reference only, not counted in sales');
const acNo=r=>{const o=/^life:sc:ac(\d+)$/.exec(r.oid||'');if(o)return 'ac'+o[1];for(const n of [r.pic,...(r.photo||[]).map(p=>p.n)]){const m=/^p(\d+)(?:\s*-\s*\d+)?(?:\.\w+)?$/i.exec(String(n||'').replace(/[\u200e\u200f]/g,'').trim());if(m)return 'ac'+m[1]}return ''};
const lotOk=s=>/^\d{5,}$/.test(nrm(s)),vinOk=s=>nrm(s).length>=11;
/* سيارة بالملف ← سيارة وحدة بالموقع. أكثر من احتمال = بتطلع بالقائمة وما بتنكتب */
export function match(cars){const L=live(),hit=new Map(),out=cars.map(c=>{
    let C=L.filter(r=>r.oid==='life:sc:'+c.id);
    if(!C.length&&vinOk(c.vin))C=L.filter(r=>nrm(r.vin)===nrm(c.vin));
    if(!C.length&&lotOk(c.lot))C=L.filter(r=>nrm(r.lot)===nrm(c.lot)&&!(vinOk(c.vin)&&vinOk(r.vin)));
    if(!C.length)C=L.filter(r=>acNo(r)===c.id&&!(lotOk(c.lot)&&lotOk(r.lot))&&!(vinOk(c.vin)&&vinOk(r.vin)));
    if(C.length>1){const D=C.filter(r=>acNo(r)===c.id);if(D.length===1)C=D}
    const o={c,r:C.length===1?C[0]:null,why:C.length>1?'many':C.length?'':'none'};if(o.r)hit.set(o.r.id,(hit.get(o.r.id)||0)+1);return o});
  for(const o of out)if(o.r&&hit.get(o.r.id)>1){o.r=null;o.why='many'}return out}
const cents=n=>Math.round(n*100);
export function sums(c,cur){let e=0,o=0;const t=c.s.map(([d,w,a,k])=>{const g=k[0]==='e';if(g)e+=cents(a);else o+=cents(a);return `${g?'🔧 ':''}${d?d.split('-').reverse().join('/')+' · ':''}${w||(k==='e~'?'ماكينة وجير (بلا وصف، حسب نوعها بالأكسس)':'بلا وصف')} · ${moneyText({n:cents(a),c:cur})}`}),m=n=>n?{n,c:cur}:null;
  return {rse:m(e),rso:m(o),rst:m(e+o),rsl:t.join('\n')}}
export async function putRef(cars){const cur=lgHas('shop')&&(loadS(),S.shop?.cur)||'AED',M=match(cars),W=[],diff=[];
  for(const {c,r} of M)if(r){const v=sums(c,cur);if(['rse','rso','rst','rsl'].some(f=>JSON.stringify(r[f]??null)!==JSON.stringify(v[f]??null)))W.push(['scar',r.id,v]);if(r.sold?.n&&v.rst&&Math.abs(r.sold.n-v.rst.n)>100)diff.push([r,v.rst])}
  for(let i=0;i<W.length;i+=100)await data.saveAll(W.slice(i,i+100));
  return {ok:M.filter(o=>o.r).length,wrote:W.length,miss:M.filter(o=>!o.r),diff}}
const carN=c=>`${esc(c.name||'')} <small class="mut" dir="ltr">${esc(c.lot?'Lot '+c.lot:c.vin||'')} · ${esc(c.id.replace('ac','#'))}</small>`;
export async function refFile(o){if(!Array.isArray(o.cars)||!o.cars.every(c=>/^ac\d+$/.test(c?.id)&&Array.isArray(c.s)))return toast(T('الملف مش كامل.','The file is not complete.'));
  const M=match(o.cars),n=M.filter(x=>x.r).length;if(!n)return toast(T('ولا سيارة من الملف طابقت سياراتك.','No car in the file matches yours.'));
  if(!await ask(T(`مبيعات ${o.cars.length} سيارة كمرجع: ${n} طابقت سياراتك، و${o.cars.length-n} ما انعرفت وبتطلع بقائمة. ${NOTE()}. نضيفها؟`,`Sales of ${o.cars.length} cars for reference: ${n} match your cars, ${o.cars.length-n} do not and will be listed. ${NOTE()}. Add them?`),T('ضيفها','Add'),T('مش هلأ','Not now')))return;
  const r=await putRef(o.cars);data.redraw();const d=$('#dlg');if(d.open)d.close();d.className='edit';d.setAttribute('aria-label',T('النتيجة','Result'));const cat=(h,L)=>L.length?`<details class="panel"><summary><b>${h} (${L.length})</b></summary><ul>${L.join('')}</ul></details>`:'';
  d.innerHTML=`<div class="dh"><b>📚 ${T('بيع السيارات كمرجع','Car sales for reference')}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><p>✅ ${T(`انضاف البيع لـ${r.ok} سيارة.`,`Sales added to ${r.ok} cars.`)} ${NOTE()}.</p>${cat('❔ '+T('ما لقيتها بسياراتك','Not found in your cars'),r.miss.filter(x=>x.why==='none').map(x=>`<li>${carN(x.c)}</li>`))}${cat('⚠️ '+T('رقمها مكرر، بدها قرارك','Repeated number, needs your decision'),r.miss.filter(x=>x.why==='many').map(x=>`<li>${carN(x.c)}</li>`))}${cat('↔ '+T('سعر البيع المسجّل عندك مختلف (ما تغيّر)','Recorded sale price differs (not changed)'),r.diff.map(([c,v])=>`<li><a href="#/shop/cars/${esc(c.id)}">${esc(c.name)}</a>: ${esc(mm(c.sold))} ↔ ${esc(mm(v))}</li>`))}`;
  d.showModal()}
/* الشحن والتخليص لكل كونتينر مقسوم بالتساوي على سياراته. بينحسب وقت العرض وما بينكتب.
   من الحركات: «مصاريف الحاويات» و«شحن للإمارات» بس. الشراء والنقل والعمولات داخلين بكلفة السيارة، فما بينحسبوا مرتين. */
const SHIP=new Set(['cexp','uship']);let SM=null;
export function ships(){if(SM)return SM;const M=new Map(),G=k=>M.get(k)||M.set(k,{n:0,t:0,c:'',src:''}).get(k);
  for(const r of live())if(r.cont)G(r.cont).n++;
  for(const x of data.list('shop'))if(!x._del&&x.type==='out'&&x.cont&&SHIP.has(x.cout)&&x.amount?.n){const g=G(x.cont);if(g.c&&g.c!==x.amount.c)continue;g.c=x.amount.c;g.t+=x.amount.n;g.src='mv'}
  for(const c of data.list('scont'))if(!c._del&&c.shp?.n){const g=G(c.code);g.t=c.shp.n;g.c=c.shp.c;g.src='man'}
  for(const g of M.values())g.each=g.n?Math.round(g.t/g.n):0;SM=M;queueMicrotask(()=>{SM=null});return M}
export const shipOf=r=>{const g=r.cont&&ships().get(r.cont);return g?.each?{n:g.each,c:g.c}:null};
/* بيع مرجعي − كلفة − حصة الشحن */
export const net=r=>{if(!r.rst?.n||r.cost?.c!==r.rst.c)return null;const s=shipOf(r);return {n:r.rst.n-r.cost.n-(s?.c===r.rst.c?s.n:0),c:r.rst.c,ship:s?.c===r.rst.c}};
/* مجموع كل كونتينر */
export function contRef(){const G=new Map();for(const r of live()){const k=r.cont||'—',g=G.get(k)||G.set(k,{n:0,s:0,e:0,o:0,k:0,h:0}).get(k);g.n++;if(r.rst?.n){g.s++;if(r.cost?.c===r.rst.c)g.k+=r.cost.n;const h=shipOf(r);if(h?.c===r.rst.c)g.h+=h.n;g.c=r.rst.c;g.e+=r.rse?.n||0;g.o+=r.rso?.n||0}}
  const L=[...G].filter(([,g])=>g.s).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}));if(!L.length)return '';const N=(n,c)=>`<td class="num">${n?esc(moneyText({n,c})+' '+c):'—'}</td>`,Z=L.reduce((z,[,g])=>({n:z.n+g.n,s:z.s+g.s,e:z.e+g.e,o:z.o+g.o,k:z.k+g.k,h:z.h+g.h,c:g.c}),{n:0,s:0,e:0,o:0,k:0,h:0}),SC=new Map(data.list('scont').filter(c=>!c._del).map(c=>[c.code,c.id])),no=L.filter(([k,g])=>!g.h&&SC.has(k)).length;
  const row=(k,g)=>`<td>${SC.has(k)?`<a href="${KINDS.scont.home}/${esc(SC.get(k))}">${esc(k)}</a>`:esc(k)}</td><td class="num">${g.n}</td>${N(g.e,g.c)}${N(g.o,g.c)}${N(g.e+g.o,g.c)}${N(g.k,g.c)}${N(g.h,g.c)}${N(g.k&&g.e+g.o-g.k-g.h,g.c)}<td class="num">${g.n-g.s||'—'}</td>`;
  return `<details class="panel carref"><summary><b>📚 ${T('بيع السيارات حسب الكونتينر','Car sales by container')}</b> <small class="mut">${NOTE()}</small></summary><div class="tw"><table class="stmt"><thead><tr><th>${T('الكونتينر','Container')}</th><th class="num">${T('سيارات','Cars')}</th><th class="num">${T('الماكينات','Engines')}</th><th class="num">${T('باقي القطع','Other parts')}</th><th class="num">${T('مجموع البيع','Total sold')}</th><th class="num">${T('كلفة المباعة','Cost of sold')}</th><th class="num">${T('حصتها من الشحن والتخليص','Their shipping share')}</th><th class="num">${T('الفرق','Difference')}</th><th class="num">${T('بلا بيع مسجّل','No sale recorded')}</th></tr></thead><tbody>${L.map(([k,g])=>`<tr>${row(k,g)}</tr>`).join('')}</tbody><tfoot><tr>${row(T('المجموع','Total'),Z)}</tr></tfoot></table></div><p class="mut">${T('الفرق = البيع − كلفة السيارات المباعة − حصتها من شحن وتخليص الكونتينر (مقسوم بالتساوي على كل سياراته).','Difference = sales − cost of the sold cars − their equal share of the container shipping.')}${no?' ⚠️ '+T(`${no} كونتينر بلا شحن مسجّل، ففرقه قبل الشحن: افتح الكونتينر واكتب مجموع شحنه.`,`${no} containers have no shipping recorded, so their difference is before shipping: open one and enter its total.`):''}</p></details>`}
/* الجدول الجديد: عمودين مرجعيين بعد سعر البيع، بس إذا في بيانات */
const x0=KINDS.scar.xcols;KINDS.scar.xmax=11;KINDS.scar.xcols=()=>{const C=x0();if(!live().some(r=>r.rst))return C;const i=C.findIndex(c=>c.last);C.splice(i<0?C.length:i,0,{l:T('بيع الماكينة (مرجع)','Engine sale (ref.)'),m:r=>r.rse||null,n:1},{l:T('مجموع البيع (مرجع)','Total sale (ref.)'),m:r=>r.rst||null,n:1});return C};
/* الخلاصة: إذا ما في سعر بيع أساسي، الفرق من البيع المرجعي */
const b0=KINDS.scar.badge;KINDS.scar.badge=r=>{const x=r.sold?.n?null:net(r);return x?'📚 '+(mm(x)||'0'):b0(r)};
KINDS.scar.top=r=>{const g=r.cont&&ships().get(r.cont),s=shipOf(r),x=net(r);if(!s&&!x)return '';const B=(l,v,c='')=>`<div><small>${l}</small><b dir="ltr" class="${c}">${esc(v)}</b></div>`;return `<section class="panel"><h3>📚 ${T('حساب السيارة كمرجع','Car result for reference')}</h3><div class="k kpis">${r.rst?.n?B(T('مجموع البيع','Total sale'),mm(r.rst)):''}${r.cost?.n?B(T('الكلفة','Cost'),mm(r.cost)):''}${s?B(T(`حصتها من الشحن (${g.n} سيارة)`,`Shipping share (${g.n} cars)`),mm(s)):''}${x?B(x.ship?T('الفرق','Difference'):T('الفرق قبل الشحن','Difference before shipping'),mm(x)||'0',x.n<0?'neg':'pos'):''}</div><p class="mut">${NOTE()}.</p></section>`};
KINDS.scont.top=c=>{const g=ships().get(c.code);if(!g?.n)return '';return `<p class="info">🚢 ${g.t?T(`الشحن والتخليص ${mm({n:g.t,c:g.c})} على ${g.n} سيارة = ${mm({n:g.each,c:g.c})} لكل سيارة`,`Shipping ${mm({n:g.t,c:g.c})} over ${g.n} cars = ${mm({n:g.each,c:g.c})} each`)+' · '+(g.src==='man'?T('المبلغ اللي كتبته','the amount you entered'):T('من حركات المحل','from shop moves')):T(`ما في شحن مسجّل لهالكونتينر (${g.n} سيارة). اكبس «تعديل» واكتب مجموع شحنه وتخليصه.`,`No shipping recorded for this container (${g.n} cars). Press Edit and enter the total.`)} · ${NOTE()}</p>`};
const h0=KINDS.scont.head;KINDS.scont.head=()=>(h0?h0():'')+contRef();
/* الشاشة القديمة: سطر صغير تحت البيع بنفس سطر السيارة */
let wrapped=false;
export function oldRows(h){const M=new Map(live().filter(r=>r.rst).map(r=>[String(r.oid||'').replace(/^life:sc:/,''),r]));if(!M.size)return h;const d=document.createElement('template');d.innerHTML=h;
  for(const td of d.content.querySelectorAll('td.shph')){const a=[...td.attributes].find(a=>/^data-x\d+_0$/.test(a.name)),r=a&&M.get(a.value);if(!r)continue;const c=td.parentElement.lastElementChild,s=document.createElement('div');s.className='carref';s.title=NOTE();s.textContent=`📚 ${T('بيع','Sold')} ${mm(r.rst)}${r.rse?.n&&r.rse.n!==r.rst.n?` · 🔧 ${mm(r.rse)}`:r.rse?.n?' 🔧':''}`;const x=net(r);if(x)s.textContent+=` · ${x.ship?T('الفرق','Diff.'):T('الفرق قبل الشحن','Diff. before shipping')} ${mm(x)||'0'}`;c.append(s)}
  return d.innerHTML}
const t0=LGTOP.shop;LGTOP.shop=()=>{if(!wrapped&&LR.shop){wrapped=true;const f=LR.shop;LR.shop=(...a)=>{const h=f(...a);return ['cars','cont'].includes(ST.shTab)?oldRows(h):h}}return (t0?.()||'')+(ST.shTab==='cont'||ST.shTab==='cars'?contRef():'')};
