/* الخزنة: صفحات بعملاتها وحركات إيداع وصرف، منفصلة عن المجاميع، ومقفولة بكلمة سر الموقع */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,toast,$} from './ui.js';
import {checkPw,me} from './vault.js';
import {lastSafe} from './oldmoney.js';
import {safeTools} from './safeprint.js';
import {safeTabs,callsOn,callsBody,callsShut} from './calls.js';

const live=k=>data.list(k).filter(r=>!r._del&&!r._arc);
let OPEN=false,P='';
export const safeIsOpen=()=>OPEN;
addEventListener('j1lock',()=>{OPEN=false});
actions.sfUnlock=async()=>{const i=$('#sfpw');try{await checkPw(i.value);OPEN=true;i.value='';data.redraw()}catch{toast(t('sfWrong'));i.select()}};
actions.sfLockNow=()=>{OPEN=false;callsShut();data.redraw()};
actions.sfPg=v=>{P=v;data.redraw()};
export const bal=p=>(p.open?.n||0)+live('smove').filter(m=>m.page===p.id).reduce((a,m)=>a+(m.type==='out'?-1:1)*(m.amount?.n||0),0);
const mm=(n,c)=>moneyText({n,c})+' '+c;
function oldCmp(){const s=lastSafe.s,pg=live('spage');if(!s)return `<p class="mut np">🔎 ${t('sfCmpHow')}</p>`;
  const by=new Map(pg.map(p=>[p.oid,p])),k=v=>Math.round(v*100);
  return `<section class="panel np"><h3>🔎 ${t('sfCmp')}</h3><table class="stmt"><tbody>${(s.pages||[]).map(o=>{const ov=(+o.open||0)+(s.moves||[]).filter(m=>m.page===o.id).reduce((a,m)=>a+(m.type==='in'?+m.amt||0:-(+m.amt||0)),0),n=by.get('life:fp:'+o.id),c=o.cur||'AED';return `<tr><td>${esc(o.name)}</td><td class="num" dir="ltr">${esc(mm(k(ov),c))}</td><td class="num" dir="ltr">${n?esc(mm(bal(n),c)):'—'}</td><td>${n&&bal(n)===k(ov)?'✓':'⚠️'}</td></tr>`}).join('')}</tbody></table></section>`}
export function safeBody(){
  if(!OPEN)return `<section class="panel"><p>🔐 ${t('sfLocked')}</p><div class="row start"><input type="password" id="sfpw" autocomplete="current-password" aria-label="${esc(t('sfLocked'))}"><button type="button" class="btn p" data-act="sfUnlock">${t('sfOpen')}</button></div></section>`;
  if(callsOn())return safeTabs()+callsBody();
  const pg=live('spage'),p=pg.find(x=>x.id===P)||pg[0];
  const top=safeTabs()+`<div class="row start np"><a class="btn p" href="${KINDS.smove.home}/new${p?'/page:'+esc(p.id)+',type:in':''}">＋ 📥 ${t('sfIn')}</a><a class="btn p" href="${KINDS.smove.home}/new${p?'/page:'+esc(p.id)+',type:out':''}">＋ 📤 ${t('sfOut')}</a><a class="btn" href="${KINDS.spage.home}/new">＋ 🔐 ${t('sfPage')}</a><button class="btn" data-act="sfLockNow">🔒 ${t('sfLock')}</button></div><p class="info np">${t('sfSep')}</p>`;
  if(!p)return top+`<p class="none">${t('sfNoPages')}</p>`+oldCmp();
  const c=p.open?.c||'AED',M=live('smove').filter(m=>m.page===p.id).sort((a,b)=>(a.date||'').localeCompare(b.date||''));let run=p.open?.n||0;
  const rows=M.map(m=>{const v=(m.type==='out'?-1:1)*(m.amount?.n||0);run+=v;return `<tr><td><a href="${KINDS.smove.home}/${esc(m.id)}">${esc(m.date?dateText(m.date):'')}</a></td><td>${esc([m.desc,m.party].filter(Boolean).join(' · '))}</td><td>${esc(m.cat||'')}</td><td class="num pos" dir="ltr">${v>0?esc(moneyText({n:v,c})):''}</td><td class="num neg" dir="ltr">${v<0?esc(moneyText({n:-v,c})):''}</td><td class="num" dir="ltr">${esc(moneyText({n:run,c}))}</td></tr>`}).reverse().join('');
  return top+`<div class="k kpis np">${pg.map(x=>`<button class="${x.id===p.id?'main':''}" data-act="sfPg" data-v="${esc(x.id)}"><small>🔐 ${esc(x.name)}</small><b dir="ltr">${esc(mm(bal(x),x.open?.c||'AED'))}</b></button>`).join('')}</div>`+safeTools(p,pg)+`<article class="paper" id="paper" data-title="${esc(p.name)}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>🔐 ${esc(p.name)} · ${esc(c)}</b> <a class="np" href="${KINDS.spage.home}/${esc(p.id)}">✏️</a></div></div><div><b dir="ltr">${esc(mm(bal(p),c))}</b></div></div>
   <div class="tw"><table class="stmt"><thead><tr><th>${t('shDt')}</th><th>${t('shDesc')}</th><th>${t('shKind')}</th><th class="num">${t('sfIn')}</th><th class="num">${t('sfOut')}</th><th class="num">${t('sfRun')}</th></tr></thead><tbody>${rows}<tr><td>${esc(p.openDate?dateText(p.openDate):'')}</td><td>${t('sfOpenBal')}</td><td></td><td></td><td></td><td class="num" dir="ltr">${esc(moneyText({n:p.open?.n||0,c}))}</td></tr></tbody></table></div></article>`+oldCmp()}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='sfpw'){e.preventDefault();actions.sfUnlock()}});
KINDS.spage.locked=KINDS.smove.locked=KINDS.gua.locked=KINDS.tbill.locked=KINDS.tnum.locked=()=>!OPEN;
