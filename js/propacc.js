/* حساب العقار من يوم الشراء: ثمنه + مصاريفه، وقديش جاب إيراد، والصافي. بالدينار وجنبه العملة الأصلية.
   المصدر: الحركات المربوطة بالعقار أو بعقوده، وسجل دفعات الإيجار، ومبالغ قديمة (pcost) بتنسجل هون بس وما بتلمس أي رصيد.
   «دوّر على حركاته» بيلاقي الحركات اللي ما انربطت، والربط ما بيغيّر المبلغ ولا الحساب. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,titleOf,item,itemName} from './fields.js';
import {pays,total} from './rents.js';
import {convert} from './fx.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {$,esc,norm,toast,actions,changes,forms} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='JOD',live=k=>data.list(k).filter(r=>!r._del&&!r._arc),mt=m=>moneyText(m)+' '+m.c,eq=(a,b)=>!!a&&!!b&&a.n===b.n&&a.c===b.c;
const itN=x=>x.item?itemName(item(x.item)):'',who=i=>i&&data.get('person',i)?titleOf('person',data.get('person',i)):'';
KINDS.pcost.name=r=>[r.dir==='in'?'💰':'🧾',r.amount?mt(r.amount):'',titleOf('prop',data.get('prop',r.prop)),r.memo].filter(Boolean).join(' · ')||'?';
KINDS.pcost.badge=r=>r.amount?mt(r.amount):'';
/* كل اللي اندفع وكل اللي إجا لعقار واحد */
export function account(r){
  const LS=new Set(data.list('lease').filter(l=>l.prop===r.id).map(l=>l.id)),OUT=[],BUY=[],IN=pays().filter(x=>x.prop===r.id).map(x=>({...x,rent:!!x.lease,k:'tx'}));let one=false;
  const out=(x,k)=>{const o={k,id:x.id,date:x.date,amount:x.amount,item:k==='tx'?itN(x):'',memo:x.memo||'',who:who(x.who),h:KINDS[k].home+'/'+x.id,buy:!!x.pbuy};if(o.buy||!one&&x.pbuy!==false&&eq(x.amount,r.buyPrice)&&(one=true)){o.buy=true;BUY.push(o)}else OUT.push(o)};
  for(const x of live('tx'))if(x.type==='out'&&x.amount?.n&&(x.prop===r.id||LS.has(x.lease)))out(x,'tx');
  for(const x of live('pcost'))if(x.prop===r.id&&x.amount?.n){if(x.dir==='in')IN.push({prop:r.id,date:x.date,amount:x.amount,who:'',how:x.memo||'',memo:x.memo,k:'pcost',h:KINDS.pcost.home+'/'+x.id});else out(x,'pcost')}
  /* ثمن الشراء: المكتوب بالعقار، وإذا مش مكتوب فمجموع الدفعات المعلّمة من الثمن */
  const P=r.buyPrice?.n?[{amount:r.buyPrice,date:r.buyDate||BUY.map(x=>x.date).sort()[0]||''}]:BUY,p=total(P),o=total(OUT),i=total(IN);
  return {OUT,BUY,IN,p,o,i,cost:p.n+o.n,net:i.n-o.n,miss:p.miss||o.miss||i.miss}}
