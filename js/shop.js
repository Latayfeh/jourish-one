/* المحل التجاري: شاشة وحدة بتبويبات، نفس ترتيب الموقع القديم وحسابه. حسابات المحل منفصلة عن الحسابات الشخصية */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText} from './fields.js';
import {t,pick} from './i18n.js';
import {$,esc,norm,actions,changes,toast,viewOf} from './ui.js';
import {me} from './vault.js';
import {lastShop} from './oldmoney.js';
import {closeBox} from './shopfix.js';

/* الحساب الشخصي المربوط بصندوق (بيعبّيها shoplink.js) */
export const LINKED={of:()=>null};
const live=k=>data.list(k).filter(r=>!r._del&&!r._arc);
const NOPL=['dep','jrep'];
const F=()=>KINDS.shop.sections[0].f;
const cur=()=>live('sbox').find(b=>b.open?.c)?.open.c||live('shop').find(x=>x.amount?.c)?.amount.c||'AED';
const mm=n=>moneyText({n:Math.round(n),c:cur()});
const N=n=>`<td class="num ${n<0?'neg':''}" dir="ltr">${n?esc(mm(n)):''}</td>`;
const cat=(k,c)=>{if(!c)return '—';const o=F()[k==='in'?'cin':'cout'].o.find(o=>o[0]===c);return o?pick(o[1]):c};
const kname=v=>{const o=F().type.o.find(o=>o[0]===v);return o?pick(o[1]):v};
const yr=d=>(d||'').slice(0,4);
const box=id=>data.get('sbox',id)?.name||'—';
const days=d=>d?Math.round((new Date(d)-new Date(today()))/864e5):null;

/* نفس حساب القديم: أسطر كشف البنك بتزيد البنك وبتنقّص الكاش، تثبيت الرصيد آخر اليوم، حركات أمريكا برا الأرقام */
export function calc(){const bx=live('sbox'),cash=bx.find(b=>b.kind==='cash')?.id,bank=bx.find(b=>b.kind==='bank')?.id,usa=bx.find(b=>b.kind==='usa')?.id,rcv=bx.find(b=>b.kind==='rcv')?.id;
  const ev=live('shop').map((x,i)=>({x,d:x.date||'',o:x.type==='set'?2:x.type==='bkin'||x.type==='bkout'?1:0,i})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o||a.i-b.i);
  const bal={},Y={},mb={},sets=[],y=k=>Y[k]||(Y[k]={in:{},out:{},inT:0,outT:0,np:0});for(const b of bx)bal[b.id]=0;
  for(const {x,d} of ev){const a=x.amount?.n||0,ad=(id,v)=>{if(id)bal[id]=(bal[id]||0)+v};
   if(x.type==='bkin'||x.type==='bkout'){const v=x.type==='bkin'?a:-a;ad(bank,v);ad(cash,-v);mb[d.slice(0,7)]=bal[bank];continue}
   if(x.us&&(x.type==='in'||x.type==='out')){ad(x.box,x.type==='in'?a:-a);continue}
   const Yy=y(yr(d));
   if(x.type==='in'){ad(x.box,a);Yy.in[x.cin||'']=(Yy.in[x.cin||'']||0)+a;Yy.inT+=a}
   else if(x.type==='out'||x.type==='sal'){ad(x.box,-a);const c=x.type==='sal'?'sal':x.cout||'';Yy.out[c]=(Yy.out[c]||0)+a;if(NOPL.includes(c))Yy.np+=a;else Yy.outT+=a}
   else if(x.type==='tr'){ad(x.box,-a);ad(x.to,a)}else if(x.type==='cap')ad(x.box,a);else if(x.type==='draw')ad(x.box,-a);
   else if(x.type==='set'){const b0=bal[x.box]||0;sets.push({x,b0,df:a-b0});bal[x.box]=a}
   if(x.box===bank||x.to===bank)mb[d.slice(0,7)]=bal[bank]}
  const inT=Object.values(Y).reduce((s,v)=>s+v.inT,0),outT=Object.values(Y).reduce((s,v)=>s+v.outT,0);
  return {bal,Y,mb,sets,cash,bank,usa,rcv,inT,outT}}

