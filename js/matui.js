/* كشف المواد: استيراد كشف المورّد PDF، ورصيد كل مورّد من آخر كشف (المدوّر + أسطره) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes,toast,ask,$} from './ui.js';
import {newId} from './crypto.js';
import {pdfLines,matParse} from './matpdf.js';

const live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS',m=n=>({n:Math.round(n*100),c:C});
const SG={inv:1,pay:1,ret:-1,rcv:-1};
const lastOf=w=>live('mtot').filter(x=>x.who===w).sort((a,b)=>(b.at||'').localeCompare(a.at||''))[0];
const inS=(o,ids,r)=>(r.date||'')>=(o.from||'')&&ids.has((r.oid||'').split(':').slice(2,-1).join(':'));
function supBox(w){const L=live('mat').filter(r=>r.who===w),o=lastOf(w),T=r=>(SG[r.ty]||1)*(r.amount?.n||0);
  if(!o?.open)return {bal:L.reduce((a,r)=>a+T(r),0),o:null,X:[]};
  const ids=new Set(String(o.ids||'').split('\n').filter(Boolean)),bal=o.open.n+L.filter(r=>inS(o,ids,r)).reduce((a,r)=>a+T(r),0);
  return {bal,o,X:L.filter(r=>(r.date||'')>=(o.from||'')&&!inS(o,ids,r))}}
if(KINDS.mat){
  KINDS.mat.head=()=>{const W=[...new Set(live('mat').map(r=>r.who).filter(Boolean))];
    return `<section class="panel np"><div class="row start"><input id="mtsup" list="mtsl" placeholder="${esc(t('mtSup'))}" aria-label="${esc(t('mtSup'))}" value="${esc(W.length===1?titleOf('person',data.get('person',W[0])):'')}"><datalist id="mtsl">${W.map(w=>`<option value="${esc(titleOf('person',data.get('person',w)))}">`).join('')}</datalist>
     <label class="btn p">${t('mtImp')}<input type="file" class="vh" accept=".pdf,application/pdf" data-change="mtPdf"></label></div>
     ${W.map(w=>{const B=supBox(w),ok=B.o&&Math.abs(B.bal-(B.o.bal?.n||0))<100;return `<div class="kpis k"><div class="main"><small>📦 ${esc(titleOf('person',data.get('person',w)))} · ${t('mtBal')}</small><b dir="ltr">${esc(moneyText({n:B.bal,c:C}))} ${C}</b></div>${B.o?`<div><small>${t('mtLast')} ${esc(B.o.at||'')}</small><b dir="ltr">${esc(moneyText(B.o.bal||{n:0,c:C}))}</b></div><div><small>${t('mtOpen')} ${esc(B.o.from||'')}</small><b dir="ltr">${esc(moneyText(B.o.open))}</b></div>`:''}</div>
      ${B.o?`<p class="${ok?'pos':'neg'}">${ok?t('mtOk'):t('mtBadBal')}</p>`:''}${B.X.length?`<p class="warnc">${t('mtExtra',{n:B.X.length,d:esc(B.o.from)})} <button class="btn sm" data-act="mtDelX" data-v="${esc(w)}">${t('mtDelX')}</button></p>`:''}`}).join('')}</section>`};
}
actions.mtDelX=async w=>{const B=supBox(w);if(!B.X.length||!await ask(t('mtDelAsk',{n:B.X.length}),t('mtDelX'),t('mtNo')))return;for(const r of B.X)await data.remove('mat',r.id);data.redraw()};
async function supId(name){const n=name.trim(),p=live('person').find(x=>titleOf('person',x).trim()===n||(x.name||'').trim()===n);if(p)return p.id;const id=newId();await data.save('person',id,{name:n});return id}
changes.mtPdf=async inp=>{const f=inp.files[0];inp.value='';if(!f)return;const name=($('#mtsup')?.value||'').trim();if(!name)return toast(t('mtNeedSup'));
  let P;try{toast(t('mtReading'));P=matParse(await pdfLines(f))}catch(e){console.warn('mt:',e?.message);return toast(t('mtBadFile'))}
  if(!P.rows.length)return toast(t('mtNone'));
  const inv=P.rows.filter(x=>x.ty==='inv').length;if(!await ask(t('mtAsk',{i:inv,n:P.rows.reduce((a,x)=>a+x.items.length,0),o:P.rows.length-inv}),t('mtYes'),t('mtNo')))return;
  const w=await supId(name),ex=new Map(data.list('mat').filter(r=>r.oid).map(r=>[r.oid,r])),L=[];let a=0,u=0;
  for(const x of P.rows){const oid='home:mi:'+x.id+':'+name,o=ex.get(oid),f={ty:x.ty,who:w,date:x.date,inv:x.no,amount:m(x.amt),items:x.items.map(i=>`${i.n} — ${i.q} × ${i.p} = ${i.t}`).join('\n'),memo:x.note||'',oid};
    if(o){u++;L.push(['mat',o.id,{...f,_del:false}])}else{a++;L.push(['mat',newId(),f])}}
  if(P.tot)L.push(['mtot',newId(),{who:w,at:today(),from:P.tot.from||'',open:P.tot.open!=null?m(P.tot.open):null,dr:m(P.tot.dr||0),cr:m(P.tot.cr||0),bal:m(P.tot.bal||0),ids:P.rows.map(x=>x.id).join('\n')}]);
  await data.saveAll(L);toast(t('mtDone',{a,u}));data.redraw()};
