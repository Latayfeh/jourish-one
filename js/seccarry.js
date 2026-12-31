/* التأمين بيمشي من عقد لعقد: سجل واحد (secd) وخط سيره mv = [{g عقد، d تاريخ، u زاد، b رجع منه، x انخصم، w السبب، t حركاته}].
   العقد الأول بـ gr. النقل بلا فرق ما بيكتب أي حركة. حركة الفرق إذا انحذفت بيبطل حسابها والنقل بيضل */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {isShut} from './money.js';
import {moneyText,dateText,titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,actions,forms,ask,toast} from './ui.js';
import {START,show,put,accts,F,err} from './pdc.js';
import {contracts,perH,per} from './rentfee.js';
import {isBack,cur,dl,hasG,tx,out,flow,backTx,payFix,money,secAll,cutN} from './rentsec.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=(n,c)=>moneyText({n,c})+' '+c,okD=x=>/^\d{4}-\d\d-\d\d$/.test(x||''),L=()=>data.list('pdc').filter(r=>!r._del&&!r._arc&&r.due&&r.amount),con=g=>g?contracts(L().filter(r=>r.gr===g))[0]:null,byD=(a,b)=>(a.d||'').localeCompare(b.d||'');
const nm=r=>`${KINDS.secd.name(r)}${r.date?' · '+T('مدفوع','paid')+' '+dateText(r.date):''}`,held=dir=>secAll().filter(r=>!isBack(r)&&(r.dir||'out')===dir);
const opts=dir=>`<option value="">${T('لا، تأمين جديد أو بلا تأمين','No, a new deposit or none')}</option>${held(dir).map(r=>`<option value="${esc(r.id)}">${esc(nm(r))}</option>`).join('')}`;
/* ---- بشاشة العقد ---- */
export const carF=dir=>`<div id="scB" ${held('out').length+held('in').length?'':'hidden'}><div class="pcg">${F('scR',T('تأمين مسجّل ولسا ما رجع؟','A deposit still held?'),`<select id="scR">${opts(dir)}</select>`)}
  <div class="f" id="scKb" hidden><label for="scK">${T('شو صار فيه مع هالعقد؟','What happened with this contract?')}</label><select id="scK"><option value="same">➡️ ${T('انتقل زي ما هو','Carried over as is')}</option><option value="up">▲ ${T('انتقل وزاد','Carried over, increased')}</option><option value="less">▼ ${T('انتقل ونقص','Carried over, reduced')}</option><option value="done">✅ ${T('رجع وخلص','Returned and closed')}</option></select></div>
  <div class="f" id="scUb" hidden><label for="scU">${T('كم زاد؟ (الفرق بس)','Increase (difference only)')}</label><input id="scU" inputmode="decimal" dir="ltr" autocomplete="off" data-show></div>
  <div class="f" id="scVb" hidden><label for="scV">${T('كم رجع منه؟','How much came back?')}</label><input id="scV" inputmode="decimal" dir="ltr" autocomplete="off" data-show></div>
  <div class="f" id="scXb" hidden><label for="scX">${T('كم انخصم صيانة؟ (إذا في)','Repairs deducted (if any)')}</label><input id="scX" inputmode="decimal" dir="ltr" autocomplete="off" data-show></div>
  <div class="f" id="scWb" hidden><label for="scW">${T('سبب الخصم','Reason')}</label><input id="scW" dir="auto" maxlength="200"></div>
  <div class="f" id="scDb" hidden><label for="scD">${T('التاريخ (فاضي = بداية العقد)','Date (blank = contract start)')}</label><input type="date" id="scD"></div>
  <div class="f" id="scAb" hidden><label for="scA">${T('الحساب (فاضي = حساب التأمين)','Account (blank = the deposit account)')}</label><select id="scA"><option value=""></option>${accts('','')}</select></div></div><p class="mut" id="scI" aria-live="polite"></p></div>`;
