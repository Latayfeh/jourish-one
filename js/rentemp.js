/* مساهمة جهة العمل بعقد الإيجار. على كل دفعات العقد: eb الاسم، ep صفحته، ew طريقة الدفع (فاضي = للمؤجر مباشرة، me = أعطتني المبلغ).
   وعلى كل دفعة: ea حصة جهة العمل منها، et حركة قبضها (me من 2027). الحالة emp = جهة العمل دفعتها كاملة للمؤجر، بلا أي حركة على حساباتي */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {isShut} from './money.js';
import {moneyText,dateText,parseMoney,titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms} from './ui.js';
import {START,F,accts,show,err,put,sums,stOf,stN,yKey} from './pdc.js';
import {lord} from './rentup.js';
import {per,contracts} from './rentfee.js';
import {openRep,kbox} from './repwin.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=(n,c)=>moneyText({n,c})+' '+c,live=()=>data.list('pdc').filter(r=>!r._del&&!r._arc&&r.due&&r.amount);
export const etx=r=>{const x=r.et&&data.get('tx',r.et);return x&&!x._del?x:null};
export const empOf=r=>(r.dir||'out')==='out'&&r.ea?.n||0;
/* اللي ما بيطلع من حسابي: حصتها لما تدفع للمؤجر مباشرة */
export const offMe=r=>r.ew==='me'?0:empOf(r);
export const net=r=>({...r,amount:{n:r.amount.n-offMe(r),c:r.amount.c}});
export const empA=L=>L.filter(empOf).map(r=>({amount:r.ea}));
const minus=L=>L.map(r=>({amount:{n:-r.amount.n,c:r.amount.c}}));
export const mineS=(L,S=[])=>sums([...L,...S,...minus(empA(L))]);
export const empN=r=>{const p=r.ep&&data.get('person',r.ep);return p&&!p._del?titleOf('person',p):r.eb||T('جهة العمل','Employer')};
export const empH=r=>{const p=r.ep&&data.get('person',r.ep);return p&&!p._del?`<a href="${KINDS.person.home}/${esc(r.ep)}">${esc(empN(r))}</a>`:esc(empN(r))};
export const howN=r=>r.ew==='me'?T('أعطتني المبلغ','Paid to me'):T('دفعت للمؤجر مباشرة','Paid the landlord directly');
/* ---- قسم شاشة العقد ---- */
export const empF=(o={},G=[])=>{const has=G.some(empOf),lock=G.some(r=>empOf(r)&&(r.tx&&data.get('tx',r.tx)&&!data.get('tx',r.tx)._del||etx(r)));return `<details class="panel" id="peB" ${has?'open':''}><summary><b>🏢 ${T('مساهمة جهة العمل (اختياري)','Employer contribution (optional)')}</b></summary><div class="pcg">
  ${F('peN',T('اسم جهة العمل','Employer name'),`<input id="peN" list="pcPl" dir="auto" autocomplete="off" maxlength="120" value="${esc(has?empN(o):'')}">`)}
  ${F('peV',T('كم دفعت من هالعقد؟','How much did it pay?'),'<input id="peV" inputmode="decimal" dir="ltr" autocomplete="off" data-show>')}
  ${F('peH',T('كيف دفعت؟','How was it paid?'),`<select id="peH" ${lock?'disabled':''}><option value="">${T('للمؤجر مباشرة','Directly to the landlord')}</option><option value="me" ${o.ew==='me'?'selected':''}>${T('أعطتني المبلغ وأنا دفعت','It paid me and I paid')}</option></select>`)}</div>
  <p class="row start"><button type="button" class="btn sm" data-act="peSpl">${T('وزّعه على كل الدفعات','Spread over all payments')}</button><button type="button" class="btn sm" data-act="peFst">${T('غطّي أول الدفعات كاملة','Cover the first payments in full')}</button></p><p id="peI" class="mut" aria-live="polite"></p></details>`};
