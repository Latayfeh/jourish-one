/* مركز التقارير بتصميم الموقع القديم: بطاقات التقارير، ولكل تقرير ورقة (راس غامق، مربعات أرقام، جداول، توقيع اختياري) بتنطبع لحالها */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf,decimals} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes} from './ui.js';
import {effect,balances,personBal,totals} from './money.js';
import {fullRows} from './stmt.js';
import {me} from './vault.js';
import {matLedger} from './matui.js';
const R={sup:'',stg:'',k:'',from:'',to:'',acct:'',pid:'',yr:String(new Date().getFullYear()),sig:localStorage.getItem('j1.rsig')!=='0',sig2:localStorage.getItem('j1.rsig2')==='1'};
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
  const a=data.get('acct',R.acct);if(!a){const B=balances();return `<p class="mut">${t('rpPickHint')}</p>`+tbl([t('rpAcctN'),t('rpCoin'),t('rpBal')],live('acct').filter(x=>!x._arc).sort((u,v)=>(u.name||'').localeCompare(v.name||'')).map(x=>`<tr><td><a href="javascript:void 0" data-act="rpAcct" data-v="${esc(x.id)}">${esc(KINDS.acct.name?.(x)||x.name||'')}</a></td><td>${esc(x.coin||'')}</td><td class="n">${B.has(x.id)?esc(m(B.get(x.id),x.coin)):''}</td></tr>`))}const c=a.coin,L=live('tx').flatMap(x=>effect(x).filter(e=>e[0]===a.id).map(e=>({x,n:e[1]}))).sort((p,q)=>p.x.date<q.x.date?-1:p.x.date>q.x.date?1:0);
  let run=(a.open?.n||0)+L.filter(r=>R.from&&r.x.date<R.from).reduce((s,r)=>s+r.n,0);const start=run;let I=0,O=0;
  const rows=L.filter(r=>inRange(r.x.date)).map(({x,n})=>{run+=n;n>0?I+=n:O-=n;return `<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(x.memo||(x.item?itemName(item(x.item)):'')||(x.person?titleOf('person',data.get('person',x.person)):'')||'—')}</td>${N(n>0?n:0,c,'pos')}${N(n<0?-n:0,c,'neg')}<td class="n">${esc(m(run,c))}</td></tr>`});
  if(R.from)rows.unshift(`<tr class="tot"><td>${esc(dateText(R.from))}</td><td>${t('rbPrev')}</td><td></td><td></td><td class="n"><b>${esc(m(start,c))}</b></td></tr>`);
  return K([[t('rpStart'),m(start,c)],['💰 '+t('rpIn'),m(I,c)],['💸 '+t('rpOut'),m(O,c)],[t('rpEnd'),m(run,c),run<0?'neg':'pos']])+tbl([t('rpDate'),t('rpMemo'),t('rpIn'),t('rpOut'),t('rpBal')],rows,`<tr><td colspan="2">${t('rpTot')}</td>${N(I,c)}${N(O,c)}<td class="n">${esc(m(run,c))}</td></tr>`);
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
  const p=data.get('person',R.pid);
  if(!p){const P=live('person').filter(x=>!x._arc).map(x=>({x,b:personBal(x.id)})).filter(r=>r.b.length).sort((u,v)=>titleOf('person',u.x).localeCompare(titleOf('person',v.x)));
    return `<p class="mut">${t('rpPickHint')}</p>`+tbl([t('rpPerson'),t('rpOwesMe'),t('rpIOwe')],P.map(({x,b})=>`<tr><td><a href="javascript:void 0" data-act="rpPid" data-v="${esc(x.id)}">${esc(titleOf('person',x))}</a></td><td class="n pos">${b.filter(([,n])=>n>0).map(([c,n])=>esc(m(n,c))).join('<br>')}</td><td class="n neg">${b.filter(([,n])=>n<0).map(([c,n])=>esc(m(-n,c))).join('<br>')}</td></tr>`))}
  const A=fullRows(p.id),pre=r=>R.from&&String(r.x.date)<R.from,L=A.filter(r=>!pre(r)&&inRange(String(r.x.date))),T={};
  for(const r of A){if(r.kind==='via')continue;const c=r.x.amount.c,y=T[c]||(T[c]={start:0,give:0,take:0,end:0}),v=(r.kind==='give'?1:-1)*r.x.amount.n;if(pre(r))y.start+=v;else if(inRange(String(r.x.date))){y[r.kind]+=r.x.amount.n}}
  for(const y of Object.values(T))y.end=y.start+y.give-y.take;
  const lbl=v=>v>0?t('rpOwesMe'):v<0?t('rpIOwe'):t('pEven'),run={...Object.fromEntries(Object.entries(T).map(([c,y])=>[c,y.start]))};
  const rows=[...Object.entries(T).filter(([,y])=>y.start).map(([c,y])=>`<tr class="tot"><td>${esc(dateText(R.from))}</td><td>${t('rbPrev')}</td><td></td><td></td><td class="n"><b>${esc(m(y.start,c))}</b></td></tr>`),
   ...L.map(r=>{const c=r.x.amount.c,n=r.x.amount.n;if(r.kind!=='via')run[c]=(run[c]||0)+(r.kind==='give'?n:-n);return `<tr><td><a href="${KINDS.tx.home}/${esc(r.x.id)}">${esc(dateText(r.x.date))}</a></td><td>${esc(r.x.memo||r.src||'')}${r.kind==='via'?' <i>('+esc(t('viaTitle'))+')</i>':''}</td>${N(r.kind==='give'?n:0,c,'pos')}${N(r.kind==='take'?n:0,c,'neg')}<td class="n">${r.kind==='via'?'':esc(m(run[c],c))}</td></tr>`})];
  return Object.entries(T).map(([c,y])=>K([...(y.start?[[t('rbPrev')+' · '+c,m(y.start,c)]]:[]),['📤 '+t('stGive'),m(y.give,c)],['📥 '+t('stTake'),m(y.take,c)],[lbl(y.end),m(Math.abs(y.end),c),y.end<0?'neg':'pos']])).join('')+
   tbl([t('rpDate'),t('rpMemo'),t('stGive'),t('stTake'),t('rpBal')],rows,Object.entries(T).map(([c,y])=>`<tr><td colspan="2">${t('rpTot')} · ${c}</td>${N(y.give,c)}${N(y.take,c)}<td class="n">${esc(m(y.end,c))}</td></tr>`).join(''));
}
/* البناء: لكل معلم/مورّد شو إله (اتفاق + فواتير مواد) وشو وصله (دفعات)، والباقي. بفلتر شخص/مرحلة/فترة */
const C0='ILS',stOk=s=>!R.stg||s===R.stg;
function ledger(pid){const E=[],hasMat=live('mat').some(r=>r.who===pid);
  for(const d of live('deal'))if(d.who===pid&&stOk(d.stage)){const v=Math.round(((+d.qA||+d.qE||0)*(+d.pA||+d.pE||0))*100);if(v)E.push({date:'',desc:'🤝 '+(d.name||''),own:v,paid:0,href:KINDS.deal.home+'/'+d.id})}
  if(hasMat&&!R.stg){const M=matLedger(pid);if(M.open)E.push({date:M.open.date,desc:'📦 '+t('rbOpen'),own:M.open.n,paid:0,open:1});
    for(const r of M.rows){const n=r.amount?.n||0,ty=r.ty;E.push({date:r.date||'',desc:(ty==='inv'?'🧾 ':ty==='ret'?'↩️ ':'💵 ')+(r.inv||'')+(r.memo?' · '+r.memo:''),own:ty==='inv'?n:ty==='ret'?-n:0,paid:ty==='rcv'||ty==='pay'?n:0,href:KINDS.mat.home+'/'+r.id})}}
  else if(hasMat)for(const r of live('mat'))if(r.who===pid&&stOk(r.stage)){const n=r.amount?.n||0;E.push({date:r.date||'',desc:'🧾 '+(r.inv||''),own:r.ty==='inv'?n:r.ty==='ret'?-n:0,paid:r.ty==='rcv'||r.ty==='pay'?n:0,href:KINDS.mat.home+'/'+r.id})}
  for(const x of live('cost'))if(x.who===pid&&x.amount&&stOk(x.stage))E.push({date:x.date||'',desc:'💵 '+(x.item||x.memo||''),own:0,paid:hasMat?0:x.amount.n,book:hasMat?x.amount.n:0,href:KINDS.cost.home+'/'+x.id});
  return E.sort((a,b)=>a.date.localeCompare(b.date))}
