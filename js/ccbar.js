/* الإدخال حسب الدولة: سطر أعلام فوق شاشة الإدخال المالي، والحسابات بتتفلتر على دولته.
   الدولة بتنختار لحالها: سفرة بتاريخ الحركة، وإذا ما في فالإمارات. وباقي الحسابات بتضل بآخر القائمة وبالبحث. */
import * as data from './data.js';
import {dn,options,titleOf} from './fields.js';
import {HOME,flag} from './money.js';
import {t} from './i18n.js';
import {esc} from './ui.js';
const DEF='AE',J=JSON.stringify,TY=[['bank','🏦','tBanks'],['card','💳','tCards'],['cash','💵','tCash'],['cus','💼','tCus'],['wallet','👛','tWallet']];
/* bar: في سطر أعلام · date: التاريخ اللي بيحدد السفرة · src: الدولة جاي من حقل بالسجل نفسه */
/* الحساب الافتراضي لكل دولة: بيعبّيه journal.js */
export const DEFA={of:()=>''};
/* خطوات اختيار الحساب: بيعبّيها banks.js */
export const STEP={html:()=>'',paint(S){if(CFG[S.kind])for(const f of CFG[S.kind].acc){const e=$(`#rec [data-ap="f:${f}"]`);if(e)e.innerHTML=STEP.html(S,f)}}};
const CFG={tx:{def:'from',bar:'ccAsk',date:'date',acc:['from','to'],money:['amount']},jd:{def:'acct',bar:'ccAsk',date:'date',acc:['acct'],money:['amount']},recur:{bar:'ccAcc',acc:['acct'],money:['amount']},
  remit:{src:r=>r.fromCc,at:(r,f)=>r[f==='toAcc'?'toCc':'fromCc']||base(),acc:['fromAcc','toAcc'],money:[]},
  dep:{src:r=>r.country,acc:['from','intAcc'],money:['amount']},lease:{src:r=>r.prop&&data.get('prop',r.prop)?.country,acc:['acct'],money:['rent','deposit']}};
const live=k=>data.list(k).filter(r=>!r._del&&!r._arc),ccOf=id=>(id&&data.get('acct',id)?.country)||'';
let carry=null; /* «حفظ وجديد» بيضل على الدولة اللي اخترتها */
export const want=(kind,cc)=>{carry=cc?{kind,cc}:null};
export const keep=S=>{carry=S.cc&&!S.ccAuto?{kind:S.kind,cc:S.cc}:null};
export function countries(){const M=new Map();for(const a of live('acct'))if(a.country)M.set(a.country,(M.get(a.country)||0)+1);return [...M].sort((a,b)=>(b[0]===DEF)-(a[0]===DEF)||b[1]-a[1]).map(x=>x[0])}
/* السفرة اللي تاريخها فيها. سفرة بلا تاريخ رجوع بتنحسب لشهر، حتى ما تضل مفتوحة للأبد */
export function tripAt(d){
  if(!d)return null;const end=r=>r.to||new Date(Date.parse(r.from)+30*864e5).toISOString().slice(0,10);
  return live('trip').filter(r=>r.country&&r.from&&r.from<=d&&d<=end(r)).sort((a,b)=>b.from.localeCompare(a.from))[0]||null;
}
const base=()=>{const C=countries();return !C.length||C.includes(DEF)?DEF:C[0]};
const chosen=S=>CFG[S.kind].acc.some(f=>S.F[f]&&S.raw[f]&&S.raw[f]!==S.ccDef);
function deflt(S){const f=CFG[S.kind].def;if(S.id||!f||S.loose[f]||S.ccNoDef||S.raw[f]&&S.raw[f]!==S.ccDef)return;const v=DEFA.of(S.cc)||'';if(!v&&!S.ccDef)return;S.raw[f]=v;S.orig[f]=J(v);S.ccDef=v;
  const c=v&&data.get('acct',v)?.coin;if(c&&!S.raw.amount.a&&!S.loose.amount&&S.raw.amount.c!==c){S.raw.amount={...S.raw.amount,c};S.orig.amount=J({a:'',c})}}
