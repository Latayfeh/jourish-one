/* كشف المواد: استيراد كشف المورّد PDF، ورصيد كل مورّد من آخر كشف (المدوّر + أسطره) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes,toast,ask,$,viewOf} from './ui.js';
import {newId} from './crypto.js';
import {pdfLines,matParse,mtCat} from './matpdf.js';
import {cmpBody} from './matcmp.js';

const live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS',m=n=>({n:Math.round(n*100),c:C});
const SG={inv:1,pay:1,ret:-1,rcv:-1};
/* آخر كشف = اللي تاريخ آخر سطر فيه أحدث، مش اللي انستورد آخر: كشف قديم ما بيغيّر الرصيد */
const endOf=x=>String(x.ids||'').split('\n').map(i=>i.slice(-10)).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().at(-1)||'';
export const lastOf=w=>live('mtot').filter(x=>x.who===w).map(x=>[endOf(x)||x.at||'',x]).sort((a,b)=>b[0].localeCompare(a[0])||(a[1].from||'9').localeCompare(b[1].from||'9')/* نفس النهاية: الأطول هو المرجع */||(b[1].at||'').localeCompare(a[1].at||''))[0]?.[1];
const inS=(o,ids,r)=>(r.date||'')>=(o.from||'')&&ids.has((r.oid||'').split(':').slice(2,-1).join(':'));
function supBox(w){const L=live('mat').filter(r=>r.who===w),o=lastOf(w),T=r=>(SG[r.ty]||1)*(r.amount?.n||0);
  if(!o?.open)return {bal:L.reduce((a,r)=>a+T(r),0),o:null,X:[]};
  const ids=new Set(String(o.ids||'').split('\n').filter(Boolean)),bal=o.open.n+L.filter(r=>inS(o,ids,r)).reduce((a,r)=>a+T(r),0);
  return {bal,o,X:L.filter(r=>(r.date||'')>=(o.from||'')&&!inS(o,ids,r))}}
