/* سجل الإيداعات القديمة جوّا أي حساب (صكوك، توفير، محفظة…): للعلم بس، ما بيغيّر رصيد ولا مصروف ولا دخل.
   olog = {acct, date, ty: dep|wd|prof, amount, memo}. والربح = الرصيد الحالي + اللي انسحب − اللي انحط */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {balances,effect} from './money.js';
import {moneyText,dateText,decimals,west,titleOf} from './fields.js';
import {read,serial} from './xlsx.js';
import {openRep,kbox} from './repwin.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms,changes,toast,ask,pDate} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=(n,c)=>moneyText({n,c})+' '+c,A=id=>data.get('acct',id);
const TY=()=>({dep:['⬇️',T('إيداع','Deposit')],wd:['⬆️',T('سحب','Withdrawal')],prof:['📈',T('ربح','Profit')]}),tyN=k=>TY()[k].join(' ');
KINDS.olog={g:'main',icon:'📜',one:['سجل قديم','Old record'],name:r=>[tyN(r.ty||'dep'),r.date&&dateText(r.date),r.amount&&mt(r.amount.n,r.amount.c)].filter(Boolean).join(' · ')};
export const logOf=id=>data.list('olog').filter(r=>r.acct===id&&!r._del&&r.date&&r.amount).sort((a,b)=>a.date.localeCompare(b.date)||(a.no||0)-(b.no||0));
/* حركات الموقع على نفس الحساب. اللي مسجّل بالمكانين بنفس اليوم والمبلغ بينحسب مرة وحدة */
const txOf=id=>data.list('tx').filter(x=>!x._del&&!x.adj).flatMap(x=>effect(x).filter(e=>e[0]===id).map(e=>({date:x.date||'',n:e[1],own:x.type==='in'||x.type==='out'})));
export function sumLog(id){
  const X=txOf(id),free=[...X],L=logOf(id).map(r=>{const s=r.ty==='wd'?-1:1,i=free.findIndex(x=>x.date===r.date&&x.n===s*r.amount.n);if(i>=0)free.splice(i,1);return {...r,dup:i>=0}}),Y=new Map(),o={dep:0,wd:0,prof:0};
  const add=(d,k,n)=>{o[k]+=n;const y=d.slice(0,4),g=Y.get(y)||Y.set(y,{dep:0,wd:0,prof:0}).get(y);g[k]+=n};
  for(const r of L)if(!r.dup)add(r.date,r.ty,r.amount.n);for(const x of X)x.own?add(x.date,'prof',x.n):add(x.date,x.n<0?'wd':'dep',Math.abs(x.n));
  const bal=balances().get(id)||0;return {L,...o,bal,gain:bal+o.wd-o.dep,Y:[...Y].sort((a,b)=>b[0].localeCompare(a[0]))}}
