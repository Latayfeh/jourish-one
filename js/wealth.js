/* اللي كان بالموقع الرسمي وما كان هون: كشف الدخل، صافي الثروة، روتين الشهر (ميزانية، مطابقة، ملاحظة، قفل)،
   سعر الذهب، سجل دفعات إيجار الحبايل، وخزانة البيانات القديمة اللي ما إلها شاشة.
   مفاتيح القديم محفوظة بسجلات lgcy: o:… من الرسمي و h:… من الحبايل */
import {propVal} from './assets.js';
import {cryptoNow} from './prices.js';
import * as data from './data.js';
import {KINDS,today} from './kinds.js';
import {decimals,moneyText,dateText,itemName,item,titleOf,west} from './fields.js';
import {balances,netBal,SAVING,flag} from './money.js';
import {convert,fetchToday} from './fx.js';
import './assets.js';
import {funding,fundBox,rentIds} from './funding.js';
import {prefs} from './prefs.js';
import {esc,actions,changes,forms,toast,ask,norm,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del),dec=c=>10**decimals(c);
const W={by:'item',cur:localStorage.getItem('j1.wcur')||'AED',yr:'',cc:'',mk:'',tab:'',q:'',sh:0};
viewObj(W,['cur']);
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(n/dec(W.cur))||0)+' '+W.cur;
const loc=()=>prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',mName=k=>new Intl.DateTimeFormat(loc(),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(k+'-15T00:00:00Z'));
const ccName=c=>c?flag(c)+new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c):T('بدون دولة','No country');
/* سجلات القديم */
const rec=k=>data.list('lgcy').filter(r=>!r._del&&r.name===k).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];
export const old=k=>{try{return JSON.parse(rec(k)?.json||'null')}catch{return null}};
const put=(k,v)=>data.save('lgcy',rec(k)?.id||'lg-'+k.replace(':','_'),{name:k,json:JSON.stringify(v),at:new Date().toISOString(),_del:false});
/* تحويل لعملة العرض؛ العملة اللي ما إلها سعر بتنذكر وما بتنحسب */
const conv=(miss,n,c,d)=>{const x=convert(n,c,W.cur,d);if(x===null){if(n)miss.add(c);return 0}return x};
/* عملة جديدة (بعد استيراد مثلاً) ما إلها سعر: بنجيبه لحالنا مرة وحدة */
const tried=new Set(),getRates=M=>{const N=[...M].filter(c=>!tried.has(c));if(!N.length)return;N.forEach(c=>tried.add(c));setTimeout(()=>fetchToday(),0)};
const missNote=M=>(getRates(M),M.size)?`<p class="info warnbox">⚠️ ${T('ما في سعر صرف لـ','No rate for')} ${esc([...M].join(', '))} — ${T('مبالغها مش محسوبة هون.','not included here.')} <a href="#/accounts/rates">${T('حط السعر','Set rate')}</a></p>`:'';
const tbl=(H,R,F)=>`<div class="tw"><table class="stmt"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.join('')||`<tr><td colspan="${H.length}" class="mut">${T('ما في شي لسا','Nothing yet')}</td></tr>`}</tbody>${F?`<tfoot>${F}</tfoot>`:''}</table></div>`;
const N=(v,c='')=>`<td class="num ${c}" dir="ltr">${v}</td>`,box=(l,v,c='')=>`<div><small>${l}</small><b class="${c}" dir="ltr">${v}</b></div>`;
const coins=()=>[...new Set(['AED','JOD','ILS','USD',...live('acct').map(a=>a.coin)])].filter(Boolean);
const curSel=()=>`<label class="fld"><span>${T('العملة','Currency')}</span><select data-change="wCur">${coins().map(c=>`<option ${c===W.cur?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`;
changes.wCur=e=>{W.cur=e.value;localStorage.setItem('j1.wcur',W.cur);data.redraw()};
let RI=new Set();const build=x=>x.project==='project-build',catOf=x=>x.type==='in'&&(x.lease||RI.has(x.id))?T('إيجارات','Rent'):x.item?itemName(item(x.item)):build(x)?T('البناء (الحبايل)','Building'):T('بدون بند','No item');
const BY=()=>[['item',T('البند','Item')],['mem',T('فرد العائلة','Family member')],['prop',T('العقار','Property')],['who',T('لمين أو من مين','Paid to / from')],['cc',T('الدولة','Country')]];
const nameOf=(k,id,no)=>{const r=id&&data.get(k,id);return r?titleOf(k,r):no};
const grp=x=>W.by==='mem'?nameOf('person',x.mem,T('مش لفرد معيّن','No member')):W.by==='prop'?nameOf('prop',x.prop||(x.lease&&data.get('lease',x.lease)?.prop),T('مش لعقار','No property')):W.by==='who'?nameOf('person',x.who,T('بدون اسم','No name')):W.by==='cc'?ccName(ccOf(x)):catOf(x);
const ccOf=x=>data.get('acct',x.from||x.to)?.country||'';

/* ---- كشف الدخل ---- */
export function incomeBody(){
  const L=live('tx').filter(x=>(x.type==='in'||x.type==='out')&&x.amount&&x.date),Y=[...new Set(L.map(x=>x.date.slice(0,4)))].sort().reverse(),y=Y.includes(W.yr)?W.yr:Y[0]||today().slice(0,4),miss=new Set(),CC=[...new Set(L.map(ccOf))].sort();
  const G={in:new Map(),out:new Map()},M=Array.from({length:12},()=>[0,0]),P=[0,0],py=String(y-1),isF=funding(),FD=[];let FS=0;RI=rentIds();
  for(const x of L){if(W.cc&&ccOf(x)!==W.cc)continue;if(isF(x)){if(x.date.startsWith(y)){FD.push(x);FS+=conv(miss,x.amount.n,x.amount.c,x.date)}continue}const i=x.type==='in'?0:1;if(x.date.startsWith(py)){P[i]+=conv(new Set(),x.amount.n,x.amount.c,x.date);continue}if(!x.date.startsWith(y))continue;
    const n=conv(miss,x.amount.n,x.amount.c,x.date),k=grp(x);G[x.type].set(k,(G[x.type].get(k)||0)+n);M[+x.date.slice(5,7)-1][i]+=n}
  const sum=m=>[...m.values()].reduce((a,b)=>a+b,0),I=sum(G.in),O=sum(G.out),part=(m,tot,c)=>tbl([BY().find(b=>b[0]===W.by)[1],T('المبلغ','Amount'),'%'],[...m].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<tr><td>${esc(k)}</td>${N(esc(fmt(n)),c)}${N(tot?Math.round(n/tot*100)+'%':'')}</tr>`),`<tr><td>${T('المجموع','Total')}</td>${N(esc(fmt(tot)))}<td></td></tr>`);
  return `<section class="panel np"><div class="rpbar">${curSel()}<label class="fld"><span>${T('السنة','Year')}</span><select data-change="wYr">${(Y.length?Y:[y]).map(v=>`<option ${v===y?'selected':''}>${v}</option>`).join('')}</select></label>
   <label class="fld"><span>${T('الدولة (حسب الحساب)','Country (by account)')}</span><select data-change="wCc"><option value="">${T('كل الدول','All')}</option>${CC.filter(Boolean).map(c=>`<option value="${esc(c)}" ${c===W.cc?'selected':''}>${esc(ccName(c))}</option>`).join('')}</select></label></div><div class="seg" role="group" aria-label="${T('حسب','By')}">${BY().map(([k,l])=>`<button type="button" data-act="wBy" data-v="${k}" aria-pressed="${k===W.by}">${l}</button>`).join('')}</div></section>${missNote(miss)}
   <div class="k kpis">${box('💰 '+T('الدخل','Income'),esc(fmt(I)),'pos')}${box('💸 '+T('المصروف','Expenses'),esc(fmt(O)),'neg')}${box('⚖️ '+T('الصافي','Net'),esc(fmt(I-O)),I-O<0?'neg':'pos')}${P[0]||P[1]?box(T('صافي ','Net ')+py,esc(fmt(P[0]-P[1])),P[0]-P[1]<0?'neg':'pos'):''}</div>
   <section class="panel"><h2>💰 ${T('الدخل','Income')}</h2>${part(G.in,I,'pos')}</section><section class="panel"><h2>💸 ${T('المصروف','Expenses')}</h2>${part(G.out,O,'neg')}</section>${fundBox(FD,esc(fmt(FS)))}
   <section class="panel"><h2>📅 ${T('شهر بشهر','By month')}</h2>${tbl([T('الشهر','Month'),T('الدخل','Income'),T('المصروف','Expenses'),T('الصافي','Net')],M.map(([a,b],i)=>a||b?`<tr><td>${esc(mName(y+'-'+String(i+1).padStart(2,'0')))}</td>${N(esc(fmt(a)))}${N(esc(fmt(b)))}${N(esc(fmt(a-b)),a-b<0?'neg':'pos')}</tr>`:''))}</section>
   <p class="mut">${T('التحويل بين حساباتك والديون مع الناس مش دخل ولا مصروف، فما بيدخلوا هون. كل حركة محوّلة بسعر يومها.','Transfers between your accounts and debts are not income or expenses. Each move uses its own day’s rate.')}</p>`}
