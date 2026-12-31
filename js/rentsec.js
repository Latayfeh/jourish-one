/* تأمين الشقة: مبلغ عند المالك (أو للمستأجر عندي) بيرجع كامل أو بعد خصم صيانة. مش مصروف: دين على اللي ماسكه.
   secd: dir out|in، amount، date، acct، st held|back، rdate، cut، why، tx (حركة الدفع)، bk (حركات الاسترداد مفصولة بفاصلة).
   اللي رجع قبل 2027 للعلم بس بلا أي حركة. اللي اندفع قبل 2027 ولسا عندهم: دين بس، بلا تأثير على حساب */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {isShut} from './money.js';
import {moneyText,dateText,parseMoney,titleOf,items} from './fields.js';
import {kbox} from './repwin.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms,ask,toast} from './ui.js';
import {START,show,put,accts,F,err,recs} from './pdc.js';
import {carF,carTrail} from './seccarry.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=m=>m?moneyText(m)+' '+m.c:'',okD=x=>/^\d{4}-\d\d-\d\d$/.test(x||''),live=()=>data.list('secd').filter(r=>!r._del&&!r._arc&&r.amount),pn=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'';
export const out=r=>(r.dir||'out')==='out',tx=id=>{const x=id&&data.get('tx',id);return x&&!x._del?x:null},bkOf=r=>String(r.bk||'').split(',').map(tx).filter(Boolean);
/* رجع؟ إذا انحذفت حركات استرداده بيرجع «لسا ما رجع» */
export const isBack=r=>r.st==='back'&&(!r.bk||!!bkOf(r).length);
/* فروقات النقل من عقد لعقد (seccarry): اللي انحذفت حركته ما بينحسب */
const okM=m=>!m.t||m.t.split(',').some(tx),mvS=(r,k)=>(r.mv||[]).filter(okM).reduce((a,m)=>a+(m[k]||0),0);
export const dl=m=>okM(m)?(m.u||0)-(m.b||0)-(m.x||0):0,cur=r=>r.amount.n+(r.mv||[]).reduce((a,m)=>a+dl(m),0),hasG=(r,g)=>!!g&&(r.gr===g||(r.mv||[]).some(m=>m.g===g)),secAll=()=>live();
export const cutN=r=>isBack(r)&&r.cut?.n||0;const net=r=>({n:cur(r)-cutN(r),c:r.amount.c}),retN=r=>mvS(r,'b')+(isBack(r)?net(r).n:0),cutA=r=>mvS(r,'x')+cutN(r);
const stN=r=>!isBack(r)?'🛡 '+(out(r)?T('محفوظ لدى المؤجر','Held by the landlord'):T('محفوظ لدينا لصالح المستأجر','Held by us for the tenant')):cutN(r)?'🔧 '+(out(r)?T('مُسترد بعد خصم الصيانة','Refunded less repairs'):T('أُعيد للمستأجر بعد خصم الصيانة','Refunded to the tenant less repairs')):'✅ '+(out(r)?T('مُسترد بالكامل','Refunded in full'):T('أُعيد للمستأجر بالكامل','Refunded to the tenant in full'));
KINDS.secd.name=r=>[T('تأمين','Deposit'),pn(r.person),mt(r.amount&&{n:isBack(r)?r.amount.n+mvS(r,'u'):cur(r),c:r.amount.c})].filter(Boolean).join(' · ');
KINDS.secd.badge=stN;
const sums=(L,f)=>{const M=new Map();for(const r of L){const n=f(r);if(n)M.set(r.amount.c,(M.get(r.amount.c)||0)+n)}return [...M].map(([c,n])=>mt({n,c})).join(' + ')||'—'};
const figs=L=>{const H=L.filter(r=>!isBack(r));return [[T('تأمينات لنا لدى الغير','Our deposits held by others'),sums(H.filter(out),cur),'pos'],[T('تأمينات للغير لدينا','Deposits we hold'),sums(H.filter(r=>!out(r)),cur),'neg'],[T('المبالغ المستردة','Refunded'),sums(L,retN)],[T('المخصوم للصيانة','Deducted for repairs'),sums(L,cutA)]]};
export const secRows=(from='',to='')=>live().filter(r=>(!from||(r.date||'')>=from)&&(!to||(r.date||'')<=to)).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
export const secTable=L=>kbox(figs(L))+`<div class="tw"><table class="stmt"><thead><tr><th>${T('تاريخ الدفع','Paid on')}</th><th>${T('الشخص أو الجهة','With')}</th><th class="num">${T('التأمين','Deposit')}</th><th>${T('الحالة','Status')}</th><th>${T('تاريخ الاسترداد','Refunded on')}</th><th class="num">${T('الخصم','Deduction')}</th><th class="num">${T('المبلغ المسترد','Refunded')}</th></tr></thead><tbody>${L.map(r=>`<tr><td>${esc(dateText(r.date||''))}</td><td>${out(r)?'🔴':'🟢'} ${esc(pn(r.person))}</td><td class="num" dir="ltr">${esc(mt({n:r.amount.n+mvS(r,'u'),c:r.amount.c}))}</td><td>${stN(r)}${cutN(r)&&r.why?`<br><small>${esc(r.why)}</small>`:''}</td><td>${isBack(r)?esc(dateText(r.rdate||'')):''}</td><td class="num" dir="ltr">${cutA(r)?esc(mt({n:cutA(r),c:r.amount.c})):''}</td><td class="num" dir="ltr">${isBack(r)||retN(r)?esc(mt({n:retN(r),c:r.amount.c})):''}</td></tr>`).join('')}</tbody></table></div>`;
KINDS.secd.head=()=>{const L=live();return `<p class="row start np"><button class="btn p" data-act="psNew">➕ ${T('سجّل تأمين شقة','Record a deposit')}</button><a class="btn" href="${KINDS.pdc.home}">🧾 ${T('شيكات العقود','Contract cheques')}</a></p>`+(L.length?`<section class="panel" id="secL" data-op="1"><h2>🛡 ${T('ملخص التأمينات','Deposits summary')}</h2>${kbox(figs(L)).replace('class="k"','class="k kpis"')}</section>`:'')};
const b=(a,id,l,p='')=>`<button class="btn sm ${p}" data-act="${a}" data-v="${esc(id)}">${l}</button>`;
KINDS.secd.top=r=>{const x=tx(r.tx),B=bkOf(r),k=isBack(r),bad=x&&(x.amount.n!==r.amount.n||x.amount.c!==r.amount.c);return `<section class="panel" data-op="1"><h2>${stN(r)}</h2>${k?`<p>${T('رجع','Returned')} <b dir="ltr">${esc(mt(net(r)))}</b>${r.rdate?' · '+esc(dateText(r.rdate)):''}${cutN(r)?` · ${T('انخصم','Deducted')} <b dir="ltr">${esc(mt(r.cut))}</b>${r.why?' ('+esc(r.why)+')':''}`:''}</p>`:''}
  ${bad?`<p class="late">⚠️ ${T('مبلغ التأمين غير مبلغ حركته. عدّل الحركة كمان.','The amount differs from its entry. Edit the entry too.')}</p>`:''}${[x,...B].filter(Boolean).map(x=>`<p><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(KINDS.tx.name(x))} · ${esc(dateText(x.date))}</a></p>`).join('')}${!x&&!B.length?`<p class="mut">${T('للعلم بس، بلا أي حركة على الحسابات.','Information only, no entries.')}</p>`:''}
  ${carTrail(r)}<p class="row start np">${k?b('psUn',r.id,T('لسا ما رجع، ألغي الاسترداد','Not returned yet')):b('psBack',r.id,'↩ '+(out(r)?T('رجعلي التأمين','I got it back'):T('رجّعته للمستأجر','I gave it back')),'p')}</p></section>`};
