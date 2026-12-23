/* أرقام قيود البناء والدفعات المكررة.
   كل مصروف بناء وكل سطر كشف إله رقم: رقم الحركة إذا مربوط بحركة، وإلا رقم خاص بيبلش بـ B (مثل B261223-01).
   الشبيه بينعرض بس، والمستخدم بيقرر: نفس الدفعة (بتنحسب مرة) أو دفعتين مختلفات. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {conOf,supOf,noOf} from './supbal.js';
import {matLedger} from './matui.js';
import {clean} from './dups.js';
import {recShut} from './money.js';
import {newId} from './crypto.js';
import {user,saveU} from './seclock.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {esc,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),KD=['cost','vbill'],p2=n=>String(n).padStart(2,'0'),okD=d=>/^\d{4}-\d\d-\d\d$/.test(d||'');
const mm=n=>moneyText({n:Math.round(n),c:'ILS'})+' ₪',days=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))/864e5;
/* ---- الترقيم ---- */
const pfx=d=>'B'+d.slice(2,4)+d.slice(5,7)+d.slice(8,10)+'-';
function counter(){const M={};for(const k of KD)for(const r of [...data.list(k),...data.deleted(k)]){const m=/^(B\d{6}-)(\d+)$/.exec(r.nn||'');if(m)M[m[1]]=Math.max(M[m[1]]||0,+m[2])}return d=>{const p=pfx(d);M[p]=(M[p]||0)+1;return p+p2(M[p])}}
data.pre.push(L=>{const N=L.filter(([k,id,f])=>KD.includes(k)&&okD(f.date)&&!f.oid&&!f._del&&!f.nn&&!f.tx&&!data.get(k,id));if(!N.length)return L;const nx=counter();return L.map(x=>N.includes(x)?[x[0],x[1],{...x[2],nn:nx(x[2].date)}]:x)});
/* القديم: الدفعة المقسومة على مراحل، أو المسجّلة بالكشف وبالمصاريف، بتاخذ نفس الرقم */
export function oldB(){const nx=counter(),W=[],done=new Set(),put=(A,d)=>{const F=A.filter(([,r])=>!done.has(r.id));F.forEach(([,r])=>done.add(r.id));const N=F.filter(([,r])=>!r.nn&&!r.tx);if(!N.length)return;const n=A.map(([,r])=>r.nn).find(Boolean)||nx(d);for(const [k,r] of N)W.push([k,r.id,{nn:n}])};
  const G=[];for(const w of new Set(KD.flatMap(k=>live(k).map(r=>r.who)).filter(Boolean)))for(const y of conOf(w).pays){const A=[...(y.x?[['vbill',y.x]]:[]),...(y.cs||y.g?.cs||[]).map(c=>['cost',c])];if(okD(y.date)&&A.length>1)G.push([A,y.date])}
  for(const k of KD)for(const r of live(k))if(okD(r.date))G.push([[[k,r]],r.date]);
  G.sort((a,b)=>b[0].length-a[0].length||a[1].localeCompare(b[1])||String(a[0][0][1].id).localeCompare(b[0][0][1].id));for(const [A,d] of G)put(A,d);return W}