actions.wBy=v=>{W.by=v;data.redraw()};changes.wYr=e=>{W.yr=e.value;data.redraw()};changes.wCc=e=>{W.cc=e.value;data.redraw()};

/* ---- صافي الثروة ---- */
const gram=()=>+(old('o:valsP')||{}).p||0,karat=v=>{const k=parseFloat(v.kar);return k===0?0:k>0&&k<=24?k/24:1};
const pure=v=>(+v.wt||0)*karat(v);
export function worth(){
  const miss=new Set(),B=balances(),cash=new Map(),cus=[],sv=SAVING.ids(),A=[],P=[],c2=(n,c)=>conv(miss,n,c);
  for(const a of live('acct')){const n=c2(B.get(a.id)||0,a.coin);if(a.type==='cus'){if(n)cus.push([titleOf('acct',a),n,'#/accounts/banks/'+a.id])}else cash.set(a.country||'',(cash.get(a.country||'')||0)+n)}
  for(const [c,n] of cash)if(n)A.push(['🏦 '+T('الحسابات والكاش','Accounts & cash')+' – '+ccName(c),n,'#/accounts/banks']);
  for(const [l,n,h] of cus)A.push(['💼 '+l,n,h]);
  const S=(k,f)=>live(k).filter(r=>!r._arc).reduce((s,r)=>s+(f(r)||0),0),add=(l,n,h)=>{if(Math.round(n))A.push([l,n,h])};
  add('📈 '+T('الودائع','Deposits'),S('dep',r=>r.amount&&c2(r.amount.n,r.amount.c)),'#/accounts/deposits');
  add('📊 '+T('الأسهم','Stocks'),S('stock',r=>c2(Math.round((+r.shares||0)*(+(r.price?.n!=null?r.price.n/dec(r.price.c):r.price)||0)*dec(r.coin||'AED')),r.coin||'AED')),'#/accounts/stocks');
  {const q=cryptoNow();if(q)add('🪙 '+T('العملات الرقمية (سعر السوق)','Crypto (market price)'),c2(q.n,q.c),'#/accounts/wallets');const b=!q&&live('crypto').filter(r=>r.kind==='bal'&&r.amount).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];if(b)add('🪙 '+T('العملات الرقمية (آخر رصيد)','Crypto (last balance)'),c2(b.amount.n,b.amount.c),'#/accounts/wallets')}
  {const g=gram();add('💍 '+T('المقتنيات','Valuables'),S('val',r=>g&&pure(r)?c2(Math.round(pure(r)*g*100),'AED'):r.cost&&c2(r.cost.n,r.cost.c)),'#/accounts/valuables')}
  for(const p of live('prop'))if(!p._arc&&propVal(p))add('🏘 '+p.name,c2(propVal(p).n,propVal(p).c),'#/property/units/'+p.id);
  let recv=0;const R=[];for(const p of live('person')){if(sv.has(p.id))continue;const n=netBal(p.id).reduce((s,[c,x])=>s+c2(x,c),0),h='#/people/all/'+p.id;if(Math.round(n)>0){recv+=n;R.push([titleOf('person',p),n,h])}else if(Math.round(n)<0)P.push(['👤 '+titleOf('person',p),-n,h])}
  add('👥 '+T('إلك عند الناس','Owed to you')+' ('+R.length+')',recv,'#/people/parties');
  const a=A.reduce((s,x)=>s+x[1],0),l=P.reduce((s,x)=>s+x[1],0);return {A,P:P.sort((x,y)=>y[1]-x[1]),a,l,net:a-l,miss}}
