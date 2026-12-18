/* الأملاك: العقارات وعقود الإيجار والسيارات (المرحلة 3) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,toast,ask,actions} from './ui.js';
import {newId} from './crypto.js';
const days=d=>d?Math.round((Date.parse(d)-Date.parse(today()))/864e5):null;
const mt=m=>m?.c?moneyText(m)+' '+m.c:'';
export const addMonths=(d,n)=>{const [y,m,x]=d.split('-').map(Number),e=new Date(Date.UTC(y,m-1+n,1)),last=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth()+1,0)).getUTCDate();return e.toISOString().slice(0,8)+String(Math.min(x,last)).padStart(2,'0')};
/* ---- العقد ---- */
KINDS.lease.name=r=>[titleOf('prop',data.get('prop',r.prop)),r.unit,titleOf('person',data.get('person',r.tenant))].filter(Boolean).join(' · ')||'?';
export function leaseState(r){if(r.status==='off')return '';const n=days(r.end);if(n!=null&&n<0)return 'ended';if(r.paid&&r.paid<today()||!r.paid&&r.start&&r.start<=today())return 'due';if(n!=null&&n<=30)return 'ends';return ''}
KINDS.lease.badge=r=>{const s=leaseState(r);return [r.rent?mt(r.rent):'',s==='due'?'⏰ '+t('lsDue'):s==='ends'?'⏳ '+t('lsEnds',{n:days(r.end)}):s==='ended'?t('lsEnded'):''].filter(Boolean).join(' · ')};
KINDS.lease.head=()=>{const n=data.list('lease').filter(r=>!r._arc&&leaseState(r)&&leaseState(r)!=='ended').length;return n?`<p class="info warnbox">⏰ ${t('lsDueN',{n})}</p>`:''};
const payList=L=>L.length?`<ul class="plain">${L.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> <span class="num" dir="ltr">${esc(mt(x.amount))}</span></li>`).join('')}</ul>`:`<p class="mut">${t('lsNoPay')}</p>`;
KINDS.lease.top=r=>{const P=data.list('tx').filter(x=>x.lease===r.id&&!x._del);return `<section class="panel"><h2>💰 ${t('lsPays')} (${P.length})</h2>${r.status!=='off'?`<p class="np"><button class="btn p" data-act="leasePay" data-v="${esc(r.id)}">💰 ${t('lsPay')}</button> <button class="btn" data-act="leaseRenew" data-v="${esc(r.id)}">🔁 ${t('lsRenew')}</button></p>`:''}${payList(P)}</section>${years(r)}`};
/* سلسلة العقود: كل تجديد عقد جديد مربوط باللي قبله، والقديم بيضل بأوراقه ودفعاته */
function years(r){const A=[],seen=new Set();let x=r;const nx=i=>data.list('lease').find(l=>!l._del&&l.prev===i&&!seen.has(l.id));while(nx(x.id)&&A.length<60){seen.add(x.id);x=nx(x.id);A.push(0)}seen.clear();const C=[];while(x&&!seen.has(x.id)){seen.add(x.id);C.push(x);x=x.prev&&data.get('lease',x.prev)}
  return C.length<2?'':`<section class="panel"><h2>🗂️ ${t('lsYears')} (${C.length})</h2><table class="stmt"><thead><tr><th>${t('lsFromTo')}</th><th class="num">${t('lsRent')}</th><th>📎</th></tr></thead><tbody>${C.map(l=>`<tr><td><a href="${KINDS.lease.home}/${esc(l.id)}">${esc([l.start&&dateText(l.start),l.end&&dateText(l.end)].filter(Boolean).join(' – ')||'?')}</a>${l.id===r.id?' ◀':''}</td><td class="num" dir="ltr">${esc(mt(l.rent))}</td><td>${l.files?.length||''}</td></tr>`).join('')}</tbody></table></section>`}
actions.leaseRenew=async v=>{const r=data.get('lease',v);if(!r||r.status==='off')return;if(!await ask(t('lsRenewAsk'),'🔁 '+t('lsRenew'),t('cancel')))return;
  const day=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10),start=r.end?day(r.end,1):today(),len=r.start&&r.end?Math.max(1,Math.round((Date.parse(r.end)-Date.parse(r.start))/2629800000)):12,id=newId(),o={};
  for(const f of ['prop','unit','tenant','area','use','rent','every','acct','deposit'])if(r[f]!==undefined&&r[f]!=='')o[f]=r[f];
  await data.saveAll([['lease',id,{...o,status:'on',start,end:day(addMonths(start,len),-1),prev:r.id}],['lease',r.id,{status:'off'}]]);toast(t('lsRenewed'));location.hash=KINDS.lease.home+'/'+id+'/edit'};
actions.leasePay=async v=>{const r=data.get('lease',v);if(!r)return;if(!r.acct||!data.get('acct',r.acct)){toast(t('lsNoAcct'));return}
  const d=addMonths(r.paid||r.start||today(),+r.every||12);
  if(!await ask(t('lsPayAsk',{x:mt(r.rent),a:titleOf('acct',data.get('acct',r.acct)),d:dateText(d)}),'💰 '+t('lsPay'),t('cancel')))return;
  await data.saveAll([['tx',newId(),{type:'in',date:today(),amount:{...r.rent},to:r.acct,lease:r.id,...(r.tenant?{who:r.tenant}:{}),memo:t('lsPayMemo',{x:KINDS.lease.name(r)})}],['lease',r.id,{paid:d}]]);toast(t('saved'));data.redraw()};
/* ---- العقار ---- */
/* آخر تقييم بتاريخه بيغلب على القيمة المكتوبة */
export const propVals=id=>data.list('pval').filter(x=>x.prop===id&&!x._del&&x.amount).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
export const propVal=r=>propVals(r.id)[0]?.amount||r.value;
KINDS.pval.name=r=>[titleOf('prop',data.get('prop',r.prop)),r.date?dateText(r.date):''].filter(Boolean).join(' · ')||'?';KINDS.pval.badge=r=>mt(r.amount);
KINDS.prop.badge=r=>mt(propVal(r));
const num2=n=>(+n).toLocaleString('en-US',{maximumFractionDigits:2});
const sumC=L=>{const M=new Map();for(const x of L)if(x.amount)M.set(x.amount.c,(M.get(x.amount.c)||0)+x.amount.n);return [...M].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · ')||'—'};
/* القيمة والدخل والمصاريف لكل عقار: من نفس حركات اليومية المربوطة فيه، فما بينسجّل إشي مرتين */
function propMoney(r){const V=propVals(r.id),L=new Set(data.list('lease').filter(l=>l.prop===r.id).map(l=>l.id)),X=data.list('tx').filter(x=>!x._del&&(x.prop===r.id||L.has(x.lease))),I=X.filter(x=>x.type==='in'),O=X.filter(x=>x.type==='out'),v=propVal(r),b=r.buyPrice,g=v&&b?.n&&v.c===b.c?v.n-b.n:null;
  return `<section class="panel"><h2>💰 ${t('prMoney')}</h2><div class="k kpis"><div class="main"><small>${t('prNow')}</small><b dir="ltr">${esc(mt(v)||'—')}</b></div><div><small>${t('prBuy')}</small><b dir="ltr">${esc(mt(b)||'—')}</b></div>${g===null?'':`<div><small>${t('prGain')}</small><b dir="ltr" class="${g<0?'neg':'pos'}">${esc(mt({n:g,c:v.c}))} (${(g/b.n*100).toFixed(0)}%)</b></div>`}<div><small>${t('prIn')}</small><b>${sumC(I)}</b></div><div><small>${t('prOut')}</small><b>${sumC(O)}</b></div></div>
  ${r.how==='mix'&&(+r.areaB||+r.areaI)?`<p>💰 ${t('prBought')}: <b dir="ltr">${num2(r.areaB||0)} m²</b> · 🌳 ${t('prInh')}: <b dir="ltr">${num2(r.areaI||0)} m²</b></p>`:''}
  <p class="np"><a class="btn" href="${KINDS.tx.home}/new/type:out,prop:${esc(r.id)}">＋ 🧾 ${t('prAddOut')}</a> <a class="btn" href="${KINDS.pval.home}/new/prop:${esc(r.id)}">＋ 📐 ${t('prAddVal')}</a></p>
  ${V.length?`<table class="stmt"><thead><tr><th>${t('prValDate')}</th><th class="num">${t('prNow')}</th><th>${t('prValBy')}</th></tr></thead><tbody>${V.map(x=>`<tr><td><a href="${KINDS.pval.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td class="num" dir="ltr">${esc(mt(x.amount))}</td><td>${esc(x.by||'')}</td></tr>`).join('')}</tbody></table>`:''}${O.length?`<h3>🧾 ${t('prOut')}</h3>${payList([...O])}`:''}</section>`}
KINDS.prop.top=r=>{const L=data.list('lease').filter(l=>l.prop===r.id&&!l._del),Y=new Map();for(const l of L)if(l.status!=='off'&&l.rent)Y.set(l.rent.c,(Y.get(l.rent.c)||0)+Math.round(l.rent.n*12/(+l.every||12)));
  return propMoney(r)+`<section class="panel"><h2>📜 ${t('prLeases')} (${L.length})</h2>${Y.size?`<p><b>${[...Y].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · ')}</b> ${t('lsYear')}</p>`:''}${L.length?`<ul class="plain">${L.sort((a,b)=>(a.status==='off')-(b.status==='off')||String(b.start||'').localeCompare(String(a.start||''))).map(l=>`<li>${l.status==='off'?'⚪':'🟢'} <a href="${KINDS.lease.home}/${esc(l.id)}">${esc(KINDS.lease.name(l))}</a> <small class="mut">${esc([l.start&&dateText(l.start),l.end&&dateText(l.end)].filter(Boolean).join(' – '))}</small> ${esc(KINDS.lease.badge(l))}${l.files?.length?' 📎':''}</li>`).join('')}</ul>`:`<p class="mut">${t('prNoLease')}</p>`}</section>`};
/* ---- السيارة ---- */
export const carRen=r=>r.status==='sold'?[]:[['carReg',r.regExp],['carIns',r.insExp,r.insCo],['carPark',r.parkExp,r.parkName],['carOth',r.otherExp,r.otherName]].filter(x=>x[1]).map(([k,d,w])=>({l:(k==='carOth'&&w?w:t(k)+(w?' – '+w:'')),d,n:days(d)}));
KINDS.car.badge=r=>{const R=carRen(r).filter(x=>x.n<=30).sort((a,b)=>a.n-b.n)[0];return [r.plate,r.model,R?(R.n<=7?'🔴 ':'⏰ ')+R.l+' · '+(R.n<0?t('carGone',{n:-R.n}):t('carLeft',{n:R.n})):''].filter(Boolean).join(' · ')};
KINDS.car.head=()=>{const n=data.list('car').filter(r=>!r._arc).flatMap(carRen).filter(x=>x.n<=30).length;return n?`<p class="info warnbox">⏰ ${t('carDueN',{n})}</p>`:''};
KINDS.car.top=r=>{const R=carRen(r),C=new Map(),P=data.list('tx').filter(x=>x.car===r.id&&!x._del);for(const x of P)if(x.amount)C.set(x.amount.c,(C.get(x.amount.c)||0)+x.amount.n);
  return (R.length?`<section class="panel"><h2>🔁 ${t('carRen')}</h2><ul class="plain">${R.map(x=>`<li class="${x.n<=7?'late':''}">${esc(x.l)}: ${esc(dateText(x.d))} · ${x.n<0?t('carGone',{n:-x.n}):t('carLeft',{n:x.n})}</li>`).join('')}</ul></section>`:'')
   +`<section class="panel"><h2>🧾 ${t('carCost')}${C.size?': '+[...C].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · '):''}</h2>${P.length?payList(P):`<p class="mut">${t('carNoCost')}</p>`}</section>`};
/* ---- الضمانات والشيكات ---- */
KINDS.gua.badge=r=>{const n=days(r.due);return [mt(r.amount),r.status&&r.status!=='on'?({done:'✅',bad:'⛔',off:'⚪'})[r.status]:n==null?'':n<0?'🔴 '+t('guLate',{n:-n}):n<=30?'⏰ '+t('guSoon',{n}):''].filter(Boolean).join(' · ')};
KINDS.gua.head=()=>{const L=data.list('gua').filter(r=>!r._arc&&!r._del&&(r.status||'on')==='on'),by=w=>sumC(L.filter(r=>(r.side||'me')===w)),n=L.filter(r=>r.due&&days(r.due)<=30).length;return L.length?`<section class="panel"><div class="k kpis"><div class="main"><small>${t('guMine')}</small><b>${by('me')}</b></div><div><small>${t('guTheirs')}</small><b>${by('they')}</b></div><div><small>${t('guDue')}</small><b>${n}</b></div></div></section>`:''};
