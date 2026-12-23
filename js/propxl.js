/* سحب ورقة إكسل لحساب عقار: ثمن الشراء، المصاريف حسب نوعها، والإيراد.
   بتنحفظ «مبالغ قديمة» (pcost) بس، فما بتلمس رصيد أي حساب. اللي موجود بنفس المبلغ وتاريخ قريب بيطلع بلا ✓. الملف ما بيطلع من الجهاز. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {read} from './xlsx.js';
import {toDate} from './plan.js';
import {account,hits,lumps} from './propacc.js';
import {moneyText,dateText,decimals,west} from './fields.js';
import {HOME} from './money.js';
import {newId} from './crypto.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {$,esc,norm,toast,actions,changes,forms} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,DAY=864e5,num=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0),near=(a,b,d)=>Math.abs(Date.parse(a)-Date.parse(b))<=d*DAY;
const RX={date:/تاريخ|\bdate\b/i,memo:/تفاصيل|البيان|^بيان|وصف|شرح|details|description/i,note:/ملاحظ|\bnotes?\b|remarks/i,in:/دائن|[إا]يراد|[إا]يجار|مقبوض|قبض|credit|income|\brent\b/i,buy:/ثمن|سعر الشراء|purchase|\bprice\b/i,deb:/مدين|\bdebit\b/i,no:/رصيد|مجموع|المجاميع|balance|\btotal\b|رقم|تسلسل|^[#م]$/i},TOT=/مجموع|مجاميع|[إا]جمالي|\btotals?\b/i;
const USE=[['buy',['🏷 ثمن الشراء','🏷 Purchase price']],['out',['🧾 مصروف','🧾 Expense']],['in',['💰 إيراد','💰 Income']],['date',['📅 التاريخ','📅 Date']],['memo',['📝 البيان','📝 Details']],['note',['🗒 ملاحظات','🗒 Notes']],['',['— اتركه','— Skip']]],MON=new Set(['buy','out','in']);
/* رقم الخلية: رقم إكسل أو نص زي 1,250.50. الشرطة والفاضي = ما في مبلغ، والكلام = null */
export const cell=v=>{if(typeof v==='number')return v;const s=west(String(v??'')).replace(/[\s,،٬]/g,'').replace('٫','.');return !s||/^[-–—]+$/.test(s)?0:/^-?\d+(\.\d+)?$/.test(s)?+s:null};
/* راس الجدول: أول سطر فيه عمود تاريخ، ومعه عمودين على الأقل */
export function heads(sh){for(const [n,r] of sh.rows){const L=Object.entries(r).filter(([,v])=>typeof v==='string'&&v.trim());if(L.length>2&&L.some(([,v])=>RX.date.test(v)&&v.length<30))return {n,L:L.sort((a,b)=>num(a[0])-num(b[0]))}}return null}
export function guess(sh){const h=heads(sh);if(!h)return null;const C=h.L.map(([c,v])=>{const s=v.trim();return {c,name:s,use:RX.date.test(s)?'date':RX.memo.test(s)?'memo':RX.note.test(s)?'note':RX.no.test(s)||s.length<2?'':RX.in.test(s)?'in':RX.buy.test(s)?'buy':RX.deb.test(s)?'deb':'?'}});
  const body=[...sh.rows].filter(([n])=>n>h.n).map(([,r])=>r);
  for(const x of C)if(x.use==='?'){const V=body.map(r=>r[x.c]).filter(v=>v!==undefined);x.use=V.length&&V.filter(v=>cell(v)!==null).length>=V.length*.6?'out':''}
  /* «مدين» جنبه أعمدة مصاريف = ثمن الشراء، ولحاله = مصروف */
  const other=C.some(x=>x.use==='out');for(const x of C)if(x.use==='deb')x.use=other?'buy':'out';
  let one=false;for(const x of C)if(x.use==='date'){if(one)x.use='';one=true}
  return {n:h.n,C}}