/* ---- الحركات ---- */
export const flow=(r,give,moved,date,amount,acct,memo)=>{const x={type:'ppl',dir:give?'give':'take',person:r.person,date,amount,memo};if(moved){x.moved=true;x[give?'from':'to']=acct}if(r.prop)x.prop=r.prop;return x};
const payTx=(r)=>{const m=r.date>=START;return flow(r,out(r),m,!m&&isShut(r.date)?today():r.date,r.amount,r.acct,T('تأمين شقة','Rent deposit')+(m?'':' ('+T('مدفوع من','paid on')+' '+dateText(r.date)+')'))};
/* الاسترداد: المبلغ كامل بيسكّر الدين، والخصم مصروف (أو دخل إذا أنا الخاصم)، والصافي على الحساب هو اللي رجع فعلاً */
const fixItem=ty=>items('item').find(i=>(!i.type||i.type===ty)&&/صيان|mainten|repair/.test(norm((i.ar||'')+' '+(i.en||''))))?.id;
export function backTx(r,date,acct,cut,why,n=cur(r)){const m=date>=START,g=!out(r),L=[flow(r,g,m,date,{n,c:r.amount.c},acct,n<cur(r)?T('رجع جزء من تأمين شقة','Part of a rent deposit returned'):T('استرداد تأمين شقة','Rent deposit returned'))];
  if(m&&cut){const ty=out(r)?'out':'in',x={type:ty,date,amount:{n:cut,c:r.amount.c},[out(r)?'from':'to']:acct,who:r.person,memo:T('خصم من تأمين الشقة','Deducted from the rent deposit')+(why?' · '+why:'')},i=fixItem(ty);if(i)x.item=i;if(out(r)&&r.prop)x.prop=r.prop;L.push(x)}return L}
