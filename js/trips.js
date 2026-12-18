/* السفرات: أيامها ومصاريفها بعملاتها ومجموعها بالدرهم، من نفس حركات اليومية المربوطة بالسفرة */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,titleOf,showField} from './fields.js';
import {convert} from './fx.js';
import {SUM} from './sumbar.js';
import {prefs} from './prefs.js';
import {esc} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='AED',K=KINDS.trip,mt=v=>v?.c?moneyText(v)+' '+v.c:'';
export const days=r=>r.from?Math.max(1,Math.round((Date.parse(r.to||(r.from>today()?r.from:today()))-Date.parse(r.from))/864e5)+1):0;
const state=r=>r.from>today()?['🟡',T('جاية','Upcoming')]:!r.to||r.to>=today()?['🟢',T('هلأ','Now')]:['✅',T('خلصت','Done')];
const moves=id=>data.list('tx').filter(x=>x.trip===id&&!x._del&&x.amount?.n);
const toB=x=>convert(x.amount.n,x.amount.c,B,x.date);
/* مصاريف السفرة: كل عملة لحالها، والمجموع بالدرهم بسعر يوم الحركة */
export function calc(r){const A=moves(r.id),X=A.filter(x=>x.type==='out'),I=A.filter(x=>x.type==='in'),C=new Map();let n=0,miss=0;for(const x of X){C.set(x.amount.c,(C.get(x.amount.c)||0)+x.amount.n);const v=toB(x);v===null?miss++:n+=v}return {A,X,I,C:[...C].sort((a,b)=>b[1]-a[1]),n,miss}}
const own=C=>C.map(([c,n])=>mt({n,c})).join(' + ');
K.xcols=()=>{const F=fieldsOf('trip'),sh=f=>r=>r[f]?showField(F[f],r[f]):'';return [{l:T('السفرة','Trip'),v:r=>titleOf('trip',r),w:1,b:1},{l:T('الدولة','Country'),v:sh('country')},{l:T('المدينة','City'),v:sh('city')},{l:T('من','From'),v:sh('from'),d:1},{l:T('لـ','To'),v:sh('to'),d:1},{l:T('الأيام','Days'),v:r=>String(days(r)||''),n:1},{l:T('الحالة','Status'),v:r=>state(r).join('\u00a0')},{l:T('المصاريف','Spent'),v:r=>own(calc(r).C),n:1},{l:T('بالدرهم','In AED'),m:r=>{const n=calc(r).n;return n?{n,c:B}:null},n:1}]};
SUM.trip=R=>{if(!R.length)return null;const W=R.map(r=>({r,...calc(r)})),S=W.reduce((a,w)=>a+w.n,0),D=R.filter(r=>r.from<=today()).reduce((a,r)=>a+days(r),0),next=R.filter(r=>r.from>today()).sort((a,b)=>a.from.localeCompare(b.from))[0],miss=W.reduce((a,w)=>a+w.miss,0);
  return {C:[],figs:[[T('مجموع المصاريف','Total spent'),S,B],[T('السفرات','Trips'),null,String(R.length)],[T('أيام السفر','Days away'),null,String(D)],[T('معدل اليوم','Per day'),D?Math.round(S/D):0,B],[T('الدول','Countries'),null,String(new Set(R.map(r=>r.country)).size)]],title:T('أغلى السفرات','Most expensive trips'),
    bars:W.filter(w=>w.n).sort((a,b)=>b.n-a.n).slice(0,7).map(w=>({l:titleOf('trip',w.r),h:K.home+'/'+w.r.id,n:w.n,c:B,x:days(w.r)+' '+T('يوم','days')})),
    warn:[next&&[T('السفرة الجاية: ','Next: ')+titleOf('trip',next)+' · '+dateText(next.from),K.home+'/'+next.id],miss&&[T(`${miss} حركة بعملة ما إلها سعر، مش داخلة بالمجموع`,`${miss} moves without a rate are left out`),'#/accounts/rates']],note:T('كل حركة محسوبة بسعر يومها.','Each move uses its own day’s rate.')}};
K.badge=r=>state(r).join(' ');
/* صفحة السفرة */
K.top=r=>{const X=calc(r),G=new Map(),F=fieldsOf('tx');for(const x of X.X){const k=x.item?showField(F.item,x.item):T('بلا بند','No item'),v=toB(x)||0;G.set(k,(G.get(k)||0)+v)}const D=days(r),L=[...X.A].sort((a,b)=>a.date.localeCompare(b.date)),add=`/new/`,tag=`trip:${esc(r.id)}`;
  return `<section class="panel"><h2>💰 ${T('مصاريف السفرة','Trip spending')}</h2><div class="k kpis"><div class="main"><small>${T('المجموع بالدرهم','Total in AED')}</small><b dir="ltr">${esc(mt({n:X.n,c:B}))}</b></div><div><small>${T('الأيام','Days')}</small><b>${D}</b></div><div><small>${T('معدل اليوم','Per day')}</small><b dir="ltr">${esc(mt({n:D?Math.round(X.n/D):0,c:B}))}</b></div>${X.C.slice(0,3).map(([c,n])=>`<div><small>${esc(c)}</small><b dir="ltr">${esc(mt({n,c}))}</b></div>`).join('')}</div>
   <p class="row start np"><a class="btn p" href="${KINDS.tx.home}${add}type:out,${tag}">＋ 💸 ${T('مصروف للسفرة','Add expense')}</a><a class="btn" href="${KINDS.tx.home}${add}type:in,${tag}">＋ 💰 ${T('مبلغ رجع أو دخل','Money back')}</a></p>${X.miss?`<p class="info warnbox">⚠ ${T(`${X.miss} حركة بعملة ما إلها سعر، مش داخلة بالمجموع.`,`${X.miss} without a rate.`)}</p>`:''}</section>
   ${G.size?`<section class="panel"><h2>🏷 ${T('حسب البند','By item')}</h2><table class="stmt"><thead><tr><th>${T('البند','Item')}</th><th class="num">${T('بالدرهم','AED')}</th><th class="num">%</th></tr></thead><tbody>${[...G].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<tr><td>${esc(k)}</td><td class="num" dir="ltr">${esc(mt({n,c:B}))}</td><td class="num">${X.n?Math.round(n/X.n*100):0}%</td></tr>`).join('')}</tbody></table></section>`:''}
   <section class="panel"><h2>🧾 ${T('كل الحركات','All moves')} (${L.length})</h2>${L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('البيان','Description')}</th><th>${T('البند','Item')}</th><th class="num">${T('المبلغ','Amount')}</th><th class="num">${T('بالدرهم','AED')}</th></tr></thead><tbody>${L.map(x=>{const v=toB(x);return `<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(x.memo||'')}</td><td>${esc(x.item?showField(F.item,x.item):'')}</td><td class="num ${x.type==='in'?'pos':''}" dir="ltr">${x.type==='in'?'+':''}${esc(mt(x.amount))}</td><td class="num" dir="ltr">${v===null?'—':esc(mt({n:v,c:B}))}</td></tr>`}).join('')}</tbody><tfoot><tr><th colspan="4">${T('مجموع المصاريف','Total spent')}</th><td class="num" dir="ltr">${esc(mt({n:X.n,c:B}))}</td></tr></tfoot></table></div>`:`<p class="none">${T('ما في مصاريف مربوطة بهالسفرة لسا.','No expenses linked yet.')}</p>`}</section>`};
