/* البناء: المراحل ومصاريفها، لمين، المعلمين وكشوفهم، والاتفاقات */
import {dupBox,numBtn} from './bnum.js';
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {t,pick} from './i18n.js';
import {esc} from './ui.js';
import {vo,vd,supOf,supBals,stNote,fixBox,conOf,dealV} from './supbal.js';
import {conTable,bar,acts,bothBox,isWorker} from './deals.js';
const L=k=>data.list(k).filter(r=>!r._del);
const ils=n=>moneyText({n:Math.round(n),c:'ILS'})+' ₪';
const opt=(k,f,v)=>{const o=KINDS[k].sections[0].f[f].o.find(x=>x[0]===v);return o?pick(o[1]):''};
export const kids=id=>[id,...L('stage').filter(s=>s.parent===id).map(s=>s.id)];
export const costsOf=id=>{const I=kids(id);return L('cost').filter(c=>I.includes(c.stage))};
const sumC=C=>C.reduce((t,c)=>t+(c.amount?.n||0),0);
const days=s=>s.from?Math.max(1,Math.round((Date.parse(s.to||today())-Date.parse(s.from))/864e5)+1):0;
const state=s=>s.gen?'📂 '+t('stGen'):!s.from?'⏳ '+t('stNot'):s.to?'✅ '+t('stDone'):'🟠 '+t('stOn');
/* لمين: من المصروف، وإلا من مرحلته، وإلا من المرحلة الأم */
const partOf=c=>{if(c.part)return c.part;const s=data.get('stage',c.stage);return s?.part||(s?.parent&&data.get('stage',s.parent)?.part)||'all'};
KINDS.stage.badge=r=>{const C=costsOf(r.id);return [state(r),ils(sumC(C)),r.gen?'':t('stDays',{n:days(r)}),t('stN',{n:C.length})].filter(Boolean).join(' · ')};
KINDS.stage.head=()=>{const C=L('cost'),T=sumC(C),P=new Map();for(const c of C){const p=partOf(c);P.set(p,(P.get(p)||0)+(c.amount?.n||0))}
  return `<section class="panel"><h2>🏗 ${t('stAll')}: ${ils(T)}</h2><div class="tw"><table class="mt"><thead><tr><th>${t('stFor')}</th><th>₪</th><th>%</th></tr></thead><tbody>${['shops','apts','roof','all'].filter(p=>P.get(p)).map(p=>`<tr><td>${esc(opt('stage','part',p))}</td><td><bdi>${ils(P.get(p))}</bdi></td><td>${T?Math.round(P.get(p)/T*100):0}%</td></tr>`).join('')}</tbody></table></div><p class="mut">${t('stShareNote')}</p></section>`};