/* أسطر الورقة ← مبالغ، والأسطر اللي ما انفهمت بترجع مع السبب */
export function parse(sh,g,coin){
  const k=10**decimals(coin),by=u=>g.C.filter(x=>x.use===u).map(x=>x.c),M=g.C.filter(x=>MON.has(x.use)),dc=by('date')[0],ROWS=[],BAD=[];
  for(const [n,r] of sh.rows){if(n<=g.n)continue;const tx=u=>by(u).map(c=>String(r[c]??'').trim()).filter(Boolean).join(' · '),A=M.map(x=>({x,v:cell(r[x.c])})).filter(o=>o.v!==0);if(!A.length)continue;
    const memo=tx('memo'),d=dc&&r[dc]!==undefined?toDate(r[dc],sh.p1904).d:'';if(!d&&(TOT.test(memo)||Object.values(r).some(v=>typeof v==='string'&&TOT.test(v))))continue;
    for(const {x,v} of A){const note=tx('note'),o={n,col:x.c,use:x.use,cat:x.name,date:d,memo:[memo,note].filter(Boolean).join(' · ')},m=v===null?0:Math.round(v*k);
      if(v===null)BAD.push({...o,why:T('المبلغ مش رقم','The amount is not a number')});else if(!d)BAD.push({...o,v,why:T('التاريخ ناقص أو مش واضح','Missing or unclear date')});else if(m<=0)BAD.push({...o,v,why:T('المبلغ بالسالب','Negative amount')});else ROWS.push({...o,amount:{n:m,c:coin}})}}
  return {ROWS,BAD}}
/* مجموع كل عمود المكتوب بالورقة نفسها: السطر اللي مكتوب فيه «المجاميع» وفيه أكثر أرقام */
export function sheetTotals(sh,g){const M=g.C.filter(x=>MON.has(x.use));let best=null,q=0;for(const [n,r] of sh.rows){if(n===g.n||!Object.values(r).some(v=>typeof v==='string'&&TOT.test(v)))continue;const O=M.filter(x=>typeof r[x.c]==='number');if(O.length>q){q=O.length;best=new Map(O.map(x=>[x.c,r[x.c]]))}}return M.length>1&&q<2?new Map():best||new Map()}
/* شو من الورقة موجود عند العقار: كل سجل قديم بيغطي سطر واحد بس */
/* skip: مبالغ قديمة رح تنشال، فما بتنحسب موجودة */
export function match(r,ROWS,skip=new Set()){
  const A=account(r),kp=L=>L.filter(x=>!(x.k==='pcost'&&skip.has(x.id||x.h.split('/').pop()))),E={buy:kp(A.BUY),out:kp(A.OUT),in:kp(A.IN)},H=hits(r).map(o=>o.x),U=new Set(),same=(a,b)=>a.c===b.c&&a.n===b.n,S=new Set();
  for(const span of [0,3,10])for(const o of ROWS){if(o.old)continue;const L=[...E[o.use],...(o.use==='in'?[]:[...E.buy,...E.out])],e=L.find(x=>!U.has(x)&&x.date&&same(x.amount,o.amount)&&near(x.date,o.date,span));if(e){U.add(e);o.old=e}}
  for(const o of ROWS){if(!o.old){const x=H.find(x=>!U.has(x)&&x.type===(o.use==='in'?'in':'out')&&x.date&&same(x.amount,o.amount)&&near(x.date,o.date,3));if(x){U.add(x);o.loose=x}}
    const k=[o.col,o.date,o.amount.n,norm(o.memo)].join('|');if(S.has(k))o.twice=true;S.add(k);o.on=!o.old&&!o.loose}
  for(const u of ['in','out']){const N=ROWS.filter(o=>o.use===u&&!o.old);for(const e of lumps(E[u],N))for(const o of N)if(o.date.slice(0,4)===e.date.slice(0,4)&&o.amount.c===e.amount.c){o.lump=e;o.on=false}}
  return ROWS}