const cur=()=>$('#pcC')?.value||'AED',num=i=>{const v=i?.value.trim();if(!v)return 0;try{const a=parseMoney(v,cur());return a&&a.n>=0?a.n:NaN}catch{return NaN}},rows=()=>[...document.querySelectorAll('#dlg .pct tbody tr')],on=()=>!!$('#peB')&&$('#pcR').value!=='in';
/* كيف موزّع: spl بالنسبة، fst أول الدفعات، فاضي = مكتوب بالإيد قدام كل دفعة */
function fill(){const R=rows(),t0=num($('#peV')),L=R.filter(r=>!r._lock),A=L.map(r=>num(r.querySelector('.pcv'))||0),t=t0-R.filter(r=>r._lock).reduce((a,r)=>a+(num(r.querySelector('.pcem'))||0),0),S=A.reduce((a,b)=>a+b,0),u=cur()==='JOD'?1000:100;if(isNaN(t0)||t<0||t>S)return;
  const q=$('#dlg')._em==='fst'?A.map(()=>0):A.map(a=>S?Math.floor(t*a/S/u)*u:0);let k=t-q.reduce((a,b)=>a+b,0);A.forEach((a,i)=>{const d=Math.min(k,a-q[i]);q[i]+=d;k-=d});L.forEach((r,i)=>{r.querySelector('.pcem').value=q[i]?moneyText({n:q[i],c:cur()}):''})}
export function empPaint(){const b=$('#peB');if(!b)return;b.hidden=!on();const d=$('#dlg');if(d._em)fill();const R=rows(),E=R.map(r=>num(r.querySelector('.pcem'))),s=E.reduce((a,n)=>a+n,0),t=R.reduce((a,r)=>a+(num(r.querySelector('.pcv'))||0),0);
  if(!d._em)$('#peV').value=s?moneyText({n:s,c:cur()}):'';d.classList.toggle('hasE',on()&&!!($('#peN').value.trim()||$('#peV').value.trim()||s));const v=num($('#peV')),e=$('#peI'),m=n=>`<bdi dir="ltr">${esc(mt(n,cur()))}</bdi>`,bad=isNaN(v)||isNaN(s)||v!==s;e.className=bad?'late':'mut';
  e.innerHTML=!v&&!s&&!bad?T('اكتب الاسم والمبلغ، وبتطلع حصتها قدام كل دفعة وبتقدر تعدّلها.','Enter the name and amount; its share appears beside each payment.'):bad?'⚠️ '+T('المبلغ مش مكتوب صح أو أكبر من الدفعات','The amount is wrong or exceeds the payments'):`🏢 ${T('جهة العمل','Employer')} ${m(s)} · 👤 ${T('عليك','You')} ${m(t-s)}`}
const mode=k=>{const d=$('#dlg');d._em=k;if(!num($('#peV')))$('#peV').focus();empPaint()};actions.peSpl=()=>mode('spl');actions.peFst=()=>mode('fst');
document.addEventListener('input',e=>{if(!$('#peB')||!e.target.closest?.('#dlg'))return;const d=$('#dlg');if(e.target.id==='peV')d._em=d._em||'spl';else if(e.target.classList.contains('pcem'))d._em=''});
/* للحفظ: {e} خطأ، وإلا الاسم والطريقة وحصة كل سطر */
export function empV(){const no={eb:'',ew:'',of:()=>''};if(!on())return no;const R=rows(),c=cur(),N=new Map(R.map(r=>[r,num(r.querySelector('.pcem'))])),s=[...N.values()].reduce((a,n)=>a+n,0),v=num($('#peV')),eb=$('#peN').value.trim();
  if(isNaN(s)||isNaN(v)||$('#dlg')._em&&v!==s)return {e:T('مبلغ جهة العمل غلط أو أكبر من الدفعات','The employer amount is wrong or exceeds the payments')};if(!s)return eb?{e:T('اكتب كم دفعت جهة العمل، أو امسح اسمها','Enter how much the employer paid, or clear its name')}:no;if(!eb)return {e:T('اكتب اسم جهة العمل','Enter the employer name')};
  for(const [r,n] of N)if(n>(num(r.querySelector('.pcv'))||0)){r.classList.add('bad');return {e:T('حصة جهة العمل أكبر من الدفعة','The employer share exceeds the payment')}}
  return {eb,ew:$('#peH').value,of:r=>N.get(r)?{n:N.get(r),c}:''}}
