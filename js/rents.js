/* الإيجارات المحصّلة: قديش إجا من كل شقة ومحل، بالدينار، وجنبه العملة الأصلية بخط صغير.
   المصدر: الحركات المربوطة بعقد أو بعقار، وسجل دفعات الحبايل. الدفعة اللي موجودة بالاثنين بتنحسب مرة وحدة. */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,titleOf} from './fields.js';
import {convert} from './fx.js';
import {prefs} from './prefs.js';
import {RENT} from './assets.js';
import {esc,norm,actions,viewOf} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='JOD',HOME='#/property/rents',live=k=>data.list(k).filter(r=>!r._del),mt=m=>moneyText(m)+' '+m.c;
const near=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))<=3*864e5;
/* مصادر العقار: متعامل أو حساب كان ماسك حساب الشقة بالقديم. prop.src = ['p:شخص','a:حساب','m:تحويلات حساب'، و'!' بالآخر = معكوس]
   الحركات ما بتتغيّر، بس بتنحسب للعقار. اللي مربوط بعقار أو عقد لحاله بيضل لمكانه */
export function srcRow(s,x){const f=s.endsWith('!'),q=f?s.slice(0,-1):s,m=q[0],id=q.slice(2);let d='';if(!x.amount?.n)return '';
  if(m==='p'){if(x.type==='ppl'&&x.person===id)d=x.dir==='give'?'out':'in';else if((x.type==='in'||x.type==='out')&&x.who===id)d=x.type}
  else if(m==='a'){if(x.type==='in'&&x.to===id)d='in';else if(x.type==='out'&&x.from===id)d='out';else if(x.type==='ppl'&&x.moved){if(x.dir==='take'&&x.to===id)d='in';else if(x.dir==='give'&&x.from===id)d='out'}}
  else if(m==='m'&&x.type==='move'){if(x.from===id)d='in';else if(x.to===id)d='out'}
  return d&&f?(d==='in'?'out':'in'):d}
