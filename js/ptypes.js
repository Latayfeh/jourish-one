/* تصنيف الأسماء: شخص، جهة، خدمة. اقتراح بس، وما بينحفظ إلا اللي المستخدم أكّده */
import {KINDS,TP,tpOf} from './kinds.js';
import * as data from './data.js';
import {titleOf,labelOf} from './fields.js';
import {pic} from './records.js';
import {prefs} from './prefs.js';
import {esc,norm,actions,toast,ask,viewOf} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc);
const W=s=>new Set(s.split(' ').map(norm));
const SVC=W('كهرباء ماء مياه انترنت إنترنت اتصالات اشتراك هاتف غاز نفايات تأمين تامين اتصال electricity water internet telecom subscription insurance gas');
const ORG=W('شركة شركه مؤسسة محل محلات مكتب بنك مصرف معرض مصنع مستشفى عيادة مدرسة جامعة معهد بلدية وزارة دائرة هيئة حملة مطعم سوبرماركت صيدلية جمعية نقابة كراج فندق متجر دكان صندوق نادي company co llc bank office hospital school university shop store hotel');
const MAN=W('معلم ابو أبو ام أم عبد الحاج الشيخ دكتور مهندس');
const strip=w=>w.replace(/^(ال|لل)(?=..)/,'');
/* {t: النوع المقترح أو '' إذا مش واضح، n: لازم ينسأل عنه} */
export function suggest(r,kin=kinOf()){
  const R=r.roles||[],w=norm(titleOf('person',r)).split(/\s+/).filter(Boolean),has=S=>w.some(x=>S.has(x)||S.has(strip(x)));
  if(r.fa||r.mo||r.dob||r.doby||R.some(x=>['fam','friend','dead'].includes(x))||kin.has(r.id))return {t:'p',n:false};
  if(r.org)return {t:has(SVC)?'svc':'org',n:true};
  if(!(w[0]&&MAN.has(w[0]))&&!R.includes('worker')){if(has(ORG))return {t:'org',n:true};if(has(SVC))return {t:'svc',n:true}}
  if(!r.g||w.length===1&&/^ال/.test(w[0]))return {t:w.length>2||R.includes('worker')&&r.g?'p':'',n:true};
  return {t:'p',n:false}}