/* جهة العمل بجهات التعامل */
export const empP=(eb,L)=>L.find(x=>x[1]&&x[0]&&norm(x[0])===norm(eb))?{id:L.find(x=>x[1]&&x[0]&&norm(x[0])===norm(eb))[1],W:[],U:[]}:lord(eb);
/* ---- صفحة الدفعة ---- */
export function empLine(r){const n=empOf(r);if(!n)return '';const x=etx(r);return `<p>🏢 ${empH(r)}: <b dir="ltr">${esc(mt(n,r.amount.c))}</b> · ${howN(r)} · 👤 ${T('عليّ','Me')}: <b dir="ltr">${esc(mt(r.amount.n-n,r.amount.c))}</b>${x?` · <a href="${KINDS.tx.home}/${esc(x.id)}">💵 ${T('انقبضت','Received')} ${esc(dateText(x.date))}</a>`:''}</p>${r.ew==='me'&&!x&&r.due>=START&&!['off','old'].includes(stOf(r))?`<p class="np"><button class="btn sm" data-act="peGot" data-v="${esc(r.id)}">💵 ${T('سجّل إني قبضت حصة جهة العمل','Record that I received the employer share')}</button></p>`:''}`}
let K='';
actions.peGot=id=>{const r=data.get('pdc',id);if(!r||!empOf(r)||etx(r))return;K=id;show('',T('قبضت حصة جهة العمل','Employer share received'),`<form data-form="peGot" novalidate><p><b>${esc(empN(r))} · <bdi dir="ltr">${esc(mt(r.ea.n,r.ea.c))}</bdi></b></p>${F('pgD',T('تاريخ القبض','Received on'),`<input type="date" id="pgD" value="${today()}">`)}${F('pgA',T('نزل على حساب','Paid into'),`<select id="pgA"><option value=""></option>${accts(r.ea.c,r.acct)}</select>`)}<p class="err" id="pce" role="alert"></p><div class="row start"><button class="btn p">✓ ${T('سجّل','Record')}</button></div></form>`)};
forms.peGot=async()=>{const r=data.get('pdc',K),d=$('#pgD').value,a=$('#pgA').value;if(!r||!empOf(r)||etx(r))return;if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today()||d<START)return err(T('التاريخ لازم من 01/01/2027 لليوم','The date must be from 01/01/2027 to today'));if(!a)return err(T('اختار الحساب','Choose the account'));if(data.get('acct',a)?.coin!==r.ea.c)return err(T('عملة الحساب غير عملة الدفعة','The account has another currency'));if(isShut(d))return err(T('الشهر مقفول، افتحه أول','That month is closed'));
  const id=newId(),x={type:'in',date:d,amount:r.ea,to:a,pdc:r.id,memo:T('حصة جهة العمل من الإيجار','Employer share of the rent')+' · '+dateText(r.due)};if(r.ep)x.who=r.ep;$('#dlg').close();await put([['tx',id,x],['pdc',r.id,{et:id}]],[['tx',id,{_del:true}],['pdc',r.id,{et:r.et||''}]],T('✓ انسجّلت الحركة','✓ Entry recorded'))};
