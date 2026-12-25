/* دفعة معلم من شاشة وحدة. بتكتب الحركة (من الحساب) ومصروف البناء المربوط فيها مع بعض،
   فبتطلع مرة وحدة بالحساب وبكشف المعلم وبالمرحلة. التعديل والحذف كمان للاثنين سوا */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {moneyText,dateText,titleOf,parseMoney,west} from './fields.js';
import {recShut,isShut} from './money.js';
import {convert} from './fx.js';
import {countries} from './ccbar.js';
import {steps,pmSet} from './banks.js';
import {conOf,supOf} from './supbal.js';
import {conIds} from './deals.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {$,esc,norm,actions,changes,forms,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),B='ILS',PROJ='project-build',G=(k,i)=>{const r=i&&data.get(k,i);return r&&!r._del?r:null},pn=i=>G('person',i)?titleOf('person',G('person',i)):'',mt=m=>moneyText(m)+' '+m.c,near=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))<=3*864e5;
/* الحركة ومصروفها: بس لما يكونوا واحد لواحد، حتى ما نلمس دفعة مقسومة على كذا مرحلة */
export function pairOf(tx){const r=G('tx',tx);if(!r||r.type!=='out'||r.chb||r.chbOf)return null;const c=live('cost').filter(x=>x.tx===tx&&x.who),v=live('vbill').filter(x=>x.tx===tx);return c.length===1&&v.length<2&&!v.some(x=>x.owed?.n||x.ret)?{r,c:c[0],v:v[0]||null}:null}
const lastBy=(k,who,f)=>live(k).filter(x=>x.who===who&&f(x)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];
/* الكتابة: نفس الدالة للجديد وللتعديل */
export function payOps(o,p){const id=p?.r.id||newId(),cid=p?.c.id||newId(),W=[],memo=o.memo||'',ils=o.amount.c===B?o.amount:o.ils,it=p?undefined:lastBy('tx',o.who,x=>x.type==='out'&&x.item)?.item;
  if(o.newName)W.push(['person',o.who,{name:o.newName,roles:['worker']}]);
  W.push(['tx',id,{type:'out',from:o.acct,who:o.who,date:o.date,amount:o.amount,project:PROJ,...pmSet(o.pm),chq:o.pm?o.chq||'':'',memo,...(it?{item:it}:{})}]);
  W.push(['cost',cid,{who:o.who,date:o.date,stage:o.stage,amount:ils,tx:id,memo,...(o.item||p?{item:o.item||''}:{})}]);
  /* المورّد اللي رصيده من كشف مواد مستورد: دفعاته بتنقرأ من سطور كشفه */
  if(p?.v)W.push(['vbill',p.v.id,{who:o.who,date:o.date,stage:o.stage,paid:ils,memo}]);else if(!o.newName&&supOf(o.who))W.push(['vbill',newId(),{who:o.who,date:o.date,stage:o.stage,paid:ils,tx:id,memo}]);
  return W}