function sumL(E){const pre=E.filter(e=>R.from&&e.date&&e.date<R.from),inn=E.filter(e=>!(R.from&&e.date&&e.date<R.from)&&(!R.to||!e.date||e.date<=R.to)),S=(L,f)=>L.reduce((a,e)=>a+(e[f]||0),0);
  return {start:S(pre,'own')-S(pre,'paid'),inn,own:S(inn,'own'),paid:S(inn,'paid'),book:S(inn,'book')}}
export const buildPeople=()=>{const ids=new Set([...live('cost'),...live('deal'),...live('mat')].map(r=>r.who).filter(Boolean));return [...ids].map(id=>data.get('person',id)).filter(p=>p&&!p._del).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b)))};
function build(){
  if(R.sup){const E=ledger(R.sup),T=sumL(E),bal=T.start+T.own-T.paid;let run=T.start;
    const rows=T.inn.map(e=>{run+=(e.own||0)-(e.paid||0);return `<tr class="${e.open?'tot':''}"><td>${e.date?esc(dateText(e.date)):''}</td><td>${e.href?`<a href="${e.href}">${esc(e.desc)}</a>`:esc(e.desc)}</td>${N(e.own>0?e.own:0,C0)}${N(e.paid||(e.own<0?-e.own:0),C0)}<td class="n">${e.book?esc(m(e.book,C0)):''}</td><td class="n"><b>${esc(m(run,C0))}</b></td></tr>`});
    if(T.start)rows.unshift(`<tr class="tot"><td>${R.from?esc(dateText(R.from)):''}</td><td>${t('rbPrev')}</td><td></td><td></td><td></td><td class="n"><b>${esc(m(T.start,C0))}</b></td></tr>`);
    return K([...(T.start?[[t('rbPrev'),m(T.start,C0)]]:[]),[T.start||R.to?t('rbOwnP'):t('rbOwn'),m(T.own,C0)],[T.start||R.to?t('rbPaidP'):t('rbPaid'),m(T.paid,C0),'pos'],[bal>=0?t('rbDue'):t('rbOver'),m(Math.abs(bal),C0),bal>0?'neg':'pos']])+
     (T.book?`<p class="mut">${t('rbBookNote',{x:m(T.book,C0)})}</p>`:'')+
     tbl([t('rpDate'),t('rpMemo'),t('rbOwn'),t('rbPaid'),t('rbBook'),t('rpBal')],rows,`<tr><td colspan="2">${t('rpTot')}</td>${N(T.own,C0)}${N(T.paid,C0)}<td class="n">${T.book?esc(m(T.book,C0)):''}</td><td class="n">${esc(m(bal,C0))}</td></tr>`)}
  const P=buildPeople().map(p=>{const T=sumL(ledger(p.id));return {p,own:T.start+T.own,paid:T.paid,bal:T.start+T.own-T.paid}}).filter(x=>x.own||x.paid),S=f=>P.reduce((a,x)=>a+x[f],0);
  const S0=live('stage').sort((a,b)=>(a.from||'').localeCompare(b.from||'')),C=live('cost').filter(x=>x.amount&&inRange(x.date||'')&&stOk(x.stage)),G={};
  for(const x of C){const c=x.amount.c,g=G[c]||(G[c]=new Map());g.set(x.stage||'',(g.get(x.stage||'')||0)+x.amount.n)}
  return K([[t('rbOwn'),m(S('own'),C0)],[t('rbPaid'),m(S('paid'),C0),'pos'],[t('rbDue'),m(S('bal'),C0),'neg']])+
   `<h2>👷 ${t('rbPeople')}</h2>`+tbl([t('rpPerson'),t('rbOwn'),t('rbPaid'),t('rbDue')],P.sort((a,b)=>b.bal-a.bal).map(x=>`<tr><td><a href="javascript:void 0" data-act="rbSup" data-v="${esc(x.p.id)}">${esc(titleOf('person',x.p))}</a></td>${N(x.own,C0)}${N(x.paid,C0,'pos')}${N(x.bal,C0,x.bal>0?'neg':'pos')}</tr>`),`<tr><td>${t('rpTot')}</td>${N(S('own'),C0)}${N(S('paid'),C0)}${N(S('bal'),C0)}</tr>`)+
   Object.entries(G).map(([c,g])=>{const tot=[...g.values()].reduce((a,b)=>a+b,0),rows=[...S0.map(s=>[s.id,s]),['',null]].filter(([id])=>g.get(id)).map(([id,s])=>`<tr><td>${esc(s?s.name||'?':t('rpNoItem'))}</td>${N(g.get(id),c)}<td class="n">${Math.round(g.get(id)/tot*100)}%</td></tr>`);
    return `<h2>🧱 ${t('rbByStage')} · ${c}</h2>`+tbl([t('rpStage'),t('rpAmt'),'%'],rows,`<tr><td>${t('rpTot')}</td>${N(tot,c)}<td></td></tr>`)}).join('')}
