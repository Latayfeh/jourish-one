/* البنوك والبطاقات:
   1) كل بنك صندوق واحد وتحته حساباته، والسطر الإنجليزي المختصر (Bank · SAV · AED · *1234)
   2) البطاقات: الحد، المتاح، المستحق على الكشف الأخير، وتذكير السداد
   3) اختيار الحساب خطوة خطوة: الدولة ← الطريقة ← البنك ← الحساب
   4) رقم القيد: سنة شهر يوم وتسلسل، ورقم شجرة لكل حساب */
import {boxOf,boxInfo,cashName} from './boxes.js';
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {me} from './vault.js';
import {coinFlag,moneyText,dateText,titleOf,items,item,itemName} from './fields.js';
import {newId} from './crypto.js';
import {HOME,flag,effect,balances,isCard,isShut} from './money.js';
import {convert} from './fx.js';
import {STEP,countries,ccFor} from './ccbar.js';
import {prefill,putField} from './form.js';
import {prefs} from './prefs.js';
import {$,esc,norm,toast,ask,actions,forms} from './ui.js';
import {t} from './i18n.js';
const T=(a,e)=>prefs.lang==='en'?e:a,A=id=>id&&data.get('acct',id)||null,mt=(n,c)=>moneyText({n,c})+' '+c;
const live=()=>data.list('acct').filter(a=>!a._del&&!a._arc),user=()=>data.get('user',me()?.id)||{},J=s=>{try{return JSON.parse(s||'{}')||{}}catch{return {}}};
const cN=c=>!c?T('بلا دولة','No country'):c==='AE'?T('الإمارات','UAE'):new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c);
/* ---- الطريقة والبنك والسطر الإنجليزي ---- */
export const wayOf=a=>['cash','cus','wallet'].includes(a.type)?a.type:isCard(a)?'card':'xfer';
export const bankOf=a=>String(a.bank||a.name||'').trim(),bKey=a=>norm(bankOf(a));
export const enBank=a=>a.bankEn||(a.bank&&data.list('acct').find(x=>!x._del&&x.bankEn&&x.bank&&bKey(x)===bKey(a))?.bankEn)||'';
const ABB={save:'SAV',cur:'CUR',credit:'CREDIT',prepaid:'PREPAID',other:'ACC'};
export const abbr=a=>({cash:'CASH',cus:'CUSTODY',wallet:'WALLET'})[a.type]||ABB[a.sub]||(isCard(a)?'CARD':'ACC');
const dig=a=>{const d=String(a.no||'').replace(/\D/g,'').slice(-4);return d.length===4?'*'+d:''};
export const line=a=>[a.type==='cash'?'':enBank(a)||bankOf(a),abbr(a),a.coin,dig(a)].filter(Boolean).join(' · ');
/* أسماء البنوك المعروفة: اقتراح بس، وبيتأكد قبل الحفظ */
const KN=[[/العربي الاسلامي/,'Islamic International Arab Bank'],[/العربي/,'Arab Bank'],[/ابوظبي التجاري|ابو ظبي التجاري|adcb/,'ADCB'],[/ابوظبي الاول|ابو ظبي الاول|fab/,'FAB'],[/ابوظبي الاسلامي|ابو ظبي الاسلامي|adib/,'ADIB'],[/الامارات دبي|enbd/,'Emirates NBD'],[/الامارات الاسلامي/,'Emirates Islamic'],[/دبي الاسلامي/,'Dubai Islamic Bank'],[/دبي التجاري/,'Commercial Bank of Dubai'],[/المشرق/,'Mashreq'],[/راس الخيمه|راك/,'RAKBANK'],[/الشارقه الاسلامي/,'Sharjah Islamic Bank'],[/عجمان/,'Ajman Bank'],[/^(بنك )?ويو$|wio/,'Wio Bank'],[/لييف|liv/,'Liv'],[/الاسلامي الاردني/,'Jordan Islamic Bank'],[/الاسكان/,'Housing Bank'],[/القاهره عمان/,'Cairo Amman Bank'],[/الاتحاد/,'Bank al Etihad'],[/الاهلي الاردني/,'Jordan Ahli Bank'],[/كابيتال/,'Capital Bank'],[/صفوه/,'Safwa Islamic Bank'],[/بنك الاردن/,'Bank of Jordan'],[/فلسطين/,'Bank of Palestine'],[/القدس/,'Quds Bank'],[/الاسلامي الفلسطيني/,'Palestine Islamic Bank'],[/الراجحي/,'Al Rajhi Bank']];
const guess=n=>{const w=norm(n);return /[a-z]/i.test(n)&&!/[\u0600-\u06FF]/.test(n)?n:KN.find(x=>x[0].test(w))?.[1]||''};
/* ---- الافتراضي: لكل دولة (نفس تبع اليومية) ولكل بنك ⭐ ---- */
const bk=a=>(a.country||'')+'|'+bKey(a),cDef=c=>{const v=J(user().jdef)[c];return A(v)?v:''},bDef=k=>{const v=J(user().bdef)[k];return A(v)&&!A(v)._arc?v:''};
actions.bkStar=async id=>{const a=A(id),d=J(user().bdef),k=bk(a),on=d[k]===id;if(on)delete d[k];else d[k]=id;await data.save('user',me().id,{bdef:JSON.stringify(d)});toast(on?T('انشالت النجمة','Star removed'):T('⭐ صار الافتراضي لهالبنك','⭐ Default for this bank'));data.redraw()};
actions.bkPin=async id=>{const a=A(id),d=J(user().jdef),c=a.country||'',on=d[c]===id;d[c]=on?'':id;await data.save('user',me().id,{jdef:JSON.stringify(d)});toast(on?T('انشال الافتراضي','Default removed'):T(`📌 صار الافتراضي بـ${cN(c)}`,`📌 Default for ${cN(c)}`));data.redraw()};
/* ---- البطاقات ---- */
export const credit=a=>!!a&&isCard(a)&&a.sub!=='prepaid'&&(a.sub==='credit'||!!a.limit||!!+a.stDay);
const ymd=(y,m,d)=>{const x=new Date(Date.UTC(y,m,1)),l=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();x.setUTCDate(Math.min(d,l));return x.toISOString().slice(0,10)};
const prevDay=(day,now)=>{const [y,m]=now.split('-').map(Number),x=ymd(y,m-1,day);return x<=now?x:ymd(y,m-2,day)},nextDay=(day,after)=>{const [y,m]=after.split('-').map(Number),x=ymd(y,m-1,day);return x>after?x:ymd(y,m,day)};
export const mainOf=a=>{const m=a.main&&a.main!==a.id&&A(a.main);return m&&!m._del&&m.coin===a.coin&&!(m.main&&A(m.main))?m:null};
export const subsOf=a=>data.list('acct').filter(x=>x.main===a.id&&x.id!==a.id&&mainOf(x)?.id===a.id);
/* باسم مين البطاقة الفرعية، والفرعيات تحت رئيسيتهم */
export const byOf=a=>a.main&&a.by&&data.get('person',a.by)&&!data.get('person',a.by)._del?titleOf('person',data.get('person',a.by)):'';
export const nest=L=>{const S=new Set(L.map(a=>a.id)),kid=a=>{const m=mainOf(a);return m&&S.has(m.id)?m.id:''};return L.filter(a=>!kid(a)).flatMap(a=>[a,...L.filter(x=>kid(x)===a.id)])};
/* كم انصرف على كل بطاقة: بالكشف الأخير، وبعده */
export function spent(a,cl,day,now=today()){const p=cl?prevDay(day,new Date(Date.parse(cl)-864e5).toISOString().slice(0,10)):'';let last=0,neu=0;for(const r of data.list('tx'))for(const [id,n] of effect(r))if(id===a.id&&n<0&&(r.date||'')<=now){if(cl&&(r.date||'')<=cl){if((r.date||'')>p)last-=n}else neu-=n}return {last,neu}}
/* الكشف: لحد يوم الإغلاق. اللي وصل للبطاقة بعده بينقص من المستحق، والمشتريات بعده للكشف الجاي */
export function cardSum(a,now=today()){
  const G=new Set([a.id,...subsOf(a).map(x=>x.id)]),cl=+a.stDay?prevDay(+a.stDay,now):'';let b0=0,paid=0,neu=0;
  for(const id of G)b0+=A(id).open?.n||0;
  for(const r of data.list('tx'))for(const [id,n] of effect(r))if(G.has(id)&&(r.date||'')<=now){if(!cl||(r.date||'')<=cl)b0+=n;else if(n>0)paid+=n;else neu-=n}
  const bal=b0+paid-neu,due=Math.max(0,-b0-paid),at=cl&&+a.dueDay?nextDay(+a.dueDay,cl):'';
  return {c:a.coin,bal,owed:Math.max(0,-bal),due,cl,at,neu,paid,lim:a.limit?.n||0,av:a.limit?a.limit.n+bal:null,days:at?Math.round((Date.parse(at)-Date.parse(now))/864e5):null,next:cl?nextDay(+a.stDay,cl):''};
}
const own=a=>balances().get(a.id)||0;
export const avail=a=>{const m=mainOf(a),x=a.limit?a.limit.n+own(a):null;if(!m)return cardSum(a).av;const y=cardSum(m).av;return x===null?y:y===null?x:Math.min(x,y)};
const when=n=>n<0?T(`متأخر ${-n} يوم`,`${-n} days late`):n===0?T('اليوم','today'):T(`بعد ${n} يوم`,`in ${n} days`);
actions.cdPay=id=>{const a=A(id),s=cardSum(a);prefill('tx',{type:'move',to:id,amount:{a:s.due||s.owed?moneyText({n:s.due||s.owed,c:a.coin}):'',c:a.coin},memo:T('سداد بطاقة','Card payment')},a.country,location.hash)};
/* المستحق خلال 7 أيام أو المتأخر: بالرئيسية وفوق الحسابات */
export function cardAlert(){
  const L=live().filter(a=>credit(a)&&!mainOf(a)).map(a=>({a,s:cardSum(a)})).filter(x=>x.s.due>0&&x.s.at&&x.s.days<=7).sort((x,y)=>x.s.at.localeCompare(y.s.at));
  return L.length?`<section class="panel remind" data-op="1"><h2>💳 ${T('سداد البطاقات','Card payments due')} <span class="num">${L.length}</span></h2><ul class="plain cl">${L.map(({a,s})=>`<li class="${s.days<0?'late':''}"><span><b>${esc(titleOf('acct',a))}</b> · <b dir="ltr">${esc(mt(s.due,s.c))}</b> · ${esc(dateText(s.at))} (${when(s.days)})</span> <button class="btn sm p" data-act="cdPay" data-v="${esc(a.id)}">💳 ${T('سجّل السداد','Record payment')}</button></li>`).join('')}</ul></section>`:'';
}
function cardBox(a){
  if(a.type!=='card'&&!credit(a))return '';
  if(a.sub==='prepaid')return `<section class="panel"><p class="mut">💳 ${T('بطاقة مسبقة الدفع: الرصيد هو المصاري اللي فيها. تعبّيها بـ«حوّلت بين حساباتي».','Prepaid: the balance is the money on it. Top it up with a move between your accounts.')}</p></section>`;
  if(!credit(a))return `<section class="panel"><p class="mut">💳 ${T('حدّد نوع البطاقة (ائتمان أو مدفوع مسبقاً)، وحط الحد ويوم الكشف ويوم السداد، بيطلعلك المستحق والتذكير.','Set the card kind, limit, statement day and due day to see what is due and get a reminder.')} <a href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️ ${t('edit')}</a></p></section>`;
  const m=mainOf(a);if(m){const v=avail(a);return `<section class="panel"><h2>💳 ${T('بطاقة فرعية','Supplementary card')}</h2><p>${byOf(a)?`👤 ${T('باسم','In the name of')} <a href="${KINDS.person.home}/${esc(a.by)}"><b>${esc(byOf(a))}</b></a> · `:`<a href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️ ${T('حدّد باسم مين','Set the card holder')}</a> · `}${T('كشفها وسدادها مع','Billed with')} <a href="${KINDS.acct.home}/${esc(m.id)}"><b>${esc(titleOf('acct',m))}</b></a></p><div class="k kpis"><div><small>${T('صرفت عليها','Spent on it')}</small><b dir="ltr">${esc(mt(Math.max(0,-own(a)),a.coin))}</b></div>${a.limit?`<div><small>${T('حدّها','Its limit')}</small><b dir="ltr">${esc(mt(a.limit.n,a.coin))}</b></div>`:''}${v===null?'':`<div><small>${T('المتاح عليها','Available')}</small><b dir="ltr">${esc(mt(v,a.coin))}</b></div>`}</div></section>`}
  const bad=a.main&&A(a.main)?`<p class="warn">⚠ ${T(`مكتوب إنها فرعية لـ«${esc(A(a.main).name||'')}»، بس ما بيزبط كشفهم سوا: لازم تكون نفس العملة، والثانية تكون رئيسية. هلأ محسوبة لحالها.`,`Marked supplementary to "${esc(A(a.main).name||'')}", but they need the same currency and the other must be a main card. Counted on its own for now.`)}</p>`:'';
  const s=cardSum(a),S=subsOf(a),k=(l,v,x='')=>`<div class="${x}"><small>${l}</small><b dir="ltr">${v}</b></div>`;
  return `<section class="panel cdb"><h2>💳 ${T('كشف البطاقة','Card statement')}${S.length?` <small class="mut">${T(`رئيسية، ومعها ${S.length} فرعية`,`main, with ${S.length} supplementary`)}</small>`:''}</h2>${bad}<div class="k kpis">${s.cl?k(T('المستحق للسداد','Payment due'),esc(mt(s.due,s.c)),'main')+(s.at?k(T('آخر يوم للسداد','Pay by'),`${esc(dateText(s.at))}`,s.due&&s.days<=7?'late':''):''):''}${k(T('كل اللي عليك هلأ','Owed now'),esc(mt(s.owed,s.c)))}${s.av===null?'':k(T('المتاح من الحد','Available'),esc(mt(s.av,s.c))+` / ${esc(moneyText({n:s.lim,c:s.c}))}`)}${s.cl?k(T('مشتريات للكشف الجاي','For the next statement'),esc(mt(s.neu,s.c))):''}</div>
   <p class="mut">${s.cl?T(`آخر كشف سكّر ${dateText(s.cl)}، والجاي ${dateText(s.next)}. اللي سددته بعد الإغلاق: `,`Last statement closed ${dateText(s.cl)}, next ${dateText(s.next)}. Paid since: `)+`<bdi>${esc(mt(s.paid,s.c))}</bdi>`:T('حط يوم إغلاق الكشف ويوم السداد حتى يطلع المستحق والتذكير.','Add the statement day and due day to see the amount due.')+` <a href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️ ${t('edit')}</a>`}</p>
   ${S.length?`<div class="tw"><table class="stmt"><thead><tr><th>${T('البطاقات بنفس الكشف','Cards on this statement')}</th>${s.cl?`<th class="num">${T('صرف آخر كشف','Spent, last statement')}</th>`:''}<th class="num">${s.cl?T('صرف الكشف الجاي','Spent, next statement'):T('انصرف عليها','Spent')}</th><th class="num">${T('الحد','Limit')}</th></tr></thead><tbody>${[a,...S].map(x=>[x,spent(x,s.cl,+a.stDay)]).map(([x,p])=>`<tr><td><a href="${KINDS.acct.home}/${esc(x.id)}">${esc(titleOf('acct',x))}</a>${x===a?` <small class="mut">${T('الرئيسية','main')}</small>`:`<br><small class="mut">${T('↲','↳')} ${byOf(x)?T('باسم ','In the name of ')+esc(byOf(x)):T('فرعية','supplementary')}</small>`}</td>${s.cl?`<td class="num" dir="ltr">${esc(mt(p.last,x.coin))}</td>`:''}<td class="num" dir="ltr">${esc(mt(p.neu,x.coin))}</td><td class="num" dir="ltr">${x.limit?esc(mt(x.limit.n,x.coin)):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
   <p class="row start np"><button class="btn p" data-act="cdPay" data-v="${esc(a.id)}">💳 ${T('سجّل السداد','Record payment')}</button></p><p class="mut">${T('الشراء «صرف» من البطاقة. والسداد «تحويل» من البنك، مش مصروف، حتى ما ينحسب مرتين.','A purchase is spending from the card. Paying it is a move from the bank, not an expense.')}</p></section>`;
}
{const o=KINDS.acct.top;KINDS.acct.top=r=>`<p class="mut apl"><bdi dir="ltr">${esc(line(r))}</bdi>${r.code?` · <bdi dir="ltr">${esc(r.code)}</bdi>`:''}</p>`+cardBox(r)+(o?o(r):'')}
/* عملة الافتتاحي والحد هي عملة الحساب دايماً */
{const o=KINDS.acct.onSet;KINDS.acct.onSet=(f,v,raw)=>{const P=o?.(f,v,raw)||{},c=f==='coin'?v:raw.coin;if(c&&['coin','open','limit','sub'].includes(f))for(const k of ['open','limit'])if(raw[k]&&raw[k].c!==c)P[k]={...raw[k],c};return Object.keys(P).length?P:null}}
/* رئيسية: بتنمسح التبعية. واختيار الرئيسية بيعبّي الدولة والعملة والبنك الفاضيين */
{const o=KINDS.acct.onSet;KINDS.acct.onSet=(f,v,raw)=>{const P=o?.(f,v,raw)||{};if(f==='rank'&&v!=='sub'&&raw.main){P.main='';if(raw.by)P.by=''}const m=f==='main'&&A(v);if(m){for(const k of ['country','coin','bank','bankEn'])if(!raw[k]&&m[k])P[k]=m[k];if(P.coin)for(const k of ['open','limit'])if(raw[k]&&raw[k].c!==m.coin)P[k]={...raw[k],c:m.coin}}return Object.keys(P).length?P:null}}
/* ---- صندوق الكاش زي البنك: كل عملة حساب جوّاه، والمجموع بعملة دولته ---- */
const curN=c=>{try{return new Intl.DisplayNames(prefs.lang,{type:'currency'}).of(c)}catch{return c}};
function cashSec(I,L,ui){const B=balances(),Z=HOME[I.cc]||L[0].coin;let miss=false,sum=0;
  const W=L.map(a=>{const n=B.get(a.id)||0,v=convert(n,a.coin,Z);if(!a.owner){if(v===null)miss=true;else sum+=v}return {a,n,v}}).sort((x,y)=>!!x.a.owner-!!y.a.owner||(y.a.coin===Z)-(x.a.coin===Z)||(y.v||0)-(x.v||0)),b=esc(I.id);
  return `<section class="panel bkx bxs"><h2><span class="bkn"><span class="ic">${I.icon}</span><span><a href="#/accounts/box/${b}" dir="auto">${esc(I.name)}</a><small>${esc(cN(I.cc))} · 💵 ${T('كاش','Cash')} · ${T('عدد العملات','currencies')} ${L.length}</small></span></span><span class="num ${sum<0?'late':''}" dir="ltr">${esc(mt(sum,Z))}${miss?' ⚠':''}</span></h2>
   <div class="tw"><table class="stmt bkt"><thead><tr><th class="np"></th><th>${T('العملة','Currency')}</th><th class="num">${T('الرصيد','Balance')}</th><th class="num">${T('بيساوي','Worth')} ${esc(Z)}</th><th class="np"></th></tr></thead><tbody>${W.map(({a,n,v})=>`<tr><td class="np bc">${ui.ck(a)}</td><td class="bm"><a href="${KINDS.acct.home}/${esc(a.id)}"><b>${esc([coinFlag(a.coin),curN(a.coin)].filter(Boolean).join(' '))}</b></a>${a.owner?` <small class="badge">🤝 ${esc(titleOf('person',data.get('person',a.owner)))}</small>`:''}</td><td class="num ${n<0?'neg':''}" dir="ltr"><b>${esc(mt(n,a.coin))}</b></td><td class="bt bxv" dir="ltr">${v===null?'—':esc(mt(v,Z))}</td><td class="np bka">${ui.btns(a)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">${T('المجموع','Total')}</th><td class="num" dir="ltr"><b>${esc(mt(sum,Z))}</b></td><td class="np"></td></tr></tfoot></table></div>${miss?`<p class="mut">⚠ ${T('في عملة ما إلها سعر، ومش داخلة بالمجموع.','A currency has no rate and is not in the total.')}</p>`:''}
   <p class="row start np"><button class="btn sm" data-act="bxAdd" data-v="${b}">＋ ${T('ضيف عملة','Add a currency')}</button><button class="btn sm" data-act="bxCn" data-v="${b}">🧮 ${T('جرد','Count')}</button><a class="btn sm" href="#/accounts/box/${b}">${T('افتح الصندوق','Open the box')} ›</a></p></section>`}
/* القائمة والجدول والبطاقات: الكاش بيطلع صناديق، والباقي زي ما هو */
KINDS.acct.fold=(R,ui)=>{const G=new Map(),rest=[];for(const a of R)if(a.type==='cash'){const k=boxOf(a);(G.get(k)||G.set(k,[]).get(k)).push(a)}else rest.push(a);return {rest,html:[...G].map(([k,L])=>cashSec(boxInfo(k),L,ui)).join('')}};
/* ---- شاشة البنوك: صندوق لكل بنك ---- */
const WT=()=>({xfer:['🏦',T('بنك','Bank')],card:['💳',T('بطاقة','Card')],cash:['💵',T('كاش','Cash')],cus:['💼',T('عهدة','Custody')],wallet:['👛',T('محفظة','Wallet')]});
KINDS.acct.gview={i:'🏦',n:()=>T('حسب البنك','By bank'),html(R,ui){
  const B=balances(),G=new Map(),ord=['xfer','cash','wallet','cus'];
  for(const a of R){const w=wayOf(a),b=w==='xfer'||w==='card',bx=w==='cash'?boxInfo(boxOf(a)):null,k=bx?'x|'+bx.id:(a.country||'')+'|'+(b?'b|'+bKey(a):w);(G.get(k)||G.set(k,{w:b?'xfer':w,bx,cc:bx?.cc||a.country||'',sc:a.country||'',L:[]}).get(k)).L.push(a)}
  const KO={xfer:0,card:1},box=g=>{if(g.bx)return cashSec(g.bx,g.L,ui);const cur=HOME[g.cc]||g.L[0].coin,a0=g.L[0],bank=g.w==='xfer',en=bank?enBank(a0):'';let miss=false;const sum=g.L.reduce((s,a)=>{if(a.owner)return s;const v=convert(B.get(a.id)||0,a.coin,cur);if(v===null){miss=true;return s}return s+v},0),st=bank&&bDef(bk(a0));
    g.L.sort((a,b)=>(KO[wayOf(a)]||0)-(KO[wayOf(b)]||0)||(a.sub||'z').localeCompare(b.sub||'z')||!!mainOf(a)-!!mainOf(b)||a.coin.localeCompare(b.coin));g.L=nest(g.L);
    return `<section class="panel bkx"><h2><span class="bkn">${bank?KINDS.acct.pic(a0):`<span class="ic">${g.bx?.icon||WT()[g.w][0]}</span>`}<span>${g.bx?`<a href="#/accounts/box/${esc(g.bx.id)}">${esc(g.bx.name)}</a>`:esc(bank?bankOf(a0):WT()[g.w][1])}${en&&norm(en)!==norm(bankOf(a0))?`<small dir="ltr">${esc(en)}</small>`:''}</span></span><span class="num ${sum<0?'late':''}" dir="ltr">${esc(mt(sum,cur))}${miss?' ⚠':''}</span></h2>
     <div class="tw"><table class="stmt bkt"><thead><tr><th class="np"></th><th>${T('النوع','Type')}</th><th>${T('العملة','Currency')}</th><th>${T('الرقم','No.')}</th><th>${T('اسم الحساب','Account name')}</th><th class="num">${T('الرصيد','Balance')}</th><th class="np"></th></tr></thead><tbody>${g.L.map(a=>{const n=B.get(a.id)||0,id=esc(a.id),cr=credit(a)&&!mainOf(a)?cardSum(a):null,v=credit(a)?avail(a):null;
      return `<tr${g.L.some(x=>x.id===mainOf(a)?.id)?' class="sbc"':''}><td class="np bc">${ui.ck(a)}</td><td class="bt"><b dir="ltr">${abbr(a)}</b></td><td class="bu" dir="ltr">${esc(a.coin)}</td><td class="bo" dir="ltr">${esc(dig(a)||'—')}${a.code?`<br><small class="mut">${esc(a.code)}</small>`:''}</td><td class="bm"><a href="${KINDS.acct.home}/${id}"><b>${esc(a.name||'?')}</b></a>${a.owner?` <small class="mut">🤝 ${T('أمانة، مش بالمجموع','Held, not in total')}</small>`:''}${mainOf(a)?`<br><small class="mut">${T('↲','↳')} ${T('فرعية','Supplementary')} · ${byOf(a)?T('باسم ','In the name of ')+esc(byOf(a)):`<a class="np" href="${KINDS.acct.home}/${id}/edit">✏️ ${T('حدّد باسم مين','Set the card holder')}</a>`} · ${T('مع','with')} ${esc(mainOf(a).name)}</small>`:cr&&subsOf(a).length?`<br><small class="mut">💳 ${T('رئيسية','Main')}</small>`:''}</td><td class="num ${n<0?'late':''}" dir="ltr"><b>${esc(mt(n,a.coin))}</b>${a.coin===cur||convert(n,a.coin,cur)===null?'':`<br><small class="mut">= ${esc(mt(convert(n,a.coin,cur),cur))}</small>`}${v===null?'':`<br><small class="mut" dir="${prefs.lang==='en'?'ltr':'rtl'}">${T('المتاح','Available')} <bdi>${esc(mt(v,a.coin))}</bdi></small>`}${cr?.due&&cr.at?`<br><small class="${cr.days<=7?'late':'mut'}" dir="${prefs.lang==='en'?'ltr':'rtl'}">${T('مستحق','Due')} <bdi>${esc(mt(cr.due,a.coin))}</bdi> · ${esc(dateText(cr.at))}</small>`:''}</td><td class="np bka">${bank&&g.L.length>1?`<button class="ib" data-act="bkStar" data-v="${id}" aria-pressed="${st===a.id}" title="${T('الافتراضي لهالبنك','Default for this bank')}" aria-label="${T('الافتراضي لهالبنك','Default for this bank')} ${esc(a.name||'')}">${st===a.id?'⭐':'☆'}</button>`:''}<button class="ib ${cDef(g.cc)===a.id?'on':''}" data-act="bkPin" data-v="${id}" aria-pressed="${cDef(g.cc)===a.id}" title="${T('الافتراضي للدولة','Default for the country')}" aria-label="${T('الافتراضي للدولة','Default for the country')} ${esc(a.name||'')}">📌</button>${ui.btns(a)}</td></tr>`}).join('')}</tbody></table></div></section>`};
  const L=[...G.values()].sort((a,b)=>a.sc.localeCompare(b.sc)||ord.indexOf(a.w)-ord.indexOf(b.w)||bankOf(a.L[0]).localeCompare(bankOf(b.L[0]))),noC=R.filter(a=>!a.code).length,noE=R.some(a=>['xfer','card'].includes(wayOf(a))&&a.bank&&!enBank(a));
  return `${cardAlert()}<p class="row start np"><button class="btn sm ${noE?'p':''}" data-act="bkNames">🔤 ${T('أسماء البنوك بالإنجليزي','Bank names in English')}</button>${noC?`<button class="btn sm" data-act="bkCodes">🔢 ${T(`رقّم الحسابات (${noC})`,`Number accounts (${noC})`)}</button>`:''}</p><p class="mut np">${T('⭐ الافتراضي لما تختار البنك · 📌 الافتراضي لما تختار الدولة','⭐ default when you pick the bank · 📌 default when you pick the country')}</p>${L.map(box).join('')}`;
}};
/* ---- أسماء البنوك بالإنجليزي: مرة وحدة لكل بنك ---- */
const dlg=(title,html)=>{const d=$('#dlg');d.className='edit';d.setAttribute('aria-label',title);d.innerHTML=`<div class="dh"><b>${esc(title)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div>${html}`;if(!d.open)d.showModal()};
let NB=[];
actions.bkNames=()=>{const M=new Map();for(const a of live())if(a.bank&&['xfer','card'].includes(wayOf(a)))(M.get(bKey(a))||M.set(bKey(a),[]).get(bKey(a))).push(a);NB=[...M.values()];
  if(!NB.length)return toast(T('ما في حسابات مكتوب إلها اسم بنك.','No account has a bank name yet.'));
  dlg('🔤 '+T('أسماء البنوك بالإنجليزي','Bank names in English'),`<form data-form="bkNames" novalidate><p class="mut">${T('راجع الاقتراحات وعدّل اللي مش صحيح. الاسم العربي ما بيتغير.','Check the suggestions. The original name stays.')}</p>${NB.map((L,i)=>`<div class="f"><label for="bn_${i}">${flag(L[0].country)}${esc(L[0].bank)} <small class="mut">(${L.length})</small></label><input id="bn_${i}" dir="ltr" autocomplete="off" maxlength="60" value="${esc(enBank(L[0])||guess(L[0].bank))}"></div>`).join('')}<div class="row"><button class="btn p">💾 ${t('save')}</button></div></form>`)};
forms.bkNames=async()=>{const W=NB.flatMap((L,i)=>{const v=$('#bn_'+i).value.trim();return L.filter(a=>(a.bankEn||'')!==v).map(a=>['acct',a.id,{bankEn:v}])});if(W.length)await data.saveAll(W);$('#dlg').close();toast(T('✓ انحفظت الأسماء','✓ Saved'));data.redraw()};
/* ---- شجرة الأرقام: دولة – بنك – نوع وتسلسل ---- */
const DIAL={AE:971,JO:962,PS:970,KW:965,SA:966,QA:974,BH:973,OM:968,EG:20,US:1,TR:90,GB:44,LB:961,SY:963,IQ:964},TD=a=>({cash:5,cus:6,wallet:7})[a.type]||({cur:1,save:2,credit:3,prepaid:4})[a.sub]||(isCard(a)?3:9),p2=n=>String(n).padStart(2,'0');
export function codesFor(L){
  const all=data.list('acct').filter(a=>!a._del),used=new Set(all.map(a=>a.code).filter(Boolean)),bn=new Map(),top={},W=[];
  for(const a of all){const m=/^(\d+)-(\d\d)-/.exec(a.code||'');if(!m)continue;if(m[2]!=='00')bn.set(bk(a),m[2]);top[m[1]]=Math.max(top[m[1]]||0,+m[2])}
  for(const a of [...L].filter(a=>!a.code).sort((a,b)=>bk(a).localeCompare(bk(b))||TD(a)-TD(b)||a.coin.localeCompare(b.coin))){const d=String(DIAL[a.country]||0).padStart(3,'0'),b=['xfer','card'].includes(wayOf(a));let n='00';if(b){n=bn.get(bk(a));if(!n){top[d]=(top[d]||0)+1;n=p2(top[d]);bn.set(bk(a),n)}}
    let i=1,c;do c=`${d}-${n}-${TD(a)}${i++}`;while(used.has(c));used.add(c);W.push(['acct',a.id,{code:c}])}
  return W}
actions.bkCodes=async()=>{const W=codesFor(live());if(!W.length)return;if(!await ask(T(`رح ينعطى رقم لـ${W.length} حساب، مثل ${W[0][2].code}: الدولة، البنك، النوع والتسلسل (1 جاري، 2 توفير، 3 ائتمان، 4 مسبق الدفع، 5 كاش). الأسماء والأرصدة ما بتتغير.`,`${W.length} accounts get a number like ${W[0][2].code}: country, bank, type and sequence. Names and balances stay.`),T('رقّمهم','Number them'),t('cancel')))return;
  await data.saveAll(W);toast(T('✓ ترقّمت','✓ Numbered'),{label:t('undo'),fn:async()=>{await data.saveAll(W.map(([k,id])=>[k,id,{code:''}]));data.redraw()}});data.redraw()};
/* ---- رقم القيد: من تاريخ الحركة، بينعطى مرة وحدة للحركات الجديدة بس ---- */
const pfx=d=>d.slice(2,4)+d.slice(5,7)+d.slice(8,10)+'-',top1=(p,L)=>L.reduce((m,r)=>r.nn?.startsWith(p)?Math.max(m,+r.nn.slice(p.length)||0):m,0);
data.pre.push(L=>{const N=L.filter(([k,id,f])=>k==='tx'&&f.date&&f.amount&&!f.oid&&!f._del&&!data.get('tx',id));if(!N.length)return L;const all=[...data.list('tx'),...data.deleted('tx')],M={};
  return L.map(x=>{if(!N.includes(x))return x;const p=pfx(x[2].date);M[p]=(M[p]??top1(p,all))+1;return [x[0],x[1],{...x[2],nn:p+p2(M[p])}]})});
/* جهازين سجلوا بدون نت بنفس اليوم: الأحدث بياخذ الرقم اللي بعده */
/* كل الحركات القديمة بتاخذ رقم حسب تاريخها، واللي إله رقم ما بيتغيّر */
export function oldNums(){const all=data.list('tx').filter(r=>!r._del),M={};for(const r of all){const m=/^(\d{6}-)(\d+)$/.exec(r.nn||'');if(m)M[m[1]]=Math.max(M[m[1]]||0,+m[2])}
  return all.filter(r=>!r.nn&&/^\d{4}-\d\d-\d\d$/.test(r.date||'')).sort((a,b)=>a.date.localeCompare(b.date)||(a._t||0)-(b._t||0)||a.id.localeCompare(b.id)).map(r=>{const p=pfx(r.date);M[p]=(M[p]||0)+1;return ['tx',r.id,{nn:p+p2(M[p])}]})}
let nBusy=false;
actions.txNums=async()=>{const W=oldNums();if(!W.length||nBusy||!await ask(T(`رح ينعطى رقم لـ${W.length} حركة قديمة حسب تاريخها، مثل ${W[0][2].nn}. المبالغ والأرصدة ما بتتغيّر.`,`${W.length} older entries get a number from their date, like ${W[0][2].nn}. Amounts do not change.`),T('رقّمهم','Number them'),t('cancel')))return;nBusy=true;toast(T('⏳ عم نرقّم…','⏳ Numbering…'));try{await data.saveAll(W);toast(T(`✓ ${W.length} حركة صار إلها رقم`,`✓ ${W.length} numbered`),{label:t('undo'),fn:async()=>{await data.saveAll(W.map(([k,i])=>[k,i,{nn:''}]));data.redraw()}});data.redraw()}catch(e){toast('⛔ '+(e?.message||e))}finally{nBusy=false}};
/* جدول الحركات: رقم القيد أول عمود، بعده نوع الحركة، والمبلغ والحساب والشخص كل واحد بعموده */
KINDS.tx.num={l:()=>T('رقم القيد','No.'),v:r=>r.nn||''};
KINDS.tx.lead={l:()=>T('الحركة','Move'),v:r=>r.adj?T('⚖️ تسوية جرد','⚖️ Adjustment'):({out:T('💸 صرف','💸 Out'),in:T('💰 قبض','💰 In'),move:T('🔁 تحويل','🔁 Transfer'),ppl:r.dir==='take'?T('🤝 أخذت منه','🤝 Took'):T('🤝 أعطيته','🤝 Gave')}[r.type]||''),
 cols:(C,R)=>{const M=C.filter(c=>c.m),i=C.indexOf(M[0]);if(!M.length)return C;const mt=(n,c,s='')=>s+moneyText({n,c})+' '+c,k=r=>r.type==='in'||(r.type==='ppl'&&r.dir==='take')?'pos':r.type==='move'?'':'neg',sg={pos:'+',neg:'−','':''};
  const A={l:T('المبلغ','Amount'),n:1,m:r=>r.amount,no:1,h:r=>r.amount?`<b class="${k(r)}" dir="ltr">${esc(mt(r.amount.n,r.amount.c,sg[k(r)]))}</b>${r.type==='move'&&r.got?.c?`<br><small dir="ltr">= ${esc(mt(r.got.n,r.got.c))}</small>`:''}`:'',
   foot:L=>['pos','neg'].map(x=>{const S=new Map();for(const r of L)if(r.amount&&k(r)===x)S.set(r.amount.c,(S.get(r.amount.c)||0)+r.amount.n);return [...S].map(([c,n])=>`<span class="${x}">${esc(mt(n,c,sg[x]))}</span>`).join('<br>')}).filter(Boolean).join('<br>')};
  const E=C.slice(0,i).filter(c=>!c.b),Z=C.slice(i).filter(c=>!c.m);return innerWidth<700?[A,...E,...Z]:[...E,A,...Z]}};
KINDS.person.num={l:()=>T('الكود','Code'),v:r=>r.code||''};
setTimeout(()=>{const o=KINDS.tx.head;KINDS.tx.head=(...a)=>{const n=data.list('tx').reduce((n,r)=>n+(!r._del&&!r.nn&&r.date?1:0),0);return (o?o(...a):'')+(n?`<p class="np"><button class="btn" data-act="txNums">🔢 ${T(`رقّم الحركات القديمة (${n})`,`Number older entries (${n})`)}</button></p>`:'')}});
/* بطاقات نفس البنك بلا كشف خاص فيها: ممكن تكون تابعة للرئيسية */
export const loose=a=>credit(a)&&!mainOf(a)&&a.stDay?live().filter(x=>x.id!==a.id&&credit(x)&&!mainOf(x)&&!subsOf(x).length&&!x.stDay&&x.coin===a.coin&&bk(x)===bk(a)):[];
actions.cdSubs=async id=>{const a=A(id),L=loose(a);if(!L.length||!await ask(T(`${L.map(x=>x.name).join('، ')}: كشفهم وسدادهم مع «${a.name}»؟`,`${L.map(x=>x.name).join(', ')}: same statement as "${a.name}"?`),T('نعم، كشف واحد','Yes, one statement'),t('cancel')))return;await data.saveAll(L.map(x=>['acct',x.id,{main:id,rank:'sub'}]));toast(T('✓ صاروا بكشف واحد','✓ One statement now'),{label:t('undo'),fn:async()=>{await data.saveAll(L.map(x=>['acct',x.id,{main:'',rank:'main'}]));data.redraw()}});data.redraw()};
{const o=KINDS.acct.top;KINDS.acct.top=r=>{const L=loose(r);return (L.length?`<p class="info np">💳 ${T('في بطاقات من نفس البنك بلا كشف خاص:','Cards of the same bank without their own statement:')} <b>${esc(L.map(x=>x.name).join('، '))}</b> <button class="btn sm" data-act="cdSubs" data-v="${esc(r.id)}">🔗 ${T('كشفهم واحد مع هالبطاقة','Same statement as this card')}</button></p>`:'')+(o?o(r):'')}}
data.onStart.push(async()=>{const S=new Map(),W=[],M={},all=data.list('tx');for(const r of all.filter(r=>r.nn).sort((a,b)=>(a._t||0)-(b._t||0)||a.id.localeCompare(b.id))){if(!S.has(r.nn)){S.set(r.nn,1);continue}const p=r.nn.replace(/\d+$/,'');M[p]=(M[p]??top1(p,all))+1;W.push(['tx',r.id,{nn:p+p2(M[p])}])}if(W.length)await data.saveAll(W)});
/* ---- الاختيار خطوة خطوة ---- */
const H=new Map(),MW=mv=>[['xfer','🏦',T('بنك / تحويل','Bank transfer')],['card','💳',T('بطاقة','Card')],['cash','💵',T('كاش','Cash')],...(mv?[]:[['chq','🧾',T('شيك','Cheque')],...items('pay').map(r=>['p:'+r.id,'🔹',esc(itemName(r))])]),['cus','💼',T('عهدة','Custody')],['wallet','👛',T('محفظة','Wallet')]],baseW=m=>m==='chq'?'xfer':m?.startsWith('p:')?item(m.slice(2))?.on||'xfer':m,needB=m=>['xfer','card'].includes(baseW(m));
export const inW=(a,m)=>wayOf(a)===baseW(m);
/* طريقة من قائمة المستخدم: بتنحفظ pmx، والشيك pm */
export const pmSet=v=>({pm:v==='chq'?'chq':'',pmx:v?.startsWith('p:')?v.slice(2):''});
const row=(l,h)=>`<div class="apr" role="group" aria-label="${esc(l)}"><small>${esc(l)}</small><div>${h}</div></div>`;
/* h: {key,cc,ccs?,sel,move,pm,st,set,setCc,setPm,draw} */
export function steps(h){
  H.set(h.key,h);const s=h.st;if(s.cc!==h.cc){s.cc=h.cc;s.m=s.b='';s.open=false}
  const a=A(h.sel);if(a&&s.open&&s.m&&!inW(a,s.m)){s.m=s.b='';s.open=false}
  const B=balances(),btn=(k,v,l,on)=>`<button type="button" data-act="apS" data-v="${esc([h.key,k,v].join('~'))}" aria-pressed="${!!on}">${l}</button>`;
  if(a&&!s.open)return `<div class="aps1"><span>${flag(a.country)}<bdi dir="ltr">${esc(line(a))}</bdi>${byOf(a)?` · 👤 ${esc(byOf(a))}`:''}${h.pm==='chq'?' · 🧾 '+T('شيك','Cheque'):h.pm&&!h.move?' · 🔹 '+esc(itemName(item(h.pm.slice(2)))):''}</span><b class="num ${(B.get(a.id)||0)<0?'late':''}" dir="ltr">${esc(mt(B.get(a.id)||0,a.coin))}</b>${btn('open','1',T('غيّر','Change'))}</div>`;
  const L=live().filter(x=>(x.country||'')===h.cc),W=MW(h.move).filter(m=>L.some(x=>inW(x,m[0]))),m=s.m||(a&&L.includes(a)?(h.pm&&!h.move&&inW(a,h.pm)?h.pm:wayOf(a)):W.length===1?W[0][0]:''),C=L.filter(x=>m&&inW(x,m)),BK=new Map();for(const x of C)BK.set(bKey(x),x);
  const b=needB(m)?s.b||(a&&C.includes(a)?bKey(a):BK.size===1?[...BK.keys()][0]:''):'',Z=needB(m)?C.filter(x=>bKey(x)===b):C;let o='';
  if(h.ccs?.length>1)o+=row(T('الدولة','Country'),h.ccs.map(c=>btn('cc',c,flag(c)+esc(cN(c)),c===h.cc)).join(''));
  if(!L.length)return o+`<p class="mut">${T('ما في حسابات بهالدولة.','No accounts in this country.')}</p>`;
  o+=row(T('الطريقة','Method'),W.map(x=>btn('m',x[0],x[1]+' '+x[2],x[0]===m)).join(''));
  if(needB(m)&&BK.size)o+=row(T('البنك','Bank'),[...BK].sort((x,y)=>bankOf(x[1]).localeCompare(bankOf(y[1]))).map(([k,x])=>btn('b',k,`<span dir="auto">${esc(bankOf(x))}</span>`,k===b)).join(''));
  if(Z.length)o+=`<div class="apr" role="group" aria-label="${T('الحساب','Account')}"><small>${T('الحساب','Account')}</small><div class="apa">${nest(Z).map(x=>{const n=B.get(x.id)||0;return btn('a',x.id,`<span><b dir="auto">${mainOf(x)?T('↲ ','↳ '):''}${esc(cashName(x))}</b>${byOf(x)?`<small dir="auto">👤 ${esc(byOf(x))}</small>`:''}<small dir="ltr">${esc([abbr(x),x.coin,dig(x)].filter(Boolean).join(' · '))}</small></span><b class="num ${n<0?'late':''}" dir="ltr">${bDef(bk(x))===x.id?'⭐ ':''}${esc(mt(n,x.coin))}</b>`,x.id===h.sel)}).join('')}</div></div>`;
  return `<div class="apx">${o}</div>`;
}
actions.apS=v=>{
  const [key,k,...r]=v.split('~'),x=r.join('~'),h=H.get(key);if(!h)return;const s=h.st;
  if(k==='open'){s.open=true;h.draw()}
  else if(k==='cc'){s.open=true;h.setCc(x);s.cc=x;s.m=s.b='';s.open=true;h.draw()}
  else if(k==='a'){s.open=false;s.m=s.b='';h.set(x)}
  else{
    if(k==='m'){h.setPm(x==='chq'||x.startsWith('p:')?x:'');s.m=x;s.b=''}else s.b=x;
    const m=s.m||(A(h.sel)?wayOf(A(h.sel)):'xfer');s.m=m;const C=live().filter(a=>(a.country||'')===h.cc&&inW(a,m)),K=[...new Set(C.map(bKey))];if(needB(m)&&!s.b&&K.length===1)s.b=K[0];
    const Z=needB(m)?C.filter(a=>s.b&&bKey(a)===s.b):C,one=Z.length===1?Z[0]:k==='b'||needB(m)&&s.b?Z.find(a=>bDef(bk(a))===a.id):null;
    if(one){s.open=false;s.m=s.b='';h.set(one.id)}else{s.open=true;h.set('')}
  }
  const e=document.querySelector(`[data-ap="${CSS.escape(key)}"]`);(e?.querySelector('.apr:last-child button[aria-pressed=true],.apr:last-child button')||e?.querySelector('button'))?.focus({preventScroll:true});
};
/* بشاشات الإدخال العادية */
STEP.html=(S,f)=>{S.ap||={};const mv=S.kind==='tx'&&S.raw.type==='move',key='f:'+f,rm=S.kind==='remit';
  return steps({key,cc:ccFor(S,f),...(rm?{ccs:countries()}:{}),sel:S.raw[f],move:mv||S.kind!=='tx'&&S.kind!=='jd',pm:S.raw.pm||(S.raw.pmx?'p:'+S.raw.pmx:''),st:S.ap[f]||={},set:v=>{if(!v&&!S.ccNoDef){S.ccNoDef=true;S.ccMan=true}putField(f,v)},setCc:c=>{if(rm)putField(f==='toAcc'?'toCc':'fromCc',c)},setPm:v=>{const P=pmSet(v);for(const k in P)if(k in S.raw&&(S.raw[k]||'')!==P[k])putField(k,P[k])},draw:()=>STEP.paint(S)})};
/* وصف العملية بين حسابين، من نوعهم */
export const moveName=(a,b)=>{const x=A(a),y=A(b);if(!x||!y)return '';const p=wayOf(x),q=wayOf(y);return q==='card'&&y.sub!=='prepaid'?'💳 '+T('سداد بطاقة','Card payment'):q==='card'?'💳 '+T('تعبئة بطاقة','Card top-up'):p!=='cash'&&q==='cash'?'🏧 '+T('سحب كاش','Cash withdrawal'):p==='cash'&&q==='xfer'?'🏦 '+T('إيداع بالبنك','Bank deposit'):p==='cash'&&q==='cash'?'💱 '+T('صرف عملة','Cash exchange'):'🔁 '+T('تحويل بين حساباتي','Transfer between my accounts')};
/* صندوق الدولة: سحب، إيداع، صرف، قبض */
actions.bxGo=v=>{const [k,c,b]=v.split(':'),L=live().filter(a=>a.type==='cash'&&!a.owner&&(b?boxOf(a)===b:(a.country||'')===c)),id=L.length===1?L[0].id:'',coin=L[0]?.coin||HOME[c]||'AED';prefill('tx',{type:k==='out'||k==='in'?k:'move',[k==='out'||k==='dep'?'from':'to']:id,amount:{a:'',c:coin}},c,'#/accounts/box'+(b?'/'+b:''))};
/* ---- الحوالات: الحساب الحقيقي بيعبّي الباقي، وتسجيلها حركة بكبسة (القديمة ما بتنخصم لحالها) ---- */
{const o=KINDS.remit.onSet;KINDS.remit.onSet=(f,v,raw)=>{
  const a=(f==='fromAcc'||f==='toAcc')&&A(v);if(a){const to=f==='toAcc',P={[to?'toCc':'fromCc']:a.country||'',[to?'toBank':'fromBank']:a.bank||a.name||''};for(const m of to?['got']:['sent','fee'])if(raw[m].c!==a.coin)P[m]={...raw[m],c:a.coin};return P}
  const P=o?.(f,v,raw)||{},x=f==='fromCc'?'fromAcc':f==='toCc'?'toAcc':'';if(x&&raw[x]&&(A(raw[x])?.country||'')!==v)P[x]='';return Object.keys(P).length?P:null}}
const rmTx=r=>r.mv&&data.get('tx',r.mv)&&!data.get('tx',r.mv)._del;
{const o=KINDS.remit.top;KINDS.remit.top=r=>{const a=A(r.fromAcc),b=A(r.toAcc);return (o?o(r):'')+(!a||r.status==='void'?'':rmTx(r)?`<p class="info">✓ ${T('مسجّلة بالحسابات.','Recorded in the accounts.')} <a href="${KINDS.tx.home}/${esc(r.mv)}">${T('افتح الحركة','Open the move')}</a></p>`:`<section class="panel"><p>${T('هالحوالة لسا ما انخصمت من رصيد','Not yet taken from the balance of')} <b><bdi>${esc(line(a))}</bdi></b> (<bdi>${esc(mt(own(a),a.coin))}</bdi>)${b?` ${T('ولا انضافت لـ','nor added to')} <b><bdi>${esc(line(b))}</bdi></b>`:''}.</p><p class="np"><button class="btn p" data-act="rmPost" data-v="${esc(r.id)}">💸 ${T('سجّلها بالحسابات','Record in accounts')}</button></p></section>`)}}
let rmBusy=false;
actions.rmPost=async id=>{const r=data.get('remit',id),a=A(r?.fromAcc),b=A(r?.toAcc);if(!a||rmTx(r)||rmBusy)return;
  if(!r.sent?.n||r.sent.c!==a.coin||r.fee?.n&&r.fee.c!==a.coin)return toast(T(`المبلغ والعمولة لازم يكونوا بعملة الحساب ${a.coin}.`,`Amount and fee must be in ${a.coin}.`));
  if(b&&b.coin!==a.coin&&(!r.got?.n||r.got.c!==b.coin))return toast(T(`اكتب المبلغ المستلم بـ${b.coin}.`,`Enter the amount received in ${b.coin}.`));
  if(isShut(r.date))return toast(t('mLocked'));
  const fee=r.fee?.n||0,ln=n=>mt(n,a.coin);if(!await ask(T(`رح ينخصم ${ln(r.sent.n+fee)} من ${line(a)}`,`${ln(r.sent.n+fee)} will leave ${line(a)}`)+(b?T(` وينضاف ${mt(r.got?.n||r.sent.n,b.coin)} لـ ${line(b)}`,` and ${mt(r.got?.n||r.sent.n,b.coin)} goes to ${line(b)}`):'')+'. '+T('إذا الحوالة مسجّلة قبل بالحركات، لا تسجّلها مرة ثانية.','If it is already in your moves, do not record it again.'),T('سجّلها','Record'),t('cancel')))return;
  if(rmBusy)return;rmBusy=true;try{const x=newId(),y=newId(),memo=['📨 '+T('حوالة','Remittance'),r.toWho,r.ref].filter(Boolean).join(' · '),W=[['tx',x,b?{type:'move',date:r.date,from:a.id,to:b.id,amount:r.sent,...(r.got?.n&&b.coin!==a.coin||r.got?.n&&r.got.n!==r.sent.n?{got:r.got}:{}),memo}:{type:'out',date:r.date,from:a.id,amount:r.sent,memo}],...(fee?[['tx',y,{type:'out',date:r.date,from:a.id,amount:r.fee,memo:T('عمولة ','Fee: ')+memo}]]:[]),['remit',id,{mv:x}]];
    await data.saveAll(W);toast(T('✓ انسجلت بالحسابات','✓ Recorded'),{label:t('undo'),fn:async()=>{await data.saveAll([['tx',x,{_del:true}],...(fee?[['tx',y,{_del:true}]]:[]),['remit',id,{mv:''}]]);data.redraw()}});data.redraw()}finally{rmBusy=false}};
export {countries};
