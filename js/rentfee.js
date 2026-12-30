/* قيمة العقد وخدماته (تجديد، تأجيل شيكات، غيرها): الإيجار لحاله والخدمات لحالها.
   محفوظة على كل شيكات العقد (نفس gr): cr قيمة الإيجار، f1 f2 f3 الخدمات، fw in مع الشيكات أو sep لحالها، fd تاريخها، ft حركتها.
   سنة الخدمات = سنة أول شيك بالعقد. لما ينصرف أول شيك (من 2027) الخدمات بتنكتب حركة لحالها ببندها (pdc.tx2) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {isShut} from './money.js';
import {moneyText,dateText,parseMoney,titleOf,items} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms} from './ui.js';
import {START,show,put,accts,F,err,stOf} from './pdc.js';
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
export function conTab(L){const C=contracts(L);if(!C.length)return '';const m=(n,c)=>esc(mt({n,c})),pn=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'';
  return `<div class="tw"><table class="stmt"><thead><tr><th>${T('العقد','Contract')}</th><th>${T('الشخص أو الجهة','With')}</th><th class="num">${T('الإيجار','Rent')}</th><th class="num">${T('الخدمات','Services')}</th><th class="num">${T('الإجمالي','Total')}</th><th></th></tr></thead><tbody>${C.map(x=>`<tr><td><a href="${KINDS.pdc.home}/${esc(x.r.id)}">${esc(dateText(x.r.due))}</a><br><small>${x.G.length} ${T('شيكات','cheques')}</small></td><td>${esc(pn(x.r.person))}</td><td class="num" dir="ltr">${m(x.rent,x.c)}</td><td class="num" dir="ltr">${x.fee?m(x.fee,x.c):'—'}${x.fee?`<br><small dir="auto">${FN().filter(([k])=>x.r[k]?.n).map(([k,l])=>l+(x.r[k].n===x.fee?'':' '+moneyText(x.r[k]))).join('، ')}</small>`:''}</td><td class="num" dir="ltr"><b>${m(x.rent+x.fee,x.c)}</b></td><td>${x.diff?`<small class="late">⚠️ ${x.diff>0?T('الشيكات أكثر بـ','Cheques above by'):T('الشيكات أقل بـ','Cheques below by')} <bdi dir="ltr">${m(Math.abs(x.diff),x.c)}</bdi></small> `:''}<button type="button" class="btn sm np" data-act="pcFee" data-v="${esc(x.r.id)}">✏️ ${T('القيمة والخدمات','Rent and services')}</button></td></tr>`).join('')}</tbody></table></div>`}
/* ---- الخانات ---- */
const val=m=>m?.n?esc(moneyText(m)):'';
export const feeF=(r={})=>`<div class="pcg">${F('pfR',T('قيمة الإيجار بالعقد','Rent in the contract'),`<input id="pfR" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${val(r.cr)}">`)}
  ${FN().map(([k,l])=>F('p'+k,l,`<input id="p${k}" class="pfx" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${val(r[k])}">`)).join('')}
  ${F('pfM',T('كيف اندفعت الخدمات؟','How were the services paid?'),`<select id="pfM"><option value="in">${T('مع الشيكات','Inside the cheques')}</option><option value="sep" ${r.fw==='sep'?'selected':''}>${T('لحالها','Separately')}</option></select>`)}
  <div class="f" id="pfDb" ${r.fw==='sep'?'':'hidden'}><label for="pfD">${T('تاريخ دفعها','Paid on')}</label><input type="date" id="pfD" value="${esc(r.fd||'')}"></div>
  <div class="f" id="pfAb" ${r.fw==='sep'?'':'hidden'}><label for="pfA">${T('الحساب (فاضي = حساب الشيكات)','Account (blank = the cheques account)')}</label><select id="pfA"><option value=""></option>${accts('',r.fa||'')}</select></div></div><p id="pfI" aria-live="polite"></p>`;
let E=null,warned=false;
const cur=()=>E?.c||$('#pcC')?.value||'AED',num=s=>{const v=$(s)?.value.trim();if(!v)return 0;try{const a=parseMoney(v,cur());return a&&a.n>=0?a.n:NaN}catch{return NaN}};
const chqSum=()=>E?E.sum:[...document.querySelectorAll('#dlg .pcv')].reduce((a,i)=>{try{return a+(parseMoney(i.value,cur())?.n||0)}catch{return a}},0);
const calc=()=>{const rent=num('#pfR'),fees=['#pf1','#pf2','#pf3'].map(num),fee=fees.reduce((a,b)=>a+b,0),sep=$('#pfM').value==='sep',sum=chqSum();return {rent,fees,fee,sep,sum,diff:sum-rent-(sep?0:fee)}};
export function feePaint(){const e=$('#pfI');if(!e)return;const x=calc(),m=n=>`<bdi dir="ltr">${esc(mt({n,c:cur()}))}</bdi>`;$('#pfDb').hidden=$('#pfAb').hidden=!x.sep;
  if(!x.rent&&!x.fee||isNaN(x.rent+x.fee)){e.className='mut';e.textContent=T('اختياري: لما تكتب قيمة الإيجار بيطلعلك كم الخدمات.','Optional: enter the rent to see how much the services are.');return}
  e.className=x.rent&&x.diff?'late':'mut';e.innerHTML=`${T('الشيكات','Cheques')} ${m(x.sum)} · ${T('الإيجار','Rent')} ${m(x.rent||x.sum-(x.sep?0:x.fee))} · ${T('الخدمات','Services')} ${m(x.fee)}${!x.rent?'':!x.diff?' · ✅ '+T('مطابق','Matches'):' · ⚠️ '+T('الفرق','Difference')+' '+m(Math.abs(x.diff))+(x.diff>0&&!x.sep?` <button type="button" class="btn sm" data-act="pfFill">${T('حطّ الفرق تجديد عقد','Put it as contract renewal')}</button>`:'')}`}
actions.pfFill=()=>{const x=calc();if(!(x.diff>0))return;$('#pf1').value=moneyText({n:x.fees[0]+x.diff,c:cur()});feePaint()};
document.addEventListener('input',e=>{if(!$('#pfI')||!e.target.closest?.('#dlg'))return;warned=false;feePaint()});
export const feeNew=()=>{E=null;warned=false};
/* null = فاضي، {e} = خطأ، وإلا {f خانات العقد، W(الشخص) حركة الخدمات لحالها} */
export function feeW({dir,acct,prop,def}){const x=calc(),c=cur();if([x.rent,...x.fees].some(isNaN))return {e:T('في مبلغ مش مكتوب صح بقيمة العقد أو الخدمات','A rent or service amount is wrong')};if(!x.rent&&!x.fee)return null;
  if(!x.sep&&x.fee>=x.sum)return {e:T('الخدمات أكبر من الشيكات','The services exceed the cheques')};
  if(x.rent&&x.diff&&!warned){warned=true;return {e:T(`مجموع الشيكات مش مطابق للعقد، الفرق ${mt({n:Math.abs(x.diff),c})}. إذا متأكد اكبس احفظ مرة ثانية.`,`The cheques do not match the contract, difference ${mt({n:Math.abs(x.diff),c})}. Press save again if you are sure.`)}}
  const f={cr:x.rent?{n:x.rent,c}:'',fw:x.sep?'sep':'in',fd:'',fa:'',ft:''};x.fees.forEach((n,i)=>f['f'+(i+1)]=n?{n,c}:'');if(!x.sep||!x.fee)return {f,W:()=>[]};
  const d=$('#pfD').value||(def<=today()?def:''),a=$('#pfA').value||acct||'';if(!okD(d)||d>today())return {e:T('تاريخ دفع الخدمات ناقص أو بالمستقبل','The services date is missing or in the future')};f.fd=d;f.fa=a;if(d<START)return {f,W:()=>[]};
  if(!a)return {e:T('اختار الحساب اللي اندفعت منه الخدمات','Choose the account for the services')};if(data.get('acct',a)?.coin!==c)return {e:T('عملة حساب الخدمات غير عملة الشيكات','The services account has another currency')};if(isShut(d))return {e:T('الشهر مقفول، افتحه أول','That month is closed')};
  f.ft=newId();return {f,W:who=>{const o=dir!=='in',it=feeItem(o?'out':'in'),y={type:o?'out':'in',date:d,amount:{n:x.fee,c},[o?'from':'to']:a,who,item:it.id,memo:T('خدمات عقد الإيجار','Lease services')+': '+FN().filter((_,i)=>x.fees[i]).map(q=>q[1]).join('، ')};if(o&&prop)y.prop=prop;return [...it.W,['tx',f.ft,y]]}}}
/* ---- عقد مسجّل من قبل ---- */
actions.pcFee=id=>{const r=data.get('pdc',id);if(!r)return;const G=groupOf(r).filter(active),A=G.length?G:[r],o=A[0];warned=false;E={id,c:o.amount.c,sum:A.reduce((a,x)=>a+x.amount.n,0)};show('olw',T('قيمة العقد والخدمات','Rent and services'),`<form data-form="pcFee" novalidate><p><b>${esc(KINDS.pdc.name(o))}</b> · ${A.length} ${T('شيكات','cheques')}</p>${feeF(o)}<p class="err" id="pce" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('احفظ','Save')}</button></div></form>`);feePaint()};
let busy=false;
forms.pcFee=async()=>{const r=E&&data.get('pdc',E.id);if(busy||!r)return;const G=groupOf(r),o=G.find(active)||r,old=tx(o.ft);if(G.some(x=>tx(x.tx2)))return err(T('الخدمات انكتبت حركة مع أول شيك. افتح الشيك واكبس «ما انصرف»، وبعدها عدّل.','The services are already recorded with the first cheque. Undo that cheque first.'));if(old&&isShut(old.date))return err(T('شهر حركة الخدمات مقفول','The month of the services entry is closed'));
  const S=feeW({dir:o.dir||'out',acct:o.acct,prop:o.prop,def:o.due})||{f:{cr:'',f1:'',f2:'',f3:'',fw:'',fd:'',fa:'',ft:''},W:()=>[]};if(S.e)return err(S.e);
  busy=true;try{const gr=r.gr||newId(),N=S.W(o.person),f={...S.f,gr};$('#dlg').close();await put([...(old?[['tx',old.id,{_del:true}]]:[]),...N,...G.map(x=>['pdc',x.id,f])],[...(old?[['tx',old.id,{_del:false}]]:[]),...N.map(([k,i])=>[k,i,{_del:true}]),...G.map(x=>['pdc',x.id,Object.fromEntries(Object.keys(f).map(k=>[k,x[k]??'']))])],T('✓ انحفظت قيمة العقد والخدمات','✓ Rent and services saved'))}finally{busy=false}};
/* سطر العقد بصفحة الشيك */
export function feeLine(r){const G=groupOf(r).filter(active),x=r.gr&&G.length?contracts(G)[0]:null,m=n=>`<b dir="ltr">${esc(mt({n,c:x.c}))}</b>`,t2=tx(r.tx2),t3=tx(x?.r.ft),l=(y,s)=>`<p><a href="${KINDS.tx.home}/${esc(y.id)}">🧾 ${s}: <b dir="ltr">${esc(mt(y.amount))}</b> · ${esc(dateText(y.date))}</a></p>`;
  return (x?.known?`<p>📄 ${T('العقد','Contract')}: ${T('الإيجار','Rent')} ${m(x.rent)} + ${T('الخدمات','Services')} ${m(x.fee)} = ${m(x.rent+x.fee)}</p>`:'')+(t2?l(t2,T('خدمات العقد من هالشيك','Services inside this cheque')):'')+(t3?l(t3,T('خدمات العقد اندفعت لحالها','Services paid separately')):'')+`<p class="np"><button class="btn sm" data-act="pcFee" data-v="${esc(r.id)}">✏️ ${T('قيمة العقد والخدمات','Rent and services')}</button>${t2&&!t2.chb&&stOf(r)==='ret'?` <button class="btn sm" data-act="cbOpen" data-v="${esc(t2.id)}">↩ ${T('رجّع حركة الخدمات كمان','Return the services entry too')}</button>`:''}</p>`}