let T='sum',YS='',BV='lines';
viewOf(()=>[T,YS,BV],v=>{[T,YS,BV]=v});
actions.shTab=v=>{T=v;data.redraw()};actions.shY=v=>{YS=v;data.redraw()};actions.shBv=v=>{BV=v;data.redraw()};
const TABS=[['sum','🏠','shTSum'],['bank','🏦','shTBank'],['out','💸','shTOut'],['in','💰','shTIn'],['cont','🚢','shTCont'],['cars','🚗','shTCars'],['emp','👷','shTEmp'],['pt','🤝','shTPt'],['usa','🌎','shTUsa'],['rep','📑','shTRep']];
const years=()=>[...new Set(live('shop').map(x=>yr(x.date)).filter(Boolean))].sort().reverse();
const ysel=(all)=>{const Y=years(),c=YS||(all?'':Y[0]||'');return `<div class="seg">${[...(all?[['',t('shAll')]]:[]),...Y.map(y=>[y,y])].map(([v,l])=>`<button data-act="shY" data-v="${v}" aria-pressed="${c===v}">${l}</button>`).join('')}</div>`};
const cy=all=>YS||(all?'':years()[0]||'');
const txTable=L=>L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${t('shDt')}</th><th>${t('shKind')}</th><th>${t('shDesc')}</th><th>${t('shBox')}</th><th class="num">${t('shAmt')}</th></tr></thead><tbody>${L.map(x=>`<tr><td><a href="${KINDS.shop.home}/${esc(x.id)}">${esc(x.date?dateText(x.date):'')}</a></td><td>${esc(x.type==='in'?cat('in',x.cin):x.type==='out'?cat('out',x.cout):kname(x.type))}</td><td>${esc([x.memo,x.party,x.cont].filter(Boolean).join(' · '))}</td><td>${esc(x.box?box(x.box):'')}${x.to?' → '+esc(box(x.to)):''}</td>${N((x.type==='out'||x.type==='sal'||x.type==='draw'||x.type==='bkout'?-1:1)*(x.amount?.n||0))}</tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`;
const sec=(h,b)=>`<section class="panel"><h3>${h}</h3>${b}</section>`;

function kpis(C){const b=C.bal,it=[[`📍 ${t('shUae')}`,(b[C.cash]||0)+(b[C.bank]||0),1],...live('sbox').filter(x=>x.kind==='bank'||x.kind==='cash'||(x.kind!=='usa'&&Math.abs(b[x.id]||0)>0)).map(x=>[`${pick(KINDS.sbox.sections[0].f.kind.o.find(o=>o[0]===x.kind)?.[1]||['',''] ).split(' ')[0]} ${x.name}`,b[x.id]||0,0,x.id]),...live('sbox').filter(x=>x.kind==='usa').map(x=>[`🌎 ${x.name}`,b[x.id]||0,0,x.id])];
  return `<div class="k kpis">${it.map(([l,v,m,id])=>`<a ${m?'class="main"':''} href="${id?KINDS.sbox.home+'/'+esc(id):'#/shop/main'}"><small>${esc(l)}${id&&LINKED.of(id)?' 🔗':''}</small><b dir="ltr" class="${v<0&&!m?'neg':''}">${esc(mm(v))}</b></a>`).join('')}</div>`}

/* المطابقة مع القديم: حساب القديم حرفياً (shCalc) على ملف المحل القديم، ومقارنته بالجديد */
function oldCalc(s){const txm=new Map(s.tx.map(t=>[t.id,t])),A=s.acc||[],cash=(A.find(a=>a.k==='cash')||{}).id,bank=(A.find(a=>a.k==='bank')||{}).id,ev=[];
  s.tx.forEach(t=>ev.push({d:t.d||'',o:t.k==='set'?1:0,t}));(s.bank||[]).forEach(b=>{if(!(b.x&&txm.has(b.x)))ev.push({d:b.d,o:0,b})});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o);const bal={},Y={};A.forEach(a=>bal[a.id]=0);let inT=0,outT=0;const yy=d=>Y[(d||'').slice(0,4)]||(Y[(d||'').slice(0,4)]={i:0,o:0});
  for(const e of ev){if(e.b){bal[bank]=(bal[bank]||0)+e.b.v;bal[cash]=(bal[cash]||0)-e.b.v;continue}
   const t=e.t,a=+t.a||0;if(t.us&&(t.k==='in'||t.k==='out')){bal[t.acc]=(bal[t.acc]||0)+(t.k==='in'?a:-a);continue}
   if(t.k==='in'){bal[t.acc]=(bal[t.acc]||0)+a;inT+=a;yy(t.d).i+=a}else if(t.k==='out'){bal[t.acc]=(bal[t.acc]||0)-a;if(!NOPL.includes(t.c)){outT+=a;yy(t.d).o+=a}}
   else if(t.k==='tr'){bal[t.acc]=(bal[t.acc]||0)-a;bal[t.to]=(bal[t.to]||0)+a;if(!A.some(x=>x.id===t.to))(TRB.length<50&&TRB.push(t))}else if(t.k==='cap')bal[t.acc]=(bal[t.acc]||0)+a;else if(t.k==='draw')bal[t.acc]=(bal[t.acc]||0)-a;
   else if(t.k==='set')bal[t.acc]=a}
  return {bal,inT,outT,ev,Y}}
let TRB=[];
function cmpBox(C){const s=lastShop.s;if(!s)return `<details class="panel np" id="shcmp"><summary>🔎 ${t('shCmp')}</summary><p class="mut">${t('shCmpHow')}</p></details>`;
  TRB=[];const O=oldCalc(s),byOid=new Map(live('sbox').map(b=>[b.oid,b])),S=live('shop'),so=new Map(S.map(x=>[x.oid,x])),k100=v=>Math.round(v*100);
  const rows=(s.acc||[]).map(a=>{const b=byOid.get('life:sa:'+a.id),nv=b?C.bal[b.id]||0:null,ov=k100(O.bal[a.id]||0);return [a.ar||a.nm||a.id,ov,nv]});
  const TY={in:'in',out:'out',tr:'tr',cap:'cap',draw:'draw',set:'set'},bad=[];
  for(const e of O.ev){if(e.b){const x=so.get('life:sb:'+(e.b.id||e.b.d+':'+e.b.v));const v=k100(Math.abs(e.b.v));if(!x)bad.push([e.b.d,t('shCmpMissBk'),e.b.ds||e.b.n||'',k100(e.b.v)]);else if((x.amount?.n||0)!==v||x.type!==(e.b.v>0?'bkin':'bkout'))bad.push([e.b.d,t('shCmpDiff'),e.b.ds||'',k100(e.b.v)]);continue}
   const tt=e.t,x=so.get('life:st:'+tt.id),v=k100(+tt.a||0);if(!x){if(v||tt.k==='set')bad.push([tt.d,t('shCmpMiss'),tt.ds||tt.c||tt.k,v]);continue}
   const wb=byOid.get('life:sa:'+tt.acc)?.id,wt=tt.to?byOid.get('life:sa:'+tt.to)?.id:undefined;
   const why=[(x.amount?.n||0)!==v&&t('shAmt'),x.type!==(TY[tt.k]||'out')&&t('shKind'),wb&&x.box!==wb&&t('shBox'),wt&&x.to!==wt&&'→',!!tt.us!==!!x.us&&'🌎'].filter(Boolean);
   if(why.length)bad.push([tt.d,why.join(' + '),tt.ds||tt.c||tt.k,v])}
  const extra=S.filter(x=>!x.oid||!/^life:s[tb]:/.test(x.oid)).length;
  return `<section class="panel"><h3>🔎 ${t('shCmp')}</h3><table class="stmt"><thead><tr><th>${t('shBox')}</th><th class="num">${t('shOld')}</th><th class="num">${t('shNew')}</th><th class="num">${t('shDiff')}</th></tr></thead><tbody>${rows.map(([n,o,v])=>`<tr><td>${esc(n)}</td>${N(o)}${v===null?`<td>${t('shCmpNoBox')}</td><td></td>`:N(v)+N(v-o)}</tr>`).join('')}</tbody></table>
   <p>${t('shCmpOldPl',{i:esc(mm(k100(O.inT))),o:esc(mm(k100(O.outT)))})} · ${t('shCmpNewPl',{i:esc(mm(C.inT)),o:esc(mm(C.outT))})}</p>
   <h4>📊 ${t('shYearTbl')}</h4><div class="tw"><table class="stmt"><thead><tr><th>${t('shYear')}</th><th class="num">${t('shIn')} · ${t('shOld')}</th><th class="num">${t('shNew')}</th><th class="num">${t('shOut')} · ${t('shOld')}</th><th class="num">${t('shNew')}</th></tr></thead><tbody>${Object.keys(O.Y).filter(Boolean).sort().map(y=>{const o=O.Y[y],n=C.Y[y]||{inT:0,outT:0},a=k100(o.i),b=k100(o.o);return `<tr><td>${y}</td>${N(a)}<td class="num ${a!==n.inT?'neg':''}" dir="ltr">${esc(mm(n.inT))}</td>${N(b)}<td class="num ${b!==n.outT?'neg':''}" dir="ltr">${esc(mm(n.outT))}</td></tr>`}).join('')}</tbody></table></div>
   ${TRB.length?`<p class="neg">⚠️ ${t('shCmpTrTo',{n:TRB.length})}: ${TRB.map(x=>esc((x.d||'')+' '+(x.a||'')+' → '+JSON.stringify(x.to))).join(' · ')}</p>`:''}
   ${extra?`<p class="mut">${t('shCmpExtra',{n:extra})}</p>`:''}
   ${bad.length?`<h4>⚠️ ${t('shCmpBad',{n:bad.length})}</h4><div class="tw"><table class="stmt"><tbody>${bad.slice(0,300).map(([d,w,ds,v])=>`<tr><td>${esc(d||'')}</td><td><b>${esc(w)}</b></td><td>${esc(ds)}</td>${N(v)}</tr>`).join('')}</tbody></table></div>`:`<p class="pos">✓ ${t('shCmpOk')}</p>`}</section>`}
const R={};
R.sum=C=>lastShop.s?cmpBox(C)+sumBody(C):sumBody(C)+cmpBox(C);
const sumBody=C=>{const E=live('semp').filter(e=>!e.to),al=[];for(const e of E)for(const [k,l] of [['iq','shIq'],['pp','shPp']]){const n=days(e[k]);if(n!==null&&n<=30)al.push(`<div class="${n<0?'bad':''}">👷 ${t(l)} ${esc(e.name)}: ${n<0?t('shExpired',{n:-n}):t('shExpires',{n})}</div>`)}
  const cl=C.sets[0],Y=Object.keys(C.Y).sort();
  return (al.length?`<section class="panel shal">${al.join('')}</section>`:'')+
   (cl?sec(`📌 ${t('shClose')} (${esc(dateText(cl.x.date))})`,`<div class="k kpis"><div><small>${t('shCl1')}</small><b dir="ltr">${esc(mm(cl.x.amount?.n||0))}</b></div><div><small>${t('shCl2')}</small><b dir="ltr">${esc(mm(cl.b0))}</b></div><div><small>${t('shCl3')}</small><b dir="ltr" class="${cl.df<0?'neg':''}">${esc(mm(cl.df))}</b></div></div><p class="mut">${esc(box(cl.x.box))}: ${esc(mm(cl.x.amount?.n||0))} ← ${esc(mm(C.bal[cl.x.box]||0))}</p>${closeBox(C)}`):'')+
   sec(`📊 ${t('shYearTbl')}`,Y.length?`<div class="tw"><table class="stmt"><thead><tr><th>${t('shYear')}</th><th class="num">${t('shIn')}</th><th class="num">${t('shOut')}</th><th class="num">${t('shDiff')}</th><th class="num">${t('shNp')}</th></tr></thead><tbody>${Y.map(y=>{const x=C.Y[y];return `<tr><td>${y}${cl&&y>yr(cl.x.date)?` <span class="badge">${t('shAfter')}</span>`:''}</td>${N(x.inT)}${N(x.outT)}${N(x.inT-x.outT)}${N(x.np)}</tr>`}).join('')}</tbody><tfoot><tr><td></td>${N(C.inT)}${N(C.outT)}${N(C.inT-C.outT)}<td></td></tr></tfoot></table></div><p class="mut">${t('shNotProfit')}</p>`:`<p class="none">${t('noneYet')}</p>`)};
R.bank=C=>{const y=cy(0),L=live('shop').filter(x=>(x.type==='bkin'||x.type==='bkout'||x.box===C.bank||x.to===C.bank)&&yr(x.date)===y).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),M=Object.keys(C.mb).filter(m=>m.startsWith(y)).sort().reverse();
  return `<div class="k kpis"><a class="main" href="${C.bank?KINDS.sbox.home+'/'+esc(C.bank):'#'}"><small>🏦 ${esc(box(C.bank))}</small><b dir="ltr">${esc(mm(C.bal[C.bank]||0))}</b></a><div><small>${t('shBkLines')}</small><b>${live('shop').filter(x=>x.type==='bkin'||x.type==='bkout').length}</b></div></div>
   <div class="row start">${ysel(0)}<span class="seg">${[['lines',t('shBvL')],['rec',t('shBvR')]].map(([v,l])=>`<button data-act="shBv" data-v="${v}" aria-pressed="${BV===v}">${l}</button>`).join('')}</span></div>
   ${BV==='rec'?sec(`📅 ${t('shBvR')}`,`<table class="stmt"><thead><tr><th>${t('shMonth')}</th><th class="num">${t('shBal')}</th></tr></thead><tbody>${M.map(m=>`<tr><td>${m}</td>${N(C.mb[m])}</tr>`).join('')}</tbody></table>`):sec(`🏦 ${y}`,txTable(L))}`};