export const numBtn=()=>{const n=KD.reduce((s,k)=>s+live(k).filter(r=>!r.nn&&!r.tx&&okD(r.date)).length,0);return n?`<p class="np"><button class="btn" data-act="bNums">🔢 ${T(`رقّم قيود البناء القديمة (${n})`,`Number older building entries (${n})`)}</button></p>`:''};
let busy=false;
actions.bNums=async()=>{const W=oldB();if(!W.length||busy||!await ask(T(`رح ينعطى رقم لـ${W.length} قيد بناء حسب تاريخه، مثل ${W[0][2].nn}. المبالغ والأرصدة ما بتتغيّر.`,`${W.length} building entries get a number like ${W[0][2].nn}. Amounts do not change.`),T('رقّمهم','Number them'),t('cancel')))return;busy=true;try{await data.saveAll(W);toast(T(`✓ ${W.length} قيد صار إله رقم`,`✓ ${W.length} numbered`),{label:t('undo'),fn:async()=>{await data.saveAll(W.map(([k,i])=>[k,i,{nn:''}]));data.redraw()}});data.redraw()}catch(e){toast('⛔ '+(e?.message||e))}finally{busy=false}};
for(const k of KD)KINDS[k].num={l:()=>T('رقم القيد','No.'),v:noOf};
/* ---- الدفعات المكررة ---- */
const recs=y=>[...(y.x?[['vbill',y.x]]:[]),...(y.cs||y.g?.cs||[]).map(c=>['cost',c]),...(y.m?[['mat',y.m]]:[])],kid=y=>recs(y)[0][1].id,pair=(a,b)=>[kid(a),kid(b)].sort().join('|');
/* كل الأماكن اللي مسجّلة فيها نفس الدفعة، والسجل اللي انكبس عليه أول واحد. الحركة آخر شي لأنها ما بتنحذف وفي شي مربوط فيها */
export function mates(k,r){const M=new Map([[k+r.id,[k,r]]]),add=(c,x)=>{if(x&&!x._del&&!x._arc)M.set(c+x.id,[c,x])},tx=k==='tx'?r.id:r.tx;
  if(KD.includes(k)&&r.who)for(const y of conOf(r.who).pays)if(recs(y).some(([,z])=>z.id===r.id))for(const [c,x] of recs(y))add(c,x);
  if(r.pk)for(const c of [...KD,'mat'])for(const x of live(c))if(x.pk===r.pk)add(c,x);
  if(tx)for(const c of KD)for(const x of live(c))if(x.tx===tx)add(c,x);if(tx&&(KD.includes(k)||k==='tx'))add('tx',data.get('tx',tx));
  return [...M.values()].sort((a,b)=>(a[0]==='tx')-(b[0]==='tx'))}
/* [{who,a,b:[..]}] نفس المبلغ وقريبات بالتاريخ، أو دفعة = مجموع سطرين */
export function dupPays(w){
  const no=new Set(user().paydiff||[]),out=[],add=(a,B)=>{const key=B.map(b=>pair(a,b)).join('+');if(!no.has(key))out.push({who:w,a,b:B,key})},st=supOf(w),P=conOf(w).pays,near=(x,y,d)=>Math.abs(x.n-y.n)<=100&&days(x.date,y.date)<=d;
  /* مورّد إله كشف مستورد: بيحسب من كشفه، فالمكرر هو السطر اللي انكتب بعده وهو موجود فيه */
  if(st){const R=matLedger(w).rows.filter(r=>r.ty==='rcv'&&r.amount?.n).map(m=>({n:m.amount.n,date:m.date||'',memo:[m.inv,m.memo].filter(Boolean).join(' · '),m})),pk=new Set(R.map(r=>r.m.pk).filter(Boolean)),A=P.filter(y=>y.x&&y.date>st.last&&!pk.has(y.x.pk)),U=new Set();
    for(const y of A){const r=R.filter(r=>!U.has(r)&&near(r,y,14)).sort((p,q)=>days(p.date,y.date)-days(q.date,y.date))[0];if(r){U.add(r);add(r,[y])}}}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(near(P[i],P[j],10))add(P[i],[P[j]]);
  const hit=new Set(out.flatMap(o=>[o.a,...o.b]));
  for(const y of P)if(y.x&&!hit.has(y)){const C=P.filter(c=>c.cs&&!hit.has(c)&&c.n<y.n&&days(c.date,y.date)<=5);let f=0;for(let i=0;i<C.length&&!f;i++)for(let j=i+1;j<C.length&&!f;j++)if(Math.abs(C[i].n+C[j].n-y.n)<=100){f=1;add(y,[C[i],C[j]]);[y,C[i],C[j]].forEach(z=>hit.add(z))}}
  return out}
