/* شجرة العائلة: من جدّ (أو أي شخص) لتحت، مع الأزواج والصور. بتنبني من الأب والأم والزواج */
import {KINDS,isOrg} from './kinds.js';
import * as data from './data.js';
import {titleOf} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes,viewObj} from './ui.js';
import {face,deadBox} from './people.js';
const S={root:localStorage.getItem('j1.troot')||'',me:localStorage.getItem('j1.tme')||'',v:localStorage.getItem('j1.tv')||'all',open:new Set(),q:''};
viewObj(S,['root','me','v']);
const live=()=>data.list('person').filter(r=>!r._del&&!isOrg(r));
function index(){const P=live(),K=new Map(),byId=new Map(P.map(p=>[p.id,p]));
  for(const p of P)for(const x of [p.fa,p.mo])if(x&&byId.has(x)){(K.get(x)||K.set(x,[]).get(x)).push(p)}
  const W=new Map();for(const m of data.list('marriage'))if(!m._del&&m.h&&m.w){(W.get(m.h)||W.set(m.h,[]).get(m.h)).push(m.w);(W.get(m.w)||W.set(m.w,[]).get(m.w)).push(m.h)}
  for(const p of P)if(p.fa&&p.mo){for(const [a,b] of [[p.fa,p.mo],[p.mo,p.fa]]){const L=W.get(a)||W.set(a,[]).get(a);if(!L.includes(b))L.push(b)}}
  const by=(a,b)=>(a.dob||String(a.doby||'')||'9').localeCompare(b.dob||String(b.doby||'')||'9');for(const L of K.values())L.sort(by);
  return {P,K,W,byId}}
/* تابع للشجرة: جاي من شجرة القديم، أو مربوط بأب أو أم أو ولد أو زوج. جهات التعامل اللي بلا ربط ما بتطلع */
const inTree=(p,I)=>[p.oid,...(p.oids||[])].some(o=>/^life:t:/.test(o||''))||I.byId.has(p.fa)||I.byId.has(p.mo)||!!I.K.get(p.id)?.length||(I.W.get(p.id)||[]).some(i=>I.byId.has(i));
/* عائلتنا: نسل الجد الأكبر من جهة الأب، أولاد وبنات. ولاد البنت لعائلة أبوهم إذا أبوهم معروف */
function ours(I,top,me){let r=me||top,n=0;if(me)while(I.byId.get(r.fa)&&n++<60)r=I.byId.get(r.fa);else if(r?.g==='f')r=(I.W.get(r.id)||[]).map(i=>I.byId.get(i)).find(x=>x?.g==='m'&&!I.byId.has(x.fa))||r;
  const O=new Set(),go=p=>{if(O.has(p.id))return;O.add(p.id);for(const c of I.K.get(p.id)||[])if(c.fa===p.id||!I.byId.has(c.fa))go(c)};if(r)go(r);return O}
