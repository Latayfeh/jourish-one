/* الشيك الراجع، بالاتجاهين: شيك أعطيته ورجع، وشيك أخذته وأودعته ورجع.
   الشيك نفسه بيصير «مع شخص» (مش مصروف ولا دخل)، وقباله حركة رجوع بنفس المبلغ على نفس الحساب، والرسوم مصروف لحالها.
   السطور المربوطة فيه (كشف معلم، مصروف بناء، دفعة إيجار) بتنشال لحد ما يندفع من جديد. كل القديم محفوظ بـ chb حتى نقدر نرجّعه */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,parseMoney,titleOf,items} from './fields.js';
import {recShut,isShut} from './money.js';
import {newId} from './crypto.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {$,esc,norm,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),mt=m=>moneyText(m)+' '+m.c,A=id=>data.get('acct',id),pn=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'';
const J=r=>{try{return r?.chb?JSON.parse(r.chb):null}catch{return null}},same=(a,b)=>!!a&&!!b&&a.n===b.n&&a.c===b.c,near=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))<=3*864e5;
/* أنا اللي أعطيت الشيك؟ */
const mine=r=>r.type==='out'||(r.type==='ppl'&&r.dir==='give'),acOf=r=>mine(r)?r.from:r.to;
const can=r=>!r._del&&!!r.amount?.n&&!r.chbOf&&(r.type==='out'||r.type==='in'||(r.type==='ppl'&&r.moved))&&!!acOf(r);
const isChq=r=>r.pm==='chq'||/شيك|cheque|check\b/i.test(r.memo||'');
export const back=r=>J(r)?.st||'';
/* السطور اللي بتمثّل نفس الدفعة بمكان ثاني */
export function linked(r){const w=r.who||r.person,O=[];
  for(const x of live('vbill'))if(x.paid?.n&&!x.ret&&(x.tx===r.id||(!x.tx&&w&&mine(r)&&x.who===w&&same(x.paid,r.amount)&&near(x.date,r.date))))O.push(['vbill',x]);
  for(const x of live('cost'))if(x.amount?.n&&(x.tx===r.id||(!x.tx&&w&&mine(r)&&x.who===w&&same(x.amount,r.amount)&&near(x.date,r.date))))O.push(['cost',x]);
  if(r.type==='in')for(const x of live('rentp'))if(x.amount?.n&&(x.tx===r.id||(!x.tx&&r.lease&&x.lease===r.lease&&same(x.amount,r.amount)&&near(x.date,r.date))))O.push(['rentp',x]);
  /* بلا ربط صريح: واحد بس من كل نوع */
  const sure=O.filter(([,x])=>x.tx===r.id);for(const k of ['vbill','cost','rentp'])if(!sure.some(o=>o[0]===k)){const f=O.find(o=>o[0]===k);if(f)sure.push(f)}
  return sure}
