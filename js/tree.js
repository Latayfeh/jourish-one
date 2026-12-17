/* شجرة العائلة: من جدّ (أو أي شخص) لتحت، مع الأزواج والصور. بتنبني من الأب والأم والزواج */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {titleOf} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes} from './ui.js';
import {face} from './people.js';
const S={root:localStorage.getItem('j1.troot')||'',open:new Set(),q:''};
const live=()=>data.list('person').filter(r=>!r._del&&!r.org);
function index(){const P=live(),K=new Map(),byId=new Map(P.map(p=>[p.id,p]));
  for(const p of P)for(const x of [p.fa,p.mo])if(x&&byId.has(x)){(K.get(x)||K.set(x,[]).get(x)).push(p)}
  const W=new Map();for(const m of data.list('marriage'))if(!m._del&&m.h&&m.w){(W.get(m.h)||W.set(m.h,[]).get(m.h)).push(m.w);(W.get(m.w)||W.set(m.w,[]).get(m.w)).push(m.h)}
  for(const p of P)if(p.fa&&p.mo){for(const [a,b] of [[p.fa,p.mo],[p.mo,p.fa]]){const L=W.get(a)||W.set(a,[]).get(a);if(!L.includes(b))L.push(b)}}
  const by=(a,b)=>(a.dob||String(a.doby||'')||'9').localeCompare(b.dob||String(b.doby||'')||'9');for(const L of K.values())L.sort(by);
  return {P,K,W,byId}}
const size=(id,K,seen=new Set())=>{if(seen.has(id))return 0;seen.add(id);return 1+(K.get(id)||[]).reduce((s,c)=>s+size(c.id,K,seen),0)};
function node(p,I,d,seen){
  if(seen.has(p.id))return '';seen.add(p.id);const kids=I.K.get(p.id)||[],sp=(I.W.get(p.id)||[]).map(i=>I.byId.get(i)).filter(Boolean),open=d<2||S.open.has(p.id),dead=p.roles?.includes('dead')||p.dod;
  const card=r=>`<a class="tcard ${r.g==='f'?'f':'m'} ${r.roles?.includes('dead')||r.dod?'dead':''}" href="${KINDS.person.home}/${esc(r.id)}">${face(r)}<span><b>${esc(titleOf('person',r))}</b><small>${esc([r.dob?r.dob.slice(0,4):r.doby,r.dod?'† '+r.dod.slice(0,4):''].filter(Boolean).join(' – '))}</small></span></a>`;
  return `<li><div class="tcp"><div class="trow">${card(p)}${sp.map(s=>`<i class="tring">💍</i>${card(s)}`).join('')}</div>${kids.length?`<button class="tgl" data-act="trTgl" data-v="${esc(p.id)}">${open?'▾':'▸'} ${kids.length}</button>`:''}</div>${kids.length&&open?`<ul>${kids.map(c=>node(c,I,d+1,seen)).join('')}</ul>`:''}</li>`;
}
export function treeBody(){
  const I=index();if(!I.P.length)return `<section class="panel empty"><p>${t('trNone')}</p></section>`;
  const tops=I.P.filter(p=>!(p.fa&&I.byId.has(p.fa))&&!(p.mo&&I.byId.has(p.mo))&&(I.K.get(p.id)||[]).length).map(p=>({p,n:size(p.id,I.K)})).sort((a,b)=>b.n-a.n);
  const root=I.byId.get(S.root)||tops[0]?.p,q=S.q.trim();
  const hits=q?I.P.filter(p=>titleOf('person',p).includes(q)).slice(0,12):[];
  return `<section class="panel np"><div class="row wrap"><label class="fld"><span>${t('trRoot')}</span><select data-change="trRoot">${tops.map(({p,n})=>`<option value="${esc(p.id)}" ${p.id===root?.id?'selected':''}>${esc(titleOf('person',p))} (${n})</option>`).join('')}${root&&!tops.some(x=>x.p.id===root.id)?`<option value="${esc(root.id)}" selected>${esc(titleOf('person',root))}</option>`:''}</select></label>
   <label class="fld"><span>${t('trFind')}</span><input type="search" value="${esc(S.q)}" data-change="trQ" placeholder="${esc(t('trFindPh'))}"></label>
   <button class="btn sm" data-act="trAll" data-v="1">▾ ${t('openAll')}</button><button class="btn sm" data-act="trAll" data-v="">▸ ${t('closeAll')}</button><button class="btn sm" data-act="stPrint">🖨 ${t('print')}</button></div>
   ${hits.length?`<p>${hits.map(p=>`<button class="btn sm" data-act="trGo" data-v="${esc(p.id)}">${esc(titleOf('person',p))}</button>`).join(' ')}</p>`:''}
   <p class="mut">${t('trNote')}</p></section>
   <section class="panel stmt"><div class="ftw"><div class="ftree">${root?`<ul>${node(root,I,0,new Set())}</ul>`:''}</div></div></section>`;
}
actions.trTgl=id=>{S.open.has(id)?S.open.delete(id):S.open.add(id);data.redraw()};
actions.trAll=v=>{S.open=v?new Set(live().map(p=>p.id)):new Set();data.redraw()};
/* «شوفه بالشجرة»: بيطلع لأعلى جد إله وبيفتح الطريق لعنده */
actions.trGo=id=>{const I=index();let p=I.byId.get(id);const path=[];while(p){path.push(p.id);p=I.byId.get(p.fa)||I.byId.get(p.mo)}S.root=path.at(-1);for(const x of path)S.open.add(x);S.q='';localStorage.setItem('j1.troot',S.root);data.redraw()};
changes.trRoot=i=>{S.root=i.value;localStorage.setItem('j1.troot',S.root);data.redraw()};
changes.trQ=i=>{S.q=i.value;data.redraw()};