export const carOpts=()=>{const s=$('#scR');if(!s)return;const v=s.value;s.innerHTML=opts($('#pcR').value);s.value=[...s.options].some(o=>o.value===v)?v:'';paint()};
export const carPick=gr=>{const s=$('#scR'),r=s&&held($('#pcR').value).find(r=>hasG(r,gr));if(r){s.value=r.id;$('#pcS').open=true;paint()}};
function paint(){const r=data.get('secd',$('#scR').value),k=$('#scK').value,h=(q,on)=>{$(q).hidden=!on};h('#scKb',r);h('#scUb',r&&k==='up');h('#scVb',r&&k==='less');for(const q of ['#scXb','#scWb'])h(q,r&&(k==='less'||k==='done'));for(const q of ['#scDb','#scAb'])h(q,r&&k!=='same');if($('#scN'))$('#scN').hidden=!!r;
  const c=r?.amount.c,n=q=>money(q,c)?.n||0,z=r?cur(r)+(k==='up'?n('#scU'):k==='less'?-n('#scV')-n('#scX'):0):0;$('#scI').textContent=!r?'':k==='same'?T(`التأمين بيكمّل ${mt(z,c)} مع هالعقد، بلا أي حركة على الحسابات.`,`The deposit continues at ${mt(z,c)}, no entries.`):k==='done'?T(`بيرجع ${mt(Math.max(0,cur(r)-n('#scX')),c)} والتأمين بيتسكّر.`,`${mt(Math.max(0,cur(r)-n('#scX')),c)} comes back and the deposit closes.`):T(`التأمين بيصير ${mt(z,c)}.`,`The deposit becomes ${mt(z,c)}.`)}
document.addEventListener('input',e=>{if(/^sc[RKUVX]$/.test(e.target.id)&&$('#scI')&&e.target.closest('#dlg'))paint()});
/* null = ما في نقل، {e} خطأ، وإلا {N كتابة، U تراجع} */
export function carW({gr,c,d,acct}){const r=data.get('secd',$('#scR')?.value||'');if(!r||r._del||isBack(r))return null;const k=$('#scK').value,o=r.mv||[],rc=r.amount.c,old={mv:o,gr:r.gr||''},mv=m=>({mv:[...o,{g:gr,d,...m}].sort(byD)});
  if(rc!==c)return {e:T('عملة التأمين غير عملة العقد','The deposit has another currency')};if(hasG(r,gr))return null;
  if(k==='same')return {N:[['secd',r.id,mv({})]],U:[['secd',r.id,old]]};
  const td=today(),date=$('#scD').value||(d<today()?d:td),a=$('#scA').value||r.acct||acct||'',rd=q=>{if(!$(q).value.trim())return 0;const x=money(q,rc);return x?x.n:NaN},u=k==='up'?rd('#scU'):0,b=k==='less'?rd('#scV'):0,x=k==='up'?0:rd('#scX'),w=x?$('#scW').value.trim():'';
  if(!okD(date)||date>td||r.date&&date<r.date)return {e:T('تاريخ التأمين ناقص أو غلط','The deposit date is missing or wrong')};
  if(isNaN(u+b+x)||k==='up'&&!u||k==='less'&&!(b+x))return {e:T('اكتب مبلغ فرق التأمين','Enter the deposit difference')};
  if(k==='less'&&b+x>=cur(r))return {e:T('الفرق قد التأمين كله أو أكثر. اختار «رجع وخلص».','That is the whole deposit. Choose returned and closed.')};if(x>cur(r))return {e:T('مبلغ الخصم أكبر من التأمين','The deduction exceeds the deposit')};
  if(date>=START&&!a)return {e:T('اختار حساب التأمين','Choose the deposit account')};if(date>=START&&data.get('acct',a)?.coin!==rc)return {e:T('عملة حساب التأمين غير عملته','The deposit account has another currency')};if(isShut(date))return {e:T('الشهر مقفول، افتحه أول','That month is closed')};
  const P=payFix(r,date),go=!!(tx(r.tx)||P.N.length),TX=!go?[]:(u?[flow(r,out(r),date>=START,date,{n:u,c:rc},a,T('زيادة تأمين شقة','Rent deposit increase'))]:backTx(r,date,a,x,w,k==='done'?cur(r):b+x)).map(y=>['tx',newId(),y]),t=TX.map(y=>y[1]).join();
  const f=k==='done'?{st:'back',rdate:date,cut:x?{n:x,c:rc}:'',why:w,bk:t}:{...mv({d:date,...(u?{u}:{}),...(b?{b}:{}),...(x?{x}:{}),...(w?{w}:{}),...(t?{t}:{})})};
  return {N:[...P.N,...TX,['secd',r.id,{...f,...P.f}]],U:[...P.N,...TX].map(([q,i])=>[q,i,{_del:true}]).concat([['secd',r.id,k==='done'?{st:'held',rdate:'',cut:'',why:'',bk:'',tx:r.tx||''}:{...old,tx:r.tx||''}]])}}
