/* صفحة البناء الرئيسية بنفس ترتيب صفحة المحل: أزرار سريعة، تبويبات، مربعات أرقام. كل الأرقام من نفس سجلات الأقسام */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {kids} from './build.js';
import {supBals,fixBox} from './supbal.js';
import {conTable,bar as conBar} from './deals.js';
import {prefs} from './prefs.js';
import {ranks} from './rank.js';
import {conOf,supOf} from './supbal.js';
import {esc,actions,viewOf} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS';
const mm=(n,c=C)=>moneyText({n:Math.round(n),c})+' '+c,N=(n,c)=>`<td class="num ${n<0?'neg':''}" dir="ltr">${n?esc(mm(n,c)):''}</td>`;
const sum=L=>L.reduce((n,x)=>n+(x.amount?.c===C?x.amount.n:0),0),yr=d=>(d||'').slice(0,4);
const sec=(h,b)=>`<section class="panel"><h2>${h}</h2>${b}</section>`,none=()=>`<p class="none">${T('ما في شي لسا','Nothing yet')}</p>`;
const tab=(H,B,F='')=>B.length?`<div class="tw"><table class="stmt"><thead><tr>${H.map(([l,n])=>`<th ${n?'class="num"':''}>${l}</th>`).join('')}</tr></thead><tbody>${B.join('')}</tbody>${F?`<tfoot>${F}</tfoot>`:''}</table></div>`:none();
const a=(k,r)=>`<a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a>`,who=id=>{const p=id&&data.get('person',id);return p?a('person',p):'—'};
const group=(L,f)=>{const M=new Map();for(const x of L){const k=f(x);M.set(k,(M.get(k)||0)+(x.amount?.c===C?x.amount.n:0))}return [...M].sort((p,q)=>q[1]-p[1])};
const coins=L=>{const M=new Map();for(const x of L)if(x.amount?.n)M.set(x.amount.c,(M.get(x.amount.c)||0)+x.amount.n);return [...M].map(([c,n])=>mm(n,c)).join(' · ')||'—'};
let V='sum',Y='';
viewOf(()=>[V,Y],v=>{[V,Y]=v});
actions.bmTab=v=>{V=v;data.redraw()};actions.bmY=v=>{Y=v;data.redraw()};
const TABS=()=>[['sum','🏠',T('الملخص','Summary')],['st','🧱',T('المراحل','Stages')],['cost','💸',T('المصاريف','Costs')],['who','👷',T('المعلمين والموردين','Contractors')],['deal','🤝',T('الاتفاقيات','Agreements')],['mat','📦',T('المواد','Materials')],['land','🌱',T('ثمن الأرض','Land price')]];
const state=s=>s.gen?'📂':!s.from?'⏳':s.to?'✅':'🟠';
function rowsSt(){const S=live('stage'),K=live('cost'),ids=new Set(S.map(s=>s.id));
  return S.filter(s=>!ids.has(s.parent)).map(s=>{const I=new Set(kids(s.id)),n=sum(K.filter(c=>I.has(c.stage)));return {s,n,b:s.budget?.c===C?s.budget.n:0}})}
const owed=supBals;
const pct=(n,t)=>t?Math.round(n/t*100)+'%':'';
const bar=(n,t)=>`<svg class="bmb" width="90" height="8" aria-hidden="true"><rect class="t" width="90" height="8" rx="4"/><rect class="${t&&n>t?'o':'v'}" width="${t?Math.min(90,Math.max(2,n/t*90)).toFixed(0):0}" height="8" rx="4"/></svg>`;
const nm=id=>{const p=id&&data.get('person',id);return p?titleOf('person',p):'—'};
const stRank=(W,Tt)=>{const L=W.filter(x=>x.n>0).sort((p,q)=>q.n-p.n);return sec('🧱 '+T('المصروف على كل مرحلة','Spent per stage'),ranks(L.map(x=>({l:state(x.s)+' '+titleOf('stage',x.s),h:KINDS.stage.home+'/'+x.s.id,n:x.n,v:mm(x.n),x:pct(x.n,Tt)+(x.b?' · '+T(`${pct(x.n,x.b)} من المقدّر`,`${pct(x.n,x.b)} of budget`):''),neg:x.b&&x.n>x.b})))||none())};
/* كل معلم كم استلم من حقه: الشريط هو النسبة، والرقم هو الباقي */
export function conRank(ids=owed().map(x=>x.w)){const L=[...new Set(ids)].map(id=>{const s=supOf(id),c=s?null:conOf(id);return {id,o:s?s.o:c.own,d:s?s.d:c.paid}}).filter(x=>x.o>0).sort((p,q)=>q.o-p.o);if(!L.length)return '';
  return sec('📊 '+T('كم استلم كل واحد من حقه','Paid so far, by contractor'),`<p class="mut">${T('الشريط نسبة اللي دفعته، والرقم هو الباقي إله. مرتبين من أكبر حساب.','The bar is the share paid, the number is what is left. Largest account first.')}</p>`+ranks(L.slice(0,12).map(x=>({l:nm(x.id),h:KINDS.person.home+'/'+x.id,n:Math.min(x.d,x.o),n2:x.o,v:mm(x.o-x.d),x:pct(x.d,x.o)+(x.d>x.o?' · '+T('دافعله زيادة','overpaid'):''),neg:x.d>x.o})).map(x=>({...x,n:x.n/x.n2*100})),{max:100}))}