/* ---- خانات التأمين: بشاشة شيكات العقد وبشاشته لحاله ---- */
export const secF=(own,dir='out')=>`${own?'':carF(dir)+'<div id="scN">'}<div class="pcg">${F('psV',T('مبلغ التأمين','Deposit amount'),`<input id="psV" inputmode="decimal" dir="ltr" autocomplete="off" data-show>`)}
  ${F('psD',T('تاريخ دفعه','Paid on'),`<input type="date" id="psD">`)}
  ${F('psA',own?T('على أي حساب؟','Account'):T('الحساب (فاضي = حساب الشيكات)','Account (blank = the cheques account)'),`<select id="psA"><option value=""></option>${accts('','')}</select>`)}
  ${F('psS',T('شو صار فيه؟','What happened to it?'),`<select id="psS"><option value="held">🛡 ${T('ما زال محفوظ','Still held')}</option><option value="full">✅ ${T('مُسترد بالكامل','Refunded in full')}</option><option value="cut">🔧 ${T('مُسترد بعد خصم الصيانة','Refunded less repairs')}</option></select>`)}
  <div class="f" id="psRb" hidden><label for="psR">${T('رجع بتاريخ','Returned on')}</label><input type="date" id="psR"></div>
  <div class="f" id="psXb" hidden><label for="psX">${T('مبلغ الخصم','Deducted amount')}</label><input id="psX" inputmode="decimal" dir="ltr" autocomplete="off" data-show></div>
  <div class="f" id="psWb" hidden><label for="psW">${T('سبب الخصم','Reason')}</label><input id="psW" dir="auto" maxlength="200"></div></div><p class="mut" id="psI"></p>${own?'':'</div>'}`;
/* تأمين بلا حركة دفع وصار إله حركة من 2027: بتنكتب حركة دفعه أول كدين بس */
export const payFix=(r,date)=>{if(tx(r.tx)||date<START)return {N:[],f:{}};const q=newId(),y={...r,amount:{n:r.amount.n+(r.mv||[]).filter(m=>!m.t).reduce((a,m)=>a+dl(m),0),c:r.amount.c},date:r.date||date};return {N:[['tx',q,payTx({...y,date:y.date>=START?'2026-12-31':y.date})]],f:{tx:q}}};
export const money=(s,c)=>{try{const a=parseMoney($(s).value.trim(),c);return a?.n>0?a:null}catch{return null}};
document.addEventListener('input',e=>{if(!e.target.closest?.('#dlg')||!$('#psS'))return;const s=$('#psS').value,d=$('#psD').value,z=$('#psR').value;if($('#psRb'))$('#psRb').hidden=s==='held';$('#psXb').hidden=$('#psWb').hidden=s!=='cut';
  $('#psI').textContent=!$('#psV').value.trim()||!d?'':s!=='held'&&d<START&&z&&z<START?T('📁 للعلم بس: بلا أي تأثير على الحسابات.','Information only, no effect on accounts.'):d<START?T('ما بيأثر على رصيد الحسابات، بس بيظهر إنه دين لحد ما يرجع.','No account effect, shown as a debt until returned.'):T('مش مصروف: بيطلع من الحساب وبيضل دين لحد ما يرجع.','Not an expense: a debt until returned.')});
