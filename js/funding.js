/* تمويل البناء: المصاري اللي وصلت لحسابات الحبايل وعُهدها عشان البناء مش دخل، هي مصاري صاحب البناء انتقلت من جيب لجيب.
   كانت تطلع «دخل» بالتقارير لأن القديم بيسجّلها قبض. هون منميّزها، ومنقترح الصرف اللي طلعت منه بالموقع الثاني حتى يصيروا تحويل واحد. */
import {KINDS} from './kinds.js';
import {isShut} from './money.js';
import * as data from './data.js';
import {moneyText,dateText,titleOf} from './fields.js';
import {convert} from './fx.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {esc,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del),B='project-build',days=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))/864e5;
const raw=x=>x.type==='in'&&x.project===B&&!x.lease&&!x.item&&!x.prop&&!x.inc&&!!x.amount?.n;
/* إيجار محلات الحبايل داخل بالعهدة أو البنك: بيضل دخل، ومنعرفه من سجل الدفعات */
export function rentIds(){const P=live('rentp').filter(p=>p.amount?.n),S=new Set(),used=new Set();if(!P.length)return S;
  for(const x of live('tx'))if(raw(x)){const p=P.find(p=>!used.has(p.id)&&(p.tx===x.id||p.amount.n===x.amount.n&&p.amount.c===x.amount.c&&days(p.date,x.date)<=3));if(p){used.add(p.id);S.add(x.id)}}return S}
/* دالة بتجاوب: هالحركة تمويل؟ (بتنبنى مرة لكل تقرير) */
export function funding(){const R=rentIds();return x=>raw(x)&&!R.has(x.id)}
/* اقتراح: صرف من حساب ثاني بنفس الأيام ونفس القيمة تقريباً = نفس التحويل */
export function twins(L){
  const O=live('tx').filter(x=>x.type==='out'&&x.amount?.n&&x.from&&!x.lease&&!x.car&&!x.trip&&!String(x.oid||'').startsWith('home')),C=[],M=new Map(),used=new Set();
  for(const x of L)for(const o of O){const d=days(o.date,x.date);if(d>5||o.from===x.to)continue;const v=convert(o.amount.n,o.amount.c,x.amount.c,x.date);if(!v)continue;const p=Math.abs(v-x.amount.n)/x.amount.n;if(p<=.03)C.push([p*100+d,x,o])}
  for(const [,x,o] of C.sort((a,b)=>a[0]-b[0]))if(!M.has(x.id)&&!used.has(o.id)){M.set(x.id,o);used.add(o.id)}
  return M}
const mt=m=>moneyText(m)+' '+m.c,ac=i=>i&&data.get('acct',i)?titleOf('acct',data.get('acct',i)):'';
let TW=new Map();
export function fundBox(L,total){
  if(!L.length)return '';TW=twins(L);const S=[...L].sort((a,b)=>(b.date||'').localeCompare(a.date||'')),u=x=>KINDS.tx.home+'/'+esc(x.id);
  return `<section class="panel" id="fund"><h2>🧱 ${T('تمويل البناء (مش دخل)','Building funding (not income)')} <span class="badge">${total}</span></h2><p class="mut">${T('مصاري وصلت لحسابات البناء وعُهده. هي مصاريك وانتقلت، فما بتنحسب دخل.','Money moved into the building accounts. It is your own money, so it is not income.')}</p>
   ${TW.size?`<p class="info">${T(`في ${TW.size} منها لقينا إلها صرف بنفس الأيام ونفس القيمة تقريباً. إذا هي نفس المصاري، فهي محسوبة كمان مصروف بالغلط. اربطهم وبيصيروا تحويل واحد.`,`${TW.size} match an expense of about the same value and days. If they are the same money, link them as one transfer.`)} <button class="btn sm np" data-act="fdAll">🔗 ${T('اربطهم كلهم','Link all')} (${TW.size})</button></p>`:''}
   <div class="tw"><table class="stmt"><thead><tr><th>${t('shDt')}</th><th>${T('البيان','Details')}</th><th class="num">${t('shAmt')}</th><th class="np"></th></tr></thead><tbody>${S.slice(0,300).map(x=>{const o=TW.get(x.id);return `<tr><td><a href="${u(x)}">${esc(dateText(x.date))}</a></td><td>${esc([ac(x.to),x.memo].filter(Boolean).join(' · '))}${o?`<br><small>↔ <a href="${u(o)}">${esc([dateText(o.date),ac(o.from),mt(o.amount),o.memo].filter(Boolean).join(' · '))}</a></small>`:''}</td><td class="num" dir="ltr">${esc(mt(x.amount))}</td><td class="np">${o?`<button class="btn sm p" data-act="fdLink" data-v="${esc(x.id)}">🔗 ${T('نفس المصاري','Same money')}</button> `:''}<button class="btn sm" data-act="fdInc" data-v="${esc(x.id)}">💰 ${T('لأ، دخل فعلي','It is income')}</button></td></tr>`}).join('')}</tbody></table></div></section>`}
/* صرف + قبض = تحويل واحد. الأرصدة ما بتتغيّر، ورقم القديم بيضل محفوظ حتى الاستيراد ما يرجّعه */
async function link(P0){const P=P0.filter(p=>!p.some(x=>isShut(x.date))),W=[],UN=[];if(!P.length)return toast(t('mLocked'));
  for(const [x,o] of P){const f={type:'move',to:x.to,project:B,got:o.amount.c===x.amount.c&&o.amount.n===x.amount.n?null:x.amount,memo:[...new Set([o.memo,x.memo].filter(Boolean))].join(' · '),oids:[...(o.oids||[]),...(x.oid?[x.oid]:[]),...(x.oids||[])]};
    UN.push(['tx',x.id,{_del:false,mergedInto:''}],['tx',o.id,{type:'out',to:'',project:o.project||'',got:o.got||null,memo:o.memo||'',oids:o.oids||[]}]);W.push(['tx',o.id,f],['tx',x.id,{_del:true,mergedInto:o.id}]);
    for(const k of ['remit','rentp','cost','jd'])for(const r of data.list(k))if(r.tx===x.id){W.push([k,r.id,{tx:o.id}]);UN.push([k,r.id,{tx:x.id}])}}
  await data.saveAll(W);toast(T(`✓ ${P.length} صاروا تحويل، والأرصدة زي ما هي`,`✓ ${P.length} linked; balances unchanged`),{label:t('undo'),fn:async()=>{await data.saveAll(UN);data.redraw()}});data.redraw()}
actions.fdLink=v=>{const x=data.get('tx',v),o=TW.get(v);if(x&&o)return link([[x,o]])};
actions.fdAll=async()=>{const P=[...TW].map(([i,o])=>[data.get('tx',i),o]);if(P.length&&await ask(T(`رح ينربط ${P.length} قبض مع الصرف المقابل إله، وكل اثنين بيصيروا تحويل واحد. شوف الجدول قبل. أكمل؟`,`${P.length} pairs become transfers. Continue?`),T('اربطهم','Link'),t('cancel')))return link(P)};
actions.fdInc=async v=>{if(isShut(data.get('tx',v)?.date))return toast(t('mLocked'));await data.save('tx',v,{inc:true});toast(T('✓ انحسبت دخل','✓ Counted as income'),{label:t('undo'),fn:async()=>{await data.save('tx',v,{inc:false});data.redraw()}});data.redraw()};
