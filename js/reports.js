/* مركز التقارير بتصميم الموقع القديم: بطاقات التقارير، ولكل تقرير ورقة (راس غامق، مربعات أرقام، جداول، توقيع اختياري) بتنطبع لحالها */
import {printPaper} from './repwin.js';
import {KINDS,isOrg,TP,tpOf} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf,decimals} from './fields.js';
import {t,pick} from './i18n.js';
import {esc,actions,changes,pDate,viewObj} from './ui.js';
import {funding} from './funding.js';
import {effect,balances,netBal,totals,SAVING,flag} from './money.js';
import {countries} from './ccbar.js';
import {fullRows,bldRows} from './stmt.js';
import {me} from './vault.js';
import {matLedger,ITM} from './matui.js';
import {conOf,dealV} from './supbal.js';
import {kids} from './build.js';
const R={cty:'',sup:'',stg:'',k:'',from:'',to:'',acct:'',pid:'',yr:String(new Date().getFullYear()),sig:localStorage.getItem('j1.rsig')!=='0',sig2:localStorage.getItem('j1.rsig2')==='1'};
viewObj(R,['sig','sig2']);
const m=(n,c)=>moneyText({n,c})+' '+c,live=k=>data.list(k).filter(r=>!r._del);
const inRange=d=>(!R.from||d>=R.from)&&(!R.to||d<=R.to);
const tbl=(H,rows,foot)=>`<table><thead><tr>${H.map(h=>`<th class="${/^\d+$|%/.test(String(h))?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${H.length}">${t('rpNone')}</td></tr>`}</tbody>${foot?`<tfoot>${foot}</tfoot>`:''}</table>`;
const N=(n,c,cls='')=>`<td class="n ${cls}">${n?esc(m(n,c)):''}</td>`;
const K=L=>`<div class="k">${L.map(([l,v,cls])=>`<div><small>${esc(l)}</small><b class="${cls||''}">${esc(v)}</b></div>`).join('')}</div>`;
function period(){
  const isF=funding(),L=live('tx').filter(x=>(x.type==='in'||x.type==='out')&&!isF(x)&&x.amount&&inRange(x.date)&&(!R.cur||x.amount.c===R.cur)),G={};
  for(const x of L){const c=x.amount.c,g=G[c]||(G[c]={in:new Map(),out:new Map()}),k=x.item||'',M=g[x.type];M.set(k,(M.get(k)||0)+x.amount.n)}
  return Object.entries(G).map(([c,g])=>{const sum=M=>[...M.values()].reduce((a,b)=>a+b,0),I=sum(g.in),O=sum(g.out),srt=M=>[...M].sort((a,b)=>b[1]-a[1]),rows=(M,tot)=>srt(M).map(([k,n])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${N(n,c)}<td class="n">${tot?Math.round(n/tot*100):0}%</td></tr>`);
    return `<h2>${c}</h2>`+K([[t('rpNet'),m(I-O,c),I-O<0?'neg':'pos'],['💰 '+t('rpIn'),m(I,c)],['💸 '+t('rpOut'),m(O,c)]])+
     `<h2>💸 ${t('rpOut')}</h2>${tbl([t('rpItem'),t('rpAmt'),'%'],rows(g.out,O),`<tr><td>${t('rpTot')}</td>${N(O,c)}<td></td></tr>`)}<h2>💰 ${t('rpIn')}</h2>${tbl([t('rpItem'),t('rpAmt'),'%'],rows(g.in,I),`<tr><td>${t('rpTot')}</td>${N(I,c)}<td></td></tr>`)}`}).join('')||`<p>${t('rpNone')}</p>`;
}
function acct(){
  const a=data.get('acct',R.acct);if(!a){const B=balances();return `<p class="mut">${t('rpPickHint')}</p>`+[...new Set([...countries(),''])].filter(c=>!R.cty||(c||'-')===R.cty).map(c=>[c,live('acct').filter(x=>!x._arc&&(x.country||'')===c)]).filter(g=>g[1].length).map(([c,G])=>`<h2>${flag(c)}${esc(ccName(c))} (${G.length})</h2>`+tbl([t('rpAcctN'),t('rpCoin'),t('rpBal')],G.sort((u,v)=>(u.name||'').localeCompare(v.name||'')).map(x=>`<tr><td><a href="javascript:void 0" data-act="rpAcct" data-v="${esc(x.id)}">${esc(KINDS.acct.name?.(x)||x.name||'')}</a></td><td>${esc(x.coin||'')}</td><td class="n">${B.has(x.id)?esc(m(B.get(x.id),x.coin)):''}</td></tr>`))).join('')}const c=a.coin,L=live('tx').flatMap(x=>effect(x).filter(e=>e[0]===a.id).map(e=>({x,n:e[1]}))).sort((p,q)=>p.x.date<q.x.date?-1:p.x.date>q.x.date?1:0);
  let run=(a.open?.n||0)+L.filter(r=>R.from&&r.x.date<R.from).reduce((s,r)=>s+r.n,0);const start=run;let I=0,O=0;
  const rows=L.filter(r=>inRange(r.x.date)).map(({x,n})=>{run+=n;n>0?I+=n:O-=n;return `<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(x.memo||(x.item?itemName(item(x.item)):'')||(x.person?titleOf('person',data.get('person',x.person)):'')||'—')}</td>${N(n>0?n:0,c,'pos')}${N(n<0?-n:0,c,'neg')}<td class="n">${esc(m(run,c))}</td></tr>`});
  if(R.from)rows.unshift(`<tr class="tot"><td>${esc(dateText(R.from))}</td><td>${t('rbPrev')}</td><td></td><td></td><td class="n"><b>${esc(m(start,c))}</b></td></tr>`);
  return K([[t('rpStart'),m(start,c)],['💰 '+t('rpIn'),m(I,c)],['💸 '+t('rpOut'),m(O,c)],[t('rpEnd'),m(run,c),run<0?'neg':'pos']])+tbl([t('rpDate'),t('rpMemo'),t('rpIn'),t('rpOut'),t('rpBal')],rows,`<tr><td colspan="2">${t('rpTot')}</td>${N(I,c)}${N(O,c)}<td class="n">${esc(m(run,c))}</td></tr>`);
}
function items(){
  const L=live('tx').filter(x=>x.type==='out'&&x.amount&&x.date?.startsWith(R.yr)&&(!R.cur||x.amount.c===R.cur)),G={};
  for(const x of L){const c=x.amount.c,k=x.item||'',g=G[c]||(G[c]=new Map()),r=g.get(k)||g.set(k,Array(12).fill(0)).get(k);r[+x.date.slice(5,7)-1]+=x.amount.n}
  return Object.entries(G).map(([c,g])=>{const sh=n=>n?Math.round(n/10**decimals(c)).toLocaleString('en'):'',s=r=>r.reduce((a,v)=>a+v,0);
    const rows=[...g].sort((a,b)=>s(b[1])-s(a[1])).map(([k,r])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${r.map(v=>`<td class="n">${sh(v)}</td>`).join('')}<td class="n"><b>${sh(s(r))}</b></td></tr>`),tot=Array(12).fill(0).map((_,i)=>[...g.values()].reduce((a,r)=>a+r[i],0));
    return `<h2>💸 ${c} · ${R.yr}</h2>`+tbl([t('rpItem'),...Array.from({length:12},(_,i)=>i+1),t('rpTot')],rows,`<tr><td>${t('rpTot')}</td>${tot.map(v=>`<td class="n">${sh(v)}</td>`).join('')}<td class="n">${sh(s(tot))}</td></tr>`)}).join('')||`<p>${t('rpNone')}</p>`;
}
const ccName=cc=>cc?new Intl.DisplayNames(document.documentElement.lang||'ar',{type:'region'}).of(cc):'—';
function banks(){
  return totals().map(x=>`<h2>${esc(ccName(x.cc))} · ${esc(m(x.n,x.cur))}${x.miss?' *':''}</h2>`+tbl([t('rpBank'),t('rpAcctN'),t('rpCoin'),t('rpBal')],x.L.flatMap(b=>b.A.map(({a,b:n},i)=>`<tr><td>${i?'':`<b>${esc(b.bank)}</b>`}</td><td>${esc(KINDS.acct.name(a))}</td><td>${esc(a.coin||'')}</td><td class="n ${n<0?'neg':''}">${esc(m(n,a.coin))}</td></tr>`).concat(b.A.length>1?[`<tr><td></td><td colspan="2"><i>${t('rpTot')} ${esc(b.bank)}</i></td><td class="n"><b>${esc((b.trust?'(':'')+m(b.n,x.cur)+(b.trust?')':''))}</b></td></tr>`]:[])),`<tr><td colspan="3">${t('rpTot')} ${esc(ccName(x.cc))}</td><td class="n">${esc(m(x.n,x.cur))}</td></tr>`)).join('')||`<p>${t('rpNone')}</p>`;
}
/* الديون: عليّ ولمين، وإلي عند مين. كل اسم مرة وحدة برصيده الموحّد، ومعهم البطاقات والحسابات اللي بالسالب */
function people(){
  const sv=SAVING.ids(),last=new Map(),B=balances(),I=[],O=[];
  for(const x of live('tx'))for(const id of [x.person,x.who])if(id&&(x.date||'')>(last.get(id)||''))last.set(id,x.date);
  for(const p of live('person')){if(sv.has(p.id))continue;for(const [c,n] of netBal(p.id)){const r={nm:titleOf('person',p),id:p.id,h:KINDS.person.home+'/'+p.id,k:p.roles?.includes('worker')?t('dbW'):p.roles?.includes('sup')?t('dbS'):isOrg(p)?pick(TP[tpOf(p)][1]):t('dbP'),arc:p._arc,d:last.get(p.id),c,n:Math.abs(n)};(n<0?I:O).push(r)}}
  for(const a of live('acct')){const n=B.get(a.id)||0;if(!a._arc&&n<0)I.push({nm:KINDS.acct.name?.(a)||a.name,h:KINDS.acct.home+'/'+a.id,k:t(a.type==='card'?'dbC':'dbA'),c:a.coin,n:-n})}
  const sum=L=>{const M={};for(const r of L)M[r.c]=(M[r.c]||0)+r.n;return Object.entries(M).sort()},cur=['JOD','ILS','AED','USD'],by=(a,b)=>(cur.indexOf(a.c)+9)%9-(cur.indexOf(b.c)+9)%9||b.n-a.n;
  const tab=(L,cl)=>L.length?tbl([t('rpPerson'),t('dbK'),t('dbL'),t('rpAmt')],L.sort(by).map(r=>`<tr><td>${r.id?`<a href="#/reports/center" data-act="openRep" data-v="full:${esc(r.id)}">${esc(r.nm)}</a>`:`<a href="${esc(r.h)}">${esc(r.nm)}</a>`}${r.arc?' 🗄️ '+t('fArc'):''}</td><td>${esc(r.k)}</td><td class="n">${r.d?esc(dateText(r.d)):''}</td><td class="n ${cl}">${esc(m(r.n,r.c))}</td></tr>`),sum(L).map(([c,n])=>`<tr><td colspan="3">${t('rpTot')} · ${c}</td><td class="n">${esc(m(n,c))}</td></tr>`).join('')):`<p class="none">${t('dbNone')}</p>`;
  return K([...sum(I).map(([c,n])=>[t('dbMe')+' · '+c,m(n,c),'neg']),...sum(O).map(([c,n])=>[t('dbTh')+' · '+c,m(n,c),'pos'])])+`<h2>🔴 ${t('dbI')} (${I.length})</h2>`+tab(I,'neg')+`<h2>🟢 ${t('dbO')} (${O.length})</h2>`+tab(O,'pos')+`<p class="mut">${t('dbNote')}</p>`;
}
export const isDead=p=>!!(p.dod||p.roles?.includes('dead'));
const ROLES=()=>KINDS.person.sections.flatMap(s=>Object.entries(s.f)).find(([k])=>k==='roles')[1].o;
function ppl(){
  const AA=live('person').filter(p=>!p._arc&&(R.all||!isDead(p))),P=AA.filter(p=>!isOrg(p)),OG=AA.filter(isOrg),O=ROLES(),G=[...O.map(([k,n])=>[k,n[document.documentElement.lang==='en'?1:0]]),['',t('rpNoRole')]];
  return K([[t('rpPplN'),String(P.length)],...(OG.length?[[t('rpOrgs'),String(OG.length)]]:[]),...O.map(([k,n])=>[n[document.documentElement.lang==='en'?1:0],String(P.filter(p=>p.roles?.includes(k)).length)]).filter(x=>x[1]!=='0').slice(0,5)])+
   [...G,['~',t('rpOrgs')]].map(([k,n])=>{const L=(k==='~'?OG:P.filter(p=>k?p.roles?.includes(k):!p.roles?.length)).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b)));return L.length?`<h2>${esc(n)} (${L.length})</h2>`+tbl([t('rpPerson'),t('rpTel'),t('rpCty'),t('rpBal')],L.map(p=>`<tr><td>${esc(titleOf('person',p))}</td><td class="n">${esc(p.tel||'')}</td><td>${esc(p.cty||'')}</td><td class="n">${netBal(p.id).map(([c,n])=>esc(m(n,c))).join('<br>')}</td></tr>`)):''}).join('');
}
/* شو انصرف على الشخص (خانة «على مين من العائلة؟»): للعلم، ما بتدخل بالرصيد */
export const memRows=pid=>live('tx').filter(x=>x.mem===pid&&x.who!==pid&&x.type==='out'&&x.amount&&!x._arc&&(!R.cur||x.amount.c===R.cur)&&inRange(String(x.date||''))).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
function memTbl(pid){const L=memRows(pid),S={};if(!L.length)return '';for(const x of L)S[x.amount.c]=(S[x.amount.c]||0)+x.amount.n;
  return `<h2>🧾 ${t('rpMem')} (${L.length})</h2><p class="mut">${t('rpMemN')}</p>`+tbl([t('rpDate'),t('rpMemo'),t('rpItem'),t('rpAcctN'),t('rpAmt')],L.map(x=>`<tr><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(x.memo||'')}</td><td>${esc(x.item?itemName(item(x.item)):'')}</td><td>${esc(x.from?titleOf('acct',data.get('acct',x.from)):'')}</td>${N(x.amount.n,x.amount.c)}</tr>`),Object.entries(S).map(([c,n])=>`<tr><td colspan="4">${t('rpTot')} · ${c}</td>${N(n,c)}</tr>`).join(''))}
