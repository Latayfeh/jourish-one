/* مقارنة دفعات كشف المورّد مع مصاريف البناء: متطابق، ناقص من المصاريف، وزايد مش بالكشف. ما بتغيّر إشي لحالها */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {matLedger} from './matui.js';
import {prefill} from './form.js';
import {R} from './reports.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {esc,actions,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS',mm=n=>moneyText({n:Math.round(n),c:C})+' ₪';
const days=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))/864e5,near=(a,b)=>Math.abs(a-b)<=100,sum=(L,f)=>L.reduce((n,x)=>n+f(x),0);
/* المصروف الواحد ممكن يكون موزّع على أكثر من مرحلة: بنجمعه */
const gid=c=>{const m=String(c.oid||'').match(/^home:e:([^:]+):/);return m?'e'+m[1]:c.tx?'t'+c.tx:'c'+c.id};
function groups(L){const M=new Map();for(const c of L)if(c.amount?.c===C&&c.amount.n){const k=gid(c),g=M.get(k)||M.set(k,{n:0,date:c.date||'',L:[]}).get(k);g.n+=c.amount.n;g.L.push(c)}return [...M.values()]}
export function compare(w){
  const pay=matLedger(w).rows.filter(r=>r.ty==='rcv'&&r.amount?.n).sort((a,b)=>(a.date||'').localeCompare(b.date||'')),K=live('cost'),mine=groups(K.filter(c=>c.who===w)),anon=groups(K.filter(c=>!c.who)),used=new Set(),hit=new Map();
  /* الأقرب تاريخ أول، حتى دفعتين بنفس المبلغ ما يتبدّلوا */
  const pairs=(G,max,tol=0)=>{const P=[];for(const p of pay)if(!hit.has(p))for(const g of G)if(!used.has(g)&&(near(g.n,p.amount.n)||Math.abs(g.n-p.amount.n)<=g.n*tol)){const d=days(g.date,p.date);if(d<=max)P.push({p,g,d})}P.sort((a,b)=>a.d-b.d);for(const x of P)if(!hit.has(x.p)&&!used.has(x.g)){hit.set(x.p,x.g);used.add(x.g)}};
  pairs(mine,45);
  /* دفعة وحدة مسجّلة كذا مصروف بنفس اليوم */
  const by=new Map();for(const g of mine)if(!used.has(g)&&g.date)(by.get(g.date)||by.set(g.date,[]).get(g.date)).push(g);
  for(const p of pay)if(!hit.has(p)){const x=[...by].filter(([d,L])=>L.length>1&&L.every(g=>!used.has(g))&&days(d,p.date)<=7&&near(sum(L,g=>g.n),p.amount.n))[0];if(x){x[1].forEach(g=>used.add(g));hit.set(p,{n:sum(x[1],g=>g.n),date:x[0],L:x[1].flatMap(g=>g.L)})}}
  pairs(mine,10,.02); /* فرق صرف بسيط */
  const ok=new Set(hit.keys());pairs(anon,10);
  const first=pay[0]?.date||'',last=pay.at(-1)?.date||'';
  return {pay,ok:pay.filter(p=>ok.has(p)).map(p=>({p,g:hit.get(p)})),maybe:pay.filter(p=>hit.has(p)&&!ok.has(p)).map(p=>({p,g:hit.get(p)})),miss:pay.filter(p=>!hit.has(p)),extra:mine.filter(g=>!used.has(g)).sort((a,b)=>a.date.localeCompare(b.date)),mine,first,last}}
