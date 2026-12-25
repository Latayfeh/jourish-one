/* إضافة الحركات بالعرض: الحساب والشخص فوق مرة وحدة، وكل حركة بسطر.
   السطر المفتوح هو حقول النموذج نفسها، وباقي الأسطر محفوظة بـ S.rows لحد ما تنكبس. */
import * as data from './data.js';
import {KINDS} from './kinds.js';
import {labelOf,titleOf,moneyText,parseMoney,dateText} from './fields.js';
import {balances,effect,balText} from './money.js';
import {tripAt} from './ccbar.js';
import {prefs} from './prefs.js';
import {esc} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,J=JSON.stringify,$=s=>document.querySelector(s);
export const HEAD=['type','person','moved','from','to','pm','pmx'];
const COLS={out:['date','amount','item','who','memo'],in:['date','amount','item','who','memo'],move:['date','amount','memo'],ppl:['date','amount','dir','memo']};
const NAME=()=>({date:T('التاريخ','Date'),amount:T('المبلغ والعملة','Amount & currency'),item:T('البند','Item'),who:T('لمين أو من مين؟','Paid to / from'),memo:T('البيان','Details'),dir:T('له أو عليه؟','Who owes?')});
export const DIR=[['give',['🟢 عليه','🟢 Owes me']],['take',['🔴 له','🔴 I owe']]];
export const cols=S=>COLS[S.raw.type]||COLS.out;
export const rest=S=>Object.keys(KINDS.tx.sections[0].f).filter(f=>!HEAD.includes(f)&&!cols(S).includes(f));
const own=S=>Object.keys(S.F).filter(f=>!HEAD.includes(f)),none=v=>v==null||v===''||v===false||Array.isArray(v)&&!v.length||typeof v==='object'&&!Array.isArray(v)&&!v.a;
const snap=S=>{const r={raw:{},loose:{},bad:S.rows?.[S.at]?.bad};for(const f of own(S)){r.raw[f]=structuredClone(S.raw[f]);if(S.loose[f])r.loose[f]=S.loose[f]}return r};
/* Z: الخانات اللي بتنفتح معبّاية من الأزرار السريعة (مشروع، سفرة…)، ما بتنحسب كتابة */
let Z={},need='';
export const filled=r=>!!Object.keys(r.loose).length||Object.keys(r.raw).some(f=>!['date','dir','trip','got',need].includes(f)&&!none(r.raw[f])&&J(r.raw[f])!==Z[f]);
/* حفظ الأسطر مسودات: بيعبّيها journal.js */
export const DRAFT={on:()=>false,save:null,name:()=>T('خليها مسودة','Keep as draft')};
export function stash(S){S.rows[S.at]=snap(S)}
export function load(S,i){S.at=i;const r=S.rows[i];for(const f of own(S)){S.raw[f]=structuredClone(r.raw[f]);delete S.loose[f];if(r.loose[f])S.loose[f]=r.loose[f]}S.err={}}
const blank=S=>{const o={raw:{},loose:{}};for(const f of own(S))o.raw[f]=JSON.parse(S.zero[f]);return o};
/* zero: الخانات الفاضية زي أول ما تنفتح الشاشة */
export function start(S,zero,draft){S.multi=true;S.zero={};for(const f of own(S))S.zero[f]=J(zero[f]);Z=S.zero;need=S.need||'';S.rows=draft?.rows||[];S.at=0;if(S.rows.length)load(S,Math.min(draft.at||0,S.rows.length-1));else stash(S);pair(S)}
export function reset(S){S.rows=[];S.at=0;S.pa=undefined;stash(S);pair(S)}
/* سطر جديد: نفس تاريخ وعملة وسفرة اللي قبله، والباقي فاضي */
export function add(S){stash(S);const p=S.rows.at(-1).raw,r=blank(S);r.raw.date=p.date;r.raw.dir=p.dir;if(S.need)r.raw[S.need]=p[S.need];r.raw.amount={a:'',c:p.amount.c};if(S.ccTrip&&p.trip===S.ccTrip)r.raw.trip=p.trip;S.rows.push(r);S.ccAuto=false;load(S,S.rows.length-1)}
export function del(S,i){stash(S);S.rows.splice(i,1);if(!S.rows.length)S.rows.push(blank(S));load(S,Math.max(0,Math.min(i<S.at?S.at-1:S.at,S.rows.length-1)))}
/* مع شخص: نفس الحساب للي طلع واللي دخل، لأن الاتجاه بيختلف من سطر لسطر */
export function pair(S){
  if(S.raw.type!=='ppl'){if(S.raw.type==='move'&&S.pa&&S.raw.from===S.raw.to)S.raw.to='';S.pa=undefined;return}
  const {from,to}=S.raw,p=S.pa,v=p===undefined?from||to:from!==p?from:to!==p?to:p,clean=J(from)===S.orig.from;S.raw.from=S.raw.to=S.pa=v||'';
  if(clean)S.orig.to=J(S.raw.to);
  for(const f of ['from','to']){if(S.loose[f])continue;const i=$('#rec #f_'+f);if(i)i.value=labelOf(S.F[f],S.raw[f])}
}
/* الحساب تغيّر: عملة باقي الأسطر اللي كانت زي عملته بتتغيّر معه */
export function coins(S,c0){const c=S.raw.amount.c;if(c&&c!==c0)S.rows.forEach((r,i)=>{if(i!==S.at&&r.raw.amount.c===c0)r.raw.amount.c=c})}
/* تاريخ سطر تغيّر: سفرته بتتغيّر معه إذا بنفس الدولة، والحساب اللي فوق ما بيتغيّر */
export function day(S){if(S.rows.length<2||!S.ccTrip||S.raw.trip&&S.raw.trip!==S.ccTrip)return;const x=tripAt(S.raw.date);S.raw.trip=x?.id===S.ccTrip?S.ccTrip:'';const i=$('#rec #f_trip');if(i)i.value=labelOf(S.F.trip,S.raw.trip)}
/* ---- الرسم ---- */
const text=(S,f,r)=>r.loose[f]?r.loose[f]:f==='amount'?(r.raw.amount.a?r.raw.amount.a+' '+(r.raw.amount.c||''):''):f==='date'?(r.raw.date?dateText(r.raw.date):''):f==='dir'?T(...DIR.find(d=>d[0]===r.raw.dir)?.[1]||['','']):f==='memo'?r.raw.memo||'':labelOf(S.F[f],r.raw[f]);
const clip=(i,n)=>`<button type="button" class="ib txrf" data-act="txrF" data-v="${i}" aria-label="${T('فاتورة أو صورة لسطر','Attachment for line')} ${i+1}">📎${n?`<small>${n}</small>`:''}</button>`,x=i=>`<button type="button" class="ib" data-act="txrDel" data-v="${i}" aria-label="${T('شيل سطر','Remove line')} ${i+1}">✕</button>`;
const cells=(S,r,i)=>{const N=NAME();return `<span class="txrn">${i+1}</span>${cols(S).map(f=>{const v=text(S,f,r);return `<button type="button" class="txrc c-${f} ${v?'':'e'}" data-act="txrGo" data-v="${i}~${f}" aria-label="${esc(N[f]+' '+(i+1)+': '+(v||T('فاضي','empty')))}"><small>${N[f]}</small><bdi>${esc(v)||'&nbsp;'}</bdi></button>`}).join('')}${clip(i,(r.raw.files||[]).length)}${x(i)}`};
export function html(S,one){
  const N=NAME(),C=cols(S);
  return `<div class="txrt txr-${esc(S.raw.type)}"><div class="txr txrh" aria-hidden="true"><b></b>${C.map(f=>`<b>${N[f]}</b>`).join('')}<b></b><b></b></div>
   ${S.rows.map((r,i)=>i===S.at?`<div class="txr on" id="txron"><span class="txrn">${i+1}</span>${C.map(f=>one(f,true)).join('')}${clip(i,(S.raw.files||[]).length)}${x(i)}</div>`:`<div class="txr txrs ${r.bad?'bad':''}" data-txr="${i}">${cells(S,r,i)}</div>`).join('')}
   <div class="txr txrs txrg" id="txrg" hidden><span class="txrn">＋</span>${C.map(f=>`<button type="button" class="txrc e c-${f}" data-act="txrNew" data-v="${f}" tabindex="-1" aria-hidden="true"><bdi>${N[f]}</bdi></button>`).join('')}<span></span><span></span></div></div>
   <div class="txrb"><button type="button" class="btn sm" data-act="txrNew">＋ ${T('سطر جديد','New line')}</button><b id="txrsum"></b></div>
   <div class="fgrid txrx">${rest(S).map(f=>one(f)).join('')}</div>`;
}
/* بعد كل كتابة: المجموع والسطر الجاي وزر الحفظ */
export function paint(S,save){
  if(!$('#txrg'))return;const R=S.rows.map((r,i)=>i===S.at?snap(S):r),L=R.filter(filled),many=R.length>1;
  $('#txrg').hidden=!filled(R.at(-1));
  R.forEach((r,i)=>{const e=$(`[data-txr="${i}"]`);if(e)e.innerHTML=cells(S,r,i)});
  const n=(S.raw.files||[]).length,c=$('#txron .txrf');if(c)c.innerHTML='📎'+(n?`<small>${n}</small>`:'');
  const M={},G={};for(const r of L)try{const m=parseMoney(r.raw.amount.a,r.raw.amount.c);if(!m)continue;const D=S.raw.type==='ppl'?(G[r.raw.dir]||={}):M;D[m.c]=(D[m.c]||0)+m.n}catch{}
  const s=D=>Object.entries(D).map(([c,n])=>`<bdi dir="ltr">${moneyText({n,c})} ${esc(c)}</bdi>`).join(' + ');
  $('#txrsum').innerHTML=!many?'':S.raw.type==='ppl'?DIR.filter(d=>G[d[0]]).map(d=>T(...d[1])+': '+s(G[d[0]])).join(' · '):s(M)?T('المجموع: ','Total: ')+s(M):'';
  const b=$('.fbar [data-act=fSave]');if(b)b.textContent='💾 '+(L.length>1?T(`حفظ الكل (${L.length})`,`Save all (${L.length})`):save);
  for(const e of document.querySelectorAll('[data-rn]'))e.textContent=many?T(` · سطر ${S.at+1}`,` · line ${S.at+1}`):'';
}
/* التأكيد: مجموع الأسطر على كل حساب، قبل وبعد */
export function sure(S,L){
  const B=balances(),D=new Map(),P={};for(const v of L){for(const [a,n] of effect({...v,_del:false}))D.set(a,(D.get(a)||0)+n);if(v.type==='ppl'){const c=v.amount.c;P[c]=(P[c]||0)+(v.dir==='take'?-1:1)*v.amount.n}}
  const iso=s=>'\u2068'+s+'\u2069',who=S.raw.person?titleOf('person',data.get('person',S.raw.person)):'';
  return [T(`${L.length} حركات رح تنحفظ`,`${L.length} entries will be saved`),
    ...Object.entries(P).filter(([,n])=>n).map(([c,n])=>{const m=iso(moneyText({n:Math.abs(n),c})+' '+c);return n>0?T(`بيزيد اللي عليه (${iso(who)}): ${m}`,`${iso(who)} owes you more: ${m}`):T(`بيزيد اللي إله (${iso(who)}): ${m}`,`You owe ${iso(who)} more: ${m}`)}),
    ...[...D].map(([a,n])=>{const b=B.get(a)||0;return T('رصيد ','Balance ')+iso(titleOf('acct',data.get('acct',a)))+T(': من ',': ')+iso(balText(a,b))+T(' لـ ',' → ')+iso(balText(a,b+n))})].join('\n');
}
export const done=n=>T(`انحفظوا ${n} حركات`,`${n} entries saved`);
