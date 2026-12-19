/* ليش «فرق الإغلاق» مختلف عن القديم؟ تثبيت الرصيد بيغطّي كل إشي قبله، فحركة ناقصة قبل التثبيت ما بتبيّن بالأرصدة.
   هون منقارن حركات المحل مع نسخة القديم المحفوظة من آخر استيراد، ومنطلّع الحركات اللي عملت الفرق، وبيرجّعها المستخدم بكبسة. */
import * as data from './data.js';
import {moneyText,dateText} from './fields.js';
import {newId} from './crypto.js';
import {lastShop} from './oldmoney.js';
import {prefs} from './prefs.js';
import {recShut} from './money.js';
import {t} from './i18n.js';
import {esc,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=()=>data.list('shop').filter(r=>!r._del&&!r._arc);
let key='',memo=null;
/* نسخة القديم: الملف اللي انرفع هلأ، وإلا اللي محفوظة من آخر استيراد */
export function oldShop(){if(lastShop.s)return lastShop.s;const r=data.list('lgcy').filter(r=>r.name==='shop'&&r.json).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];if(!r)return null;
  const k=r.id+(r.at||'')+r.json.length;if(k!==key){key=k;try{memo=JSON.parse(r.json)}catch{memo=null}}return memo&&Array.isArray(memo.tx)&&Array.isArray(memo.bank)?memo:null}
const KS=['in','out','tr','sal','cap','draw','set'],F=['type','date','box','to','us'],same=(a,b)=>String(a||'')===String(b||'');
/* حركات القديم بشكل الجديد (نفس الاستيراد) */
function wanted(s){
  const by=k=>new Map(data.list(k).filter(r=>r.oid).map(r=>[r.oid,r.id])),B=by('sbox'),E=by('semp'),R=by('scar'),P=by('spart'),c=s.cur||'AED',m=v=>({n:Math.round((+v||0)*100),c}),W=new Map(),TI=new Set(s.tx.map(x=>x.id)),day=d=>String(d||'').slice(0,10),put=(o,r)=>W.set(o,Object.fromEntries(Object.entries({...r,oid:o}).filter(([,v])=>v!==''&&v!=null)));
  for(const b of s.bank)if(b&&+b.v&&!(b.x&&TI.has(b.x)))put('life:sb:'+(b.id||b.d+':'+b.v),{type:+b.v>0?'bkin':'bkout',date:day(b.d),amount:m(Math.abs(b.v)),memo:b.ds||b.n||''});
  for(const x of s.tx)if(x&&x.id&&(+x.a||x.k==='set')){const k=KS.includes(x.k)?x.k:'out',to=x.to&&typeof x.to==='object'?x.to.id||x.to.acc:x.to;
    put('life:st:'+x.id,{type:k,date:day(x.d||x.date),box:B.get('life:sa:'+x.acc),to:B.get('life:sa:'+to),cin:k==='in'?x.c:'',cout:k==='out'?x.c:'',emp:E.get('life:se:'+x.em),car:R.get('life:sc:'+x.car),pt:P.get('life:sp:'+x.pt),amount:m(x.a),us:x.us?1:'',cont:x.ct||'',party:x.pa||'',memo:x.ds||x.desc||x.note||''})}
  return W}
/* تأثير الحركة على صندوق معيّن */
function eff(x,id,C){if(!x)return 0;const a=x.amount?.n||0;if(x.type==='bkin'||x.type==='bkout'){const v=x.type==='bkin'?a:-a;return id===C.bank?v:id===C.cash?-v:0}
  if(x.type==='tr')return (x.to===id?a:0)-(x.box===id?a:0);if(x.box!==id||x.type==='set')return 0;return x.type==='in'||x.type==='cap'?a:-a}
export function diffs(C){
  const s=oldShop();if(!s)return null;const W=wanted(s),H=new Map(),out=[],cl=C.sets[0],id=cl?.x.box,lim=cl?.x.date||'',bef=x=>!!x&&!!cl&&x.type!=='set'&&(x.date||'')<=lim,n=x=>bef(x)?eff(x,id,C):0;
  const add=(why,x,w,fix)=>out.push({why,r:w||x,x,w,d:n(w)-n(x),fix});
  for(const x of live()){if(x.oid&&/^life:s[tb]:/.test(x.oid)){if(H.has(x.oid)){add('dup',x,null,[['shop',x.id,{_del:true}]]);continue}H.set(x.oid,x);if(!W.has(x.oid))add('gone',x,null,[['shop',x.id,{_del:true}]])}else add('mine',x,null,null)}
  const D=new Map();for(const x of [...data.list('shop').filter(r=>r._arc),...data.deleted('shop')])if(x.oid&&!H.has(x.oid))D.set(x.oid,x);
  for(const [o,w] of W){const x=H.get(o);if(!x){const z=D.get(o);add(z?(z._del?'del':'arc'):'miss',null,w,[['shop',z?.id||newId(),{...w,_del:false,_arc:false}]]);continue}
    const p={};for(const f of F)if(!same(x[f],w[f]))p[f]=w[f]??'';if((x.amount?.n||0)!==w.amount.n)p.amount=w.amount;if(Object.keys(p).length)add('chg',x,w,[['shop',x.id,p]])}
  return {L:out,cl,sum:out.reduce((a,o)=>a+o.d,0)}}
