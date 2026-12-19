/* رصيد المعلم والمورّد بكل الصفحات من مكان واحد.
   المورّد اللي إله كشف PDF مستورد: رصيده من آخر كشف، وفوقه أي سطر انكتب بعد آخر تاريخ بالكشف. غيره: من سطور كشفه.
   المرتجع بينقص من «إله» وما بينحسب دفعة. وهون كمان: نفس المورّد باسمين، والدفعات اللي عندك ومش بكشفه. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,titleOf,dateText} from './fields.js';
import {matLedger,lastOf} from './matui.js';
import {merge} from './clean.js';
import {prefs} from './prefs.js';
import {recShut} from './money.js';
import {t} from './i18n.js';
import {esc,norm,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),C='ILS',mm=n=>moneyText({n:Math.round(n),c:C})+' ₪';
/* إله / دفعتله لسطر واحد */
export const vo=x=>(x.owed?.n||0)-(x.ret?x.paid?.n||0:0),vd=x=>x.ret?0:x.paid?.n||0;
export function supOf(p){
  const o=lastOf(p);if(!o?.bal)return null;const M=matLedger(p),S={inv:0,pay:0,ret:0,rcv:0};let last='';for(const r of M.rows){S[r.ty||'inv']+=r.amount?.n||0;if((r.date||'')>last)last=r.date}
  if(!M.rows.length)return null;const A=live('vbill').filter(x=>x.who===p&&(x.date||'')>last);
  return {o:(M.open?.n||0)+S.inv+S.pay-S.ret+A.reduce((n,x)=>n+vo(x),0),d:S.rcv+A.reduce((n,x)=>n+vd(x),0),ret:S.ret,last,after:A.length,from:M.open?.date||''}}
/* [{w,o,d,l,st}] الأكبر باقي أول */
export function supBals(){
  const M=new Map();for(const x of live('vbill')){const v=M.get(x.who)||M.set(x.who,{o:0,d:0}).get(x.who);if(!x.owed||x.owed.c===C)v.o+=x.owed?.n||0;if(x.paid?.c===C){if(x.ret)v.o-=x.paid.n;else v.d+=x.paid.n}}
  for(const w of new Set(live('mtot').map(x=>x.who)))if(w&&data.get('person',w)&&!data.get('person',w)._del){const s=supOf(w);if(s)M.set(w,{o:s.o,d:s.d,st:s})}
  return [...M].map(([w,v])=>({w,...v,l:v.o-v.d})).sort((a,b)=>b.l-a.l)}
export const stNote=s=>s?`<small class="mut">📄 ${T('من كشفه لحد','From statement to')} ${esc(dateText(s.last))}${s.ret?` · ${T('مرتجع','returns')} ${esc(mm(s.ret))}`:''}${s.after?` · +${s.after}`:''}</small>`:'';
/* ---- نفس المورّد باسمين ---- */
const key=p=>norm(titleOf('person',p)).split(/[\s\-–—_.،,]+/).map(w=>w.replace(/^ال(?=..)/,'')).filter(Boolean).sort().join(' ');
export function twoNames(){
  const G=new Map(),U=data.uses(),ids=new Set(['vbill','mat','mtot','deal','cost'].flatMap(k=>live(k).map(r=>r.who)).filter(Boolean));
  for(const id of ids){const p=data.get('person',id);if(!p||p._del)continue;const k=key(p);if(k)(G.get(k)||G.set(k,[]).get(k)).push(p)}
  return [...G.values()].map(L=>L.sort((a,b)=>(U.get(b.id)||0)-(U.get(a.id)||0))).flatMap(([a,...R])=>R.filter(b=>!(a.notDup||[]).includes(b.id)&&!(b.notDup||[]).includes(a.id)).map(b=>[a,b]))}
