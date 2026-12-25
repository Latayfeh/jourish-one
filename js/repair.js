/* تصليح حسابات الناس: شاشة وحدة بتعرض كل مشكلة «قبل وبعد»، والمستخدم بيوافق على كل وحدة لحالها، ومعها تراجع.
   ١) مصاري مرّت عن طريق وسيط وانسجلت دين عليه. ٢) حساب بنك معمول باسم شخص: حركاته بتنتقل لصفحة الشخص. ولا شي بيتغيّر لحاله */
import {KINDS,AM,fieldsOf,tpOf} from './kinds.js';
import * as data from './data.js';
import {balances,balText,effect,personBal,recShut,BLD} from './money.js';
import {convert} from './fx.js';
import {moneyText,dateText,titleOf} from './fields.js';
import {parts} from './clean.js';
import {swaps,joinOps} from './swapfix.js';
import {prefs} from './prefs.js';
import {esc,actions,changes,toast,ask} from './ui.js';
import {t} from './i18n.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=m=>moneyText(m)+' '+m.c,P=i=>data.get('person',i),A=i=>data.get('acct',i),pn=i=>titleOf('person',P(i)),an=i=>{const a=A(i);return a?KINDS.acct.name?.(a)||a.name||'?':'?'};
const live=k=>data.list(k).filter(r=>!r._del),S={p:'',a:'',ap:{},x:'',y:'',undo:[]};
const say=L=>L.length?L.map(([c,n])=>(n<0?T('إله عندك ','You owe '):T('إلك عنده ','Owes you '))+mt({n:Math.abs(n),c})).join(' · '):T('ما عليه ولا إله','Settled');
/* W = التعديل، U = الرجوع عنه */
function ops(){const W=[],U=[];return {W,U,put(k,r,f){W.push([k,r.id,f]);U.push([k,r.id,Object.fromEntries(Object.keys(f).map(a=>[a,r[a]??(a[0]==='_'?false:'')]))])}}}
/* ---- ١) طلعت لشخص ودخلت بحساب ثاني، بس الثانية مسجلة بشكل ثاني ---- */
const how=(x,y)=>y.type==='move'?(y.from===x.from&&y.amount?.c===x.amount.c&&y.amount.n===x.amount.n?'dup':''):y.to&&y.to!==x.from&&!y.lease&&!y.rl&&!y.chb&&(y.type==='in'||(y.type==='ppl'&&y.moved&&y.dir==='take'))?'join':'';
const near=(x,y)=>{const m=y.type==='move'&&y.got?y.got:y.amount;if(!m?.n)return 1;const v=x.amount.c===m.c?x.amount.n:convert(x.amount.n,x.amount.c,m.c,x.date);return v?Math.abs(v-m.n)/m.n:1};
const gives=p=>live('tx').filter(x=>x.type==='ppl'&&(!p||x.person===p)&&x.dir==='give'&&x.moved&&x.from&&x.amount?.n&&!x.chb&&!BLD.has(x.person));
export function passes(){
  const out=[],used=new Set();for(const p of new Set(gives().map(x=>x.person)))for(const [x,y] of swaps(p)){used.add(x.id);used.add(y.id);out.push({x,y,h:'join'})}
  const Y=live('tx').filter(y=>y.type!=='out'&&y.to&&y.amount?.n),C=[];
  for(const x of gives())if(!used.has(x.id))for(const y of Y){if(used.has(y.id)||y.id===x.id)continue;const h=how(x,y);if(!h)continue;const d=(Date.parse(y.date)-Date.parse(x.date))/864e5;if(!(d>=(h==='dup'?-10:0)&&d<=10))continue;const q=near(x,y);if(h==='dup'||q<=.08)C.push([(h==='dup'?0:q*100)+Math.abs(d),x,y,h])}
  for(const [,x,y,h] of C.sort((a,b)=>a[0]-b[0]))if(!used.has(x.id)&&!used.has(y.id)){used.add(x.id);used.add(y.id);out.push({x,y,h})}
  return out}
export function dupOps(x,y){const o=ops();o.put('tx',x,{_del:true,mergedInto:y.id});for(const j of live('jd'))if(j.tx===x.id)o.put('jd',j,{_del:true});for(const k of ['remit','rentp','cost'])for(const r of live(k))if(r.tx===x.id)o.put(k,r,{tx:y.id});return o}
/* ---- ٢) حساب باسم شخص ← صفحة الشخص ----
   حركة «مع شخص» على الحساب: بتضل زي ما هي على الشخص، بس بلا حساب.
   تحويل من الحساب لحسابي = أعطاني (إله عندي). تحويل من حسابي إله = سلّمته.
   أي حركة ما إلها معنى واضح بتوقف العملية، وبتطلع للمستخدم */
