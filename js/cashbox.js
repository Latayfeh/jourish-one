/* الصناديق: صفحة لكل صندوق (boxes.js)، وفوقهم صفحة بتجمعهم. كل عملة سطر لحالها (حساب كاش عادي)، والمجموع بالدرهم بسعر اليوم.
   الإضافة: دولة، عملة، تاريخ، مبلغ، وكم كان يساوي بالدرهم بسعر السوق بهداك اليوم. بينحفظ رصيد افتتاحي */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {balances,effect,HOME,flag,isShut} from './money.js';
import {convert,rate,fetchToday,used} from './fx.js';
import {options,parseMoney,moneyText,dateText,decimals,coinFlag} from './fields.js';
import {prefs} from './prefs.js';
import {counting,countBody,countBar,countList,lastFor,countVal,keepOps,undoOf} from './boxcount.js';
import {boxInfo,boxOf,boxAll,here,boxHref} from './boxes.js';
import {$,esc,actions,forms,changes,toast,ask,pDate} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='AED',mt=(n,c)=>moneyText({n,c})+' '+c;
const cn=c=>{try{return new Intl.DisplayNames(prefs.lang,{type:'currency'}).of(c)}catch{return c}},cy=c=>{try{return flag(c)+new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c)}catch{return c||''}};
const cf=c=>[coinFlag(c),cn(c)].filter(Boolean).join(' ');
export const boxes=()=>data.list('acct').filter(a=>a.type==='cash'&&!a.owner&&!a._arc&&!a._del);
/* سعر يوم معيّن: المحفوظ عندنا، وإلا من أرشيف أسعار مجاني (من آذار 2024). الطلب فيه التاريخ بس */
const has=(d,c)=>{const r=data.get('fx','d-'+d)?.r||{};return (c==='USD'||+r[c]>0)&&+r[B]>0};
export async function rateOn(c,d){
  if(c===B||has(d,c))return 1;if(d===today())await fetchToday(true,c,true);else if(d<today()&&d>='2024-03-06')try{
    const j=(await (await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.min.json`,{credentials:'omit',referrerPolicy:'no-referrer'})).json()).usd,ex=data.get('fx','d-'+d),r={};
    for(const x of new Set([...used(),c,B]))if(+j[x.toLowerCase()])r[x]=+j[x.toLowerCase()];
    await data.save('fx','d-'+d,{date:d,net:{...r,...(ex?.net||{})},r:{...r,...(ex?.r||{})}})}catch(e){console.warn('fx day',e?.name)}
  return has(d,c)?1:rate(c,d)&&rate(B,d)?2:0}
let F=null,run=0;
const fresh=()=>({cc:'AE',c:'AED',d:today(),a:'',e:'',hand:false,say:''});
const opts=(t,v)=>{const L=options({t});return (L.some(o=>o.v===v)||!v?L:[{v,l:v},...L]).map(o=>`<option value="${esc(o.v)}" ${o.v===v?'selected':''}>${esc((o.i?o.i+' ':'')+(t==='coin'?o.v+' – '+(o.d||''):o.l))}</option>`).join('')};
const inB=b=>boxes().filter(a=>boxOf(a)===b),sumOf=(L,M,Z)=>L.reduce((r,a)=>{const v=convert(M.get(a.id)||0,a.coin,Z);if(v===null)r.miss++;else r.n+=v;return r},{n:0,miss:0}),accN=(b,c)=>boxInfo(b).name+' – '+cn(c);
/* اسم انكتب لحاله: «صندوق كذا – العملة» */
const oldN=a=>['صندوق البيت','Home cash'].some(x=>String(a.name||'').startsWith(x+' – ')),autoN=a=>a.name===accN(boxOf(a),a.coin)||oldN(a);
const missP=n=>n?`<p class="info warnbox">⚠ ${T(`في ${n} عملة ما إلها سعر، ومش داخلة بالمجموع.`,`${n} without a rate, not in the total.`)} <a href="#/accounts/rates">${T('أسعار الصرف','Rates')}</a></p>`:'';
export function boxBody(){if(counting())return countBody();const b=here();return b?one(b):allBody()}
export const boxTitle=()=>{const b=here();return b?boxInfo(b).name:''};
const rowsOf=(A,M,Z)=>A.map(a=>({a,n:M.get(a.id)||0})).map(x=>({...x,v:convert(x.n,x.a.coin,Z)})).sort((p,q)=>(q.v||0)-(p.v||0));
const curTb=(L,Z,sum)=>`<div><table class="stmt bcs"><thead><tr><th>${T('العملة','Currency')}</th><th class="num">${T('الموجود هلأ','Now')}</th><th class="num">${esc(cf(Z))} ${T('اليوم','today')}</th><th class="num">${T('افتتاحي','Opening')}</th><th class="np"></th></tr></thead><tbody>${L.map(({a,n,v})=>`<tr><td class="bcc"><a href="${KINDS.acct.home}/${esc(a.id)}"><b>${esc(cf(a.coin))}</b></a>${autoN(a)?'':`<small class="mut">${esc(a.name||'')}</small>`}</td><td class="num ${n<0?'neg':''}" data-l="${T('الموجود هلأ','Now')}" dir="ltr"><b>${esc(mt(n,a.coin))}</b></td><td class="num" data-l="${esc(cn(Z))} ${T('اليوم','today')}" dir="ltr">${v===null?'—':esc(mt(v,Z))}</td><td class="num" data-l="${T('افتتاحي','Opening')}" dir="ltr">${a.open?.n?esc(mt(a.open.n,a.open.c)):''}${a.openD?`<br><small class="mut">${esc(dateText(a.openD))}</small>`:''}</td><td class="np"><button class="ib" data-act="bxEd" data-v="${esc(a.id)}" title="${T('صلّح أو انقل أو احذف','Fix, move or delete')}" aria-label="${esc(T('تعديل ','Edit ')+cn(a.coin))}">✏️</button></td></tr>`).join('')}</tbody><tfoot><tr><th colspan="2">${T('المجموع','Total')}</th><td class="num" dir="ltr">${esc(mt(sum,Z))}</td><td colspan="2"></td></tr></tfoot></table></div>`;
/* ---- كل الصناديق: زي صفحة البنوك، كل صندوق عنوان وتحته عملاته ---- */
function allBody(){const M=balances(),A=boxes(),t=sumOf(A,M,B);
  return `<div class="k kpis"><div class="main"><small>💵 ${T('كل الصناديق بالدرهم (سعر اليوم)','All boxes in AED (today)')}</small><b dir="ltr">${esc(mt(t.n,B))}</b></div></div>${missP(t.miss)}
  ${boxAll().map(b=>{const G=A.filter(a=>boxOf(a)===b.id),Z=HOME[b.cc]||B,L=rowsOf(G,M,Z),x=sumOf(G,M,Z),y=sumOf(G,M,B),d=lastFor(b.id);return `<section class="panel bkx bxk"><h2><span class="bkn"><span class="ic">${b.icon}</span><span>${esc(b.name)}<small>🧮 ${d?T('آخر جرد ','Last count ')+esc(dateText(d)):T('ما انجرد لسا','Not counted yet')}</small></span></span><span class="num" dir="ltr">${esc(mt(x.n,Z))}${Z===B||!L.length?'':`<small class="mut">${esc(mt(y.n,B))}</small>`}</span></h2>
   ${L.length?curTb(L,Z,x.n):`<p class="none">${T('الصندوق فاضي.','Empty.')}</p>`}<p class="row start np"><button class="btn sm" data-act="bxAdd" data-v="${esc(b.id)}">＋ ${T('ضيف عملة','Add a currency')}</button><button class="btn sm" data-act="bxCn" data-v="${esc(b.id)}">🧮 ${T('جرد','Count')}</button>${L.length?`<button class="btn sm" data-act="bxTr" data-v="${esc(b.id)}">🔁 ${T('انقل لصندوق ثاني','Move to another box')}</button>`:''}<a class="btn sm" href="${boxHref(b.id)}">${T('افتح الصندوق','Open the box')} ›</a></p></section>`}).join('')}
  <p class="row start np"><button class="btn" data-act="bxNew">＋ ${T('صندوق جديد','New box')}</button>${A.length?`<button class="btn" data-act="bxTr">🔁 ${T('انقل كاش بين الصناديق','Move cash between boxes')}</button>`:''}<button class="btn" data-act="rwBox">↩ ${T('رجّع الصناديق لوقت سابق','Take the boxes back in time')}</button></p>${countList()}`}
/* ---- صندوق واحد ---- */
function one(b){const I=boxInfo(b),Z=HOME[I.cc]||B;if(!F||F.box!==b)F={...fresh(),box:b,cc:I.cc,c:Z};const M=balances(),A=inB(b),L=rowsOf(A,M,Z),x=sumOf(A,M,Z),y=sumOf(A,M,B);
  return `<p class="row start np"><a class="btn" href="${boxHref('')}">‹ ${T('كل الصناديق','All boxes')}</a><button class="btn" data-act="bxName" data-v="${esc(b)}">✏️ ${T('اسم الصندوق','Box name')}</button>${A.length?'':`<button class="btn" data-act="bxOff" data-v="${esc(b)}">🗑 ${T('شيل الصندوق','Remove the box')}</button>`}</p>
  <div class="k kpis"><div class="main"><small>${I.icon} ${esc(I.name)} · ${esc(cf(Z))} ${T('(سعر اليوم)','(today)')}</small><b dir="ltr">${esc(mt(x.n,Z))}</b></div>${Z===B?'':`<div><small>${T('بالدرهم','In AED')}</small><b dir="ltr">${esc(mt(y.n,B))}</b></div>`}<div><small>${T('عدد العملات','Currencies')}</small><b>${L.length}</b></div></div>${missP(x.miss)}
  <section class="panel"><h2>${I.icon} ${T('شو بالصندوق','In the box')}</h2>${L.length?curTb(L,Z,x.n):`<p class="none">${T('الصندوق فاضي. اعمل جرد وضيف عملاته، أو ضيف عملة من تحت.','Empty. Count it and add currencies, or add one below.')}</p>`}
   ${countBar()}${cntHist(A)}
   <p class="row start np">${A.length?`<button class="btn" data-act="bxTr" data-v="${esc(b)}">🔁 ${T('انقل لصندوق ثاني','Move to another box')}</button>`:''}${[['atm','🏧',T('سحبت من البنك','Withdrew from bank')],['dep','🏦',T('أودعت أو صرّفت','Deposit or exchange')],['out','💸',T('صرفت من الصندوق','Spent')],['in','💰',T('دخل على الصندوق','Received')]].map(([k,i,l])=>`<button class="btn" data-act="bxGo" data-v="${k}:${I.cc}:${esc(b)}">${i} ${l}</button>`).join('')}</p></section>
  ${countList(b)}<details class="panel spl np" ${L.length?'':'open'}><summary><b>＋ ${T('ضيف عملة وحدة للصندوق','Add one currency')}</b></summary><form data-form="boxAdd" novalidate class="boxf">
   <label>${T('العملة','Currency')}<select id="bxc" data-change="bx" data-k="c">${opts('coin',F.c)}</select></label>
   <label>${T('بتاريخ','As of')}<input id="bxd" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" data-change="bx" data-k="d" value="${dateText(F.d)}"></label><label>${T('المبلغ الموجود','Amount')}<input id="bxa" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.a)}"></label>
   <label>${T('بيساوي بالدرهم بهداك اليوم','Worth in AED that day')}<input id="bxe" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.e)}"></label><button class="btn p">💾 ${T('حط بالصندوق','Add to box')}</button></form><p class="mut" id="bxs" role="status">${esc(F.say||T('المبلغ بالدرهم بينحسب لحاله من سعر السوق، وبتقدر تعدّله بإيدك.','The AED value fills itself from the market rate; you can change it.'))}</p></details>`}
/* من صفحة كل الصناديق: افتح الصندوق على الجرد، أو على خانة العملة الجديدة */
const into=(b,fn)=>{location.hash=boxHref(b);let n=0;const w=()=>{if(here()===b&&$('[data-form=boxAdd]'))fn();else if(n++<40)setTimeout(w,50)};setTimeout(w,50)};
actions.bxCn=b=>into(b,()=>actions.bxCnt());
actions.bxAdd=b=>into(b,()=>{const d=$('[data-form=boxAdd]').closest('details');d.open=true;d.scrollIntoView({block:'center'});$('#bxc')?.focus()});
/* ---- نوافذ صغيرة ---- */
const dlg=(title,form,html)=>{const d=$('#dlg');if(d.open)d.close();d.className='edit';d.setAttribute('aria-label',title);d.innerHTML=`<div class="dh"><b>${esc(title)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><form data-form="${form}" novalidate>${html}<p class="err" id="bxer" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('احفظ','Save')}</button></div></form>`;d.showModal()};
const er=m=>{$('#bxer').textContent=m},shutT=()=>T('هالشهر مقفول، وما بتنضاف عليه حركة.','This month is locked.'),fl=(l,h)=>`<label class="f">${l}${h}</label>`,sel=(id,L,v)=>`<select id="${id}">${L.map(([k,n])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
let D={},busy=false;
const commit=async(W,m)=>{const U=undoOf(W);busy=true;try{await data.saveAll(W);const d=$('#dlg');if(d.open)d.close();toast(m,{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw()}finally{busy=false}};
/* اسم صندوق أو صندوق جديد */
const nameDlg=(id,h)=>{D={id};const I=id?boxInfo(id):{name:'',cc:'AE'};dlg(h,'bxName',fl(T('الاسم','Name'),`<input id="bxnm" dir="auto" autocomplete="off" maxlength="40" value="${esc(I.name)}">`)+fl(T('الدولة (المجموع بيطلع بعملتها)','Country (total shows in its currency)'),`<select id="bxnc">${opts('country',I.cc)}</select>`))};
actions.bxNew=()=>nameDlg('',T('صندوق جديد','New box'));actions.bxName=id=>nameDlg(id,T('اسم الصندوق','Box name'));
forms.bxName=async()=>{if(busy)return;const name=$('#bxnm').value.trim(),cc=$('#bxnc').value,id=D.id||'c'+newId();if(!name)return er(T('اكتب اسم الصندوق','Enter a name'));if(boxAll().some(b=>b.id!==id&&b.name===name))return er(T('في صندوق بنفس الاسم','A box has this name'));
  const old=D.id&&boxInfo(id).name,W=[['cbox',id,{name,cc,off:false,_del:false}]];if(old)for(const a of inB(id))if((a.name===old+' – '+cn(a.coin)||oldN(a))&&a.name!==name+' – '+cn(a.coin))W.push(['acct',a.id,{name:name+' – '+cn(a.coin)}]);
  await commit(W,T('✓ انحفظ الصندوق','✓ Box saved'));if(!D.id)location.hash=boxHref(id)};
actions.bxOff=async id=>{const I=boxInfo(id);if(!I||inB(id).length||!await ask(T(`أشيل «${I.name}»؟ هو فاضي.`,`Remove “${I.name}”? It is empty.`),T('شيله','Remove'),T('لا','No')))return;location.hash=boxHref('');await commit([['cbox',id,I.own?{_del:true}:{off:true,name:I.name,cc:I.cc}]],T('انشال الصندوق','Box removed'))};
/* ✏️ عملة: صلّح المبلغ، انقلها لصندوق، احذفها */
/* ما في شي مربوط فيها: لا حركة ولا جرد محفوظ ولا أي سجل */
const freeA=id=>!data.uses().get(id)&&!moves(id).length&&!data.list('boxc').some(c=>!c._del&&(c.rows||[]).some(r=>r.a===id));
const moves=id=>data.list('tx').filter(x=>!x._del&&effect(x).some(e=>e[0]===id));
actions.bxEd=id=>{const a=data.get('acct',id);if(!a)return;const n=balances().get(id)||0;D={id,s:moneyText({n,c:a.coin})};
  dlg(cf(a.coin)+' · '+boxInfo(boxOf(a)).name,'bxEd',fl(T('المبلغ الصح الموجود هلأ','Correct amount now'),`<input id="bxv" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(D.s)}">`)+`<p class="mut">${T('للتصليح بس: ما بينحسب مصروف ولا دخل. إذا صرفت أو قبضت فعلاً، سجّلها حركة.','For corrections only: not spending or income. Record real spending as a move.')}</p>`+(freeA(id)?fl(T('العملة','Currency'),`<select id="bxk">${opts('coin',a.coin)}</select>`):`<p class="mut">🔗 ${T('نوع العملة ما بيتغيّر لأن عليها حركات أو جرد محفوظ.','The currency type is fixed because entries or a saved count use it.')}</p>`)+fl(T('بأي صندوق؟','In which box?'),sel('bxb',boxAll().map(b=>[b.id,b.icon+' '+b.name]),boxOf(a)))+`<p><button type="button" class="btn sm" data-act="bxRm" data-v="${esc(id)}">🗑 ${T('احذف هالعملة من الصندوق','Delete this currency')}</button></p>`)};
forms.bxEd=async()=>{if(busy)return;const a=data.get('acct',D.id),s=$('#bxv').value.trim(),b=$('#bxb').value,c=$('#bxk')?.value||a.coin,n0=balances().get(a.id)||0,W=[],P={};let d=0;
  if(c!==a.coin){if(!freeA(a.id))return er(T('صار في شي مربوط بهالعملة','Something uses this currency now'));const n=countVal(s,c);if(n===null||Number.isNaN(n))return er(T('المبلغ مش صحيح','Check the amount'));if(!a.owner&&inB(b).some(x=>x.id!==a.id&&x.coin===c))return er(T('هالعملة موجودة بالصندوق','The box already has this currency'));Object.assign(P,{coin:c,open:{n,c},...(a.openAed?{openAed:''}:{}),...(autoN(a)?{name:accN(b,c)}:{})})}
  else if(s!==D.s){const n=countVal(s,a.coin);if(n===null||Number.isNaN(n))return er(T('المبلغ مش صحيح','Check the amount'));d=n-n0}
  if(b!==boxOf(a)){if(!a.owner&&inB(b).some(x=>x.coin===c))return er(T('هالعملة موجودة بهداك الصندوق. استعمل «انقل لصندوق ثاني» لتنقل الكاش عليها.','That box already has this currency. Use “Move to another box” instead.'));P.bx=b;P.country=boxInfo(b).cc;if(autoN(a))P.name=accN(b,c)}
  if(d){if(!moves(a.id).length&&!isShut(a.openD)){P.open={n:(a.open?.n||0)+d,c:a.coin};if(a.openAed?.n)P.openAed=a.open?.n>0?{n:Math.round(a.openAed.n*P.open.n/a.open.n),c:B}:'';W.push(...keepOps(a.id,d,null))}
    else{if(isShut(today()))return er(shutT());const x={type:'move',adj:true,date:today(),amount:{n:Math.abs(d),c:a.coin},[d<0?'from':'to']:a.id,memo:T('تصليح رصيد الصندوق','Box balance correction')};W.push(['tx',newId(),x],...keepOps(a.id,d,x))}}
  if(Object.keys(P).length)W.push(['acct',a.id,P]);if(!W.length)return $('#dlg').close();await commit(W,T('✓ انحفظ التعديل','✓ Saved'))};
actions.bxRm=async id=>{const a=data.get('acct',id),n=balances().get(id)||0,k=data.uses().get(id)||0,q=mt(n,a.coin);$('#dlg').close();
  if(!await ask(k?T(`على هالعملة حركات، فبتتأرشف وبتضل حركاتها محفوظة.${n?` والموجود (${q}) بيطلع من مجموع الصندوق.`:''} أكمّل؟`,`It has entries, so it will be archived.${n?` ${q} leaves the total.`:''} Continue?`):T(`أحذف ${cn(a.coin)}${n?` (${q})`:''} من الصندوق؟`,`Delete ${cn(a.coin)}${n?` (${q})`:''}?`),k?T('أرشفها','Archive'):T('احذفها','Delete'),T('لا','No')))return;
  await commit([['acct',id,k?{_arc:true}:{_del:true}]],k?T('🗄️ تأرشفت العملة','🗄️ Archived'):T('انحذفت العملة','Deleted'))};
/* 🔁 كاش من صندوق لصندوق، نفس العملة */
actions.bxTr=v=>{const b=v||'',M=balances(),L=boxes().filter(a=>!b||boxOf(a)===b).sort((x,y)=>(M.get(y.id)||0)-(M.get(x.id)||0));if(!L.length)return;const fb=boxOf(L[0]);
  dlg(T('انقل كاش بين الصناديق','Move cash between boxes'),'bxTr',fl(T('من وين؟','From'),sel('bxf',L.map(a=>[a.id,(b?'':boxInfo(boxOf(a)).name+' · ')+cf(a.coin)+' · '+mt(M.get(a.id)||0,a.coin)]),L[0].id))+fl(T('لأي صندوق؟','To box'),sel('bxt',boxAll().map(x=>[x.id,x.icon+' '+x.name]),boxAll().find(x=>x.id!==fb)?.id))+fl(T('المبلغ','Amount'),'<input id="bxm" inputmode="decimal" dir="ltr" autocomplete="off">')+fl(T('التاريخ','Date'),`<input id="bxtd" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" value="${dateText(today())}">`)+`<p class="mut">${T('بينقص من واحد وبيزيد بالثاني، وما بينحسب مصروف. إذا العملة مش بالصندوق الثاني، بتنضاف لحالها.','Not counted as spending. A missing currency is added to the other box.')}</p>`)};
forms.bxTr=async()=>{if(busy)return;const a=data.get('acct',$('#bxf').value),b=$('#bxt').value,d=pDate($('#bxtd').value),n=countVal($('#bxm').value,a.coin),h=balances().get(a.id)||0;
  if(boxOf(a)===b)return er(T('اختار صندوق غير اللي بتنقل منه','Choose a different box'));if(!n)return er(T('اكتب المبلغ','Enter the amount'));if(n>h)return er(T('الموجود بالصندوق بس ','The box only has ')+mt(h,a.coin));if(!d||d>today())return er(T('التاريخ مش صحيح','Check the date'));if(isShut(d))return er(shutT());
  const W=[];let to=inB(b).find(x=>x.coin===a.coin)?.id;if(!to){to=newId();W.push(['acct',to,{type:'cash',country:boxInfo(b).cc,coin:a.coin,bx:b,name:accN(b,a.coin),open:{n:0,c:a.coin},openD:d}])}
  W.push(['tx',newId(),{type:'move',date:d,from:a.id,to,amount:{n,c:a.coin},memo:boxInfo(boxOf(a)).name+T(' ← ',' → ')+boxInfo(b).name}]);await commit(W,T('✓ انتقل الكاش لـ','✓ Moved to ')+boxInfo(b).name)};
const keep=()=>{if(F&&$('#bxa')){F.a=$('#bxa').value;F.e=$('#bxe').value}};
async function calc(){if(!F)return;const me=++run,say=s=>{if(me!==run||!F)return;F.say=s;const e=$('#bxs');if(e)e.textContent=s};if(F.hand)return;let m;try{m=parseMoney(F.a,F.c)}catch{m=null}
  if(!m){F.e='';const e=$('#bxe');if(e)e.value='';return}
  const c=F.c,d=F.d;if(c!==B&&!has(d,c))say(T('عم بجيب سعر هداك اليوم…','Getting that day’s rate…'));const q=await rateOn(c,d);if(me!==run||!F)return;
  const v=q?convert(m.n,c,B,d):null;F.e=v===null?'':moneyText({n:v,c:B});const e=$('#bxe');if(e)e.value=F.e;
  say(v===null?T('ما لقيت سعر. اكتب المبلغ بالدرهم بإيدك.','No rate found. Type the AED value.'):c===B?'':`1 ${c} = ${(v/100/(m.n/10**decimals(c))).toFixed(4)} ${B}`+(q===2?' · '+T('أقرب سعر محفوظ، مش سعر نفس اليوم','nearest saved rate, not that day’s'):' · '+dateText(d)))}
changes.bx=i=>{keep();const k=i.dataset.k;if(k==='d'){const d=pDate(i.value);if(!d||d>today()){i.classList.add('bad');return}i.classList.remove('bad');F.d=d}else F[k]=i.value;F.hand=false;calc()};
let tm=0;document.addEventListener('input',e=>{if(!F)return;if(e.target.id==='bxa'){F.a=e.target.value;F.hand=false;clearTimeout(tm);tm=setTimeout(calc,350)}else if(e.target.id==='bxe'){F.e=e.target.value;F.hand=!!F.e;run++}});
forms.boxAdd=async()=>{keep();const bad=(id,s)=>{$(id).classList.add('bad');$(id).focus();toast(s)};if(!pDate($('#bxd').value)||pDate($('#bxd').value)!==F.d)return bad('#bxd',T('التاريخ مش صحيح','Check the date'));
  let m,e=null;try{m=parseMoney(F.a,F.c)}catch{}if(!m)return bad('#bxa',T('اكتب المبلغ','Enter the amount'));
  if(!F.hand){clearTimeout(tm);await calc()}if(F.e)try{e=parseMoney(F.e,B)}catch{return bad('#bxe',T('المبلغ بالدرهم مش صحيح','Check the AED value'))}
  const bx=F.box,ex=inB(bx).find(a=>a.coin===F.c);if(ex)return toast(T('هالعملة موجودة بالصندوق. صلّح مبلغها من ✏️ جنبها.','Already in the box. Fix its amount with ✏️.'),{label:T('افتحها','Open'),fn:()=>actions.bxEd(ex.id)});
  await data.save('acct',newId(),{type:'cash',country:F.cc,coin:F.c,bx,name:accN(bx,F.c),open:m,openD:F.d,...(e?{openAed:e}:{})});F=null;toast(T('✓ انحطت بالصندوق','✓ Added'));data.redraw()};
/* اختيار «كاش» بحساب جديد فاضي بيفتح الصندوق مباشرة */
const acSet=KINDS.acct.onSet;KINDS.acct.onSet=(f,v,raw)=>{if(f==='type'&&v==='cash'&&/^#\/accounts\/banks\/new/.test(location.hash)&&!String(raw.name||'').trim()&&!raw.open?.a)setTimeout(()=>actions.fDropTo('#/accounts/box'));return acSet?.(f,v,raw)||null};
/* ---- الجرد القديم (قبل boxcount.js): كان بينحفظ على الحساب نفسه cnts:[{d,n,b}] (n المعدود، b رصيد الموقع) ---- */
const cnts=a=>Array.isArray(a.cnts)?a.cnts:[],last=a=>cnts(a).at(-1);
function cntHist(L){const R=L.flatMap(a=>cnts(a).map(x=>({a,...x}))).sort((p,q)=>q.d.localeCompare(p.d)).slice(0,36);if(!R.length)return '';
  return `<details><summary>🧮 ${T('جرد الشاشة القديمة، آخر مرة','Earlier counts, last on')} ${esc(dateText(R[0].d))}</summary><div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('الصندوق','Box')}</th><th class="num">${T('المعدود','Counted')}</th><th class="num">${T('بالموقع','On the site')}</th><th class="num">${T('الفرق','Difference')}</th></tr></thead><tbody>${R.map(x=>`<tr><td>${esc(dateText(x.d))}</td><td>${esc(x.a.name||cn(x.a.coin))}</td><td class="num" dir="ltr">${esc(mt(x.n,x.a.coin))}</td><td class="num" dir="ltr">${esc(mt(x.b,x.a.coin))}</td><td class="num ${x.n-x.b<0?'neg':x.n-x.b?'pos':''}" dir="ltr">${x.n===x.b?'✓':esc(mt(x.n-x.b,x.a.coin))}</td></tr>`).join('')}</tbody></table></div></details>`}
/* تذكير أول كل شهر، بس لمن جرد قبل */
export function cntAlert(){const m=today().slice(0,7),L=boxAll().map(b=>({b,d:[lastFor(b.id),...inB(b.id).filter(a=>last(a)).map(a=>last(a).d)].sort().pop()})).filter(x=>x.d&&x.d.slice(0,7)<m&&inB(x.b.id).length);
  return L.length?`<section class="panel remind" data-op="1"><h2>🧮 ${T('جرد الصناديق لهالشهر','Cash count for this month')}</h2><p class="row start">${L.map(({b,d})=>`<a class="btn sm p np" href="${boxHref(b.id)}">${b.icon} ${esc(b.name)} · ${T('آخر جرد','last')} ${esc(dateText(d))}</a>`).join('')}</p></section>`:''}