export function balanceBody(){
  const w=worth(),part=(L,tot)=>tbl([T('البند','Item'),T('القيمة','Value')],L.map(([l,n,h])=>`<tr><td><a href="${h}">${esc(l)}</a></td>${N(esc(fmt(n)),n<0?'neg':'')}</tr>`),`<tr><td>${T('المجموع','Total')}</td>${N(esc(fmt(tot)))}</tr>`);
  const H=(old('o:snaps')||[]).filter(x=>x&&x.k).sort((a,b)=>b.k.localeCompare(a.k)),aed=n=>esc(new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(+n||0)+' AED');
  return `<section class="panel np"><div class="rpbar">${curSel()}</div></section>${missNote(w.miss)}<div class="k kpis">${box('⚖️ '+T('صافي الثروة','Net worth'),esc(fmt(w.net)),w.net<0?'neg':'pos')}${box(T('اللي إلك','Assets'),esc(fmt(w.a)),'pos')}${box(T('اللي عليك','Liabilities'),esc(fmt(w.l)),'neg')}</div>
   <section class="panel"><h2>🟢 ${T('اللي إلك','Assets')}</h2>${part(w.A,w.a)}</section><section class="panel"><h2>🔴 ${T('اللي عليك','Liabilities')}</h2>${part(w.P,w.l)}</section>
   <section class="panel"><h2>🕘 ${T('صافي الثروة شهر بشهر','Net worth history')}</h2><p class="np"><button class="btn" data-act="wSnap">📌 ${T('سجّل رقم هالشهر','Record this month')}</button></p>${tbl([T('الشهر','Month'),T('الأصول','Assets'),T('الالتزامات','Liabilities'),T('الصافي','Net')],H.map(x=>`<tr><td>${esc(mName(x.k))}</td>${N(aed(x.assets))}${N(aed(x.liab))}${N(aed(x.net))}</tr>`))}</section>
   <p class="mut">${T('الباقي للمعلمين والمورّدين داخل باللي عليك. المحل والخزنة ومصاريف البناء مش داخلين بهالرقم: كل واحد إله تقريره. المدّخر بالضمان كمان لحاله.','What you still owe contractors and suppliers is included. Shop, building costs and the safe have their own reports and are not included.')}</p>`}