let CA=null;
/* الجدول والصندوق بيسألوا نفس السؤال بنفس الرسمة */
const cached=w=>{if(!CA){CA=new Map();setTimeout(()=>CA=null)}if(!CA.has(w))CA.set(w,dupPays(w));return CA.get(w)};
export const dupN=w=>cached(w).length;
const everyone=()=>[...new Set([...KD,'mtot'].flatMap(k=>live(k).map(r=>r.who)))].filter(w=>w&&data.get('person',w)&&!data.get('person',w)._del);
const WH=()=>({vbill:T('بكشف المعلم','In the statement'),cost:T('بمصاريف البناء','In building costs'),mat:T('بكشف المورّد المستورد','In the imported statement')});
const side=y=>{const x=recs(y)[0],r=x[1],q=r.tx&&data.get('tx',r.tx),n=noOf(r)||noOf(y.g?.c);return `<div><b dir="ltr">${esc(mm(y.n))}</b> · ${esc(dateText(y.date))}${n?` <span class="nnb" dir="ltr">${esc(n)}</span>`:''}<small class="mut">${esc([...new Set(recs(y).map(z=>WH()[z[0]]))].join(' + '))}${r.stage&&data.get('stage',r.stage)?' · '+esc(titleOf('stage',data.get('stage',r.stage))):''}</small>${y.memo?`<small>${esc(String(y.memo).slice(0,120))}</small>`:''}<small>${recs(y).slice(0,3).map(([k,z])=>`<a href="${KINDS[k].home}/${esc(z.id)}">${KINDS[k].icon} ${T('افتحه','Open')}</a>`).join(' · ')}${q&&!q._del?` · <a href="${KINDS.tx.home}/${esc(q.id)}">💸 ${T('حركته','Its entry')}</a>`:''}</small></div>`};
const txOf=y=>recs(y).map(([,r])=>r.tx).find(Boolean)||'',two=d=>{const a=txOf(d.a);return a&&d.b.some(y=>txOf(y)&&txOf(y)!==a)};
/* ---- خصومات انسحبت من القديم بلا إشارة السالب، فصارت تزيد «إله» بدل ما تنقصه ---- */
export const flips=ids=>live('vbill').filter(r=>/^home:v:/.test(r.oid||'')&&(!ids||ids.includes(r.who))).map(r=>r.owed?.n>0&&!r.disc?.n&&/^(➖ خصم|⚖️ تسوية فرق باقي)/.test(r.memo||'')?[r,{owed:null,disc:r.owed}]:r.paid?.n>0&&!r.owed?.n&&!r.ret&&/^↩ مرجوع من المعلم/.test(r.memo||'')?[r,{paid:null,owed:r.paid}]:null).filter(Boolean);
export function flipBox(ids){const L=flips(ids);return L.length?`<section class="panel warnbox np" data-op="1" id="flipbox"><h2>➖ ${T('خصومات محسوبة بالعكس','Discounts counted the wrong way')} (${L.length})</h2><p class="mut">${T('هدول انسحبوا من الموقع القديم بلا إشارة السالب، فصاروا ينحسبوا بالعكس بحساب المعلم. التصليح بيغيّر طريقة حسابهم بس، والمبلغ بيضل نفسه.','These came from the old site without their minus sign. The fix changes only how they count; the amounts stay.')}</p><ul class="plain">${L.map(([r])=>`<li><a href="${KINDS.vbill.home}/${esc(r.id)}">${esc(dateText(r.date))}</a> · <b dir="ltr">${esc(mm((r.owed||r.paid).n))}</b> · ${esc(titleOf('person',data.get('person',r.who)))}<br><small class="mut">${esc(r.memo||'')}</small></li>`).join('')}</ul><p><button class="btn p" data-act="bdFlip" data-v="${esc((ids||[]).join(','))}">✓ ${T('صلّحهم','Fix them')}</button></p></section>`:''}
actions.bdFlip=async v=>{const L=flips(v?v.split(','):null);if(!L.length)return data.redraw();if(L.some(([r])=>recShut('vbill',r.id)))return toast(t('mLocked'));await data.saveAll(L.map(([r,f])=>['vbill',r.id,f]));toast(T(`✓ تصلّح ${L.length}`,`✓ ${L.length} fixed`),{label:t('undo'),fn:async()=>{await data.saveAll(L.map(([r,f])=>['vbill',r.id,Object.fromEntries(Object.keys(f).map(k=>[k,r[k]||null]))]));data.redraw()}});data.redraw()};
export const dupBox=ids=>flipBox(ids)+dupList(ids);
function dupList(ids){const L=(ids||everyone()).flatMap(cached);if(!L.length)return '';const s=L.reduce((n,d)=>n+d.b.reduce((q,y)=>q+y.n,0),0),W=new Map();for(const d of L)(W.get(d.who)||W.set(d.who,[]).get(d.who)).push(d);
  return `<section class="panel warnbox np" data-op="1" id="paydup"><h2>🔁 ${T('دفعات شكلها مكررة','Payments that look repeated')} (${L.length})</h2><p class="mut">${T(`نفس المبلغ وبتواريخ قريبة. مجموع اللي ممكن يكون زيادة: ${mm(s)}. ما بيتغيّر شي إلا لما تكبس.`,`Same amount, close dates. Possible excess: ${mm(s)}. Nothing changes until you choose.`)}</p>${[...W].map(([w,D])=>`${ids?'':`<h3 id="bd-${esc(w)}">👷 ${esc(titleOf('person',data.get('person',w)))} (${D.length})</h3>`}${D.slice(0,40).map(d=>`<div class="bdp"><div class="bdg">${side(d.a)}${d.b.map(side).join('')}</div>${two(d)?`<p class="late">${T('كل وحدة مربوطة بحركة مختلفة بحساباتك. إذا نفس الدفعة، احذف الحركة الزيادة من الحركات كمان، لأنها منزّلة رصيد الحساب مرتين.','Each is linked to a different account entry. If it is one payment, also delete the extra entry in Moves.')}</p>`:''}<div class="row start"><button class="btn sm p" data-act="bdSame" data-v="${esc(w+'~'+d.key)}">✓ ${T('نفس الدفعة، احسبها مرة','Same payment, count once')}</button><button class="btn sm" data-act="bdNo" data-v="${esc(d.key)}">↔ ${T('دفعات مختلفة','Different payments')}</button></div></div>`).join('')}${D.length>40?`<p class="mut">+${D.length-40}</p>`:''}`).join('')}</section>`}
