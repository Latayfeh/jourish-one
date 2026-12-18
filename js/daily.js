/* اليومية: التحويلات بين الحسابات، العُهد (حسابات مع ناس)، والدفعات المتكررة وتذكيرها */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,itemName,item,titleOf} from './fields.js';
import {t,pick} from './i18n.js';
import {esc,actions,toast,ask} from './ui.js';
import {ck,selBar} from './sel.js';
import {effect,balances,totals,personBal,SAVING} from './money.js';
import {newId} from './crypto.js';
import {me} from './vault.js';
const live=k=>data.list(k).filter(r=>!r._del&&!r._arc),m=v=>moneyText(v)+' '+v.c,an=id=>{const a=data.get('acct',id);return a?(KINDS.acct.name?.(a)||a.name):'—'};
const tbl=(H,rows)=>`<div class="tw"><table class="stmt"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${H.length}" class="mut">${t('rpNone')}</td></tr>`}</tbody></table></div>`;
const add=()=>`<a class="btn p" href="${KINDS.tx.home}/new">＋ ${t('dyAdd')}</a>`;
/* نفس مربعات القوائم للصفحات الخاصة */
const nL=()=>t('kCnt');
const kbox=L=>`<div class="kpis k">${L.map(([l,v,c],i)=>`<div class="${i?'':'main'}"><small>${esc(l)}</small><b class="${c||''}">${esc(String(v))}</b></div>`).join('')}</div>`,sumC=(L,f)=>{const M=new Map();for(const x of L){const v=f(x);if(v?.c)M.set(v.c,(M.get(v.c)||0)+v.n)}return [...M]};
export function transfersBody(){
  const L=live('tx').filter(x=>x.type==='move'&&x.amount).sort((a,b)=>b.date.localeCompare(a.date));
  return kbox([[nL(),L.length],...sumC(L,x=>x.amount).slice(0,5).map(([c,n])=>[t('rwTot')+' '+c,m({n,c})])])+`<div class="lcard np">${add()}<span class="mut">${t('dyMoveNote')}</span></div>${selBar('tx',L.map(x=>x.id))}<section>${tbl(['',t('rpDate'),t('dyFrom'),t('dyTo'),t('rpAmt'),t('dyGot'),t('rpMemo')],L.map(x=>`<tr><td class="np">${ck('tx',x.id)}</td><td><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a></td><td>${esc(an(x.from))}</td><td>${esc(an(x.to))}</td><td class="num" dir="ltr">${esc(m(x.amount))}</td><td class="num" dir="ltr">${x.got?esc(m(x.got)):''}</td><td><small>${esc(x.memo||'')}</small></td></tr>`))}</section>`;
}
/* المتكررة: كل شهر بيوم معيّن، من شهر لشهر. المستحق وما انسجّل بيطلع بالرئيسية وبالقائمة */
const ym=d=>d.slice(0,7),months=(a,b)=>{const o=[];let [y,mo]=a.split('-').map(Number);const [Y,M]=b.split('-').map(Number);while(y<Y||(y===Y&&mo<=M)){o.push(`${y}-${String(mo).padStart(2,'0')}`);if(++mo>12){mo=1;y++}}return o};
export function dueOf(r,now=today()){if(!r.start||!r.amount)return [];const end=r.end&&r.end<now?r.end:now,done=new Set(live('tx').filter(x=>x.recur===r.id).map(x=>ym(x.date))),day=String(Math.min(+r.day||1,28)).padStart(2,'0');
  const st=+r.every||1;
  return months(ym(r.start),ym(end)).filter((x,i)=>i%st===0).map(p=>p+'-'+day).filter(d=>d>=r.start&&d<=end&&!done.has(ym(d)))}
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
  const D={},sv=SAVING.ids();for(const p of live('person'))if(!sv.has(p.id))for(const [c,n] of personBal(p.id)){const y=D[c]||(D[c]={me:0,them:0});n>0?y.me+=n:y.them-=n}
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
  return (G.length?kbox([[t('arcAll'),G.reduce((n,g)=>n+g[1].length,0)],...G.slice(0,7).map(([k,L])=>[KINDS[k].icon+' '+pick(KINDS[k].one),L.length])]):`<p class="info">${t('arcAll')}</p>`)+(G.length?G.map(([k,L])=>`<section class="panel"><h3>${KINDS[k].icon} ${esc(pick(KINDS[k].one))} <span class="badge">${L.length}</span></h3><table class="stmt"><tbody>${L.map(r=>`<tr><td><a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a></td><td>${esc(r.date?dateText(r.date):'')}</td></tr>`).join('')}</tbody></table></section>`).join(''):`<p class="none">${t('noneArc')}</p>`);
}
/* كشوف الجهات: كل جهة/مورد/معلم ورصيده */
export function partiesBody(){
  const L=live('person').filter(p=>(p.roles||[]).some(r=>/party|supp|worker|vend|teach|cont/.test(r))||personBal(p.id).length).map(p=>[p,personBal(p.id)]).sort((a,b)=>titleOf('person',a[0]).localeCompare(titleOf('person',b[0]),'ar'));
  const S=s=>sumC(L.flatMap(x=>x[1]).filter(([,n])=>n*s>0),([c,n])=>({c,n:Math.abs(n)}));
  return `<p class="info">${t('ptyHint')}</p>`+(L.length?kbox([[nL(),L.length],...S(1).map(([c,n])=>[t('kLak')+' '+c,m({n,c}),'pos']),...S(-1).map(([c,n])=>[t('kAlek')+' '+c,m({n,c}),'neg'])]):'')+(L.length?`<div class="tw"><table class="stmt"><tbody>${L.map(([p,B])=>`<tr><td><a href="${KINDS.person.home}/${esc(p.id)}">${esc(titleOf('person',p))}</a></td><td class="num">${B.map(([c,n])=>`<span class="${n>0?'pos':n<0?'neg':''}">${esc(moneyText({n,c}))} ${c}</span>`).join('<br>')}</td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${t('noneYet')}</p>`);
}
/* اليومية المؤقتة: ترحيل القيد لحركة */
const jdMake=r=>r.dir==='in'?{type:'in',to:r.acct}:{type:'out',from:r.acct};
async function jdPost(id){const r=data.get('jd',id);if(!r||r.tx)return false;if(!r.acct)return toast(t('jdNeed')),false;const x=newId();
  await data.save('tx',x,{...jdMake(r),date:r.date,amount:r.amount,memo:[r.item,r.memo].filter(Boolean).join(' · ')});await data.save('jd',id,{tx:x});return true}