/* null = ما في تأمين، {e} = خطأ، وإلا {W:(الشخص، العقد)=>سجلات} */
export function secW({dir,c,acct,prop,lease,gr,def}){if(!$('#psV')?.value.trim())return null;const amount=money('#psV',c),date=$('#psD').value||def,s=$('#psS').value,a=$('#psA').value||acct||'',td=today();
  if(!amount)return {e:T('مبلغ التأمين غلط','The deposit amount is wrong')};if(!okD(date)||date>td)return {e:T('تاريخ التأمين ناقص أو بالمستقبل','The deposit date is missing or in the future')};
  if(a&&data.get('acct',a)?.coin!==c)return {e:T('عملة حساب التأمين غير عملته','The deposit account has another currency')};
  const r={dir,amount,date,st:'held'};if(a)r.acct=a;if(prop)r.prop=prop;if(lease)r.lease=lease;if(gr)r.gr=gr;let cut=0,rd='';
  if(s!=='held'){rd=$('#psR').value;if(!okD(rd)||rd>td||rd<date)return {e:T('تاريخ استرداد التأمين ناقص أو غلط','The return date is missing or wrong')};if(s==='cut'){const x=money('#psX',c);if(!x||x.n>amount.n)return {e:T('مبلغ الخصم ناقص أو أكبر من التأمين','The deduction is missing or above the deposit')};cut=x.n;r.cut=x;if($('#psW').value.trim())r.why=$('#psW').value.trim()}r.st='back';r.rdate=rd}
  const info=rd&&rd<START;if(!a&&(date>=START||rd>=START))return {e:T('اختار حساب التأمين','Choose the deposit account')};if([date>=START&&date,rd>=START&&rd].some(d=>d&&isShut(d)))return {e:T('الشهر مقفول، افتحه أول','That month is closed')};
  return {W:(who,doc)=>{r.person=who;if(doc)r.doc=doc;const O=[];if(!info){r.tx=newId();O.push(['tx',r.tx,payTx(r)]);if(rd){const B=backTx(r,rd,a,cut,r.why).map(x=>['tx',newId(),x]);r.bk=B.map(x=>x[1]).join();O.push(...B)}}return [['secd',newId(),r],...O]}}}
/* ---- تأمين لحاله ---- */
actions.psNew=()=>{const c=data.lastCoin()||'AED';show('olw',T('تأمين شقة','Rent deposit'),`<form data-form="psNew" novalidate><div class="pcg">
  ${F('pqR',T('التأمين','The deposit'),`<select id="pqR"><option value="out">🔴 ${T('أنا دفعته للمالك','I paid it to the owner')}</option><option value="in">🟢 ${T('المستأجر دفعه إلي','The tenant paid me')}</option></select>`)}
  ${F('pqP',T('لمين أو من مين؟','With whom?'),`<input id="pqP" list="pqL" autocomplete="off" dir="auto"><datalist id="pqL">${data.list('person').filter(p=>!p._del&&!p._arc).map(p=>`<option value="${esc(titleOf('person',p))}"></option>`).join('')}</datalist>`)}
  ${F('pqC',T('العملة','Currency'),`<select id="pqC">${[...new Set([c,'AED','JOD','ILS','USD',...data.list('acct').filter(a=>!a._del).map(a=>a.coin)])].filter(Boolean).map(x=>`<option ${x===c?'selected':''}>${esc(x)}</option>`).join('')}</select>`)}
  ${F('pqH',T('عن أي عقار؟ (اختياري)','Property (optional)'),`<select id="pqH">${recs('prop')}</select>`)}</div>${secF(1)}<p class="err" id="pce" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('احفظ التأمين','Save')}</button></div></form>`)};
document.addEventListener('input',e=>{if(e.target.id==='psA'&&$('#pqC')){const c=data.get('acct',e.target.value)?.coin;if(c)$('#pqC').value=c}});
let busy=false;
/* الاسم المكتوب: موجود، أو جديد بينضاف */
export function whoOf(nm){if(!nm)return {e:T('اكتب الاسم','Enter the name')};const M=data.list('person').filter(p=>!p._del&&!p._arc&&(norm(titleOf('person',p))===norm(nm)||norm(p.name||'')===norm(nm)));return M.length>1?{e:T('في أكثر من واحد بنفس الاسم، اكتب الاسم الكامل','Several people share this name')}:{id:M[0]?.id}}
forms.psNew=async()=>{if(busy)return;const nm=$('#pqP').value.trim(),w=whoOf(nm);if(w.e)return err(w.e);const S=secW({dir:$('#pqR').value,c:$('#pqC').value,prop:$('#pqH').value});if(!S)return err(T('اكتب مبلغ التأمين','Enter the deposit amount'));if(S.e)return err(S.e);
  busy=true;try{const id=w.id||newId(),W=[...(w.id?[]:[['person',id,{name:nm,roles:['party']}]]),...S.W(id)];$('#dlg').close();await put(W,W.map(([k,i])=>[k,i,{_del:true}]),T('✓ انحفظ التأمين','✓ Deposit saved'))}finally{busy=false}};