const BODY={period,acct,items,banks,people,ppl,party,build};
/* بس الناس اللي إلهم حركات (دفعات، مصاريف، اتفاقات، مواد) */
function dealt(){const ids=new Set();for(const x of live('tx'))for(const k of ['person','who','via'])if(x[k])ids.add(x[k]);for(const k of ['cost','deal','mat'])for(const r of live(k))if(r.who)ids.add(r.who);
  for(const a of live('acct'))if(a.owner&&ids.size&&live('tx').some(x=>x.from===a.id||x.to===a.id))ids.add(a.owner);
  return [...ids].map(id=>data.get('person',id)).filter(p=>p&&!p._del).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b),'ar'))}
function pGroups(P){const O=ROLES(),en=document.documentElement.lang==='en'?1:0,used=new Set(),out=[];
  for(const [k,n] of O){const L=P.filter(p=>!used.has(p.id)&&p.roles?.includes(k));L.forEach(p=>used.add(p.id));if(L.length)out.push([n[en],L])}
  const rest=P.filter(p=>!used.has(p.id));if(rest.length)out.push([t('rpNoRole'),rest]);
  return out.map(([g,L])=>`<optgroup label="${esc(g)} (${L.length})">${L.map(p=>`<option value="${esc(p.id)}" ${p.id===R.pid?'selected':''}>${esc(titleOf('person',p))}</option>`).join('')}</optgroup>`).join('')}