/* بحث المصاريف والمبيعات: كل الكلمات لازم تكون بالحركة (البيان، الجهة، التصنيف، الحاوية، السيارة، الموظف، الصندوق، المبلغ، التاريخ). النتيجة بتتغيّر وأنت بتكتب */
let Q='',QS=false;const SHIPW=/\u0634\u062D\u0646|\u062A\u062E\u0644\u064A\u0635|\u062C\u0645\u0631\u0643|\u062C\u0645\u0627\u0631\u0643|\u0645\u064A\u0646\u0627\u0621|\u062A\u0646\u0632\u064A\u0644|\u0646\u0648\u0644\u0648\u0646|freight|shipping|clearance|customs|demurrage/,SHIPC=new Set(['cexp','uship']);
const hay=(k,x)=>norm([x.memo,x.party,k==='out'?(x.type==='sal'?t('shSal'):cat('out',x.cout)):cat('in',x.cin),x.cont,x.car&&data.get('scar',x.car)?.name,x.emp&&data.get('semp',x.emp)?.name,x.box&&box(x.box),x.date&&dateText(x.date),x.date,(x.amount?.n||0)/100,mm(x.amount?.n||0),mm(x.amount?.n||0).replace(/,/g,'')].filter(v=>v||v===0).join(' '));
const found=k=>{const y=cy(1),W=norm(Q).split(/\s+/).filter(Boolean),ship=QS&&k==='out';return live('shop').filter(x=>(ship||!x.us)&&(k==='out'?x.type==='out'||x.type==='sal':x.type==='in')&&(!y||yr(x.date)===y)&&(!ship||SHIPC.has(x.cout)||SHIPW.test(((x.memo||'')+' '+(x.party||'')).toLowerCase()))&&(!W.length||(h=>W.every(w=>h.includes(w)))(hay(k,x)))).sort((a,b)=>(b.date||'').localeCompare(a.date||''))};
const sumBy=(L,f)=>{const S={};for(const x of L){const c=f(x);S[c]=(S[c]||0)+(x.amount?.n||0)}return S};
const resBox=k=>{const L=found(k),S=sumBy(L,x=>k==='out'?(x.type==='sal'?'sal':x.cout||''):x.cin||''),tot=L.reduce((a,x)=>a+(x.amount?.n||0),0),on=!!Q.trim()||QS&&k==='out',B=on&&L.some(x=>x.cont)?sumBy(L,x=>x.cont||''):null;
  return `${on?`<p class="info" role="status">🔍 ${t('shFound',{n:L.length})} · <b dir="ltr">${esc(mm(tot))}</b></p>`:''}${B?sec(`🚢 ${t('shByCont')}`,`<table class="stmt"><tbody>${Object.entries(B).sort((a,b)=>!a[0]-!b[0]||a[0].localeCompare(b[0],'en',{numeric:true})).map(([c,n])=>`<tr><td>${esc(c||t('shNoCont'))}</td>${N(n)}</tr>`).join('')}</tbody></table>`):''}${sec(`${k==='out'?'💸':'💰'} ${t('shByCat')}`,`<table class="stmt"><tbody>${Object.entries(S).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<tr><td>${esc(c==='sal'?t('shSal'):cat(k,c))}${NOPL.includes(c)?` <span class="badge">${t('shNpShort')}</span>`:''}</td>${N(n)}</tr>`).join('')}</tbody><tfoot><tr><td></td>${N(tot)}</tr></tfoot></table>`)}${sec(`📋 ${L.length>400?'400 / ':''}${L.length}`,on&&!L.length?`<p class="none">${t('noneFilter')}</p>`:txTable(L.slice(0,400)))}`};
const listTab=k=>()=>`${ysel(1)}<div class="tools np"><input type="search" id="shQq" data-k="${k}" value="${esc(Q)}" placeholder="🔍 ${esc(t('shSrch'))}" aria-label="${esc(t('shSrch'))}">${k==='out'?`<button class="btn" data-act="shShip" aria-pressed="${QS}">🚢 ${t('shShipQ')}</button>`:''}</div><div id="shres">${resBox(k)}</div>`;
viewOf(()=>[Q,QS],v=>{[Q,QS]=v},['',false]);
actions.shShip=()=>{QS=!QS;data.redraw()};
document.addEventListener('input',e=>{const i=e.target;if(i.id!=='shQq')return;Q=i.value;const r=$('#shres');if(r)r.innerHTML=resBox(i.dataset.k)});
R.out=listTab('out');R.in=listTab('in');
R.cont=()=>{const S=live('shop'),Cr=live('scar'),L=live('scont').map(c=>{const cars=Cr.filter(x=>x.cont===c.code);return {c,n:cars.length,cost:cars.reduce((a,x)=>a+(x.cost?.n||0),0),sales:S.filter(x=>x.type==='in'&&x.cont===c.code).reduce((a,x)=>a+(x.amount?.n||0),0),cexp:S.filter(x=>x.type==='out'&&x.cont===c.code).reduce((a,x)=>a+(x.amount?.n||0),0)}});
  return sec(`🚢 ${t('shTCont')} (${L.length})`,L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${t('shCode')}</th><th>${t('shDate')}</th><th class="num">${t('shTCars')}</th><th class="num">${t('shCost')}</th><th class="num">${t('shCexp')}</th><th class="num">${t('shSales')}</th></tr></thead><tbody>${L.map(x=>`<tr><td><a href="${KINDS.scont.home}/${esc(x.c.id)}">${esc(x.c.code)}</a> ${esc(x.c.name||'')}</td><td>${esc(x.c.d?dateText(x.c.d):'')}</td><td class="num">${x.n}</td>${N(x.cost)}${N(x.cexp)}${N(x.sales)}</tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`)};
R.cars=()=>{const L=live('scar'),W=L.filter(c=>c.pic&&!c.photo?.length).length;return sec(`🚗 ${t('shTCars')} (${L.length})`,`<div class="row np"><label class="btn ${W?'p':''}">📷 ${t('shPics')}${W?` (${W})`:''}<input type="file" class="vh" multiple accept="image/*,.jfif" data-change="shPics"></label><small class="mut">${t('shPicsHint')}</small></div>`+(L.length?`<div class="tw"><table class="stmt"><thead><tr><th></th><th>#</th><th>Lot</th><th>${t('shCar')}</th><th>${t('shTCont')}</th><th class="num">$</th><th class="num">${t('shCost')}</th><th>${t('shStatus')}</th><th class="num">${t('shSale')}</th></tr></thead><tbody>${L.map(c=>`<tr><td>${c.photo?.[0]?`<a href="${KINDS.scar.home}/${esc(c.id)}"><img class="shcth r${c.photo[0].r||0}" alt="" data-th="${esc(c.photo[0].i)}" data-g="${esc(c.photo[0].g)}"></a>`:c.pic?'<span title="'+esc(c.pic)+'">⏳</span>':''}</td><td>${esc(c.no||'')}</td><td>${esc(c.lot||'')}</td><td><a href="${KINDS.scar.home}/${esc(c.id)}">${esc(c.name)}</a> ${esc(c.yr&&!String(c.name).includes(c.yr)?c.yr:'')}</td><td>${esc(c.cont||'')}</td><td class="num">${esc(c.usd||'')}</td>${N(c.cost?.n||0)}<td>${esc(c.st||'')}</td>${N(c.sold?.n||0)}</tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`))};
/* صور السيارات دفعة وحدة: اسم الملف لازم يطابق «اسم ملف الصورة» للسيارة (متل القديم) */
changes.shPics=async inp=>{const fs=[...inp.files];inp.value='';const by=new Map();for(const c of live('scar'))if(c.pic)by.set(String(c.pic).toLowerCase(),c);let n=0;
  for(const f of fs){const c=by.get(f.name.toLowerCase());if(!c)continue;const cur=data.get('scar',c.id)?.photo||[];if(cur.some(x=>(x.n||'').toLowerCase()===f.name.toLowerCase()))continue;try{const r=await data.addFile('scar',f);await data.save('scar',c.id,{photo:[...cur,{...r,n:r.n||f.name}]});n++}catch(e){console.warn('pic',e?.message)}}
  toast(n?t('shPicsOk',{n,m:fs.length}):t('shPicsNone',{m:fs.length}));data.redraw()};