const link=g=>`<a href="${KINDS.cost.home}/${esc(g.L[0].id)}">${esc(g.date?dateText(g.date):'—')} · ${esc(g.L[0].item||g.L[0].memo||'—')}${g.L.length>1?` (${g.L.length})`:''}</a>`,num=n=>`<td class="num" dir="ltr">${esc(mm(n))}</td>`,nt=p=>[p.inv,p.memo].filter(Boolean).join(' · ');
const tab=(H,B,n)=>`<div class="tw"><table class="stmt"><thead><tr>${H.map(h=>`<th ${h[1]?'class="num"':''}>${h[0]}</th>`).join('')}</tr></thead><tbody>${B.join('')}<tr class="tot"><td>${T('المجموع','Total')}</td><td></td>${num(n)}${H.length>3?'<td></td>':''}</tr></tbody></table></div>`;
const D=T=>[T('التاريخ','Date')],A=()=>[T('المبلغ','Amount'),1];
export function cmpBody(w){
  if(!w)return `<p class="mut">${T('اختار مورّد من فوق.','Pick a supplier above.')}</p>`;
  const X=compare(w),P=sum(X.pay,p=>p.amount.n),M=sum(X.mine,g=>g.n),a=p=>p.amount.n,box=(l,v,c='')=>`<div><small>${l}</small><b dir="ltr" class="${c}">${esc(v)}</b></div>`;
  if(!X.pay.length)return `<p class="mut">${T('ما في دفعات بكشف هالمورّد.','The statement has no payments.')}</p>`;
  return `<div class="kpis k">${box(T('دفعات الكشف','Statement payments'),mm(P))}${box(T('مصاريف البناء باسمه','Building costs in their name'),mm(M))}${box(T('متطابق','Matched')+` (${X.ok.length})`,mm(sum(X.ok,x=>a(x.p))),'pos')}${box(T('ناقص من المصاريف','Missing from costs')+` (${X.miss.length+X.maybe.length})`,mm(sum(X.miss,a)+sum(X.maybe,x=>a(x.p))),X.miss.length+X.maybe.length?'neg':'')}${box(T('بالمصاريف ومش بالكشف','In costs, not in statement')+` (${X.extra.length})`,mm(sum(X.extra,g=>g.n)))}</div>
  ${!X.miss.length&&!X.maybe.length&&!X.extra.length?`<p class="pos">✓ ${T('كل دفعات الكشف موجودة بمصاريف البناء.','Every statement payment is in building costs.')}</p>`:''}
  ${X.maybe.length?`<h3>❓ ${T('غالباً موجودة، بس المصروف بلا اسم المورّد','Probably there, but the cost has no supplier')}</h3>`+tab([D(T),[T('المصروف اللي بيشبهها','Similar cost')],A(),['']],X.maybe.map(({p,g})=>`<tr><td>${esc(dateText(p.date))}</td><td>${link(g)}</td>${num(a(p))}<td><button class="btn sm p" data-act="mcLink" data-v="${esc(w+'/'+g.L.map(c=>c.id).join(','))}">🔗 ${T('هي نفسها','Same one')}</button></td></tr>`),sum(X.maybe,x=>a(x.p))):''}
  ${X.miss.length?`<h3>⚠️ ${T('بالكشف وناقصة من المصاريف','In the statement, missing from costs')}</h3><p class="mut">${T('قبل ما تضيف، تأكد إنها مش مسجّلة باسم ثاني أو بمبلغ مقسوم.','Before adding, check it is not recorded under another name or split.')}</p>`+tab([D(T),[T('السند','Voucher')],A(),['']],X.miss.map(p=>`<tr><td>${esc(p.date?dateText(p.date):'—')}</td><td>${esc(nt(p))}</td>${num(a(p))}<td><button class="btn sm" data-act="mcAdd" data-v="${esc(p.id)}">＋ ${T('ضيفها مصروف','Add as cost')}</button></td></tr>`),sum(X.miss,a)):''}
  ${X.extra.length?`<h3>➕ ${T('بالمصاريف ومش بالكشف','In costs, not in the statement')}</h3><p class="mut">${T('ممكن تكون مرتجع، أو فاتورة مش دفعة، أو دفعة قبل أو بعد فترة الكشف.','Could be a return, an invoice rather than a payment, or outside the statement period.')}</p>`+tab([D(T),[T('المصروف','Cost')],A()],X.extra.map(g=>`<tr><td>${esc(g.date?dateText(g.date):'—')}</td><td>${link(g)}${g.date&&(g.date<X.first||g.date>X.last)?` <small class="mut">${T('برّا فترة الدفعات','outside the period')}</small>`:''}</td>${num(g.n)}</tr>`),sum(X.extra,g=>g.n)):''}
  ${X.ok.length?`<h3>✓ ${T('متطابق','Matched')}</h3>`+tab([D(T),[T('المصروف','Cost')],A()],X.ok.map(({p,g})=>`<tr><td>${esc(dateText(p.date))}</td><td>${link(g)}${near(g.n,a(p))?'':` <small class="late">≠ ${T('عندك','yours')} <bdi>${esc(mm(g.n))}</bdi></small>`}</td>${num(a(p))}</tr>`),sum(X.ok,x=>a(x.p))):''}`}
actions.mcLink=async v=>{const [w,I]=v.split('/'),ids=I.split(',');await data.saveAll(ids.map(i=>['cost',i,{who:w}]));toast(T('✓ انربط بالمورّد','✓ Linked to the supplier'),{label:t('undo'),fn:async()=>{await data.saveAll(ids.map(i=>['cost',i,{who:''}]));data.redraw()}});data.redraw()};
actions.mcAdd=id=>{const r=data.get('mat',id);if(r)prefill('cost',{date:r.date||'',amount:{a:moneyText(r.amount),c:r.amount.c},who:r.who,item:T('مواد بناء','Building materials'),memo:nt(r)},'',location.hash)};
/* الطباعة من مركز التقارير: مختصر أو مع أصناف كل فاتورة */
actions.mcPrint=v=>{const [d,w]=v.split('/');Object.assign(R,{k:'build',sup:w,stg:'',q:'',from:'',to:'',sum:false,det:d==='1',bk:false});location.hash='#/reports/center';scrollTo(0,0)};
