/* شاشتا الإرث والوصية: نفس كود الموقع القديم (lg_core.js) بتصميمه وتقاريره، فوق بياناته المستوردة */
import * as data from './data.js';
import {S,R,ST,install,setTable,loadS,setPage} from './lg_shim.js';
import {LGT} from './lg_core.js';
export const lgHas=k=>data.list('lgcy').some(r=>!r._del&&r.name===k);
export function lgBody(which){install();setTable(LGT);loadS();setPage(which);let h='';try{h=R[which]()}catch(e){console.warn('lg render',e);h=`<pre class="err">${String(e?.stack||e).replace(/</g,'&lt;').slice(0,600)}</pre>`}
  return `<div class="lgx" id="lgroot"><div id="lgpage">${h}</div><div id="lgmodal"></div><div id="lgdlg"></div></div>`}