/* ---- بجدول العقود: كم التأمين بهالعقد ومن وين انتقل ---- */
const at=(r,g)=>{const M=[...(r.mv||[])].sort(byD),i=M.findLastIndex(m=>m.g===g);return M.slice(0,i+1).reduce((a,m)=>a+dl(m),r.amount.n)},yr=g=>{const x=con(g);return x?per(x)[0].slice(0,4):''};
export const carNote=g=>secAll().filter(r=>hasG(r,g)).map(r=>`<br><small>🛡 <a href="${KINDS.secd.home}/${esc(r.id)}">${T('تأمين','Deposit')} <bdi dir="ltr">${esc(mt(at(r,g),r.amount.c))}</bdi></a>${r.gr&&r.gr!==g?`<br>➡️ ${T('منقول من عقد','carried from')} ${yr(r.gr)}`:''}</small>`).join('');
/* ---- خط السير بصفحة التأمين ---- */
export function carTrail(r){const c=r.amount.c,b=n=>`<bdi dir="ltr">${esc(mt(n,c))}</bdi>`,cn=g=>{const x=con(g);return x?perH(x):T('عقد محذوف','a deleted contract')};let n=r.amount.n;const row=(d,t,z,v='')=>`<tr><td>${esc(dateText(d||''))}</td><td>${t}</td><td class="num">${b(z)}</td><td class="np">${v}</td></tr>`,R=[row(r.date,T('اندفع','Paid')+(r.gr?' · '+T('عقد','contract')+' '+cn(r.gr):''),n)];
  (r.mv||[]).map((m,i)=>({m,i})).sort((p,q)=>byD(p.m,q.m)).forEach(({m,i})=>{const q=dl(m),live=q||!m.t;n+=q;R.push(row(m.d,'➡️ '+T('انتقل لعقد','Carried to')+' '+cn(m.g)+(!live?'':(m.u?` · ▲ ${T('زاد','increased')} ${b(m.u)}`:'')+(m.b?` · ▼ ${T('رجع منه','came back')} ${b(m.b)}`:'')+(m.x?` · 🔧 ${T('انخصم','deducted')} ${b(m.x)}${m.w?' ('+esc(m.w)+')':''}`:'')),n,q&&!isBack(r)?`<button class="btn sm" data-act="scUn" data-v="${esc(r.id)}|${i}">${T('ألغي الفرق','Undo')}</button>`:''))});
  if(isBack(r))R.push(row(r.rdate,'✅ '+T('رجع','Returned')+' '+b(n-cutN(r))+(cutN(r)?` · 🔧 ${T('انخصم','deducted')} ${b(cutN(r))}`:''),0));
  return `<h3>🧭 ${T('خط سير التأمين','Deposit history')}</h3><div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('شو صار','What happened')}</th><th class="num">${T('التأمين','Deposit')}</th><th class="np"></th></tr></thead><tbody>${R.join('')}</tbody></table></div>${L().some(x=>x.gr)?`<p class="np"><button class="btn sm" data-act="scLink" data-v="${esc(r.id)}">🔗 ${T('اربطه بالعقود','Link to contracts')}</button></p>`:''}`}