actions.wSnap=async()=>{const c=W.cur;W.cur='AED';const w=worth();W.cur=c;if(w.miss.size)return toast(T('في عملة بلا سعر صرف. حط سعرها أول.','A rate is missing.'));const k=today().slice(0,7),r=n=>Math.round(n/100),L=(old('o:snaps')||[]).filter(x=>x.k!==k);
  await put('o:snaps',[...L,{k,net:r(w.net),assets:r(w.a),liab:r(w.l)}]);toast(T('انحفظ','Saved'));data.redraw()};

/* ---- روتين الشهر ---- */
const shift=(k,n)=>{const [y,m]=k.split('-').map(Number);return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7)},isM=k=>/^\d{4}-\d\d$/.test(k||'');
const lock=()=>{const v=old('o:mLock');return isM(v)?v:''};
const balAt=end=>{const M=new Map(live('acct').map(a=>[a.id,a.open?.n||0])),add=(i,n)=>{if(M.has(i))M.set(i,M.get(i)+n)};for(const r of live('tx')){if(!r.amount||r.date>end)continue;const n=r.amount.n;if(r.type==='out'||r.type==='move'||(r.type==='ppl'&&r.moved&&r.dir==='give'))add(r.from,-n);if(r.type==='in'||(r.type==='ppl'&&r.moved&&r.dir==='take'))add(r.to,n);if(r.type==='move')add(r.to,r.got?r.got.n:n)}return M};
const spent=(mk,miss)=>{const M=new Map();for(const x of live('tx'))if(x.type==='out'&&x.amount&&x.date?.startsWith(mk)){const k=catOf(x);M.set(k,(M.get(k)||0)+conv(miss,x.amount.n,x.amount.c,x.date))}return M};
export function monthBody(){
  const now=today().slice(0,7),mk=isM(W.mk)?W.mk:shift(now,-1),lk=lock(),shut=!!lk&&mk<=lk,end=mk+'-31',cur=W.cur;W.cur='AED';
  try{const miss=new Set(),SP=spent(mk,miss),B=old('o:mBud')||{},nb=new Map(Object.entries(B).map(([k,v])=>[norm(k),[k,+v]])),used=new Set(),rows=[...SP].sort((a,b)=>b[1]-a[1]).map(([k,n])=>{const b=nb.get(norm(k));if(b)used.add(norm(k));return [k,n,b?b[1]*100:0]});for(const [q,[k,v]] of nb)if(!used.has(q)&&v>0)rows.push([k,0,v*100]);
  const rc=(old('o:mRec')||{})[mk]||{},BL=balAt(end),AC=live('acct').filter(a=>!a._arc&&a.type!=='cus').sort((a,b)=>titleOf('acct',a).localeCompare(titleOf('acct',b),'ar')),got=a=>rc[a.id]??rc[String(a.oid||'').replace(/^life:/,'')];
  let ok=0,bad=0;const AR=AC.map(a=>{const b=(BL.get(a.id)||0)/dec(a.coin),s=got(a),has=s!=null&&s!=='',d=has?Math.round((+s-b)*100)/100:0;if(has)Math.abs(d)<.01?ok++:bad++;
    return `<tr><td>${esc(titleOf('acct',a))}</td>${N(esc(moneyText({n:BL.get(a.id)||0,c:a.coin})+' '+a.coin))}<td><input class="dtx" inputmode="decimal" dir="ltr" aria-label="${T('رصيد كشف البنك','Statement balance')}" data-change="wRec" data-k="${mk}" data-a="${esc(a.id)}" value="${has?esc(s):''}" ${shut?'disabled':''}></td><td>${!has?'<span class="mut">—</span>':Math.abs(d)<.01?'<span class="pos">✓ '+T('مطابق','OK')+'</span>':`<span class="neg" dir="ltr">${d}</span>`}</td></tr>`});
  const jd=live('jd').filter(r=>!r.tx&&!r._arc&&(r.date||'')<=end).length,note=(old('o:mNotes')||{})[mk]||'',tot=[...SP.values()].reduce((a,b)=>a+b,0),lim=rows.reduce((s,r)=>s+r[2],0);
  return `<section class="panel np"><div class="rpbar"><label class="fld"><span>${T('الشهر','Month')}</span><select data-change="wMk">${Array.from({length:14},(_,i)=>shift(now,-i)).map(k=>`<option value="${k}" ${k===mk?'selected':''}>${esc(mName(k))}${lk&&k<=lk?' 🔒':''}</option>`).join('')}</select></label>${shut?`<b class="pos">🔒 ${T('مقفول','Locked')}</b>`:''}</div></section>${missNote(miss)}
  <section class="panel"><h2>🎯 ${T('الميزانية','Budget')} · ${esc(mName(mk))}</h2><div class="k kpis">${box(T('صرفت','Spent'),esc(fmt(tot)))}${lim?box(T('الحد المحدّد','Limits'),esc(fmt(lim))):''}</div>${tbl([T('البند','Item'),T('صرفت','Spent'),T('الحد','Limit'),T('الباقي','Left')],rows.map(([k,n,l])=>`<tr><td>${esc(k)}</td>${N(esc(fmt(n)))}<td><input class="dtx" inputmode="decimal" dir="ltr" aria-label="${T('الحد الشهري','Monthly limit')} ${esc(k)}" data-change="wBud" data-k="${esc(k)}" value="${l?l/100:''}"></td>${N(l?esc(fmt(l-n)):'',l-n<0?'neg':'pos')}</tr>`))}<p class="mut">${T('الحد شهري بالدرهم، وبيمشي على كل الشهور. فضّي الخانة لتشيله.','Limits are monthly in AED and apply to every month.')}</p></section>
  <section class="panel"><h2>🏦 ${T('مطابقة الأرصدة بآخر الشهر','Month-end balances')}</h2><p class="mut">${T('اكتب رصيد كشف البنك، والفرق بيطلع لحاله.','Type the statement balance.')}</p>${tbl([T('الحساب','Account'),T('رصيدنا','Ours'),T('كشف البنك','Statement'),T('الفرق','Difference')],AR)}</section>
  <section class="panel"><h2>📝 ${T('ملاحظة الشهر','Month note')}</h2><label class="fld"><span>${T('شو صار هالشهر؟','What happened?')}</span><input data-change="wNote" data-k="${mk}" value="${esc(note)}" dir="auto"></label></section>
  <section class="panel np"><h2>🔒 ${T('قفل الشهر','Lock month')}</h2>${jd?`<p class="info warnbox">⏰ ${jd} ${T('قيد باليومية لسا ما ترحّل','draft entries not posted')} <a href="#/daily/journal">${T('افتحها','Open')}</a></p>`:''}${bad?`<p class="info warnbox">⚠️ ${bad} ${T('حساب مش مطابق','accounts differ')}</p>`:''}<p>${T('بعد القفل ما بينحفظ ولا بيتعدّل ولا بينحذف أي شي بتاريخ هالشهر أو قبله: الحركات، مصاريف البناء وكشوف المعلمين وثمن الأرض، حركات المحل، والخزنة. بتفتحه وقت ما بدك.','After locking, nothing dated in or before this month can be saved, edited or deleted: moves, building costs, contractor lines, land price, shop moves and the safe.')}</p>${shut?`<button class="btn" data-act="wOpen">🔓 ${T('افتح القفل','Unlock')}</button>`:mk<now?`<button class="btn p" data-act="wLock" data-v="${mk}">🔒 ${T('اقفل لآخر ','Lock through ')}${esc(mName(mk))}</button>`:`<p class="mut">${T('الشهر الحالي بينقفل بعد ما يخلص.','The current month can be locked after it ends.')}</p>`}</section>`}finally{W.cur=cur}}