export function acctOps(aid,pid){
  const a=A(aid),o=ops(),stop=[],add=new Map(personBal(pid)),R=live('tx').filter(x=>x.from===aid||x.to===aid),F=R.filter(x=>x.type==='ppl'),bad=(x,w)=>stop.push([x,w]);
  if(a.open?.n)stop.push([null,T('الحساب إله رصيد افتتاحي: ','It has an opening balance: ')+mt(a.open)]);
  const q=[...new Set(F.map(x=>x.person).filter(i=>i&&i!==pid))],side=q.length===1&&P(q[0])&&(tpOf(P(q[0]))!=='p'||AM.is(q[0])||P(q[0]).owner===pid)&&!BLD.has(q[0])?q[0]:'',bump=(m,g)=>add.set(m.c,(add.get(m.c)||0)+(g?1:-1)*m.n);
  const seen=new Set(),tx=(x,f,g)=>{seen.add(x.id);if(recShut('tx',x.id,x))return bad(x,T('بشهر مقفول','In a locked month'));const n={...x,...f},w=e=>JSON.stringify(e.filter(([i])=>i!==aid));if(w(effect(x))!==w(effect(n)))return bad(x,T('بتغيّر رصيد حساب ثاني','Would change another balance'));
    o.put('tx',x,f);if(x.person!==pid)bump(n.amount,g);for(const j of live('jd'))if(j.tx===x.id)o.put('jd',j,n.type==='ppl'?{dir:n.dir==='give'?'pay':'recv',who:pid,acct:n.from||n.to||'',to:''}:{})};
  const me=x=>x.via===pid?{via:''}:{};
  for(const x of F){if(x.chb)bad(x,T('شيك راجع','Returned cheque'));else if(x.person!==pid&&x.person!==side)bad(x,T('مع شخص ثاني: ','With someone else: ')+pn(x.person));else tx(x,{person:pid,moved:false,from:'',to:'',...me(x)},x.dir==='give')}
  for(const x of R)if(x.type==='move'){const g=x.to===aid;if(F.length)bad(x,T('تحويل بين حساباتك','Transfer between accounts'));else if(x.got?.n&&(x.got.c!==x.amount.c||x.got.n!==x.amount.n))bad(x,T('تحويل بعملتين','Two currencies'));else if(!(g?x.from:x.to))bad(x,T('ناقصها حساب','An account is missing'));else tx(x,{type:'ppl',person:pid,dir:g?'give':'take',moved:true,from:g?x.from:'',to:g?'':x.to,got:''},g)}
    else if(x.type!=='ppl')bad(x,x.type==='out'?T('مصروف','Expense'):T('دخل','Income'));
  if(side)for(const x of live('tx'))if(x.type==='ppl'&&x.person===side&&!seen.has(x.id)&&x.from!==aid&&x.to!==aid)tx(x,{person:pid,...me(x)},x.dir==='give');
  for(const r of live('recur'))if(r.acct===aid||(side&&r.person===side))o.put('recur',r,{type:'ppl',person:pid,...(r.acct===aid?{acct:'',askA:true}:{})});
  for(const k in KINDS){if(!KINDS[k].sections||['tx','jd','recur'].includes(k))continue;const L=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='acct').map(f=>f[0]);if(L.length)for(const r of live(k))if(r.id!==aid&&!r._arc&&L.some(f=>r[f]===aid))stop.push([null,(KINDS[k].icon||'')+' '+titleOf(k,r)])}
  o.put('acct',a,{_arc:true});if(side)o.put('person',P(side),{_arc:true});
  return {...o,stop,side,n:seen.size,before:personBal(pid),after:[...add].filter(x=>x[1])}}
/* لمين هالحساب؟ صاحبه المكتوب، أو أكثر واحد حركاته «بالنيابة» عليه، أو اسمه باسم الحساب */
export function guess(a){if(a.owner&&P(a.owner))return a.owner;const M=new Map();for(const x of live('tx'))if((x.from===a.id||x.to===a.id)&&x.via)M.set(x.via,(M.get(x.via)||0)+1);const v=[...M].sort((x,y)=>y[1]-x[1])[0];if(v&&v[1]>2&&P(v[0]))return v[0];
  const W=new Set(parts(a.name||''));let b='',n=1;for(const p of live('person')){if(p._arc)continue;for(const s of [p.name,p.en,p.nick,p.aka]){const k=new Set(parts(s||'').filter(w=>W.has(w))).size;if(k>n){n=k;b=p.id}}}return b}
