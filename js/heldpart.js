/* كم من رصيد الحساب مش إلي: مصاري دخلت بالحساب من شخص، ولسا إله عندي. للعرض بس، بينحسب من الحركات وما بيغيّر رصيد.
   حساب عليه علامة trust = «حساب مصاري الناس»: بيقارن كل الأمانات بعملته مع الموجود فيه. trustNo = ناس دينهم عادي مش أمانة */
import * as data from './data.js';
import {balances,privBal,balText,effect,ACX,BLD} from './money.js';
import {KINDS} from './kinds.js';
import {titleOf,moneyText} from './fields.js';
import {prefill} from './form.js';
import {prefs} from './prefs.js';
import {esc,actions,toast} from './ui.js';
import {t} from './i18n.js';
const T=(a,e)=>prefs.lang==='en'?e:a,A=id=>data.get('acct',id),pn=p=>titleOf('person',data.get('person',p)),an=a=>KINDS.acct.name?.(a)||a.name||'';
/* [{p, n}]: الأقل من (اللي إله عندي بهالعملة) و(اللي دخل منه بهالحسابات ناقص اللي طلع إله منها) */
function owed(ids,coin){const M=new Map();
  for(const x of data.list('tx'))if(x.type==='ppl'&&x.person)for(const [k,n] of effect(x))if(ids.has(k))M.set(x.person,(M.get(x.person)||0)+n);
  const out=[];for(const [p,n] of M){const r=n>0&&!BLD.has(p)&&data.get('person',p);if(!r||r._del)continue;const own=-(new Map(privBal(p)).get(coin)||0),h=Math.min(n,own);if(h>0)out.push({p,n:h})}
  return out.sort((x,y)=>y.n-x.n)}
export const heldIn=id=>{const a=A(id);return a?owed(new Set([id]),a.coin):[]};
/* حساب مصاري الناس لهالعملة: مين داخل فيه، كم لازم يكون، وكم الموجود */
export function trustOf(coin){const L=data.list('acct').filter(a=>a.trust&&a.coin===coin&&!a._arc);if(!L.length)return null;
  const no=new Set(L.flatMap(a=>a.trustNo||[])),all=owed(new Set(data.list('acct').filter(a=>a.coin===coin).map(a=>a.id)),coin),on=all.filter(x=>!no.has(x.p)),off=all.filter(x=>no.has(x.p)),B=balances();
  const due=on.reduce((s,x)=>s+x.n,0),have=L.reduce((s,a)=>s+(B.get(a.id)||0),0);return {L,on,off,due,have,short:Math.max(0,due-have)}}
const num=(id,n,c='')=>`<span class="num ${c}" dir="ltr">${esc(balText(id,n))}</span>`,link=(id,x)=>`<a href="#/reports/center" data-act="openRep" data-v="full:${esc(x.p)}" title="${T('افتح كشفه','Open statement')}">${num(id,x.n)}</a>`;
function trustBox(r){const X=trustOf(r.coin);if(!X)return '';const d=X.have-X.due,i=r.id;
  return `<div class="hld"><p><span>🔐 ${T('مصاري الناس اللي عندك','Other people’s money you hold')}</span><b>${num(i,X.due)}</b></p>${X.on.map(x=>`<p class="sub"><span>${esc(pn(x.p))} <button class="btn sm np" data-act="hdOff" data-v="${esc(x.p)}">${T('مش أمانة','Not a trust')}</button></span>${link(i,x)}</p>`).join('')}
   <p><span>${X.L.length>1?T('الموجود بحسابات مصاري الناس','In the trust accounts'):T('الموجود بالحساب','In this account')}</span><b>${num(i,X.have,X.have<0?'late':'')}</b></p>
   <p class="own"><span>${d===0?'✅ '+T('مطابق','Matches'):d<0?'⚠️ '+T('ناقص، لازم تحوّله لهون','Short, move it here'):'ℹ️ '+T('زيادة، هاد إلك','Extra, this is yours')}</span>${d?`<b>${num(i,Math.abs(d),d<0?'late':'')}</b>`:''}</p>
   ${d<0?`<p class="np"><button class="btn p" data-act="hdMove" data-v=":${esc(i)}">🔁 ${T('حوّل الناقص','Move the shortfall')}</button></p>`:''}
   ${X.off.length?`<p class="mut">${T('مستثنيين (دين عادي):','Left out (ordinary debt):')} ${X.off.map(x=>`${esc(pn(x.p))} <button class="btn sm np" data-act="hdOn" data-v="${esc(x.p)}">↩ ${T('رجّعه','Put back')}</button>`).join(' ')}</p>`:''}</div>`}