const BLANK=['who','item','lease','rl','prop','car','trip','mem','project','recur','fund'];
const no=r=>r.chq?' '+r.chq:'';
/* كل الحركات اللي بتنكتب لما يرجع الشيك */
export function backOps(r,{date,who,fee,due,item}){
  const m=mine(r),ac=acOf(r),W=[],was={type:r.type,person:r.person||'',dir:r.dir||'',moved:!!r.moved},rt=newId(),st={st:'open',date,rt,links:[]};for(const f of BLANK)was[f]=r[f]||'';
  for(const [k,x] of linked(r)){if(k==='vbill'&&x.owed?.n){st.links.push([k,x.id,'paid',x.paid]);W.push([k,x.id,{paid:''}])}else{st.links.push([k,x.id,'del']);W.push([k,x.id,{_del:true}])}}
  if(r.type!=='ppl')W.push(['tx',r.id,{...Object.fromEntries(BLANK.map(f=>[f,''])),type:'ppl',person:who,dir:m?'give':'take',moved:true}]);
  const pm=r.pm||r.chq?{pm:'chq',...(r.chq?{chq:r.chq}:{})}:{};
  W.push(['tx',rt,{type:'ppl',person:who,dir:m?'take':'give',moved:true,date,amount:r.amount,[m?'to':'from']:ac,...pm,chbOf:r.id,memo:T('↩ رجع الشيك','↩ Cheque returned')+no(r)+' · '+dateText(r.date)}]);
  if(fee?.n){let it=item;if(!it){it=newId();W.push(['list',it,{list:'item',ar:'رسوم بنكية',en:'Bank fees',type:'out'}])}st.fee=newId();W.push(['tx',st.fee,{type:'out',from:ac,date,amount:fee,item:it,chbOf:r.id,memo:T('رسوم شيك راجع','Returned cheque fee')+no(r)}])}
  if(due){st.note=newId();W.push(['note',st.note,{title:(m?T('شيك راجع، لازم تدفع بداله: ','Returned cheque, still to pay: '):T('شيك راجع، لازم تحصّل بداله: ','Returned cheque, still to collect: '))+[pn(who),mt(r.amount)].filter(Boolean).join(' · '),date,person:who,remind:true,due}])}
  W.push(['tx',r.id,{chb:JSON.stringify({...st,was})}]);return merge(W)}