/* ---- دفعات مسجّلة عندك ومش بكشف المورّد: غالباً مرتجع ---- */
const days=(a,b)=>Math.abs(Date.parse(a||0)-Date.parse(b||0))/864e5,near=(a,b)=>Math.abs((a?.n||0)-(b?.n||0))<=100,RX=/مرتجع|مردود|إرجاع|ارجاع|رجّع|return/i;
export const odd=p=>matched(p).left;
/* left: مش بالكشف · diff: نفس الدفعة بس المبلغ مختلف شوي (فرق صرف) */
export function matched(p){
  const s=supOf(p);if(!s)return {left:[],diff:[]};const M=matLedger(p).rows,used=new Set(),L=live('vbill').filter(x=>x.who===p&&x.paid?.n&&!x.ret&&(x.date||'')<=s.last&&(!s.from||(x.date||'')>=s.from)),left=[],diff=[];
  for(const x of L){const r=M.filter(r=>r.ty==='rcv'&&!used.has(r.id)&&near(r.amount,x.paid)&&days(r.date,x.date)<=45).sort((a,b)=>days(a.date,x.date)-days(b.date,x.date))[0];if(r&&!RX.test(x.memo||''))used.add(r.id);else left.push(x)}
  const free=()=>M.filter(r=>r.ty==='rcv'&&!used.has(r.id)&&r.amount?.n),drop=A=>A.forEach(x=>left.splice(left.indexOf(x),1)),pays=()=>left.filter(x=>!RX.test(x.memo||''));
  /* دفعتين أو ثلاثة قراب من بعض = سند واحد بالكشف */
  for(const r of free()){const A=pays().filter(x=>days(x.date,r.date)<=7&&x.paid.n<r.amount.n),ok=L=>Math.abs(L.reduce((n,x)=>n+x.paid.n,0)-r.amount.n)<=100;let hit=null;
    for(let i=0;i<A.length&&!hit;i++)for(let j=i+1;j<A.length&&!hit;j++){if(ok([A[i],A[j]]))hit=[A[i],A[j]];else for(let k=j+1;k<A.length&&!hit;k++)if(ok([A[i],A[j],A[k]]))hit=[A[i],A[j],A[k]]}
    if(hit){used.add(r.id);drop(hit)}}
  for(const x of pays()){const r=free().filter(r=>days(r.date,x.date)<=10&&Math.abs(r.amount.n-x.paid.n)<=x.paid.n*.02).sort((a,b)=>Math.abs(a.amount.n-x.paid.n)-Math.abs(b.amount.n-x.paid.n))[0];if(r){used.add(r.id);drop([x]);diff.push({x,r,d:r.amount.n-x.paid.n})}}
  return {diff,left:left.map(x=>{const r=M.find(r=>r.ty==='ret'&&!used.has(r.id)&&near(r.amount,x.paid)&&days(r.date,x.date)<=45);if(r)used.add(r.id);return {x,sure:!!r||RX.test(x.memo||'')}})}}
