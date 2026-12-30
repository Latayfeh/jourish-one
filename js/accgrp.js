/* قوائم اختيار الحساب: حسابات كل دولة لحالها، وفوقها اختصار الدولة على اليسار وخط */
import * as data from './data.js';
import {esc} from './ui.js';
const C3={AE:'UAE',PS:'PLS',JO:'JOR',SA:'KSA',KW:'KWT',QA:'QAT',BH:'BHR',OM:'OMN',EG:'EGY',SY:'SYR',LB:'LBN',IQ:'IRQ',TR:'TUR',US:'USA',GB:'UK'},ORD=['AE','JO','PS'];
export const ccShort=c=>C3[c]||c||'—';
export const ccHead=c=>ccShort(c)+' '+'─'.repeat(22);
const rank=c=>!c?99:ORD.includes(c)?ORD.indexOf(c):50;
const ccA=id=>data.get('acct',id)?.country||'';
/* ترتيب ثابت: الإمارات، الأردن، فلسطين، بعدهم الباقي، وآخرهم اللي بلا دولة */
export const byCc=(a,b)=>{const x=ccA(a),y=ccA(b);return rank(x)-rank(y)||x.localeCompare(y)};
/* L = [[id, الاسم]] ← خيارات select مقسومة بالدول */
export function accOpts(L,sel){const G=new Map();for(const x of [...L].sort((a,b)=>byCc(a[0],b[0])||a[1].localeCompare(b[1]))){const c=ccA(x[0]);(G.get(c)||G.set(c,[]).get(c)).push(x)}
  return [...G].map(([c,M])=>`<optgroup class="ccg" dir="ltr" label="${esc(ccHead(c))}">${M.map(([v,l])=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}