const R={
  sum(){const K=live('cost'),Tt=sum(K),W=rowsSt(),O=owed().filter(x=>x.l>0).slice(0,8),YS=group(K,x=>yr(x.date)||'—').sort((p,q)=>p[0].localeCompare(q[0]));
    return stRank(W,Tt)+
    sec('📅 '+T('سنة بسنة','By year'),tab([[T('السنة','Year')],[T('المصروف','Spent'),1],['%',1]],YS.map(([y,n])=>`<tr><td>${esc(y)}</td>${N(n)}<td class="num">${pct(n,Tt)}</td></tr>`),`<tr><th>${T('المجموع','Total')}</th>${N(Tt)}<td></td></tr>`))+
    sec('🧾 '+T('أكبر البنود','Top items'),ranks(group(K,x=>x.item||'').filter(x=>x[0]&&x[1]>0).slice(0,10).map(([i,n])=>({l:i,h:i.includes('|')?'':'cost|q|'+i,n,v:mm(n),x:pct(n,Tt)})))||none())+
    (O.length?sec('👷 '+T('باقي إلهم','Still owed'),ranks(O.map(x=>({l:nm(x.w),h:KINDS.person.home+'/'+x.w,n:x.l,v:mm(x.l)})))):'')},
  st(){const W=rowsSt();return stRank(W,sum(live('cost')))+sec('🧱 '+T('المراحل','Stages'),tab([[T('المرحلة','Stage')],[T('من','From')],[T('لـ','To')],[T('المقدّر','Budget'),1],[T('المصروف','Spent'),1],[T('الباقي','Left'),1]],W.map(x=>`<tr><td>${state(x.s)} ${a('stage',x.s)}</td><td>${x.s.from?dateText(x.s.from):''}</td><td>${x.s.to?dateText(x.s.to):''}</td>${N(x.b)}${N(x.n)}${x.b?N(x.b-x.n):'<td></td>'}</tr>`),`<tr><th colspan="3">${T('المجموع','Total')}</th>${N(W.reduce((n,x)=>n+x.b,0))}${N(W.reduce((n,x)=>n+x.n,0))}<td></td></tr>`))},
  cost(){const K=live('cost'),Ys=[...new Set(K.map(x=>yr(x.date)).filter(Boolean))].sort().reverse(),cy=Ys.includes(Y)?Y:'',L=K.filter(x=>!cy||yr(x.date)===cy).sort((p,q)=>String(q.date||'').localeCompare(String(p.date||''))),S=L.slice(0,300);
    return `<div class="seg np">${[['',T('الكل','All')],...Ys.map(y=>[y,y])].map(([v,l])=>`<button data-act="bmY" data-v="${v}" aria-pressed="${cy===v}">${l}</button>`).join('')}</div>`+sec(`💸 ${T('المصاريف','Costs')}: <bdi>${esc(mm(sum(L)))}</bdi> (${L.length})`,tab([[T('التاريخ','Date')],[T('المرحلة','Stage')],[T('البند','Item')],[T('لمين','Paid to')],[T('المبلغ','Amount'),1]],S.map(x=>{const s=data.get('stage',x.stage);return `<tr><td><a href="${KINDS.cost.home}/${esc(x.id)}">${x.date?dateText(x.date):'—'}</a></td><td>${s?esc(titleOf('stage',s)):'—'}</td><td>${esc(x.item||x.memo||'')}</td><td>${x.who?who(x.who):''}</td>${N(x.amount?.n||0,x.amount?.c)}</tr>`}))+(L.length>S.length?`<p class="mut">${T(`بيطلع آخر ${S.length} سطر، والمجموع لكلهم.`,`Showing the latest ${S.length}; the total covers all.`)} <a href="${KINDS.cost.home}">${T('كل القائمة','Full list')}</a></p>`:''))},
  who(){return fixBox()+conBar()+conRank()+sec('👷 '+T('كشف المعلمين والموردين','Contractor balances'),conTable(owed().map(x=>x.w)))},
  deal(){return conBar()+sec('🤝 '+T('الاتفاقيات حسب المعلم','Agreements by contractor'),conTable(new Set(live('deal').map(x=>x.who).filter(Boolean))))},
  mat(){const M=new Map();for(const x of live('mat')){const o=M.get(x.who)||{inv:0,pay:0,ret:0,rcv:0,n:0};if(x.amount?.c===C)o[x.ty||'inv']+=x.amount.n;o.n++;M.set(x.who,o)}
    return sec('📦 '+T('المواد حسب المورّد','Materials by supplier'),tab([[T('المورّد','Supplier')],[T('أسطر','Lines'),1],[T('فواتير','Invoices'),1],[T('دفعات','Payments'),1],[T('مرتجع','Returns'),1]],[...M].map(([w,o])=>`<tr><td>${who(w)}</td><td class="num">${o.n}</td>${N(o.inv)}${N(o.pay)}${N(o.ret)}</tr>`)))},
  land(){const L=live('landp').sort((p,q)=>String(q.date||'').localeCompare(String(p.date||'')));return sec(`🌱 ${T('ثمن الأرض','Land price')}: <bdi>${esc(coins(L))}</bdi>`,tab([[T('التاريخ','Date')],[T('التفاصيل','Details')],[T('مسحوب من','Paid from')],[T('المبلغ','Amount'),1]],L.map(x=>`<tr><td>${x.date?dateText(x.date):''}</td><td>${a('landp',x)}</td><td>${esc(x.src||'')}</td>${N(x.amount?.n||0,x.amount?.c)}</tr>`)))}};