export function fixBox(){
  const N=twoNames(),H=[...new Set(live('mtot').map(x=>x.who))].filter(w=>w&&data.get('person',w)&&!data.get('person',w)._del).map(w=>{const m=matched(w);return {w,L:m.left,D:m.diff}}).filter(x=>x.L.length||x.D.length);if(!N.length&&!H.length)return '';
  return `<section class="panel warnbox" data-op="1" id="supfix"><h2>🔧 ${T('لازم تتأكد','To check')}</h2>${N.map(([a,b])=>`<div class="row sp"><span>👥 <b>${esc(titleOf('person',a))}</b> ${T('و','and')} <b>${esc(titleOf('person',b))}</b> — ${T('نفس المورّد باسمين؟','one supplier under two names?')}</span><span class="row"><button class="btn sm p" data-act="spJoin" data-v="${esc(a.id+'/'+b.id)}">🔗 ${T('نفس الشخص، ادمجهم','Same, merge')}</button><button class="btn sm" data-act="clDiff" data-v="${esc(a.id+':'+b.id)}">↔ ${t('clDiff')}</button></span></div>`).join('')}
  ${H.map(({w,L,D})=>{const sure=L.filter(o=>o.sure),sum=A=>A.reduce((n,o)=>n+o.x.paid.n,0);const dif=D.length?`<h3>≠ ${esc(titleOf('person',data.get('person',w)))}: ${T('نفس الدفعة، بس المبلغ عنده مختلف','Same payment, different amount')} (${D.length}) · <bdi>${esc(mm(D.reduce((n,o)=>n+o.d,0)))}</bdi></h3><ul class="plain">${D.map(({x,r,d})=>`<li><a href="${KINDS.vbill.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · ${T('عندك','Yours')} <bdi>${esc(mm(x.paid.n))}</bdi> · ${T('بكشفه','Theirs')} <bdi>${esc(mm(r.amount.n))}</bdi> · <b class="${d<0?'neg':'pos'}"><bdi>${d>0?'+':''}${esc(mm(d))}</bdi></b>${x.memo?` · <small class="mut">${esc(x.memo)}</small>`:''}</li>`).join('')}</ul>`:'';if(!L.length)return dif;return dif+`<h3>↩️ ${esc(titleOf('person',data.get('person',w)))}: ${T('دفعات عندك ومش بكشفه','Payments not in the statement')} (${L.length}) · <bdi>${esc(mm(sum(L)))}</bdi></h3><p class="mut">${T('إذا هي مواد رجعت، اكبس «مرتجع»، وبتنقص من اللي إله بدل ما تنحسب دفعة.','If these are returned goods, mark them as returns.')}</p>${sure.length>1?`<p><button class="btn p" data-act="spRetAll" data-v="${esc(w)}">↩️ ${T('خلّي المعلّمين كلهم مرتجع','Mark all ticked as returns')} (${sure.length}) · <bdi>${esc(mm(sum(sure)))}</bdi></button></p>`:''}<ul class="plain">${L.map(({x,sure})=>`<li class="row sp"><span>${sure?'✓ ':''}<a href="${KINDS.vbill.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · <bdi>${esc(mm(x.paid.n))}</bdi>${x.memo?` · <small class="mut">${esc(x.memo)}</small>`:''}${live('cost').some(c=>c.who===w&&near(c.amount,x.paid)&&days(c.date,x.date)<=10)?` · <small class="late">${T('مسجّلة كمان بمصاريف البناء','also in building costs')}</small>`:''}</span><button class="btn sm" data-act="spRet" data-v="${esc(x.id)}">↩️ ${T('مرتجع','Return')}</button></li>`).join('')}</ul>`}).join('')}</section>`}
const undo=(W,m)=>toast(m,{label:t('undo'),fn:async()=>{await data.saveAll(W);data.redraw()}});
async function rets(L0){const L=L0.filter(x=>!recShut('vbill',x.id));if(L0.length&&!L.length)return toast(t('mLocked'));if(!L.length)return;await data.saveAll(L.map(x=>['vbill',x.id,{ret:true}]));undo(L.map(x=>['vbill',x.id,{ret:false}]),T(`✓ ${L.length} صاروا مرتجع`,`✓ ${L.length} marked as returns`));data.redraw()}
actions.spRet=v=>rets([data.get('vbill',v)]);actions.spRetAll=v=>rets(odd(v).filter(o=>o.sure).map(o=>o.x));
/* سطر الكشف الموجود عند الاثنين بيضل مرة وحدة */
const part=r=>String(r.oid||'').startsWith('home:mi:')?r.oid.split(':').slice(2,-1).join(':'):'';
actions.spJoin=async v=>{const [a,b]=v.split('/'),A=data.get('person',a),B=data.get('person',b);if(!A||!B||!await ask(T(`«${titleOf('person',B)}» رح يندمج بـ«${titleOf('person',A)}»، وكل فواتيره ودفعاته بتنتقل إله. أكمل؟`,`Merge "${titleOf('person',B)}" into "${titleOf('person',A)}"?`),T('ادمجهم','Merge'),t('cancel')))return;toast(T('⏳ عم ندمجهم…','⏳ Merging…'));try{
  const have=new Map(live('mat').filter(r=>r.who===a&&part(r)).map(r=>[part(r),r])),X=live('mat').filter(r=>r.who===b&&have.has(part(r))).map(r=>{const h=have.get(part(r));return (r.items||'').length>(h.items||'').length?h:r});if(X.length)await data.saveAll(X.map(r=>['mat',r.id,{_del:true}]));
  const U=await merge(a,b);undo([...U,...X.map(r=>['mat',r.id,{_del:false}])],T('✓ صاروا شخص واحد','✓ Merged'));data.redraw()}catch(e){console.warn('join',e);toast(T('⛔ ما زبط الدمج: ','⛔ Merge failed: ')+(e?.message||e))}};
/* صفحة المعلمين بتنادي fixBox من build.js */
{const o=KINDS.mat.head;KINDS.mat.head=(...x)=>fixBox()+(o?o(...x):'')}
