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
KINDS.lease.top=r=>{const P=data.list('tx').filter(x=>x.lease===r.id&&!x._del);return `<section class="panel"><h2>💰 ${t('lsPays')} (${P.length})</h2>${r.status!=='off'?`<p><button class="btn p" data-act="leasePay" data-v="${esc(r.id)}">💰 ${t('lsPay')}</button></p>`:''}${payList(P)}</section>`};
actions.leasePay=async v=>{const r=data.get('lease',v);if(!r)return;if(!r.acct||!data.get('acct',r.acct)){toast(t('lsNoAcct'));return}
  const d=addMonths(r.paid||r.start||today(),+r.every||12);
  if(!await ask(t('lsPayAsk',{x:mt(r.rent),a:titleOf('acct',data.get('acct',r.acct)),d:dateText(d)}),'💰 '+t('lsPay'),t('cancel')))return;
  await data.saveAll([['tx',newId(),{type:'in',date:today(),amount:{...r.rent},to:r.acct,lease:r.id,...(r.tenant?{who:r.tenant}:{}),memo:t('lsPayMemo',{x:KINDS.lease.name(r)})}],['lease',r.id,{paid:d}]]);toast(t('saved'));data.redraw()};
/* ---- العقار ---- */
KINDS.prop.badge=r=>mt(r.value);
KINDS.prop.top=r=>{const L=data.list('lease').filter(l=>l.prop===r.id&&!l._del),Y=new Map();for(const l of L)if(l.status!=='off'&&l.rent)Y.set(l.rent.c,(Y.get(l.rent.c)||0)+Math.round(l.rent.n*12/(+l.every||12)));
  return `<section class="panel"><h2>📜 ${t('prLeases')} (${L.length})</h2>${Y.size?`<p><b>${[...Y].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · ')}</b> ${t('lsYear')}</p>`:''}${L.length?`<ul class="plain">${L.map(l=>`<li><a href="${KINDS.lease.home}/${esc(l.id)}">${esc(KINDS.lease.name(l))}</a> ${esc(KINDS.lease.badge(l))}</li>`).join('')}</ul>`:`<p class="mut">${t('prNoLease')}</p>`}</section>`};
/* ---- السيارة ---- */
export const carRen=r=>r.status==='sold'?[]:[['carReg',r.regExp],['carIns',r.insExp,r.insCo],['carPark',r.parkExp,r.parkName],['carOth',r.otherExp,r.otherName]].filter(x=>x[1]).map(([k,d,w])=>({l:(k==='carOth'&&w?w:t(k)+(w?' – '+w:'')),d,n:days(d)}));
KINDS.car.badge=r=>{const R=carRen(r).filter(x=>x.n<=30).sort((a,b)=>a.n-b.n)[0];return [r.plate,r.model,R?(R.n<=7?'🔴 ':'⏰ ')+R.l+' · '+(R.n<0?t('carGone',{n:-R.n}):t('carLeft',{n:R.n})):''].filter(Boolean).join(' · ')};
KINDS.car.head=()=>{const n=data.list('car').filter(r=>!r._arc).flatMap(carRen).filter(x=>x.n<=30).length;return n?`<p class="info warnbox">⏰ ${t('carDueN',{n})}</p>`:''};
KINDS.car.top=r=>{const R=carRen(r),C=new Map(),P=data.list('tx').filter(x=>x.car===r.id&&!x._del);for(const x of P)if(x.amount)C.set(x.amount.c,(C.get(x.amount.c)||0)+x.amount.n);
  return (R.length?`<section class="panel"><h2>🔁 ${t('carRen')}</h2><ul class="plain">${R.map(x=>`<li class="${x.n<=7?'late':''}">${esc(x.l)}: ${esc(dateText(x.d))} · ${x.n<0?t('carGone',{n:-x.n}):t('carLeft',{n:x.n})}</li>`).join('')}</ul></section>`:'')
   +`<section class="panel"><h2>🧾 ${t('carCost')}${C.size?': '+[...C].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · '):''}</h2>${P.length?payList(P):`<p class="mut">${t('carNoCost')}</p>`}</section>`};