const num=v=>{const s=west(v).replace(/[,\s]/g,'');if(!s)return '';const n=Number(s);return isFinite(n)?n:null};
changes.wMk=e=>{W.mk=e.value;data.redraw()};
changes.wBud=async e=>{const v=num(e.value),B={...(old('o:mBud')||{})},k=e.dataset.k;if(v===null||v<0)return e.classList.add('bad');for(const x of Object.keys(B))if(norm(x)===norm(k))delete B[x];if(v)B[k]=v;await put('o:mBud',B);data.redraw()};
changes.wRec=async e=>{const v=num(e.value),R={...(old('o:mRec')||{})},k=e.dataset.k;if(v===null)return e.classList.add('bad');R[k]={...(R[k]||{}),[e.dataset.a]:v};await put('o:mRec',R);data.redraw()};
changes.wNote=async e=>{const M={...(old('o:mNotes')||{})};if(e.value.trim())M[e.dataset.k]=e.value.trim();else delete M[e.dataset.k];await put('o:mNotes',M);toast(T('انحفظ','Saved'))};
actions.wLock=async v=>{if(!await ask(T('نقفل كل الحركات لآخر ','Lock all moves through ')+mName(v)+'؟',T('اقفل','Lock'),T('رجوع','Back')))return;await put('o:mLock',v);data.redraw()};
actions.wOpen=async()=>{await put('o:mLock','');data.redraw()};

/* ---- المقتنيات: سعر الغرام ---- */
KINDS.val.head=()=>{const g=gram(),L=live('val').filter(r=>!r._arc),w=L.reduce((s,r)=>s+(+r.wt||0),0),p=L.reduce((s,r)=>s+pure(r),0),f=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
  return `<section class="panel"><div class="k kpis">${box(T('الوزن','Weight'),f(w)+' g')}${box(T('صافي عيار 24','Pure 24k'),f(p)+' g')}${g?box(T('القيمة اليوم','Value today'),f(p*g)+' AED','pos'):''}</div><label class="fld np"><span>${T('سعر الغرام عيار 24 اليوم (درهم)','24k gram price today (AED)')}</span><input inputmode="decimal" dir="ltr" data-change="wGram" value="${g||''}"></label></section>`};