const WHY=()=>({dup:T('مكررة بالجديد','Duplicated here'),gone:T('مش موجودة بالقديم','Not in the old site'),mine:T('مضافة بالجديد','Added here'),del:T('محذوفة من الجديد','Deleted here'),arc:T('مؤرشفة بالجديد','Archived here'),miss:T('ناقصة بالجديد','Missing here'),chg:T('متغيّرة عن القديم','Changed here')});
let FX=new Map();
/* بيطلع تحت «عند إنهاء العمل» بس إذا في فرق عن القديم */
export function closeBox(C){
  const R=diffs(C);if(!R||!R.cl)return '';const L=R.L.filter(o=>o.d);if(!L.length)return `<p class="mut">✓ ${T('الحركات اللي قبل الإغلاق مطابقة لآخر نسخة استوردتها من القديم.','Moves before closing match the last imported old copy.')}</p>`;
  const c=R.cl.x.amount?.c||'AED',mm=n=>`<span dir="ltr">${esc(moneyText({n,c}))}</span>`,W=WHY(),can=L.filter(o=>o.fix);FX=new Map(L.map((o,i)=>[String(i),o]));
  const chg=o=>o.why==='chg'?[!same(o.x.date,o.w.date)&&dateText(o.x.date)+' → '+dateText(o.w.date),o.x.amount?.n!==o.w.amount.n&&moneyText(o.x.amount)+' → '+moneyText(o.w.amount),!same(o.x.type,o.w.type)&&t('shKind'),(!same(o.x.box,o.w.box)||!same(o.x.to,o.w.to))&&t('shBox')].filter(Boolean).join(' · '):'';
  return `<div class="info shfx"><p><b>⚠️ ${T('الرقم مختلف عن القديم بسبب هالحركات','These moves make it differ from the old site')} (${L.length})</b><br>${T('بالقديم: اللي طلع من القيود ','Old: computed ')}<b>${mm(R.cl.b0+R.sum)}</b>${T('، وفرق الإغلاق ',', closing difference ')}<b>${mm(R.cl.df-R.sum)}</b></p>
   <div class="tw"><table class="stmt"><thead><tr><th>${t('shDt')}</th><th>${T('شو صار','What')}</th><th>${t('shDesc')}</th><th class="num">${t('shAmt')}</th><th class="num">${T('أثرها','Effect')}</th><th></th></tr></thead><tbody>${L.map((o,i)=>`<tr><td>${esc(o.r.date?dateText(o.r.date):'')}</td><td><b>${W[o.why]}</b>${chg(o)?`<br><small dir="auto">${esc(chg(o))}</small>`:''}</td><td>${esc([o.r.memo,o.r.party].filter(Boolean).join(' · '))}</td><td class="num">${mm(o.r.amount?.n||0)}</td><td class="num">${mm(o.d)}</td><td class="np">${o.fix?`<button class="btn sm" data-act="shFix1" data-v="${i}">↩ ${T('زي القديم','As old')}</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   ${can.length>1?`<p class="np"><button class="btn p" data-act="shFixAll">↩ ${T('رجّعهم كلهم زي القديم','Restore all as old')} (${can.length})</button></p>`:''}</div>`}
/* كل رجعة معها تراجع */
async function fix(O0){const O=O0.filter(o=>!(o.fix||[]).some(([k,id,f])=>recShut(k,id,f)));if(O0.length&&!O.length)return toast(t('mLocked'));const P=O.flatMap(o=>o.fix||[]);if(!P.length)return;const undo=P.map(([k,id,f])=>{const x=data.get(k,id);return [k,id,x?Object.fromEntries(Object.keys(f).map(q=>[q,x[q]??(q[0]==='_'?false:'')])):{_del:true}]});
  if(!await ask(T(`رح ترجع ${O.length} حركة زي ما هي بالقديم. أكمل؟`,`${O.length} moves go back to the old values. Continue?`),T('رجّع','Restore'),t('cancel')))return;
  await data.saveAll(P);toast(T('✓ رجعت زي القديم','✓ Restored'),{label:t('undo'),fn:async()=>{await data.saveAll(undo);data.redraw()}});data.redraw()}
actions.shFix1=v=>{const o=FX.get(v);if(o)return fix([o])};actions.shFixAll=()=>fix([...FX.values()].filter(o=>o.fix));
