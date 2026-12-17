/* مركز التقارير بتصميم الموقع القديم: بطاقات التقارير، ولكل تقرير ورقة (راس غامق، مربعات أرقام، جداول، توقيع اختياري) بتنطبع لحالها */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf,decimals} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes} from './ui.js';
import {effect,balances,personBal,totals} from './money.js';
import {fullRows} from './stmt.js';
import {me} from './vault.js';
const R={k:'',from:'',to:'',acct:'',pid:'',yr:String(new Date().getFullYear()),sig:localStorage.getItem('j1.rsig')!=='0',sig2:localStorage.getItem('j1.rsig2')==='1'};
/* [مفتاح، رمز، اسم، وصف، فيه فترة؟] */
const LIST=()=>[
 ['📒',t('rgMoney'),[['period','📅',t('rpPeriod'),t('rdPeriod'),1],['acct','🧾',t('rpAcct'),t('rdAcct'),1],['items','🗂️',t('rpItems'),t('rdItems'),0]]],
 ['🏦',t('rgBanks'),[['banks','🏦',t('rpBanks'),t('rdBanks'),0]]],
 ['👥',t('rgPeople'),[['people','👥',t('rpPeople'),t('rdPeople'),0],['party','📇',t('rpParty'),t('rdParty'),1],['ppl','👪',t('rpPplAll'),t('rdPplAll'),0]]],
 ['🧱',t('rgBuild'),[['build','🧱',t('rpBuild'),t('rdBuild'),1]]]];