const size=(id,K,seen=new Set())=>{if(seen.has(id))return 0;seen.add(id);return 1+(K.get(id)||[]).reduce((s,c)=>s+size(c.id,K,seen),0)};
/* رب أسرة: متزوج أو إله أولاد */
const isHead=(id,I)=>!!I.K.get(id)?.length||!!I.W.get(id)?.length;
function node(p,I,d,seen){
  if(seen.has(p.id))return '';seen.add(p.id);const kids=I.K.get(p.id)||[],sp=(I.W.get(p.id)||[]).map(i=>I.byId.get(i)).filter(Boolean),open=d<2||S.open.has(p.id),dead=p.roles?.includes('dead')||p.dod;
  const card=r=>`<a class="tcard ${r.id===S.me?'me':''} ${I.own?.has(r.id)&&isHead(r.id,I)?'own':''} ${r.g==='f'?'f':'m'} ${r.roles?.includes('dead')||r.dod?'dead':''}" href="${KINDS.person.home}/${esc(r.id)}">${face(r)}<span><b>${esc(titleOf('person',r))}</b><small>${esc([r.dob?r.dob.slice(0,4):r.doby].filter(Boolean).join(' – '))}</small>${deadBox(r)}</span></a>`;
  return `<li><div class="tcp"><div class="trow">${card(p)}${sp.map(s=>`<i class="tring">💍</i>${card(s)}`).join('')}</div>${kids.length?`<button class="tgl" data-act="trTgl" data-v="${esc(p.id)}">${open?'▾':'▸'} ${kids.length}</button>`:''}</div>${kids.length&&open?`<ul>${kids.map(c=>node(c,I,d+1,seen)).join('')}</ul>`:''}</li>`;
}
export function treeBody(){
  const I=index();if(!I.P.length)return `<section class="panel empty"><p>${t('trNone')}</p></section>`;
  const tops=I.P.filter(p=>!(p.fa&&I.byId.has(p.fa))&&!(p.mo&&I.byId.has(p.mo))&&(I.K.get(p.id)||[]).length).map(p=>({p,n:size(p.id,I.K)})).sort((a,b)=>b.n-a.n);
  const M=I.byId.get(S.me),own=I.own=ours(I,tops[0]?.p,M),T=I.P.filter(p=>inTree(p,I)).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b),'ar')),up=(p,k)=>{let x=p&&I.byId.get(p[k]);while(x&&(I.byId.get(x.fa)||I.byId.get(x.mo)))x=I.byId.get(x.fa)||I.byId.get(x.mo);return x},gp=(p,k)=>{const x=p&&I.byId.get(p[k]);return x&&(I.byId.get(x.fa)||I.byId.get(x.mo))||x};
  const root=S.v==='fa'?gp(M,'fa'):S.v==='mo'?gp(M,'mo'):S.v==='mine'?M:S.v==='top'?up(M,'fa')||tops[0]?.p:S.v==='pick'?I.byId.get(S.root)||tops[0]?.p:tops[0]?.p,q=S.q.trim();
  if(M&&S.v!=='all'&&S.v!=='pick'){S.open.add(M.id);for(const k of ['fa','mo']){let x=I.byId.get(M[k]);while(x){S.open.add(x.id);x=I.byId.get(x.fa)||I.byId.get(x.mo)}}}
  const V=[['mine','🏠',t('tvMine')],['fa','👨',t('tvFa')],['mo','👩',t('tvMo')],['top','🌳',t('tvTop')],['all','🌍',t('tvAll')],['pick','🔎',t('tvPick')]];
  const hits=q?T.filter(p=>titleOf('person',p).includes(q)).slice(0,12):[];
  /* القوائم: أرباب أسر عائلتنا بالأحمر، بعدهم باقي العائلة، وآخر شي الأزواج والأنسباء */
  const groups=(cur,ok=()=>true)=>{const L=T.filter(ok),A=L.filter(p=>own.has(p.id)&&isHead(p.id,I)),B=L.filter(p=>own.has(p.id)&&!isHead(p.id,I)),C=L.filter(p=>!own.has(p.id));
    return [[t('trgHead'),A,1],[t('trgOwn'),B],[t('trgLaw'),C]].filter(g=>g[1].length).map(([n,G,h])=>`<optgroup label="${esc(n)} (${G.length})">${G.map(p=>`<option value="${esc(p.id)}" ${h?'class="own"':''} ${p.id===cur?'selected':''}>${h?'♦ ':''}${esc(titleOf('person',p))}</option>`).join('')}</optgroup>`).join('')};
  return `<section class="panel np"><div class="row wrap tvb">${V.map(([k,i,n])=>`<button class="btn ${S.v===k?'p':''}" data-act="trV" data-v="${k}">${i} ${esc(n)}</button>`).join('')}</div>
   <div class="row wrap"><label class="fld"><span>⭐ ${t('trMe')}</span><select data-change="trMe"><option value="">—</option>${groups(S.me)}</select></label>
   ${!M&&S.v!=='all'&&S.v!=='pick'?`<p class="info warnbox">⭐ ${t('trMeNote')}</p>`:''}
   ${S.v==='pick'?`<label class="fld"><span>${t('trRoot')}</span><select data-change="trRoot">${groups(root?.id,p=>!!I.K.get(p.id)?.length||p.id===root?.id)}</select></label>`:''}</div><div class="row wrap">
   <label class="fld"><span>${t('trFind')}</span><input type="search" value="${esc(S.q)}" data-change="trQ" placeholder="${esc(t('trFindPh'))}"></label>
   <button class="btn sm" data-act="trAll" data-v="1">▾ ${t('openAll')}</button><button class="btn sm" data-act="trAll" data-v="">▸ ${t('closeAll')}</button><button class="btn sm" data-act="stPrint">🖨 ${t('print')}</button></div>
   ${hits.length?`<p>${hits.map(p=>`<button class="btn sm" data-act="trGo" data-v="${esc(p.id)}">${esc(titleOf('person',p))}</button>`).join(' ')}</p>`:''}
   <p class="mut">${t('trNote')}</p><p class="mut"><b class="ownk">♦</b> ${t('trOwn')}</p></section>
   <section class="panel stmt"><div class="ftw"><div class="ftree">${root?`<ul>${node(root,I,0,new Set())}</ul>`:''}</div></div></section>`;
}
actions.trTgl=id=>{S.open.has(id)?S.open.delete(id):S.open.add(id);data.redraw()};
actions.trAll=v=>{S.open=v?new Set(live().map(p=>p.id)):new Set();data.redraw()};
/* «شوفه بالشجرة»: بيطلع لأعلى جد إله وبيفتح الطريق لعنده */
actions.trGo=id=>{S.v='pick';const I=index();let p=I.byId.get(id);const path=[];while(p){path.push(p.id);p=I.byId.get(p.fa)||I.byId.get(p.mo)}S.root=path.at(-1);for(const x of path)S.open.add(x);S.q='';localStorage.setItem('j1.troot',S.root);data.redraw()};
actions.trV=v=>{S.v=v;localStorage.setItem('j1.tv',v);data.redraw()};
changes.trMe=i=>{S.me=i.value;localStorage.setItem('j1.tme',S.me);data.redraw()};
changes.trRoot=i=>{S.root=i.value;localStorage.setItem('j1.troot',S.root);data.redraw()};
changes.trQ=i=>{S.q=i.value;data.redraw()};
