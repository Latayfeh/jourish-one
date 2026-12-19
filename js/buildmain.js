/* صفحة البناء الرئيسية بنفس ترتيب صفحة المحل: أزرار سريعة، تبويبات، مربعات أرقام. كل الأرقام من نفس سجلات الأقسام */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {kids} from './build.js';
import {supBals,fixBox,stNote} from './supbal.js';
import {prefs} from './prefs.js';
import {esc,actions} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS';
const mm=(n,c=C)=>moneyText({n:Math.round(n),c})+' '+c,N=(n,c)=>`<td class="num ${n<0?'neg':''}" dir="ltr">${n?esc(mm(n,c)):''}</td>`;
const sum=L=>L.reduce((n,x)=>n+(x.amount?.c===C?x.amount.n:0),0),yr=d=>(d||'').slice(0,4);
const sec=(h,b)=>`<section class="panel"><h2>${h}</h2>${b}</section>`,none=()=>`<p class="none">${T('ما في شي لسا','Nothing yet')}</p>`;
const tab=(H,B,F='')=>B.length?`<div class="tw"><table class="stmt"><thead><tr>${H.map(([l,n])=>`<th ${n?'class="num"':''}>${l}</th>`).join('')}</tr></thead><tbody>${B.join('')}</tbody>${F?`<tfoot>${F}</tfoot>`:''}</table></div>`:none();
const a=(k,r)=>`<a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a>`,who=id=>{const p=id&&data.get('person',id);return p?a('person',p):'—'};
const group=(L,f)=>{const M=new Map();for(const x of L){const k=f(x);M.set(k,(M.get(k)||0)+(x.amount?.c===C?x.amount.n:0))}return [...M].sort((p,q)=>q[1]-p[1])};
const coins=L=>{const M=new Map();for(const x of L)if(x.amount?.n)M.set(x.amount.c,(M.get(x.amount.c)||0)+x.amount.n);return [...M].map(([c,n])=>mm(n,c)).join(' · ')||'—'};
let V='sum',Y='';
actions.bmTab=v=>{V=v;data.redraw()};actions.bmY=v=>{Y=v;data.redraw()};
const TABS=()=>[['sum','🏠',T('الملخص','Summary')],['st','🧱',T('المراحل','Stages')],['cost','💸',T('المصاريف','Costs')],['who','👷',T('المعلمين والموردين','Contractors')],['deal','🤝',T('الاتفاقيات','Agreements')],['mat','📦',T('المواد','Materials')],['land','🌱',T('ثمن الأرض','Land price')]];
const state=s=>s.gen?'📂':!s.from?'⏳':s.to?'✅':'🟠';
function rowsSt(){const S=live('stage'),K=live('cost'),ids=new Set(S.map(s=>s.id));
  return S.filter(s=>!ids.has(s.parent)).map(s=>{const I=new Set(kids(s.id)),n=sum(K.filter(c=>I.has(c.stage)));return {s,n,b:s.budget?.c===C?s.budget.n:0}})}
