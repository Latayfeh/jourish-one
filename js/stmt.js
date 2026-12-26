/* الكشف الشامل لشخص: حركاته معه، واللي استلمها بالنيابة، وحركات الجهات والحسابات «التابعة إله» — بجدول واحد بالتاريخ */
import {pageRep} from './repwin.js';
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,viewObj} from './ui.js';
import {HOOK} from './people.js';
import {BLD} from './money.js';
import {hidden,reveal,PART,scan} from './hide.js';
const L=k=>data.list(k).filter(r=>!r._del);
const S={yr:'',show:''};
/* مبلغ الشخص مخفي أول ما تفتح صفحته، وبيظهر من زر العين جنبه */
const eye=id=>`<button class="ib peye np" data-act="pEye" data-v="${esc(id)}" aria-label="${esc(t(S.show===id?'pHide':'pShow'))}" aria-pressed="${S.show===id}">${S.show===id?'👁️':'🙈'}</button>`;
viewObj(S);
const own=pid=>[pid,...L('person').filter(p=>p.owner===pid).map(p=>p.id)];
/* الباقي إله بحساب البناء، هو واللي تابعين إله */
export const bldOf=pid=>own(pid).reduce((n,p)=>n+(BLD.has(p)?BLD.bal(p):0),0);
/* bld = دفعة بناء (للعلم، محسوبة بحساب البناء). الصفوف: give = سلّمته/عليه (+)، take = استلمت منه/إله (−)، via = بالنيابة (للعلم، بلا رصيد) */
export function fullRows(pid,yr=''){
  const P=new Set(own(pid)),W=new Set([...P].flatMap(p=>[...BLD.tx(p)])),A=new Set(L('acct').filter(a=>a.owner===pid).map(a=>a.id)),out=[];
  for(const x of L('tx')){if(!x.amount?.n||(yr&&!String(x.date||'').startsWith(yr)))continue;let kind='',src='';
    if(x.type==='ppl'&&P.has(x.person)){kind=x.dir==='give'?'give':'take';src=titleOf('person',data.get('person',x.person))}
    else if(x.via===pid){kind='via';src=titleOf('person',data.get('person',x.person))}
    else if(A.has(x.from)){kind='give';src=data.get('acct',x.from)?.name||''}
    else if(A.has(x.to)){kind='take';src=data.get('acct',x.to)?.name||''}
    else if(x.who&&P.has(x.who)){kind=x.type==='in'?'take':'give';src=titleOf('person',data.get('person',x.who))}
    else continue;
    if(kind==='give'&&W.has(x.id))kind='bld';
    out.push({x,kind,src,via:x.via===pid&&kind!=='via'})}
  out.sort((a,b)=>String(a.x.date).localeCompare(String(b.x.date)));
  const run={};for(const r of out){const c=r.x.amount.c;if(r.kind==='give'||r.kind==='take')run[c]=(run[c]||0)+(r.kind==='give'?1:-1)*r.x.amount.n;r.bal=run[c]||0}
  return out;
}
export function totalsOf(R){const T={};for(const r of R){const c=r.x.amount.c,y=T[c]||(T[c]={give:0,take:0,via:0,bld:0,years:{}}),yr=String(r.x.date).slice(0,4),Y=y.years[yr]||(y.years[yr]={give:0,take:0,via:0,bld:0});y[r.kind]+=r.x.amount.n;Y[r.kind]+=r.x.amount.n}return T}
const m=(n,c)=>n?moneyText({n,c})+' '+c:'';
/* حساب البناء والصافي، بيطلعوا بس إذا إله حساب بناء */
export const bldRows=(pid,priv)=>{const b=bldOf(pid);if(!b)return [];const L=[[t('bldBal')+' · '+t(b>0?'pIOwe':'pOwesMe'),m(Math.abs(b),'ILS'),b>0?'neg':'pos']],n=priv-b;if(priv)L.push([t('bldNet')+' · '+t(n>0?'pOwesMe':n<0?'pIOwe':'pEven'),m(Math.abs(n),'ILS')||'0 ILS',n<0?'neg':'pos']);return L};
const bldBox=(pid,priv)=>{const L=priv===null?[]:bldRows(pid,priv);return L.length?`<div class="kpis">${L.map(([l,v])=>`<div><b dir="ltr">${esc(v)}</b><small>🧱 ${esc(l)}</small></div>`).join('')}</div>`:''};
function stmtHtml(r){
  const all=fullRows(r.id);if(!all.length)return '';
  const yrs=[...new Set(all.map(x=>String(x.x.date).slice(0,4)))].sort().reverse(),R=S.yr?fullRows(r.id,S.yr):all,T=totalsOf(R);
  return `<section class="panel stmt"><h2>📒 ${t('stTitle')} (${R.length})</h2><p class="mut">${t('stNote')}</p>
  <div class="row wrap np">${['',...yrs].map(y=>`<button class="btn sm ${y===S.yr?'p':''}" data-act="stYr" data-v="${y}">${y||t('totAll')}</button>`).join('')}<button class="btn sm" data-act="stPrint">🖨 ${t('print')}</button><button class="btn sm" data-act="stCsv" data-v="${esc(r.id)}">⬇ Excel</button></div>
  ${bldBox(r.id,S.yr?null:T.ILS?T.ILS.give-T.ILS.take:0)}<div class="kpis">${Object.entries(T).map(([c,y])=>`<div><b dir="ltr">${esc(m(Math.abs(y.give-y.take),c)||'0 '+c)}</b><small>${t(y.give-y.take>0?'pOwesMe':y.give-y.take<0?'pIOwe':'pEven')}</small><small dir="ltr">📤 ${esc(m(y.give,c)||'0')} · 📥 ${esc(m(y.take,c)||'0')}${y.via?' · 🔁 '+esc(m(y.via,c)):''}${y.bld?' · 🧱 '+esc(m(y.bld,c)):''}</small></div>`).join('')}</div>
  ${S.yr?'':`<table class="mt"><thead><tr><th>${t('stYear')}</th><th>📤 ${t('stGive')}</th><th>📥 ${t('stTake')}</th><th>🔁 ${t('viaTitle')}</th></tr></thead><tbody>${Object.entries(T).flatMap(([c,y])=>Object.entries(y.years).sort().reverse().map(([yr,v])=>`<tr><td>${yr}</td><td dir="ltr">${esc(m(v.give,c))}</td><td dir="ltr">${esc(m(v.take,c))}</td><td dir="ltr">${esc(m(v.via,c))}</td></tr>`)).join('')}</tbody></table>`}
  <div class="tblw"><table class="mt st"><thead><tr><th>${t('stDate')}</th><th>${t('stDesc')}</th><th>${t('stSrc')}</th><th>📤 ${t('stGive')}</th><th>📥 ${t('stTake')}</th><th>🔁 ${t('viaTitle')}</th><th>${t('stBal')}</th></tr></thead><tbody>${R.map(({x,kind,src,bal,via})=>`<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(x.memo||'')}${via?' 🔁':''}${kind==='bld'?` <small class="mut">🧱 ${t('bldPay')}</small>`:''}</td><td>${esc(src)}</td><td dir="ltr">${kind==='give'?esc(m(x.amount.n,x.amount.c)):kind==='bld'?`<span class="mut">🧱 ${esc(m(x.amount.n,x.amount.c))}</span>`:''}</td><td dir="ltr">${kind==='take'?esc(m(x.amount.n,x.amount.c)):''}</td><td dir="ltr">${kind==='via'?esc(m(x.amount.n,x.amount.c)):''}</td><td dir="ltr">${esc(moneyText({n:bal,c:x.amount.c})+' '+x.amount.c)}</td></tr>`).join('')}</tbody></table></div></section>`;
}
/* رصيد الشخص بأول الصفحة: لكل عملة إلي عنده/إله عندي، وأزرار الكشف والتقرير */
/* مصاريف انصرفت عليه (مش دين)، ومسودات باسمه لسا ما ترحّلت: بيطلعوا جنب الرصيد حتى لو ما في حساب بينكم */
const spentOn=pid=>L('tx').filter(x=>x.type==='out'&&x.mem===pid&&x.who!==pid&&x.amount?.n&&!x._arc);
const waits=pid=>L('jd').filter(x=>(x.who===pid||x.mem===pid)&&!x._arc&&!(x.tx&&data.get('tx',x.tx)&&!data.get('tx',x.tx)._del));
const sums=X=>{const T={};for(const x of X)if(x.amount?.n)T[x.amount.c]=(T[x.amount.c]||0)+x.amount.n;return Object.entries(T).map(([c,n])=>m(n,c)).join(' · ')};
HOOK.bal=function(r){const R=fullRows(r.id),bb=bldOf(r.id),X=spentOn(r.id),W=waits(r.id);if(!R.length&&!bb&&!X.length&&!W.length)return '';const T={};for(const x of R){if(x.kind==='via'||x.kind==='bld')continue;const c=x.x.amount.c;T[c]=(T[c]||0)+(x.kind==='give'?1:-1)*x.x.amount.n}
  const priv=T.ILS||0;if(bb)T.ILS=priv-bb;else if(!Object.keys(T).length&&R.some(x=>x.kind==='bld'))T.ILS=0;
  const on=S.show===r.id;
  return `<div class="pbal ${on?'':'pshut'}">${!on?`<div><b dir="ltr">••••••</b>${eye(r.id)}</div>`:Object.entries(T).map(([c,n])=>`<div class="${n>0?'pos':n<0?'neg':''}"><small>${t(n>0?'pOwesMe':n<0?'pIOwe':'pEven')}</small><b dir="ltr">${esc(moneyText({n:Math.abs(n),c}))} ${c}</b>${c==='ILS'&&bb&&priv?`<small>🧱 ${esc(t('bldIn',{x:t(bb>0?'pIOwe':'pOwesMe')+' '+m(Math.abs(bb),c)}))}</small>`:''}</div>`).join('')+(X.length?`<div class="psp"><small>🧾 ${t('pSpent')} (${X.length})</small><b dir="ltr">${esc(sums(X))}</b></div>`:'')+(W.length?`<div class="psp"><small>🟡 ${t('pWait')} (${W.length})</small><b dir="ltr">${esc(sums(W))}</b></div>`:'')+eye(r.id)}
   <div class="pbtns np">${R.length?`<button class="btn sm" data-act="pStmt">📒 ${t('stTitle')} (${R.length})</button>`:''}${X.length?`<button class="btn sm" data-act="openRep" data-v="full:${esc(r.id)}">🧾 ${t('pSpent')} (${X.length})</button>`:''}${W.length?`<a class="btn sm" href="${KINDS.tx.home}">🟡 ${t('pWait')} (${W.length})</a>`:''}<button class="btn sm" data-act="openRep" data-v="full:${esc(r.id)}">🖨 ${t('rpParty')}</button></div></div>`}