/* حساب بلا رصيد افتتاحي، كل حركاته تحويلات مع حساباتي، وصار بالسالب: هاد شخص مش بنك */
const pocket=a=>{if(a.open?.n||a.holder||a.type==='card'||a.type==='cus')return false;const L=live('tx').filter(x=>x.from===a.id||x.to===a.id);return L.length>1&&L.every(x=>x.type==='move')&&(balances().get(a.id)||0)<0};
export function named(){return live('acct').filter(a=>!a._arc&&!a.trust&&!a.holder&&!(a.owner&&a.open?.n)&&(a.type==='cash'||a.type==='wallet'||a.owner||pocket(a))).map(a=>{if(pocket(a))return {a,p:guess(a)};const F=live('tx').filter(x=>x.type==='ppl'&&(x.from===a.id||x.to===a.id)),am=F.length>0&&new Set(F.map(x=>x.person)).size===1&&(AM.is(F[0].person)||tpOf(P(F[0].person)||{})!=='p');if(a.keep&&!a.owner)return null;const p=guess(a);return a.owner||am||p?{a,p}:null}).filter(Boolean)}
/* إله بعملة وعليه بعملة ثانية: غالباً تبديل عملة أو وسيط */
export const mixed=()=>live('person').filter(p=>!p._arc&&!p.recOnly&&!BLD.has(p.id)).map(p=>({p,b:personBal(p.id)})).filter(x=>x.b.some(b=>b[1]>0)&&x.b.some(b=>b[1]<0));
/* ---- الشاشة ---- */
const lk=x=>`<a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a>`,num=(s,c='')=>`<b class="num ${c}" dir="ltr">${esc(s)}</b>`,opt=(v,n,on)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(n)}</option>`;
const bankTo=x=>{const b=balances().get(x.from)||0;return [balText(x.from,b),balText(x.from,b+x.amount.n)]};
const pairC=({x,y,h})=>{const m=y.type==='move'&&y.got?.n?y.got:y.amount,[b1,b2]=h==='dup'?bankTo(x):[];return `<div class="rxc"><h3>🔁 ${esc(pn(x.person))}</h3><div class="rxv"><p><small>${T('طلعت','Out')}</small><span>${lk(x)} · ${esc(an(x.from))}</span>${num(mt(x.amount))}</p><p><small>${T('دخلت','In')}</small><span>${lk(y)} · ${esc(an(y.to))}${y.type==='ppl'&&y.person!==x.person?' · '+esc(pn(y.person)):''}</span>${num(mt(m))}</p>${y.memo?`<p><small>${T('البيان','Memo')}</small><span>${esc(y.memo)}</span></p>`:''}</div>
   <p class="mut">${h==='dup'?T(`التحويل مسجّل مرتين: مرة تحويل للصندوق، ومرة دين على ${pn(x.person)}. بعد التصليح رصيد ${an(x.from)} بيصير ${b2} بدل ${b1}. قارنه مع كشف البنك قبل ما توافق.`,`Recorded twice: as a transfer and as a debt. After the fix ${an(x.from)} becomes ${b2} instead of ${b1}. Compare with the bank first.`):T('بتصير تحويل واحد بين حساباتك، وبتنشال عن الشخص. الأرصدة ما بتتغيّر.','Becomes one transfer and comes off the person. Balances stay.')}</p><div class="row start np"><button class="btn p" data-act="rxPair" data-v="${esc(x.id)}:${esc(y.id)}">✓ ${T('صلّحها','Fix it')}</button></div></div>`};
const accC=(a,p)=>{const o=p&&P(p)?acctOps(a.id,p):null,n=balances().get(a.id)||0;
  return `<div class="rxc"><h3>👤 ${esc(an(a.id))}</h3><label class="fld"><span>${T('لمين هالمصاري؟','Whose money is it?')}</span><select data-change="rxWho" data-a="${esc(a.id)}">${opt('','—')}${live('person').filter(x=>!x._arc&&tpOf(x)==='p').sort((x,y)=>titleOf('person',x).localeCompare(titleOf('person',y),'ar')).map(x=>opt(x.id,titleOf('person',x),x.id===p)).join('')}</select></label>
   ${o?`<div class="rxv"><p><small>${T('هلأ','Now')}</small><span>${T('رصيد الحساب','Account balance')} ${num(balText(a.id,n))} · ${esc(pn(p))}: ${esc(say(o.before))}</span></p><p class="aft"><small>${T('بعدها','After')}</small><span>${T('الحساب بالأرشيف','Account archived')} · ${esc(pn(p))}: <b>${esc(say(o.after))}</b></span></p></div>
   ${o.stop.length?`<p class="late">⚠️ ${T('في حركات بدها قرارك أول:','These need your decision first:')}</p><ul class="plain">${o.stop.slice(0,30).map(([x,w])=>`<li>${x?lk(x)+' · '+esc(mt(x.amount))+' · ':''}${esc(w)}</li>`).join('')}</ul>`:`<p class="mut">${T(`${o.n} حركة بتنتقل لصفحته. ${o.side?`و«${pn(o.side)}» بتندمج معه. `:''}باقي حساباتك ما بتتغيّر.`,`${o.n} moves go to their page. Your other balances stay.`)}</p><div class="row start np"><button class="btn p" data-act="rxAcct" data-v="${esc(a.id)}:${esc(p)}">✓ ${T('صلّحها','Fix it')}</button></div>`}`:''}</div>`};
export function repairBody(){
  const L=passes(),N=named(),M=mixed().filter(m=>!L.some(x=>x.x.person===m.p.id)),n=L.length+N.length;if(S.a&&A(S.a)&&!N.some(x=>x.a.id===S.a))N.unshift({a:A(S.a),p:''});
  const who=[...new Set(gives().map(x=>x.person))].filter(P).sort((x,y)=>pn(x).localeCompare(pn(y),'ar')),G=S.p?gives(S.p).sort((x,y)=>y.date.localeCompare(x.date)):[],x=data.get('tx',S.x),I=x&&G.some(g=>g.id===x.id)?live('tx').filter(y=>y.id!==x.id&&y.type!=='out'&&how(x,y)&&Math.abs(Date.parse(y.date)-Date.parse(x.date))<=45*864e5).sort((a,b)=>a.date.localeCompare(b.date)):[];
  return `<section class="panel" id="rxc" data-op="1"><h2>🛠 ${T('تصليح حسابات الناس','Fix people’s accounts')} <span class="badge">${n}</span></h2><p class="mut">${T('كل وحدة بتعرضلك قبل وبعد. ما بيتغيّر شي إلا لما تكبس «صلّحها»، وبتقدر تتراجع.','Each shows before and after. Nothing changes until you press Fix it, and you can undo.')}</p>
   ${S.undo.length?`<p class="info np">✓ ${esc(S.undo.at(-1).n)} <button class="btn sm" data-act="rxUndo">↩ ${T('تراجع عن آخر تصليح','Undo last fix')}</button></p>`:''}
   ${L.length?`<h3 class="rxh">🔁 ${T('مصاري مرّت عن طريق شخص','Money that passed through someone')} (${L.length})</h3><div class="rxg">${L.slice(0,40).map(pairC).join('')}</div>`:''}
   ${N.length?`<h3 class="rxh">👤 ${T('حسابات باسم ناس','Accounts in people’s names')} (${N.length})</h3><div class="rxg">${N.map(({a,p})=>accC(a,S.ap[a.id]??p)).join('')}</div>`:''}
   ${M.length?`<h3 class="rxh">💱 ${T('إله بعملة وعليه بعملة ثانية','Owes in one currency, owed in another')} (${M.length})</h3><ul class="plain">${M.map(({p,b})=>`<li><a href="#/reports/center" data-act="openRep" data-v="full:${esc(p.id)}">${esc(titleOf('person',p))}</a> · ${esc(say(b))}</li>`).join('')}</ul>`:''}
   ${n||M.length?'':`<p>✅ ${T('ما لقيت شي بده تصليح','Nothing to fix')}</p>`}
   <details class="np" ${S.p||S.a?'open':''}><summary>${T('ما طلعت هون؟ صلّحها يدوي','Not listed? Fix it by hand')}</summary><div class="rxm"><label class="fld"><span>${T('حساب باسم شخص','Account in a person’s name')}</span><select data-change="rxA">${opt('','—')}${live('acct').filter(a=>!a._arc).sort((a,b)=>an(a.id).localeCompare(an(b.id),'ar')).map(a=>opt(a.id,an(a.id)+' · '+a.coin,a.id===S.a)).join('')}</select></label>
    <label class="fld"><span>${T('أو مصاري مرّت عن طريق','Or money through')}</span><select data-change="rxP">${opt('','—')}${who.map(i=>opt(i,pn(i),i===S.p)).join('')}</select></label>${S.p?`<label class="fld"><span>${T('الحركة اللي طلعت','The move out')}</span><select data-change="rxX">${opt('','—')}${G.map(g=>opt(g.id,dateText(g.date)+' · '+mt(g.amount),g.id===S.x)).join('')}</select></label>`:''}${I.length?`<label class="fld"><span>${T('ووين دخلت؟','Where did it arrive?')}</span><select data-change="rxY">${opt('','—')}${I.map(y=>opt(y.id,dateText(y.date)+' · '+mt(y.type==='move'&&y.got?.n?y.got:y.amount)+' · '+an(y.to),y.id===S.y)).join('')}</select></label>`:S.x?`<p class="mut">${T('ما في حركة دخلت بنفس الفترة. سجّلها تحويل من شاشة الحركة نفسها.','No matching arrival nearby.')}</p>`:''}</div>${x&&S.y&&data.get('tx',S.y)?`<div class="rxg">${pairC({x,y:data.get('tx',S.y),h:how(x,data.get('tx',S.y))})}</div>`:''}</details></section>`}
for(const [k,f] of [['rxA','a'],['rxP','p'],['rxX','x'],['rxY','y']])changes[k]=i=>{S[f]=i.value;if(f==='p')S.x=S.y='';if(f==='x')S.y='';data.redraw()};
changes.rxWho=i=>{S.ap[i.dataset.a]=i.value;data.redraw()};
const run=async(n,W,U)=>{await data.saveAll(W);S.undo.push({n,U});S.a=S.x=S.y=S.p='';data.redraw();toast('✓ '+n,{label:t('undo'),fn:()=>actions.rxUndo()})};
actions.rxUndo=async()=>{const u=S.undo.pop();if(!u)return;await data.saveAll(u.U);data.redraw();toast(T('↩ رجع زي ما كان','↩ Restored'))};
actions.rxPair=async v=>{const [x,y]=v.split(':').map(i=>data.get('tx',i));if(!x||!y||x._del||y._del)return;const h=how(x,y);if(!h)return;if([x,y].some(r=>recShut('tx',r.id,r)))return toast(t('mLocked'));const [b1,b2]=bankTo(x);
  if(!await ask(h==='dup'?T(`بينحذف الدين المسجّل على ${pn(x.person)} (${mt(x.amount)})، وبيضل التحويل. رصيد ${an(x.from)}: ${b1} ← ${b2}. مطابق لكشف البنك؟`,`Remove the debt on ${pn(x.person)} (${mt(x.amount)}) and keep the transfer. ${an(x.from)}: ${b1} → ${b2}. Does it match the bank?`):T(`${mt(x.amount)} من ${an(x.from)} صاروا ${mt(y.amount)} بـ${an(y.to)}، تحويل واحد عن طريق ${pn(x.person)}. أكمل؟`,`${mt(x.amount)} from ${an(x.from)} became ${mt(y.amount)} in ${an(y.to)}: one transfer. Continue?`),T('نعم، صلّحها','Yes, fix it'),t('cancel')))return;
  if(h==='dup'){const o=dupOps(x,y);return run(pn(x.person)+' · '+mt(x.amount),o.W,o.U)}const [W,U]=joinOps(x,y);return run(pn(x.person)+' · '+mt(x.amount),W,U)};
actions.rxAcct=async v=>{const [a,p]=v.split(':');if(!A(a)||!P(p))return;const o=acctOps(a,p);if(o.stop.length)return data.redraw();
  if(!await ask(T(`${o.n} حركة بتنتقل من «${an(a)}» لصفحة ${pn(p)}. بعدها: ${say(o.after)}. الحساب بيروح للأرشيف، وباقي أرصدتك زي ما هي. الرقم صح؟`,`${o.n} moves go from “${an(a)}” to ${pn(p)}. After: ${say(o.after)}. The account is archived; other balances stay. Is that right?`),T('نعم، صلّحها','Yes, fix it'),t('cancel')))return;delete S.ap[a];return run(pn(p)+': '+say(o.after),o.W,o.U)};
actions.rxGo=a=>{S.a=a;location.hash='#/reports/checks'};
{const o=KINDS.acct.top;KINDS.acct.top=r=>(o?o(r):'')+(!r._arc&&(r.owner||((r.type==='cash'||r.type==='wallet')&&!r.keep&&guess(r)))?`<p class="info np">👤 ${T('هالحساب باسم شخص؟ أحسن تكون حركاته بصفحته.','In a person’s name? Better on their page.')} <button class="btn sm" data-act="rxGo" data-v="${esc(r.id)}">🛠 ${T('شوف التصليح','See the fix')}</button></p>`:'')}