/* ---- التقرير: كل جهة لحالها، سنة بسنة وبعدها الدفعات ---- */
const empL=(from='',to='')=>live().filter(r=>empOf(r)&&!['off','ret'].includes(stOf(r))&&(!from||r.due>=from)&&(!to||r.due<=to)).sort((a,b)=>a.due.localeCompare(b.due)),key=r=>norm(empN(r));
const byE=L=>{const M=new Map();for(const r of L)(M.get(key(r))||M.set(key(r),[]).get(key(r))).push(r);return [...M]};
const td=v=>`<td class="num" dir="ltr">${esc(v)}</td>`,hd=L=>`<thead><tr>${L.map(([l,n])=>`<th${n?' class="num"':''}>${l}</th>`).join('')}</tr></thead>`;
function one(L){const Y=yKey(),M=new Map();for(const r of L){const y=Y(r);(M.get(y)||M.set(y,[]).get(y)).push(r)}const P=new Map();for(const x of contracts(live()))for(const r of x.G)P.set(r.id,x);const YL=[...M].sort((a,b)=>a[0]-b[0]),pd=r=>{const x=P.get(r.id);return x?per(x).map(dateText).join(' ← '):''};
  return kbox([[T('دفعت جهة العمل','Employer paid'),sums(empA(L)),'pos'],[T('كمّلت أنا من نفس الدفعات','I paid of the same payments'),mineS(L)],[T('سنين','Years'),M.size]])+`<h4>📊 ${T('سنة بسنة','Year by year')}</h4><div class="tw"><table class="stmt">${hd([[T('سنة العقد','Contract year')],[T('دفعات','Payments'),1],[T('مجموع الدفعات','Payments total'),1],[T('جهة العمل','Employer'),1],[T('عليّ','Me'),1]])}<tbody>${YL.map(([y,G])=>`<tr><td>${y}</td>${td(String(G.length))}${td(sums(G))}<td class="num" dir="ltr"><b>${esc(sums(empA(G)))}</b></td>${td(mineS(G))}</tr>`).join('')}</tbody><tfoot><tr><th>${T('المجموع','Total')}</th>${td(String(L.length))}${td(sums(L))}<td class="num" dir="ltr"><b>${esc(sums(empA(L)))}</b></td>${td(mineS(L))}</tr></tfoot></table></div>
  <h4>🧾 ${T('الدفعات','Payments')}</h4><div class="tw"><table class="stmt">${hd([[T('الاستحقاق','Due')],[T('مدة العقد','Contract')],[T('المؤجر','Landlord')],[T('الدفعة','Payment'),1],[T('جهة العمل','Employer'),1],[T('عليّ','Me'),1],[T('كيف','How')],[T('الحالة','Status')]])}<tbody>${L.map(r=>`<tr><td><a href="${KINDS.pdc.home}/${esc(r.id)}">${esc(dateText(r.due))}</a></td><td>${esc(pd(r))}</td><td>${esc(r.ll||(data.get('person',r.person)?titleOf('person',data.get('person',r.person)):''))}</td>${td(sums([r]))}<td class="num" dir="ltr"><b>${esc(sums(empA([r])))}</b></td>${td(mineS([r]))}<td>${howN(r)}</td><td>${r.ew==='me'&&etx(r)?'💵 '+T('انقبضت','Received'):stN(r)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">${T('المجموع','Total')}</th>${td(sums(L))}<td class="num" dir="ltr"><b>${esc(sums(empA(L)))}</b></td>${td(mineS(L))}<td></td><td></td></tr></tfoot></table></div>`}
export const hasEmp=()=>empL().length>0;
export const empSecs=(from,to)=>byE(empL(from,to)).map(([k,L])=>['e'+k,'🏢 '+esc(empN(L[0])),one(L)]);
/* زر لكل جهة، وزر للكل إذا أكثر من وحدة */
export const empBtns=()=>{const G=byE(empL()),b=(v,l)=>`<button class="btn" data-act="peRep" data-v="${esc(v)}">🏢 ${l}</button>`;return !G.length?'':(G.length>1?b('',T('دفعات كل جهات العمل','All employers')):'')+G.map(([k,L])=>b(k,T('دفعات','Payments of')+' '+esc(empN(L[0])))).join('')};
actions.peRep=v=>openRep({title:T('دفعات جهة العمل للإيجار','Employer rent payments'),icon:'🏢',dates:true,build:O=>({html:byE(empL(O?.from,O?.to)).filter(([k])=>!v||k===v).map(([,L])=>`<h3>🏢 ${esc(empN(L[0]))}</h3>${one(L)}`).join('')||`<p>${T('ما في دفعات بهالفترة.','No payments in this period.')}</p>`})});