let TAB='cat',SUP='';
viewOf(()=>[TAB,SUP],v=>{[TAB,SUP]=v});
actions.mtTab=v=>{TAB=v;data.redraw()};actions.mtSup=v=>{SUP=v;data.redraw()};
export const ITM=/^(.+?) — ([\d.]+) × ([\d.]+) = ([\d.]+)$/;
function itemsOf(L){const out=[];for(const r of L){const sg=r.ty==='ret'?-1:r.ty==='inv'?1:0;if(!sg)continue;for(const ln of String(r.items||'').split('\n')){const m=ln.match(ITM);if(m)out.push({n:m[1].trim(),q:+m[2],p:+m[3],t:+m[4],sg,date:r.date||'',c:mtCat(m[1])})}}return out}
const nn=v=>(Math.round(v*100)/100).toLocaleString('en',{maximumFractionDigits:2});
function dash(W){const L=live('mat').filter(r=>!SUP||r.who===SUP),S=k=>L.filter(r=>r.ty===k).reduce((a,r)=>a+(r.amount?.n||0),0),inv=S('inv')+S('pay'),ret=S('ret'),rcv=S('rcv');
  const bal=(SUP?[SUP]:W).reduce((a,w)=>a+supBox(w).bal,0),I=itemsOf(L),M=v=>`<b dir="ltr">${esc(moneyText({n:v,c:C}))}</b>`;
  const k=`<div class="kpis k"><div><small>🧾 ${t('mtBuy')}</small>${M(inv)}</div><div><small>↩️ ${t('mtRet')}</small>${M(ret)}</div><div><small>💵 ${t('mtPaid')}</small>${M(rcv)}</div><div class="main"><small>📌 ${t('mtDue')}</small>${M(bal)}</div></div>`;
  const sel=W.length>1?`<div class="seg">${[['',t('mtAll')],...W.map(w=>[w,titleOf('person',data.get('person',w))])].map(([v,l])=>`<button data-act="mtSup" data-v="${esc(v)}" aria-pressed="${v===SUP}">${esc(l)}</button>`).join('')}</div>`:'';
  const tabs=`<div class="shtabs">${[['cat','📊',t('mtByCat')],['item','🔩',t('mtByItem')],['inv','🧾',t('mtInvs')],['cmp','🔁',t('mtCmp')]].map(([v,i,l])=>`<button data-act="mtTab" data-v="${v}" aria-pressed="${v===TAB}">${i} ${l}</button>`).join('')}</div>`;
  let body='';const one=SUP||(W.length===1?W[0]:'');if(TAB==='cmp')return sel+tabs+cmpBody(one);
  const pr=one?`<div class="row start np"><button class="btn sm" data-act="mcPrint" data-v="0/${esc(one)}">🖨 ${t('mtPrS')}</button><button class="btn sm" data-act="mcPrint" data-v="1/${esc(one)}" ${I.length?'':'disabled'}>🖨 ${t('mtPrD')}</button></div>`:'';
  if(TAB==='cat'){const G={};I.forEach(i=>{const g=G[i.c]||(G[i.c]={n:0,t:0});g.n++;g.t+=i.t*i.sg});const tot=Object.values(G).reduce((a,g)=>a+g.t,0);
    body=`<table class="stmt"><thead><tr><th>${t('mtCat')}</th><th class="num">${t('mtLines')}</th><th class="num">${t('mtTotal')}</th><th class="num">%</th></tr></thead><tbody>${Object.entries(G).sort((a,b)=>b[1].t-a[1].t).map(([c,g])=>`<tr><td>${esc(c)}</td><td class="num">${g.n}</td><td class="num" dir="ltr">${nn(g.t)}</td><td class="num">${tot?Math.round(g.t/tot*100):0}%</td></tr>`).join('')}<tr class="tot"><td>${t('mtSum')}</td><td></td><td class="num" dir="ltr">${nn(tot)}</td><td></td></tr></tbody></table>`}
  else if(TAB==='inv'){const TY={inv:'🧾',ret:'↩️',rcv:'💵',pay:'🧾'},o=lastOf(SUP||(W.length===1?W[0]:''));let run=o?.open?.n||0;
    const Ls=[...L].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||String(a.inv||'').localeCompare(String(b.inv||''),'en',{numeric:true}));
    body=`<table class="stmt"><thead><tr><th>${t('mtDate')}</th><th>${t('mtNo')}</th><th>${t('mtItem')}</th><th class="num">${t('mtQty')}</th><th class="num">${t('mtPrice')}</th><th class="num">${t('mtTotal')}</th><th class="num">${t('mtRun')}</th></tr></thead><tbody>${o?.open?`<tr class="tot"><td>${esc(o.from?dateText(o.from):'')}</td><td></td><td>${t('mtOpen')}</td><td></td><td></td><td></td><td class="num" dir="ltr">${nn(run/100)}</td></tr>`:''}${Ls.map(r=>{const v=r.amount?.n||0;run+=(SG[r.ty]||1)*v;const its=String(r.items||'').split('\n').map(x=>x.match(ITM)).filter(Boolean);
      return `<tr class="tot"><td>${esc(r.date?dateText(r.date):'')}</td><td>${TY[r.ty]||''} ${esc(r.inv||'')}</td><td>${esc(r.memo||'')}</td><td></td><td></td><td class="num" dir="ltr">${(SG[r.ty]||1)<0?'−':''}${nn(v/100)}</td><td class="num" dir="ltr">${nn(run/100)}</td></tr>`+its.map(m=>`<tr><td></td><td></td><td>${esc(m[1])}</td><td class="num" dir="ltr">${m[2]}</td><td class="num" dir="ltr">${m[3]}</td><td class="num" dir="ltr">${m[4]}</td><td></td></tr>`).join('')}).join('')}</tbody></table>`}
  else{const G={};I.forEach(i=>{const g=G[i.n]||(G[i.n]={c:i.c,q:0,t:0,k:0,last:''});g.q+=i.q*i.sg;g.t+=i.t*i.sg;g.k++;if(i.date>g.last)g.last=i.date});
    body=`<table class="stmt"><thead><tr><th>${t('mtItem')}</th><th>${t('mtCat')}</th><th class="num">${t('mtQty')}</th><th class="num">${t('mtAvg')}</th><th class="num">${t('mtTotal')}</th><th>${t('mtLastBuy')}</th></tr></thead><tbody>${Object.entries(G).sort((a,b)=>b[1].t-a[1].t).map(([n,g])=>`<tr><td>${esc(n)}</td><td>${esc(g.c)}</td><td class="num" dir="ltr">${nn(g.q)}</td><td class="num" dir="ltr">${g.q?nn(g.t/g.q):''}</td><td class="num" dir="ltr">${nn(g.t)}</td><td>${esc(g.last?dateText(g.last):'')}</td></tr>`).join('')}</tbody></table>`}
  return sel+k+tabs+pr+(I.length||TAB==='inv'?`<div class="tw">${body}</div>`:`<p class="mut">${t('mtNoItems')}</p>`)+`<p class="mut">${t('mtRef')}</p>`}
