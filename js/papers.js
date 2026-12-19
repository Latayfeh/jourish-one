/* الوثائق والسفرات (المرحلة 4) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {t,pick} from './i18n.js';
import {esc} from './ui.js';
const days=d=>d?Math.round((Date.parse(d)-Date.parse(today()))/864e5):null;
/* رقم الوثيقة: آخر 4 بس */
export const maskNum=v=>{const s=String(v??'');return s?'••••'+s.slice(s.length>5?-4:-1):''};
const mt=m=>m?.c?moneyText(m)+' '+m.c:'';
const opt=(k,f,v)=>{const o=KINDS[k].sections[0].f[f].o.find(x=>x[0]===v);return o?pick(o[1]):''};
/* ---- الوثيقة: تنبيه قبل 3 شهور، وأحمر قبل شهر ---- */
KINDS.doc.name=r=>[opt('doc','type',r.type),r.person?titleOf('person',data.get('person',r.person)):r.prop?titleOf('prop',data.get('prop',r.prop)):''].filter(Boolean).join(' · ')||'?';
KINDS.doc.badge=r=>{const n=days(r.exp);return [maskNum(r.num),n==null?'':n<0?'⚪ '+t('dcGone'):n<=90?(n<=30?'🔴 ':'⏰ ')+t('dcLeft',{n}):''].filter(Boolean).join(' · ')};
KINDS.doc.head=()=>{const n=data.list('doc').filter(r=>!r._arc&&days(r.exp)!=null&&days(r.exp)>=0&&days(r.exp)<=90).length;return n?`<p class="info warnbox">⏰ ${t('dcSoonN',{n})}</p>`:''};
/* وثائق الشخص بصفحته */
const pTop=KINDS.person.top;
KINDS.person.top=r=>{const L=data.list('doc').filter(d=>d.person===r.id&&!d._del);return (pTop?pTop(r):'')+(L.length?`<section class="panel"><h2>🪪 ${t('dcOf')} (${L.length})</h2><ul class="plain">${L.map(d=>`<li><a href="${KINDS.doc.home}/${esc(d.id)}">${esc(opt('doc','type',d.type))}</a> ${esc(KINDS.doc.badge(d))}</li>`).join('')}</ul></section>`:'')};
/* ---- السفرة: كل الحركات المربوطة فيها، ومجموعها حسب العملة ---- */
KINDS.trip.badge=r=>{const n=r.from&&r.to?Math.round((Date.parse(r.to)-Date.parse(r.from))/864e5)+1:0;return [r.city,r.from?dateText(r.from):'',n>0?t('trDays',{n}):''].filter(Boolean).join(' · ')};
KINDS.trip.top=r=>{const P=data.list('tx').filter(x=>x.trip===r.id&&!x._del&&x.type!=='move'),C=new Map();for(const x of P)if(x.amount&&x.type==='out')C.set(x.amount.c,(C.get(x.amount.c)||0)+x.amount.n);
  return `<section class="panel"><h2>🧾 ${t('trCost')}${C.size?': '+[...C].map(([c,n])=>`<span class="num" dir="ltr">${esc(mt({n,c}))}</span>`).join(' · '):''}</h2>${P.length?`<ul class="plain">${P.sort((a,b)=>a.date.localeCompare(b.date)).map(x=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> ${esc(titleOf('tx',x))}</li>`).join('')}</ul>`:`<p class="mut">${t('trNone')}</p>`}</section>`};