/* ---- الاسترداد ---- */
let K=null;
actions.psBack=id=>{const r=data.get('secd',id);if(!r||isBack(r))return;K=id;show('',out(r)?T('رجعلي التأمين','I got the deposit back'):T('رجّعت التأمين','I returned the deposit'),`<form data-form="psBack" novalidate><p><b>${esc(KINDS.secd.name(r))}</b></p>${F('pbD',T('تاريخ الاسترداد','Date'),`<input type="date" id="pbD" value="${today()}">`)}${F('pbX',T('خصم صيانة (فاضي = رجع كامل)','Repairs deducted (blank = returned in full)'),`<input id="pbX" inputmode="decimal" dir="ltr" autocomplete="off" data-show>`)}${F('pbW',T('سبب الخصم','Reason'),`<input id="pbW" dir="auto" maxlength="200">`)}${F('pbA',out(r)?T('نزل على حساب','Paid into'):T('طلع من حساب','Paid from'),`<select id="pbA"><option value=""></option>${accts(r.amount.c,r.acct)}</select>`)}<p class="err" id="pce" role="alert"></p><div class="row start"><button class="btn p">✓ ${T('سجّل','Record')}</button></div></form>`)};
forms.psBack=async()=>{const r=data.get('secd',K);if(busy||!r||isBack(r))return;const date=$('#pbD').value,a=$('#pbA').value,m=date>=START,why=$('#pbW').value.trim();if(!okD(date)||date>today()||r.date&&date<r.date)return err(T('التاريخ ناقص أو غلط','The date is missing or wrong'));
  let cut=null;if($('#pbX').value.trim()){cut=money('#pbX',r.amount.c);if(!cut||cut.n>cur(r))return err(T('مبلغ الخصم غلط أو أكبر من التأمين','The deduction is wrong or above the deposit'))}
  if(m&&!a)return err(T('اختار الحساب','Choose the account'));if(m&&data.get('acct',a)?.coin!==r.amount.c)return err(T('عملة الحساب غير عملة التأمين','The account has another currency'));if(isShut(date))return err(T('الشهر مقفول، افتحه أول','That month is closed'));
  busy=true;try{const N=[],p=tx(r.tx),f={st:'back',rdate:date,cut:cut||'',why};if(p||m){const P=payFix(r,date);N.push(...P.N);Object.assign(f,P.f);const B=backTx(r,date,a,cut?.n||0,why).map(x=>['tx',newId(),x]);f.bk=B.map(x=>x[1]).join();N.push(...B)}else f.bk='';
    $('#dlg').close();await put([...N,['secd',r.id,f]],[...N.map(([k,i])=>[k,i,{_del:true}]),['secd',r.id,{st:'held',rdate:'',cut:'',why:'',bk:'',tx:r.tx||''}]],T('✓ انسجّل الاسترداد','✓ Return recorded'))}finally{busy=false}};
actions.psUn=async id=>{const r=data.get('secd',id);if(!r||!isBack(r))return;const B=bkOf(r);if(B.some(x=>isShut(x.date)))return toast(T('الشهر مقفول','That month is closed'));if(!await ask(T('بينلغى الاسترداد، وإذا إله حركات بتنحذف والرصيد بيرجع زي ما كان. أكمل؟','The return and its entries are removed. Continue?'),T('ألغي الاسترداد','Continue'),T('لا','No')))return;
  const o={st:'back',rdate:r.rdate||'',cut:r.cut||'',why:r.why||'',bk:r.bk||''};await put([...B.map(x=>['tx',x.id,{_del:true}]),['secd',id,{st:'held',rdate:'',cut:'',why:'',bk:''}]],[...B.map(x=>['tx',x.id,{_del:false}]),['secd',id,o]],T('✓ رجع لسا ما انسترد','✓ Not returned yet'))};