const big=n=>(n<0?'−':'')+Math.round(Math.abs(n)/1000).toLocaleString('en-US')+' '+B,orig=s=>[...s.M].filter(([c])=>c!==B).map(([c,n])=>esc(mt({n,c}))).join(' · ');
const box=(l,n,s,c='',ex='')=>`<div class="${c}"><small>${esc(l)}</small><b dir="ltr" class="${c!=='main'&&n<0?'neg':''}">${big(n)}</b>${s&&orig(s)?`<small class="rnto" dir="ltr">${orig(s)}</small>`:''}${ex?`<small>${esc(ex)}</small>`:''}</div>`;
const jod=x=>{const v=convert(x.amount.n,x.amount.c,B,x.date);return v===null?'—':moneyText({n:v,c:B})};
const rows=(L,r,kind)=>`<div class="tw"><table class="stmt"><thead><tr><th>${t('shDt')}</th><th>${T('البيان','Details')}</th><th class="num">${B}</th><th class="num">${T('العملة الأصلية','Original')}</th>${kind?'<th class="np"></th>':''}</tr></thead><tbody>${[...L].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(x=>`<tr><td><a href="${esc(x.h)}">${esc(x.date?dateText(x.date):'?')}</a></td><td>${x.k==='pcost'?'📌 ':''}${esc([x.item,x.rent?T('إيجار','Rent'):'',typeof x.who==='string'&&data.get('person',x.who)?who(x.who):x.item!==undefined?x.who:'',x.memo].filter(Boolean).join(' · '))}</td><td class="num" dir="ltr"><b>${jod(x)}</b></td><td class="num" dir="ltr"><small>${x.amount.c===B?'':esc(mt(x.amount))}</small></td>${kind?`<td class="np"><button class="btn sm" data-act="paBuy" data-v="${esc(x.k+'/'+x.id)}" title="${T('من ثمن الشراء أو من المصاريف؟','Part of the price or an expense?')}">${kind==='buy'?'🧾 '+T('لأ، مصروف','It is an expense'):'🏷 '+T('من ثمن الشراء','Part of the price')}</button></td>`:''}</tr>`).join('')}</tbody></table></div>`;
export function accBox(r){
  const C=account(r),Y=new Map(),I=new Map(),id=esc(r.id),y=(d,k,n)=>{const o=Y.get(d)||Y.set(d,{o:0,i:0}).get(d);o[k]+=n};
  for(const [L,k] of [[C.OUT,'o'],[C.IN,'i']])for(const x of L)y((x.date||'?').slice(0,4),k,convert(x.amount.n,x.amount.c,B,x.date)||0);
  for(const x of C.OUT){const k=x.item||T('بلا بند','No item');(I.get(k)||I.set(k,[]).get(k)).push(x)}
  const since=r.buyDate?T('من ','Since ')+dateText(r.buyDate):'',pc=C.cost?Math.round(C.i.n/C.cost*100):0;
  return `<section class="panel" data-op="1"><h2>📒 ${T('حساب العقار من يوم الشراء','Property account since purchase')}</h2><div class="rnk kpis k">${C.p.n||C.p.miss?box(T('ثمن الشراء','Purchase price'),C.p.n,C.p,'',since):`<a href="${KINDS.prop.home}/${id}/edit"><small>${T('ثمن الشراء','Purchase price')}</small><b>✏️ ${T('اكتبه','Enter it')}</b></a>`}${box(T('مصاريف عليه','Expenses'),C.o.n,C.o,'',T(`${C.OUT.length} دفعة`,`${C.OUT.length} entries`))}${box(T('كلّف لهلأ (الثمن + المصاريف)','Cost so far'),C.cost,null,'main')}${box(T('إيراد إجا منه','Income'),C.i.n,C.i,'',T(`${C.IN.length} دفعة`,`${C.IN.length} entries`))}${box(T('الصافي (الإيراد ناقص المصاريف)','Net (income less expenses)'),C.net,null,'',C.cost&&C.i.n>0?T(`رجّع ${pc}% من كلفته`,`${pc}% of cost recovered`):'')}</div>
   ${C.miss?`<p class="late">⚠ ${T('في مبالغ بعملة ما إلها سعر صرف، وما انحسبت بالمجموع.','Some amounts have no exchange rate and are not in the totals.')}</p>`:''}
   <p class="np"><button class="btn p" data-act="paFind" data-v="${id}">🔎 ${T('دوّر على حركاته واربطها','Find and link its moves')}</button> <a class="btn" href="${KINDS.pcost.home}/new/prop:${id},dir:out">📌 ${T('مبلغ مصاريف قديم','Old expense amount')}</a> <a class="btn" href="${KINDS.pcost.home}/new/prop:${id},dir:in">📌 ${T('مبلغ إيراد قديم','Old income amount')}</a></p>
   <p class="mut">${T('المبلغ القديم بينحسب هون بس، وما بيغيّر رصيد أي حساب. استعمله للي ما إله حركة مسجّلة.','Old amounts count here only and change no balance.')}</p>
   ${Y.size?`<h3>📅 ${T('سنة بسنة','Year by year')} (${B})</h3><div class="tw"><table class="stmt"><thead><tr><th>${T('السنة','Year')}</th><th class="num">${T('مصاريف','Expenses')}</th><th class="num">${T('إيراد','Income')}</th><th class="num">${T('الصافي','Net')}</th></tr></thead><tbody>${[...Y].sort((a,b)=>b[0].localeCompare(a[0])).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="num">${moneyText({n:v.o,c:B})}</td><td class="num">${moneyText({n:v.i,c:B})}</td><td class="num ${v.i<v.o?'neg':''}" dir="ltr">${moneyText({n:v.i-v.o,c:B})}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${I.size>1?`<h3>🗂️ ${T('المصاريف حسب البند','Expenses by item')}</h3><div class="tw"><table class="stmt"><tbody>${[...I].map(([k,L])=>[k,L,total(L).n]).sort((a,b)=>b[2]-a[2]).map(([k,L,n])=>`<tr><td>${esc(k)} <span class="badge">${L.length}</span></td><td class="num">${moneyText({n,c:B})} ${B}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${C.OUT.length?`<details><summary>🧾 ${T('تفاصيل المصاريف','Expense details')} (${C.OUT.length})</summary>${rows(C.OUT,r,'out')}</details>`:''}${C.IN.length?`<details><summary>💰 ${T('تفاصيل الإيراد','Income details')} (${C.IN.length})</summary>${rows(C.IN,r)}</details>`:''}${C.BUY.length?`<details><summary>🏷 ${T('دفعات من ثمن الشراء','Payments of the price')} (${C.BUY.length})</summary>${rows(C.BUY,r,'buy')}</details>`:''}</section>`}
{const o=KINDS.prop.top;KINDS.prop.top=r=>accBox(r)+o(r)}
actions.paBuy=async v=>{const i=v.indexOf('/'),k=v.slice(0,i),id=v.slice(i+1),x=data.get(k,id);if(!x)return;const P=data.get('prop',x.prop||data.get('lease',x.lease)?.prop),now=P&&account(P).BUY.some(b=>b.id===id);await data.save(k,id,{pbuy:!now});toast(T('✓ انحفظ','✓ Saved'));data.redraw()};
/* ---- البحث عن الحركات اللي ما انربطت ---- */
const GEN=new Set(['شقة','شقه','محل','محلات','ارض','أرض','بيت','عمارة','في','من','على','the','flat','house'].map(norm)),KW=/شق[ةه]|عمار[ةه]|مسقف|صيان|كهرب|مياه|مي[ةه]\b|ماء|حارس|بواب|أثاث|اثاث|مفروش|ترخيص|طابو|إيجار|ايجار|اجار|ضريب|دهان|سباك|مطبخ|مكيف|rent|flat|apartment|mainten/i;
let Fd=null;
const txt=x=>[itN(x),x.memo,who(x.who)].filter(Boolean).join(' · ');
export function hits(r,q=''){
  const LS=new Set(data.list('lease').map(l=>l.id)),w=norm(q).split(/\s+/).filter(Boolean),tok=s=>norm(s||'').split(/[\s،,\-–]+/).filter(z=>z.length>2&&!GEN.has(z)),N=tok(r.name),L=tok(r.location);
  return live('tx').filter(x=>(x.type==='out'||x.type==='in')&&x.amount?.n&&!x.prop&&!LS.has(x.lease)).map(x=>{const s=norm(txt(x)),a=data.get('acct',x.type==='in'?x.to:x.from);
    const p=w.length?(w.every(z=>s.includes(z))?1:0):N.some(z=>s.includes(z))?3:L.some(z=>s.includes(z))?2:KW.test(txt(x))&&a?.country&&a.country===r.country?1:0;return {x,p}}).filter(o=>o.p).sort((a,b)=>b.p-a.p||(b.x.date||'').localeCompare(a.x.date||''))}
function list(){const R=data.get('prop',Fd.id),H=hits(R,Fd.q),S=H.slice(0,300);Fd.ids=S.map(o=>o.x.id);
  $('#pfl').innerHTML=S.length?`<label class="ck pfall"><input type="checkbox" data-change="pfAll" ${S.every(o=>Fd.sel.has(o.x.id))?'checked':''}> ${T('علّم الكل','Select all')} (${S.length}${H.length>S.length?'/'+H.length:''})</label>${S.map(({x})=>`<label class="pfr"><input type="checkbox" data-change="pfOne" data-id="${esc(x.id)}" ${Fd.sel.has(x.id)?'checked':''}><span><b>${x.type==='in'?'💰':'🧾'} ${esc(txt(x)||'—')}</b><small class="mut">${esc(x.date?dateText(x.date):'')}${R.buyDate&&x.date<R.buyDate?' · '+T('قبل الشراء','Before purchase'):''}</small></span><b dir="ltr" class="${x.type==='in'?'pos':'neg'}">${esc(mt(x.amount))}</b></label>`).join('')}`:`<p class="none">${T('ما لقيت. اكتب كلمة من البيان، زي اسم المنطقة أو «صيانة».','Nothing found. Type a word from the details.')}</p>`;sum()}
function sum(){const X=[...Fd.sel].map(i=>data.get('tx',i)).filter(Boolean),o=total(X.filter(x=>x.type==='out')),i=total(X.filter(x=>x.type==='in'));$('#pfs').textContent=X.length?T(`علّمت ${X.length} · مصاريف ${big(o.n)} · إيراد ${big(i.n)}`,`${X.length} selected · out ${big(o.n)} · in ${big(i.n)}`):'';$('#pfb').disabled=!X.length}
actions.paFind=id=>{const r=data.get('prop',id);if(!r)return;Fd={id,q:'',sel:new Set(),ids:[]};const d=$('#dlg'),h=T('دوّر على حركات: ','Find moves of: ')+r.name;d.className='edit jdm';d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>🔎 ${esc(h)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><form data-form="paLink" novalidate><p class="mut">${T('هاي حركات بتشبه هالعقار وما انربطت فيه. علّم اللي إله، واكبس اربط. الربط ما بيغيّر المبلغ ولا الحساب.','Unlinked moves that look like this property. Tick its moves and link; amounts and accounts do not change.')}</p><div class="f"><label for="pfq">${T('أو ابحث بكلمة','Or search')}</label><input id="pfq" autocomplete="off" dir="auto"></div><div id="pfl"></div><div class="pfbar"><b id="pfs" aria-live="polite"></b><button class="btn p" id="pfb" disabled>🔗 ${T('اربطهم بالعقار','Link to property')}</button></div></form>`;if(!d.open)d.showModal();list()};
document.addEventListener('input',e=>{if(Fd&&e.target.id==='pfq'){Fd.q=e.target.value;list()}});
changes.pfOne=i=>{Fd.sel[i.checked?'add':'delete'](i.dataset.id);sum()};changes.pfAll=i=>{for(const x of Fd.ids)Fd.sel[i.checked?'add':'delete'](x);list()};
forms.paLink=async()=>{if(!Fd)return;const id=Fd.id,L=[...Fd.sel];if(!L.length)return;await data.saveAll(L.map(i=>['tx',i,{prop:id}]));$('#dlg').close();Fd=null;toast(T(`✓ انربط ${L.length} حركة بالعقار`,`✓ ${L.length} moves linked`),{label:t('undo'),fn:async()=>{await data.saveAll(L.map(i=>['tx',i,{prop:''}]));data.redraw()}});data.redraw()};