function party(){
  const p=data.get('person',R.pid);
  if(!p){const P=live('person').filter(x=>!x._arc).map(x=>({x,b:netBal(x.id)})).filter(r=>r.b.length).sort((u,v)=>titleOf('person',u.x).localeCompare(titleOf('person',v.x)));
    return `<p class="mut">${t('rpPickHint')}</p>`+tbl([t('rpPerson'),t('rpOwesMe'),t('rpIOwe')],P.map(({x,b})=>`<tr><td><a href="javascript:void 0" data-act="rpPid" data-v="${esc(x.id)}">${esc(titleOf('person',x))}</a></td><td class="n pos">${b.filter(([,n])=>n>0).map(([c,n])=>esc(m(n,c))).join('<br>')}</td><td class="n neg">${b.filter(([,n])=>n<0).map(([c,n])=>esc(m(-n,c))).join('<br>')}</td></tr>`))}
  const A=fullRows(p.id).filter(r=>!R.cur||r.x.amount.c===R.cur),pre=r=>R.from&&String(r.x.date)<R.from,L=A.filter(r=>!pre(r)&&inRange(String(r.x.date))),T={};
  for(const r of A){if(r.kind==='via'||r.kind==='bld')continue;const c=r.x.amount.c,y=T[c]||(T[c]={start:0,give:0,take:0,end:0}),v=(r.kind==='give'?1:-1)*r.x.amount.n;if(pre(r))y.start+=v;else if(inRange(String(r.x.date))){y[r.kind]+=r.x.amount.n}}
  for(const y of Object.values(T))y.end=y.start+y.give-y.take;
  const lbl=v=>v>0?t('rpOwesMe'):v<0?t('rpIOwe'):t('pEven'),run={...Object.fromEntries(Object.entries(T).map(([c,y])=>[c,y.start]))};
  const V=L.filter(r=>r.kind==='via'),vS={};for(const r of V)vS[r.x.amount.c]=(vS[r.x.amount.c]||0)+r.x.amount.n;
  const rows=[...Object.entries(T).filter(([,y])=>y.start).map(([c,y])=>`<tr class="tot"><td>${esc(dateText(R.from))}</td><td>${t('rbPrev')}</td><td></td><td></td><td class="n"><b>${esc(m(y.start,c))}</b></td></tr>`),
   ...L.filter(r=>r.kind!=='via').map(r=>{const c=r.x.amount.c,n=r.x.amount.n;if(r.kind!=='via'&&r.kind!=='bld')run[c]=(run[c]||0)+(r.kind==='give'?n:-n);return `<tr><td><a href="${KINDS.tx.home}/${esc(r.x.id)}">${esc(dateText(r.x.date))}</a></td><td>${esc(r.x.memo||r.src||'')}${r.kind==='via'?' <i>('+esc(t('viaTitle'))+')</i>':''}${r.kind==='bld'?` <i>(🧱 ${esc(m(n,c))} · ${esc(t('bldPay'))})</i>`:''}</td>${N(r.kind==='give'?n:0,c,'pos')}${N(r.kind==='take'?n:0,c,'neg')}<td class="n">${r.kind==='via'||r.kind==='bld'?'':esc(m(run[c],c))}</td></tr>`})];
  const bl=R.cur&&R.cur!=='ILS'?[]:bldRows(p.id,A.reduce((s,r)=>s+(r.x.amount.c!=='ILS'?0:r.kind==='give'?r.x.amount.n:r.kind==='take'?-r.x.amount.n:0),0));
  return (bl.length?K(bl.map(([l,v,c])=>['🧱 '+l,v,c])):'')+Object.entries(T).map(([c,y])=>K([...(y.start?[[t('rbPrev')+' · '+c,m(y.start,c)]]:[]),['📤 '+t('stGive'),m(y.give,c)],['📥 '+t('stTake'),m(y.take,c)],[lbl(y.end),m(Math.abs(y.end),c),y.end<0?'neg':'pos']])).join('')+
   (rows.length||!V.length&&!memRows(p.id).length?tbl([t('rpDate'),t('rpMemo'),t('stGive'),t('stTake'),t('rpBal')],rows,Object.entries(T).map(([c,y])=>`<tr><td colspan="2">${t('rpTot')} · ${c}</td>${N(y.give,c)}${N(y.take,c)}<td class="n">${esc(m(y.end,c))}</td></tr>`).join('')):'')+(V.length?`<h2>🔁 ${t('viaTitle')}</h2>`+tbl([t('rpDate'),t('rpMemo'),t('stSrc'),t('rpAmt')],V.map(r=>`<tr><td><a href="${KINDS.tx.home}/${esc(r.x.id)}">${esc(dateText(r.x.date))}</a></td><td>${esc(r.x.memo||'')}</td><td>${esc(r.src||'')}</td>${N(r.x.amount.n,r.x.amount.c)}</tr>`),Object.entries(vS).map(([c,n])=>`<tr><td colspan="3">${t('rpTot')} · ${c}</td>${N(n,c)}</tr>`).join('')):'')+memTbl(p.id);
}
/* البناء: لكل معلم/مورّد شو إله (اتفاق + فواتير مواد) وشو وصله (دفعات)، والباقي. بفلتر شخص/مرحلة/فترة */
const C0='ILS',stOk=s=>!R.stg||s===R.stg;
function ledger(pid){const E=[],hasMat=live('mat').some(r=>r.who===pid);
  const X=conOf(pid,R.stg?new Set(kids(R.stg)):null);
  for(const d of X.deals){const v=dealV(d);if(v.gross)E.push({date:d.date||'',desc:'🤝 '+(d.name||'')+(d.memo?' · '+d.memo:'')+(v.q&&v.p?` (${v.q} × ${v.p})`:''),own:v.gross,paid:0,href:KINDS.deal.home+'/'+d.id});if(v.disc)E.push({date:d.date||'',desc:'➖ '+t('vbDisc')+' · '+(d.name||''),own:-v.disc,disc:1,paid:0,href:KINDS.deal.home+'/'+d.id})}
  if(!hasMat){const h=x=>KINDS.vbill.home+'/'+x.id;if(X.count)for(const x of X.bills)E.push({date:x.date||'',desc:'🧾 '+(x.memo||''),own:x.owed.n,paid:0,href:h(x)});for(const x of X.rets)E.push({date:x.date||'',desc:'↩️ '+(x.memo||''),own:-x.paid.n,paid:0,href:h(x)});for(const x of X.discs)E.push({date:x.date||'',desc:'➖ '+t('vbDisc')+(x.memo?' · '+x.memo:''),own:-x.disc.n,disc:1,paid:0,href:h(x)});
    for(const p of X.pays)E.push({date:p.date,desc:'💵 '+p.memo,own:0,paid:p.n,href:p.x?h(p.x):KINDS.cost.home+'/'+p.c.id});return E.sort((a,b)=>a.date.localeCompare(b.date))}
  if(hasMat&&!R.stg){const M=matLedger(pid);if(M.open)E.push({date:M.open.date,desc:'📦 '+t('rbOpen'),own:M.open.n,paid:0,open:1});
    for(const r of M.rows){const n=r.amount?.n||0,ty=r.ty;E.push({date:r.date||'',desc:(ty==='inv'?'🧾 ':ty==='ret'?'↩️ ':'💵 ')+(r.inv||'')+(r.memo?' · '+r.memo:''),own:ty==='inv'||ty==='pay'?n:ty==='ret'?-n:0,paid:ty==='rcv'?n:0,items:r.items,href:KINDS.mat.home+'/'+r.id})}}
  else if(hasMat)for(const r of live('mat'))if(r.who===pid&&stOk(r.stage)){const n=r.amount?.n||0;E.push({date:r.date||'',desc:'🧾 '+(r.inv||''),own:r.ty==='inv'||r.ty==='pay'?n:r.ty==='ret'?-n:0,paid:r.ty==='rcv'?n:0,items:r.items,href:KINDS.mat.home+'/'+r.id})}
  for(const x of live('cost'))if(x.who===pid&&x.amount&&stOk(x.stage))E.push({date:x.date||'',desc:'💵 '+(x.item||x.memo||''),own:0,paid:hasMat?0:x.amount.n,book:hasMat?x.amount.n:0,href:KINDS.cost.home+'/'+x.id});
  return E.sort((a,b)=>a.date.localeCompare(b.date))}