const EDIT={st:'stage',cost:'cost',who:'vbill',deal:'deal',mat:'mat',land:'landp'};
export function buildBody(){const K=live('cost'),W=rowsSt(),b=W.reduce((n,x)=>n+x.b,0),sb=W.filter(x=>x.b).reduce((n,x)=>n+x.n,0),o=owed().reduce((n,x)=>n+Math.max(0,x.l),0),D=live('stage').filter(s=>!s.gen),oth=K.filter(x=>x.amount?.n&&x.amount.c!==C),ym=today().slice(0,7);
  if(!TABS().some(x=>x[0]===V))V='sum';
  const box=(l,v,v2)=>`<div ${v2?'class="main"':''}><small>${l}</small><b dir="ltr">${esc(v)}</b></div>`;
  return `<div class="row start np shq"><button class="btn p" data-act="conPay" data-v="">＋ 💵 ${T('دفعة لمعلم','Pay a contractor')}</button>${[['cost','💸',T('مصروف','Cost'),1],['vbill','👷',T('فاتورة أو خصم معلم','Contractor bill')],['stage','🧱',T('مرحلة','Stage')],['deal','🤝',T('اتفاق','Agreement')],['mat','📦',T('مواد','Materials')]].map(([k,i,l,p])=>`<a class="btn ${p?'p':''}" href="${KINDS[k].home}/new">＋ ${i} ${l}</a>`).join('')}<a class="btn" href="${KINDS.est.home}">📐 ${T('البنود التقديرية','Estimates')}</a></div>
   <div class="seg shtabs np">${TABS().map(([k,i,l])=>`<button data-act="bmTab" data-v="${k}" aria-pressed="${V===k}">${i} ${l}</button>`).join('')}</div>
   ${EDIT[V]?`<p class="np shed"><a class="btn sm" href="${KINDS[EDIT[V]].home}">✏️ ${T('افتح القائمة للتعديل والفرز','Open the list to edit and sort')}</a></p>`:''}
   ${V==='sum'?`<div class="k kpis">${box('🏗 '+T('كل المصروف','Total spent'),mm(sum(K)),1)}${box('📅 '+T('هالشهر','This month'),mm(sum(K.filter(x=>x.date?.startsWith(ym)))))}${b?box('📐 '+T('المقدّر','Budget'),mm(b))+box('➖ '+T('باقي من المقدّر','Left of budget'),mm(b-sb)):''}${box('👷 '+T('باقي للمعلمين','Owed to contractors'),mm(o))}${box('🌱 '+T('ثمن الأرض','Land price'),coins(live('landp')))}${box('✅ '+T('مراحل خالصة','Stages done'),D.filter(s=>s.to).length+' / '+D.length)}</div>`:''}
   ${oth.length?`<p class="info">${T(`في ${oth.length} مصروف بعملة ثانية، مش داخل بمجموع الشيقل`,`${oth.length} cost(s) in another currency are not in the ILS total`)}: <bdi>${esc(coins(oth))}</bdi></p>`:''}<div id="bmbody">${R[V]()}</div>`}
