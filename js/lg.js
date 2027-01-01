/* شاشتا الإرث والوصية: نفس كود الموقع القديم (lg_core.js) بتصميمه وتقاريره، فوق بياناته المستوردة */
import * as data from './data.js';
import {openViewer} from './viewer.js';
import {S,A,R,ST,install,setTable,loadS,setPage} from './lg_shim.js';
/* كود القديم كبير (~420KB) فبينحمّل بس لما تفتح وحدة من هالشاشات */
let LGT=null,loading=null,bad=false;
/* المرفق من أي شاشة منقولة بينفتح بعارض الموقع (شاشة كاملة، تكبير، التالي والسابق). واللي ملفه لسا ما انجاب بيضل على رسالته القديمة */
function direct(){const o=A.attView;A.attView=id=>{const a=(S.atts||[]).find(x=>x.id===id);if(!a||!S.lgf?.[a.path])return o(id);
  const ext=s=>(/\.([a-z0-9]{1,8})$/i.exec(s||'')||[])[1]?.toLowerCase(),L=S.atts.filter(x=>x.t===a.t&&x.rid===a.rid&&S.lgf[x.path]);
  openViewer(L.map(x=>{const f=S.lgf[x.path];return {...f,n:String(x.name||f.n||'').replace(/\.[a-z0-9]{1,8}$/i,''),e:f.t==='file'?(ext(x.name)||f.e):f.e}}),L.findIndex(x=>x.id===id))}}
const need=()=>{if(!loading)loading=import('./lg_core.js').then(m=>{LGT=m.LGT;direct();data.redraw()}).catch(e=>{bad=true;console.warn('lg load',e);data.redraw()});};
export const LEG={'docs/will':['will','will'],'people/deaths':['mort','mort',null,1],'docs/papers':['docs','docs',null,1],'property/cars':['cars','cars',null,1],
  'property/hlands':['heritage','her','lands'],'property/hdeeds':['heritage','her','deeds'],'property/heirs':['heritage','her','fam'],'people/all':['people','people',null,1],'shop/cars':['shop','shop','cars',1,'shTab'],'accounts/ss':['ss','ss',null,0,0,1]};
/* أقسام ضلّت فيها نسخة وحدة: الثانية بلا زر، ورابطها (/list أو /old) بيضل شغّال */
export const ONE=new Set(['property/hlands','property/hdeeds','property/heirs','docs/papers','property/cars','shop/cars']);
export const lgTab=(v,k='herTab')=>{if(v)ST[k]=v};
/* قسم فاضي من القديم = كأنه مش موجود، فبتطلع القائمة الجديدة بدل شاشة فاضية */
export const lgHas=k=>data.list('lgcy').some(r=>!r._del&&r.name===k&&!/^(null|\[\]|\{\}|)$/.test(r.json||''));
/* سيارات المحل ظاهرة بالقائمة والموقع كله مقفول بباسورد: الشاشة بتفتح بلا رمز أول مرة، وزر «اقفل» بيضل شغّال */
let shop1=false;
const FAIL='<p class="info warnbox">⚠️ هالشاشة ما قدرت تنفتح من البيانات القديمة. بياناتك ما راح منها إشي: اكبس «☰ القائمة» فوق وبتلاقيها كلها.</p>';
/* سطر فوق شاشة قديمة معيّنة (من موديولات ثانية) */
export const LGTOP={};
export function lgBody(which){if(bad)return FAIL;if(!LGT){need();return `<p class="none">⏳ …</p>`}install();setTable(LGT);loadS();setPage(which);if(which==='shop'&&!shop1){shop1=true;ST.shOpen='lg'}const top=LGTOP[which]?.()||'';let h='';try{h=R[which]()}catch(e){console.warn('lg render',e);h=FAIL}
  return `${top}<div class="lgx" id="lgroot"><div id="lgpage">${h}</div><div id="lgmodal"></div><div id="lgdlg"></div></div>`}