function sumL(E){const pre=E.filter(e=>R.from&&e.date&&e.date<R.from),inn=E.filter(e=>!(R.from&&e.date&&e.date<R.from)&&(!R.to||!e.date||e.date<=R.to)),S=(L,f)=>L.reduce((a,e)=>a+(e[f]||0),0);
  return {start:S(pre,'own')-S(pre,'paid'),inn,own:S(inn,'own'),paid:S(inn,'paid'),book:S(inn,'book')}}
export const buildPeople=()=>{const ids=new Set([...live('cost'),...live('deal'),...live('mat'),...live('vbill')].map(r=>r.who).filter(Boolean));return [...ids].map(id=>data.get('person',id)).filter(p=>p&&!p._del).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b)))};
/* أصناف الفاتورة تحت سطرها */
const det=(s,w)=>String(s||'').split('\n').filter(Boolean).map(l=>{const x=l.match(ITM);return `<tr class="det"><td></td><td>${esc(x?x[1]:l)}</td><td class="n" colspan="${w}">${x?`${esc(x[2])} × ${esc(x[3])} = ${esc(x[4])}`:''}</td></tr>`}).join('');
function build(){
  if(R.sup){/* مصاريفك للمقارنة: بتطلع بس إذا انطلبت، وما بتدخل بالرصيد */const E=ledger(R.sup).filter(e=>R.bk||!e.book),bk=E.some(e=>e.book),T=sumL(E),bal=T.start+T.own-T.paid;let run=T.start;
    const rows=T.inn.map(e=>{run+=(e.own||0)-(e.paid||0);return `<tr class="${e.open?'tot':''}"><td>${e.date?esc(dateText(e.date)):''}</td><td>${e.href?`<a href="${e.href}">${esc(e.desc)}</a>`:esc(e.desc)}</td>${N(e.own>0?e.own:0,C0)}${N(e.paid||(e.own<0?-e.own:0),C0)}${bk?`<td class="n">${e.book?esc(m(e.book,C0)):''}</td>`:''}<td class="n"><b>${esc(m(run,C0))}</b></td></tr>`+(R.det?det(e.items,bk?4:3):'')});
    if(T.start)rows.unshift(`<tr class="tot"><td>${R.from?esc(dateText(R.from)):''}</td><td>${t('rbPrev')}</td><td></td><td></td>${bk?'<td></td>':''}<td class="n"><b>${esc(m(T.start,C0))}</b></td></tr>`);
    return K([...(T.start?[[t('rbPrev'),m(T.start,C0)]]:[]),[T.start||R.to?t('rbOwnP'):t('rbOwn'),m(T.own,C0)],[T.start||R.to?t('rbPaidP'):t('rbPaid'),m(T.paid,C0),'pos'],[bal>=0?t('rbDue'):t('rbOver'),m(Math.abs(bal),C0),bal>0?'neg':'pos']])+
     (T.book?`<p class="mut">${t('rbBookNote',{x:m(T.book,C0)})}</p>`:'')+
     tbl([t('rpDate'),t('rpMemo'),t('rbOwn'),t('rbPaid'),...(bk?[t('rbBook')]:[]),t('rpBal')],rows,`<tr><td colspan="2">${t('rpTot')}</td>${N(T.own,C0)}${N(T.paid,C0)}${bk?`<td class="n">${T.book?esc(m(T.book,C0)):''}</td>`:''}<td class="n">${esc(m(bal,C0))}</td></tr>`)}
  const P=buildPeople().map(p=>{const T=sumL(ledger(p.id));return {p,own:T.start+T.own,paid:T.paid,bal:T.start+T.own-T.paid}}).filter(x=>x.own||x.paid),S=f=>P.reduce((a,x)=>a+x[f],0);
  const S0=live('stage').sort((a,b)=>(a.from||'').localeCompare(b.from||'')),C=live('cost').filter(x=>x.amount&&inRange(x.date||'')&&stOk(x.stage)),G={};
  for(const x of C){const c=x.amount.c,g=G[c]||(G[c]=new Map());g.set(x.stage||'',(g.get(x.stage||'')||0)+x.amount.n)}
  return K([[t('rbOwn'),m(S('own'),C0)],[t('rbPaid'),m(S('paid'),C0),'pos'],[t('rbDue'),m(S('bal'),C0),'neg']])+
   `<h2>👷 ${t('rbPeople')}</h2>`+tbl([t('rpPerson'),t('rbOwn'),t('rbPaid'),t('rbDue')],P.sort((a,b)=>b.bal-a.bal).map(x=>`<tr><td><a href="javascript:void 0" data-act="rbSup" data-v="${esc(x.p.id)}">${esc(titleOf('person',x.p))}</a></td>${N(x.own,C0)}${N(x.paid,C0,'pos')}${N(x.bal,C0,x.bal>0?'neg':'pos')}</tr>`),`<tr><td>${t('rpTot')}</td>${N(S('own'),C0)}${N(S('paid'),C0)}${N(S('bal'),C0)}</tr>`)+
   Object.entries(G).map(([c,g])=>{const tot=[...g.values()].reduce((a,b)=>a+b,0),rows=[...S0.map(s=>[s.id,s]),['',null]].filter(([id])=>g.get(id)).map(([id,s])=>`<tr><td>${esc(s?s.name||'?':t('rpNoItem'))}</td>${N(g.get(id),c)}<td class="n">${Math.round(g.get(id)/tot*100)}%</td></tr>`);
    return `<h2>🧱 ${t('rbByStage')} · ${c}</h2>`+tbl([t('rpStage'),t('rpAmt'),'%'],rows,`<tr><td>${t('rpTot')}</td>${N(tot,c)}<td></td></tr>`)}).join('')}