KINDS.val.badge=r=>{const g=gram();return g&&pure(r)?new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(pure(r)*g)+' AED':r.cost?moneyText(r.cost)+' '+r.cost.c:''};
KINDS.val.xcols=()=>{const x=f=>r=>r[f]||'',g=gram();return [{l:T('التاريخ','Date'),v:r=>r.date?dateText(r.date):'',d:1,f:'date'},{l:T('العدد','Qty'),v:r=>r.qty>1?String(r.qty):'',n:1},{l:T('الوزن (غرام)','Weight (g)'),v:r=>r.wt?String(r.wt):'',n:1},{l:T('العيار','Karat'),v:r=>+r.kar?r.kar+'k':''},{l:T('رقم الفاتورة','Invoice no.'),v:x('inv')},{l:T('لمين','Belongs to'),v:r=>r.own?titleOf('person',data.get('person',r.own)):r.owner||''},{l:T('سعر الشراء','Purchase price'),m:r=>r.cost||null,n:1},{l:T('القيمة اليوم','Value today'),m:r=>g&&pure(r)?{n:Math.round(pure(r)*g*100),c:'AED'}:null,n:1},{l:T('مكان الحفظ','Kept at'),v:x('place')},{l:T('ملاحظات','Notes'),v:x('memo'),last:1,w:1}]};
changes.wGram=async e=>{const v=num(e.value);if(v===null||v<0)return e.classList.add('bad');await put('o:valsP',{p:v||0,at:today()});data.redraw()};
/* دفعات إيجار الحبايل القديمة جوّا العقد: سجل، ما بتغيّر رصيد حساب */
{const o=KINDS.lease.top;KINDS.lease.top=r=>{const L=live('rentp').filter(x=>x.lease===r.id&&x.amount).sort((a,b)=>(b.date||'').localeCompare(a.date||''));if(!L.length)return o(r);const s=L.reduce((a,x)=>a+x.amount.n,0),c=L[0].amount.c,left=r.rent&&r.rent.c===c?r.rent.n-s:null;
  return o(r)+`<section class="panel"><h2>🧾 ${T('سجل الدفعات من الحبايل','Hababil payment log')} (${L.length})</h2><div class="k kpis">${box(T('مدفوع','Paid'),esc(moneyText({n:s,c})+' '+c),'pos')}${left!==null?box(T('الباقي','Left'),esc(moneyText({n:left,c})+' '+c),left>0?'neg':''):''}</div>${tbl([T('التاريخ','Date'),T('المبلغ','Amount'),T('كيف','How')],L.map(x=>`<tr><td><a href="${KINDS.rentp.home}/${esc(x.id)}">${esc(x.date?dateText(x.date):'')}</a></td>${N(esc(moneyText(x.amount)+' '+c))}<td>${esc([x.how,x.by].filter(Boolean).join(' · '))}</td></tr>`))}</section>`}}
KINDS.landp.head=()=>{const M=new Map();for(const r of live('landp'))if(!r._arc&&r.amount)M.set(r.amount.c,(M.get(r.amount.c)||0)+r.amount.n);return M.size?`<div class="k kpis">${[...M].map(([c,n])=>box(T('مجموع ثمن الأرض','Land total'),esc(moneyText({n,c})+' '+c))).join('')}</div>`:''};

/* ---- المرفقات اللي لسا ما انجابت ---- */
const OLDSITE='https://latayfeh.github.io/jourish/';
/* شو ناقص بالزبط: من الرسمي، من الحبايل، واللي محفوظ جوّا ملف البيانات */
export function attMissing(){const F=old('files')||{},f=A=>(A||[]).filter(a=>a?.path&&!F[a.path]),D=(old('docs')||[]).flatMap(d=>(d?.att||[]).map((x,i)=>({...x,path:'leg/'+d.id+'/'+i}))).filter(a=>!F[a.path]);
  return {life:[...f(old('atts')),...D.filter(a=>!a.data)],home:f(old('h:atts')),inn:D.filter(a=>a.data),got:Object.keys(F).length}}
