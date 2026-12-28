/* الحسابات والحركات: دفتر واحد. كل حركة بتأثر على حساب أو حسابين، والرصيد بينحسب من الحركات. */
import {boxInfo,boxOf,cashName} from './boxes.js';
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,showField,dateText,decimals} from './fields.js';
import {t,pick} from './i18n.js';
import {esc,norm,actions,viewOf} from './ui.js';
import {convert} from './fx.js';
import {OLD} from './templates.js';
const A=id=>data.get('acct',id),iso=s=>'⁨'+s+'⁩';
/* أثر الحركة: [[حساب، مبلغ بعملة الحساب]] */
export function effect(r){
  if(!r||r._del||!r.amount)return [];const n=r.amount.n,got=r.got?r.got.n:n;
  if(r.type==='out')return r.from?[[r.from,-n]]:[];
  if(r.type==='in')return r.to?[[r.to,n]]:[];
  if(r.type==='move')return [[r.from,-n],[r.to,got]].filter(x=>x[0]);
  if(r.type==='ppl'&&r.moved)return r.dir==='give'?(r.from?[[r.from,-n]]:[]):(r.to?[[r.to,n]]:[]);
  return [];
}
export function balances(skip){
  const M=new Map();for(const a of data.list('acct'))M.set(a.id,a.open?.n||0);
  for(const r of data.list('tx'))if(r.id!==skip)for(const [id,n] of effect(r))if(M.has(id))M.set(id,M.get(id)+n);
  return M;
}
export const balText=(id,n)=>{const a=A(id);return a?moneyText({n,c:a.coin})+' '+a.coin:''};
/* جهات الضمان والتقاعد: مدّخرات، مش «إلك عند الناس» (بيعبّيها lgss.js) */
export const SAVING={ids:()=>new Set()};
/* رصيد الشخص: موجب = إلي عنده، سالب = إله عندي. لكل عملة لحالها */
/* حساب البناء للشخص: supbal بيعبّيها. tx = حركات محسوبة بحساب البناء، bal = الباقي إله بالشيكل (قروش)، has = إله حساب بناء */
export const BLD={tx:()=>new Set(),bal:()=>0,has:()=>false,acct:()=>false};
export function personBal(pid,skip){
  const M=new Map();for(const r of data.list('tx'))if(r.person===pid&&r.type==='ppl'&&r.amount&&!skip?.has(r.id)){const c=r.amount.c;M.set(c,(M.get(c)||0)+(r.dir==='give'?1:-1)*r.amount.n)}
  return [...M].filter(x=>x[1]);
}
/* الرصيد بلا حساب البناء: دفعات البناء برّا، والدفعة اللي لسا مش مربوطة بكشف المعلم سلفة عليه */
export function privBal(pid){if(data.get('person',pid)?.recOnly)return [];if(!BLD.has(pid))return personBal(pid);const W=BLD.tx(pid),M=new Map(personBal(pid,W));
  if(BLD.acct(pid))for(const r of data.list('tx'))if(r.who===pid&&(r.type==='out'||r.type==='in')&&r.amount&&!W.has(r.id)){const c=r.amount.c;M.set(c,(M.get(c)||0)+(r.type==='out'?1:-1)*r.amount.n)}
  return [...M].filter(x=>x[1])}
