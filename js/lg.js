/* شاشتا الإرث والوصية: نفس كود الموقع القديم (lg_core.js) بتصميمه وتقاريره، فوق بياناته المستوردة */
import * as data from './data.js';
import {S,R,ST,install,setTable,loadS,setPage} from './lg_shim.js';
import {LGT} from './lg_core.js';
export const LEG={'docs/will':['will','will'],'people/deaths':['mort','mort'],'docs/papers':['docs','docs'],'property/cars':['cars','cars'],
  'property/hlands':['heritage','her','lands'],'property/hdeeds':['heritage','her','deeds'],'property/heirs':['heritage','her','fam'],'people/all':['people','people',null,1]};
export const lgTab=v=>{if(v)ST.herTab=v};
export const lgHas=k=>data.list('lgcy').some(r=>!r._del&&r.name===k);
export function lgBody(which){install();setTable(LGT);loadS();setPage(which);let h='';try{h=R[which]()}catch(e){console.warn('lg render',e);h=`<pre class="err">${String(e?.stack||e).replace(/</g,'&lt;').slice(0,600)}</pre>`}
  return `<div class="lgx" id="lgroot"><div id="lgpage">${h}</div><div id="lgmodal"></div><div id="lgdlg"></div></div>`}
/* جنب كل شخص: مرفقاته ووثائقه ووفاته من القديم، مع زر لصفحته زي القديم */
import {HOOK} from './people.js';
import {actions} from './ui.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function oldId(r){const o=String(r?.oid||'');if(o.startsWith('life:p:'))return o.slice(7);if(o.startsWith('life:t:')){const t=o.slice(7);return (S.tree?.p||[]).find(x=>x.id===t)?.pid||''}return ''}
HOOK.lg=r=>{if(!lgHas('people')&&!lgHas('atts'))return '';try{loadS()}catch{return ''}const id=oldId(r);if(!id)return '';
  const A=(S.atts||[]).filter(a=>a.rid===id),D=(S.docs||[]).filter(d=>d.person===id),M=(S.mort||[]).filter(m=>m.pid===id||m.person===id);
  if(!A.length&&!D.length&&!M.length)return `<p class="lgpp"><button class="btn sm" data-act="lgPerson" data-v="${esc(id)}">👤 صفحته زي القديم</button></p>`;
  const th=A.slice(0,12).map(a=>a.thumb?`<img src="${esc(a.thumb)}" alt="${esc(a.name)}" title="${esc(a.name)}">`:`<span class="lgf" title="${esc(a.name)}">📎 ${esc(String(a.name||'').slice(0,18))}</span>`).join('');
  return `<section class="panel lgpp"><h3>🗂 من الموقع القديم</h3>
   ${A.length?`<div class="lgth"><b>📎 المرفقات (${A.length})</b><div>${th}</div></div>`:''}
   ${D.length?`<div><b>🪪 الوثائق (${D.length})</b><ul>${D.slice(0,10).map(d=>`<li>${esc(d.type||d.kind||'')} ${esc(d.no||d.title||'')} ${d.exp?`<small>· ينتهي ${esc(d.exp)}</small>`:''}</li>`).join('')}</ul></div>`:''}
   ${M.length?`<div><b>🕊 الوفاة</b> ${esc(M[0].dod||M[0].date||'')}</div>`:''}
   <button class="btn sm" data-act="lgPerson" data-v="${esc(id)}">👤 صفحته زي القديم (مرفقات وحجج وصور)</button></section>`};
actions.lgPerson=id=>{ST.person=id;location.hash='#/people/all/old'};
