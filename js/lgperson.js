/* صندوق «من الموقع القديم» بصفحة كل شخص (منفصل عن lg.js عشان ما يصير دوران بين الملفات) */
import {HOOK} from './people.js';
import {actions} from './ui.js';
import {S,ST,loadS} from './lg_shim.js';
import {lgHas} from './lg.js';
/* جنب كل شخص: مرفقاته ووثائقه ووفاته من القديم، مع زر لصفحته زي القديم */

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