/* أسطر المورّد اللي بتنحسب: المدوّر (إذا في كشف) + أسطر آخر كشف، أو كل الأسطر */
export function matLedger(w){const L=live('mat').filter(r=>r.who===w),o=lastOf(w);if(!o?.open)return {open:null,rows:L};const ids=new Set(String(o.ids||'').split('\n').filter(Boolean));return {open:{date:o.from||'',n:o.open.n},rows:L.filter(r=>inS(o,ids,r))}}
if(KINDS.mat){
  KINDS.mat.head=()=>{const W=[...new Set(live('mat').map(r=>r.who).filter(Boolean))],O=orphans();
    return `${O.size?`<section class="panel np warnbox">${[...O].map(([n,L])=>`<p>⚠️ ${t('mtOrph',{n:L.length,x:esc(n)})} <button class="btn sm p" data-act="mtLink" data-v="${esc(n)}">🔗 ${t('mtLinkB',{x:esc(n)})}</button></p>`).join('')}</section>`:''}<section class="panel np"><div class="row start"><input id="mtsup" list="mtsl" placeholder="${esc(t('mtSup'))}" aria-label="${esc(t('mtSup'))}" value="${esc(W.length===1?titleOf('person',data.get('person',W[0])):'')}"><datalist id="mtsl">${W.map(w=>`<option value="${esc(titleOf('person',data.get('person',w)))}">`).join('')}</datalist>
     <label class="btn p">${t('mtImp')}<input type="file" class="vh" accept=".pdf,application/pdf" data-change="mtPdf"></label></div>
     ${W.map(w=>{const B=supBox(w),ok=B.o&&Math.abs(B.bal-(B.o.bal?.n||0))<100;return `<div class="kpis k"><div class="main"><small>📦 ${esc(titleOf('person',data.get('person',w)))} · ${t('mtBal')}</small><b dir="ltr">${esc(moneyText({n:B.bal,c:C}))} ${C}</b></div>${B.o?`<div><small>${t('mtLast')} ${esc(B.o.at?dateText(B.o.at):'')}</small><b dir="ltr">${esc(moneyText(B.o.bal||{n:0,c:C}))}</b></div><div><small>${t('mtOpen')} ${esc(B.o.from?dateText(B.o.from):'')}</small><b dir="ltr">${esc(moneyText(B.o.open))}</b></div>`:''}</div>
      ${B.o?`<p class="${ok?'pos':'neg'}">${ok?t('mtOk'):t('mtBadBal')}</p>`:''}${B.X.length?`<p class="warnc">${t('mtExtra',{n:B.X.length,d:esc(dateText(B.o.from))})} <button class="btn sm" data-act="mtDelX" data-v="${esc(w)}">${t('mtDelX')}</button></p>`:''}`}).join('')}</section>`+(W.length?`<section class="panel">${dash(W)}</section>`:'')};
}
/* أسطر منقولة من الحبايل ما انربطت بمورّد (لأنه ما كان بالأشخاص): اسم المورّد آخر جزء من oid */
function orphans(){const G=new Map();for(const r of live('mat'))if(!r.who&&String(r.oid||'').startsWith('home:mi:')){const n=String(r.oid).split(':').pop().trim();if(n)(G.get(n)||G.set(n,[]).get(n)).push(r)}return G}
actions.mtLink=async n=>{const L=orphans().get(n)||[];if(!L.length)return;const w=await supId(n);await data.saveAll(L.map(r=>['mat',r.id,{who:w}]));toast(t('mtLinked',{n:L.length}));data.redraw()};
actions.mtDelX=async w=>{const B=supBox(w);if(!B.X.length||!await ask(t('mtDelAsk',{n:B.X.length}),t('mtDelX'),t('mtNo')))return;for(const r of B.X)await data.remove('mat',r.id);data.redraw()};
/* اسم قديم اندمج بغيره */
function alias(n){let r=data.deleted('person').find(x=>x.mergedInto&&(x.name||'').trim()===n);for(let i=0;r&&r._del&&i<9;i++)r=data.get('person',r.mergedInto);return r&&!r._del?r:null}
async function supId(name){const n=name.trim(),p=live('person').find(x=>titleOf('person',x).trim()===n||(x.name||'').trim()===n)||alias(n);if(p)return p.id;const id=newId();await data.save('person',id,{name:n});return id}
changes.mtPdf=async inp=>{const f=inp.files[0];inp.value='';if(!f)return;const name=($('#mtsup')?.value||'').trim();if(!name)return toast(t('mtNeedSup'));
  let P;try{toast(t('mtReading'));P=matParse(await pdfLines(f))}catch(e){console.warn('mt:',e?.message);return toast(t('mtBadFile'))}
  if(!P.rows.length)return toast(t('mtNone'));
  const inv=P.rows.filter(x=>x.ty==='inv').length;if(!await ask(t('mtAsk',{i:inv,n:P.rows.reduce((a,x)=>a+x.items.length,0),o:P.rows.length-inv}),t('mtYes'),t('mtNo')))return;
  const w=await supId(name),ex=new Map(data.list('mat').filter(r=>r.oid).map(r=>[r.oid,r])),byN=new Map(live('mat').filter(r=>r.who===w&&String(r.oid||'').startsWith('home:mi:')).map(r=>[r.oid.split(':').slice(2,-1).join(':'),r])),byK=new Map(live('mat').filter(r=>r.who===w&&r.inv&&r.amount).map(r=>[r.ty+'|'+r.inv+'|'+r.amount.n,r])),ID=[],L=[];let a=0,u=0;
  for(const x of P.rows){const oid='home:mi:'+x.id+':'+name,o=ex.get(oid)||byN.get(x.id)||(x.no&&byK.get(x.ty+'|'+x.no+'|'+m(x.amt).n)),f={ty:x.ty,who:w,date:x.date,inv:x.no,amount:m(x.amt),items:x.items.map(i=>`${i.n} — ${i.q} × ${i.p} = ${i.t}`).join('\n'),memo:x.note||'',oid};
    ID.push(o?.oid?String(o.oid).split(':').slice(2,-1).join(':'):x.id);if(o){u++;if(!f.items||f.items.length<(o.items||'').length&&!ITM.test(f.items.split('\n')[0]))delete f.items;/* كشف مختصر ما بيمسح أصناف كشف تفصيلي */L.push(['mat',o.id,{...f,oid:o.oid||oid,_del:false}])}else{a++;L.push(['mat',newId(),f])}}
  if(P.tot)L.push(['mtot',newId(),{who:w,at:today(),from:P.tot.from||'',open:P.tot.open!=null?m(P.tot.open):null,dr:m(P.tot.dr||0),cr:m(P.tot.cr||0),bal:m(P.tot.bal||0),ids:ID.join('\n')}]);
  const was=lastOf(w);await data.saveAll(L);toast(t('mtDone',{a,u})+(P.tot&&was&&lastOf(w)?.id===was.id?' · '+t('mtOld'):''));data.redraw()};