const yTb=(s,c)=>`<div class="tw"><table class="stmt"><thead><tr><th>${T('السنة','Year')}</th><th class="num">${T('إيداع','Deposits')}</th><th class="num">${T('سحب','Withdrawals')}</th><th class="num">${T('أرباح مسجّلة','Recorded profit')}</th></tr></thead><tbody>${s.Y.map(([y,g])=>`<tr><td>${esc(y)}</td>${['dep','wd','prof'].map(k=>`<td class="num" dir="ltr">${g[k]?esc(mt(g[k],c)):'—'}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>${T('المجموع','Total')}</th>${['dep','wd','prof'].map(k=>`<td class="num" dir="ltr">${esc(mt(s[k],c))}</td>`).join('')}</tr></tfoot></table></div>`;
const rTb=(L,c)=>`<div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('النوع','Type')}</th><th class="num">${T('المبلغ','Amount')}</th><th>${T('ملاحظة','Note')}</th></tr></thead><tbody>${L.map(r=>`<tr><td>${esc(dateText(r.date))}</td><td>${tyN(r.ty)}</td><td class="num" dir="ltr">${esc(mt(r.amount.n,c))}</td><td>${esc(r.memo||'')}${r.dup?` <small class="mut">${T('مسجّلة كحركة كمان، فانحسبت مرة وحدة','also an entry, counted once')}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`;
const figs=(s,c)=>[[T('كل اللي أودعته','Deposited'),mt(s.dep,c)],[T('كل اللي سحبته','Withdrawn'),mt(s.wd,c)],[T('الرصيد الحالي','Balance now'),mt(s.bal,c)],[T('ربحك لليوم','Profit to date'),mt(s.gain,c),s.gain<0?'neg':'pos']];
const can=a=>a.type!=='cash'&&a.type!=='card'&&a.type!=='cus'&&a.coin;
function panel(a){if(!can(a))return '';const s=sumLog(a.id),c=a.coin,id=esc(a.id);
  if(!s.L.length)return a._arc?'':`<p class="row start np"><button class="btn" data-act="olEd" data-v="${id}">📜 ${T('سجّل إيداعات قديمة (بلا تأثير على الرصيد)','Record old deposits (no balance effect)')}</button></p>`;
  return `<section class="panel olg"><h2>📜 ${T('سجل الإيداعات القديمة','Old deposits record')} <span class="badge">${s.L.length}</span></h2>${kbox(figs(s,c)).replace('class="k"','class="k kpis"')}
   <p class="mut">${T('للعلم بس، ما بيغيّر الرصيد. الربح = الرصيد الحالي + اللي سحبته − اللي أودعته، وبيطلع صح لما تسجّل كل الإيداعات والسحوبات.','For information only. Profit = balance + withdrawn − deposited; correct once every deposit and withdrawal is recorded.')}</p>
   <p class="row start np"><button class="btn p" data-act="olEd" data-v="${id}">✏️ ${T('ضيف أو عدّل','Add or edit')}</button><button class="btn" data-act="olRep" data-v="${id}">🖨 ${T('تقرير','Report')}</button></p>${yTb(s,c)}<details class="spl"><summary><b>${T('كل الأسطر','All rows')} (${s.L.length})</b></summary>${rTb(s.L,c)}</details></section>`}
{const o=KINDS.acct.top;KINDS.acct.top=r=>(o?o(r):'')+panel(r)}
actions.olRep=id=>{const a=A(id);if(a)openRep({title:T('سجل الإيداعات والأرباح','Deposits and profit')+' – '+titleOf('acct',a),icon:'📜',build:()=>{const s=sumLog(id);return {html:kbox(figs(s,a.coin))+`<h3>${T('حسب السنة','By year')}</h3>`+yTb(s,a.coin)+`<h3>${T('التفاصيل','Details')}</h3>`+rTb(s.L,a.coin)}}})};
/* ---- قراءة كشف: إكسل أو لصق ---- */
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],iso=(y,m,d)=>pDate(`${d}/${m}/${y}`)||'';
const RX={date:/تاريخ|date/,dep:/ايداع|deposit|credit|دائن|شراء|purchase/,wd:/سحب|withdraw|debit|مدين|redeem|redemption|استرداد/,prof:/ربح|ارباح|profit|فائد|فايد|فوائد|interest/,amt:/مبلغ|amount|قيمه|value/,bal:/رصيد|balance/,memo:/بيان|ملاحظ|وصف|desc|detail|note|particular/};
const num=v=>{if(typeof v==='number')return v;const s=west(v).replace(/[,\s]|[A-Za-z\u0600-\u06FF.]*$|^[A-Za-z]+/g,''),m=/^\(?([+-]?\d*\.?\d+)\)?$/.exec(s);return m?(s[0]==='('?-1:1)*+m[1]:null};
export function parseRows(M,c,p1904){
  const parts=v=>/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(west(v).trim()),all=M.flat().map(v=>typeof v==='string'?parts(v):null).filter(Boolean),us=all.some(m=>+m[2]>12)&&!all.some(m=>+m[1]>12);
  const day=(v,ok)=>{if(typeof v==='number')return ok&&v>25000&&v<70000?serial(v,p1904):'';const s=west(v||'').trim();let m=/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/.exec(s);if(m)return iso(m[1],m[2],m[3]);m=parts(s);if(m)return us?iso(m[3],m[1],m[2]):iso(m[3],m[2],m[1]);m=/^(\d{1,2})[\s\-\/]+([a-z]{3})[a-z]*[\s\-\/,]+(\d{4})/i.exec(s);return m&&MON.includes(m[2].toLowerCase())?iso(m[3],MON.indexOf(m[2].toLowerCase())+1,m[1]):''};
  let dc=0,H={},hit=-1;for(let i=0;i<Math.min(M.length,40);i++){const R=M[i].map(v=>typeof v==='string'?norm(v):'');const k=R.findIndex(v=>v.length<40&&RX.date.test(v));if(k>=0&&!M[i].some(v=>day(v))&&R.filter(Boolean).length>1){dc=k;hit=i;R.forEach((v,j)=>{if(j===k)return;for(const x of ['bal','prof','dep','wd','amt','memo'])if(RX[x].test(v)){H[x]??=j;break}});break}}
  if(hit<0){const n=[];for(const R of M)R.forEach((v,j)=>{if(typeof v==='string'&&day(v))n[j]=(n[j]||0)+1});const mx=Math.max(0,...n.filter(Boolean));if(mx)dc=n.indexOf(mx)}
  const D=decimals(c),out=[];let skip=0;for(const R of M.slice(hit+1)){const d=day(R[dc],true);if(!d){if(R.some(v=>v!==undefined&&v!==''))skip++;continue}
    const txt=norm(R.filter((v,j)=>j!==dc&&typeof v==='string'&&num(v)===null).join(' ')),memo=String(H.memo!==undefined?R[H.memo]??'':R.filter((v,j)=>j!==dc&&typeof v==='string'&&num(v)===null).join(' ')).trim().slice(0,200),put=(ty,v)=>{const n=Math.round(Math.abs(v)*10**D);if(n&&Number.isSafeInteger(n))out.push({date:d,ty,n,memo})},b=out.length;
    const S=['dep','wd','prof'].filter(k=>H[k]!==undefined);if(S.length&&H.amt===undefined)for(const k of S){const v=num(R[H[k]]??'');if(v)put(k,v)}
    else{const v=H.amt!==undefined?num(R[H.amt]??''):R.map((x,j)=>j===dc||j===H.bal?null:num(x??'')).find(x=>x);if(v)put(RX.prof.test(txt)?'prof':v<0||RX.wd.test(txt)?'wd':'dep',v)}
    if(out.length===b)skip++}
  return {rows:out,skip}}
/* ---- نافذة الإدخال: أسطر ورا بعض، والسطر الجديد بيطلع لحاله ---- */
let E=null;const key=r=>r.date+'|'+r.ty+'|'+r.n;
const row=(r={})=>`<tr data-id="${esc(r.id||'')}"><td><input class="dtx" type="text" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" aria-label="${T('التاريخ','Date')}" value="${r.date?dateText(r.date):''}"></td><td><select aria-label="${T('النوع','Type')}">${Object.keys(TY()).map(k=>`<option value="${k}" ${k===(r.ty||'dep')?'selected':''}>${tyN(k)}</option>`).join('')}</select></td><td><input class="ola" ${r.id?"":"data-show"} inputmode="decimal" dir="ltr" autocomplete="off" aria-label="${T('المبلغ','Amount')}" value="${r.n?moneyText({n:r.n,c:E.c}):''}"></td><td><input class="olm" dir="auto" maxlength="200" aria-label="${T('ملاحظة','Note')}" value="${esc(r.memo||'')}"></td><td><button type="button" class="ib" data-act="olX" aria-label="${T('شيل السطر','Remove row')}">✕</button></td></tr>`;
const rows=()=>[...document.querySelectorAll('#dlg .olt tbody tr')],vals=t=>{const q=s=>t.querySelector(s).value.trim();return {id:t.dataset.id,d:q('.dtx'),ty:t.querySelector('select').value,a:q('.ola'),memo:q('.olm')}},empty=v=>!v.d&&!v.a;
const tail=()=>{const L=rows();if(!L.length||!empty(vals(L.at(-1))))$('#dlg .olt tbody').insertAdjacentHTML('beforeend',row({ty:L.length?vals(L.at(-1)).ty:'dep'}))},say=m=>{const e=$('#ols');if(e)e.textContent=m},err=m=>{const e=$('#ole');if(e)e.textContent=m};
actions.olEd=id=>{const a=A(id);if(!a)return;const L=logOf(id);E={id,c:a.coin};const d=$('#dlg');if(d.open)d.close();d.className='edit olw';const h='📜 '+T('إيداعات قديمة','Old deposits')+' – '+titleOf('acct',a);d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>${esc(h)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><form data-form="olSave" novalidate><p class="mut">${T(`المبالغ بـ ${a.coin}. للعلم بس، ما بتغيّر الرصيد ولا المصاريف.`,`Amounts in ${a.coin}. For information only.`)}</p>
   <details class="spl"><summary><b>⬇️ ${T('عندي كشف: إكسل أو لصق','I have a statement: Excel or paste')}</b></summary><p class="row start"><label class="btn">📄 ${T('اختار ملف إكسل','Choose an Excel file')}<input type="file" class="vh" accept=".xlsx" data-change="olFile"></label></p><textarea id="olp" rows="3" dir="auto" aria-label="${T('الصق هون','Paste here')}" placeholder="${T('أو انسخ الأسطر من الكشف والصقها هون: التاريخ والمبلغ والبيان','Or paste rows here: date, amount, description')}"></textarea><p class="row start"><button type="button" class="btn" data-act="olPaste">${T('اقرأ اللي لصقته','Read pasted rows')}</button></p></details>
   <p class="mut" id="ols" role="status"></p><div class="tw"><table class="stmt olt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('النوع','Type')}</th><th>${T('المبلغ','Amount')}</th><th>${T('ملاحظة','Note')}</th><th></th></tr></thead><tbody>${L.map(r=>row({...r,n:r.amount.n})).join('')}</tbody></table></div><p class="err" id="ole" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('احفظ','Save')}</button></div></form>`;tail();d.showModal();rows().at(-1).querySelector('input').focus()};
document.addEventListener('input',e=>{if(e.target.closest?.('#dlg .olt'))tail()});
actions.olX=(v,b)=>{const t=(b?.closest?b:document.activeElement)?.closest('tr');if(t){t.remove();tail()}};
/* المقروء بينضاف للجدول للمراجعة، واللي موجود من قبل ما بيتكرر */
function take({rows:N,skip}){if(!E||!$('#dlg .olt'))return;if(!N.length)return say(T('ما لقيت أسطر فيها تاريخ ومبلغ. تأكد إن الكشف فيه عمود تاريخ.','No rows with a date and an amount were found.'));
  const have=new Map();for(const t of rows()){const v=vals(t);if(empty(v))continue;const n=num(v.a),k=(pDate(v.d)||'')+'|'+v.ty+'|'+Math.round((n||0)*10**decimals(E.c));have.set(k,(have.get(k)||0)+1)}
  const add=N.filter(r=>{const k=key(r),h=have.get(k)||0;if(h){have.set(k,h-1);return false}return true}).sort((a,b)=>a.date.localeCompare(b.date));for(const t of rows())if(empty(vals(t)))t.remove();$('#dlg .olt tbody').insertAdjacentHTML('beforeend',add.map(r=>row(r)).join(''));tail();
  const C=k=>add.filter(r=>r.ty===k).length;say(T(`انقرأ ${add.length} سطر: ${C('dep')} إيداع، ${C('wd')} سحب، ${C('prof')} ربح.`,`${add.length} rows read: ${C('dep')} deposits, ${C('wd')} withdrawals, ${C('prof')} profits.`)+(N.length-add.length?T(` ${N.length-add.length} موجود من قبل.`,` ${N.length-add.length} already here.`):'')+(skip?T(` ${skip} سطر بلا تاريخ أو مبلغ انترك.`,` ${skip} lines without a date or amount skipped.`):'')+' '+T('راجعهم وبعدها احفظ.','Check them, then save.'))}
actions.olPaste=()=>{const s=$('#olp').value;if(s.trim())take(parseRows(s.split(/\r?\n/).filter(x=>x.trim()).map(l=>l.split(l.includes('\t')?'\t':/\s{2,}|;/).map(x=>x.trim())),E.c))};
changes.olFile=async i=>{const f=i.files?.[0],me=E;if(!f||!me)return;try{const S=await read(f);if(E!==me)return;let best={rows:[],skip:0};const cn=s=>[...s].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1;
  for(const s of S){const M=[...s.rows.values()].map(o=>{const R=[];for(const k in o)R[cn(k)]=o[k];return Array.from(R)}),x=parseRows(M,me.c,s.p1904);if(x.rows.length>best.rows.length)best=x}take(best)}catch(e){console.warn('olog file',e?.name);say(T('الملف ما انفتح. لازم يكون إكسل xlsx.','Could not open the file. It must be .xlsx.'))}i.value=''};
let busy=false;
forms.olSave=async()=>{if(busy||!E)return;const {id,c}=E,old=new Map(logOf(id).map(r=>[r.id,r])),W=[],U=[],seen=new Set(),D=decimals(c),td=new Date().toISOString().slice(0,10);let no=0;err('');
  for(const t of rows()){const v=vals(t);t.classList.remove('bad');if(empty(v)&&!v.id)continue;const date=pDate(west(v.d)),x=num(v.a),n=x===null?0:Math.round(Math.abs(x)*10**D);
    if(!date||date>td||!n||!Number.isSafeInteger(n)){t.classList.add('bad');t.scrollIntoView({block:'center'});return err(!date?T('في سطر تاريخه ناقص أو غلط (مثال 15/03/2006)','A row has a missing or wrong date (e.g. 15/03/2006)'):date>td?T('في سطر تاريخه بالمستقبل','A row is dated in the future'):T('في سطر مبلغه ناقص أو غلط','A row has a missing or wrong amount'))}
    const f={acct:id,date,ty:v.ty,amount:{n,c},memo:v.memo,no:no++},o=v.id&&old.get(v.id);if(o){seen.add(v.id);if(o.date===date&&o.ty===f.ty&&o.amount.n===n&&(o.memo||'')===f.memo)continue;W.push(['olog',v.id,f]);U.push(['olog',v.id,{date:o.date,ty:o.ty,amount:o.amount,memo:o.memo||'',no:o.no||0}])}else{const i=newId();W.push(['olog',i,f]);U.push(['olog',i,{_del:true}])}}
  const gone=[...old.keys()].filter(i=>!seen.has(i));busy=true;try{if(gone.length&&!await ask(T(`شلت ${gone.length} سطر من السجل. أحذفهم؟`,`You removed ${gone.length} rows. Delete them?`),T('احذفهم','Delete'),T('لا','No')))return;for(const i of gone){W.push(['olog',i,{_del:true}]);U.push(['olog',i,{_del:false}])}
    if(W.length)await data.saveAll(W);const d=$('#dlg');if(d.open)d.close();if(W.length)toast(T('✓ انحفظ السجل','✓ Saved'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw()}finally{busy=false}};