/* الرصيد الموحّد: الخاص ناقص الباقي إله بالبناء */
export function netBal(pid){const b=BLD.has(pid)?BLD.bal(pid):0,L=privBal(pid);if(!b)return L;const M=new Map(L);M.set('ILS',(M.get('ILS')||0)-b);return [...M].filter(x=>x[1])}
/* الشهر المقفول (روتين الشهر) */
export const isShut=d=>{const r=data.list('lgcy').find(r=>r.name==='o:mLock');if(!r||!d)return false;const m=/\d{4}-\d\d/.exec(r.json||'');return !!m&&d.slice(0,7)<=m[0]};
/* القفل على كل سجل فيه مصاري بتاريخ: الحركات، البناء، المحل، الخزنة */
export const SHUTS=new Set(['tx','cost','vbill','landp','shop','smove']);
/* السجل بشهر مقفول؟ بتاريخه المحفوظ، أو بالتاريخ اللي رح يصير */
export const recShut=(k,id,f)=>SHUTS.has(k)&&(isShut((data.get(k,id)||data.deleted(k).find(r=>r.id===id))?.date)||isShut(f?.date));
/* أخطاء ما بيمسكها نوع الحقل. id = الحركة اللي عم تتعدّل */
export function checkTx(kind,v,id){
  const e={};
  if(kind==='acct'&&v.open&&v.coin&&v.open.c!==v.coin)e.open='coinMismatch';
  if(recShut(kind,id,v))e.date='mLocked';
  if(kind!=='tx'||!v.amount)return e;
  const fit=(f,m)=>{const a=v[f]&&A(v[f]);if(a&&m&&m.c!==a.coin)e[f]='coinMismatch'};
  if(v.amount.n<=0)e.amount='mustPositive';
  if(v.type==='move'){if(v.from&&v.from===v.to)e.to='sameAcct';fit('from',v.amount);if(v.got)fit('to',v.got);else{const a=v.to&&A(v.to);if(a&&a.coin!==v.amount.c)e.got='needGot'}}
  else{fit('from',v.amount);fit('to',v.amount)}
  return e;
}
/* جملة التأكيد قبل الحفظ: الرصيد قبل وبعد */
export function confirmTx(v,id){
  const B=balances(id),L=effect({...v,_del:false}).map(([a,n])=>{const b=B.get(a)||0;return t('txBal',{x:iso(titleOf('acct',A(a))),b:iso(balText(a,b)),c:iso(balText(a,b+n))})});
  if(v.type==='ppl'&&v.person){const p=iso(titleOf('person',data.get('person',v.person))),m=iso(moneyText(v.amount)+' '+v.amount.c);L.unshift(t(v.dir==='give'?'txOwesMe':'txIOwe',{x:p,m}))}
  return L.length?L.join('\n'):'';
}
const NAME={out:'💸',in:'💰',move:'🔁',ppl:'🤝'};
KINDS.tx.name=r=>{const F=KINDS.tx.sections[0].f,ty=F.type.o.find(o=>o[0]===r.type);const who=r.type==='ppl'&&r.person?titleOf('person',data.get('person',r.person)):r.adj?titleOf('acct',A(r.from||r.to)):r.type==='move'?[r.from,r.to].map(x=>x?titleOf('acct',A(x)):'?').join(' → '):[r.item?showField(F.item,r.item):'',r.who?titleOf('person',data.get('person',r.who)):'',r.memo?cleanMemo(r.memo).slice(0,60):''].filter(Boolean).join(' · ');return (r.adj?'⚖️ '+t('txAdj'):NAME[r.type]||'')+' '+(r.amount?moneyText(r.amount)+' '+r.amount.c:'')+(who?' · '+who:ty?' · '+pick(ty[1]):'')};
/* العملة بتمشي مع الحساب المختار */
KINDS.tx.onSet=(f,v,raw)=>{const a=(f==='from'||f==='to')&&v&&A(v);if(!a)return null;if(f==='to'&&raw.type==='move')return raw.got?.a||raw.amount.c===a.coin?null:{got:{...raw.got,c:a.coin}};return raw.amount.a&&raw.amount.c!==a.coin&&f==='to'&&raw.from?null:{amount:{...raw.amount,c:a.coin}}};
/* القيد المؤقت والدفعة المتكررة: العملة بتمشي مع الحساب كمان */
for(const k of ['jd','recur'])KINDS[k].onSet=(f,v,raw)=>{const a=f==='acct'&&v&&A(v);return a&&a.coin&&raw.amount.c!==a.coin?{amount:{...raw.amount,c:a.coin}}:null};
/* تصليح 1.10.0: البيان اللي انكرر بالاستيراد (نفس القطعة مرات ورا بعض) بيرجع مرة وحدة */
export const cleanMemo=m=>{const P=String(m).split(' · '),out=[];for(const p of P)if(!out.includes(p))out.push(p);return out.join(' · ')};
data.onStart.push(async()=>{const L=data.list('tx').filter(r=>r.oid&&r.memo&&cleanMemo(r.memo)!==r.memo);if(L.length)await data.saveAll(L.map(r=>['tx',r.id,{memo:cleanMemo(r.memo)}]))});
/* اسم الحساب مع علم دولته بكل مكان */
export const flag=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ':'';
/* البطاقة بيطلع جنب اسمها آخر 4 أرقام، عشان تتميّز عن غيرها. إذا الرقم مكتوب بالاسم ما بيتكرر */
export const isCard=r=>r.type==='card'||r.sub==='credit'||r.sub==='prepaid'||OLD.cardW.test(r.name||'');
export const last4=r=>{if(!isCard(r))return '';const d=String(r.no||'').replace(/\D/g,'').slice(-4);return d.length===4&&!String(r.name||'').includes(d)?d:''};
KINDS.acct.name=r=>{const d=last4(r);return flag(r.country)+cashName(r)+(d?' ('+d+')':'')};
/* مجموع كل بنك وكل دولة بعملة البلد (فكرة المستخدم، الدراسة 34) */
export const HOME={AE:'AED',JO:'JOD',PS:'ILS',KW:'KWD',SA:'SAR',QA:'QAR',BH:'BHD',OM:'OMR',EG:'EGP',US:'USD',TR:'TRY',GB:'GBP',LB:'USD',SY:'SYP',IQ:'IQD'};
const TY=[['bank','🏦','tBanks'],['card','💳','tCards'],['cash','💵','tCash'],['cus','💼','tCus'],['wallet','👛','tWallet']],tyOf=a=>a.type||'bank';
/* المجموع: دولة ← بنك (أو صنف) ← حسابات؛ ty بيفلتر النوع، ومع الفلتر البطاقات بتتجمّع حسب بنكها */
export function totals(ty){
  const B=balances(),C=new Map();
  for(const a of data.list('acct')){if(a._arc||a._del||(ty&&tyOf(a)!==ty))continue;const cc=a.country||'',x=tyOf(a),T=TY.find(y=>y[0]===x);
    const k=a.owner?'🤝 '+t('tTrust'):x==='cash'?'💵 '+boxInfo(boxOf(a)).name:ty?(x==='bank'||x==='card'?a.bank||a.name||'?':a.name||'?'):x==='bank'?a.bank||a.name||'?':T?T[1]+' '+t(T[2]):'?';
    (C.get(cc)||C.set(cc,new Map()).get(cc)).set(k,[...((C.get(cc).get(k))||[]),a])}
  return [...C].map(([cc,banks])=>{const cur=HOME[cc]||[...banks.values()].flat()[0].coin;let miss=false;
    const L=[...banks].map(([bank,A])=>{let n=0;for(const a of A){const v=convert(B.get(a.id)||0,a.coin,cur);if(v===null)miss=true;else n+=v}return {bank,n,trust:A.every(a=>a.owner),A:A.map(a=>({a,b:B.get(a.id)||0})).sort((x,y)=>y.b-x.b)}}).sort((x,y)=>y.n-x.n);
    return {cc,cur,n:L.reduce((t,x)=>t+(x.trust?0:x.n),0),L,miss}}).sort((x,y)=>y.L.length-x.L.length);
}
const mt=(n,c)=>moneyText({n,c})+' '+c,ccName=cc=>cc?new Intl.DisplayNames(document.documentElement.lang||'ar',{type:'region'}).of(cc):'—';
const TS={cc:localStorage.getItem('j1.totcc')||'',ty:localStorage.getItem('j1.totty')||''};
viewOf(()=>TS.ty,v=>{TS.ty=v;v?localStorage.setItem('j1.totty',v):localStorage.removeItem('j1.totty')},'');
export const here=()=>TS.cc;
KINDS.acct.head=()=>{const all=totals('');if(!all.length)return '';
  if(!all.some(x=>x.cc===TS.cc))TS.cc=all[0].cc;
  const here=data.list('acct').filter(a=>!a._arc&&!a._del&&(a.country||'')===TS.cc),tys=TY.filter(y=>here.some(a=>tyOf(a)===y[0]));if(TS.ty&&!tys.some(y=>y[0]===TS.ty))TS.ty='';
  const x=totals(TS.ty).find(y=>y.cc===TS.cc)||{n:0,L:[],cur:HOME[TS.cc]||''};
  return `<section class="panel tots"><h2>🧮 ${t('totTitle')}</h2>
  <div class="row wrap totb">${all.map(y=>`<button class="btn sm ${y.cc===TS.cc?'p':''}" data-act="totCc" data-v="${esc(y.cc)}">${flag(y.cc)}${esc(ccName(y.cc))}</button>`).join('')}</div>
  <div class="row wrap totb">${[['','🧾','totAll'],...tys].map(y=>`<button class="btn sm ${y[0]===TS.ty?'p':''}" data-act="totTy" data-v="${y[0]}">${y[1]} ${t(y[2])}</button>`).join('')}</div>
  <div class="row sp tsum"><b>${flag(TS.cc)}${esc(ccName(TS.cc))}</b><span class="num ${x.n<0?'late':''}" dir="ltr">${esc(mt(x.n,x.cur))}</span></div>
  ${(localStorage.getItem('j1.view.acct')||'who')==='who'?'':x.L.map(b=>`<details class="tbk"><summary><span>${/^\p{Extended_Pictographic}/u.test(b.bank)?'':(KINDS.acct.pic?.(b.A[0].a)||'🏦')+' '}${esc(b.bank)} <small class="mut">(${b.A.length})</small></span><span class="num ${b.n<0?'late':''}" dir="ltr">${b.trust?'('+esc(mt(b.n,x.cur))+')':esc(mt(b.n,x.cur))}</span></summary>${b.trust?`<p class="mut">${t('trustNote')}</p>`:''}<ul>${b.A.map(({a,b:n})=>`<li><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(cashName(a))}${last4(a)?` <bdi class="l4">•••• ${last4(a)}</bdi>`:''}</a>${isCard(a)&&!/\d{4}/.test(String(a.no||'')+(a.name||''))?` <a class="l4n np" href="${KINDS.acct.home}/${esc(a.id)}/edit">＋ ${t('addNo')}</a>`:''}<span class="num ${n<0?'late':''}" dir="ltr">${esc(mt(n,a.coin))}</span></li>`).join('')}</ul></details>`).join('')}
  ${x.miss?`<p class="mut">⚠ ${t('totNoRate')}</p>`:''}<p class="mut">${t('totNote')}</p></section>`};
