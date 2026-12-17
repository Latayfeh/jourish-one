/* شاشتا الإرث والوصية: نفس كود الموقع القديم (lg_core.js) بتصميمه وتقاريره، فوق بياناته المستوردة */
import * as data from './data.js';
import {S,R,ST,install,setTable,loadS,setPage} from './lg_shim.js';
/* كود القديم كبير (~420KB) فبينحمّل بس لما تفتح وحدة من هالشاشات */
let LGT=null,loading=null;
const need=()=>{if(!loading)loading=import('./lg_core.js').then(m=>{LGT=m.LGT;data.redraw()}).catch(e=>{loading=null;console.warn('lg load',e)});};
export const LEG={'docs/will':['will','will'],'people/deaths':['mort','mort'],'docs/papers':['docs','docs'],'property/cars':['cars','cars'],
  'property/hlands':['heritage','her','lands'],'property/hdeeds':['heritage','her','deeds'],'property/heirs':['heritage','her','fam'],'people/all':['people','people',null,1],'shop/cars':['shop','shop','cars',0,'shTab']};
export const lgTab=(v,k='herTab')=>{if(v)ST[k]=v};
export const lgHas=k=>data.list('lgcy').some(r=>!r._del&&r.name===k);
export function lgBody(which){if(!LGT){need();return `<p class="none">⏳ …</p>`}install();setTable(LGT);loadS();setPage(which);let h='';try{h=R[which]()}catch(e){console.warn('lg render',e);h=`<pre class="err">${String(e?.stack||e).replace(/</g,'&lt;').slice(0,600)}</pre>`}
  return `<div class="lgx" id="lgroot"><div id="lgpage">${h}</div><div id="lgmodal"></div><div id="lgdlg"></div></div>`}