const ALL=()=>LIST().flatMap(g=>g[2]),cur=()=>ALL().find(x=>x[0]===R.k);
const m=(n,c)=>moneyText({n,c})+' '+c,live=k=>data.list(k).filter(r=>!r._del);
const inRange=d=>(!R.from||d>=R.from)&&(!R.to||d<=R.to);
const tbl=(H,rows,foot)=>`<table><thead><tr>${H.map(h=>`<th class="${/^\d+$|%/.test(String(h))?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${H.length}">${t('rpNone')}</td></tr>`}</tbody>${foot?`<tfoot>${foot}</tfoot>`:''}</table>`;
const N=(n,c,cls='')=>`<td class="n ${cls}">${n?esc(m(n,c)):''}</td>`;
const K=L=>`<div class="k">${L.map(([l,v,cls])=>`<div><small>${esc(l)}</small><b class="${cls||''}">${esc(v)}</b></div>`).join('')}</div>`;
function period(){
  const L=live('tx').filter(x=>(x.type==='in'||x.type==='out')&&x.amount&&inRange(x.date)),G={};
  for(const x of L){const c=x.amount.c,g=G[c]||(G[c]={in:new Map(),out:new Map()}),k=x.item||'',M=g[x.type];M.set(k,(M.get(k)||0)+x.amount.n)}
  return Object.entries(G).map(([c,g])=>{const sum=M=>[...M.values()].reduce((a,b)=>a+b,0),I=sum(g.in),O=sum(g.out),srt=M=>[...M].sort((a,b)=>b[1]-a[1]),rows=(M,tot)=>srt(M).map(([k,n])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${N(n,c)}<td class="n">${tot?Math.round(n/tot*100):0}%</td></tr>`);
    return `<h2>${c}</h2>`+K([[t('rpNet'),m(I-O,c),I-O<0?'neg':'pos'],['💰 '+t('rpIn'),m(I,c)],['💸 '+t('rpOut'),m(O,c)]])+
     `<h2>💸 ${t('rpOut')}</h2>${tbl([t('rpItem'),t('rpAmt'),'%'],rows(g.out,O),`<tr><td>${t('rpTot')}</td>${N(O,c)}<td></td></tr>`)}<h2>💰 ${t('rpIn')}</h2>${tbl([t('rpItem'),t('rpAmt'),'%'],rows(g.in,I),`<tr><td>${t('rpTot')}</td>${N(I,c)}<td></td></tr>`)}`}).join('')||`<p>${t('rpNone')}</p>`;
}
function acct(){
  const a=data.get('acct',R.acct);if(!a)return `<p>${t('rpPickAcct')}</p>`;const c=a.coin,L=live('tx').flatMap(x=>effect(x).filter(e=>e[0]===a.id).map(e=>({x,n:e[1]}))).sort((p,q)=>p.x.date<q.x.date?-1:p.x.date>q.x.date?1:0);
  let run=(a.open?.n||0)+L.filter(r=>R.from&&r.x.date<R.from).reduce((s,r)=>s+r.n,0);const start=run;let I=0,O=0;
  const rows=L.filter(r=>inRange(r.x.date)).map(({x,n})=>{run+=n;n>0?I+=n:O-=n;return `<tr><td>${esc(dateText(x.date))}</td><td>${esc(x.memo||(x.item?itemName(item(x.item)):'')||(x.person?titleOf('person',data.get('person',x.person)):'')||'—')}</td>${N(n>0?n:0,c,'pos')}${N(n<0?-n:0,c,'neg')}<td class="n">${esc(m(run,c))}</td></tr>`});
  return K([[t('rpEnd'),m(run,c)],[t('rpStart'),m(start,c)],['💰 '+t('rpIn'),m(I,c)],['💸 '+t('rpOut'),m(O,c)]])+tbl([t('rpDate'),t('rpMemo'),t('rpIn'),t('rpOut'),t('rpBal')],rows,`<tr><td colspan="2">${t('rpTot')}</td>${N(I,c)}${N(O,c)}<td class="n">${esc(m(run,c))}</td></tr>`);
}
function items(){
  const L=live('tx').filter(x=>x.type==='out'&&x.amount&&x.date?.startsWith(R.yr)),G={};
  for(const x of L){const c=x.amount.c,k=x.item||'',g=G[c]||(G[c]=new Map()),r=g.get(k)||g.set(k,Array(12).fill(0)).get(k);r[+x.date.slice(5,7)-1]+=x.amount.n}
  return Object.entries(G).map(([c,g])=>{const sh=n=>n?Math.round(n/10**decimals(c)).toLocaleString('en'):'',s=r=>r.reduce((a,v)=>a+v,0);
    const rows=[...g].sort((a,b)=>s(b[1])-s(a[1])).map(([k,r])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${r.map(v=>`<td class="n">${sh(v)}</td>`).join('')}<td class="n"><b>${sh(s(r))}</b></td></tr>`),tot=Array(12).fill(0).map((_,i)=>[...g.values()].reduce((a,r)=>a+r[i],0));
    return `<h2>💸 ${c} · ${R.yr}</h2>`+tbl([t('rpItem'),...Array.from({length:12},(_,i)=>i+1),t('rpTot')],rows,`<tr><td>${t('rpTot')}</td>${tot.map(v=>`<td class="n">${sh(v)}</td>`).join('')}<td class="n">${sh(s(tot))}</td></tr>`)}).join('')||`<p>${t('rpNone')}</p>`;
}
const ccName=cc=>cc?new Intl.DisplayNames(document.documentElement.lang||'ar',{type:'region'}).of(cc):'—';
function banks(){
  return totals().map(x=>`<h2>${esc(ccName(x.cc))} · ${esc(m(x.n,x.cur))}${x.miss?' *':''}</h2>`+tbl([t('rpBank'),t('rpAcctN'),t('rpCoin'),t('rpBal')],x.L.flatMap(b=>b.A.map(({a,b:n},i)=>`<tr><td>${i?'':`<b>${esc(b.bank)}</b>`}</td><td>${esc(a.name||'')}</td><td>${esc(a.coin||'')}</td><td class="n ${n<0?'neg':''}">${esc(m(n,a.coin))}</td></tr>`).concat(b.A.length>1?[`<tr><td></td><td colspan="2"><i>${t('rpTot')} ${esc(b.bank)}</i></td><td class="n"><b>${esc((b.trust?'(':'')+m(b.n,x.cur)+(b.trust?')':''))}</b></td></tr>`]:[])),`<tr><td colspan="3">${t('rpTot')} ${esc(ccName(x.cc))}</td><td class="n">${esc(m(x.n,x.cur))}</td></tr>`)).join('')||`<p>${t('rpNone')}</p>`;
}
function people(){
  const rows=live('person').map(p=>({p,b:personBal(p.id)})).filter(x=>x.b.length).sort((a,b)=>titleOf('person',a.p).localeCompare(titleOf('person',b.p))),T={};
  for(const {b} of rows)for(const [c,n] of b){const y=T[c]||(T[c]={me:0,them:0});n>0?y.me+=n:y.them-=n}
  return K(Object.entries(T).flatMap(([c,y])=>[[t('rpOwesMe')+' · '+c,m(y.me,c),'pos'],[t('rpIOwe')+' · '+c,m(y.them,c),'neg']]))+tbl([t('rpPerson'),t('rpOwesMe'),t('rpIOwe')],rows.map(({p,b})=>`<tr><td>${esc(titleOf('person',p))}</td><td class="n pos">${b.filter(([,n])=>n>0).map(([c,n])=>esc(m(n,c))).join('<br>')}</td><td class="n neg">${b.filter(([,n])=>n<0).map(([c,n])=>esc(m(-n,c))).join('<br>')}</td></tr>`));
}
const ROLES=()=>KINDS.person.sections.flatMap(s=>Object.entries(s.f)).find(([k])=>k==='roles')[1].o;
function ppl(){
  const P=live('person').filter(p=>!p._arc),O=ROLES(),G=[...O.map(([k,n])=>[k,n[document.documentElement.lang==='en'?1:0]]),['',t('rpNoRole')]];
  return K([[t('rpPplN'),String(P.length)],...O.map(([k,n])=>[n[document.documentElement.lang==='en'?1:0],String(P.filter(p=>p.roles?.includes(k)).length)]).filter(x=>x[1]!=='0').slice(0,5)])+
   G.map(([k,n])=>{const L=P.filter(p=>k?p.roles?.includes(k):!p.roles?.length).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b)));return L.length?`<h2>${esc(n)} (${L.length})</h2>`+tbl([t('rpPerson'),t('rpTel'),t('rpCty'),t('rpBal')],L.map(p=>`<tr><td>${esc(titleOf('person',p))}</td><td class="n">${esc(p.tel||'')}</td><td>${esc(p.cty||'')}</td><td class="n">${personBal(p.id).map(([c,n])=>esc(m(n,c))).join('<br>')}</td></tr>`)):''}).join('');
}
function party(){
  const p=data.get('person',R.pid);if(!p)return `<p>${t('rpPickP')}</p>`;const L=fullRows(p.id).filter(r=>inRange(String(r.x.date))),T={};
  for(const r of L){const c=r.x.amount.c,y=T[c]||(T[c]={give:0,take:0});if(r.kind!=='via')y[r.kind]+=r.x.amount.n}
  return K(Object.entries(T).flatMap(([c,y])=>[[t('rpBal')+' · '+c,m(y.give-y.take,c),y.give-y.take<0?'neg':'pos'],[t('stGive')+' · '+c,m(y.give,c)],[t('stTake')+' · '+c,m(y.take,c)]]))+
   tbl([t('rpDate'),t('rpMemo'),t('stGive'),t('stTake'),t('rpBal')],L.map(r=>{const c=r.x.amount.c,n=r.x.amount.n;return `<tr><td>${esc(dateText(r.x.date))}</td><td>${esc(r.x.memo||r.src||'')}${r.kind==='via'?' <i>('+esc(t('viaTitle'))+')</i>':''}</td>${N(r.kind==='give'?n:0,c,'pos')}${N(r.kind==='take'?n:0,c,'neg')}<td class="n">${r.kind==='via'?'':esc(m(r.bal,c))}</td></tr>`}));
}
function build(){
  const S=live('stage').sort((a,b)=>(a.from||'').localeCompare(b.from||'')),C=live('cost').filter(x=>x.amount&&inRange(x.date||'')),G={};
  for(const x of C){const c=x.amount.c,g=G[c]||(G[c]=new Map());g.set(x.stage||'',(g.get(x.stage||'')||0)+x.amount.n)}
  return Object.entries(G).map(([c,g])=>{const tot=[...g.values()].reduce((a,b)=>a+b,0),rows=[...S.map(s=>[s.id,s]),['',null]].filter(([id])=>g.get(id)).map(([id,s])=>`<tr><td>${esc(s?s.name||'?':t('rpNoItem'))}</td>${N(g.get(id),c)}<td class="n">${Math.round(g.get(id)/tot*100)}%</td><td style="width:30%"><div class="bar"><i style="width:${Math.round(g.get(id)/tot*100)}%"></i></div></td></tr>`);
    return K([[t('rpTot')+' · '+c,m(tot,c)],[t('rpStages'),String(rows.length)]])+tbl([t('rpStage'),t('rpAmt'),'%',''],rows,`<tr><td>${t('rpTot')}</td>${N(tot,c)}<td></td><td></td></tr>`)}).join('')||`<p>${t('rpNone')}</p>`;
}
const BODY={period,acct,items,banks,people,ppl,party,build};
function opts(x){
  const A=live('acct').filter(a=>!a._arc).sort((a,b)=>(a.name||'').localeCompare(b.name||'')),P=live('person').filter(p=>!p._arc&&(p.roles?.some(r=>r!=='fam')||personBal(p.id).length)).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b)));
  const yrs=[...new Set(live('tx').map(x=>x.date?.slice(0,4)).filter(Boolean))].sort().reverse();
  return `<div class="row wrap">${R.k==='acct'?`<label class="fld"><span>${t('rpPickAcct')}</span><select data-change="rpAcct"><option value="">—</option>${A.map(a=>`<option value="${esc(a.id)}" ${a.id===R.acct?'selected':''}>${esc(KINDS.acct.name?.(a)||a.name)} · ${esc(a.coin||'')}</option>`).join('')}</select></label>`:''}
   ${R.k==='party'?`<label class="fld"><span>${t('rpPickP')}</span><select data-change="rpPid"><option value="">—</option>${P.map(p=>`<option value="${esc(p.id)}" ${p.id===R.pid?'selected':''}>${esc(titleOf('person',p))}</option>`).join('')}</select></label>`:''}
   ${x[4]?`<label class="fld"><span>${t('rpFrom')}</span><input type="date" value="${esc(R.from)}" data-change="rpFrom"></label><label class="fld"><span>${t('rpTo')}</span><input type="date" value="${esc(R.to)}" data-change="rpTo"></label>${[['m',t('rpThisM')],['pm',t('rpLastM')],['y',t('rpThisY')],['',t('totAll')]].map(([v,n])=>`<button class="btn sm" data-act="rpQuick" data-v="${v}">${esc(n)}</button>`).join('')}`:''}
   ${R.k==='items'?yrs.map(y=>`<button class="btn sm ${y===R.yr?'p':''}" data-act="rpYr" data-v="${y}">${y}</button>`).join(''):''}</div>
   <div class="row wrap"><label class="chk"><input type="checkbox" data-change="rpSig" ${R.sig?'checked':''}> ✍️ ${t('rpSig')}</label><label class="chk"><input type="checkbox" data-change="rpSig2" ${R.sig2?'checked':''}> ✍️ ${t('rpSig2')}</label>
   <button class="btn p" data-act="rpPrint">🖨 ${t('rpPrintPdf')}</button><button class="btn" data-act="rpCsv">⬇ Excel</button><button class="btn" data-act="rpK" data-v="">↩ ${t('rpAll')}</button></div>`;
}
export function reportsBody(){
  const x=cur();
  if(!x)return LIST().map(([i,n,L])=>`<section class="panel"><h2>${i} ${esc(n)}</h2><div class="rcards">${L.map(([k,ic,nm,ds])=>`<button class="rcard" data-act="rpK" data-v="${k}"><i>${ic}</i><b>${esc(nm)}</b><small>${esc(ds)}</small></button>`).join('')}</div></section>`).join('');
  const sub=[R.k==='acct'&&data.get('acct',R.acct)?.name,R.k==='party'&&R.pid&&titleOf('person',data.get('person',R.pid)),R.k==='items'&&R.yr,x[4]&&(R.from||R.to)?`${R.from?dateText(R.from):'…'} – ${R.to?dateText(R.to):'…'}`:x[4]?t('totAll'):''].filter(Boolean).join(' · ');
  const d=new Date(),now=`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  return `<section class="panel np">${opts(x)}</section>
  <article class="paper" id="paper" data-title="${esc(x[2])}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>${x[1]} ${esc(x[2])}</b></div><div>${esc(sub)}</div></div><div>${t('rpPrinted')}: ${now}</div></div>
   ${BODY[R.k]()}
   ${R.sig||R.sig2?`<div class="sig">${R.sig?`<div>${t('rpSigLine')}: ............</div>`:''}${R.sig2?`<div>${t('rpSig2Line')}: ............</div>`:''}<div>${t('rpDate')}: ............</div></div>`:''}</article>`;
}
actions.rpK=v=>{R.k=v;data.redraw();scrollTo(0,0)};
actions.rpYr=v=>{R.yr=v;data.redraw()};
actions.rpQuick=v=>{const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),f=(Y,M,D)=>new Date(Date.UTC(Y,M,D)).toISOString().slice(0,10);
  [R.from,R.to]=v==='m'?[f(y,mo,1),f(y,mo+1,0)]:v==='pm'?[f(y,mo-1,1),f(y,mo,0)]:v==='y'?[f(y,0,1),f(y,11,31)]:['',''];data.redraw()};
actions.rpPrint=()=>{const b=document.body,ot=document.title,p=document.getElementById('paper');b.classList.add('printing');document.title=(p?.dataset.title||ot);const off=()=>{b.classList.remove('printing');document.title=ot;removeEventListener('afterprint',off)};addEventListener('afterprint',off);print()};
actions.rpCsv=()=>{const p=document.getElementById('paper');if(!p)return;const L=[...p.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>'"'+c.innerText.replace(/"/g,'""').replace(/\n/g,' ')+'"').join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}));a.download=(p.dataset.title||'report')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
changes.rpFrom=i=>{R.from=i.value;data.redraw()};
changes.rpTo=i=>{R.to=i.value;data.redraw()};
changes.rpAcct=i=>{R.acct=i.value;data.redraw()};
changes.rpPid=i=>{R.pid=i.value;data.redraw()};
changes.rpSig=i=>{R.sig=i.checked;localStorage.setItem('j1.rsig',R.sig?'1':'0');data.redraw()};
changes.rpSig2=i=>{R.sig2=i.checked;localStorage.setItem('j1.rsig2',R.sig2?'1':'0');data.redraw()};
/* من صفحة الشخص أو الحساب: افتح تقريره */
export const openReport=(k,id)=>{R.k=k;if(k==='acct')R.acct=id;if(k==='party')R.pid=id;location.hash='#/reports/center'};