actions.totCc=v=>{TS.cc=v;TS.ty='';localStorage.setItem('j1.totcc',v);localStorage.removeItem('j1.totty');data.redraw()};
actions.totTy=v=>{TS.ty=v;localStorage.setItem('j1.totty',v);data.redraw()};
/* الوديعة: قيمتها مبلغها، وتنبيه قبل الاستحقاق بشهر */
const daysTo=d=>d?Math.round((Date.parse(d)-Date.parse(new Date().toISOString().slice(0,10)))/864e5):null;
KINDS.dep.badge=r=>{const n=daysTo(r.end);return (r.amount?moneyText(r.amount)+' '+r.amount.c:'')+(n!=null&&n>=0&&n<=30?' · ⏰ '+t('depSoon',{n}):n!=null&&n<0?' · '+t('depDone'):'')};
KINDS.dep.head=()=>{const L=data.list('dep').filter(r=>!r._arc&&daysTo(r.end)!=null&&daysTo(r.end)>=0&&daysTo(r.end)<=30);return L.length?`<p class="info warnbox">⏰ ${t('depSoonN',{n:L.length})}</p>`:''};
KINDS.dep.top=r=>{if(!r.amount||!+r.rate||!r.start||!r.end)return '';const y=(Date.parse(r.end)-Date.parse(r.start))/(365*864e5),n=Math.round(r.amount.n*(+r.rate)/100*y);return `<section class="panel"><h2>💰 ${t('depInt')}: <span class="num" dir="ltr">${esc(moneyText({n,c:r.amount.c})+' '+r.amount.c)}</span></h2><p class="mut">${t('depIntNote')}</p></section>`};
/* سعر السهم رقم كامل الدقة (قديماً كان {n,c} مقرّب لخانتين) */
export const stockCoin=r=>r.coin||r.price?.c||'AED';
export const stockVal=r=>{const c=stockCoin(r),p=typeof r.price==='object'?(r.price?.n||0)/10**decimals(c):+r.price||0;return Math.round(p*(+r.shares||0)*10**decimals(c))};
KINDS.stock.badge=r=>+r.shares?moneyText({n:stockVal(r),c:stockCoin(r)})+' '+stockCoin(r):'';
KINDS.stock.head=()=>{const M=new Map();for(const r of data.list('stock'))if(!r._arc)M.set(stockCoin(r),(M.get(stockCoin(r))||0)+stockVal(r));return M.size?`<section class="panel"><h2>📊 ${t('stkTotal')}: ${[...M].map(([c,n])=>`<span class="num" dir="ltr">${esc(moneyText({n,c})+' '+c)}</span>`).join(' · ')}</h2></section>`:''};
KINDS.acct.badge=r=>balText(r.id,balances().get(r.id)||0);
const dirOf=(r,id)=>{const n=id&&effect(r).filter(e=>e[0]===id).reduce((s,e)=>s+e[1],0);return n?`<span class="dio ${n>0?'pos':'neg'}">${n>0?'↓ '+t('dIn'):'↑ '+t('dOut')}</span> · `:''};
const txList=(L,id)=>L.length?`<ul class="recs">${L.slice(0,30).map(r=>`<li><a href="${KINDS.tx.home}/${esc(r.id)}"><span class="ic">${NAME[r.type]||'💸'}</span><span class="tx"><b>${esc(titleOf('tx',r))}</b><small>${dirOf(r,id)}${r.nn?`<bdi>${esc(r.nn)}</bdi> · `:''}${esc(dateText(r.date))}${r.memo?' · '+esc(r.memo.slice(0,60)):''}</small></span></a></li>`).join('')}</ul>`:`<p class="none">${t('noTx')}</p>`;
const byDate=(a,b)=>String(b.date).localeCompare(String(a.date))||b._t-a._t;
export const ACX={part:()=>''};
KINDS.acct.top=r=>{const n=balances().get(r.id)||0,L=data.list('tx').filter(x=>effect(x).some(e=>e[0]===r.id)).sort(byDate);
  return `<section class="panel"><h2>💰 ${t('balNow')}: <span class="num ${n<0?'late':''}" dir="ltr">${esc(balText(r.id,n))}</span></h2>${ACX.part(r)}<div class="row start"><a class="btn p" href="${KINDS.tx.home}/new">＋ ${t('newX',{x:pick(KINDS.tx.one)})}</a></div>${txList(L,r.id)}</section>`};
