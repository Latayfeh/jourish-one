/* كبسة على سطر بأي تقرير: شباك فيه السجل، مع تعديل وحذف، والرجعة لنفس التقرير.
   الدفعة المسجّلة بأكثر من مكان (كشف، مصروف، حركة) بتطلع كلها، لأن حذف وحدة بس ما بيكفي. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,moneyText} from './fields.js';
import {noOf} from './supbal.js';
import {mates} from './bnum.js';
import {editBack} from './form.js';
import {recShut} from './money.js';
import {park,redrawRep} from './repwin.js';
import {prefs} from './prefs.js';
import {pick,t} from './i18n.js';
import {esc,actions} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,PAPER='#paper,#rep .paper';
/* رابط سجل من عنوانه: أطول قسم بيطابق */
function recOf(h){const i=h.lastIndexOf('/'),home=h.slice(0,i),id=decodeURIComponent(h.slice(i+1));for(const k in KINDS)if(KINDS[k].home===home&&KINDS[k].sections&&k!=='person'&&k!=='acct'){const r=data.get(k,id);if(r&&!r._del)return [k,r]}return null}
const hrefRec=a=>{const h=a?.getAttribute('href')||'';return h.startsWith('#/')?recOf(h):null};
const rowRec=tr=>{for(const a of tr?.querySelectorAll('a[href^="#/"]')||[]){const x=hrefRec(a);if(x)return x}return null};
const D=()=>{let d=document.getElementById('rpr');if(!d){d=document.createElement('dialog');d.id='rpr';d.className='ask rpr';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}return d};
export const closeRec=()=>{const d=document.getElementById('rpr');if(d?.open)d.close()};
addEventListener('hashchange',closeRec);
const mon=r=>['amount','paid','owed','disc','sent'].map(f=>r[f]).filter(m=>m?.n&&m.c).map(m=>moneyText(m)+' '+m.c)[0]||'';
export function openRec(k,r){
  const L=mates(k,r),d=D();
  d.setAttribute('aria-label',T('سطر التقرير','Report line'));
  d.innerHTML=`<h2>✏️ ${T('شو بدك تعمل بهالسطر؟','What to do with this line?')}</h2>${L.length>1?`<p class="mut">${T(`نفس الدفعة مسجّلة بـ${L.length} أماكن. لتحذفها نهائياً احذفها من كلهم، وابدأ من فوق.`,`This payment is recorded in ${L.length} places. To remove it fully, delete each, starting from the top.`)}</p>`:''}
  ${L.map(([c,x])=>{const n=c==='tx'?x.nn:noOf(x),shut=recShut(c,x.id),v=esc(c+'/'+x.id);return `<div class="rpi"><div><b>${KINDS[c].icon} ${esc(pick(KINDS[c].one))}</b>${n?` <span class="nnb" dir="ltr">${esc(n)}</span>`:''}<br><span>${esc(x.date?dateText(x.date):'')} ${mon(x)?'· <b dir="ltr">'+esc(mon(x))+'</b>':''}</span><br><small class="mut">${esc(String(x.memo||titleOf(c,x)).slice(0,140))}</small></div>${shut?`<p class="late">🔒 ${esc(t('mLocked'))}</p>`:`<div class="row start"><button class="btn sm p" data-act="rrEdit" data-v="${v}">✏️ ${esc(t('edit'))}</button><button class="btn sm" data-act="rrDel" data-v="${v}">🗑 ${esc(t('del'))}</button></div>`}</div>`}).join('')}
  <div class="row"><button class="btn" data-act="rrShut">${T('إغلاق','Close')}</button></div>`;
  if(!d.open)d.showModal()}
const cut=v=>{const i=v.indexOf('/');return [v.slice(0,i),v.slice(i+1)]};
actions.rrShut=closeRec;
actions.rrEdit=v=>{const [k,id]=cut(v);closeRec();park(KINDS[k].home+'/'+id+'/edit');editBack(k,id)};
actions.rrDel=async v=>{const [k,id]=cut(v),r=data.get(k,id),rest=mates(k,r).filter(([,x])=>x.id!==id);closeRec();await actions.rDelL(v);if(!data.get(k,id)?._del&&!data.get(k,id)?._arc)return;data.redraw();redrawRep();if(rest.length)openRec(...rest[0])};
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button||!e.target.closest?.(PAPER)||getSelection()?.toString())return;
  const a=e.target.closest('a,button,input,select,textarea,label,summary');if(a&&a.tagName!=='A')return;if(a?.dataset.act)return;
  const x=a?hrefRec(a):rowRec(e.target.closest('tr'));if(!x)return;e.preventDefault();e.stopPropagation();openRec(...x)},true);