R.emp=()=>{const S=live('shop'),L=live('semp'),paid=e=>S.filter(x=>x.emp===e.id).reduce((a,x)=>a+(x.amount?.n||0),0),dc=d=>{const n=days(d);return n===null?'':n<0?'neg':n<=30?'warnc':''};
  return sec(`👷 ${t('shTEmp')} (${L.length})`,L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${t('shName')}</th><th>${t('shJob')}</th><th>${t('shNat')}</th><th class="num">${t('shSalary')}</th><th>${t('shFromTo')}</th><th>${t('shIq')}</th><th>${t('shPp')}</th><th class="num">${t('shPaid')}</th></tr></thead><tbody>${L.map(e=>`<tr><td><a href="${KINDS.semp.home}/${esc(e.id)}">${esc(e.name)}</a></td><td>${esc(e.job||'')}</td><td>${esc(e.nat||'')}</td>${N(e.sal?.n||0)}<td>${esc([e.from,e.to].filter(Boolean).map(dateText).join(' – '))}</td><td class="${dc(e.iq)}">${esc(e.iq?dateText(e.iq):'')}</td><td class="${dc(e.pp)}">${esc(e.pp?dateText(e.pp):'')}</td>${N(paid(e))}</tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`)};
R.pt=C=>{const S=live('shop'),L=live('spart'),sum=(id,k)=>S.filter(x=>x.type===k&&x.pt===id).reduce((a,x)=>a+(x.amount?.n||0),0);
  return sec(`🤝 ${t('shTPt')}`,L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${t('shName')}</th><th>${t('shWhere')}</th><th class="num">%</th><th class="num">${t('shCapPaid')}</th><th class="num">${t('shDraws')}</th><th class="num">${t('shDebt')}</th><th class="num">${t('shCapAcc')}</th></tr></thead><tbody>${L.map(p=>`<tr><td><a href="${KINDS.spart.home}/${esc(p.id)}">${esc(p.name)}</a></td><td>${esc(p.loc||'')}</td><td class="num">${esc(p.share||'')}</td>${N(sum(p.id,'cap'))}${N(sum(p.id,'draw'))}${N(p.debt?.n||0)}${N(p.box?C.bal[p.box]||0:0)}</tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`)};
R.usa=C=>{const L=live('shop').filter(x=>x.us).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),S={};for(const x of L){const k=x.type+'|'+(x.type==='in'?x.cin:x.cout);S[k]=(S[k]||0)+(x.type==='in'?1:-1)*(x.amount?.n||0)}
  return `<div class="k kpis">${live('sbox').filter(b=>b.kind==='usa').map(b=>`<a class="main" href="${KINDS.sbox.home}/${esc(b.id)}"><small>🌎 ${esc(b.name)}</small><b dir="ltr">${esc(mm(C.bal[b.id]||0))}</b></a>`).join('')}</div>${sec(`🌎 ${t('shByCat')}`,`<table class="stmt"><tbody>${Object.entries(S).map(([k,n])=>{const [ty,c]=k.split('|');return `<tr><td>${esc(cat(ty,c))}</td>${N(n)}</tr>`}).join('')}</tbody></table>`)}${sec(`📋 ${L.length}`,txTable(L))}<p class="mut">${t('shUsaLater')}</p>`};

const EDIT={cont:'scont',cars:'scar',emp:'semp',pt:'spart'};
export function shopMain(rep){const C=calc(),bx=live('sbox');
  if(!bx.length&&!live('shop').length)return `<p class="info">🔒 ${t('shSep')}</p><p class="none">${t('noneYet')}</p>`;
  const q=[['out','💸'],['in','💰'],['sal','👷'],['tr','🔁'],['cap','🤝']].map(([v,i])=>`<a class="btn ${v==='out'||v==='in'?'p':''}" href="${KINDS.shop.home}/new/type:${v}">＋ ${i} ${esc(kname(v).replace(/^\S+\s/,''))}</a>`).join('');
  return `<p class="mut np shln">🏪 ${esc(me()?.name||'')} · ${live('shop').length} ${t('shMoves')} · ${live('shop').filter(x=>x.type==='bkin'||x.type==='bkout').length} ${t('shBkLines')} · 🔒 ${t('shSep')}</p>
   <div class="row start np shq">${q}<a class="btn" href="${KINDS.shop.home}">📥 ${t('shAllMv')}</a><a class="btn" href="${KINDS.sbox.home}">🗃️ ${t('shBoxes')}</a></div>
   <div class="seg shtabs np">${TABS.map(([k,i,l])=>`<button data-act="shTab" data-v="${k}" aria-pressed="${T===k}">${i} ${t(l)}</button>`).join('')}</div>
   ${EDIT[T]?`<p class="np shed"><a class="btn sm" href="${KINDS[EDIT[T]].home}">✏️ ${t('shEdList')}</a></p>`:''}${T==='sum'?kpis(C):''}<div id="shbody">${T==='rep'?rep():R[T](C)}</div>`}
/* نفس زر الصور فوق قائمة السيارات */
KINDS.scar.head=()=>{const L=live('scar'),W=L.filter(c=>c.pic&&!c.photo?.length).length;return `<section class="panel np"><div class="row start"><label class="btn ${W?'p':''}">📷 ${t('shPics')}${W?` (${W})`:''}<input type="file" class="vh" multiple accept="image/*,.jfif" data-change="shPics"></label><small class="mut">${t('shPicsHint')}</small></div></section>`};
