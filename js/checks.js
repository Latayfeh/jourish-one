/* النواقص والتكرار: فحص الارتباطات والأرقام بعد النقل من القديم. كل مشكلة إلها رابط تصليح */
import {KINDS,isOrg} from './kinds.js';
import * as data from './data.js';
import {titleOf,moneyText,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,norm,actions} from './ui.js';
import {balances} from './money.js';
const live=k=>data.list(k).filter(r=>!r._del),G=id=>{const r=data.get('person',id);return r&&!r._del?r:null};
const P=r=>titleOf('person',r),A=r=>r?.name||'?',ln=(k,r,x)=>`<a href="${KINDS[k].home}/${esc(r.id)}/edit">✏️ ${esc(x)}</a>`;
let OPEN=localStorage.getItem('j1.chk')||'';
export function issues(){
  const L=[],add=(g,sev,html)=>L.push({g,sev,html}),PP=live('person'),yr=p=>p.dob?+p.dob.slice(0,4):+p.doby||0,gu=p=>!p.dob||p.dob.endsWith('-01-01');
  /* الأشخاص والارتباطات */
  for(const p of PP){if(isOrg(p))continue;
    if(!p.g)add('ppl',1,`${ln('person',p,P(p))} — ${t('ckNoG')}`);
    const fa=G(p.fa),mo=G(p.mo);
    if(p.fa&&!fa)add('ppl',2,`${ln('person',p,P(p))} — ${t('ckGoneFa')}`);
    if(p.mo&&!mo)add('ppl',2,`${ln('person',p,P(p))} — ${t('ckGoneMo')}`);
    if(fa?.g==='f')add('ppl',2,`${ln('person',p,P(p))} — ${t('ckFaF',{x:P(fa)})}`);
    if(mo?.g==='m')add('ppl',2,`${ln('person',p,P(p))} — ${t('ckMoM',{x:P(mo)})}`);
    if(fa&&!mo&&live('marriage').some(m=>m.h===fa.id))add('ppl',0,`${ln('person',p,P(p))} — ${t('ckNoMo',{x:P(fa)})}`);
    for(const x of [fa,mo])if(x&&yr(x)&&yr(p)&&yr(p)-yr(x)<12){const g=gu(p)||gu(x);add('ppl',g?0:2,`${ln('person',p,P(p))} — ${t('ckYoung',{x:P(x)})}${g?' · '+t('ckGuess'):''}`)};
    if(p.dod&&p.dob&&p.dod<p.dob)add('ppl',2,`${ln('person',p,P(p))} — ${t('ckDod')}`)}
  for(const m of live('marriage')){const h=G(m.h),w=G(m.w),x=[h&&P(h),w&&P(w)].filter(Boolean).join(' + ')||'?';
    if(!h||!w)add('ppl',2,`${ln('marriage',m,x)} — ${t('ckMarSide')}`);
    else{if(h.g==='f'||w.g==='m')add('ppl',2,`${ln('marriage',m,x)} — ${t('ckMarG')}`);if(m.st==='cur'&&(h.dod||w.dod))add('ppl',1,`${ln('marriage',m,x)} — ${t('ckMarDead')}`)}}
  {const M=new Map();for(const p of PP){const k=norm(P(p));if(k.length<3)continue;(M.get(k)||M.set(k,[]).get(k)).push(p)}
   for(const L2 of M.values())if(L2.length>1)add('ppl',1,`${t('ckTwin')}: ${L2.map(p=>ln('person',p,P(p)+(p.fa&&G(p.fa)?' ('+P(G(p.fa))+')':''))).join(' · ')}`)}
  /* الحسابات */
  const B=balances();
  for(const a of live('acct')){if(a._arc)continue;
    if(!a.country)add('acc',1,`${ln('acct',a,A(a))} — ${t('ckNoCc')}`);
    if(!a.coin)add('acc',2,`${ln('acct',a,A(a))} — ${t('ckNoCoin')}`);
    const n=B.get(a.id)||0;if(n<0&&(a.type==='bank'||a.type==='cash'))add('acc',2,`${ln('acct',a,A(a))} — ${t('ckNeg',{x:moneyText({n,c:a.coin})+' '+a.coin})}`)}
  /* الحركات */
  const TX=live('tx'),AC=new Map(data.list('acct').map(a=>[a.id,a])),seen=new Map(),noIt=[];
  for(const x of TX){const lbl=`${x.date?dateText(x.date):'?'} · ${x.amount?moneyText(x.amount)+' '+x.amount.c:'?'}`;
    if(!x.amount?.n)add('tx',2,`${ln('tx',x,lbl)} — ${t('ckNoAmt')}`);
    for(const f of ['from','to'])if(x[f]){const a=AC.get(x[f]);if(!a||a._del)add('tx',2,`${ln('tx',x,lbl)} — ${t('ckGoneAcct')}`);else if(x.amount&&a.coin&&a.coin!==x.amount.c&&!(f==='to'&&x.got))add('tx',2,`${ln('tx',x,lbl)} — ${t('ckCoin',{a:A(a),c:a.coin})}`)}
    if(x.type==='move'&&x.from&&x.to&&AC.get(x.from)?.coin!==AC.get(x.to)?.coin&&!x.got)add('tx',2,`${ln('tx',x,lbl)} — ${t('ckGot')}`);
    if((x.type==='out'||x.type==='in')&&!x.item)noIt.push([x,lbl]);
    if(x.type==='ppl'&&x.person&&!G(x.person))add('tx',2,`${ln('tx',x,lbl)} — ${t('ckGoneP')}`);
    if(x.amount){const k=[x.type,x.date,x.amount.n,x.amount.c,x.from||'',x.to||'',x.person||'',x.who||'',String(x.memo||'').replace(/\s+/g,' ').trim()].join('|');const o=seen.get(k);if(!o)seen.set(k,x);else if(!(o.notDup||[]).includes(x.id)&&!(x.notDup||[]).includes(o.id)){const w=G(x.person||x.who),d=[w&&P(w),String(x.memo||'').slice(0,60)].filter(Boolean).join(' · ');add('tx',1,`${t('ckDupTx')}: ${ln('tx',o,lbl)} · ${ln('tx',x,lbl)}${d?` — ${esc(d)}`:''} <button class="btn sm np" data-act="ckNo" data-v="${esc(o.id+'/'+x.id)}">↔ ${t('ckNotDup')}</button>`)}}}
  if(noIt.length)add('tx',0,noIt.length>3?`${t('ckNoItem')}: <b>${noIt.length}</b> · ${noIt.sort(([p],[q])=>(q.date||'').localeCompare(p.date||'')).slice(0,3).map(([x,lbl])=>ln('tx',x,lbl)).join(' · ')} …`:noIt.map(([x,lbl])=>`${ln('tx',x,lbl)} — ${t('ckNoItem')}`).join(' · '));
  return L;
}
export function checksBody(){
  const L=issues(),GR=[['ppl','👥',t('ckPpl')],['acc','🏦',t('ckAcc')],['tx','💸',t('ckTx')]],S=['ℹ️','⚠️','⛔'];
  if(!L.length)return `<section class="panel"><h2>✅ ${t('ckClean')}</h2></section>`;
  return `<section class="panel"><p class="mut">${t('ckNote')}</p><div class="k kpis">${GR.map(([g,i,n])=>{const c=L.filter(x=>x.g===g).length;return `<div><b>${i} ${c}</b><small>${esc(n)}</small></div>`}).join('')}</div></section>`+
   GR.map(([g,i,n])=>{const X=L.filter(x=>x.g===g).sort((a,b)=>b.sev-a.sev);return X.length?`<section class="panel"><details ${OPEN===g?'open':''} data-tog="${g}"><summary><h2 class="inl">${i} ${esc(n)} (${X.length})</h2></summary><ul class="plain ck">${X.slice(0,300).map(x=>`<li>${S[x.sev]} ${x.html}</li>`).join('')}</ul>${X.length>300?`<p class="mut">+${X.length-300}</p>`:''}</details></section>`:''}).join('');
}
actions.ckNo=async v=>{const [a,b]=v.split('/'),r=data.get('tx',b);if(!r)return;await data.save('tx',b,{notDup:[...new Set([...(r.notDup||[]),a])]});data.redraw()};
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset?.tog&&d.open){OPEN=d.dataset.tog;localStorage.setItem('j1.chk',OPEN)}},true);
/* الإحصائيات: أرقام سريعة عن كل الأقسام */
export function statsBody(){
  const PP=live('person'),c=k=>live(k).filter(r=>!r._arc).length,yrs={};for(const x of live('tx'))if(x.date){const y=x.date.slice(0,4);yrs[y]=(yrs[y]||0)+1}
  const box=(i,n,v)=>`<div><small>${i} ${esc(n)}</small><b>${v}</b></div>`;
  return `<section class="panel"><h2>👥 ${t('ckPpl')}</h2><div class="k kpis">${box('👤',t('rpPplN'),PP.filter(p=>!isOrg(p)).length)}${box('🏢',t('stOrgs'),PP.filter(p=>isOrg(p)).length)}${box('👨',t('stMale'),PP.filter(p=>p.g==='m').length)}${box('👩',t('stFemale'),PP.filter(p=>p.g==='f').length)}${box('💍',t('stMar'),c('marriage'))}${box('🕊️',t('stDead'),PP.filter(p=>p.dod||p.roles?.includes('dead')).length)}</div></section>
  <section class="panel"><h2>💰 ${t('stMoney')}</h2><div class="k kpis">${box('🏦',t('rpAcctN'),c('acct'))}${box('💸',t('stTx'),live('tx').length)}${box('📈',t('stDep'),c('dep'))}${box('📊',t('stStock'),c('stock'))}${box('🔁',t('stRecur'),c('recur'))}${box('📨',t('aRemit'),c('remit'))}</div>
   <div class="tw"><table class="stmt"><thead><tr><th>${t('stYear')}</th><th>${t('stTx')}</th></tr></thead><tbody>${Object.entries(yrs).sort((a,b)=>b[0].localeCompare(a[0])).map(([y,n])=>`<tr><td>${y}</td><td class="num">${n}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="panel"><h2>🏘️ ${t('stProp')}</h2><div class="k kpis">${box('🏢',t('stUnits'),c('prop'))}${box('📜',t('stLeases'),c('lease'))}${box('🚗',t('stCars'),c('car'))}${box('🪪',t('stDocs'),c('doc'))}${box('🧱',t('rpStages'),c('stage'))}${box('🎉',t('iEvents'),c('event'))}</div></section>`;
}