const pTop=KINDS.person.top;
KINDS.person.top=r=>(pTop?pTop(r):'')+stmtHtml(r);
actions.pEye=async id=>{if(S.show===id)S.show='';else{if(hidden()&&!await reveal())return;S.show=id}data.redraw();scan()};
const pageOf=()=>{const m=/^#\/people\/all\/([^/]+)$/.exec(location.hash);return m&&m[1]!=='new'?decodeURIComponent(m[1]):''};
PART.on=()=>{const id=pageOf();return !!id&&id!==S.show&&!!document.querySelector('#main .pbal .peye')};PART.show=()=>{S.show=pageOf();data.redraw();scan()};
actions.pStmt=async()=>{const id=document.querySelector('.pbal .peye')?.dataset.v;if(id&&S.show!==id)await actions.pEye(id);const s=document.querySelector('#main section.stmt');if(!s)return;s.classList.remove('shut');s.querySelector(':scope>h2')?.setAttribute('aria-expanded',true);s.scrollIntoView({behavior:'smooth',block:'start'})};
actions.stYr=v=>{S.yr=v;data.redraw()};
actions.stPrint=pageRep;
actions.stCsv=pid=>{const R=fullRows(pid,S.yr),q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',H=[t('stDate'),t('stDesc'),t('stSrc'),t('stGive'),t('stTake'),t('viaTitle'),t('stCur'),t('stBal')];
  const rows=R.map(({x,kind,src,bal})=>{const a=moneyText(x.amount);return [x.date,(x.memo||'')+(kind==='bld'?' ('+t('bldPay')+')':''),src,kind==='give'||kind==='bld'?a:'',kind==='take'?a:'',kind==='via'?a:'',x.amount.c,moneyText({n:bal,c:x.amount.c})]});
  const b=new Blob(['﻿'+[H,...rows].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=(titleOf('person',data.get('person',pid))||'stmt')+(S.yr?'-'+S.yr:'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
