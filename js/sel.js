/* التعليم على السطور بكل القوائم: تعليم الكل، إزالة التعليم، أرشفة أو حذف المعلّم مرة وحدة.
   المحذوف بيروح على المحذوفات، واللي عليه حركات أو بشهر مقفول بيضل مكانه. */
import * as data from './data.js';
import {recShut} from './money.js';
import {titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {esc,toast,ask,actions,changes,chime,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='ar'?a:e,S={},ids={},of=k=>S[k]||(S[k]=new Set());
viewObj(S);
/* اللي معلّم وظاهر بالقائمة هلأ بس: الفلتر بيخبّي سطر فما بينحذف بالغلط */
const on=k=>(ids[k]||[]).filter(id=>of(k).has(id));
export const ck=(k,id)=>`<input type="checkbox" class="sck np" data-change="selOne" data-k="${k}" data-id="${esc(id)}" ${of(k).has(id)?'checked':''} aria-label="${esc(T('علّم','Select')+' '+titleOf(k,data.get(k,id)))}">`;
/* أزرار زيادة على المعلّم، كل نوع بيضيف تبعته */
export const EXTRA={},chosen=k=>on(k),unpick=k=>of(k).clear();
const inner=k=>{const n=on(k).length,all=(ids[k]||[]).length;
  return `<label class="scka"><input type="checkbox" class="sck" data-change="selAll" data-k="${k}" ${n&&n===all?'checked':''}> ${T('تعليم الكل','Select all')} (${all})</label>${n?`<b>${T('معلّم: ','Selected: ')+n}</b><button class="btn sm" data-act="selNone" data-v="${k}">✕ ${T('إزالة التعليم','Clear selection')}</button>${EXTRA[k]?.()||''}<button class="btn sm" data-act="selArc" data-v="${k}">🗄️ ${T('أرشفة المعلّم','Archive selected')}</button><button class="btn sm sdel" data-act="selDel" data-v="${k}">🗑 ${T('حذف المعلّم','Delete selected')} (${n})</button>`:''}`};
export const selBar=(k,L)=>{ids[k]=L;return L.length?`<div class="selb np" data-selb="${k}">${inner(k)}</div>`:''};
const paint=k=>{document.querySelectorAll(`[data-selb="${k}"]`).forEach(e=>e.innerHTML=inner(k));document.querySelectorAll(`.sck[data-k="${k}"][data-id]`).forEach(e=>e.checked=of(k).has(e.dataset.id))};
changes.selOne=i=>{const s=of(i.dataset.k);i.checked?s.add(i.dataset.id):s.delete(i.dataset.id);paint(i.dataset.k)};
changes.selAll=i=>{const k=i.dataset.k;if(i.checked)ids[k].forEach(id=>of(k).add(id));else of(k).clear();paint(k)};
actions.selNone=k=>{of(k).clear();paint(k)};
const put=async(k,L,f,back,msg)=>{await data.saveAll(L.map(id=>[k,id,f]));of(k).clear();chime(1);data.redraw();toast(msg,{label:t('undo'),fn:()=>data.saveAll(L.map(id=>[k,id,back])).then(()=>data.redraw())})};
const run=f=>async k=>{try{await f(k)}catch(e){console.error(e);toast(t('saveFail'))}};
actions.selDel=run(async k=>{const A=on(k),U=data.uses(),L=A.filter(id=>!U.get(id)&&!recShut(k,id)),x=A.length-L.length;if(!A.length)return;
  if(!L.length)return toast(T('كل المعلّم عليه حركات أو بشهر مقفول، فما بينحذف.','Everything selected is in use or in a closed month.'));
  if(!await ask(T(`حذف ${L.length} سجل؟ بيروحوا على المحذوفات وبتقدر ترجّعهم.`,`Delete ${L.length} records? They go to Deleted and can be restored.`)+(x?' '+T(`${x} بيضلوا لأنه عليهم حركات أو بشهر مقفول.`,`${x} stay because they are in use or in a closed month.`):''),'🗑 '+t('del'),t('cancel')))return;
  await put(k,L,{_del:true},{_del:false},T('انحذف: ','Deleted: ')+L.length)});
actions.selArc=run(async k=>{const A=on(k).filter(id=>!data.get(k,id)?._arc),L=A.filter(id=>!recShut(k,id));if(A.length&&!L.length)return toast(t('mLocked'));if(!L.length)return toast(T('المعلّم كله مؤرشف','All selected are already archived'));
  if(!await ask(T(`أرشفة ${L.length} سجل؟`,`Archive ${L.length} records?`)+(A.length>L.length?' '+T(`${A.length-L.length} بشهر مقفول وبيضلوا مكانهم.`,`${A.length-L.length} in a closed month stay.`):''),'🗄️ '+t('archive'),t('cancel')))return;await put(k,L,{_arc:true},{_arc:false},T('تأرشف: ','Archived: ')+L.length)});