/* لحالها بتغيّر عملة المبلغ الفاضي بس؛ وبكبسة على العلم (tap) كمان المبلغ المكتوب. الحساب المختار ما بينلمس */
function coin(S,tap){
  const c=HOME[S.cc];if(S.id||!c||chosen(S))return;
  for(const f of CFG[S.kind].money)if((tap||!S.raw[f].a)&&!S.loose[f]&&S.raw[f].c!==c){S.raw[f]={...S.raw[f],c};S.orig[f]=J({a:'',c})}
}
function auto(S){
  const C=CFG[S.kind];if(C.src){S.cc=C.src(S.raw)||base();return coin(S)}
  if(!S.ccAuto||chosen(S))return;
  const T=C.date?tripAt(S.raw[C.date]):null;S.cc=T?.country||base();S.ccTrip=T?.id||'';
  if(S.F.trip&&!S.ccOwnTrip){S.raw.trip=S.ccTrip;S.orig.trip=J(S.ccTrip)}
  coin(S);deflt(S);
}
export function init(S,draft){
  const C=CFG[S.kind];if(!C)return;S.cc2='';S.ccTrip='';S.ccDef='';S.ccNoDef=!!draft&&!!C.def&&C.def in draft.raw;S.ccAuto=!S.id;S.ccOwnTrip=!!draft&&'trip' in draft.raw;
  if(C.src)return auto(S);
  const a=C.acc.map(f=>ccOf(S.raw[f])).find(Boolean),tr=S.raw.trip&&data.get('trip',S.raw.trip);
  if(a||S.id||tr?.country){S.cc=a||tr?.country||base();S.ccAuto=false;S.ccOwnTrip=true;if(S.kind==='tx'&&S.raw.type==='move'){const b=ccOf(S.raw.to);if(b&&b!==S.cc)S.cc2=b}if(!draft)coin(S);carry=null;return}
  if(carry?.kind===S.kind){S.cc=carry.cc;S.ccAuto=false;carry=null;coin(S);return deflt(S)}
  carry=null;
  const m=draft?.raw.amount,w=m?.a&&countries().find(c=>HOME[c]===m.c);if(w){S.cc=w;S.ccAuto=false;return}
  auto(S);
}
/* حقل تغيّر بالشاشة */
export function touched(S,f){
  const C=CFG[S.kind];if(!C)return;
  if(f==='trip'&&!C.src){S.ccOwnTrip=true;const c=S.raw.trip&&data.get('trip',S.raw.trip)?.country;if(c&&!chosen(S)&&!S.id){S.cc=c;S.ccAuto=false;S.ccTrip=S.raw.trip;coin(S);deflt(S)}}
  else if(f===C.date||C.src)auto(S);
  paint(S);
}
/* كبسة على علم. v = الدولة أو 2:الدولة (دولة الحساب الثاني بالتحويل) */
export function pickCc(S,v){
  const two=v.startsWith('2:'),c=two?v.slice(2):v,C=CFG[S.kind],cleared=[];
  if(two)S.cc2=c===S.cc?'':c;else{if(S.ccMan)S.ccMan=S.ccNoDef=false;S.cc=c;if(S.cc2===c)S.cc2='';S.ccAuto=false;if(S.F.trip&&!S.ccOwnTrip&&S.ccTrip&&!S.id){S.raw.trip='';S.orig.trip=J('')}S.ccTrip=''}
  if(!S.id){const mv=S.kind==='tx'&&S.raw.type==='move';
    for(const f of C.acc){const want=f==='to'&&mv?S.cc2||S.cc:S.cc;if((two&&f!=='to')||!S.raw[f]||ccOf(S.raw[f])===want)continue;S.raw[f]='';delete S.loose[f];cleared.push(f)}
    if(!two){coin(S,true);deflt(S)}}
  paint(S);return cleared;
}
const $=s=>document.querySelector(s);
export function paint(S){
  if(!CFG[S.kind])return;
  const b=$('#ccb'),m=$('#ccb2');if(b)b.innerHTML=inner(S);if(m){m.innerHTML=mini(S);m.hidden=S.raw.type!=='move'}
  STEP.paint(S);
  for(const f of [...CFG[S.kind].money,...CFG[S.kind].acc,'trip']){if(!S.F[f]||S.loose[f])continue;const mo=S.F[f].t==='money',i=$('#f_'+f+(mo?'_c':''));if(i)i.value=mo?S.raw[f].c||'':S.raw[f]?titleOf(S.F[f].t==='acct'?'acct':'trip',data.get(S.F[f].t==='acct'?'acct':'trip',S.raw[f])):''}
}
const nm=c=>c==='AE'?t('ccAE'):dn('region',c);
const row=(S,on,pre)=>{const C=countries();if(on&&!C.includes(on))C.push(on);return C.length<2?'':`<div class="ccs" role="group" aria-label="${esc(t('ccAsk'))}">${C.map(c=>`<button type="button" data-act="fCc" data-v="${pre}${c}" aria-pressed="${c===on}">${flag(c)}${esc(nm(c))}</button>`).join('')}</div>`};
const inner=S=>{const r=row(S,S.cc,''),T=S.ccTrip&&data.get('trip',S.ccTrip);return r?`<span class="lb">${t(CFG[S.kind].bar)}</span>${r}${T?`<p class="note">✈️ ${esc(t('ccTrip',{x:titleOf('trip',T)}))}</p>`:''}`:''};
const mini=S=>{const r=row(S,S.cc2||S.cc,'2:');return r?`<span class="lb">${t('ccTo')}</span>${r}`:''};
export const bar=S=>CFG[S.kind]?.bar?`<div class="ccb" id="ccb">${inner(S)}</div>`:'';
export const barTo=(S,f)=>S.kind==='tx'&&f==='to'?`<div class="ccb" id="ccb2" ${S.raw.type==='move'?'':'hidden'}>${mini(S)}</div>`:'';
export const stepBox=(S,f)=>scoped(S,f)?`<div class="aps" data-ap="f:${f}">${STEP.html(S,f)}</div>`:'';
export const scoped=(S,f)=>!!CFG[S.kind]?.acc.includes(f);
export const ccFor=(S,f)=>CFG[S.kind].at?.(S.raw,f)||f==='to'&&S.raw.type==='move'&&S.cc2||S.cc;
/* قائمة الحسابات: حسابات الدولة مقسومة بالنوع والأكثر استعمالاً أول، وبالسفر بطاقات الإمارات، وآخر سطر باقي الدول */
export function acctOpts(S,f,q,all){
  const cc=ccFor(S,f),L=options({t:'acct'},q).map(o=>({...o,a:data.get('acct',o.v)}));
  if(q.trim())return [...L.filter(o=>o.a.country===cc),...L.filter(o=>o.a.country!==cc)];
  const N=new Map();for(const x of data.list('tx'))if(!x._del)for(const id of [x.from,x.to])if(id)N.set(id,(N.get(id)||0)+1);
  L.sort((a,b)=>(N.get(b.v)||0)-(N.get(a.v)||0));
  const by=(M,g)=>TY.flatMap(([ty,ic,n])=>M.filter(o=>(o.a.type||'bank')===ty).map(o=>({...o,g:g||`${ic} ${t(n)}`}))),out=by(L.filter(o=>o.a.country===cc)),used=new Set(out.map(o=>o.v)),left=()=>L.filter(o=>!used.has(o.v));
  const add=M=>{for(const o of M){used.add(o.v);out.push(o)}};
  const tr=S.raw.trip&&data.get('trip',S.raw.trip)||S.ccTrip&&data.get('trip',S.ccTrip);
  if(f!=='to'&&cc!==DEF&&tr?.country===cc)add(left().filter(o=>o.a.country===DEF&&o.a.type==='card').map(o=>({...o,g:'💳 '+t('ccCards')})));
  add(left().filter(o=>!o.a.country).map(o=>({...o,g:t('ccNone')})));
  if(all){const C=countries();add(left().sort((a,b)=>C.indexOf(a.a.country)-C.indexOf(b.a.country)).map(o=>({...o,g:flag(o.a.country)+nm(o.a.country)})))}
  else if(left().length)out.push({more:1,l:t('ccMore',{n:left().length})});
  return out;
}