export function attNote(){const M=attMissing(),n=M.life.length+M.home.length;if(!n&&!M.inn.length)return '';
  const list=L=>L.length?`<details><summary>${T('شو هم؟','Which?')} (${L.length})</summary><ul class="plain">${L.slice(0,60).map(a=>`<li dir="auto">${esc(a.name||'?')}</li>`).join('')}${L.length>60?'<li>…</li>':''}</ul></details>`:'';
  return `<section class="panel np warnbox"><h3>📎 ${n?T(`في ${n} صورة ووثيقة لسا بالموقع القديم`,`${n} files are still in the old site`):T('في وثائق جاهزة للربط','Documents ready to link')}</h3>
   ${M.inn.length?`<p>${T(`${M.inn.length} وثيقة وصلت مع البيانات وبدها كبسة وحدة.`,`${M.inn.length} came with the data; one click links them.`)} <button class="btn p" data-act="attPull">🔗 ${T('اربطها هلأ','Link now')}</button></p>`:''}
   ${n?`<p>${M.got?T(`وصل ${M.got}، وباقي ${n}. `,`${M.got} arrived, ${n} left. `):T('ملف المرفقات لسا ما انجاب ولا مرة. ','The files export has not been imported yet. ')}${T('معلومات الوثيقة بتوصل مع البيانات، أما الصورة نفسها فبملف لحاله:','Details come with the data; the pictures come in their own file:')}</p><ol>
    <li>${T('افتح الموقع القديم من هون وادخل بكلمة سره:','Open the old site here and sign in:')} ${M.life.length||!M.home.length?`<a class="btn sm" href="${OLDSITE}p.html" target="_blank" rel="noopener">🌐 ${T('الموقع الرسمي','Official site')}</a> `:''}${M.home.length?`<a class="btn sm" href="${OLDSITE}" target="_blank" rel="noopener">🏗 ${T('الحبايل','Hababil')}</a>`:''}</li>
    <li>${T('من إعداداته اكبس «📎 تصدير المرفقات»، واكتب كلمة سر للملف. خلي الصفحة مفتوحة لحد ما ينزل. إذا المتصفح سألك عن تنزيل أكثر من ملف، وافق.','In its settings press “📎 تصدير المرفقات”, set a file password and wait. Allow multiple downloads if asked.')}</li>
    <li>${T('ارجع لهون واكبس الزر، واختار كل ملفات j1a اللي نزلت مع بعض.','Come back, press the button and pick all .j1a files together.')} <a class="btn p sm" href="#/settings/import">⬇️ ${T('جيب ملف المرفقات','Import the files')}</a></li></ol>${M.life.length?list(M.life):''}${M.home.length?list(M.home):''}`:''}</section>`}
actions.attPull=async(_,b)=>{b.disabled=true;const n=await (await import('./attimport.js')).pullLeg();toast(n?T(`✓ انربطت ${n} وثيقة`,`✓ Linked ${n}`):T('ما في شي جديد ينربط','Nothing to link'));data.redraw()};