actions.jdPost=async id=>{if(await jdPost(id)){toast(t('jdDone'));data.redraw()}};
actions.jdPostAll=async()=>{let n=0;for(const r of live('jd'))if(!r.tx&&r.acct&&await jdPost(r.id))n++;toast(t('jdDone')+' '+n);data.redraw()};
if(KINDS.jd){KINDS.jd.badge=r=>r.tx?'✓':'⏳';
  KINDS.jd.head=()=>{const n=live('jd').filter(r=>!r.tx&&r.acct).length;return `<p class="info">${t('jdHint')}</p>${n?`<p><button class="btn p" data-act="jdPostAll">📤 ${t('jdPostAll',{n})}</button></p>`:''}`};
  KINDS.jd.top=r=>r.tx?'':`<p><button class="btn p" data-act="jdPost" data-v="${esc(r.id)}">📤 ${t('jdPost')}</button></p>`}
/* المحل: أرصدة الصناديق وتقرير */
const shN=r=>r.amount?.n||0;
const NOPL=['dep','jrep'];
export function shopCalc(yr){const bx=live('sbox'),cash=bx.find(b=>b.kind==='cash')?.id,bank=bx.find(b=>b.kind==='bank')?.id,B={},O={},C={in:{},out:{}};let I=0,X=0,S=0;
  const ev=live('shop').map((x,i)=>({x,d:x.date||'',o:x.type==='set'?2:x.type==='bkin'||x.type==='bkout'?1:0,i})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o||a.i-b.i);
  for(const b of bx)B[b.id]=0;let opened=!yr;
  for(const {x,d} of ev){if(yr&&!opened&&d>=yr){Object.assign(O,B);opened=true}if(yr&&d.slice(0,4)>yr)break;const a=shN(x),In=!yr||d.startsWith(yr);
   if(x.type==='bkin'||x.type==='bkout'){const v=x.type==='bkin'?a:-a;if(bank)B[bank]=(B[bank]||0)+v;if(cash)B[cash]=(B[cash]||0)-v;continue}
   if(x.us&&(x.type==='in'||x.type==='out')){B[x.box]=(B[x.box]||0)+(x.type==='in'?a:-a);continue}
   if(x.type==='in'){B[x.box]=(B[x.box]||0)+a;if(In){I+=a;C.in[x.cin||'?']=(C.in[x.cin||'?']||0)+a}}
   else if(x.type==='out'){B[x.box]=(B[x.box]||0)-a;if(In){C.out[x.cout||'?']=(C.out[x.cout||'?']||0)+a;if(!NOPL.includes(x.cout))X+=a}}
   else if(x.type==='tr'){B[x.box]=(B[x.box]||0)-a;if(x.to)B[x.to]=(B[x.to]||0)+a}
   else if(x.type==='cap')B[x.box]=(B[x.box]||0)+a;else if(x.type==='draw')B[x.box]=(B[x.box]||0)-a;else if(x.type==='set')B[x.box]=a}
  if(yr&&!opened)Object.assign(O,B);
  return {B,O,C,I,X,S,cash,bank}}