actions.scUn=async v=>{const [id,i]=v.split('|'),r=data.get('secd',id),m=r?.mv?.[+i];if(!m||isBack(r)||!dl(m))return;if(cur(r)-dl(m)<=0)return toast(T('ألغي النقص اللي بعده أول','Undo the later reduction first'));const X=String(m.t||'').split(',').map(tx).filter(Boolean);if(X.some(x=>isShut(x.date)))return toast(T('الشهر مقفول','That month is closed'));
  if(!await ask(T('بينلغى فرق التأمين وحركاته بتنحذف، والتأمين بيضل منقول زي ما هو. أكمل؟','The difference and its entries are removed; the deposit stays carried. Continue?'),T('ألغي الفرق','Continue'),T('لا','No')))return;
  await put([...X.map(x=>['tx',x.id,{_del:true}]),['secd',id,{mv:r.mv.map((q,j)=>j===+i?{g:q.g,d:q.d}:q)}]],[...X.map(x=>['tx',x.id,{_del:false}]),['secd',id,{mv:r.mv}]],T('✓ انلغى الفرق','✓ Undone'))};
/* ---- ربط تأمين مسجّل بعقود مسجّلة ---- */
let K='';
actions.scLink=id=>{const r=data.get('secd',id);if(!r)return;K=id;const C=contracts(L().filter(x=>(x.dir||'out')===(r.dir||'out')&&x.amount.c===r.amount.c)).sort((a,b)=>per(a)[0].localeCompare(per(b)[0]));show('',T('هالتأمين مع أي عقود؟','Which contracts share this deposit?'),`<form data-form="scLink" novalidate><p><b>${esc(nm(r))}</b></p><p class="mut">${T('علّم كل عقد ضل التأمين فيه. ما بينكتب أي حركة.','Tick every contract the deposit stayed with. No entries are written.')}</p>${C.map(x=>{const k=(r.mv||[]).some(m=>m.g===x.gr&&dl(m));return `<p><label><input type="checkbox" class="scC" value="${esc(x.gr)}" data-d="${per(x)[0]}" ${hasG(r,x.gr)?'checked':''} ${k?'disabled':''}> ${perH(x)}${x.r.ll?' · '+esc(x.r.ll):''}${x.r.prop&&data.get('prop',x.r.prop)?' · 🏠 '+esc(titleOf('prop',data.get('prop',x.r.prop))):''}${k?' 🔒':''}</label></p>`}).join('')||`<p>${T('ما في عقود بنفس عملة التأمين.','No contracts in this currency.')}</p>`}<p class="err" id="pce" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('احفظ','Save')}</button></div></form>`)};
forms.scLink=async()=>{const r=data.get('secd',K);if(!r)return;const B=[...document.querySelectorAll('#dlg .scC')],all=new Set(B.map(b=>b.value)),mon=(r.mv||[]).filter(m=>dl(m)),mg=new Set(mon.map(m=>m.g)),on=B.filter(b=>b.checked&&!mg.has(b.value)).map(b=>({g:b.value,d:b.dataset.d}));
  /* عقد مش ظاهر بالقائمة (محذوف مثلاً) بيضل زي ما هو */
  const rest=(r.mv||[]).filter(m=>!dl(m)&&!all.has(m.g)),gr=r.gr&&(!all.has(r.gr)||on.some(x=>x.g===r.gr))?r.gr:on[0]?.g||'',mv=[...mon,...rest,...on.filter(x=>x.g!==gr)].sort(byD);
  $('#dlg').close();await put([['secd',r.id,{gr,mv}]],[['secd',r.id,{gr:r.gr||'',mv:r.mv||[]}]],T('✓ انربط التأمين بالعقود','✓ Deposit linked'))};
