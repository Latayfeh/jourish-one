/* تنظيف البيانات بعد النقل: أشخاص بلا جنس، وأسماء متشابهة (نفسه ← دمج، غيره ← ما بيرجع يسأل) */
import {KINDS,fieldsOf} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText} from './fields.js';
import {t} from './i18n.js';
import {esc,toast,ask,actions,norm} from './ui.js';
const people=()=>data.list('person').filter(r=>!r._del&&!r._arc);
export const noG=()=>people().filter(r=>!r.g&&!r.org);
/* مجموعات نفس الاسم، إلا اللي انقال عنها «غيره» */
/* ما بيكونوا نفس الشخص إذا اختلف الأب أو الميلاد أو الجنس، أو انقال «غيره» */
const dif=(x,y)=>x&&y&&x!==y,yr=r=>r.dob?r.dob.slice(0,4):r.doby?String(r.doby):'';
const may=(a,b)=>!dif(a.fa,b.fa)&&!dif(a.mo,b.mo)&&!dif(a.g,b.g)&&!dif(yr(a),yr(b))&&!(a.notDup||[]).includes(b.id)&&!(b.notDup||[]).includes(a.id);
export function twins(){
  const M=new Map();for(const r of people()){const k=norm(r.name||'');if(k)(M.get(k)||M.set(k,[]).get(k)).push(r)}
  return [...M.values()].filter(G=>G.length>1).map(G=>G.filter(a=>G.some(b=>a!==b&&may(a,b)))).filter(G=>G.length>1);
}
const info=r=>[r.g==='m'?'♂':r.g==='f'?'♀':'',r.dob?dateText(r.dob):r.doby||'',r.fa?t('clFa',{x:titleOf('person',data.get('person',r.fa))}):'',r.phone||'',(r.roles||[]).includes('dead')?'🕊':'',r.oid?.startsWith('life:t:')?'🌳':''].filter(Boolean).join(' · ');
/* الدمج: كل اللي بيأشّر على الثاني بيصير يأشّر على الأول، والفاضي بالأول بيتعبّى من الثاني، والثاني بينحذف */
export async function merge(keep,gone){
  const A=data.get('person',keep),B=data.get('person',gone);if(!A||!B||keep===gone)return;const W=[];
  for(const k in KINDS){if(!KINDS[k].sections)continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='person').map(([n])=>n);if(!F.length)continue;
    for(const r of data.list(k)){if(r._del)continue;const p={};for(const f of F)if(r[f]===gone)p[f]=keep;if(Object.keys(p).length)W.push([k,r.id,p])}}
  const fill={};for(const f in fieldsOf('person'))if((A[f]===undefined||A[f]===''||(Array.isArray(A[f])&&!A[f].length))&&B[f]!==undefined&&B[f]!=='')fill[f]=B[f];
  if(B.memo&&A.memo&&B.memo!==A.memo)fill.memo=A.memo+'\n'+B.memo;if(B.roles?.length)fill.roles=[...new Set([...(A.roles||[]),...B.roles])];
  W.push(['person',keep,fill],['person',gone,{_del:true,mergedInto:keep}]);await data.saveAll(W);
}
export function cleanBody(){
  const N=noG(),T=twins();
  return {live:true,html:`<section class="panel"><h2>⚧ ${t('clNoG')} (${N.length})</h2>${N.length?`<p class="mut">${t('clNoGNote')}</p><ul class="plain cl">${N.slice(0,60).map(r=>`<li><span><a href="${KINDS.person.home}/${esc(r.id)}">${esc(titleOf('person',r))}</a> <small class="mut">${esc(info(r))}</small></span><span class="row"><button class="btn sm" data-act="clG" data-v="${esc(r.id)}:m">♂ ${t('clM')}</button><button class="btn sm" data-act="clG" data-v="${esc(r.id)}:f">♀ ${t('clF')}</button><button class="btn sm" data-act="clOrg" data-v="${esc(r.id)}">🏢 ${t('clOrg')}</button></span></li>`).join('')}</ul>`:`<p>✅ ${t('clNone')}</p>`}</section>
  <section class="panel"><h2>👥 ${t('clTwins')} (${T.length})</h2>${T.length?`<p class="mut">${t('clTwinsNote')}</p>${T.slice(0,40).map(G=>`<div class="clg">${G.map((r,i)=>`<div class="row sp"><span><a href="${KINDS.person.home}/${esc(r.id)}">${esc(titleOf('person',r))}</a> <small class="mut">${esc(info(r))}</small></span>${i?`<span class="row"><button class="btn sm" data-act="clSame" data-v="${esc(G[0].id)}:${esc(r.id)}">🔗 ${t('clSame')}</button><button class="btn sm" data-act="clDiff" data-v="${esc(G[0].id)}:${esc(r.id)}">↔ ${t('clDiff')}</button></span>`:`<small class="mut">${t('clKeep')}</small>`}</div>`).join('')}</div>`).join('')}`:`<p>✅ ${t('clNone')}</p>`}</section>`};
}
actions.clG=async v=>{const [id,g]=v.split(':');await data.save('person',id,{g});data.redraw()};
actions.clOrg=async v=>{await data.save('person',v,{org:true});data.redraw()};
actions.clDiff=async v=>{const [a,b]=v.split(':'),A=data.get('person',a),B=data.get('person',b);await data.saveAll([['person',a,{notDup:[...new Set([...(A.notDup||[]),b])]}],['person',b,{notDup:[...new Set([...(B.notDup||[]),a])]}]]);data.redraw()};
actions.clSame=async v=>{const [a,b]=v.split(':');if(!await ask(t('clSameAsk',{a:titleOf('person',data.get('person',a)),b:titleOf('person',data.get('person',b))}),'🔗 '+t('clSame'),t('cancel')))return;await merge(a,b);toast(t('clMerged'));data.redraw()};
