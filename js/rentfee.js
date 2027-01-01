/* قيمة العقد وخدماته (تجديد، تأجيل شيكات، غيرها): الإيجار لحاله والخدمات لحالها.
   محفوظة على كل شيكات العقد (نفس gr): cr قيمة الإيجار، f1 f2 f3 الخدمات، fw in مع الشيكات أو sep لحالها، fd تاريخها، ft حركتها.
   cs/ce بداية ونهاية العقد، ll المؤجر، cn رقمه، وpm على كل دفعة. السنة = سنة بداية العقد (yKey). لما ينصرف أول شيك (من 2027) الخدمات بتنكتب حركة لحالها ببندها (pdc.tx2) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {isShut} from './money.js';
import {moneyText,dateText,parseMoney,titleOf,items} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions} from './ui.js';
import {START,accts,F,stOf,waits,PM,lst,put} from './pdc.js';
import {openViewer,join} from './viewer.js';
import {secRows,secTable,hasG} from './rentsec.js';
import {carNote} from './seccarry.js';
import {openRep} from './repwin.js';
import {empOf,empH,howN,empPaint} from './rentemp.js';
import {upF,chgH,lordH,isLast,days} from './rentup.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=m=>moneyText(m)+' '+m.c,okD=x=>/^\d{4}-\d\d-\d\d$/.test(x||''),live=()=>data.list('pdc').filter(r=>!r._del&&!r._arc&&r.due&&r.amount),tx=id=>{const x=id&&data.get('tx',id);return x&&!x._del?x:null};
export const FN=()=>[['f1',T('تجديد العقد','Contract renewal')],['f2',T('تأجيل الشيكات','Postponing cheques')],['f3',T('خدمات ثانية','Other services')]];
export const feeN=r=>['f1','f2','f3'].reduce((a,k)=>a+(r?.[k]?.n||0),0);
const active=r=>!['off','ret'].includes(stOf(r)),byDue=(a,b)=>a.due.localeCompare(b.due)||(a.id<b.id?-1:1);
export const groupOf=r=>r.gr?live().filter(x=>x.gr===r.gr).sort(byDue):[r];
/* أول شيك بكل عقد إله خدمات ← {n، in} */
export function carriers(){const M=new Map(),O=new Map();for(const r of live().filter(r=>r.gr&&active(r)).sort(byDue))if(!M.has(r.gr)){M.set(r.gr,1);const n=feeN(r);if(n)O.set(r.id,{n,in:r.fw!=='sep'})}return O}
/* الشيك اللي لازم ينكتب بحركتين: مبلغ الخدمات اللي جوّاه */
export const splitOf=r=>{const f=carriers().get(r.id);return f?.in&&f.n<r.amount.n?f.n:0};
export function feeItem(ty){const i=items('item').find(i=>(!i.type||i.type===ty)&&/(خدمات|رسوم|تجديد).*(عقد|ايجار|شيك)|lease service|rent fee/.test(norm((i.ar||'')+' '+(i.en||''))));return i?{id:i.id,W:[]}:(id=>({id,W:[['list',id,{list:'item',ar:'خدمات عقد الإيجار',en:'Lease service fees',type:ty}]]}))(newId())}
/* العقود: الإيجار والخدمات والمجموع، والفرق إذا الشيكات مش مطابقة */
export function contracts(L){const M=new Map();for(const r of L)if(r.gr)(M.get(r.gr)||M.set(r.gr,[]).get(r.gr)).push(r);const O=[];
  for(const [gr,A] of M){const G=groupOf(A[0]).filter(active);if(!G.length)continue;const r=G[0],c=r.amount.c,sum=G.reduce((a,x)=>a+(x.amount.c===c?x.amount.n:0),0),fee=feeN(r),sep=r.fw==='sep',rent=r.cr?.n||sum-(sep?0:fee);O.push({gr,G,r,c,sum,fee,sep,rent,known:!!(r.cr||fee),diff:sum-rent-(sep?0:fee)})}return O.sort((a,b)=>byDue(a.r,b.r))}