/* إله أولاد أو زواج: شخص أكيد */
function kinOf(){const S=new Set();for(const r of live('person')){if(r.fa)S.add(r.fa);if(r.mo)S.add(r.mo)}for(const m of live('marriage')){S.add(m.h);S.add(m.w)}return S}
const PK=new Map();let q='',more=60;
viewOf(()=>[q,more],v=>{[q,more]=v});
const pend=()=>{const kin=kinOf();return live('person').filter(r=>tpOf(r)!=='am'&&!r.tp).map(r=>({r,s:suggest(r,kin)})).filter(x=>x.s.n).sort((a,b)=>(a.s.t?0:1)-(b.s.t?0:1)||titleOf('person',a.r).localeCompare(titleOf('person',b.r),'ar'))};
const row=(r,v)=>`<li data-ty="${esc(r.id)}"><span class="tyn">${pic('person',r)}<span><a href="${KINDS.person.home}/${esc(r.id)}">${esc(titleOf('person',r))}</a><small class="mut">${esc([r.nick,labelOf({t:'flags'},r.roles)].filter(Boolean).join(' · '))}</small></span></span><span class="seg" role="group" aria-label="${esc(titleOf('person',r))}">${['p','org','svc'].map(k=>`<button data-act="tyPick" data-v="${esc(r.id)}:${k}" aria-pressed="${v===k}">${TP[k][0]} ${esc(T(...TP[k][1]))}</button>`).join('')}</span></li>`;
const val=(r,s)=>PK.get(r.id)??(s?s.t:tpOf(r));
/* شو رح ينحفظ: المختار بالاقتراحات المعروضة، وأي اسم من البحث تغيّر نوعه */
function plan(){const A=pend(),I=new Set(A.map(x=>x.r.id)),out=A.map(({r,s})=>[r,val(r,s)]).filter(x=>x[1]);for(const [id,v] of PK){const r=data.get('person',id);if(r&&!r._del&&!I.has(id)&&v!==tpOf(r))out.push([r,v])}return out}
function found(){const w=norm(q);if(!w)return '';const P=new Set(pend().map(x=>x.r.id)),L=live('person').filter(r=>tpOf(r)!=='am'&&!P.has(r.id)&&norm([r.name,r.nick,r.en].join(' ')).includes(w)).slice(0,20);return L.length?`<ul class="tyl">${L.map(r=>row(r,val(r))).join('')}</ul>`:`<p class="mut">${T('ما في اسم غير اللي فوق بهالبحث.','No other name matches.')}</p>`}
export function typesBody(){
  const A=pend(),yes=A.filter(x=>x.s.t),no=A.filter(x=>!x.s.t),n=plan().length,cut=L=>L.slice(0,more),sec=(h,d,L)=>L.length?`<section class="panel" data-op="1"><h2>${h} <span class="badge">${L.length}</span></h2><p class="mut">${d}</p><ul class="tyl">${cut(L).map(({r,s})=>row(r,val(r,s))).join('')}</ul>${L.length>more?`<p><button class="btn" data-act="tyMore">${T('عرض المزيد','Show more')}</button></p>`:''}</section>`:'';
  return `${sec('💡 '+T('اقتراح جاهز، تأكد منه','Suggested, please check'),T('النوع مختار حسب الاسم. غيّر الغلط، والباقي بينحفظ زي ما هو.','Chosen from the name. Fix what is wrong.'),yes)}${sec('❓ '+T('مش واضح، اختار إنت','Unclear, you choose'),T('اللي ما بتختارله نوع بيضل زي ما هو.','Names you leave stay as they are.'),no)}${A.length?'':`<section class="panel"><p>✅ ${T('ما في أسماء بدها تصنيف.','No names need sorting.')}</p></section>`}
  <section class="panel" data-op="1"><h2>🔍 ${T('غيّر نوع أي اسم ثاني','Change any other name')}</h2><input type="search" id="tyq" value="${esc(q)}" placeholder="${T('اكتب الاسم…','Type a name…')}" aria-label="${T('بحث بالأسماء','Search names')}"><div id="tyr">${found()}</div></section>
  <p class="tysave"><button class="btn p" data-act="tySave" id="tysv" ${n?'':'disabled'}>💾 ${T('احفظ التصنيف','Save')} (${n})</button></p>`}
actions.tyPick=(v,b)=>{const i=v.lastIndexOf(':');PK.set(v.slice(0,i),v.slice(i+1));for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);const s=document.getElementById('tysv'),n=plan().length;if(s){s.disabled=!n;s.textContent=`💾 ${T('احفظ التصنيف','Save')} (${n})`}};
actions.tyMore=()=>{more+=100;data.redraw()};
actions.tySave=async()=>{const L=plan();if(!L.length)return;const c=k=>L.filter(x=>x[1]===k).length;
  if(!await ask(T(`رح ينحفظ: ${c('p')} شخص، ${c('org')} جهة، ${c('svc')} خدمة. الحركات والأرصدة ما بتتغيّر. أكمل؟`,`Save ${c('p')} people, ${c('org')} organisations, ${c('svc')} services? Entries and balances do not change.`),T('احفظ','Save'),T('رجوع','Back')))return;
  const U=L.map(([r])=>['person',r.id,{tp:r.tp||'',org:!!r.org}]);await data.saveAll(L.map(([r,v])=>['person',r.id,{tp:v,org:v!=='p'}]));PK.clear();data.redraw();
  toast(T(`✓ تصنّف ${L.length} اسم`,`✓ Sorted ${L.length}`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}})};
document.addEventListener('input',e=>{if(e.target.id!=='tyq')return;q=e.target.value;document.getElementById('tyr').innerHTML=found()});