const owed=supBals;
const pct=(n,t)=>t?Math.round(n/t*100)+'%':'';
const bar=(n,t)=>`<svg class="bmb" width="90" height="8" aria-hidden="true"><rect class="t" width="90" height="8" rx="4"/><rect class="${t&&n>t?'o':'v'}" width="${t?Math.min(90,Math.max(2,n/t*90)).toFixed(0):0}" height="8" rx="4"/></svg>`;
const R={
  sum(){const K=live('cost'),Tt=sum(K),W=rowsSt(),O=owed().filter(x=>x.l>0).slice(0,8),YS=group(K,x=>yr(x.date)||'—').sort((p,q)=>p[0].localeCompare(q[0]));
    return sec('🧱 '+T('المصروف على كل مرحلة','Spent per stage'),tab([[T('المرحلة','Stage')],[T('المصروف','Spent'),1],['%',1],[T('من المقدّر','Of budget')]],W.filter(x=>x.n||x.b).sort((p,q)=>q.n-p.n).map(x=>`<tr><td>${state(x.s)} ${a('stage',x.s)}</td>${N(x.n)}<td class="num">${pct(x.n,Tt)}</td><td>${x.b?bar(x.n,x.b)+' '+pct(x.n,x.b):''}</td></tr>`)))+
    sec('📅 '+T('سنة بسنة','By year'),tab([[T('السنة','Year')],[T('المصروف','Spent'),1],['%',1]],YS.map(([y,n])=>`<tr><td>${esc(y)}</td>${N(n)}<td class="num">${pct(n,Tt)}</td></tr>`),`<tr><th>${T('المجموع','Total')}</th>${N(Tt)}<td></td></tr>`))+
    sec('🧾 '+T('أكبر البنود','Top items'),tab([[T('البند','Item')],[T('المبلغ','Amount'),1],['%',1]],group(K,x=>x.item||'—').slice(0,10).map(([i,n])=>`<tr><td>${esc(i)}</td>${N(n)}<td class="num">${pct(n,Tt)}</td></tr>`)))+
    (O.length?sec('👷 '+T('باقي إلهم','Still owed'),tab([[T('المعلم أو المورّد','Contractor')],[T('الباقي','Balance'),1]],O.map(x=>`<tr><td>${who(x.w)}</td>${N(x.l)}</tr>`))):'')},
  st(){const W=rowsSt();return sec('🧱 '+T('المراحل','Stages'),tab([[T('المرحلة','Stage')],[T('من','From')],[T('لـ','To')],[T('المقدّر','Budget'),1],[T('المصروف','Spent'),1],[T('الباقي','Left'),1]],W.map(x=>`<tr><td>${state(x.s)} ${a('stage',x.s)}</td><td>${x.s.from?dateText(x.s.from):''}</td><td>${x.s.to?dateText(x.s.to):''}</td>${N(x.b)}${N(x.n)}${x.b?N(x.b-x.n):'<td></td>'}</tr>`),`<tr><th colspan="3">${T('المجموع','Total')}</th>${N(W.reduce((n,x)=>n+x.b,0))}${N(W.reduce((n,x)=>n+x.n,0))}<td></td></tr>`))},
  cost(){const K=live('cost'),Ys=[...new Set(K.map(x=>yr(x.date)).filter(Boolean))].sort().reverse(),cy=Ys.includes(Y)?Y:'',L=K.filter(x=>!cy||yr(x.date)===cy).sort((p,q)=>String(q.date||'').localeCompare(String(p.date||''))),S=L.slice(0,300);
    return `<div class="seg np">${[['',T('الكل','All')],...Ys.map(y=>[y,y])].map(([v,l])=>`<button data-act="bmY" data-v="${v}" aria-pressed="${cy===v}">${l}</button>`).join('')}</div>`+sec(`💸 ${T('المصاريف','Costs')}: <bdi>${esc(mm(sum(L)))}</bdi> (${L.length})`,tab([[T('التاريخ','Date')],[T('المرحلة','Stage')],[T('البند','Item')],[T('لمين','Paid to')],[T('المبلغ','Amount'),1]],S.map(x=>{const s=data.get('stage',x.stage);return `<tr><td><a href="${KINDS.cost.home}/${esc(x.id)}">${x.date?dateText(x.date):'—'}</a></td><td>${s?esc(titleOf('stage',s)):'—'}</td><td>${esc(x.item||x.memo||'')}</td><td>${x.who?who(x.who):''}</td>${N(x.amount?.n||0,x.amount?.c)}</tr>`}))+(L.length>S.length?`<p class="mut">${T(`بيطلع آخر ${S.length} سطر، والمجموع لكلهم.`,`Showing the latest ${S.length}; the total covers all.`)} <a href="${KINDS.cost.home}">${T('كل القائمة','Full list')}</a></p>`:''))},
  who(){const O=owed();return fixBox()+sec('👷 '+T('كشف المعلمين والموردين','Contractor balances'),tab([[T('الاسم','Name')],[T('إله','Owed'),1],[T('دفعتله','Paid'),1],[T('الباقي','Balance'),1]],O.map(x=>`<tr><td>${who(x.w)}${x.st?'<br>'+stNote(x.st):''}</td>${N(x.o)}${N(x.d)}${N(x.l)}</tr>`),`<tr><th>${T('المجموع','Total')}</th>${N(O.reduce((n,x)=>n+x.o,0))}${N(O.reduce((n,x)=>n+x.d,0))}${N(O.reduce((n,x)=>n+x.l,0))}</tr>`))},
  deal(){const D=live('deal'),e=x=>(+x.qE||0)*(+x.pE||0)*100,c=x=>(+x.qA||0)*(+x.pA||0)*100;return sec('🤝 '+T('الاتفاقيات: المتفق عليه والفعلي','Agreements: agreed vs actual'),tab([[T('الشغل','Work')],[T('مع مين','With')],[T('المرحلة','Stage')],[T('المتفق عليه','Agreed'),1],[T('الفعلي','Actual'),1]],D.map(x=>{const s=data.get('stage',x.stage);return `<tr><td>${a('deal',x)}</td><td>${who(x.who)}</td><td>${s?esc(titleOf('stage',s)):''}</td>${N(e(x))}${N(c(x))}</tr>`}),`<tr><th colspan="3">${T('المجموع','Total')}</th>${N(D.reduce((n,x)=>n+e(x),0))}${N(D.reduce((n,x)=>n+c(x),0))}</tr>`))},
  mat(){const M=new Map();for(const x of live('mat')){const o=M.get(x.who)||{inv:0,pay:0,ret:0,rcv:0,n:0};if(x.amount?.c===C)o[x.ty||'inv']+=x.amount.n;o.n++;M.set(x.who,o)}
    return sec('📦 '+T('المواد حسب المورّد','Materials by supplier'),tab([[T('المورّد','Supplier')],[T('أسطر','Lines'),1],[T('فواتير','Invoices'),1],[T('دفعات','Payments'),1],[T('مرتجع','Returns'),1]],[...M].map(([w,o])=>`<tr><td>${who(w)}</td><td class="num">${o.n}</td>${N(o.inv)}${N(o.pay)}${N(o.ret)}</tr>`)))},
  land(){const L=live('landp').sort((p,q)=>String(q.date||'').localeCompare(String(p.date||'')));return sec(`🌱 ${T('ثمن الأرض','Land price')}: <bdi>${esc(coins(L))}</bdi>`,tab([[T('التاريخ','Date')],[T('التفاصيل','Details')],[T('مسحوب من','Paid from')],[T('المبلغ','Amount'),1]],L.map(x=>`<tr><td>${x.date?dateText(x.date):''}</td><td>${a('landp',x)}</td><td>${esc(x.src||'')}</td>${N(x.amount?.n||0,x.amount?.c)}</tr>`)))}};