KINDS.stage.top=r=>{const C=costsOf(r.id),T=sumC(C),B=r.budget?.n||0,I=new Map(),W=new Map();
  for(const c of C){const k=c.item||'—';I.set(k,(I.get(k)||0)+(c.amount?.n||0));if(c.who)W.set(c.who,(W.get(c.who)||0)+(c.amount?.n||0))}
  const top=[...I].sort((a,b)=>b[1]-a[1]).slice(0,5),ws=[...W].sort((a,b)=>b[1]-a[1]),sub=L('stage').filter(s=>s.parent===r.id);
  return `<section class="panel"><h2>📊 ${t('stSum')}</h2><div class="kpis"><div><small>${t('stSpent')}</small><b>${ils(T)}</b></div>${B?`<div><small>${t('stBudget')}</small><b>${ils(B)}</b></div><div><small>${t('stLeft')}</small><b class="${T>B?'neg':''}">${ils(B-T)}</b></div>`:''}${r.gen?'':`<div><small>${t('stDaysT')}</small><b>${days(r)}</b></div>`}<div><small>${t('stCount')}</small><b>${C.length}</b></div></div>
   ${sub.length?`<h3>${t('stParts')}</h3><ul class="plain">${sub.map(s=>`<li><a href="${KINDS.stage.home}/${esc(s.id)}">${esc(s.name)}</a> · ${ils(sumC(costsOf(s.id)))}</li>`).join('')}</ul>`:''}
   ${top.length?`<h3>${t('stTop')}</h3><ul class="plain">${top.map(([k,v])=>`<li>${esc(k)} · <bdi>${ils(v)}</bdi></li>`).join('')}</ul>`:''}
   ${ws.length?`<h3>${t('stWho')}</h3><ul class="plain">${ws.map(([p,v])=>`<li><a href="${KINDS.person.home}/${esc(p)}">${esc(titleOf('person',data.get('person',p)))}</a> · <bdi>${ils(v)}</bdi> · ${t('vbLeft')}: <bdi>${ils(vBal(p,r.id))}</bdi></li>`).join('')}</ul>`:''}
   ${C.length?`<h3>${t('stLast')}</h3><ul class="plain">${C.slice().sort((a,b)=>String(b.date).localeCompare(a.date)).slice(0,15).map(c=>`<li><a href="${KINDS.cost.home}/${esc(c.id)}">${esc(dateText(c.date))} · ${esc(c.item||c.memo||'—')}</a> · <bdi>${ils(c.amount?.n||0)}</bdi></li>`).join('')}</ul>`:''}</section>`};
