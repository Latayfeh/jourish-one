/* رجوع لوقت معيّن: كل سجل تعدّل بعد هالوقت بيرجع لقيمته وقتها. ما بينمسح إشي من سجل التعديلات، فالرجوع نفسه إله تراجع */
import {KINDS,fieldsOf} from './kinds.js';
import * as data from './data.js';
import {Log} from './log.js';
import {titleOf,itemName,isEmpty,moneyText} from './fields.js';
import {valueText} from './records.js';
import {effect} from './money.js';
import {heldKind} from './seclock.js';
import {pick} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,actions,changes,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,J=v=>JSON.stringify(v===undefined||v===null||v===false?'':v),SKIP=new Set(['user','dev','fx']);
const S={t:0,off:new Set(),tok:'',box:false},p2=n=>String(n).padStart(2,'0');
const day=t=>{const d=new Date(t);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())},show=t=>day(t).split('-').reverse().join('/')+' '+hm(t);
const split=k=>{const i=k.indexOf('/');return [k.slice(0,i),k.slice(i+1)]},E=()=>data.engine();
const held=k=>!!KINDS[k]&&(heldKind(k)||KINDS[k].locked?.());
/* [{k,id,f القيم اللي رح ترجع، was القيم هلأ، old السجل وقتها، now السجل هلأ، w شو صار، at آخر تعديل}] */
export function plan(t){
  const out=[];for(const [key,r] of E().log.recs){const [k,id]=split(key);if(SKIP.has(k)||!KINDS[k])continue;const N=r.ops.filter(o=>o.t>t);if(!N.length)continue;
    const L=new Log();for(const o of r.ops)if(o.t<=t)L.add(o);const old=L.get(key),now=data.get(k,id),f={},was={};
    if(!old){if(!now._del){f._del=true;was._del=false}}
    else for(const x of new Set(N.flatMap(o=>Object.keys(o.f))))if(J(old[x])!==J(now[x])){f[x]=old[x]??(x[0]==='_'?false:'');was[x]=now[x]??(x[0]==='_'?false:'')}
    if(Object.keys(f).length)out.push({key,k,id,f,was,old,now,at:Math.max(...N.map(o=>o.t)),w:!old?'new':f._del===false?'del':f._del===true?'back':'edit'})}
  return out.sort((a,b)=>b.at-a.at)}
/* وضع الصناديق: 2 = تبع الصناديق (بيرجع)، 1 = حركة حقيقية لمست كاش (بتطلع بلا إشارة)، 0 = ما إلها علاقة */
const cash=id=>{const a=id&&data.get('acct',id);return !!a&&a.type==='cash'&&!a.owner};
export function boxRel(x){if(x.k==='boxc'||x.k==='cbox')return 2;if(x.k==='acct')return [x.now,x.old].some(a=>a&&a.type==='cash'&&!a.owner)?2:0;if(x.k!=='tx')return 0;
  const R=[x.now,x.old].filter(Boolean),C=R.flatMap(r=>[r.from,r.to]).filter(Boolean);if(!C.some(cash))return 0;return R.some(r=>r.adj||r.bc)||R.every(r=>r.type==='move')&&C.every(cash)?2:1}