const BODY={period,acct,items,banks,people,ppl,party,build};
actions.rpYr=v=>{R.yr=v;data.redraw()};
actions.rpPrint=()=>{const p=document.getElementById('paper');if(p)printPaper(p,p.dataset.title||document.title)};
actions.rpCsv=()=>{const p=document.getElementById('paper');if(!p)return;const L=[...p.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>'"'+c.innerText.replace(/"/g,'""').replace(/\n/g,' ')+'"').join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}));a.download=(p.dataset.title||'report')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
/* تاريخ مكتوب يوم/شهر/سنة → 2026-11-05؛ فاضي = بلا حد؛ غلط = بنرجّع القديم */
changes.rpFrom=i=>{R.q='';const v=pDate(i.value);if(v===null){i.classList.add('bad');return}R.from=v;data.redraw()};
changes.rpTo=i=>{R.q='';const v=pDate(i.value);if(v===null){i.classList.add('bad');return}R.to=v;data.redraw()};
changes.rpAcct=i=>{R.acct=i.value;data.redraw()};
actions.rbSup=v=>{R.sup=v;data.redraw();scrollTo(0,0)};
changes.rbSup=i=>{R.sup=i.value;data.redraw()};
changes.rbStg=i=>{R.stg=i.value;data.redraw()};
actions.rpPid=v=>{R.pid=v;data.redraw();scrollTo(0,0)};
actions.rpAcct=v=>{R.acct=v;data.redraw();scrollTo(0,0)};
changes.rpPid=i=>{R.pid=i.value;data.redraw()};
changes.rpSig=i=>{R.sig=i.checked;localStorage.setItem('j1.rsig',R.sig?'1':'0');data.redraw()};
changes.rpSig2=i=>{R.sig2=i.checked;localStorage.setItem('j1.rsig2',R.sig2?'1':'0');data.redraw()};
export {R,BODY,tbl,K,m,inRange};
