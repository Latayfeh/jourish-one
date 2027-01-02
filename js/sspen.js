/* 💵 راتب الضمان: (1) أصحاب الراتب sdep: أنا والمعالين {sp رقم الاشتراك، name، person، rel، n شهري بأصغر وحدة من عملة الاشتراك، from، to، memo}.
   (2) الاستلام: حركة دخل عادية tx فيها sp وsm (شهر الراتب) وsr (تفصيل لكل شخص) وsg (المجموع بعملة الاشتراك)، فبتدخل الحساب وبتطلع بكل الكشوف.
   srec = استلام قديم للعلم بس، بلا أثر على الحسابات. (3) كم رجع من اللي دفعته وكم باقي: الدفعات من SSPAYS */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {S,loadS} from './lg_shim.js';
import {lgHas,LGTOP} from './lg.js';
import {SSPAYS,whoOf} from './lgss.js';
import {isShut} from './money.js';
import {moneyText,dateText,decimals,titleOf,parseMoney,itemName,west} from './fields.js';
import {prefs} from './prefs.js';
import {held} from './seclock.js';
import {openRep,kbox} from './repwin.js';
import {accts} from './pdc.js';
import {$,esc,norm,actions,changes,forms,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),H='#/accounts/ss/pen',dec=c=>{try{return 10**decimals(c)}catch{return 100}};
const lock=()=>!!held('accounts','ss'),m2=(n,c)=>moneyText({n,c})+' '+c,num=s=>`<bdi dir="ltr">${esc(s)}</bdi>`;
KINDS.sdep={g:'main',icon:'👪',one:['صاحب راتب ضمان','Pension member'],name:r=>r.name||'',locked:lock};
KINDS.srec={g:'main',icon:'💵',one:['راتب ضمان (للعلم)','Pension received (record)'],name:r=>T('راتب الضمان','Pension')+' '+(r.sm||r.date||''),locked:lock};
const RELS=[['me','صاحب الراتب (أنا)','Pension holder (me)'],['wife','زوجة','Wife'],['husb','زوج','Husband'],['son','ابن','Son'],['dau','بنت','Daughter'],['fath','أب','Father'],['moth','أم','Mother'],['bro','أخ','Brother'],['sis','أخت','Sister'],['oth','غيره','Other']];
const relN=k=>{const r=RELS.find(x=>x[0]===k);return r?T(r[1],r[2]):''};
/* ---- القراءة ---- */
export function subs(){if(!lgHas('ss'))return [];try{loadS();return S.ss||[]}catch{return []}}
let CUR='';const sub=()=>{const L=subs();return L.find(r=>r.id===CUR)||L[0]},curOf=r=>r.cur||'JOD';
const nm=d=>{const p=d.person&&data.get('person',d.person);return p&&!p._del?titleOf('person',p):d.name||''};
export const members=r=>live('sdep').filter(d=>d.sp===r.id).sort((a,b)=>(b.rel==='me')-(a.rel==='me')||String(a.from||'').localeCompare(String(b.from||''))||nm(a).localeCompare(nm(b)));
const on=(d,ym)=>(!d.from||d.from.slice(0,7)<=ym)&&(!d.to||d.to.slice(0,7)>=ym);
export const recs=r=>[...live('tx').filter(t=>t.sp===r.id&&t.type==='in'&&t.amount).map(t=>({id:t.id,k:'tx',date:t.date||'',sm:t.sm||(t.date||'').slice(0,7),rows:t.sr||[],g:t.sg?.n??t.amount.n,net:t.amount,ac:t.to,memo:t.memo||'',files:t.files})),
  ...live('srec').filter(t=>t.sp===r.id).map(t=>({id:t.id,k:'srec',date:t.date||'',sm:t.sm||'',rows:t.sr||[],g:t.sg?.n||0,net:null,ac:'',memo:t.memo||'',files:t.files}))].sort((a,b)=>b.sm.localeCompare(a.sm)||b.date.localeCompare(a.date));