const EDIT={st:'stage',cost:'cost',who:'vbill',deal:'deal',mat:'mat',land:'landp'};
export function buildBody(){const K=live('cost'),W=rowsSt(),b=W.reduce((n,x)=>n+x.b,0),sb=W.filter(x=>x.b).reduce((n,x)=>n+x.n,0),o=owed().reduce((n,x)=>n+Math.max(0,x.l),0),D=live('stage').filter(s=>!s.gen),oth=K.filter(x=>x.amount?.n&&x.amount.c!==C),ym=today().slice(0,7);
  if(!TABS().some(x=>x[0]===V))V='sum';
  const box=(l,v,v2)=>`<div ${v2?'class="main"':''}><small>${l}</small><b dir="ltr">${esc(v)}</b></div>`;
  return `<div class="row start np shq">${[['cost','💸',T('مصروف','Cost'),1],['vbill','👷',T('دفعة أو فاتورة معلم','Contractor line'),1],['stage','🧱',T('مرحلة','Stage')],['deal','🤝',T('اتفاق','Agreement')],['mat','📦',T('مواد','Materials')]].map(([k,i,l,p])=>`<a class="btn ${p?'p':''}" href="${KINDS[k].home}/new">＋ ${i} ${l}</a>`).join('')}<a class="btn" href="${KINDS.est.home}">📐 ${T('البنود التقديرية','Estimates')}</a></div>
   <div class="seg shtabs np">${TABS().map(([k,i,l])=>`<button data-act="bmTab" data-v="${k}" aria-pressed="${V===k}">${i} ${l}</button>`).join('')}</div>
   ${EDIT[V]?`<p class="np shed"><a class="btn sm" href="${KINDS[EDIT[V]].home}">✏️ ${T('افتح القائمة للتعديل والفرز','Open the list to edit and sort')}</a></p>`:''}
   ${V==='sum'?`<div class="k kpis">${box('🏗 '+T('كل المصروف','Total spent'),mm(sum(K)),1)}${box('📅 '+T('هالشهر','This month'),mm(sum(K.filter(x=>x.date?.startsWith(ym)))))}${b?box('📐 '+T('المقدّر','Budget'),mm(b))+box('➖ '+T('باقي من المقدّر','Left of budget'),mm(b-sb)):''}${box('👷 '+T('باقي للمعلمين','Owed to contractors'),mm(o))}${box('🌱 '+T('ثمن الأرض','Land price'),coins(live('landp')))}${box('✅ '+T('مراحل خالصة','Stages done'),D.filter(s=>s.to).length+' / '+D.length)}</div>`:''}
   ${oth.length?`<p class="info">${T(`في ${oth.length} مصروف بعملة ثانية، مش داخل بمجموع الشيقل`,`${oth.length} cost(s) in another currency are not in the ILS total`)}: <bdi>${esc(coins(oth))}</bdi></p>`:''}<div id="bmbody">${R[V]()}</div>`}