KINDS.person.top=r=>{const B=personBal(r.id),L=data.list('tx').filter(x=>x.person===r.id).sort(byDate);if(!L.length)return '';
  return `<section class="panel"><h2>🤝 ${t('pBal')}</h2>${BLD.has(r.id)?`<p class="mut">🧱 ${t('bldTop')}</p>`:B.length?B.map(([c,n])=>`<p><b>${t(n>0?'pOwesMe':'pIOwe')}</b> <span class="num" dir="ltr">${esc(moneyText({n:Math.abs(n),c})+' '+c)}</span></p>`).join(''):`<p class="mut">${t('pEven')}</p>`}${txList(L)}</section>`};
/* أزرار الدولة والنوع بالمجموع هي نفسها فلتر القائمة تحت (بلا تكرار) */
KINDS.acct.noTags=true;KINDS.acct.only=a=>!TS.cc||(a.country||'')===TS.cc&&(!TS.ty||tyOf(a)===TS.ty);

KINDS.tx.cols=['nn','date','type','from','to','item','person'];KINDS.acct.cols=['country','type','bank','coin','holder'];

/* الحوالات: بنوك كل دولة من حساباتك، والعملة بتيجي من الدولة أو من حسابات البنك */
export function banksIn(cc){const M=new Map();for(const a of data.list('acct')){if(a._del||a._arc||!['bank','card',undefined,''].includes(a.type))continue;if(cc&&a.country!==cc)continue;const v=String(a.bank||a.name||'').trim();if(!v)continue;const k=(a.country||'')+'|'+norm(v),o=M.get(k)||M.set(k,{v,cc:a.country||'',coins:new Set(),n:0}).get(k);o.n++;if(a.coin)o.coins.add(a.coin)}
  return [...M.values()].sort((a,b)=>a.cc.localeCompare(b.cc)||b.n-a.n||a.v.localeCompare(b.v))}
KINDS.remit.onSet=(f,v,raw)=>{const to=/^to(Cc|Bank)$/.test(f);if(!to&&!/^from(Cc|Bank)$/.test(f)||!v)return null;
  const [C,B,m]=to?['toCc','toBank','got']:['fromCc','fromBank','sent'],P={};let coin='';
  if(f===C){coin=HOME[v];if(raw[B]){const L=banksIn().filter(b=>norm(b.v)===norm(raw[B]));if(L.length&&!L.some(b=>b.cc===v))P[B]=''}}
  else{const L=banksIn(raw[C]).filter(b=>norm(b.v)===norm(v));if(L.length!==1)return null;if(!raw[C]&&L[0].cc)P[C]=L[0].cc;coin=L[0].coins.size===1?[...L[0].coins][0]:HOME[L[0].cc]}
  if(coin)for(const x of to?[m]:[m,'fee'])if(!raw[x]?.a&&raw[x]?.c!==coin)P[x]={...raw[x],c:coin};return P};