KINDS.cost.name=r=>[r.item||r.memo||'—',titleOf('stage',data.get('stage',r.stage))].filter(Boolean).join(' · ');
KINDS.cost.head=()=>numBtn();
KINDS.cost.badge=r=>r.amount?moneyText(r.amount)+' '+r.amount.c:'';
/* كشف المعلم: إله − دفعتله، بكل المراحل أو بمرحلة */
const vRows=(p,st)=>L('vbill').filter(x=>x.who===p&&(!st||kids(st).includes(x.stage)));
export const vBal=(p,st)=>{const s=!st&&supOf(p);if(s)return s.o-s.d;const X=conOf(p,st&&new Set(kids(st)));return !st||X.gross?X.bal:vRows(p,st).reduce((t,x)=>t+vo(x)-vd(x),0)};
KINDS.remit.badge=r=>[r.sent?.n?moneyText(r.sent)+' '+r.sent.c:'',r.got?.n?'➜ '+moneyText(r.got)+' '+r.got.c:'',r.status&&r.status!=='done'?opt('remit','status',r.status):r.tx?t('rmGot'):''].filter(Boolean).join(' ');
KINDS.remit.name=r=>[r.toWho||r.toBank,[r.fromCc,r.toCc].filter(Boolean).join(' ➜ ')].filter(Boolean).join(' · ')||dateText(r.date);
KINDS.remit.head=()=>{const n=L('remit').filter(r=>r.status==='doing'||r.status==='held').length;return (n?`<p class="info warnbox">⏳ ${t('rmPend',{n})}</p>`:'')+`<p class="mut">${t('rmNote')}</p>`};
KINDS.vbill.badge=r=>[r.owed?.n?'+'+moneyText(r.owed):'',r.disc?.n?'➖ '+moneyText(r.disc):'',r.paid?.n?(r.ret?'↩️ ':'')+'−'+moneyText(r.paid):''].filter(Boolean).join(' ');
KINDS.vbill.name=r=>[titleOf('person',data.get('person',r.who)),r.memo].filter(Boolean).join(' · ');
KINDS.vbill.head=()=>{const P=supBals();return fixBox()+bar()+dupBox()+numBtn()+(P.length?`<section class="panel"><h2>👷 ${t('vbAll')}</h2>${conTable(P.map(x=>x.w))}</section>`:'')};
const est=x=>(+x.qE||0)*(+x.pE||0),act=x=>(+x.qA||0)*(+x.pA||0);
KINDS.deal.badge=r=>[est(r)?t('dlEst')+' '+ils(est(r)*100):'',act(r)?t('dlAct')+' '+ils(act(r)*100):'',r.disc?'➖ '+ils(r.disc*100):''].filter(Boolean).join(' · ');
KINDS.deal.name=r=>[r.name,titleOf('person',data.get('person',r.who))].filter(Boolean).join(' · ');
/* بصفحة المعلم: كشفه حسب المرحلة واتفاقاته */
/* بالنيابة: حركات استلمها أو سلّمها هالشخص على حساب غيره (للعلم) */
const pTop0=KINDS.person.top;
KINDS.person.top=r=>{const V=L('tx').filter(x=>x.via===r.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));const base=pTop0?pTop0(r):'';if(!V.length)return base;
  const S={};for(const x of V)if(x.amount)S[x.amount.c]=(S[x.amount.c]||0)+x.amount.n;
  return base+`<section class="panel"><h2>🔁 ${t('viaTitle')} (${V.length})</h2><p class="mut">${t('viaNote')}</p><p><b dir="ltr">${Object.entries(S).map(([c,n])=>esc(moneyText({n,c})+' '+c)).join(' · ')}</b></p><ul class="plain">${V.slice(0,200).map(x=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · <span dir="ltr">${x.amount?esc(moneyText(x.amount)+' '+x.amount.c):''}</span> · ${esc(titleOf('person',data.get('person',x.person)))}${x.memo?' · <small class="mut">'+esc(x.memo)+'</small>':''}</li>`).join('')}</ul></section>`};
const pTop=KINDS.person.top;
KINDS.person.top=r=>{const R=vRows(r.id),D=L('deal').filter(x=>x.who===r.id);const ST=supOf(r.id);const X=conOf(r.id);if(!R.length&&!D.length&&!ST)return (pTop?pTop(r):'')+(isWorker(r.id)?`<section class="panel"><h2>👷 ${t('vbOf')}</h2><p class="row start np">${acts(r.id,'')}</p></section>`:'');
  const S=new Map();for(const x of R){const k=x.stage||'';const v=S.get(k)||{o:0,d:0};v.o+=vo(x);v.d+=vd(x);S.set(k,v)}if(ST){S.clear();S.set('',{o:ST.o,d:ST.d})}
  return (pTop?pTop(r):'')+`<section class="panel"><h2>👷 ${t('vbOf')}: ${ils(vBal(r.id))}</h2><p class="row start np">${acts(r.id,'')}</p>${ST?`<p>${stNote(ST)}</p>`:`<div class="kpis">${[['vbOwed',X.own+X.disc],['vbDisc',X.disc],['vbPaid',X.paid],[X.bal<0?'vbOver':'vbLeft',Math.abs(X.bal)]].map(([l,n])=>`<div><small>${t(l)}</small><b><bdi>${ils(n)}</bdi></b></div>`).join('')}</div>${bothBox(r.id,X)}`}${dupBox([r.id])}${ST||!D.length?`<div class="tw"><table class="mt"><thead><tr><th>${t('stOne')}</th><th>${t('vbOwed')}</th><th>${t('vbPaid')}</th><th>${t('vbLeft')}</th></tr></thead><tbody>${[...S].map(([k,v])=>`<tr><td>${k?esc(titleOf('stage',data.get('stage',k))):t('stAny')}</td><td><bdi>${ils(v.o)}</bdi></td><td><bdi>${ils(v.d)}</bdi></td><td><bdi>${ils(v.o-v.d)}</bdi></td></tr>`).join('')}</tbody></table></div>`:''}
   ${D.length?`<h3>🤝 ${t('dlOf')}</h3><ul class="plain">${D.map(x=>`<li><a href="${KINDS.deal.home}/${esc(x.id)}">${esc(x.name)}</a> ${esc(KINDS.deal.badge(x))}</li>`).join('')}</ul>`:''}<p><a class="btn" href="${KINDS.vbill.home}/new">＋ ${t('vbAdd')}</a></p></section>`};