const pn=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'',propN=id=>id&&data.get('prop',id)?titleOf('prop',data.get('prop',id)):'';
/* مدة العقد: من بدايته لنهايته، أو من أول دفعة لآخر دفعة إذا ما انكتبت */
export const per=x=>x.r.cs?[x.r.cs,x.r.ce]:[x.r.due,x.G.at(-1).due],perH=x=>{const [a,b]=per(x);return `${esc(dateText(a))} ← ${esc(dateText(b))}`};
const paidN=x=>x.G.filter(r=>!waits(r)&&r.amount.c===x.c).reduce((a,r)=>a+r.amount.n,0)+(x.sep?x.fee:0);
/* عقدين لنفس العقار (أو نفس الشخص بلا عقار) وفترتهم داخلة ببعض */
const clash=(x,C)=>{const L=x.r.cs?C.filter(y=>y.gr!==x.gr&&y.r.cs&&(x.r.dir||'out')===(y.r.dir||'out')&&(x.r.prop||x.r.person)===(y.r.prop||y.r.person)&&x.r.cs<=y.r.ce&&y.r.cs<=x.r.ce):[];return L.find(k=>!ovOk(x,k))||L[0]};
/* التداخل: كم يوم، و«طبيعي» محفوظ مع تواريخ العقدين، فإذا تغيّر تاريخ بيرجع التنبيه */
const ovK=(x,k)=>[x,k].map(y=>y.r.cs+'_'+y.r.ce).sort().join('|'),ovOk=(x,k)=>String(x.r.ov||'').split(';').includes(ovK(x,k)),ovD=(x,k)=>Math.round((Date.parse(x.r.ce<k.r.ce?x.r.ce:k.r.ce)-Date.parse(x.r.cs>k.r.cs?x.r.cs:k.r.cs))/864e5)+1;
const ovH=(x,k)=>{const n=ovD(x,k),d=n+' '+(n>2&&n<11?T('أيام','days'):T('يوم','days'));return ovOk(x,k)?`<br><small>${T(`تداخل ${d}، مؤكَّد`,`Overlaps ${d}, confirmed`)}</small>`:`<br><small class="late">⚠️ ${T(`متداخل ${d} مع عقد`,`Overlaps ${d} with the contract of`)}<br>${perH(k)}</small><div class="cdocs np"><button type="button" class="btn sm" data-act="pcOv" data-v="${esc(x.r.id)}">✓ ${T('التداخل صحيح','The overlap is right')}</button></div>`};
actions.pcOv=async id=>{const r=data.get('pdc',id),C=contracts(live()),x=r&&C.find(y=>y.gr===r.gr),k=x&&clash(x,C);if(!k)return;const v=ovK(x,k),W=[...groupOf(x.r),...groupOf(k.r)];await put(W.map(q=>['pdc',q.id,{ov:[...String(q.ov||'').split(';').filter(z=>z&&z!==v),v].join(';')}]),W.map(q=>['pdc',q.id,{ov:q.ov||''}]),T('✓ انحفظ إنه التداخل صحيح','✓ Overlap confirmed'))};
/* عقد أقصر من 11 شهر */
const shortH=x=>{const d=days(x);if(!d||d>334)return '';const m=Math.floor(d/30.4);return `<br><small>⏱ ${T('عقد قصير المدة','Short contract')} · ${m?T(`حوالي ${Math.round(d/30.4)} شهور`,`about ${Math.round(d/30.4)} months`):d+' '+T('يوم','days')}</small>`};
/* الملفات: افتح نسخة العقد أو صور كل شيكاته، أو حمّل الناقص من نفس السطر */
const upB=(id,a,l)=>`<label class="btn sm" title="${T('لسا مش محمّل، اكبس لتحمّله','Not uploaded yet, press to add')}">⬆ ${l}<input type="file" class="vh" multiple accept="application/pdf,image/*" data-change="${a}" data-id="${esc(id)}"></label>`,chqs=x=>x.G.filter(r=>!r.pm);
const docB=x=>{const Q=chqs(x),n=Q.filter(r=>r.files?.length).length,d=x.G.find(r=>r.doc?.length);return (d?`<button type="button" class="btn sm" data-act="pcSee" data-v="${esc(d.id)}">📎 ${T('العقد','Contract')}</button>`:upB(x.r.id,'pcDoc',T('العقد','Contract')))+(n?`<button type="button" class="btn sm" data-act="pcPics" data-v="${esc(x.r.id)}">🖼 ${T('الشيكات','Cheques')} <bdi dir="ltr">${n}/${Q.length}</bdi></button>`:Q.length?upB(Q[0].id,'pcPic',T('الشيكات','Cheques')):'')};
actions.pcPics=id=>{const r=data.get('pdc',id),L=r?join(groupOf(r).map(x=>({v:x.files}))):[];if(L.length)openViewer(L,0)};
const kinds=x=>PM().map(([k,l])=>[x.G.filter(r=>(r.pm||'')===k).length,l]).filter(q=>q[0]).map(([n,l])=>n+' '+l).join('، ');
export function conTab(L){const C=contracts(L).sort((a,b)=>per(a)[0].localeCompare(per(b)[0]));if(!C.length)return '';const m=(n,c)=>esc(mt({n,c})),AC=contracts(live()),eS=x=>x.G.reduce((a,r)=>a+(r.amount.c===x.c?empOf(r):0),0),E=C.some(eS);
  return `<div class="tw"><table class="stmt ctab"><thead><tr><th>${T('مدة العقد','Period')}</th><th>${T('المؤجر','Landlord')}</th><th class="num">${T('الإيجار','Rent')}</th><th class="num">${T('عن اللي قبله','Change')}</th><th class="num">${T('الخدمات','Services')}</th><th class="num">${T('الإجمالي','Total')}</th>${E?`<th class="num">${T('جهة العمل وأنا','Employer and me')}</th>`:''}<th class="num">${T('اندفع','Paid')}</th><th class="num">${T('باقي','Remaining')}</th><th class="np"></th></tr></thead><tbody>${C.map(x=>{const k=clash(x,AC),pd=paidN(x),tot=x.sum+(x.sep?x.fee:0);return `<tr><td>${perH(x)}<br><small>${kinds(x)}${x.r.cn?` · ${T('عقد','No.')} <bdi>${esc(x.r.cn)}</bdi>`:''}</small>${x.r.cs?'':`<br><small class="late np">${T('اكتب بداية ونهاية العقد','Enter the contract dates')}</small>`}${shortH(x)}${k?ovH(x,k):''}${carNote(x.gr)}<div class="cdocs np">${docB(x)}</div></td><td>${lordH(x)}${propN(x.r.prop)?`<br><small>🏠 ${esc(propN(x.r.prop))}</small>`:''}</td><td class="num" dir="ltr">${m(x.rent,x.c)}</td><td class="num">${chgH(x,AC)}</td><td class="num" dir="ltr">${x.fee?m(x.fee,x.c):'—'}</td><td class="num" dir="ltr"><b>${m(x.rent+x.fee,x.c)}</b>${x.diff?`<br><small class="late" dir="auto">⚠️ ${x.diff>0?T('الدفعات أكثر بـ','Payments above by'):T('الدفعات أقل بـ','Payments below by')} <bdi dir="ltr">${m(Math.abs(x.diff),x.c)}</bdi></small>`:''}</td>${E?`<td class="num">${eS(x)?`<span dir="auto">🏢 <bdi dir="ltr">${m(eS(x),x.c)}</bdi></span><br><small>${empH(x.G.find(empOf))}</small><br>`:''}<span dir="auto">👤 <b><bdi dir="ltr">${m(tot-eS(x),x.c)}</bdi></b></span></td>`:''}<td class="num" dir="ltr">${m(pd,x.c)}</td><td class="num" dir="ltr">${m(tot-pd,x.c)}</td><td class="np"><button type="button" class="btn sm" data-act="pcEd" data-v="${esc(x.r.id)}">✏️ ${T('عدّل','Edit')}</button> <button type="button" class="btn sm" data-act="pcSh" data-v="${esc(x.r.id)}">📄 ${T('كشف','Statement')}</button>${isLast(x,AC.map(y=>y.gr===x.gr?x:y))?` <button type="button" class="btn sm" data-act="pcRn" data-v="${esc(x.r.id)}">🔁 ${T('جدّد','Renew')}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`}
/* كشف عقد واحد للطباعة */
export function conSheet(id){const r=data.get('pdc',id),x=r&&(contracts(groupOf(r))[0]);if(!x)return '';const o=x.r,m=n=>`<bdi dir="ltr">${esc(mt({n,c:x.c}))}</bdi>`,pd=paidN(x),tot=x.sum+(x.sep?x.fee:0),D=secRows().filter(s=>hasG(s,x.gr)),es=x.G.reduce((a,q)=>a+(q.amount.c===x.c?empOf(q):0),0),er=x.G.find(empOf),row=(l,v)=>v?`<tr><th>${l}</th><td>${v}</td></tr>`:'';
  return `<div class="tw"><table class="stmt"><tbody>${row(T('المؤجر','Landlord'),esc(o.ll||((o.dir||'out')==='out'?pn(o.person):'')))}${row((o.dir||'out')==='out'?T('الدفعات لـ','Paid to'):T('المستأجر','Tenant'),esc(pn(o.person)))}${row(T('العقار','Property'),esc(propN(o.prop)))}${row(T('رقم العقد','Contract number'),o.cn&&`<bdi>${esc(o.cn)}</bdi>`)}${row(T('مدة العقد','Period'),perH(x))}${row(T('قيمة الإيجار','Rent'),m(x.rent))}${(h=>h==='—'?'':row(T('عن العقد اللي قبله','Compared with the previous contract'),h.replace('<br>',' · ')))(chgH(x))}${FN().map(([k,l])=>row(l,o[k]?.n&&m(o[k].n))).join('')}${row(T('الإجمالي','Total'),`<b>${m(x.rent+x.fee)}</b>`)}${er?row('🏢 '+T('جهة العمل','Employer'),empH(er)+' · '+howN(er))+row(T('دفعت جهة العمل','Employer paid'),m(es))+row('👤 '+T('عليّ أنا','My part'),`<b>${m(tot-es)}</b>`):''}${row(T('اندفع','Paid'),m(pd))}${row(T('باقي','Remaining'),m(tot-pd))}</tbody></table></div><h3>${T('الدفعات','Payments')}</h3>${lst(x.G)}${D.length?`<h3>🛡 ${T('التأمين','Deposit')}</h3>${secTable(D)}`:''}`}
actions.pcSh=id=>openRep({title:T('كشف عقد إيجار','Rent contract statement'),icon:'📄',build:()=>({html:conSheet(id)})});
/* تعديل العقد: الخدمات نفسها؟ وحركتها إذا اندفعت لحالها */
export const feeTx=r=>tx(r.ft);
export const feeSame=(o,Q)=>{const n=k=>Q?.f[k]?.n||0;return ['cr','f1','f2','f3'].every(k=>(o[k]?.n||0)===n(k))&&(!feeN(o)||(o.fw==='sep')===(Q?.f.fw==='sep')&&(o.fw!=='sep'||(o.fd||'')===(Q.f.fd||'')&&(o.fa||'')===(Q.f.fa||'')))};
/* ---- الخانات ---- */
const val=m=>m?.n?esc(moneyText(m)):'';
export const feeF=(r={})=>`<div class="pcg">${upF(r)}${F('pfR',T('قيمة الإيجار بالعقد','Rent in the contract'),`<input id="pfR" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${val(r.cr)}">`)}
  ${FN().map(([k,l])=>F('p'+k,l,`<input id="p${k}" class="pfx" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${val(r[k])}">`)).join('')}
  ${F('pfM',T('كيف اندفعت الخدمات؟','How were the services paid?'),`<select id="pfM"><option value="in">${T('مع الدفعات','Inside the payments')}</option><option value="sep" ${r.fw==='sep'?'selected':''}>${T('لحالها','Separately')}</option></select>`)}
  <div class="f" id="pfDb" ${r.fw==='sep'?'':'hidden'}><label for="pfD">${T('تاريخ دفعها','Paid on')}</label><input type="date" id="pfD" value="${esc(r.fd||'')}"></div>
  <div class="f" id="pfAb" ${r.fw==='sep'?'':'hidden'}><label for="pfA">${T('الحساب (فاضي = حساب الشيكات)','Account (blank = the cheques account)')}</label><select id="pfA"><option value=""></option>${accts('',r.fa||'')}</select></div></div><p id="pfI" aria-live="polite"></p>`;
let warned=false;
const cur=()=>$('#pcC')?.value||'AED',num=s=>{const v=$(s)?.value.trim();if(!v)return 0;try{const a=parseMoney(v,cur());return a&&a.n>=0?a.n:NaN}catch{return NaN}};
const chqSum=()=>[...document.querySelectorAll('#dlg .pcv')].reduce((a,i)=>{try{return a+(parseMoney(i.value,cur())?.n||0)}catch{return a}},0);
const calc=()=>{const rent=num('#pfR'),fees=['#pf1','#pf2','#pf3'].map(num),fee=fees.reduce((a,b)=>a+b,0),sep=$('#pfM').value==='sep',sum=chqSum();return {rent,fees,fee,sep,sum,diff:sum-rent-(sep?0:fee)}};
export function feePaint(){empPaint();const e=$('#pfI');if(!e)return;const x=calc(),m=n=>`<bdi dir="ltr">${esc(mt({n,c:cur()}))}</bdi>`;$('#pfDb').hidden=$('#pfAb').hidden=!x.sep;
  if(!x.rent&&!x.fee||isNaN(x.rent+x.fee)){e.className='mut';e.textContent=T('اختياري: لما تكتب قيمة الإيجار بيطلعلك كم الخدمات.','Optional: enter the rent to see how much the services are.');return}
  e.className=x.rent&&x.diff?'late':'mut';e.innerHTML=`${T('الدفعات','Payments')} ${m(x.sum)} · ${T('الإيجار','Rent')} ${m(x.rent||x.sum-(x.sep?0:x.fee))} · ${T('الخدمات','Services')} ${m(x.fee)}${!x.rent?'':!x.diff?' · ✅ '+T('مطابق','Matches'):' · ⚠️ '+T('الفرق','Difference')+' '+m(Math.abs(x.diff))+((x.diff?` <button type="button" class="btn sm" data-act="pfSpl">${T('وزّع الإيجار على الدفعات','Spread the rent over the payments')}</button>`:'')+(x.diff>0&&!x.sep?` <button type="button" class="btn sm" data-act="pfFill">${T('حطّ الفرق تجديد عقد','Put it as contract renewal')}</button>`:''))}`}
actions.pfFill=()=>{const x=calc();if(!(x.diff>0))return;$('#pf1').value=moneyText({n:x.fees[0]+x.diff,c:cur()});feePaint()};
document.addEventListener('input',e=>{if(!$('#pfI')||!e.target.closest?.('#dlg'))return;warned=false;feePaint()});
export const feeNew=()=>{warned=false};
/* null = فاضي، {e} = خطأ، وإلا {f خانات العقد، W(الشخص) حركة الخدمات لحالها} */
export function feeW({dir,acct,prop,def}){const x=calc(),c=cur();if([x.rent,...x.fees].some(isNaN))return {e:T('في مبلغ مش مكتوب صح بقيمة العقد أو الخدمات','A rent or service amount is wrong')};if(!x.rent&&!x.fee)return null;
  if(!x.sep&&x.fee>=x.sum)return {e:T('الخدمات أكبر من الشيكات','The services exceed the cheques')};
  if(x.rent&&x.diff&&!warned){warned=true;return {e:T(`مجموع الدفعات مش مطابق للعقد، الفرق ${mt({n:Math.abs(x.diff),c})}. إذا متأكد اكبس احفظ مرة ثانية.`,`The cheques do not match the contract, difference ${mt({n:Math.abs(x.diff),c})}. Press save again if you are sure.`)}}
  const f={cr:x.rent?{n:x.rent,c}:'',fw:x.sep?'sep':'in',fd:'',fa:'',ft:''};x.fees.forEach((n,i)=>f['f'+(i+1)]=n?{n,c}:'');if(!x.sep||!x.fee)return {f,W:()=>[]};
  const d=$('#pfD').value||(def<=today()?def:''),a=$('#pfA').value||acct||'';if(!okD(d)||d>today())return {e:T('تاريخ دفع الخدمات ناقص أو بالمستقبل','The services date is missing or in the future')};f.fd=d;f.fa=a;if(d<START)return {f,W:()=>[]};
  if(!a)return {e:T('اختار الحساب اللي اندفعت منه الخدمات','Choose the account for the services')};if(data.get('acct',a)?.coin!==c)return {e:T('عملة حساب الخدمات غير عملة الشيكات','The services account has another currency')};if(isShut(d))return {e:T('الشهر مقفول، افتحه أول','That month is closed')};
  f.ft=newId();return {f,W:who=>{const o=dir!=='in',it=feeItem(o?'out':'in'),y={type:o?'out':'in',date:d,amount:{n:x.fee,c},[o?'from':'to']:a,who,item:it.id,memo:T('خدمات عقد الإيجار','Lease services')+': '+FN().filter((_,i)=>x.fees[i]).map(q=>q[1]).join('، ')};if(o&&prop)y.prop=prop;return [...it.W,['tx',f.ft,y]]}}}
/* سطر العقد بصفحة الشيك */
export function feeLine(r){const G=groupOf(r).filter(active),x=r.gr&&G.length?contracts(G)[0]:null,m=n=>`<b dir="ltr">${esc(mt({n,c:x.c}))}</b>`,t2=tx(r.tx2),t3=tx(x?.r.ft),l=(y,s)=>`<p><a href="${KINDS.tx.home}/${esc(y.id)}">🧾 ${s}: <b dir="ltr">${esc(mt(y.amount))}</b> · ${esc(dateText(y.date))}</a></p>`;
  return (x?`<p>📄 ${T('العقد','Contract')}: ${perH(x)}${x.r.ll?` · ${T('المؤجر','Landlord')}: ${esc(x.r.ll)}`:''}</p>`:'')+(x?.known?`<p>${T('الإيجار','Rent')} ${m(x.rent)} + ${T('الخدمات','Services')} ${m(x.fee)} = ${m(x.rent+x.fee)}</p>`:'')+(t2?l(t2,T('خدمات العقد من هالشيك','Services inside this cheque')):'')+(t3?l(t3,T('خدمات العقد اندفعت لحالها','Services paid separately')):'')+`<p class="np"><button class="btn sm" data-act="pcEd" data-v="${esc(r.id)}">✏️ ${T('عدّل العقد كامل','Edit the whole contract')}</button>${x?` <button class="btn sm" data-act="pcSh" data-v="${esc(r.id)}">📄 ${T('كشف العقد','Statement')}</button>`:''}${t2&&!t2.chb&&stOf(r)==='ret'?` <button class="btn sm" data-act="cbOpen" data-v="${esc(t2.id)}">↩ ${T('رجّع حركة الخدمات كمان','Return the services entry too')}</button>`:''}</p>`}