const seen=P=>S.box?P.filter(x=>boxRel(x)):P,setOff=()=>{S.off=new Set(S.box?plan(S.t).filter(x=>boxRel(x)!==2).map(x=>x.key):[])};
addEventListener('hashchange',()=>{if(S.box&&!/^#\/settings\/rewind/.test(location.hash))Object.assign(S,{box:false,t:0,off:new Set()})});
const chosen=P=>P.filter(x=>!S.off.has(x.key)&&!held(x.k));
/* أرصدة الحسابات هلأ، وكيف بتصير بعد الرجوع */
export function bals(P){const M=new Map(P.map(x=>[x.key,x])),calc=back=>{const get=k=>{const L=new Map([...data.list(k),...data.deleted(k)].map(r=>[r.id,r]));if(back)for(const x of P)if(x.k===k)L.set(x.id,{...L.get(x.id),...x.f});return [...L.values()].filter(r=>!r._del)},B=new Map();for(const a of get('acct'))B.set(a.id,{a,n:a.open?.n||0});for(const r of get('tx'))for(const [id,n] of effect(r)){const y=B.get(id);if(y)y.n+=n}return B};
  const X=calc(false),Y=calc(true);return [...new Set([...X.keys(),...Y.keys()])].map(id=>({a:(Y.get(id)||X.get(id)).a,x:X.get(id)?.n,y:Y.get(id)?.n})).filter(b=>b.x!==b.y)}
const name=x=>{const r=x.now._del&&x.old?x.old:x.now;try{return x.k==='list'?itemName(r):titleOf(x.k,r)}catch{return x.id}};
const icon=x=>KINDS[x.k].icon||'🗂️',WT={del:['🗑','انحذف، بيرجع','Deleted, will return'],new:['➕','انضاف بعدها، بيروح للمحذوفات','Added later, goes to Deleted'],edit:['✏️','تعدّل، بيرجع زي ما كان','Edited, goes back'],back:['↩','كان محذوف، بيرجع محذوف','Was deleted, will be again']};
const val=(x,f,v)=>{let s;try{s=x.k==='list'?String(v??''):valueText(x.k,f,v)}catch{s=''}s=String(s);return s.length>60?s.slice(0,60)+'…':s};
const diff=x=>x.w!=='edit'?'':Object.keys(x.f).filter(f=>f[0]!=='_'&&KINDS[x.k].sections&&fieldsOf(x.k)[f]).slice(0,4).map(f=>`<div><small>${esc(pick(fieldsOf(x.k)[f].n))}: <del>${esc(val(x,f,x.was[f]))}</del> ← <ins>${esc(val(x,f,x.f[f]))}</ins></small></div>`).join('');
const money=(n,a)=>n===undefined?'—':esc(moneyText({n:Math.round(n),c:a.coin})+' '+a.coin);
function result(P){const C=chosen(P),B=held('acct')||held('tx')?[]:bals(C);
  return `${B.length?`<h2>🏦 ${T('الحسابات بعد الرجوع','Accounts after going back')}</h2><div class="tw"><table class="stmt"><thead><tr><th>${T('الحساب','Account')}</th><th class="num">${T('الرصيد هلأ','Balance now')}</th><th class="num">${T('بيصير','Becomes')}</th></tr></thead><tbody>${B.map(b=>`<tr><td>${esc(titleOf('acct',b.a))}</td><td class="num" dir="ltr">${money(b.x,b.a)}</td><td class="num" dir="ltr"><b>${money(b.y,b.a)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">${T('أرصدة الحسابات ما بتتغيّر.','Account balances do not change.')}</p>`}<p><button class="btn p" data-act="rwGo" ${C.length?'':'disabled'}>↩ ${T(`رجّع المختار (${C.length})`,`Restore the ticked ones (${C.length})`)}</button></p>`}
/* التعديلات الأخيرة مجمّعة حسب وقتها */
function sessions(){const O=[...E().log.ops.values()].filter(o=>!SKIP.has(split(o.k)[0])).sort((a,b)=>b.t-a.t).slice(0,3000),G=[];for(const o of O){const g=G.at(-1);if(g&&g.from-o.t<12e4){g.from=o.t;g.K.add(o.k)}else{if(G.length===12)break;G.push({from:o.t,to:o.t,K:new Set([o.k])})}}return G}
export function rewindBody(tok){
  if(tok&&tok!==S.tok){S.tok=tok;const x=Date.parse(tok);if(x){S.t=x;S.off.clear()}}
  const P=S.t?seen(plan(S.t)):[],LK=P.filter(x=>held(x.k)),lock=[...new Map(LK.map(x=>[heldKind(x.k)||x.k,[heldKind(x.k),pick(KINDS[x.k].one)]])).values()],W=P.filter(x=>!held(x.k));
  return `${S.box?`<div class="info" data-op="1"><p>💵 ${T('هون بترجع الصناديق بس: عملاتها وجردها وتصليحاتها، حتى المؤرشف. باقي شغلك ما بينلمس، والموقع بيضل بشكله الجديد.','Only the cash boxes go back: currencies, counts and corrections, archived ones too. Nothing else is touched.')}</p>${P.some(x=>boxRel(x)===1)?`<p>⚠ ${T('الحركات اللي بلا إشارة صرف أو قبض أو سحب حقيقي من الكاش. بتضل مسجّلة إلا إذا علّمت عليها.','Unticked entries are real spending, income or withdrawals. They stay unless you tick them.')}</p>`:''}<p><button class="btn sm" data-act="rwFull">${T('اعرض كل التعديلات','Show all changes')}</button></p></div>`:''}<section class="panel" data-op="1"><h2>🕘 ${T('لأي وقت بدك ترجع؟','Go back to when?')}</h2><div class="row start"><label class="fld"><span>${T('التاريخ','Date')}</span><input type="date" id="rwD" value="${S.t?day(S.t):day(Date.now())}"></label><label class="fld"><span>${T('الساعة','Time')}</span><input type="time" id="rwH" value="${S.t?hm(S.t):hm(Date.now())}"></label><button class="btn p" data-act="rwSet">🔍 ${T('شو تغيّر بعدها؟','What changed since?')}</button></div>
   <div class="row start np">${[[1,'قبل ساعة','1 hour ago'],[2,'قبل ساعتين','2 hours ago'],[3,'قبل 3 ساعات','3 hours ago'],['day','بداية اليوم','Start of today']].map(([v,a,e])=>`<button class="btn sm" data-act="rwAgo" data-v="${v}">${T(a,e)}</button>`).join('')}</div>
   <details open><summary>${T('أو اختار من آخر التعديلات','Or pick from recent changes')}</summary><ul class="plain cl">${sessions().map(g=>`<li><span dir="ltr">${esc(show(g.from))}</span> <span class="mut">${T(`${g.K.size} سجل`,`${g.K.size} records`)}</span> <button class="btn sm" data-act="rwAt" data-v="${g.from-1}">↩ ${T('لقبل هاي التعديلات','Before these')}</button></li>`).join('')}</ul></details></section>
  ${!S.t?'':`<section class="panel" data-op="1" id="rwL"><h2>📋 ${T('اللي تغيّر بعد','Changed after')} <bdi dir="ltr">${esc(show(S.t))}</bdi></h2>${lock.length?`<p class="info">🔒 ${T('في تعديلات بأقسام مقفولة، افتحها أول حتى تطلع: ','Changes in locked sections; open them first: ')}${lock.map(([h,n])=>h?`<a class="btn sm" href="#/${esc(h)}">🔓 ${esc(n)}</a>`:esc(n)).join(' ')}</p>`:''}${W.length?`<div id="rwR">${result(P)}</div><p class="mut">${T('شيل الإشارة عن أي إشي بدك يضل زي ما هو هلأ.','Untick anything you want to keep as it is now.')}</p><div class="row start np"><button class="btn sm" data-act="rwAll" data-v="1">☑ ${T('الكل','All')}</button><button class="btn sm" data-act="rwAll" data-v="">☐ ${T('ولا واحد','None')}</button></div>
   <ul class="tyl">${W.slice(0,400).map(x=>`<li><label class="tyn"><input type="checkbox" class="ck" data-change="rwCk" data-k="${esc(x.key)}" ${S.off.has(x.key)?'':'checked'}><span><b>${icon(x)} ${esc(name(x))}</b>${diff(x)}</span></label><span class="mut">${WT[x.w][0]} ${T(WT[x.w][1],WT[x.w][2])}<br><small dir="ltr">${esc(show(x.at))}</small></span></li>`).join('')}</ul>${W.length>400?`<p class="mut">+${W.length-400}</p>`:''}`:LK.length?'':`<p>✅ ${T('ما في إشي تغيّر بعد هالوقت.','Nothing changed after that time.')}</p>`}</section>`}`}
/* النتيجة بتطلع قدام المستخدم، مش تحت الشاشة */
const setT=t=>{S.t=t;setOff();data.redraw();const d=$('#rwD'),h=$('#rwH');if(d)d.value=day(t);if(h)h.value=hm(t);$('#rwL')?.scrollIntoView({block:'start'})};
actions.rwAgo=v=>setT(v==='day'?new Date(new Date().setHours(0,0,0,0)).getTime():Date.now()-v*36e5);
actions.rwSet=()=>{const t=new Date($('#rwD').value+'T'+($('#rwH').value||'00:00')).getTime();if(!t)return toast(T('اكتب التاريخ والساعة','Enter date and time'));if(t>Date.now()+6e4)return toast(T('هالوقت لسا ما إجا. تأكد من الصبح والمسا (ص/م)','That time is in the future. Check AM/PM'));setT(t)};
actions.rwAt=v=>setT(+v);
/* من صفحة الصناديق: بداية اليوم، والمعلّم تبع الصناديق بس */
actions.rwBox=()=>{S.t=new Date(new Date().setHours(0,0,0,0)).getTime();S.box=true;setOff();location.hash='#/settings/rewind'};
actions.rwFull=()=>{S.box=false;data.redraw()};
actions.rwAll=v=>{for(const x of seen(plan(S.t)))v?S.off.delete(x.key):S.off.add(x.key);data.redraw()};
changes.rwCk=i=>{i.checked?S.off.delete(i.dataset.k):S.off.add(i.dataset.k);$('#rwR').innerHTML=result(plan(S.t))};
actions.rwGo=async()=>{const C=chosen(plan(S.t));if(!C.length)return;if(!await ask(T(`رح يرجع ${C.length} سجل زي ما كان بتاريخ ${show(S.t)}. أكمل؟`,`Restore ${C.length} records to how they were at ${show(S.t)}?`),T('نعم، رجّعهم','Yes, restore'),T('لأ','No')))return;
  try{await data.saveAll(C.map(x=>[x.k,x.id,x.f]))}catch(e){console.error(e);return toast(T('ما انحفظ، جرّب مرة ثانية','Not saved, try again'))}
  data.redraw(true);toast(T(`✓ رجع ${C.length} سجل`,`✓ Restored ${C.length}`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(C.map(x=>[x.k,x.id,x.was]));data.redraw(true)}})};