actions.bdOpen=w=>{const e=document.getElementById('bd-'+w)||document.getElementById('paydup');if(e)e.scrollIntoView({block:'start',behavior:'smooth'});else location.hash=KINDS.person.home+'/'+w};
actions.bdNo=async key=>{const o=user().paydiff||[];await saveU({paydiff:[...o,key]});data.redraw();toast(T('✓ دفعات مختلفة، ما رح نسأل عنهم','✓ Marked as different'),{label:t('undo'),fn:async()=>{await saveU({paydiff:o});data.redraw()}})};
/* من نوعين (كشف ومصروف): بيضلوا الاثنين وبينربطوا، لأن كل واحد إله لزوم. من نفس النوع: الزيادة بتروح للمحذوفات */
actions.bdSame=async v=>{const i=v.indexOf('~'),w=v.slice(0,i),d=dupPays(w).find(x=>x.key===v.slice(i+1));if(!d)return data.redraw();
  const kinds=y=>recs(y).map(x=>x[0]),mat=!!d.a.m,cross=mat||(d.a.x&&!d.a.g&&d.b.every(y=>!y.x))||(d.b.length===1&&d.b[0].x&&!d.b[0].g&&!d.a.x);
  if(cross){const A=[d.a,...d.b].flatMap(recs),W=[],U=[];if(A.some(([k,r])=>recShut(k,r.id)))return toast(t('mLocked'));const tx=mat?'':A.map(([,r])=>r.tx).find(Boolean)||'',pk=A.map(([,r])=>r.pk).find(Boolean)||newId(),nn=A.map(([,r])=>r.nn).find(Boolean)||'';
    for(const [k,r] of A){const p=tx?(r.tx===tx?null:{tx}):{pk,...(nn&&k!=='mat'?{nn}:{})};if(!p)continue;W.push([k,r.id,p]);U.push([k,r.id,Object.fromEntries(Object.keys(p).map(f=>[f,r[f]||'']))])}
    await data.saveAll(W);toast(T('✓ صارت دفعة وحدة وبتنحسب مرة','✓ Now one payment, counted once'),{label:t('undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});return data.redraw()}
  /* اللي بيضل: المربوط بحركة، بعدها اللي مسجّل بمكانين، بعدها الأقدم */
  const S=[d.a,...d.b].sort((x,y)=>!!txOf(y)-!!txOf(x)||new Set(kinds(y)).size-new Set(kinds(x)).size||(recs(x)[0][1]._t||0)-(recs(y)[0][1]._t||0)),K=S[0],G=S.slice(1).flatMap(recs),D=[],X=[];
  for(const [k,r] of G){const keep=recs(K).find(z=>z[0]===k);keep?D.push({k,keep:keep[1],gone:r}):X.push([k,r])}
  if(!await ask(T(`رح يضل قيد ${dateText(K.date)}${noOf(recs(K)[0][1])?' ('+noOf(recs(K)[0][1])+')':''}، والزيادة (${D.length}) بتروح للمحذوفات. بتقدر ترجّعها.`,`The ${dateText(K.date)} entry stays; ${D.length} go to Deleted. You can restore them.`),T('نفس الدفعة','Same payment'),t('cancel')))return;
  if([...G,...recs(K)].some(([k,r])=>recShut(k,r.id)))return toast(t('mLocked'));
  if(X.length){const tx=txOf(K),r0=recs(K)[0],pk=r0[1].pk||newId();await data.saveAll([...(tx?[]:recs(K).map(([k,r])=>[k,r.id,{pk}])),...X.map(([k,r])=>[k,r.id,tx?{tx}:{pk}])])}
  if(D.length)await clean(D);else data.redraw()};
/* ---- قبل الحفظ: في دفعة إله بنفس المبلغ؟ ---- */
export function twinPay(k,f,id){const n=k==='vbill'?!f.ret&&f.paid?.n:f.who&&f.amount?.n,c=(k==='vbill'?f.paid:f.amount)?.c;if(!n||c!=='ILS'||!f.who||!okD(f.date))return null;
  return conOf(f.who).pays.find(y=>!recs(y).some(([,r])=>r.id===id||f.tx&&r.tx===f.tx)&&Math.abs(y.n-n)<=100&&days(y.date,f.date)<=10&&(recs(y).some(z=>z[0]===k)||days(y.date,f.date)>3))||null}
for(const k of KD)KINDS[k].sure=async(f,id)=>{if(id)return true;const y=twinPay(k,f,id);if(!y)return true;const n=noOf(recs(y)[0][1]);return ask(T(`⚠ في دفعة إله بنفس المبلغ ${mm(y.n)} بتاريخ ${dateText(y.date)}${n?` ورقمها ${n}`:''}. هاي دفعة ثانية؟`,`⚠ A payment of ${mm(y.n)} already exists on ${dateText(y.date)}${n?` (${n})`:''}. Is this another one?`),T('دفعة ثانية، سجّلها','Another one, save'),T('لأ، نفسها','No, same one'))};
