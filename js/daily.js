/* اليومية: التحويلات بين الحسابات، العُهد (حسابات مع ناس)، والدفعات المتكررة وتذكيرها */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf} from './fields.js';
import {t,pick} from './i18n.js';
import {esc,actions,toast,ask} from './ui.js';
import {effect,balances,totals,personBal} from './money.js';
import {newId} from './crypto.js';
const live=k=>data.list(k).filter(r=>!r._del&&!r._arc),m=v=>moneyText(v)+' '+v.c,an=id=>{const a=data.get('acct',id);return a?(KINDS.acct.name?.(a)||a.name):'—'};
const tbl=(H,rows)=>`<div class="tw"><table class="stmt"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${H.length}" class="mut">${t('rpNone')}</td></tr>`}</tbody></table></div>`;
const add=`<a class="btn p" href="${KINDS.tx.home}/new">＋ ${t('dyAdd')}</a>`;
export function transfersBody(){
  const L=live('tx').filter(x=>x.type==='move'&&x.amount).sort((a,b)=>b.date.localeCompare(a.date));
  return `<section class="panel"><p class="mut">${t('dyMoveNote')}</p><p>${add}</p>${tbl([t('rpDate'),t('dyFrom'),t('dyTo'),t('rpAmt'),t('dyGot'),t('rpMemo')],L.map(x=>`<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(an(x.from))}</td><td>${esc(an(x.to))}</td><td class="num" dir="ltr">${esc(m(x.amount))}</td><td class="num" dir="ltr">${x.got?esc(m(x.got)):''}</td><td><small>${esc(x.memo||'')}</small></td></tr>`))}</section>`;
}
export function custodyBody(){
  const B=balances(),A=live('acct').filter(a=>a.type==='cus');
  return `<section class="panel"><p class="mut">${t('dyCusNote')}</p><p><a class="btn p" href="${KINDS.acct.home}/new">＋ ${t('dyCusAdd')}</a></p>${tbl([t('dyCus'),t('dyHolder'),t('rpBal'),t('dyLast')],A.map(a=>{const n=B.get(a.id)||0,last=live('tx').filter(x=>effect(x).some(e=>e[0]===a.id)).sort((p,q)=>q.date.localeCompare(p.date))[0];
    return `<tr><td><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(an(a.id))}</a></td><td>${a.holder?`<a href="${KINDS.person.home}/${esc(a.holder)}">${esc(titleOf('person',data.get('person',a.holder)))}</a>`:''}</td><td class="num ${n<0?'late':''}" dir="ltr">${esc(m({n,c:a.coin}))}</td><td>${last?esc(dateText(last.date)):''}</td></tr>`}))}</section>`;
}
/* المتكررة: كل شهر بيوم معيّن، من شهر لشهر. المستحق وما انسجّل بيطلع بالرئيسية وبالقائمة */
const ym=d=>d.slice(0,7),months=(a,b)=>{const o=[];let [y,mo]=a.split('-').map(Number);const [Y,M]=b.split('-').map(Number);while(y<Y||(y===Y&&mo<=M)){o.push(`${y}-${String(mo).padStart(2,'0')}`);if(++mo>12){mo=1;y++}}return o};
export function dueOf(r,now=today()){if(!r.start||!r.amount)return [];const end=r.end&&r.end<now?r.end:now,done=new Set(live('tx').filter(x=>x.recur===r.id).map(x=>ym(x.date))),day=String(Math.min(+r.day||1,28)).padStart(2,'0');
  return months(ym(r.start),ym(end)).map(p=>p+'-'+day).filter(d=>d>=r.start&&d<=end&&!done.has(ym(d)))}
export function dueAll(){return live('recur').flatMap(r=>dueOf(r).map(d=>({r,d})))}
export function dueBox(){const L=dueAll();if(!L.length)return '';
  return `<section class="panel remind"><h2>🔁 ${t('rcDue')} <span class="num">${L.length}</span></h2><ul class="plain cl">${L.slice(0,10).map(({r,d})=>`<li><span>${esc(dateText(d))} · <b>${esc(r.name||'')}</b> · <span dir="ltr">${esc(m(r.amount))}</span></span><span class="row"><button class="btn sm p" data-act="rcRec" data-v="${esc(r.id)}:${d}">✓ ${t('rcRecord')}</button></span></li>`).join('')}</ul></section>`}
const pp=v=>{const i=v.indexOf(':');return [v.slice(0,i),v.slice(i+1)]};
actions.rcRec=async v=>{const [id,d]=pp(v),r=data.get('recur',id);if(!r)return;
  const base={date:d,amount:r.amount,recur:id,memo:r.name+(r.memo?' · '+r.memo:''),...(r.item?{item:r.item}:{}),...(r.project?{project:r.project}:{})};
  const x=r.type==='in'?{type:'in',to:r.acct,...(r.person?{who:r.person}:{}),...(r.lease?{lease:r.lease}:{})}:r.type==='ppl'?{type:'ppl',person:r.person,dir:'give',moved:!!r.acct,...(r.acct?{from:r.acct}:{})}:{type:'out',from:r.acct,...(r.person?{who:r.person}:{})};
  if((x.type!=='ppl'&&!r.acct)||(x.type==='ppl'&&!r.person))return toast(t('rcNeed'));
  await data.save('tx',newId(),{...base,...x});toast(t('rcDone'));data.redraw()};
const top0=KINDS.recur?.top;
if(KINDS.recur){KINDS.recur.badge=r=>{const n=dueOf(r).length;return n?'⏰ '+n:''};
  KINDS.recur.top=r=>{const D=dueOf(r),done=live('tx').filter(x=>x.recur===r.id).sort((a,b)=>b.date.localeCompare(a.date));
    return (top0?top0(r):'')+`<section class="panel"><h2>🔁 ${t('rcDue')}</h2>${D.length?`<ul class="plain cl">${D.map(d=>`<li><span>${esc(dateText(d))}</span><button class="btn sm p" data-act="rcRec" data-v="${esc(r.id)}:${d}">✓ ${t('rcRecord')}</button></li>`).join('')}</ul>`:`<p class="mut">✅ ${t('rcAllDone')}</p>`}
     ${done.length?`<h3>${t('rcPast')} (${done.length})</h3><ul class="plain">${done.slice(0,24).map(x=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · <span dir="ltr">${esc(m(x.amount))}</span></li>`).join('')}</ul>`:''}</section>`};
  KINDS.recur.head=()=>{const L=dueAll();return L.length?`<p class="info warnbox">⏰ ${t('rcDueN',{n:L.length})}</p>`:''}}