export function srcRows(p){const S=p?.src||[];if(!S.length)return [];const O=[];for(const x of live('tx')){if(x._arc||x.lease||(x.prop&&(x.prop!==p.id||x.type!=='ppl')))continue;for(const s of S){const d=srcRow(s,x);if(d){O.push({x,d,s});break}}}return O}
/* كل الدفعات: {prop, unit, lease, date, amount, h} */
/* الإيراد القديم (pcost: مسحوب من إكسل أو مكتوب بالإيد) بيطلع بشاشة الإيجارات. حساب العقار بيعدّه لحاله، فبياخد pays() بلاه */
const lsOf=(id,p)=>{const l=id&&data.get('lease',id);return l&&!l._del&&l.prop===p?{unit:l.unit||'',lease:l.id,who:l.tenant||''}:null};
export const old=()=>live('pcost').filter(x=>x.dir==='in'&&x.prop&&x.amount?.n).map(x=>({prop:x.prop,...(lsOf(x.lease,x.prop)||{unit:'',lease:'',who:''}),date:x.date,amount:x.amount,how:'📌 '+(x.memo||x.cat||T('مبلغ قديم','Old amount')),old:1,h:KINDS.pcost.home+'/'+x.id})),all=()=>[...pays(),...old()];
export function pays(){
  const LS=new Map(live('lease').map(l=>[l.id,l])),X=[],IN=live('tx').filter(x=>x.type==='in'&&x.amount?.n&&(LS.has(x.lease)||x.prop)),seen=new Set(IN.map(x=>x.id)),used=new Set();
  for(const x of IN){const l=LS.get(x.lease);X.push({prop:l?.prop||x.prop||'',unit:l?.unit||'',lease:l?.id||'',who:l?.tenant||x.who,date:x.date,amount:x.amount,how:x.to?titleOf('acct',data.get('acct',x.to)):'',h:KINDS.tx.home+'/'+x.id})}
  for(const p of live('rentp')){const l=LS.get(p.lease);if(!l||!p.amount?.n||p.tx&&seen.has(p.tx))continue;
    const twin=IN.find(x=>!used.has(x.id)&&x.lease===p.lease&&x.amount.c===p.amount.c&&x.amount.n===p.amount.n&&near(x.date,p.date));if(twin){used.add(twin.id);continue}
    X.push({prop:l.prop,unit:l.unit||'',lease:l.id,who:l.tenant,date:p.date,amount:p.amount,how:[p.how,p.by].filter(Boolean).join(' · '),h:KINDS.rentp.home+'/'+p.id})}
  for(const p of live('prop'))if(p.src?.length){const H=X.filter(y=>y.prop===p.id),U=new Set();
    for(const {x,d} of srcRows(p)){if(d!=='in')continue;const tw=H.find(y=>!U.has(y)&&y.amount.c===x.amount.c&&y.amount.n===x.amount.n&&near(y.date,x.date));if(tw){U.add(tw);continue}
      X.push({prop:p.id,...(lsOf(x.rl,p.id)||{unit:'',lease:'',who:x.person||x.who}),date:x.date,amount:x.amount,how:x.memo||'',memo:x.memo||'',src:1,h:KINDS.tx.home+'/'+x.id})}}
  return X.filter(x=>x.prop);
}
/* المجموع بالدينار + كل عملة أصلية لحالها. العملة اللي ما إلها سعر بتضل لحالها وبنقول عنها */
export function total(L){let n=0,miss=false;const M=new Map();for(const x of L){const v=convert(x.amount.n,x.amount.c,B,x.date);if(v===null)miss=true;else n+=v;M.set(x.amount.c,(M.get(x.amount.c)||0)+x.amount.n)}return {n,miss,M}}
const big=n=>Math.round(n/1000).toLocaleString('en-US')+' '+B,orig=s=>[...s.M].filter(([c])=>c!==B).map(([c,n])=>esc(mt({n,c}))).join(' · ');
const money=s=>`<b dir="ltr">${s.miss&&!s.n?'—':big(s.n)}</b>${orig(s)?`<small class="rnto" dir="ltr">${orig(s)}</small>`:''}${s.miss?`<small class="late">⚠ ${T('في عملة بلا سعر صرف','No rate for a currency')}</small>`:''}`;
/* مربع لكل عقار، وإذا العقار فيه أكثر من وحدة (محلات مثلاً) فمربع لكل وحدة */
function units(P){
  const G=new Map(),pr=live('prop'),U=new Map(),add=(p,u)=>{(U.get(p)||U.set(p,new Map()).get(p)).set(norm(u),u)};
  for(const l of live('lease'))if(l.prop)add(l.prop,l.unit||'');for(const x of P)add(x.prop,x.unit);
  for(const p of pr){const us=U.get(p.id);if(!us)continue;const many=[...us.keys()].filter(Boolean).length>1;
    for(const [k,u] of many?us:[['','']]){const L=P.filter(x=>x.prop===p.id&&(!many||norm(x.unit)===k)),ls=live('lease').filter(l=>l.prop===p.id&&(!many||norm(l.unit||'')===k));
      G.set(p.id+(many?'~'+(k||'-'):''),{key:p.id+(many?'~'+(k||'-'):''),p,name:many?u||T('بلا وحدة','No unit'):titleOf('prop',p),sub:many?titleOf('prop',p):p.location||'',L,ls,ty:p.kind==='shop'?'shop':['flat','house'].includes(p.kind||'flat')?'flat':'other'})}}
  return G;
}
const TY=[['flat','🏢',['الشقق والبيوت','Flats & houses']],['shop','🏪',['المحلات','Shops']],['other','🔖',['أملاك ثانية','Other property']]],url=k=>HOME+'/'+encodeURIComponent(k);
RENT.pays=()=>[...pays(),...old().filter(x=>x.lease)];
let Y='';viewOf(()=>Y,v=>{Y=v});actions.rnY=v=>{Y=v;data.redraw()};
const inY=x=>!Y||(x.date||'').startsWith(Y),years=P=>[...new Set(P.map(x=>(x.date||'').slice(0,4)).filter(Boolean))].sort().reverse();
const chips=P=>{const L=years(P);if(Y&&!L.includes(Y))L.push(Y);return `<div class="seg chipsf np">${[['',T('كل السنين','All years')],...L.map(y=>[y,y])].map(([v,l])=>`<button data-act="rnY" data-v="${v}" aria-pressed="${Y===v}">${l}</button>`).join('')}</div>`};
const note=()=>`<p class="mut rntn">${T('التحويل للدينار بسعر يوم القبض إذا محفوظ، وإلا بأقرب سعر عندك بصفحة أسعار الصرف.','Converted at the saved rate of the payment day, or the nearest saved rate.')}</p>`;
const box=(l,s,h,cls='',ex='')=>`<a class="${cls}" href="${h}"><small>${esc(l)}</small>${money(s)}${ex?`<small>${ex}</small>`:''}</a>`;
export function rentsBody(key){
  const P=all();if(key){try{key=decodeURIComponent(key)}catch{}const g=units(P).get(key);return g?one(g):`<p class="none">${T('ما لقيت هالعقار.','Not found.')} <a href="${HOME}">↩</a></p>`}
  const G=[...units(P.filter(inY)).values()],byT=TY.map(([k,i,n])=>[i+' '+T(...n),G.filter(g=>g.ty===k)]).filter(x=>x[1].length);
  if(!G.length)return `<p class="none">${T('ما في عقود إيجار لسا. ضيف عقد للعقار، وكل دفعة بتقبضها بتنحسب هون.','No leases yet.')} <a class="btn" href="${KINDS.lease.home}/new">＋ ${T('عقد إيجار','Lease')}</a></p>`;
  return `${chips(P)}<div class="rnk kpis k">${box(T('إجمالي الإيجارات','Total rent')+(Y?' '+Y:''),total(G.flatMap(g=>g.L)),HOME,'main')}${byT.map(([n,L])=>`<div><small>${n}</small>${money(total(L.flatMap(g=>g.L)))}</div>`).join('')}</div>${note()}
   ${byT.map(([n,L])=>`<section class="panel"><h2>${n} <span class="badge">${L.length}</span></h2><div class="rnk kpis k">${L.map(g=>[g,total(g.L)]).sort((a,b)=>b[1].n-a[1].n).map(([g,s])=>{const last=g.L.map(x=>x.date||'').sort().pop();return box(g.name,s,url(g.key),'',esc([g.sub,g.L.length?T(`${g.L.length} دفعة، آخرها ${last?dateText(last):'?'}`,`${g.L.length} payments, last ${last?dateText(last):'?'}`):T('ما في دفعات','No payments')].filter(Boolean).join(' · ')))}).join('')}</div></section>`).join('')}`;
}
/* تفاصيل عقار أو محل واحد */
function one(g){
  const s=total(g.L),now=total(g.L.filter(x=>(x.date||'').startsWith(today().slice(0,4)))),YS=years(g.L),L=g.L.filter(inY).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),jod=x=>{const v=convert(x.amount.n,x.amount.c,B,x.date);return v===null?'—':moneyText({n:v,c:B})},who=x=>x.who?titleOf('person',data.get('person',x.who)):'';
  return `<p class="np"><a class="btn sm" href="${HOME}">↩ ${T('كل الإيجارات','All rents')}</a> <a class="btn sm" href="${KINDS.prop.home}/${esc(g.p.id)}">🏢 ${T('صفحة العقار','Property page')}</a> <a class="btn sm" href="${KINDS.lease.home}/new/prop:${esc(g.p.id)}">＋ ${T('عقد جديد','New lease')}</a></p>
  <section class="panel"><h2>${g.ty==='shop'?'🏪':'🏢'} ${esc(g.name)}${g.sub?` <small class="mut">${esc(g.sub)}</small>`:''}</h2><div class="rnk kpis k"><div class="main"><small>${T('إجمالي الإيجار','Total rent')}</small>${money(s)}</div><div><small>${T('هالسنة','This year')}</small>${money(now)}</div><div><small>${T('عدد الدفعات','Payments')}</small><b>${g.L.length}</b></div></div>${note()}
  ${YS.length>1?`<h3>📅 ${T('سنة بسنة','Year by year')}</h3><div class="tw"><table class="stmt"><thead><tr><th>${T('السنة','Year')}</th><th class="num">${T('الدفعات','Payments')}</th><th class="num">${B}</th><th class="num">${T('العملة الأصلية','Original')}</th></tr></thead><tbody>${YS.map(y=>{const Q=g.L.filter(x=>(x.date||'').startsWith(y)),q=total(Q);return `<tr><td>${y}</td><td class="num">${Q.length}</td><td class="num" dir="ltr">${moneyText({n:q.n,c:B})}</td><td class="num" dir="ltr"><small>${[...q.M].map(([c,n])=>esc(mt({n,c}))).join('<br>')}</small></td></tr>`}).join('')}</tbody></table></div>`:''}</section>
  ${g.ls.length?`<section class="panel"><h2>📜 ${T('العقود','Leases')} (${g.ls.length})</h2><ul class="plain">${g.ls.sort((a,b)=>String(b.start||'').localeCompare(String(a.start||''))).map(l=>`<li>${l.status==='off'?'⚪':'🟢'} <a href="${KINDS.lease.home}/${esc(l.id)}">${esc(KINDS.lease.name(l))}</a> <small class="mut">${esc([l.start&&dateText(l.start),l.end&&dateText(l.end)].filter(Boolean).join(' – '))}</small>${l.rent?` <span dir="ltr">${esc(mt(l.rent))}</span>`:''}</li>`).join('')}</ul></section>`:''}
  <section class="panel" data-op="1"><h2>💵 ${T('الدفعات','Payments')} (${L.length})</h2>${YS.length>1?chips(g.L):''}${L.length?`<div class="tw"><table class="stmt"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('المستأجر','Tenant')}</th><th>${T('كيف وصلت','How')}</th><th class="num">${B}</th><th class="num">${T('العملة الأصلية','Original')}</th></tr></thead><tbody>${L.map(x=>`<tr><td><a href="${esc(x.h)}">${esc(x.date?dateText(x.date):'?')}</a></td><td>${esc(who(x))}</td><td><small>${esc(x.how||'')}</small></td><td class="num" dir="ltr"><b>${jod(x)}</b></td><td class="num" dir="ltr"><small>${x.amount.c===B?'':esc(mt(x.amount))}</small></td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${T('ما في دفعات مسجّلة.','No payments recorded.')}</p>`}</section>`;
}
/* شريط صغير فوق العقارات والعقود */
const strip=()=>{const G=[...units(all()).values()];if(!G.length)return '';return `<div class="rnk kpis k">${box('💵 '+T('إجمالي الإيجارات','Total rent'),total(G.flatMap(g=>g.L)),HOME,'main',T('اكبس للتفاصيل','Open details'))}${TY.map(([k,i,n])=>[i+' '+T(...n),G.filter(g=>g.ty===k)]).filter(x=>x[1].length).map(([n,L])=>box(n,total(L.flatMap(g=>g.L)),HOME)).join('')}</div>`};
for(const k of ['prop','lease']){const o=KINDS[k].head;KINDS[k].head=(...a)=>strip()+(o?o(...a):'')}
{const o=KINDS.prop.top;KINDS.prop.top=r=>{const G=[...units(all()).values()].filter(g=>g.p.id===r.id);return (G.length?`<section class="panel"><h2>💵 ${T('الإيجارات','Rent')}</h2><div class="rnk kpis k">${G.map(g=>box(G.length>1?g.name:T('إجمالي الإيجار','Total rent'),total(g.L),url(g.key),G.length>1?'':'main',T('اكبس للتفاصيل','Open details'))).join('')}</div></section>`:'')+o(r)}}