ACX.part=r=>{if(r.trust&&!r._arc)return trustBox(r);const X=trustOf(r.coin);let L=heldIn(r.id),left=X?X.short:0;
  if(X){const on=new Set(X.on.map(x=>x.p)),out=[];for(const x of L){if(!on.has(x.p))continue;const n=Math.min(x.n,left);left-=n;if(n>0)out.push({...x,n})}L=out}
  if(!L.length)return '';const s=L.reduce((k,x)=>k+x.n,0),b=(balances().get(r.id)||0)-s;
  return `<div class="hld"><p><span>🔐 ${T('منها لغيرك','Of this, not yours')}</span><b>${num(r.id,s)}</b></p>${L.map(x=>`<p class="sub"><span>${esc(pn(x.p))}</span>${link(r.id,x)}</p>`).join('')}<p class="own"><span>${T('الباقي إلك','Yours')}</span><b>${num(r.id,b,b<0?'late':'')}</b></p>${b<0?`<p class="mut">${T('المبلغ اللي لغيرك أكثر من الرصيد: يعني انصرف جزء منه من هالحساب.','More is owed than the balance: part of it was spent from this account.')}</p>`:''}${X?`<p class="np"><button class="btn sm" data-act="hdMove" data-v="${esc(r.id)}:${esc(X.L[0].id)}">🔁 ${T('حوّلها لحساب مصاري الناس','Move it to the trust account')}</button></p>`:''}</div>`};
/* بيفتح شاشة التحويل معبّاية، والحفظ من المستخدم */
actions.hdMove=v=>{const [from,to]=v.split(':'),a=A(to),X=a&&trustOf(a.coin);if(!X?.short)return;const own=from?heldIn(from).filter(x=>X.on.some(y=>y.p===x.p)).reduce((s,x)=>s+x.n,0):X.short;
  prefill('tx',{type:'move',...(from?{from}:{}),to,amount:{a:moneyText({n:Math.min(own,X.short),c:a.coin}),c:a.coin},memo:T('تحويل أمانات لحساب مصاري الناس','Moved to the trust account')},a.country,location.hash)};
const mark=async(p,off)=>{const id=location.hash.split('/')[3],a=A(id),X=a&&trustOf(a.coin);if(!X)return;const was=X.L.map(x=>['acct',x.id,{trustNo:x.trustNo||[]}]),S=new Set(X.L.flatMap(x=>x.trustNo||[]));off?S.add(p):S.delete(p);
  await data.saveAll(X.L.map(x=>['acct',x.id,{trustNo:[...S]}]));data.redraw();toast(off?T(`✓ ${pn(p)}: دين عادي، مش محسوب هون`,`✓ ${pn(p)} left out`):T(`✓ ${pn(p)} رجع مع الأمانات`,`✓ ${pn(p)} is back`),{label:t('undo'),fn:async()=>{await data.saveAll(was);data.redraw()}})};
actions.hdOff=p=>mark(p,true);actions.hdOn=p=>mark(p,false);
{const o=KINDS.acct.badge;KINDS.acct.badge=r=>(r.trust?'🔐 ':'')+(o?o(r):'')}