/* الرئيسية: ملخص سريع (مجموع كل دولة، هالشهر، الديون) وآخر الحركات */
export function homeSum(){
  const T=totals(),ym=today().slice(0,7),M={};for(const x of live('tx'))if((x.type==='in'||x.type==='out')&&x.amount&&x.date?.startsWith(ym)){const y=M[x.amount.c]||(M[x.amount.c]={in:0,out:0});y[x.type]+=x.amount.n}
  const D={};for(const p of live('person'))for(const [c,n] of personBal(p.id)){const y=D[c]||(D[c]={me:0,them:0});n>0?y.me+=n:y.them-=n}
  const fl=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ':'',L=live('tx').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,6);
  if(!T.length&&!L.length)return '';
  return `<section class="panel hsum"><div class="k kpis">${T.map(x=>`<a href="${KINDS.acct.home}"><small>${fl(x.cc)}${esc(new Intl.DisplayNames(document.documentElement.lang||'ar',{type:'region'}).of(x.cc||'ZZ'))}</small><b dir="ltr">${esc(m({n:x.n,c:x.cur}))}</b></a>`).join('')}
   ${Object.entries(M).map(([c,y])=>`<a href="#/reports/center"><small>📅 ${t('hsMonth')} · ${c}</small><b dir="ltr"><span class="pos">+${esc(moneyText({n:y.in,c}))}</span> <span class="neg">−${esc(moneyText({n:y.out,c}))}</span></b></a>`).join('')}
   ${Object.entries(D).map(([c,y])=>`<a href="#/reports/center"><small>👥 ${t('hsDebt')} · ${c}</small><b dir="ltr"><span class="pos">${esc(moneyText({n:y.me,c}))}</span> / <span class="neg">${esc(moneyText({n:y.them,c}))}</span></b></a>`).join('')}</div>
   ${L.length?`<h3>🕘 ${t('hsLast')}</h3><ul class="plain hlast">${L.map(x=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}"><span>${esc(x.date?dateText(x.date):'')}</span><span>${esc(KINDS.tx.name(x))}</span></a></li>`).join('')}</ul>`:''}</section>`;
}
/* الأرشيف: كل المؤرشف من كل الأقسام */
export function archiveBody(){
  const G=Object.keys(KINDS).filter(k=>KINDS[k].home&&KINDS[k].g==='main').map(k=>[k,data.list(k).filter(r=>r._arc&&!r._del)]).filter(x=>x[1].length);
  return `<p class="info">${t('arcAll')}</p>`+(G.length?G.map(([k,L])=>`<section class="panel"><h3>${KINDS[k].icon} ${esc(pick(KINDS[k].one))} <span class="badge">${L.length}</span></h3><table class="stmt"><tbody>${L.map(r=>`<tr><td><a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a></td><td>${esc(r.date?dateText(r.date):'')}</td></tr>`).join('')}</tbody></table></section>`).join(''):`<p class="none">${t('noneArc')}</p>`);
}
/* كشوف الجهات: كل جهة/مورد/معلم ورصيده */
export function partiesBody(){
  const L=live('person').filter(p=>(p.roles||[]).some(r=>/party|supp|worker|vend|teach|cont/.test(r))||personBal(p.id).length).map(p=>[p,personBal(p.id)]).sort((a,b)=>titleOf('person',a[0]).localeCompare(titleOf('person',b[0]),'ar'));
  return `<p class="info">${t('ptyHint')}</p>`+(L.length?`<div class="tw"><table class="stmt"><tbody>${L.map(([p,B])=>`<tr><td><a href="${KINDS.person.home}/${esc(p.id)}">${esc(titleOf('person',p))}</a></td><td class="num">${B.map(([c,n])=>`<span class="${n>0?'pos':n<0?'neg':''}">${esc(moneyText({n,c}))} ${c}</span>`).join('<br>')}</td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`);
}
