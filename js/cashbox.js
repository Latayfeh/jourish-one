/* صندوق البيت: كل عملة سطر لحالها (حساب كاش عادي)، والمجموع بالدرهم بسعر اليوم.
   الإضافة: دولة، عملة، تاريخ، مبلغ، وكم كان يساوي بالدرهم بسعر السوق بهداك اليوم. بينحفظ رصيد افتتاحي */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {balances,HOME,flag,isShut} from './money.js';
import {convert,rate,fetchToday,used} from './fx.js';
import {options,parseMoney,moneyText,dateText,decimals} from './fields.js';
import {prefs} from './prefs.js';
import {counting,countBody,countBar,countList,lastCount} from './boxcount.js';
import {$,esc,actions,forms,changes,toast,pDate} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='AED',mt=(n,c)=>moneyText({n,c})+' '+c;
const cn=c=>{try{return new Intl.DisplayNames(prefs.lang,{type:'currency'}).of(c)}catch{return c}},cy=c=>{try{return flag(c)+new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c)}catch{return c||''}};
export const boxes=()=>data.list('acct').filter(a=>a.type==='cash'&&!a.owner&&!a._arc&&!a._del);
/* سعر يوم معيّن: المحفوظ عندنا، وإلا من أرشيف أسعار مجاني (من آذار 2024). الطلب فيه التاريخ بس */
const has=(d,c)=>{const r=data.get('fx','d-'+d)?.r||{};return (c==='USD'||+r[c]>0)&&+r[B]>0};
export async function rateOn(c,d){
  if(c===B||has(d,c))return 1;if(d===today())await fetchToday(true);else if(d<today()&&d>='2024-03-06')try{
    const j=(await (await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.min.json`,{credentials:'omit',referrerPolicy:'no-referrer'})).json()).usd,ex=data.get('fx','d-'+d),r={};
    for(const x of new Set([...used(),c,B]))if(+j[x.toLowerCase()])r[x]=+j[x.toLowerCase()];
    await data.save('fx','d-'+d,{date:d,net:{...r,...(ex?.net||{})},r:{...r,...(ex?.r||{})}})}catch(e){console.warn('fx day',e?.name)}
  return has(d,c)?1:rate(c,d)&&rate(B,d)?2:0}
let F=null,run=0;
const fresh=()=>({cc:'AE',c:'AED',d:today(),a:'',e:'',hand:false,say:''});
const opts=(t,v)=>{const L=options({t});return (L.some(o=>o.v===v)||!v?L:[{v,l:v},...L]).map(o=>`<option value="${esc(o.v)}" ${o.v===v?'selected':''}>${esc(t==='coin'?o.v+' – '+(o.d||''):(o.i||'')+o.l)}</option>`).join('')};
const BC=()=>{const C=[...new Set(boxes().map(a=>a.country||''))].filter(Boolean),c=localStorage.getItem('j1.boxcc')||'';return [C,C.includes(c)?c:'']};
actions.bxCc=v=>{localStorage.setItem('j1.boxcc',v);F=null;data.redraw()};
export function boxBody(){
  if(counting())return countBody();
  const [CS,CC]=BC(),Z=CC?HOME[CC]||B:B;if(!F){F=fresh();if(CC){F.cc=CC;F.c=HOME[CC]||B}}const M=balances(),L=boxes().filter(a=>!CC||a.country===CC).map(a=>({a,n:M.get(a.id)||0})).map(x=>({...x,v:convert(x.n,x.a.coin,Z)})).sort((p,q)=>(q.v||0)-(p.v||0)),sum=L.reduce((s,x)=>s+(x.v||0),0),miss=L.filter(x=>x.v===null).length;
  return `${CS.length>1?`<div class="ccs np" role="group" aria-label="${T('الدولة','Country')}">${['',...CS].map(c=>`<button type="button" data-act="bxCc" data-v="${c}" aria-pressed="${c===CC}">${c?cy(c):'🌍 '+T('الكل','All')}</button>`).join('')}</div>`:''}<div class="k kpis"><div class="main"><small>💵 ${CC?esc(cy(CC))+' · ':''}${T('كل الصندوق بـ','Whole box in ')}${esc(cn(Z))} ${T('(سعر اليوم)','(today)')}</small><b dir="ltr">${esc(mt(sum,Z))}</b></div><div><small>${T('عدد العملات','Currencies')}</small><b>${new Set(L.map(x=>x.a.coin)).size}</b></div></div>
  ${miss?`<p class="info warnbox">⚠ ${T(`في ${miss} عملة ما إلها سعر، ومش داخلة بالمجموع.`,`${miss} without a rate, not in the total.`)} <a href="#/accounts/rates">${T('أسعار الصرف','Rates')}</a></p>`:''}
  <section class="panel"><h2>💵 ${T('شو بالصندوق','In the box')}</h2>${L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${T('العملة','Currency')}</th><th>${T('الدولة','Country')}</th><th class="num">${T('الموجود هلأ','Now')}</th><th class="num">${esc(cn(Z))} ${T('اليوم','today')}</th><th class="num">${T('افتتاحي','Opening')}</th><th class="num">${T('كان يساوي','Was worth')}</th></tr></thead><tbody>${L.map(({a,n,v})=>`<tr><td><a href="${KINDS.acct.home}/${esc(a.id)}"><b>${esc(cn(a.coin))}</b></a><br><small class="mut">${esc(a.name||'')}</small></td><td>${esc(cy(a.country))}</td><td class="num ${n<0?'neg':''}" dir="ltr"><b>${esc(mt(n,a.coin))}</b></td><td class="num" dir="ltr">${v===null?'—':esc(mt(v,Z))}</td><td class="num" dir="ltr">${a.open?.n?esc(mt(a.open.n,a.open.c)):''}${a.openD?`<br><small class="mut">${esc(dateText(a.openD))}</small>`:''}</td><td class="num" dir="ltr">${a.openAed?esc(mt(a.openAed.n,a.openAed.c)):''}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">${T('المجموع','Total')}</th><td class="num" dir="ltr">${esc(mt(sum,Z))}</td><td colspan="2"></td></tr></tfoot></table></div>`:`<p class="none">${T('الصندوق فاضي. ضيف أول عملة من تحت.','Empty. Add the first currency below.')}</p>`}
   ${countBar()}${cntHist(L.map(x=>x.a))}
   <p class="row start np">${CC?[['atm','🏧',T('سحبت من البنك','Withdrew from bank')],['dep','🏦',T('أودعت أو صرّفت','Deposit or exchange')],['out','💸',T('صرفت من الصندوق','Spent')],['in','💰',T('دخل على الصندوق','Received')]].map(([k,i,l])=>`<button class="btn" data-act="bxGo" data-v="${k}:${CC}">${i} ${l}</button>`).join(''):`<a class="btn" href="${KINDS.tx.home}/new/type:move">🔁 ${T('صرّفت عملة أو حطيت بالبنك','Exchange or deposit')}</a><a class="btn" href="${KINDS.tx.home}/new/type:out">💸 ${T('صرفت من الصندوق','Spent')}</a><a class="btn" href="${KINDS.tx.home}/new/type:in">💰 ${T('دخل على الصندوق','Received')}</a>`}</p></section>
  ${countList()}<details class="panel spl np" ${L.length?'':'open'}><summary><b>＋ ${T('ضيف عملة وحدة للصندوق','Add one currency')}</b></summary><form data-form="boxAdd" novalidate class="boxf">
   <label>${T('الدولة','Country')}<select id="bxcc" data-change="bx" data-k="cc">${opts('country',F.cc)}</select></label><label>${T('العملة','Currency')}<select id="bxc" data-change="bx" data-k="c">${opts('coin',F.c)}</select></label>
   <label>${T('بتاريخ','As of')}<input id="bxd" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" data-change="bx" data-k="d" value="${dateText(F.d)}"></label><label>${T('المبلغ الموجود','Amount')}<input id="bxa" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.a)}"></label>
   <label>${T('بيساوي بالدرهم بهداك اليوم','Worth in AED that day')}<input id="bxe" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(F.e)}"></label><button class="btn p">💾 ${T('حط بالصندوق','Add to box')}</button></form><p class="mut" id="bxs" role="status">${esc(F.say||T('المبلغ بالدرهم بينحسب لحاله من سعر السوق، وبتقدر تعدّله بإيدك.','The AED value fills itself from the market rate; you can change it.'))}</p></details>`}
const keep=()=>{if(F&&$('#bxa')){F.a=$('#bxa').value;F.e=$('#bxe').value}};
async function calc(){if(!F)return;const me=++run,say=s=>{if(me!==run||!F)return;F.say=s;const e=$('#bxs');if(e)e.textContent=s};if(F.hand)return;let m;try{m=parseMoney(F.a,F.c)}catch{m=null}
  if(!m){F.e='';const e=$('#bxe');if(e)e.value='';return}
  const c=F.c,d=F.d;if(c!==B&&!has(d,c))say(T('عم بجيب سعر هداك اليوم…','Getting that day’s rate…'));const q=await rateOn(c,d);if(me!==run||!F)return;
  const v=q?convert(m.n,c,B,d):null;F.e=v===null?'':moneyText({n:v,c:B});const e=$('#bxe');if(e)e.value=F.e;
  say(v===null?T('ما لقيت سعر. اكتب المبلغ بالدرهم بإيدك.','No rate found. Type the AED value.'):c===B?'':`1 ${c} = ${(v/100/(m.n/10**decimals(c))).toFixed(4)} ${B}`+(q===2?' · '+T('أقرب سعر محفوظ، مش سعر نفس اليوم','nearest saved rate, not that day’s'):' · '+dateText(d)))}
changes.bx=i=>{keep();const k=i.dataset.k;if(k==='d'){const d=pDate(i.value);if(!d||d>today()){i.classList.add('bad');return}i.classList.remove('bad');F.d=d}else{F[k]=i.value;if(k==='cc'&&HOME[i.value]){F.c=HOME[i.value];const s=$('#bxc');if(s)s.value=F.c}}F.hand=false;calc()};
let tm=0;document.addEventListener('input',e=>{if(!F)return;if(e.target.id==='bxa'){F.a=e.target.value;F.hand=false;clearTimeout(tm);tm=setTimeout(calc,350)}else if(e.target.id==='bxe'){F.e=e.target.value;F.hand=!!F.e;run++}});
forms.boxAdd=async()=>{keep();const bad=(id,s)=>{$(id).classList.add('bad');$(id).focus();toast(s)};if(!pDate($('#bxd').value)||pDate($('#bxd').value)!==F.d)return bad('#bxd',T('التاريخ مش صحيح','Check the date'));
  let m,e=null;try{m=parseMoney(F.a,F.c)}catch{}if(!m)return bad('#bxa',T('اكتب المبلغ','Enter the amount'));
  if(!F.hand){clearTimeout(tm);await calc()}if(F.e)try{e=parseMoney(F.e,B)}catch{return bad('#bxe',T('المبلغ بالدرهم مش صحيح','Check the AED value'))}
  const ex=boxes().find(a=>a.coin===F.c&&(a.country||'')===F.cc);if(ex)return toast(T('هالعملة موجودة بالصندوق لنفس الدولة. زيدها بحركة «قبضت»، أو عدّل رصيدها الافتتاحي.','Already in the box. Add a “received” move or edit its opening balance.'),{label:T('افتحها','Open'),fn:()=>{location.hash=KINDS.acct.home+'/'+ex.id}});
  await data.save('acct',newId(),{type:'cash',country:F.cc,coin:F.c,name:T('صندوق البيت','Home cash')+' – '+cn(F.c),open:m,openD:F.d,...(e?{openAed:e}:{})});F=fresh();toast(T('✓ انحطت بالصندوق','✓ Added'));data.redraw()};
/* اختيار «كاش» بحساب جديد فاضي بيفتح الصندوق مباشرة */
const acSet=KINDS.acct.onSet;KINDS.acct.onSet=(f,v,raw)=>{if(f==='type'&&v==='cash'&&/^#\/accounts\/banks\/new/.test(location.hash)&&!String(raw.name||'').trim()&&!raw.open?.a)setTimeout(()=>actions.fDropTo('#/accounts/box'));return acSet?.(f,v,raw)||null};
/* ---- الجرد القديم (قبل boxcount.js): كان بينحفظ على الحساب نفسه cnts:[{d,n,b}] (n المعدود، b رصيد الموقع) ---- */
const cnts=a=>Array.isArray(a.cnts)?a.cnts:[],last=a=>cnts(a).at(-1);
function cntHist(L){const R=L.flatMap(a=>cnts(a).map(x=>({a,...x}))).sort((p,q)=>q.d.localeCompare(p.d)).slice(0,36);if(!R.length)return '';
  return `<details><summary>🧮 ${T('جرد الشاشة القديمة، آخر مرة','Earlier counts, last on')} ${esc(dateText(R[0].d))}</summary><div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('الصندوق','Box')}</th><th class="num">${T('المعدود','Counted')}</th><th class="num">${T('بالموقع','On the site')}</th><th class="num">${T('الفرق','Difference')}</th></tr></thead><tbody>${R.map(x=>`<tr><td>${esc(dateText(x.d))}</td><td>${esc(x.a.name||cn(x.a.coin))}</td><td class="num" dir="ltr">${esc(mt(x.n,x.a.coin))}</td><td class="num" dir="ltr">${esc(mt(x.b,x.a.coin))}</td><td class="num ${x.n-x.b<0?'neg':x.n-x.b?'pos':''}" dir="ltr">${x.n===x.b?'✓':esc(mt(x.n-x.b,x.a.coin))}</td></tr>`).join('')}</tbody></table></div></details>`}
/* تذكير أول كل شهر، بس لمن جرد قبل */
export function cntAlert(){const m=today().slice(0,7),L=boxes().filter(a=>last(a)),d=[...L.map(a=>last(a).d),lastCount()].sort().pop();return d&&d.slice(0,7)<m?`<section class="panel remind" data-op="1"><h2>🧮 ${T('جرد الصندوق لهالشهر','Cash count for this month')}</h2><p>${T('آخر جرد','Last count')} ${esc(dateText(d))} <a class="btn sm p np" href="#/accounts/box">🧮 ${T('روح للصندوق','Open the box')}</a></p></section>`:''}
