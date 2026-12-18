/* التعليم والحذف الجماعي جوّا الشاشات المنقولة من القديم (الوثائق والأشخاص عندهم تعليمهم أصلاً).
   بعد كل رسم: منعرف كل سطر أو بطاقة من رقم سجلها، ومنحط جنبها مربع، وفوق القائمة شريط تعليم الكل / إزالة / حذف.
   اللي مربوط بحركات أو بحصص بيضل مكانه، وفي تراجع بعد الحذف. */
import {S,ST,save,render} from './lg_shim.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {esc,ask,toast,actions,changes,chime} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,SEL=new Set();let key='',IDS=[];
const arr=(o,k)=>Array.isArray(o?.[k])?o[k]:[];
/* أي قوائم بتنحذف من كل شاشة: [الاسم، القائمة، مين بيمنع الحذف، شو بينفك معه] */
function lists(){
  const h=location.hash,sh=S.shop||{},her=S.her||{},w=S.will||{},has=(L,id)=>L.some(x=>Object.values(x).includes(id));
  if(/^#\/shop/.test(h)){const tx=['tx',sh,'tx',null,id=>arr(sh,'bank').forEach(b=>{if(b.x===id)delete b.x})],used=id=>has(arr(sh,'tx'),id)||has(arr(sh,'cars'),id);
    const M={cars:['cars',sh,'cars',used],emp:['emp',sh,'emp',used],pt:['pt',sh,'pt',used],cont:['cont',sh,'cont',used],usAs:['usAs',sh,'usAs']},tab=ST.shTab;
    return [...({cars:[M.cars],emp:[M.emp],pt:[M.pt],cont:[M.cont,M.cars],usa:[M.usAs]}[tab]||[]),tx]}
  if(/^#\/property\/(h|inherit)/.test(h))return [['lands',her,'lands'],['deeds',her,'deeds'],['fam',her,'fam',(id,r)=>!!r.short&&(arr(her,'lands').some(l=>Object.values(l).includes(r.short))||arr(her,'deeds').some(d=>d.holder===r.short))],['extra',her,'extra']];
  if(/^#\/property\/cars/.test(h))return ST.car?[]:[['cars',S,'cars',null,id=>arr(S,'tx').forEach(x=>{if(x.car===id)delete x.car})]];
  if(/^#\/people\/deaths/.test(h))return [['mort',S,'mort']];
  if(/^#\/docs\/will/.test(h))return {heirs:ST.wlHv?[]:[['heirs',w,'heirs',null,id=>arr(w,'assets').forEach(a=>{if(a.own)delete a.own[id]})]],assets:[['assets',w,'assets']],conds:[['conds',w,'conds']]}[ST.wlTab]||[];
  return []}
const idsOf=e=>[e,...e.querySelectorAll('*')].flatMap(x=>Object.entries(x.dataset).filter(([k])=>/^x\d+_0$/.test(k)).map(x=>x[1]));
const on=()=>IDS.filter(k=>SEL.has(k));
const inner=()=>{const n=on().length;return `<label class="scka"><input type="checkbox" class="sck" data-change="lgAll" ${n&&n===IDS.length?'checked':''}> ${T('تعليم الكل','Select all')} (${IDS.length})</label>${n?`<b>${T('معلّم: ','Selected: ')+n}</b><button type="button" class="btn sm sec" data-act="lgNone">✕ ${T('إزالة التعليم','Clear selection')}</button><button type="button" class="btn sm sdel" data-act="lgDel">🗑 ${T('حذف المعلّم','Delete selected')} (${n})</button>`:''}`};
function paint(){const b=document.getElementById('lgselb');if(b)b.innerHTML=inner();for(const c of document.querySelectorAll('#lgpage .lgck')){c.checked=SEL.has(c.dataset.k);c.closest('tr,article,.wla')?.classList.toggle('lgon',c.checked)}}
function dress(){const pg=document.getElementById('lgpage');if(!pg||pg.querySelector('.lgck,.hlock'))return;const L=lists();if(!L.length)return;
  const k=location.hash+'|'+(ST.shTab||'')+(ST.wlTab||'');if(k!==key){key=k;SEL.clear()}
  IDS=[];let first=null;const B=L.map(x=>[x[0],new Set(arr(x[1],x[2]).map(r=>String(r.id)))]),tb=new Set();
  for(const e of pg.querySelectorAll('tbody tr,article:not(.paper),.wla')){if(e.closest('.paper')||e.querySelector('input.sel'))continue;const ids=idsOf(e);let hit='';
    for(const [n,s] of B){const id=ids.find(i=>s.has(i));if(id!==undefined){hit=n+'|'+id;break}}if(!hit)continue;
    first||=e;if(!IDS.includes(hit))IDS.push(hit);const c=`<input type="checkbox" class="sck lgck" data-k="${esc(hit)}" data-change="lgOne" aria-label="${esc(T('علّم','Select'))}">`;
    if(e.matches('tr')){tb.add(e.closest('table'));e.insertAdjacentHTML('afterbegin',`<td class="lgckc np">${c}</td>`)}else{e.classList.add('lgcard');e.insertAdjacentHTML('afterbegin',`<span class="lgckb np">${c}</span>`)}}
  for(const x of tb)for(const r of x.rows)if(!r.querySelector('.lgckc'))r.insertAdjacentHTML('afterbegin',r.closest('thead')?'<th class="lgckc np"></th>':'<td class="lgckc np"></td>');
  if(!first)return;const at=first.closest('.tw')||first.parentElement;at.insertAdjacentHTML('beforebegin','<div class="selb np" id="lgselb"></div>');paint()}
changes.lgOne=i=>{i.checked?SEL.add(i.dataset.k):SEL.delete(i.dataset.k);paint()};
changes.lgAll=i=>{i.checked?IDS.forEach(k=>SEL.add(k)):SEL.clear();paint()};
actions.lgNone=()=>{SEL.clear();paint()};
actions.lgDel=async()=>{const A=on(),L=new Map(lists().map(x=>[x[0],x]));if(!A.length)return;
  const W=A.map(k=>{const i=k.indexOf('|'),x=L.get(k.slice(0,i)),id=k.slice(i+1),r=x&&arr(x[1],x[2]).find(r=>String(r.id)===id);return {x,id,r}}).filter(o=>o.r),ok=W.filter(o=>!o.x[3]?.(o.r.id,o.r)),no=W.length-ok.length;
  if(!ok.length)return toast(T('كل المعلّم مربوط بحركات أو حصص، فما بينحذف.','Everything selected is linked to moves or shares, so it stays.'));
  if(!await ask(T(`حذف ${ok.length} سجل من هالشاشة؟ بتقدر تتراجع مباشرة بعدها.`,`Delete ${ok.length} records from this screen? You can undo right after.`)+(no?' '+T(`${no} بيضلوا لأنهم مربوطين.`,`${no} stay because they are linked.`):''),'🗑 '+t('del'),t('cancel')))return;
  const tops=[...new Set(['shop','her','will','cars','mort','tx'])].filter(k=>S[k]!==undefined),snap=tops.map(k=>[k,JSON.stringify(S[k])]);
  for(const {x,id,r} of ok){const a=x[1][x[2]],i=a.indexOf(r);if(i>=0)a.splice(i,1);x[4]?.(r.id)}
  SEL.clear();save();render();chime(1);toast(T('انحذف: ','Deleted: ')+ok.length,{label:t('undo'),fn:()=>{for(const [k,j] of snap)S[k]=JSON.parse(j);save();render()}})};
/* الكبسة على المربع ما لازم تفتح السطر: القديم بيسمع على document، فمنمسكها قبله */
addEventListener('click',e=>{const c=e.target.closest?.('.lgckc,.lgckb');if(!c)return;e.stopPropagation();if(!e.target.matches('input')){const i=c.querySelector('input');if(i){i.checked=!i.checked;changes.lgOne(i)}}},true);
new MutationObserver(()=>{try{dress()}catch(x){console.warn('lgsel',x)}}).observe(document.getElementById('main'),{childList:true,subtree:true});