const qRange=v=>{const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),f=(Y,M,D)=>new Date(Date.UTC(Y,M,D)).toISOString().slice(0,10);return v==='m'?[f(y,mo,1),f(y,mo+1,0)]:v==='pm'?[f(y,mo-1,1),f(y,mo,0)]:v==='y'?[f(y,0,1),f(y,11,31)]:['','']};
const qAct=()=>['m','pm','y',''].find(v=>{const [a,b]=qRange(v);return a===R.from&&b===R.to})??'x';
function opts(x){
  const A=live('acct').filter(a=>!a._arc).sort((a,b)=>(a.name||'').localeCompare(b.name||'')),P=dealt();
  const yrs=[...new Set(live('tx').map(x=>x.date?.slice(0,4)).filter(Boolean))].sort().reverse();
  return `<div class="rpbar">${R.k==='acct'?`<label class="fld"><span>${t('rpPickAcct')}</span><select data-change="rpAcct"><option value="">—</option>${A.map(a=>`<option value="${esc(a.id)}" ${a.id===R.acct?'selected':''}>${esc(KINDS.acct.name?.(a)||a.name)} · ${esc(a.coin||'')}</option>`).join('')}</select></label>`:''}
   ${R.k==='build'?`<label class="fld"><span>${t('rbPick')}</span><select data-change="rbSup"><option value="">${t('rbAllP')}</option>${buildPeople().map(p=>`<option value="${esc(p.id)}" ${p.id===R.sup?'selected':''}>${esc(titleOf('person',p))}</option>`).join('')}</select></label><label class="fld"><span>${t('rpStage')}</span><select data-change="rbStg"><option value="">${t('rbAllS')}</option>${live('stage').sort((a,b)=>(a.from||'').localeCompare(b.from||'')).map(s=>`<option value="${esc(s.id)}" ${s.id===R.stg?'selected':''}>${esc(s.name||'?')}</option>`).join('')}</select></label>`:''}
   ${R.k==='party'?`<label class="fld"><span>${t('rpPickP')}</span><select data-change="rpPid"><option value="">—</option>${pGroups(P)}</select></label>`:''}
   ${x[4]?`<label class="fld"><span>${t('rpFrom')}</span><input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${R.from?esc(dateText(R.from)):''}" data-change="rpFrom"></label><label class="fld"><span>${t('rpTo')}</span><input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${R.to?esc(dateText(R.to)):''}" data-change="rpTo"></label><span class="qbtns">${[['m',t('rpThisM')],['pm',t('rpLastM')],['y',t('rpThisY')],['',t('totAll')]].map(([v,n])=>`<button class="btn sm ${qAct()===v?'p':''}" data-act="rpQuick" data-v="${v}">${esc(n)}</button>`).join('')}</span>`:''}
   ${R.k==='items'?yrs.map(y=>`<button class="btn sm ${y===R.yr?'p':''}" data-act="rpYr" data-v="${y}">${y}</button>`).join(''):''}</div>
   <div class="rpact"><label class="chk"><input type="checkbox" data-change="rpSig" ${R.sig?'checked':''}> ✍️ ${t('rpSig')}</label><label class="chk"><input type="checkbox" data-change="rpSig2" ${R.sig2?'checked':''}> ✍️ ${t('rpSig2')}</label>
   <button class="btn p" data-act="rpPrint">🖨 ${t('rpPrintPdf')}</button><button class="btn" data-act="rpCsv">⬇ Excel</button></div>`;
}
export function reportsBody(){
  const x=cur();
  if(!x)return LIST().map(([i,n,L])=>`<section class="panel"><h2>${i} ${esc(n)}</h2><div class="rcards">${L.map(([k,ic,nm,ds])=>`<button class="rcard" data-act="rpK" data-v="${k}"><i>${ic}</i><b>${esc(nm)}</b><small>${esc(ds)}</small></button>`).join('')}</div></section>`).join('');
  const sub=[R.k==='acct'&&data.get('acct',R.acct)?.name,R.k==='party'&&R.pid&&titleOf('person',data.get('person',R.pid)),R.k==='items'&&R.yr,R.k==='build'&&R.sup&&titleOf('person',data.get('person',R.sup)),R.k==='build'&&R.stg&&data.get('stage',R.stg)?.name,x[4]&&(R.from||R.to)?`${R.from?dateText(R.from):'…'} – ${R.to?dateText(R.to):'…'}`:x[4]?t('totAll'):''].filter(Boolean).join(' · ');
  const d=new Date(),now=`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  const nav=`<aside class="rpnav np">${LIST().map(([i,n,L])=>`<div class="rpg"><small>${i} ${esc(n)}</small>${L.map(([k,ic,nm])=>`<button data-act="rpK" data-v="${k}" aria-pressed="${k===R.k}">${ic} ${esc(nm)}</button>`).join('')}</div>`).join('')}</aside>`;
  return `<div class="rpl">${nav}<div class="rpmain"><section class="panel np rpopts">${opts(x)}</section>
  <article class="paper" id="paper" data-title="${esc(x[2])}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>${x[1]} ${esc(x[2])}</b></div><div>${esc(sub)}</div></div><div>${t('rpPrinted')}: ${now}</div></div>
   ${BODY[R.k]()}
   ${R.sig||R.sig2?`<div class="sig">${R.sig?`<div>${t('rpSigLine')}: ............</div>`:''}${R.sig2?`<div>${t('rpSig2Line')}: ............</div>`:''}<div>${t('rpDate')}: ............</div></div>`:''}</article></div></div>`;
}
actions.rpK=v=>{R.k=v;data.redraw();scrollTo(0,0);setTimeout(()=>document.querySelector('.rpnav [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'}),60)};
actions.rpYr=v=>{R.yr=v;data.redraw()};
actions.rpQuick=v=>{const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),f=(Y,M,D)=>new Date(Date.UTC(Y,M,D)).toISOString().slice(0,10);
  [R.from,R.to]=v==='m'?[f(y,mo,1),f(y,mo+1,0)]:v==='pm'?[f(y,mo-1,1),f(y,mo,0)]:v==='y'?[f(y,0,1),f(y,11,31)]:['',''];data.redraw()};
actions.rpPrint=()=>{const b=document.body,ot=document.title,p=document.getElementById('paper');b.classList.add('printing');document.title=(p?.dataset.title||ot);const off=()=>{b.classList.remove('printing');document.title=ot;removeEventListener('afterprint',off)};addEventListener('afterprint',off);print()};
actions.rpCsv=()=>{const p=document.getElementById('paper');if(!p)return;const L=[...p.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>'"'+c.innerText.replace(/"/g,'""').replace(/\n/g,' ')+'"').join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}));a.download=(p.dataset.title||'report')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
/* تاريخ مكتوب يوم/شهر/سنة → 2026-11-05؛ فاضي = بلا حد؛ غلط = بنرجّع القديم */
const pDate=v=>{v=v.trim();if(!v)return '';const m=v.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/);if(!m)return null;const [d,mo,y]=[+m[1],+m[2],+m[3]],x=new Date(Date.UTC(y,mo-1,d));return x.getUTCDate()===d&&x.getUTCMonth()===mo-1&&y>1900?x.toISOString().slice(0,10):null};
changes.rpFrom=i=>{const v=pDate(i.value);if(v===null){i.classList.add('bad');return}R.from=v;data.redraw()};
changes.rpTo=i=>{const v=pDate(i.value);if(v===null){i.classList.add('bad');return}R.to=v;data.redraw()};
document.addEventListener('input',e=>{const el=e.target;if(!el.classList?.contains('dtx'))return;el.classList.remove('bad');if(e.inputType?.startsWith('delete'))return;const d=el.value.replace(/\D/g,'').slice(0,8);el.value=d.length>4?d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4):d.length>2?d.slice(0,2)+'/'+d.slice(2):d});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList?.contains('dtx'))e.target.dispatchEvent(new Event('change',{bubbles:true}))});
changes.rpAcct=i=>{R.acct=i.value;data.redraw()};
actions.rbSup=v=>{R.sup=v;data.redraw();scrollTo(0,0)};
changes.rbSup=i=>{R.sup=i.value;data.redraw()};
changes.rbStg=i=>{R.stg=i.value;data.redraw()};
actions.rpPid=v=>{R.pid=v;data.redraw();scrollTo(0,0)};
actions.rpAcct=v=>{R.acct=v;data.redraw();scrollTo(0,0)};
changes.rpPid=i=>{R.pid=i.value;data.redraw()};
changes.rpSig=i=>{R.sig=i.checked;localStorage.setItem('j1.rsig',R.sig?'1':'0');data.redraw()};
changes.rpSig2=i=>{R.sig2=i.checked;localStorage.setItem('j1.rsig2',R.sig2?'1':'0');data.redraw()};
/* من صفحة الشخص أو الحساب: افتح تقريره */
export const openReport=(k,id)=>{R.k=k;if(k==='acct')R.acct=id;if(k==='party')R.pid=id;location.hash='#/reports/center'};