const undoOf=W=>W.map(([k,id,f])=>{const x=data.get(k,id);return [k,id,x?Object.fromEntries(Object.keys(f).map(q=>[q,x[q]??''])):{_del:true}]});
/* نفس المعلم ونفس المبلغ خلال 3 أيام: ممكن تكون مسجّلة */
export const twin=(o,p)=>[...live('cost').filter(x=>x.who===o.who&&x.amount?.n===(o.amount.c===B?o.amount:o.ils).n&&x.amount.c===B&&near(x.date,o.date)&&x.id!==p?.c.id),...live('vbill').filter(x=>x.who===o.who&&!x.ret&&x.paid?.n===(o.amount.c===B?o.amount:o.ils).n&&near(x.date,o.date)&&x.id!==p?.v?.id)][0];
let F=null;
const A=()=>G('acct',F.acct),coin=()=>A()?.coin||B;
function read(){for(const k of ['who','nw','amt','ils','date','stage','item','memo','chq']){const e=$('#cp_'+k);if(e)F[k]=e.value}}
function draw(){
  const ids=conIds(),W=live('person').filter(p=>ids.has(p.id)||p.id===F.who||p.roles?.some(r=>r==='worker'||r==='sup')).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b))),S=live('stage').sort((a,b)=>!!a.gen-!!b.gen||titleOf('stage',a).localeCompare(titleOf('stage',b),undefined,{numeric:true})),op=(v,l,s)=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(l)}</option>`;
  const c=coin(),X=F.who&&F.who!=='__new'?conOf(F.who):null,sp=X&&supOf(F.who),left=sp?sp.o-sp.d:X?.bal,n=val(F.amt,c),ap=c!==B&&n?convert(n.n,c,B,F.date):null;
  const d=$('#dlg'),h=F.p?T('تعديل دفعة المعلم','Edit contractor payment'):T('دفعة لمعلم','Pay a contractor');d.className='edit jdm';d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>👷 ${h}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><form id="cpf" data-form="conPay" novalidate>
   <p class="mut">${T('مرة وحدة بس: بتنقص من الحساب، وبتطلع بكشف المعلم وبمصروف المرحلة.','Once only: it leaves the account and shows in the contractor statement and the stage cost.')}</p>
   <div class="jmh"><label class="w">${T('لمين؟','To whom?')}<select id="cp_who" data-change="cpWho"><option value="">${T('— اختار المعلم —','— choose —')}</option>${W.map(p=>op(p.id,titleOf('person',p),F.who)).join('')}<option value="__new" ${F.who==='__new'?'selected':''}>＋ ${T('معلم جديد…','New contractor…')}</option></select></label>
   ${F.who==='__new'?`<label class="w">${T('اسم المعلم الجديد','New contractor’s name')}<input id="cp_nw" maxlength="120" autocomplete="off" value="${esc(F.nw||'')}"></label>`:''}
   ${X&&!F.p&&(left||X.nod)?`<p class="w mut" id="cp_bal">${X.nod&&!sp?T('ما في اتفاق معه لسا. مدفوعله: ','No agreement yet. Paid so far: ')+`<b dir="ltr">${esc(mt({n:X.paid,c:B}))}</b>`:(left<0?T('مدفوعله زيادة: ','Overpaid: '):T('الباقي إله قبل هالدفعة: ','Left before this payment: '))+`<b dir="ltr">${esc(mt({n:Math.abs(left),c:B}))}</b>`}</p>`:''}
   <div class="w apw"><b>${T('من وين طلعت؟','From which account?')}</b><div class="aps" data-ap="cp:acct">${steps({key:'cp:acct',cc:F.cc,ccs:countries(),sel:F.acct,move:false,pm:F.pm,st:F.st,set:v=>{read();F.acct=v;draw()},setCc:x=>{read();F.cc=x;F.acct=''},setPm:x=>{F.pm=x},draw:()=>{read();draw()}})}</div></div>
   ${F.pm?`<label class="w">${F.pm==='chq'?T('رقم الشيك','Cheque no.'):T('رقم المرجع (اختياري)','Reference no. (optional)')}<input id="cp_chq" dir="ltr" autocomplete="off" maxlength="40" value="${esc(F.chq||'')}"></label>`:''}
   <label>${T('المبلغ','Amount')} (${esc(c)})<input id="cp_amt" data-change="cpAmt" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.amt||'')}"></label><label>${T('التاريخ','Date')}<input id="cp_date" type="date" value="${esc(F.date)}"></label>
   <label>${T('المرحلة','Stage')}<select id="cp_stage"><option value="">${T('— اختار المرحلة —','— choose —')}</option>${S.map(s=>op(s.id,titleOf('stage',s),F.stage)).join('')}</select></label>
   ${c!==B?`<label class="w">${T('كم بتساوي بالشيكل؟ (حساب البناء بالشيكل)','Worth in ILS? (building accounts are in ILS)')}<input id="cp_ils" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.ils||'')}">${ap?`<small class="mut">≈ <bdi>${esc(mt({n:Math.round(ap),c:B}))}</bdi> ${T('حسب سعر الصرف المحفوظ','at the saved rate')}</small>`:''}</label>`:''}
   <label class="w">${T('على شو؟ (اختياري)','For what? (optional)')}<input id="cp_item" maxlength="120" autocomplete="off" dir="auto" value="${esc(F.item||'')}"></label><label class="w">${T('البيان (اختياري)','Details (optional)')}<input id="cp_memo" maxlength="300" autocomplete="off" dir="auto" value="${esc(F.memo||'')}"></label></div>
   <p class="err" id="cpe" role="alert"></p><div class="row"><button class="btn p">💾 ${F.sure?T('سجّلها برضو','Record it anyway'):t('save')}</button>${F.p?`<button type="button" class="btn" data-act="cpDel" data-v="${esc(F.p.r.id)}">🗑 ${T('احذف الدفعة','Delete the payment')}</button>`:''}</div></form>`;
  if(!d.open)d.showModal()}
const val=(v,c)=>{try{const m=parseMoney(String(v||''),c);return m?.n>0?m:null}catch{return null}};
const say=m=>{$('#cpe').textContent=m};
const num=m=>m?moneyText(m).replace(/,/g,''):'';
const stageOf=w=>lastBy('cost',w,x=>G('stage',x.stage)&&!G('stage',x.stage)._arc)?.stage||live('deal').find(x=>x.who===w&&G('stage',x.stage))?.stage||(live('stage').length===1?live('stage')[0].id:'');
actions.conPay=v=>{const who=v&&G('person',v)?v:'',L=countries(),q=live('tx').filter(x=>x.type==='out'&&x.project===PROJ&&G('acct',x.from)&&!G('acct',x.from)._arc).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0],ac=q&&G('acct',q.from);
  if(!live('acct').length)return toast(T('ضيف حساب واحد على الأقل أول.','Add an account first.'));if(!live('stage').length)return toast(T('ضيف مرحلة بناء وحدة على الأقل أول.','Add a building stage first.'));
  /* آخر حساب اندفع منه للبناء بيطلع مختار */
  F={who,acct:ac?.id||'',cc:ac?.country||(L.includes('PS')?'PS':L[0]||''),pm:'',st:{},date:today(),stage:who?stageOf(who):''};draw()};
actions.cpEdit=tx=>{const p=pairOf(tx);if(!p)return;const {r,c}=p;F={p,who:r.who||c.who,acct:r.from,cc:G('acct',r.from)?.country||'',pm:r.pm||(r.pmx?'p:'+r.pmx:''),chq:r.chq,st:{},date:r.date,stage:c.stage,amt:num(r.amount),ils:r.amount.c===B?'':num(c.amount),item:c.item,memo:c.memo||r.memo};draw()};
changes.cpWho=()=>{read();F.sure=0;if(F.who&&F.who!=='__new'&&!F.p)F.stage=stageOf(F.who)||F.stage;draw()};
changes.cpAmt=()=>{read();F.sure=0;if(coin()!==B)draw()};
let busy=false;
forms.conPay=async()=>{if(busy)return;read();const c=coin(),o={who:F.who,acct:F.acct,date:F.date,stage:F.stage,pm:F.pm,chq:west(F.chq||'').trim(),item:west(F.item||'').trim(),memo:west(F.memo||'').trim()};
  if(!o.who)return say(T('اختار المعلم.','Choose the contractor.'));
  if(o.who==='__new'){const n=(F.nw||'').trim();if(!n)return say(T('اكتب اسم المعلم.','Enter the name.'));if(live('person').some(p=>norm(p.name||'')===norm(n)||norm(titleOf('person',p))===norm(n)))return say(T('في شخص بهالاسم. اختاره من القائمة، أو ضيف «معلم» لصفته من ملفه.','That name exists. Pick it from the list, or mark that person as a contractor.'));o.newName=n;o.who=newId()}
  if(!A())return say(T('اختار من أي حساب طلعت.','Choose the account.'));
  if(!(o.amount=val(F.amt,c)))return say(T('المبلغ مش مكتوب صح.','Check the amount.'));
  if(c!==B&&!(o.ils=val(F.ils,B)))return say(T('اكتب كم بتساوي بالشيكل.','Enter the ILS value.'));
  if(!/^\d{4}-\d\d-\d\d$/.test(o.date||''))return say(T('التاريخ مش صحيح.','Check the date.'));
  if(!o.stage)return say(T('اختار المرحلة.','Choose the stage.'));
  const W=payOps(o,F.p);if(isShut(o.date)||W.some(([k,id,f])=>recShut(k,id,f)))return say(t('mLocked'));
  const w=!o.newName&&!F.sure&&twin(o,F.p);if(w){F.sure=1;draw();return say('⚠ '+T(`في دفعة بنفس المبلغ لنفس المعلم بتاريخ ${dateText(w.date)}. إذا هاي دفعة ثانية فعلاً، اكبس «سجّلها برضو».`,`The same amount was paid to the same person on ${dateText(w.date)}. If this is really another payment, press “Record it anyway”.`))}
  busy=true;try{const U=undoOf(W);await data.saveAll(W);$('#dlg').close();toast(T('✓ انسجلت بالحساب وبكشف المعلم وبالمرحلة','✓ Recorded in the account, the statement and the stage'),{label:t('undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw()}finally{busy=false}};
actions.cpDel=async tx=>{const p=pairOf(tx);if(!p)return;const L=[['tx',p.r.id],['cost',p.c.id],...(p.v?[['vbill',p.v.id]]:[])];if(L.some(([k,i])=>recShut(k,i)))return toast(t('mLocked'));
  $('#dlg').close();if(!await ask(T(`بتنحذف الدفعة ${mt(p.r.amount)} لـ${pn(p.c.who)} من الحساب ومن البناء مع بعض. أكمل؟`,`The payment of ${mt(p.r.amount)} to ${pn(p.c.who)} is removed from the account and the building. Continue?`),t('del'),t('cancel')))return;
  await data.saveAll(L.map(([k,i])=>[k,i,{_del:true}]));location.hash=KINDS.tx.home;toast(t('deleted'),{label:t('undo'),fn:async()=>{await data.saveAll(L.map(([k,i])=>[k,i,{_del:false}]));data.redraw()}});data.redraw()};
/* على صفحة الحركة وصفحة المصروف: تعديل الاثنين سوا، وتنبيه إذا صاروا مختلفين */
const box=tx=>{const p=pairOf(tx);if(!p)return '';const d=p.r.amount.c===p.c.amount?.c&&p.r.amount.n!==p.c.amount.n;return `${d?`<p class="info warnbox np">⚠ ${T(`المبلغ بالحركة ${mt(p.r.amount)}، وبمصروف البناء ${mt(p.c.amount)}. لازم يكونوا نفس الرقم.`,`The move says ${mt(p.r.amount)} and the building cost ${mt(p.c.amount)}. They should match.`)}</p>`:''}<p class="np"><button class="btn p" data-act="cpEdit" data-v="${esc(tx)}">👷 ${T('عدّل دفعة المعلم (بكل الأماكن)','Edit contractor payment (everywhere)')}</button> <button class="btn" data-act="cpDel" data-v="${esc(tx)}">🗑 ${T('احذفها من كل الأماكن','Delete everywhere')}</button></p>`};
{const o=KINDS.tx.top;KINDS.tx.top=r=>box(r.id)+(o?o(r):'')}
{const o=KINDS.cost.top;KINDS.cost.top=r=>(r.tx?box(r.tx):'')+(o?o(r):'')}
