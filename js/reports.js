/* مركز التقارير: تقرير الفترة (قبض وصرف حسب البند)، كشف حساب، البنود شهر بشهر، البناء حسب المرحلة، الأشخاص والأرصدة */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf,decimals} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes} from './ui.js';
import {effect,balances,personBal} from './money.js';
const R={k:'period',from:'',to:'',acct:'',yr:String(new Date().getFullYear())};
const T=()=>[['period','📅',t('rpPeriod')],['acct','🏦',t('rpAcct')],['items','🗂️',t('rpItems')],['build','🧱',t('rpBuild')],['people','👥',t('rpPeople')]];
const m=(n,c)=>moneyText({n,c})+' '+c,live=k=>data.list(k).filter(r=>!r._del);
const inRange=d=>(!R.from||d>=R.from)&&(!R.to||d<=R.to);
const tbl=(H,rows,foot)=>`<div class="tw"><table class="stmt"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${H.length}" class="mut">${t('rpNone')}</td></tr>`}</tbody>${foot?`<tfoot>${foot}</tfoot>`:''}</table></div>`;
const num=(n,c)=>`<td class="num" dir="ltr">${n?esc(m(n,c)):''}</td>`;
function period(){
  const L=live('tx').filter(x=>(x.type==='in'||x.type==='out')&&x.amount&&inRange(x.date)),G={};
  for(const x of L){const c=x.amount.c,g=G[c]||(G[c]={in:new Map(),out:new Map()}),k=x.item||'',M=g[x.type];M.set(k,(M.get(k)||0)+x.amount.n)}
  return Object.entries(G).map(([c,g])=>{const sum=M=>[...M.values()].reduce((a,b)=>a+b,0),I=sum(g.in),O=sum(g.out),row=([k,n])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${num(n,c)}</tr>`,srt=M=>[...M].sort((a,b)=>b[1]-a[1]);
    return `<h3>${c}</h3><div class="kpis"><div><b dir="ltr">${esc(m(I,c))}</b><small>💰 ${t('rpIn')}</small></div><div><b dir="ltr">${esc(m(O,c))}</b><small>💸 ${t('rpOut')}</small></div><div><b dir="ltr" class="${I-O<0?'late':''}">${esc(m(I-O,c))}</b><small>${t('rpNet')}</small></div></div>
     <div class="grid2"><div><h4>💸 ${t('rpOut')}</h4>${tbl([t('rpItem'),t('rpAmt')],srt(g.out).map(row))}</div><div><h4>💰 ${t('rpIn')}</h4>${tbl([t('rpItem'),t('rpAmt')],srt(g.in).map(row))}</div></div>`}).join('')||`<p class="mut">${t('rpNone')}</p>`;
}
function acct(){
  const A=live('acct').sort((a,b)=>(a.name||'').localeCompare(b.name||'')),a=A.find(x=>x.id===R.acct);
  let h=`<label class="fld"><span>${t('rpPickAcct')}</span><select data-change="rpAcct"><option value="">—</option>${A.map(x=>`<option value="${esc(x.id)}" ${x.id===R.acct?'selected':''}>${esc(KINDS.acct.name?.(x)||x.name)} · ${esc(x.coin||'')}</option>`).join('')}</select></label>`;
  if(!a)return h;const c=a.coin,L=live('tx').flatMap(x=>effect(x).filter(e=>e[0]===a.id).map(e=>({x,n:e[1]}))).sort((p,q)=>p.x.date<q.x.date?-1:p.x.date>q.x.date?1:0);
  let run=(a.open?.n||0)+L.filter(r=>R.from&&r.x.date<R.from).reduce((s,r)=>s+r.n,0);const start=run,S=L.filter(r=>inRange(r.x.date));let I=0,O=0;
  const rows=S.map(({x,n})=>{run+=n;n>0?I+=n:O-=n;return `<tr><td>${esc(dateText(x.date))}</td><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(x.memo||(x.item?itemName(item(x.item)):'')||(x.person?titleOf('person',data.get('person',x.person)):'')||'—')}</a></td>${num(n>0?n:0,c)}${num(n<0?-n:0,c)}<td class="num" dir="ltr">${esc(m(run,c))}</td></tr>`});
  return h+`<div class="kpis"><div><b dir="ltr">${esc(m(start,c))}</b><small>${t('rpStart')}</small></div><div><b dir="ltr">${esc(m(I,c))}</b><small>💰 ${t('rpIn')}</small></div><div><b dir="ltr">${esc(m(O,c))}</b><small>💸 ${t('rpOut')}</small></div><div><b dir="ltr">${esc(m(run,c))}</b><small>${t('rpEnd')}</small></div></div>`+tbl([t('rpDate'),t('rpMemo'),t('rpIn'),t('rpOut'),t('rpBal')],rows);
}
function items(){
  const yrs=[...new Set(live('tx').map(x=>x.date?.slice(0,4)).filter(Boolean))].sort().reverse(),L=live('tx').filter(x=>x.type==='out'&&x.amount&&x.date?.startsWith(R.yr)),G={};
  for(const x of L){const c=x.amount.c,k=x.item||'',g=G[c]||(G[c]=new Map()),r=g.get(k)||g.set(k,Array(12).fill(0)).get(k);r[+x.date.slice(5,7)-1]+=x.amount.n}
  return `<div class="row wrap np">${yrs.map(y=>`<button class="btn sm ${y===R.yr?'p':''}" data-act="rpYr" data-v="${y}">${y}</button>`).join('')}</div>`+(Object.entries(G).map(([c,g])=>{const sh=n=>n?moneyText({n:Math.round(n/10**decimals(c))*10**decimals(c),c}).replace(/\.0+$/,''):'';
    const rows=[...g].sort((a,b)=>b[1].reduce((s,v)=>s+v,0)-a[1].reduce((s,v)=>s+v,0)).map(([k,r])=>`<tr><td>${esc(k?itemName(item(k)):t('rpNoItem'))}</td>${r.map(v=>`<td class="num">${sh(v)}</td>`).join('')}<td class="num"><b>${sh(r.reduce((s,v)=>s+v,0))}</b></td></tr>`),tot=Array(12).fill(0).map((_,i)=>[...g.values()].reduce((s,r)=>s+r[i],0));
    return `<h3>💸 ${c} · ${R.yr}</h3>`+tbl([t('rpItem'),...Array.from({length:12},(_,i)=>i+1),t('rpTot')],rows,`<tr><td><b>${t('rpTot')}</b></td>${tot.map(v=>`<td class="num"><b>${sh(v)}</b></td>`).join('')}<td class="num"><b>${sh(tot.reduce((s,v)=>s+v,0))}</b></td></tr>`)}).join('')||`<p class="mut">${t('rpNone')}</p>`);
}
function build(){
  const S=live('stage').sort((a,b)=>(a.from||'').localeCompare(b.from||'')),C=live('cost').filter(x=>x.amount&&inRange(x.date||'')),G={};
  for(const x of C){const c=x.amount.c,g=G[c]||(G[c]=new Map());g.set(x.stage||'',(g.get(x.stage||'')||0)+x.amount.n)}
  return Object.entries(G).map(([c,g])=>{const tot=[...g.values()].reduce((a,b)=>a+b,0),rows=[...S.map(s=>[s.id,s]),['',null]].filter(([id])=>g.get(id)).map(([id,s])=>`<tr><td>${s?`<a href="${KINDS.stage.home}/${esc(id)}">${esc(s.name||'?')}</a>`:t('rpNoItem')}</td>${num(g.get(id),c)}<td class="num">${Math.round(g.get(id)/tot*100)}%</td></tr>`);
    return `<h3>🧱 ${c}</h3>`+tbl([t('rpStage'),t('rpAmt'),'%'],rows,`<tr><td><b>${t('rpTot')}</b></td>${num(tot,c)}<td></td></tr>`)}).join('')||`<p class="mut">${t('rpNone')}</p>`;
}
function people(){
  const rows=live('person').map(p=>({p,b:personBal(p.id)})).filter(x=>x.b.length).sort((a,b)=>titleOf('person',a.p).localeCompare(titleOf('person',b.p)));
  return `<p class="mut">${t('rpPplNote')}</p>`+tbl([t('rpPerson'),t('rpOwesMe'),t('rpIOwe')],rows.map(({p,b})=>{const E=b;return `<tr><td><a href="${KINDS.person.home}/${esc(p.id)}">${esc(titleOf('person',p))}</a></td><td class="num" dir="ltr">${E.filter(([,n])=>n>0).map(([c,n])=>esc(m(n,c))).join('<br>')}</td><td class="num" dir="ltr">${E.filter(([,n])=>n<0).map(([c,n])=>esc(m(-n,c))).join('<br>')}</td></tr>`}));
}
export function reportsBody(){
  const B={period,acct,items,build,people}[R.k]||period,dates=R.k!=='items'&&R.k!=='people';
  return `<section class="panel np"><div class="row wrap">${T().map(([k,i,n])=>`<button class="btn ${k===R.k?'p':''}" data-act="rpK" data-v="${k}">${i} ${esc(n)}</button>`).join('')}</div>
   ${dates?`<div class="row wrap"><label class="fld"><span>${t('rpFrom')}</span><input type="date" value="${esc(R.from)}" data-change="rpFrom"></label><label class="fld"><span>${t('rpTo')}</span><input type="date" value="${esc(R.to)}" data-change="rpTo"></label>
   ${[['m',t('rpThisM')],['pm',t('rpLastM')],['y',t('rpThisY')],['',t('totAll')]].map(([v,n])=>`<button class="btn sm" data-act="rpQuick" data-v="${v}">${esc(n)}</button>`).join('')}</div>`:''}
   <p><button class="btn sm" data-act="stPrint">🖨 ${t('print')}</button></p></section>
   <section class="panel stmt rpt"><h2>${esc(T().find(x=>x[0]===R.k)[2])}${dates&&(R.from||R.to)?` · <small>${esc(R.from?dateText(R.from):'…')} – ${esc(R.to?dateText(R.to):'…')}</small>`:''}</h2>${B()}</section>`;
}
actions.rpK=v=>{R.k=v;data.redraw()};
actions.rpYr=v=>{R.yr=v;data.redraw()};
actions.rpQuick=v=>{const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),f=(Y,M,D)=>new Date(Date.UTC(Y,M,D)).toISOString().slice(0,10);
  [R.from,R.to]=v==='m'?[f(y,mo,1),f(y,mo+1,0)]:v==='pm'?[f(y,mo-1,1),f(y,mo,0)]:v==='y'?[f(y,0,1),f(y,11,31)]:['',''];data.redraw()};
changes.rpFrom=i=>{R.from=i.value;data.redraw()};
changes.rpTo=i=>{R.to=i.value;data.redraw()};
changes.rpAcct=i=>{R.acct=i.value;data.redraw()};