let X=null;
/* تبديل القديم: المبالغ القديمة لهالعقار بتنشال، والورقة بتيجي مكانها. الحركات ودفعات العقود ما بتنلمس. اللي مش بالورقة بيطلع لحاله، وبينعلّم إذا بدك تخليه */
const olds=()=>data.list('pcost').filter(p=>!p._del&&!p._arc&&p.prop===X.id&&p.amount?.n);
const gone=()=>X.rep?olds().filter(p=>!X.keep.has(p.id)):[];
const lost=()=>{const U=new Set();return olds().filter(p=>{const o=X.p.ROWS.find(o=>!U.has(o)&&(o.use==='in')===(p.dir==='in')&&o.amount.n===p.amount.n&&o.amount.c===p.amount.c&&p.date&&near(o.date,p.date,10));if(o)U.add(o);return !o})};
function repBox(){const O=olds();if(!O.length)return '';const L=X.rep?lost():[];return `<div class="info" id="pxrep"><label class="ck"><input type="checkbox" data-change="pxRep" ${X.rep?'checked':''}> <b>🔄 ${T(`بدّل القديم: احذف المبالغ القديمة لهالعقار (${O.length}) وحط الورقة مكانها`,`Replace: delete this property's old amounts (${O.length}) and use the sheet instead`)}</b></label><p class="mut">${T('بيحذف اللي عليه 📌 بس. حركات البنك والصندوق ودفعات العقود ما بتنلمس.','Only 📌 items are deleted. Bank and cash moves and lease payments stay.')}</p>${L.length?`<details open><summary>⚠ ${T(`${L.length} من القديم مش موجود بالورقة، ورح ينحذف. علّم اللي بدك تخليه`,`${L.length} old amounts are not in the sheet and will be deleted. Tick any to keep`)}</summary>${L.map(p=>`<label class="pfr"><input type="checkbox" data-change="pxKeep" data-i="${esc(p.id)}" ${X.keep.has(p.id)?'checked':''}><span><b>${esc(p.memo||p.cat||'—')}</b><small class="mut">${esc(p.date?dateText(p.date):'?')} · ${p.dir==='in'?'💰':'🧾'}</small></span><b dir="ltr">${esc(moneyText(p.amount)+' '+p.amount.c)}</b></label>`).join('')}</details>`:''}</div>`}
const sum=L=>L.reduce((n,o)=>n+o.amount.n,0),mt=n=>moneyText({n,c:X.coin});
const pick=(id,L,v,lab,ch)=>`<label>${esc(lab)}<select id="${id}" data-change="${ch}">${L.map(([k,n])=>`<option value="${esc(String(k))}" ${String(k)===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
function calc(){const sh=X.S[X.i];X.p=parse(sh,X.g,X.coin);match(data.get('prop',X.id),X.p.ROWS,new Set(gone().map(p=>p.id)));X.tot=sheetTotals(sh,X.g)}
function table(){const R=X.p.ROWS,k=10**decimals(X.coin);return `<div class="tw"><table class="stmt"><thead><tr><th>${T('العمود','Column')}</th><th>${T('بينحسب','Counts as')}</th><th class="num">${T('جمع الأسطر','Rows add up to')}</th><th class="num">${T('المجموع بالورقة','Sheet total')}</th><th class="num">${T('موجود من قبل','Already here')}</th><th class="num">${T('رح ينضاف','Will be added')}</th></tr></thead><tbody>${X.g.C.map((x,i)=>{const L=R.filter(o=>o.col===x.c),s=sum(L),w=X.tot.get(x.c),same=w!==undefined&&Math.abs(Math.round(w*k)-s)<=k/100,m=MON.has(x.use);
  return `<tr><td>${esc(x.name)}</td><td><select data-change="pxUse" data-i="${i}" aria-label="${esc(T('شو هالعمود؟ ','What is ')+x.name)}">${USE.map(([u,n])=>`<option value="${u}" ${u===x.use?'selected':''}>${T(...n)}</option>`).join('')}</select></td>${m?`<td class="num" dir="ltr"><b>${mt(s)}</b></td><td class="num ${w===undefined?'':same?'pos':'neg'}" dir="ltr">${w===undefined?'—':mt(Math.round(w*k))+(same?' ✓':' ⚠')}</td><td class="num" dir="ltr">${mt(sum(L.filter(o=>o.old||o.loose)))}</td><td class="num" dir="ltr"><b>${mt(sum(L.filter(o=>o.on)))}</b></td>`:'<td colspan="4"></td>'}</tr>`}).join('')}</tbody></table></div>`}
function warns(){const r=data.get('prop',X.id),R=X.p.ROWS,W=[],k=10**decimals(X.coin),b=sum(R.filter(o=>o.use==='buy'));
  if(b&&r.buyPrice?.n&&(r.buyPrice.c!==X.coin||r.buyPrice.n!==b))W.push(T(`ثمن الشراء المكتوب بصفحة العقار ${moneyText(r.buyPrice)} ${r.buyPrice.c}، وبالورقة ${mt(b)}. الحساب بيضل على المكتوب بالعقار لحد ما تعدّله.`,`The property page says ${moneyText(r.buyPrice)} ${r.buyPrice.c}, the sheet says ${mt(b)}. The property page figure is used.`));
  const T1=new Map(X.g.C.filter(x=>MON.has(x.use)).map(x=>[sum(R.filter(o=>o.col===x.c)),x.name]));for(const p of data.list('pcost'))if(!p._del&&p.prop===r.id&&p.amount?.c===X.coin&&T1.has(p.amount.n)&&R.filter(o=>o.cat===T1.get(p.amount.n)).length>1)W.push(T(`مسجّل عند العقار مبلغ واحد ${mt(p.amount.n)} = مجموع عمود «${T1.get(p.amount.n)}» كله. احذفه قبل السحب حتى ما ينحسب مرتين.`,`One saved amount ${mt(p.amount.n)} equals the whole “${T1.get(p.amount.n)}” column. Delete it first or it counts twice.`));
  for(const e of new Set(R.filter(o=>o.lump).map(o=>o.lump)))W.push(T(`مسجّل عند العقار من قبل ${mt(e.amount.n)} بتاريخ ${dateText(e.date)}، وبيساوي مجموع دفعات سنة ${e.date.slice(0,4)} بالورقة. تركت دفعات هالسنة بلا ✓ حتى ما تنحسب مرتين.`,`Already saved: ${mt(e.amount.n)} on ${dateText(e.date)}, equal to all ${e.date.slice(0,4)} rows in the sheet. That year is left unticked so it does not count twice.`));
  if([...X.tot].some(([c,w])=>Math.abs(Math.round(w*k)-sum(R.filter(o=>o.col===c)))>k/100))W.push(T('في مجموع مش مطابق للورقة. راجع الأسطر اللي ما انقرأت أو نوع العمود.','A total differs from the sheet. Check unread rows or the column type.'));
  return W.length?`<div class="info">${W.map(w=>`<p>⚠ ${esc(w)}</p>`).join('')}</div>`:''}
const tag=o=>o.old?`<small class="late">🔁 ${T('موجود من قبل','Already here')} · ${esc(dateText(o.old.date))}</small>`:o.loose?`<small class="late">🔗 ${T('في حركة زيها مش مربوطة، الأفضل تربطها','A similar unlinked move exists; better link it')} · ${esc(dateText(o.loose.date))}</small>`:o.lump?`<small class="late">🔁 ${T('سنته محسوبة بمبلغ واحد','Its year is already one amount')} · ${esc(dateText(o.lump.date))}</small>`:o.twice?`<small class="late">⚠ ${T('نفس السطر مكرر بالورقة','Repeated in the sheet')}</small>`:'';
function rowsHtml(){const R=X.p.ROWS;return `<label class="ck pfall"><input type="checkbox" data-change="pxAll" ${R.every(o=>o.on)?'checked':''}> ${T('علّم الكل','Select all')} (${R.length})</label>${R.map((o,i)=>`<label class="pfr ${o.old||o.loose?'pxo':''}"><input type="checkbox" data-change="pxOne" data-i="${i}" ${o.on?'checked':''}><span><b>${esc(o.memo||o.cat)}</b><small class="mut">${esc(dateText(o.date))} · ${o.use==='buy'?'🏷':o.use==='in'?'💰':'🧾'} ${esc(o.cat)} · ${T('سطر','Row')} ${o.n}</small>${tag(o)}</span><b dir="ltr" class="${o.use==='in'?'pos':'neg'}">${mt(o.amount.n)}</b></label>`).join('')}`}
function body(){
  if(!X.S)return `<p class="mut">${T('اختار ملف الإكسل. الملف بينقرأ على جهازك وما بيطلع منه، وما بينحفظ إشي قبل ما تشوف وتوافق.','Pick the Excel file. It is read on your device and nothing is saved until you approve.')}</p>${X.err?`<p class="late" role="alert">⚠ ${esc(X.err)}</p>`:''}<p><label class="btn p">📄 ${T('اختار ملف الإكسل','Pick the Excel file')}<input type="file" id="pxfile" class="vh" accept=".xlsx,.xlsm" data-change="pxFile"></label></p>`;
  const B=X.p.BAD,g=gone().length,n=X.p.ROWS.filter(o=>o.on).length,CO=[...new Set([X.coin,'JOD','ILS','AED','USD','EUR','SAR','KWD','QAR','EGP','TRY'])];
  return `<div class="jmh">${pick('pxsheet',X.S.map((s,i)=>[i,s.name]).filter(([i])=>heads(X.S[i])),X.i,T('الورقة','Sheet'),'pxSheet')}${pick('pxcoin',CO.map(c=>[c,c]),X.coin,T('عملة الورقة','Sheet currency'),'pxCoin')}</div>${repBox()}${table()}${warns()}
  ${B.length?`<details open><summary>⚠ ${T(`${B.length} مبلغ ما انقرأ، وما رح ينضاف`,`${B.length} amounts could not be read and will not be added`)}</summary><ul class="plain">${B.map(o=>`<li>${T('سطر','Row')} ${o.n} · ${esc(o.cat)} · ${esc(o.memo||'—')}${o.v?` · <span dir="ltr">${mt(Math.round(o.v*10**decimals(X.coin)))}</span>`:''} · <b>${esc(o.why)}</b></li>`).join('')}</ul></details>`:''}
  ${X.p.ROWS.length?`<div id="pfl" class="pxl">${rowsHtml()}</div>`:`<p class="none">${T('ما لقيت مبالغ. راجع نوع الأعمدة فوق.','No amounts found. Check the column types above.')}</p>`}
  <div class="pfbar"><b aria-live="polite">${T(`${g?g+' قديم رح ينحذف، و':''}${n} مبلغ رح ينضاف`,`${g?g+' old will be deleted, ':''}${n} amounts will be added`)}</b><button class="btn p" ${n?'':'disabled'}>📥 ${g?T('بدّل القديم بالورقة','Replace old with the sheet'):T('أضفهم لحساب العقار','Add to the property')}</button></div><p class="mut">${T('بتنحسب بحساب العقار بس، وما بتغيّر رصيد أي بنك أو صندوق.','They count in the property account only; no bank or cash balance changes.')}</p>`}
function draw(){const d=$('#dlg'),r=data.get('prop',X.id),h=T('اسحب من إكسل: ','Pull from Excel: ')+r.name,y=$('#pfl')?.scrollTop||0,f=document.activeElement,key=f?.id?'#'+f.id:f?.dataset?.change?`[data-change="${f.dataset.change}"]${f.dataset.i!==undefined?`[data-i="${f.dataset.i}"]`:''}`:'';d.className='edit jdm';d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>📥 ${esc(h)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><form data-form="pxSave" novalidate>${body()}</form>`;if(!d.open)d.showModal();if($('#pfl'))$('#pfl').scrollTop=y;if(key)$('#dlg '+key)?.focus({preventScroll:true})}
actions.pxOpen=id=>{const r=data.get('prop',id);if(!r)return;X={id,rep:true,keep:new Set(),coin:r.buyPrice?.c||HOME[r.country]||'JOD'};draw()};
const load=i=>{X.i=i;X.g=guess(X.S[i]);calc()};
changes.pxFile=async i=>{const f=i.files?.[0],me=X;if(!f||!X)return;try{const S=await read(f);if(X!==me)return;
    const w=norm(data.get('prop',X.id).name).split(' ').filter(z=>z.length>2),sc=s=>{const q=norm([s.name,...[...s.rows].slice(0,8).flatMap(([,r])=>Object.values(r))].join(' '));return w.filter(z=>q.includes(z)).length},L=S.map((s,n)=>({n,p:heads(s)?1+sc(s)*10+Math.min(s.rows.size,900)/1000:0})).filter(o=>o.p).sort((a,b)=>b.p-a.p);
    if(!L.length)X.err=T('ما لقيت بالملف جدول فيه عمود «التاريخ».','No table with a date column was found.');else{X.S=S;X.err='';load(L[0].n)}}
  catch(e){if(X!==me)return;X.err=e.key?t(e.key):T('ما قدرت أقرأ الملف.','Could not read the file.')}draw()};
changes.pxSheet=i=>{load(+i.value);draw()};changes.pxCoin=i=>{X.coin=i.value;calc();draw()};
changes.pxUse=i=>{const x=X.g.C[+i.dataset.i];if(['date'].includes(i.value))for(const y of X.g.C)if(y.use==='date')y.use='';x.use=i.value;calc();draw()};
changes.pxOne=i=>{X.p.ROWS[+i.dataset.i].on=i.checked;draw()};changes.pxAll=i=>{for(const o of X.p.ROWS)o.on=i.checked;draw()};
changes.pxRep=i=>{X.rep=i.checked;calc();draw()};changes.pxKeep=i=>{X.keep[i.checked?'add':'delete'](i.dataset.i);calc();draw()};
let busy=false;
forms.pxSave=async()=>{if(!X?.p||busy)return;const L=X.p.ROWS.filter(o=>o.on);if(!L.length)return;busy=true;try{
  const W=L.map(o=>['pcost',newId(),{prop:X.id,dir:o.use==='in'?'in':'out',date:o.date,amount:o.amount,cat:o.cat,...(o.memo?{memo:o.memo}:{}),...(o.use==='in'?{}:{pbuy:o.use==='buy'})}]);
  const G=gone().map(p=>p.id);await data.saveAll([...G.map(i=>['pcost',i,{_del:true}]),...W]);$('#dlg').close();X=null;toast(G.length?T(`✓ انحذف ${G.length} قديم، وانضاف ${W.length} مبلغ`,`✓ ${G.length} old deleted, ${W.length} added`):T(`✓ انضاف ${W.length} مبلغ لحساب العقار`,`✓ ${W.length} amounts added`),{label:t('undo'),fn:async()=>{await data.saveAll([...G.map(i=>['pcost',i,{_del:false}]),...W.map(([k,i])=>[k,i,{_del:true}])]);data.redraw()}});data.redraw()}finally{busy=false}};