/* ---- خزانة القديم: كل اللي ما إله شاشة هون، للقراءة ---- */
const NM={sheets:['📑 أوراق الإكسل','📑 Excel sheets'],txArch:['📦 حركات مؤرشفة','📦 Archived moves'],archive:['🗄 أرشيف اليومية','🗄 Daily archive'],reviews:['✅ المراجعة','✅ Reviews'],mArch:['📊 تقارير شهرية محفوظة','📊 Saved monthly reports'],mNotes:['📝 ملاحظات الشهور','📝 Month notes'],mClosed:['🗓 شهور مراجَعة','🗓 Closed months'],savedReps:['⭐ تقاريري المحفوظة','⭐ Saved reports'],snaps:['⚖️ صافي الثروة','⚖️ Net worth'],mBud:['🎯 الميزانية','🎯 Budget'],mRec:['🏦 المطابقات','🏦 Reconciliations'],rent:['🏬 المستأجرين','🏬 Tenants'],rentPays:['💵 دفعات الإيجار','💵 Rent payments'],land:['🌱 ثمن الأرض','🌱 Land price'],expenses:['🧾 المصاريف','🧾 Expenses'],custody:['💼 العُهد','💼 Custody'],vendors:['👷 المعلمين','👷 Vendors'],vledger:['📒 كشوف المعلمين','📒 Vendor ledger'],bank:['🏦 البنك','🏦 Bank'],transfers:['📨 الحوالات','📨 Remittances'],budget:['📐 التقدير','📐 Estimates'],vals:['💍 المقتنيات','💍 Valuables'],recur:['🔁 المتكررة','🔁 Recurring'],daily:['📒 اليومية','📒 Daily'],deposits:['📈 الودائع','📈 Deposits'],stocks:['📊 الأسهم','📊 Stocks'],memo:['📝 المفكرة','📝 Notebook'],matInv:['📦 كشوف المواد','📦 Materials'],sgItems:['🤝 الاتفاقيات','🤝 Agreements']};
const COL={date:'التاريخ',desc:'البيان',amt:'المبلغ',cur:'العملة',cat:'البند',note:'ملاحظات',name:'الاسم',type:'النوع',frm:'من',to:'إلى',from:'من',src:'المصدر',title:'العنوان',notes:'ملاحظات',rent:'الإيجار',shop:'المحل',start:'من تاريخ',end:'لتاريخ',status:'الحالة',activity:'النشاط',how:'الطريقة',by:'استلمها',custodian:'أمين العهدة',paid:'مدفوع',owed:'مستحق',wt:'الوزن',kar:'العيار',qty:'العدد',cost:'السعر',place:'المكان',owner:'لمين',k:'الشهر',net:'الصافي',assets:'الأصول',liab:'الالتزامات',every:'كل',next:'الجاي'};
const HIDE=/^(id|link|mf|mt|rc|imp|aed|path|thumb|posted|tf|bkLink|srcKey|acc|vendor|tenant)$/;
const who=x=>{for(const p of x.kind==='acct'?[['acct','life:'+x.id]]:[['person','life:p:'+x.id],['person','life:t:'+x.id]]){const r=data.list(p[0]).find(r=>r.oid===p[1]||r.oids?.includes(p[1]));if(r)return titleOf(p[0],r)}return ''};
const cell=v=>v==null||v===false?'':v===true?'✓':Array.isArray(v)?v.map(cell).join('، '):typeof v==='object'?v.kind&&v.id?[who(v),v.amt!=null?v.amt+' '+(v.cur||''):''].filter(Boolean).join(' · '):Object.entries(v).filter(([k])=>!HIDE.test(k)).map(([k,x])=>(COL[k]||k)+': '+cell(x)).join(' · '):String(v);
/* تقرير محفوظ كـ HTML: بينعرض بلا أي كود ولا خصائص */
const clean=h=>{const d=new DOMParser().parseFromString(String(h),'text/html');d.querySelectorAll('script,style,iframe,object,embed,img,svg,link,meta,form,input,button,select,textarea,template').forEach(e=>e.remove());d.body.querySelectorAll('*').forEach(e=>{for(const a of [...e.attributes])if(!/^(colspan|rowspan)$/.test(a.name))e.removeAttribute(a.name)});return d.body.innerHTML};
export function oldArchive(){
  const L=data.list('lgcy').filter(r=>!r._del&&/^[oh]:/.test(r.name||'')&&NM[r.name.slice(2)]&&!/^(null|\[\]|\{\}|""|)$/.test(r.json||'')).map(r=>r.name);const K=[...new Set(L)].sort();if(!K.length)return '';
  const k=K.includes(W.tab)?W.tab:'';const nm=x=>T(...NM[x.slice(2)])+(x[0]==='h'?' · '+T('الحبايل','Hababil'):''),chips=`<div class="seg chipsf np">${K.map(x=>`<button data-act="wTab" data-v="${x}" aria-pressed="${x===k}">${esc(nm(x))}</button>`).join('')}</div>`;
  let h='';if(k){let v=old(k),pre='';if(k==='o:sheets'&&Array.isArray(v)){const i=Math.min(W.sh,v.length-1),s=v[i]||{rows:[]};pre=`<label class="fld"><span>${T('الورقة','Sheet')}</span><select data-change="wSh">${v.map((x,j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(x.name)} (${(x.rows||[]).length})</option>`).join('')}</select></label>`;
      h=lines((s.rows||[]).map(r=>(Array.isArray(r)?r:[r]).map(cell)),null)}
    else if(/:mArch$/.test(k)&&v&&typeof v==='object')h=Object.entries(v).sort((a,b)=>b[0].localeCompare(a[0])).map(([m,x])=>{const b=x?.b||x?.body||x?.html||(typeof x==='string'?x:'');return `<details><summary>📄 ${esc(isM(m)?mName(m):x?.t||m)}</summary><div class="paper">${b?clean(b):esc(cell(x))}</div></details>`}).join('');
    else if(Array.isArray(v)){const C=[...new Set(v.slice(0,400).flatMap(x=>x&&typeof x==='object'?Object.keys(x):['']))].filter(c=>!HIDE.test(c)&&v.some(x=>x?.[c]!=null&&x[c]!=='')).slice(0,14);h=lines(v.map(x=>C.length&&x&&typeof x==='object'?C.map(c=>cell(x[c])):[cell(x)]),C.map(c=>COL[c]||c))}
    else if(v&&typeof v==='object')h=lines(Object.entries(v).map(([a,b])=>[isM(a)?mName(a):a,cell(b)]),['',''])
    else h=`<p>${esc(cell(v))}</p>`;h=pre+(/:mArch$/.test(k)?'':`<label class="fld"><span>🔍 ${T('بحث','Search')}</span><input data-change="wQ" value="${esc(W.q)}" dir="auto"></label>`)+h}
  return `<section class="panel"><h2>🗝 ${T('من الموقعين القديمين','From the old sites')}</h2><p class="mut">${T('كل اللي كان محفوظ بالقديم وما إله شاشة لحاله هون. للقراءة، وما بيدخل بالأرصدة.','Everything kept from the old sites that has no screen of its own. Read only, not counted in balances.')}</p>${chips}${h}</section>`}
function lines(R,H){const q=norm(W.q),F=q?R.filter(r=>norm(r.join(' ')).includes(q)):R,n=Math.max(1,...F.slice(0,500).map(r=>r.length));return `<p class="mut">${F.length}</p>`+tbl((H?.length?H:Array.from({length:n},(_,i)=>i+1)).map(x=>esc(x)),F.slice(0,500).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`))+(F.length>500?`<p class="mut">${T('بيطلع أول 500 سطر. ضيّق بالبحث.','First 500 lines shown. Use search.')}</p>`:'')}
actions.wTab=v=>{W.tab=W.tab===v?'':v;W.q='';W.sh=0;data.redraw()};changes.wSh=e=>{W.sh=+e.value;W.q='';data.redraw()};changes.wQ=e=>{W.q=e.value;data.redraw()};