const cur=()=>live('sbox').find(b=>b.open?.c)?.open.c||live('shop').find(x=>x.amount?.c)?.amount.c||'AED';
const mm=n=>moneyText({n,c:cur()});
if(KINDS.shop)KINDS.shop.head=()=>{const {B,I,X}=shopCalc(),bx=live('sbox');const {cash,bank}=shopCalc(),uae=(B[cash]||0)+(B[bank]||0);const q=[['out','💸'],['in','💰'],['sal','👷'],['tr','🔁'],['cap','🤝']].map(([v,i])=>`<a class="btn ${v==='out'?'p':''}" href="${KINDS.shop.home}/new/type:${v}">＋ ${i} ${esc(pick(KINDS.shop.sections[0].f.type.o.find(o=>o[0]===v)[1]).replace(/^\S+\s/,''))}</a>`).join('');return `<div class="row start np">${q}</div><p class="info">🔒 ${t('shSep')}</p>${bx.length?`<div class="k kpis"><a href="#/shop/report" class="main"><small>📍 ${t('shUae')}</small><b dir="ltr">${esc(mm(uae))}</b></a>${bx.map(b=>`<a href="${KINDS.sbox.home}/${esc(b.id)}"><small>${esc(b.name)}</small><b dir="ltr" class="${(B[b.id]||0)<0?'neg':''}">${esc(mm(B[b.id]||0))}</b></a>`).join('')}<a href="#/shop/report"><small>${t('shNet')}</small><b dir="ltr" class="${I-X<0?'neg':'pos'}">${esc(mm(I-X))}</b></a></div>`:''}`};
export function shopReport(yr){const Y=[...new Set(live('shop').map(x=>(x.date||'').slice(0,4)).filter(Boolean))].sort().reverse(),{B,O,C,I,X,S}=shopCalc(yr),F=KINDS.shop.sections[0].f,cn=(k,c)=>c==='sal'?t('shSal'):c==='?'?'—':pick((F[k==='in'?'cin':'cout'].o.find(o=>o[0]===c)||[0,[c,c]])[1]);
  const cars=live('scar').filter(c=>c.cost||c.sold);
  return `<p class="info np">🔒 ${t('shSep')}</p><div class="seg np">${[['',t('shAll')],...Y.map(y=>[y,y])].map(([v,l])=>`<button data-act="shYr" data-v="${v}" aria-pressed="${(yr||'')===v}">${l}</button>`).join('')}</div>
  <article class="paper" id="paper" data-title="${esc(t('shByCat'))}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>🏪 ${yr||t('shAll')}</b></div></div></div>
  <div class="k kpis"><div><small>${t('shIn')}</small><b class="pos" dir="ltr">${esc(mm(I))}</b></div><div><small>${t('shOut')}</small><b class="neg" dir="ltr">${esc(mm(X))}</b></div><div><small>${t('shNet')}</small><b dir="ltr">${esc(mm(I-X))}</b></div></div>
  <h3>🗃️ ${t('shBal')}</h3><table class="stmt"><thead><tr><th>${t('shBox')}</th><th class="num">${t('shOpen')}</th><th class="num">${t('shBal')}</th></tr></thead><tbody>${live('sbox').map(b=>`<tr><td>${esc(b.name)}</td><td class="num">${esc(mm(O[b.id]||0))}</td><td class="num">${esc(mm(B[b.id]||0))}</td></tr>`).join('')}</tbody></table>
  ${['in','out'].map(k=>`<h3>${k==='in'?'💰 '+t('shIn'):'💸 '+t('shOut')} · ${t('shByCat')}</h3><table class="stmt"><tbody>${Object.entries(C[k]).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<tr><td>${esc(cn(k,c))}</td><td class="num">${esc(mm(n))}</td></tr>`).join('')}</tbody><tfoot><tr><td></td><td class="num">${esc(mm(k==='in'?I:X))}</td></tr></tfoot></table>`).join('')}
  ${!yr&&Y.length>1?`<h3>📅 ${t('shByYear')}</h3><table class="stmt"><thead><tr><th>${t('shYear')}</th><th class="num">${t('shIn')}</th><th class="num">${t('shOut')}</th><th class="num">${t('shNet')}</th></tr></thead><tbody>${Y.map(y=>{const c=shopCalc(y);return `<tr><td>${y}</td><td class="num">${esc(mm(c.I))}</td><td class="num">${esc(mm(c.X))}</td><td class="num">${esc(mm(c.I-c.X))}</td></tr>`}).join('')}</tbody></table>`:''}
  ${cars.length?`<h3>🚗 ${t('shCars')}</h3><table class="stmt"><tbody>${cars.map(c=>`<tr><td>${esc(c.name)}</td><td class="num">${esc(mm(c.cost?.n||0))}</td><td class="num">${esc(mm(c.sold?.n||0))}</td><td class="num">${c.sold?esc(mm((c.sold?.n||0)-(c.cost?.n||0))):''}</td></tr>`).join('')}</tbody></table>`:''}
  </article><p class="np"><button class="btn p" data-act="rpPrint">🖨 ${t('print')}</button></p>`}
let SY='';actions.shYr=v=>{SY=v;data.redraw()};export const shopYr=()=>SY;
/* قسمة الإرث: الأساسي (s1..s5) والحالي (x/t) حسب الأشخاص وحسب القطع */
let HV='p',HM='now';actions.hrV=v=>{HV=v;data.redraw()};actions.hrM=v=>{HM=v;data.redraw()};
const hNow=(l,i)=>{const x=l['x'+i]||'ok',b=(l['s'+i]||'').trim();return x==='ok'||x==='mort'||x==='bought'?b:x==='sold'?'':(l['t'+i]||'').trim()||b};
export function inheritBody(){
  const L=live('hland').sort((a,b)=>(a.no||0)-(b.no||0)),H=live('heir').sort((a,b)=>(a.order||0)-(b.order||0)),F=KINDS.hland.sections[1].f,xo=v=>{const o=F.x1.o.find(o=>o[0]===v);return o?pick(o[1]).split(' ')[0]:''};
  const who=(l,i)=>HM==='now'?hNow(l,i):(l['s'+i]||'').trim(),P=new Map();
  for(const l of L)for(const i of [1,2,3,4,5]){const w=who(l,i);if(!w)continue;for(const n of w.split('/').map(x=>x.trim()).filter(Boolean)){const y=P.get(n)||P.set(n,{n,c:0,a:0,o:0,L:[]}).get(n);const k=w.split('/').filter(x=>x.trim()).length;y.c+=1/k;y.a+=(l.area||0)/5/k;y.o+=(l.olive||0)/5/k;y.L.push(l)}}
  const order=[...H.map(h=>h.short),...[...P.keys()].filter(k=>!H.some(h=>h.short===k))].filter(k=>P.has(k)),f=x=>Number.isInteger(x)?x:x.toFixed(2);
  const seg=`<div class="seg np">${[['p',t('hrByP')],['l',t('hrByL')]].map(([v,l])=>`<button data-act="hrV" data-v="${v}" aria-pressed="${HV===v}">${l}</button>`).join('')}</div> <div class="seg np">${[['base',t('hrBase')],['now',t('hrNow')]].map(([v,l])=>`<button data-act="hrM" data-v="${v}" aria-pressed="${HM===v}">${l}</button>`).join('')}</div>`;
  const body=HV==='p'?`<table class="stmt"><thead><tr><th>${t('hrWho')}</th><th class="num">${t('hrShares')}</th><th class="num">${t('hrArea')}</th><th class="num">${t('hrOlive')}</th><th>${t('hrPlots')}</th></tr></thead><tbody>${order.map(k=>{const y=P.get(k),h=H.find(h=>h.short===k);return `<tr><td>${h?`<a href="${KINDS.heir.home}/${esc(h.id)}">${esc(k)}</a>`:esc(k)}</td><td class="num">${f(y.c)}</td><td class="num">${Math.round(y.a)}</td><td class="num">${Math.round(y.o)}</td><td>${[...new Set(y.L)].map(l=>`<a href="${KINDS.hland.home}/${esc(l.id)}">${esc((l.no?l.no+'. ':'')+l.loc)}</a>`).join(', ')}</td></tr>`}).join('')}</tbody><tfoot><tr><td></td><td class="num">${f([...P.values()].reduce((a,y)=>a+y.c,0))}</td><td class="num">${Math.round(L.reduce((a,l)=>a+(l.area||0),0))}</td><td class="num">${L.reduce((a,l)=>a+(l.olive||0),0)}</td><td></td></tr></tfoot></table>`
   :`<div class="tw"><table class="stmt"><thead><tr><th>#</th><th>${t('hrPlots')}</th><th class="num">${t('hrArea')}</th>${[1,2,3,4,5].map(i=>`<th>${i}</th>`).join('')}</tr></thead><tbody>${L.map(l=>`<tr><td>${l.no||''}</td><td><a href="${KINDS.hland.home}/${esc(l.id)}">${esc(l.loc)}</a></td><td class="num">${l.area||''}</td>${[1,2,3,4,5].map(i=>{const b=(l['s'+i]||'').trim(),n=hNow(l,i),x=l['x'+i]||'ok';return `<td>${HM==='now'&&x!=='ok'?`${xo(x)} ${esc(n||t('hrGone'))}${b&&b!==n?` <small class="mut"><s>${esc(b)}</s></small>`:''}`:esc(HM==='now'?n:b)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<p class="info">${t('hrHint')}</p>${seg}<article class="paper" id="paper" data-title="${esc(t('hrByP'))}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>🌳 ${HM==='now'?t('hrNow'):t('hrBase')} · ${HV==='p'?t('hrByP'):t('hrByL')}</b></div></div></div>${L.length?body:`<p class="none">${t('noneYet')}</p>`}</article><p class="np"><button class="btn p" data-act="rpPrint">🖨 ${t('print')}</button></p>`}