/* نفس السجل مرة وحدة، حتى التراجع يكون صحيح */
function merge(W){const M=new Map();for(const [k,id,f] of W){const q=k+'/'+id,o=M.get(q);if(o)Object.assign(o[2],f);else M.set(q,[k,id,{...f}])}return [...M.values()]}
const undoOf=W=>W.map(([k,id,f])=>{const x=data.get(k,id);return [k,id,x?Object.fromEntries(Object.keys(f).map(q=>[q,x[q]??(q[0]==='_'?false:'')])):{_del:true}]});
async function run(W,msg){for(const [k,id,f] of W)if(recShut(k,id,f)){toast(t('mLocked'));return false}const U=undoOf(W);await data.saveAll(W);toast(msg,{label:t('undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw();return true}
const restore=(L,f)=>L.filter(([k,id])=>{const x=data.get(k,id);return x&&!x.wiped}).map(([k,id,h,v])=>[k,id,h==='paid'?{paid:v,...f}:{_del:false,...f}]);
/* إلغاء الرجوع: كل شي بيرجع زي ما كان */
export function cancelOps(r){const s=J(r),W=[['tx',r.id,{...s.was,...(r.type==='ppl'&&s.was.who?{who:r.person||s.was.who}:{}),chb:''}],['tx',s.rt,{_del:true}],...restore(s.links,{})];if(s.fee)W.push(['tx',s.fee,{_del:true}]);if(s.note&&data.get('note',s.note))W.push(['note',s.note,{_del:true}]);return W}
/* اندفع بداله: حركة جديدة بنفس تفاصيل الشيك الأصلية، والسطور المربوطة بترجع عليها بالتاريخ الجديد */
export function payOps(r,{date,acct}){const s=J(r),m=mine(r),id=newId(),w=s.was,F=Object.fromEntries(Object.entries(w).filter(([,v])=>v!==''&&v!==false));if(F.who&&r.person)F.who=r.person;else if(w.type!=='ppl'&&r.person)F.who=r.person;if(w.type==='ppl')F.person=r.person;
  const W=[['tx',id,{...F,date,amount:r.amount,[m?'from':'to']:acct,memo:[r.memo,T('بدل الشيك الراجع','Instead of the returned cheque')+no(r)].filter(Boolean).join(' · ')}],...restore(s.links,{}).map(([k,i,f])=>f.paid?[k,i,f]:[k,i,{...f,tx:id,date}]),['tx',r.id,{chb:JSON.stringify({...s,st:'paid',pay:id})}]];
  /* السطر اللي فيه فاتورة ودفعة سوا: تاريخ الفاتورة بيضل، والدفعة بتنربط بالحركة الجديدة */
  for(const x of W)if(x[0]==='vbill'&&x[2].paid)x[2].tx=id;
  if(s.note&&data.get('note',s.note)&&!data.get('note',s.note)._del)W.push(['note',s.note,{done:true}]);return W}
const feeItem=()=>items('item').find(i=>/^(رسوم|عموله|عمولات|مصاريف)\s*(بنكيه|بنك|البنك)$/.test(norm(i.ar||''))||/^bank (fees?|charges?)$/i.test(i.en||''))?.id||'';
const open=(h,body,ok,fn)=>{const d=$('#dlg');if(d.open)d.close();d.className='ask npd';d.setAttribute('aria-label',h);
  d.innerHTML=`<h2>${h}</h2>${body}<p class="late" id="cbe" role="alert"></p><div class="row"><button type="button" class="btn" data-x="no">${t('cancel')}</button><button type="button" class="btn p" data-x="ok">${ok}</button></div>`;
  const q=s=>d.querySelector(s);q('[data-x=no]').onclick=()=>d.close();let busy=false;q('[data-x=ok]').onclick=async()=>{if(busy)return;busy=true;try{const e=await fn(q);if(e)q('#cbe').textContent=e;else if(d.open)d.close()}finally{busy=false}};d.showModal()};
const okD=x=>/^\d{4}-\d\d-\d\d$/.test(x||'');
actions.cbOpen=id=>{const r=data.get('tx',id);if(!r||!can(r)||r.chb)return;const m=mine(r),ac=A(acOf(r)),L=linked(r),w=r.person||r.who||L.map(([,x])=>x.who).find(Boolean)||'',P=live('person'),c=ac?.coin||r.amount.c;
  open('↩ '+T('رجع الشيك','Cheque returned'),`<p><b dir="ltr">${esc(mt(r.amount))}</b> · ${esc(titleOf('acct',ac))}</p>
   <label for="cbw">${m?T('لمين أعطيته؟','Who did you give it to?'):T('مين أعطاك ياه؟','Who gave it to you?')}</label>${w?`<p><b>${esc(pn(w))}</b></p>`:`<input id="cbw" list="cbl" autocomplete="off"><datalist id="cbl">${P.map(p=>`<option value="${esc(titleOf('person',p))}"></option>`).join('')}</datalist>`}
   <label for="cbd">${T('تاريخ الرجوع بكشف البنك','Return date on the statement')}</label><input type="date" id="cbd" value="${today()}">
   <label for="cbf">${T('رسوم البنك (إذا خصم)','Bank fee (if any)')} ${esc(c)}</label><input id="cbf" inputmode="decimal" dir="ltr" autocomplete="off">
   <label for="cbr">${m?T('ذكّرني أدفع بداله يوم (اختياري)','Remind me to pay on (optional)'):T('ذكّرني أحصّل بداله يوم (اختياري)','Remind me to collect on (optional)')}</label><input type="date" id="cbr">
   ${L.length?`<p class="mut">🔗 ${T('وبتنشال هالدفعة لحد ما تندفع من جديد من: ','Until it is paid again, this payment also leaves: ')}${esc([...new Set(L.map(([k])=>({vbill:T('كشف المعلم أو المورّد','the contractor statement'),cost:T('مصاريف البناء','building costs'),rentp:T('دفعات الإيجار','rent payments')})[k]))].join('، '))}</p>`:''}`,'↩ '+T('سجّل الرجوع','Record it'),async q=>{
    const date=q('#cbd').value;if(!okD(date)||date<r.date)return T('تاريخ الرجوع لازم يكون بعد تاريخ الشيك','The return date must not be before the cheque');if(isShut(date)||isShut(r.date))return t('mLocked');
    let fee=null;if(q('#cbf').value.trim()){try{fee=parseMoney(q('#cbf').value,c)}catch{fee=null}if(!fee||fee.n<0)return T('مبلغ الرسوم مش مكتوب صح','Check the fee')}
    let who=w;const W=[];if(!who){const n=q('#cbw').value.trim(),H=P.filter(p=>norm(titleOf('person',p))===norm(n)||norm(p.name||'')===norm(n));if(!n)return T('اكتب اسم الشخص','Enter the person');if(H.length>1)return T('في أكثر من شخص بنفس الاسم. افتح الحركة وحدد الشخص أول.','Several people share this name. Set the person on the move first.');if(H[0])who=H[0].id;else{who=newId();W.push(['person',who,{name:n,roles:['party']}])}}
    const O=backOps(r,{date,who,fee,due:okD(q('#cbr').value)?q('#cbr').value:'',item:feeItem()});if(!pn(who)){const N=O.find(x=>x[0]==='note');if(N)N[2].title+=' · '+W[0][2].name}
    if(!await run([...W,...O],T('✓ انسجّل الرجوع','✓ Return recorded')))return t('mLocked')})};
actions.cbPay=id=>{const r=data.get('tx',id);if(J(r)?.st!=='open')return;const m=mine(r),L=live('acct').filter(a=>!a.coin||a.coin===r.amount.c);
  open(m?'💵 '+T('دفعت بداله','Paid instead'):'💵 '+T('استلمت بداله','Collected instead'),`<p><b dir="ltr">${esc(mt(r.amount))}</b> · ${esc(pn(r.person))}</p><label for="cba">${m?T('من أي حساب؟','From which account?'):T('على أي حساب؟','Into which account?')}</label><select id="cba">${L.map(a=>`<option value="${esc(a.id)}" ${a.id===acOf(r)?'selected':''}>${esc(titleOf('acct',a))}</option>`).join('')}</select>
   <label for="cbd">${T('التاريخ','Date')}</label><input type="date" id="cbd" value="${today()}">`,T('سجّل','Record'),async q=>{const date=q('#cbd').value;if(!okD(date)||date<r.date)return T('التاريخ مش صحيح','Check the date');if(!q('#cba').value)return T('اختار الحساب','Choose an account');if(!await run(payOps(r,{date,acct:q('#cba').value}),T('✓ انسجّلت الدفعة الجديدة','✓ New payment recorded')))return t('mLocked')})};
actions.cbDone=async id=>{const r=data.get('tx',id),s=J(r);if(s?.st!=='open')return;if(!await ask(T('بينشال من قائمة الشيكات الراجعة وبيوقف التذكير، بلا ما تنسجّل أي دفعة. أكمل؟','It leaves the returned list and the reminder stops, with no payment recorded. Continue?'),T('سكّره','Close it'),t('cancel')))return;const W=[['tx',id,{chb:JSON.stringify({...s,st:'closed'})}]];if(s.note&&data.get('note',s.note))W.push(['note',s.note,{done:true}]);return run(W,T('✓ تسكّر','✓ Closed'))};
actions.cbOff=async id=>{const r=data.get('tx',id);if(!J(r)||J(r).st==='paid')return;if(!await ask(T('بتنحذف حركة الرجوع والرسوم، والشيك بيرجع زي ما كان. أكمل؟','The return and the fee are deleted and the cheque goes back to how it was. Continue?'),T('الغي الرجوع','Cancel the return'),t('cancel')))return;return run(cancelOps(r),T('✓ رجع الشيك زي ما كان','✓ Restored'))};
const ln=(id,l)=>{const x=data.get('tx',id);return x&&!x._del?`<li><a href="${KINDS.tx.home}/${esc(id)}">${l} <b dir="ltr">${esc(mt(x.amount))}</b> · ${esc(dateText(x.date))}</a></li>`:''};
function box(r){
  if(r.chbOf){const c=data.get('tx',r.chbOf);return c&&!c._del?`<p class="info">↩ ${T('هالحركة تابعة لشيك راجع.','This belongs to a returned cheque.')} <a href="${KINDS.tx.home}/${esc(c.id)}">${T('افتح الشيك','Open the cheque')}</a></p>`:''}
  const s=J(r),m=mine(r);if(!s)return !can(r)?'':isChq(r)?`<p class="np"><button class="btn" data-act="cbOpen" data-v="${esc(r.id)}">↩ ${T('رجع الشيك','The cheque was returned')}</button></p>`:(A(acOf(r))?.type||'bank')==='bank'?`<p class="np"><button class="btn sm" data-act="cbOpen" data-v="${esc(r.id)}">↩ ${T('كان شيك ورجع؟','Was it a cheque that was returned?')}</button></p>`:'';
  const b=(a,l,p='')=>`<button class="btn ${p}" data-act="${a}" data-v="${esc(r.id)}">${l}</button>`;
  return `<section class="panel ${s.st==='open'?'warnbox':''}" id="chqback" data-op="1"><h2>↩ ${T('شيك راجع','Returned cheque')} · ${esc(dateText(s.date))}</h2><p>${s.st==='open'?(m?T('المبلغ لسا مطلوب منك.','You still owe this amount.'):T('المبلغ لسا إلك عنده.','This amount is still owed to you.')):s.st==='paid'?'✅ '+(m?T('دفعت بداله.','Paid instead.'):T('استلمت بداله.','Collected instead.')):T('تسكّر بلا دفعة جديدة.','Closed with no new payment.')} ${esc(pn(r.person))}</p>
   <ul class="plain">${ln(s.rt,T('↩ رجوع المبلغ','↩ Amount back'))}${s.fee?ln(s.fee,T('🏦 رسوم البنك','🏦 Bank fee')):''}${s.pay?ln(s.pay,T('💵 الدفعة الجديدة','💵 New payment')):''}</ul>
   <div class="row start np">${s.st==='open'?b('cbPay','💵 '+(m?T('دفعت بداله','I paid instead'):T('استلمت بداله','I collected instead')),'p')+b('cbDone','✓ '+T('سكّره بلا دفعة','Close without payment')):''}${s.st!=='paid'?b('cbOff',T('الغي الرجوع','Cancel the return')):''}</div></section>`}
{const o=KINDS.tx.top;KINDS.tx.top=r=>box(r)+(o?o(r):'')}
{const o=KINDS.tx.name;KINDS.tx.name=r=>o(r)+(r.chb?' · ↩ '+T('راجع','returned'):r.chbOf&&r.type==='ppl'?' · ↩ '+T('رجوع شيك','cheque return'):'')}
{const o=KINDS.tx.lead;KINDS.tx.lead={...o,v:r=>o.v(r)+(r.chb?' · ↩ '+T('راجع','returned'):'')}}
/* فوق قائمة الحركات: الشيكات الراجعة اللي لسا ما تسكّرت */
export const pending=()=>live('tx').filter(r=>r.chb&&back(r)==='open').sort((a,b)=>(a.date||'').localeCompare(b.date||''));
{const o=KINDS.tx.head;KINDS.tx.head=(...a)=>{const L=pending();return (L.length?`<section class="panel warnbox" id="cbList"><h2>↩ ${T('شيكات راجعة لسا مفتوحة','Returned cheques still open')} (${L.length})</h2><ul class="plain">${L.map(r=>`<li><a href="${KINDS.tx.home}/${esc(r.id)}">${mine(r)?'🔴 '+T('مطلوب منك لـ','You owe'):'🟢 '+T('إلك عند','Owed by')} <b>${esc(pn(r.person))}</b> · <b dir="ltr">${esc(mt(r.amount))}</b> · ${esc(dateText(r.date))}</a></li>`).join('')}</ul></section>`:'')+(o?o(...a):'')}}