const sumG=L=>L.reduce((s,x)=>s+x.g,0),nxt=ym=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7),1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
/* الملخص لغاية تاريخ: دفعت، استلمت، باقي حتى يرجع اللي دفعته */
export function penSum(r,to=''){const D=dec(curOf(r)),P=SSPAYS(r).filter(p=>!to||(p.date||'')<=to).map(p=>({date:p.date||'',n:Math.round(p.to.amt*D)})),R=recs(r).filter(x=>!to||x.date<=to),paid=P.reduce((s,p)=>s+p.n,0),got=sumG(R),
  mo=members(r).filter(d=>on(d,today().slice(0,7))).reduce((s,d)=>s+(d.n||0),0),left=Math.max(0,paid-got);
  const t=today().slice(0,7),ls=recs(r)[0]?.sm,st=ls&&nxt(ls)>t?nxt(ls):t;
  return {P,R,paid,got,left,st,over:Math.max(0,got-paid),mo,n:mo>0&&left?Math.ceil(left/mo):0,pct:paid?Math.floor(got/paid*1000)/10:0}}
const addM=(ym,n)=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
export function gaps(r){const M=new Set(recs(r).map(x=>x.sm).filter(Boolean)),L=[...M].sort(),O=[];if(L.length)for(let m=L[0];m<L.at(-1)&&O.length<600;m=nxt(m))if(!M.has(m))O.push(m);return O}
/* ---- جداول مشتركة بين الشاشة والتقرير ---- */
const tb=(h,rows,foot='')=>`<div class="tw"><table class="stmt"><thead><tr>${h.map(x=>`<th${x[1]?' class="num"':''}>${x[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${foot?`<tfoot><tr>${foot}</tr></tfoot>`:''}</table></div>`,N=(v,c)=>`<td class="num">${num(m2(v,c))}</td>`;
function sumH(r,to){const s=penSum(r,to),c=curOf(r);
  return kbox([[T('مجموع اللي دفعته للضمان','Total you paid in'),m2(s.paid,c)],[T('مجموع اللي استلمته','Total received'),m2(s.got,c),'pos'],s.over?[T('رجع كله، وفوقه','All recovered, plus'),m2(s.over,c),'pos']:[T('باقي حتى يرجع اللي دفعته','Left to recover'),m2(s.left,c),s.left?'neg':''],[T('رجع منه','Recovered'),s.pct+'%']])
   +(s.paid?`<progress class="spbar" max="100" value="${Math.min(100,s.pct)}" aria-label="${T('نسبة اللي رجع','Share recovered')}"></progress>`:`<p class="info">${T('ما في دفعات مسجّلة على هالاشتراك، فما في شي نقارن فيه.','No contributions are recorded, so there is nothing to compare with.')}</p>`)
   +(s.n&&!to?`<p>${T(`على الراتب الحالي (${num(m2(s.mo,c))} بالشهر) بيرجع كل اللي دفعته بعد <b>${s.n}</b> شهر تقريباً، يعني ${num(addM(s.st,s.n-1))}.`,`At the current pension (${num(m2(s.mo,c))} a month) you recover it all in about <b>${s.n}</b> months, ${num(addM(s.st,s.n-1))}.`)}</p>`:'')}
function yearT(r,to){const s=penSum(r,to),c=curOf(r),Y=[...new Set([...s.P,...s.R].map(x=>x.date.slice(0,4)).filter(Boolean))].sort();let a=0,b=0;
  return Y.length?tb([[T('السنة','Year')],[T('دفعت','Paid'),1],[T('استلمت','Received'),1],[T('الباقي آخر السنة','Left at year end'),1]],Y.map(y=>{const p=s.P.filter(x=>x.date.startsWith(y)).reduce((q,x)=>q+x.n,0),g=sumG(s.R.filter(x=>x.date.startsWith(y)));a+=p;b+=g;return `<tr><td>${esc(y)}</td>${N(p,c)}${N(g,c)}<td class="num">${b>a?'<span class="pos">+'+num(m2(b-a,c))+'</span>':num(m2(a-b,c))}</td></tr>`}),`<th>${T('المجموع','Total')}</th>${N(s.paid,c)}${N(s.got,c)}<td></td>`):''}
function memT(r,R,act){const c=curOf(r),M=members(r),nowM=today().slice(0,7),K=new Map();for(const x of R)for(const w of x.rows){const o=K.get(w.k)||{n:0,k:0,name:w.name,rel:w.rel};o.n+=w.n;o.k++;K.set(w.k,o)}
  const gone=[...K].filter(([k])=>!M.some(d=>d.id===k)),un=R.reduce((s,x)=>s+x.g-x.rows.reduce((q,w)=>q+w.n,0),0);if(!M.length&&!K.size)return '';
  const row=(a,rel,mo,st,o,b='')=>`<tr><td>${a}</td><td>${esc(rel)}</td>${mo===null?'<td class="num">—</td>':N(mo,c)}<td>${st}</td><td class="num">${o?.k||0}</td>${N(o?.n||0,c)}${act?`<td class="np">${b}</td>`:''}</tr>`;
  return tb([[T('الاسم','Name')],[T('العلاقة','Relation')],[T('الراتب الشهري','Monthly'),1],[T('من / لغاية','From / to')],[T('كم مرة','Times'),1],[T('مجموع المستلم','Received'),1],...(act?[['']]:[])],
   [...M.map(d=>row(esc(nm(d)),relN(d.rel),d.n||0,esc([d.from?dateText(d.from):'',d.to?'← '+dateText(d.to):''].filter(Boolean).join(' ')||'—')+(on(d,nowM)?'':` <small class="neg">${T('متوقف','Stopped')}</small>`),K.get(d.id),`<a class="btn sm" href="${H}/b-${esc(d.id)}">✏️ ${T('تعديل','Edit')}</a>`)),...gone.map(([k,o])=>row(k==='x'?T('فروقات وخصومات','Adjustments'):esc(o.name||'—'),k==='x'?'':relN(o.rel),null,'—',o))],
   `<th colspan="2">${T('المجموع','Total')}</th>${N(M.filter(d=>on(d,nowM)).reduce((s,d)=>s+(d.n||0),0),c)}<td></td><td></td>${N(sumG(R)-un,c)}${act?'<td class="np"></td>':''}`)}
function recT(r,R,act){const c=curOf(r);
  return tb([[T('راتب شهر','Month')],[T('تاريخ الاستلام','Received on')],[T('التفصيل','Details')],[T('وين دخل','Into')],[T('المجموع','Total'),1],[T('الباقي بعده','Left after'),1],...(act?[['']]:[])],
   R.map(x=>{const a=x.ac&&data.get('acct',x.ac),df=x.net&&(x.net.c!==c||x.net.n!==x.g),s=penSum(r),P=s.P.filter(p=>p.date<=x.date).reduce((q,p)=>q+p.n,0),G=s.R.filter(y=>y.date<x.date||y.date===x.date&&(y.sm<x.sm||y.id===x.id)).reduce((q,y)=>q+y.g,0);
    return `<tr><td class="spn">${num(x.sm||'—')}</td><td>${esc(dateText(x.date))}</td><td class="spd">${x.rows.map(w=>`<span>${esc(w.k==='x'?T('فروقات','Adjustment'):(()=>{const d=data.get('sdep',w.k);return d?nm(d):w.name})()||'')} ${num(moneyText({n:w.n,c}))}</span>`).join(' ')||'—'}${x.memo&&!/^(راتب الضمان|Pension) \d{4}-\d\d$/.test(x.memo)?`<br><small>${esc(x.memo)}</small>`:''}</td><td>${a?esc(titleOf('acct',a)):`<small>${T('للعلم بس','Record only')}</small>`}${df?`<br><small>${T('وصل','Arrived')} ${num(m2(x.net.n,x.net.c))}</small>`:''}</td>${N(x.g,c)}<td class="num">${G>P?'<span class="pos">+'+num(m2(G-P,c))+'</span>':num(m2(P-G,c))}</td>${act?`<td class="np"><a class="btn sm" href="${H}/r-${esc(x.id)}" aria-label="${T('تعديل','Edit')}">✏️</a> <button class="btn sm bad" data-act="spDel" data-v="${esc(x.id)}" aria-label="${T('حذف','Delete')}">🗑</button></td>`:''}</tr>`}),
   `<th colspan="4">${T('مجموع المستلم','Total received')} (${R.length})</th>${N(sumG(R),c)}<td></td>${act?'<td class="np"></td>':''}`)}
/* ---- الشاشة ---- */
const tabs=i=>`<p class="lgsw seg np sptb"><a href="#/accounts/ss" ${i?'':'aria-current="page"'}>🏛 ${T('الاشتراك والدفعات','Subscription & payments')}</a><a href="${H}" ${i?'aria-current="page"':''}>💵 ${T('راتب الضمان','Pension received')}</a></p>`;
LGTOP.ss=()=>lgHas('ss')?tabs(0):'';
let Y='';
function home(r){const R=recs(r),M=members(r),c=curOf(r),ys=[...new Set(R.map(x=>x.date.slice(0,4)))].filter(Boolean).sort().reverse();if(Y&&!ys.includes(Y))Y='';const L=R.filter(x=>!Y||x.date.startsWith(Y)),G=gaps(r),L1=subs();
  return `<div class="row start np">${L1.length>1?`<label>${T('الاشتراك','Subscription')} <select data-change="spSub">${L1.map(x=>`<option value="${esc(x.id)}" ${x===r?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}<a class="btn p" href="${H}/new">💵 ${T('استلمت راتب','Record pension')}</a><a class="btn" href="${H}/b">👪 ${M.length?T('أضف معال','Add dependant'):T('سجّل راتبي والمعالين','Set pension & dependants')}</a><button class="btn" data-act="spRep">🖨 ${T('تقرير الاستلام','Report')}</button></div>
  <section class="panel" data-op="1"><h2>⚖️ ${T('كم رجع من اللي دفعته','Recovered from what you paid')}</h2>${sumH(r)}</section>
  <section class="panel" data-op="1"><h2>👪 ${T('الراتب والمعالين','Pension & dependants')}</h2>${memT(r,R,1)||`<p class="none">${T('ابدأ من «سجّل راتبي والمعالين»: راتبك أول، وبعده كل معال انضاف بالضمان مع علاقته وراتبه.','Start by adding your own pension, then each dependant registered with social security.')}</p>`}</section>
  <section class="panel" data-op="1"><h2>💵 ${T('الرواتب المستلمة','Received pensions')}</h2>${G.length?`<p class="info warnbox">⚠️ ${T('أشهر ما سجّلت استلامها','Months with no receipt')}: ${G.slice(0,12).map(num).join('، ')}${G.length>12?' …':''}</p>`:''}${ys.length>1?`<p class="np"><label>${T('السنة','Year')} <select data-change="spY"><option value="">${T('كل السنين','All years')}</option>${ys.map(y=>`<option ${y===Y?'selected':''}>${esc(y)}</option>`).join('')}</select></label></p>`:''}${L.length?recT(r,L,1):`<p class="none">${T('لسا ما سجّلت استلام.','Nothing recorded yet.')}</p>`}</section>
  ${R.length?`<section class="panel" data-op="1"><h2>📊 ${T('سنة بسنة','Year by year')}</h2>${yearT(r)}</section>`:''}`}
const F=(id,l,h)=>`<div class="f"><label for="${id}">${l}</label>${h}</div>`,err=m=>{const e=$('#spE');if(e)e.textContent=m};
/* سطور التفصيل: أصحاب الراتب الفعّالين بهالشهر، ومعهم أي حدا كان مسجّل بنفس الاستلام */
function rowsH(r,ym,old){const c=curOf(r),M=members(r).filter(d=>old?old.some(w=>w.k===d.id)||on(d,ym):on(d,ym)),X=(old||[]).filter(w=>w.k!=='x'&&!M.some(d=>d.id===w.k)),v=n=>n?esc(moneyText({n,c})):'';
  const line=(k,name,rel,n)=>`<tr><td>${esc(name)}</td><td>${esc(relN(rel))}</td><td><input class="spr" data-k="${esc(k)}" data-name="${esc(name)}" data-rel="${esc(rel||'')}" inputmode="decimal" dir="ltr" autocomplete="off" aria-label="${esc(name)}" data-change="spT" value="${v(n)}"></td></tr>`;
  return `<table class="stmt spfx"><thead><tr><th>${T('مين','Who')}</th><th>${T('العلاقة','Relation')}</th><th>${T('المبلغ','Amount')} (${esc(c)})</th></tr></thead><tbody>${M.map(d=>line(d.id,nm(d),d.rel,old?old.find(w=>w.k===d.id)?.n||0:d.n||0)).join('')}${X.map(w=>line(w.k,w.name,w.rel,w.n)).join('')}${line('x',T('فروقات (+) أو خصم (−)','Adjustment (+ or −)'),'',old?.find(w=>w.k==='x')?.n||0)}</tbody><tfoot><tr><th colspan="2">${T('المجموع المستلم','Total received')}</th><td id="spSum"></td></tr></tfoot></table>`}
function val(i,c){const s=west(i.value).replace(/[−–]/g,'-').trim();if(!s)return 0;const neg=s[0]==='-';let m=null;try{m=parseMoney(s.replace(/^[-+]\s*/,''),c)}catch{}return m?(neg?-m.n:m.n):null}
const grab=c=>[...document.querySelectorAll('.spr')].map(i=>({k:i.dataset.k,name:i.dataset.name,rel:i.dataset.rel,n:val(i,c)}));
changes.spT=()=>{const r=sub(),c=curOf(r),L=grab(c),g=L.some(w=>w.n===null)?null:L.reduce((s,w)=>s+w.n,0),e=$('#spSum'),a=data.get('acct',$('#spA').value),old=$('#spO').checked,fx=!old&&a&&a.coin!==c;if(e)e.innerHTML=g===null?`<span class="neg">${T('في رقم غلط','Invalid number')}</span>`:`<b>${num(m2(g,c))}</b>`;
  $('#spA').disabled=$('#spN').disabled=old;$('#spNl').textContent=T('كم وصل للحساب فعلياً؟','Amount that arrived')+(a&&!old?` (${a.coin})`:'')+(fx?' *':' '+T('(فاضي = نفس المجموع)','(blank = the total)'))};
function recF(r,id){const x=id&&recs(r).find(q=>q.id===id);if(id&&!x)return `<p class="none">${T('هالاستلام مش موجود.','Not found.')}</p>`;const R=recs(r),last=R.find(q=>q.ac),ym=x?x.sm:R[0]?.sm&&nxt(R[0].sm)<=today().slice(0,7)?nxt(R[0].sm):today().slice(0,7),c=curOf(r),net=x?.net&&(x.net.c!==c||x.net.n!==x.g)?moneyText(x.net):'';
  return `<form data-form="spRec" data-id="${esc(id||'')}" class="panel spf" data-op="1" novalidate><h2>💵 ${id?T('تعديل الاستلام','Edit receipt'):T('استلمت راتب الضمان','Pension received')}</h2>${members(r).length?'':`<p class="info">${T('لسا ما سجّلت راتبك والمعالين. سجّلهم أول عشان ينقسم الراتب عليهم.','Add your pension and dependants first so the amount is split.')} <a class="btn sm" href="${H}/b">👪 ${T('سجّلهم','Add them')}</a></p>`}
  <div class="fgrid">${F('spM',T('راتب أي شهر؟','Pension month'),`<input type="month" id="spM" value="${esc(ym)}" placeholder="2027-01" dir="ltr" data-change="${id?'':'spM'}">`)}${F('spD',T('تاريخ الاستلام','Received on'),`<input type="date" id="spD" max="${today()}" value="${esc(x?.date||today())}">`)}</div>
  <div id="spRows">${rowsH(r,ym,x?.rows)}</div>
  <div class="fgrid">${F('spA',T('لأي حساب أو صندوق دخل؟','Into which account?'),`<select id="spA" data-change="spT"><option value=""></option>${accts('',x?x.ac:last?.ac||'')}</select>`)}<div class="f"><label for="spN" id="spNl"></label><input id="spN" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(net)}"></div>${F('spZ',T('ملاحظات','Notes'),`<input id="spZ" dir="auto" autocomplete="off" value="${esc(x?.memo||'')}">`)}${F('spP','📎 '+T('صورة الإشعار (اختياري)','Slip (optional)'),`<input type="file" id="spP" accept="image/*,application/pdf" multiple>`)}</div>
  <p class="chk2"><label class="chk"><input type="checkbox" id="spO" data-change="spT" ${x?.k==='srec'?'checked':''} ${id?'disabled':''}> ${T('راتب قديم للعلم بس، ما تدخّله بأي حساب','Old pension for the record, no account is affected')}</label></p>
  <p class="err" id="spE" role="alert"></p><p class="row start"><button class="btn p" type="submit">💾 ${T('حفظ','Save')}</button><a class="btn" href="${H}">${T('إلغاء','Cancel')}</a></p></form>`}
changes.spM=i=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(i.value)){$('#spRows').innerHTML=rowsH(sub(),i.value);changes.spT()}};
function itemFor(){const o=live('list').find(r=>r.list==='item'&&/(راتب|معاش).*(ضمان|تقاعد)/.test(itemName(r)));if(o)return {id:o.id,W:[]};const id=newId();return {id,W:[['list',id,{list:'item',ar:'راتب الضمان',en:'Pension'}]]}}
let busy=false;
forms.spRec=async f=>{if(busy)return;const r=sub(),c=curOf(r),id0=f.dataset.id,x=id0&&recs(r).find(q=>q.id===id0),old=$('#spO').checked,sm=west($('#spM').value).trim(),date=$('#spD').value,a=data.get('acct',$('#spA').value),L=grab(c);
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(sm))return err(T('اختار شهر الراتب','Choose the pension month'));if(!date||date>today())return err(T('تاريخ الاستلام ناقص أو بالمستقبل','The date is missing or in the future'));
  if(L.some(w=>w.n===null))return err(T('في مبلغ مكتوب غلط بالتفصيل','An amount is invalid'));const rows=L.filter(w=>w.n),g=rows.reduce((s,w)=>s+w.n,0);if(g<=0)return err(T('اكتب المبلغ المستلم','Enter the amount received'));
  if(!old&&!a)return err(T('اختار لأي حساب دخل الراتب','Choose the account'));if(!old&&(isShut(date)||x&&isShut(x.date)))return err(T('الشهر مقفول، افتحه أول','That month is closed'));
  let net={n:g,c};if(!old){const t=$('#spN').value.trim();if(t){try{net=parseMoney(t,a.coin)}catch{net=null}if(!net||net.n<=0)return err(T('المبلغ اللي وصل مكتوب غلط','The arrived amount is invalid'))}else if(a.coin!==c)return err(T(`الحساب بعملة ${a.coin}: اكتب كم وصل فعلياً`,`The account is in ${a.coin}: enter what arrived`))}
  busy=true;try{if(recs(r).some(q=>q.sm===sm&&q.id!==id0)&&!await ask(T('راتب هالشهر مسجّل من قبل. تسجّل استلام ثاني لنفس الشهر؟','This month is already recorded. Add another receipt for it?'),T('سجّله','Add it'),T('لا','No')))return;
    const k=old?'srec':'tx',files=[];for(const q of $('#spP').files)files.push(await data.addFile(k,q));const id=id0||newId(),memo=$('#spZ').value.trim(),X={sp:r.id,sm,sr:rows,sg:{n:g,c},date,memo:memo||(old?'':T('راتب الضمان','Pension')+' '+sm)},W=[];if(files.length)X.files=[...(x?.files||[]),...files];
    if(!old){Object.assign(X,{type:'in',amount:{n:net.n,c:a.coin},to:a.id});if(!id0){const it=itemFor(),w=whoOf(r);X.item=it.id;W.push(...it.W);if(w)X.who=w}}
    W.push([k,id,X]);await data.saveAll(W);toast(old?T('✓ انحفظ للعلم','✓ Saved for the record'):T('✓ انحفظ ودخل الحساب','✓ Saved into the account'),id0?undefined:{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll([[k,id,{_del:true}]]);data.redraw()}});location.hash=H}
  catch(e){console.warn('pension',e?.message);err(T('ما انحفظ، جرّب مرة ثانية','Not saved, try again'))}finally{busy=false}};
actions.spDel=async id=>{const x=recs(sub()).find(q=>q.id===id);if(!x)return;if(x.k==='tx'&&isShut(x.date))return toast(T('الشهر مقفول، افتحه أول','That month is closed'));if(!await ask(x.k==='tx'?T(`أحذف راتب ${x.sm}؟ وبيطلع كمان من الحساب اللي دخله.`,`Delete the ${x.sm} pension? It also leaves the account.`):T(`أحذف راتب ${x.sm}؟`,`Delete the ${x.sm} pension?`),T('احذف','Delete'),T('لا','No')))return;
  await data.saveAll([[x.k,id,{_del:true}]]);data.redraw();toast(T('انحذف','Deleted'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll([[x.k,id,{_del:false}]]);data.redraw()}})};
/* ---- صاحب راتب: أنا أو معال ---- */
function memF(r,id){const d=id?data.get('sdep',id):null;if(id&&(!d||d._del))return `<p class="none">${T('مش موجود.','Not found.')}</p>`;const c=curOf(r),first=!members(r).some(x=>x.rel==='me'),rel=d?.rel||(first?'me':'wife');
  return `<form data-form="spMem" data-id="${esc(id||'')}" class="panel spf" data-op="1" novalidate><h2>👪 ${id?T('تعديل','Edit'):first?T('راتبي أنا (صاحب الراتب)','My own pension'):T('معال جديد','New dependant')}</h2><div class="fgrid">
  ${F('spmN',T('الاسم','Name'),`<input id="spmN" list="spmL" dir="auto" autocomplete="off" value="${esc(d?nm(d):'')}"><datalist id="spmL">${live('person').map(p=>`<option value="${esc(titleOf('person',p))}"></option>`).join('')}</datalist>`)}${F('spmR',T('العلاقة','Relation'),`<select id="spmR">${RELS.map(x=>`<option value="${x[0]}" ${x[0]===rel?'selected':''}>${esc(T(x[1],x[2]))}</option>`).join('')}</select>`)}
  ${F('spmM',T('الراتب الشهري','Monthly amount')+` (${esc(c)})`,`<input id="spmM" inputmode="decimal" dir="ltr" autocomplete="off" value="${d?.n?esc(moneyText({n:d.n,c})):''}">`)}${F('spmF',T('من تاريخ (تسجيله بالضمان)','Registered from'),`<input type="date" id="spmF" value="${esc(d?.from||'')}">`)}${F('spmT',T('توقف بتاريخ (إذا توقف)','Stopped on (if stopped)'),`<input type="date" id="spmT" value="${esc(d?.to||'')}">`)}${F('spmZ',T('ملاحظات','Notes'),`<input id="spmZ" dir="auto" autocomplete="off" value="${esc(d?.memo||'')}">`)}</div>
  <p class="mut">${T('إذا تغيّر الراتب، عدّله هون: الأشهر المستلمة قبل بتضل على مبلغها.','If the amount changes, edit it here. Months already received keep their amounts.')}</p>
  <p class="err" id="spE" role="alert"></p><p class="row start"><button class="btn p" type="submit">💾 ${T('حفظ','Save')}</button>${id?'':`<button class="btn" type="submit" value="more">💾 ${T('حفظ وأضف غيره','Save & add another')}</button>`}<a class="btn" href="${H}">${T('إلغاء','Cancel')}</a>${id?`<button class="btn bad" type="button" data-act="spmDel" data-v="${esc(id)}">🗑 ${T('حذف','Delete')}</button>`:''}</p></form>`}
let more=false;document.addEventListener('submit',e=>{more=e.submitter?.value==='more'},true);
forms.spMem=async f=>{if(busy)return;const r=sub(),c=curOf(r),id=f.dataset.id||newId(),name=$('#spmN').value.trim(),rel=$('#spmR').value,from=$('#spmF').value,to=$('#spmT').value,n=val($('#spmM'),c),again=more;if(!name)return err(T('اكتب الاسم','Enter the name'));if(n===null||n<0)return err(T('الراتب مكتوب غلط','The amount is invalid'));if(from&&to&&to<from)return err(T('تاريخ التوقف قبل تاريخ البداية','The stop date is before the start'));
  if(rel==='me'&&members(r).some(d=>d.rel==='me'&&d.id!==id))return err(T('صاحب الراتب مسجّل من قبل. اختار علاقة ثانية.','The pension holder is already set. Choose another relation.'));
  const p=live('person').find(x=>norm(titleOf('person',x))===norm(name));busy=true;try{await data.saveAll([['sdep',id,{sp:r.id,name,person:p?.id||'',rel,n,from,to,memo:$('#spmZ').value.trim()}]]);toast(T('✓ انحفظ','✓ Saved'));if(again)data.redraw();else location.hash=H}catch(e){console.warn('pension',e?.message);err(T('ما انحفظ، جرّب مرة ثانية','Not saved, try again'))}finally{busy=false}};
actions.spmDel=async id=>{const d=data.get('sdep',id);if(!d||!await ask(T(`أحذف «${nm(d)}» من القائمة؟ الرواتب المستلمة قبل بتضل مسجّلة. إذا بس توقف راتبه، حط تاريخ التوقف بدل الحذف.`,`Delete “${nm(d)}”? Past receipts stay. If the pension only stopped, set the stop date instead.`),T('احذف','Delete'),T('لا','No')))return;await data.saveAll([['sdep',id,{_del:true}]]);toast(T('انحذف','Deleted'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll([['sdep',id,{_del:false}]]);data.redraw()}});location.hash=H};
changes.spSub=i=>{CUR=i.value;Y='';data.redraw()};changes.spY=i=>{Y=i.value;data.redraw()};
export function penBody(a=''){const r=sub();if(!r)return tabs(1)+`<p class="none">${T('سجّل اشتراك الضمان أول من «الاشتراك والدفعات».','Add the subscription first.')}</p>`;
  if(a==='new'||a.startsWith('r-'))setTimeout(()=>$('#spSum')&&changes.spT());
  return `<div class="sp">${tabs(1)}${a==='new'?recF(r):a.startsWith('r-')?recF(r,a.slice(2)):a==='b'?memF(r):a.startsWith('b-')?memF(r,a.slice(2)):home(r)}</div>`}
/* ---- التقارير ---- */
const inP=(x,f,t)=>(!f||x.date>=f)&&(!t||x.date<=t);
function secs(r,from,to){const R=recs(r).filter(x=>inP(x,from,to));return [['s','⚖️ '+T('كم رجع من اللي دفعته','Recovered from what you paid'),sumH(r,to)],['m','👪 '+T('الراتب والمعالين','Pension & dependants'),memT(r,R)],['r','💵 '+T('الرواتب المستلمة','Received pensions'),R.length?recT(r,R):''],['y','📊 '+T('سنة بسنة','Year by year'),yearT(r,to)]]}
export const penSecs=(from='',to='')=>subs().flatMap((r,i)=>secs(r,from,to).map(s=>[s[0]+(i||''),s[1]+(subs().length>1?' – '+esc(r.name):''),s[2]]));
actions.spRep=()=>{const r=sub();openRep({title:T('استلام راتب الضمان','Pension received'),sub:prefs.lang==='en'?'':r.name,icon:'💵',dates:true,build:O=>({html:secs(r,O?.from,O?.to).filter(s=>s[2]).map(s=>`<h3>${s[1]}</h3>${s[2]}`).join('')})})};
