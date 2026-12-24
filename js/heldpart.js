/* كم من رصيد الحساب مش إلي: مصاري دخلت بالحساب من شخص، ولسا إله عندي. للعرض بس، بينحسب من الحركات وما بيغيّر رصيد */
import * as data from './data.js';
import {balances,privBal,balText,effect,ACX,BLD} from './money.js';
import {titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {esc} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
/* [{p, n}] بعملة الحساب: الأقل من (اللي إله عندي) و(اللي دخل منه بهالحساب ناقص اللي طلع إله منه) */
export function heldIn(id){const a=data.get('acct',id);if(!a)return [];const M=new Map();
  for(const x of data.list('tx'))if(x.type==='ppl'&&x.person)for(const [k,n] of effect(x))if(k===id)M.set(x.person,(M.get(x.person)||0)+n);
  const out=[];for(const [p,n] of M){const r=n>0&&!BLD.has(p)&&data.get('person',p);if(!r||r._del)continue;const own=-(new Map(privBal(p)).get(a.coin)||0),h=Math.min(n,own);if(h>0)out.push({p,n:h})}
  return out.sort((x,y)=>y.n-x.n)}
ACX.part=r=>{const L=heldIn(r.id);if(!L.length)return '';const s=L.reduce((k,x)=>k+x.n,0),b=(balances().get(r.id)||0)-s,num=(n,c='')=>`<span class="num ${c}" dir="ltr">${esc(balText(r.id,n))}</span>`;
  return `<div class="hld"><p><span>🔐 ${T('منها لغيرك','Of this, not yours')}</span><b>${num(s)}</b></p>${L.map(x=>`<p class="sub"><span>${esc(titleOf('person',data.get('person',x.p)))}</span><a href="#/reports/center" data-act="openRep" data-v="full:${esc(x.p)}" title="${T('افتح كشفه','Open statement')}">${num(x.n)}</a></p>`).join('')}<p class="own"><span>${T('الباقي إلك','Yours')}</span><b>${num(b,b<0?'late':'')}</b></p>${b<0?`<p class="mut">${T('المبلغ اللي لغيرك أكثر من الرصيد: يعني انصرف جزء منه من هالحساب.','More is owed than the balance: part of it was spent from this account.')}</p>`:''}</div>`};
