/* فحص بعد الاستيراد أكثر من مرة: سجلات مكررة بكل الأقسام، وروابط لشي محذوف.
   «مؤكد» = نفس رقم القديم ونفس المحتوى. «للمراجعة» = نفس المحتوى بس من موقعين، أو واحد منهم بلا رقم قديم.
   حركتين متشابهات من نفس الموقع القديم غالباً صح (دفعتين بنفس اليوم)، فما منعدّهم مكرر. ولا شي بينحذف لحاله. */
import {KINDS,fieldsOf} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,moneyText} from './fields.js';
import {isShut} from './money.js';
import {prefs} from './prefs.js';
import {pick,t} from './i18n.js';
import {esc,norm,actions,toast,ask} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
/* الأشخاص والحسابات إلهم صفحة التنظيف، وسطور الكشوف بتتكرر بشكل طبيعي */
const SKIP=new Set(['person','acct','user','dev','list','fx','logo','lgcy','mat','vbill','mtot','est','jd','test']);
const kinds=()=>Object.keys(KINDS).filter(k=>!SKIP.has(k)&&KINDS[k].sections);
const mk=m=>m?.n?m.n+m.c:'';
const KEY={
  tx:r=>r.date&&r.amount?.n?[r.type,r.date,mk(r.amount),r.from||'',r.to||'',r.person||'',r.dir||''].join('|'):'',
  prop:r=>r.name?norm(r.name)+'|'+(r.country||'')+'|'+norm(r.location||''):'',
  lease:r=>r.prop&&r.tenant?[r.prop,r.tenant,norm(r.unit||''),r.start||''].join('|'):'',
  doc:r=>r.num?[r.person||'',r.type||'',r.country||'',norm(String(r.num))].join('|'):'',
  rentp:r=>r.lease&&r.amount?.n?[r.lease,r.date,mk(r.amount)].join('|'):''};
const full=(k,r)=>{const L=Object.keys(fieldsOf(k)).filter(f=>f!=='files').sort().map(f=>[f,r[f]]).filter(([,v])=>v!==undefined&&v!==''&&v!==false&&v!==null&&!(Array.isArray(v)&&!v.length));return L.length>1?JSON.stringify(L):''};
const keyOf=(k,r)=>KEY[k]?KEY[k](r):full(k,r),site=r=>r.oid?String(r.oid).split(':')[0]:'',no=(a,b)=>(a.notDup||[]).includes(b.id)||(b.notDup||[]).includes(a.id);
/* [{k,keep,gone,sure}] */
export function dups(){
  const out=[],U=data.uses(),rank=(a,b)=>(b.oid?1:0)-(a.oid?1:0)||(U.get(b.id)||0)-(U.get(a.id)||0)||String(a.id).localeCompare(String(b.id));
  for(const k of kinds()){const M=new Map();for(const r of data.list(k)){if(r._arc)continue;const q=keyOf(k,r);if(q)(M.get(q)||M.set(q,[]).get(q)).push(r)}
    for(const G of M.values()){if(G.length<2)continue;G.sort(rank);const kept=[];for(const r of G){const a=kept.find(x=>!no(x,r)&&(x.oid&&r.oid?x.oid===r.oid||site(x)!==site(r):true));if(a)out.push({k,keep:a,gone:r,sure:!!a.oid&&a.oid===r.oid&&full(k,a)===full(k,r)});else kept.push(r)}}}
  return out}
/* روابط لشي محذوف أو مش موجود. إذا المحذوف اندمج بغيره منعرف وين لازم يأشّر */
const OF={person:()=>'person',acct:()=>'acct',rec:f=>f.of};
function into(c,id){for(let i=0;i<9&&id;i++){const r=data.get(c,id);if(!r)return '';if(!r._del)return id;id=r.mergedInto}return ''}
export function broken(){const out=[];for(const k in KINDS){if(!KINDS[k].sections)continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>OF[f.t]);if(!F.length)continue;
  for(const r of data.list(k)){if(r._arc)continue;for(const [f,d] of F){const c=OF[d.t](d);if(!r[f]||typeof r[f]!=='string'||!KINDS[c])continue;const x=data.get(c,r[f]);if(!x||x._del)out.push({k,r,f,c,to:into(c,r[f])})}}}return out}
let D=[],BR=[];
const info=(k,r)=>[r.date&&dateText(r.date),r.amount?.n&&moneyText(r.amount)+' '+r.amount.c,r.memo&&String(r.memo).slice(0,70)].filter(Boolean).join(' · ')||titleOf(k,r),src=r=>({home:T('الموقع الرسمي','Old main site'),life:T('الحبايل','Old Life site')})[site(r)]||T('مكتوب هون أو بلا رقم قديم','Entered here or without an old number');
const row=(d,i)=>`<li class="dpg"><div><a href="${KINDS[d.k].home}/${esc(d.keep.id)}">${KINDS[d.k].icon} ${esc(info(d.k,d.keep))}</a> <small class="mut">${esc(src(d.keep))} · ${T('بيضل','stays')}</small></div><div><a href="${KINDS[d.k].home}/${esc(d.gone.id)}">${KINDS[d.k].icon} ${esc(info(d.k,d.gone))}</a> <small class="mut">${esc(src(d.gone))}</small></div><div class="row start"><button class="btn sm" data-act="dpDel" data-v="${i}">🗑 ${T('احذف الثاني','Delete the second')}</button><button class="btn sm" data-act="dpNo" data-v="${i}">↔ ${T('مش مكرر','Not a duplicate')}</button></div></li>`;
export function dupsBody(){
  D=dups();BR=broken();const S=D.map((d,i)=>[d,i]),A=S.filter(([d])=>d.sure),B=S.filter(([d])=>!d.sure),by=new Map();for(const d of D)by.set(d.k,(by.get(d.k)||0)+1);const fixable=BR.filter(b=>b.to).length;
  const part=(h,L,note,btn='')=>L.length?`<h3>${h} (${L.length})</h3><p class="mut">${note}</p>${btn}<details ${L.length<9?'open':''}><summary>${T('اعرضهم','Show')}</summary><ul class="plain">${L.slice(0,200).map(([d,i])=>row(d,i)).join('')}</ul>${L.length>200?`<p class="mut">+${L.length-200}</p>`:''}</details>`:'';
  return `<section class="panel" data-op="1" id="dups"><h2>🧬 ${T('فحص بعد الاستيراد','Check after importing')}</h2>${D.length?`<p>${[...by].map(([k,n])=>`<span class="chip">${KINDS[k].icon} ${esc(pick(KINDS[k].one))} ${n}</span>`).join(' ')}</p>`:`<p>✅ ${T('ما في سجلات مكررة من الاستيراد.','No duplicates from importing.')}</p>`}
  ${part('⛔ '+T('مكرر مؤكد','Certain duplicates'),A,T('نفس الرقم بالقديم ونفس المحتوى، يعني دخل مرتين.','Same old number and same content.'),`<p><button class="btn p" data-act="dpAll">🧹 ${T('نظّف المؤكد كله','Clean all certain ones')} (${A.length})</button></p>`)}
  ${part('⚠️ '+T('للمراجعة','To review'),B,T('نفس المحتوى، بس واحد من الرسمي والثاني من الحبايل، أو واحد مكتوب بالإيد. شوفهم واحد واحد.','Same content from two sources. Check one by one.'))}
  ${BR.length?`<h3>🔗 ${T('روابط لشي محذوف','Links to deleted records')} (${BR.length})</h3>${fixable?`<p><button class="btn" data-act="dpLinks">🔧 ${T('صلّح اللي معروف وين راح','Repair the known ones')} (${fixable})</button></p>`:''}<details><summary>${T('اعرضهم','Show')}</summary><ul class="plain ck">${BR.slice(0,200).map(b=>`<li><a href="${KINDS[b.k].home}/${esc(b.r.id)}/edit">✏️ ${KINDS[b.k].icon} ${esc(info(b.k,b.r))}</a> — ${esc(pick(fieldsOf(b.k)[b.f].n))}${b.to?' → '+esc(titleOf(b.c,data.get(b.c,b.to))):''}</li>`).join('')}</ul></details>`:`<p>✅ ${T('كل الروابط سليمة.','All links are fine.')}</p>`}
  <p class="np"><a class="btn" href="#/settings/clean">👥 ${T('أشخاص وحسابات مكررة','Duplicate people and accounts')}</a></p></section>`}
/* اللي بيأشّر على المكرر بيصير يأشّر على اللي بيضل، والفاضي والمرفقات بينتقلوا */
async function clean(L){
  const W=[],UN=[],put=(k,id,p)=>{const x=data.get(k,id);W.push([k,id,p]);UN.unshift([k,id,Object.fromEntries(Object.keys(p).map(f=>[f,x[f]??(f[0]==='_'?false:Array.isArray(p[f])?[]:'')]))])};
  const ok=L.filter(d=>!(d.k==='tx'&&isShut(d.gone.date))),shut=L.length-ok.length,to=new Map(ok.map(d=>[d.k+'/'+d.gone.id,d.keep.id]));
  for(const k in KINDS){if(!KINDS[k].sections)continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='rec');if(F.length)for(const r of data.list(k)){const p={};for(const [f,d] of F){const n=r[f]&&to.get(d.of+'/'+r[f]);if(n)p[f]=n}if(Object.keys(p).length)put(k,r.id,p)}}
  const K=new Map();for(const d of ok){const q=d.k+'/'+d.keep.id,c=K.get(q)||K.set(q,{k:d.k,r:{...d.keep},p:{}}).get(q);for(const f of [...Object.keys(fieldsOf(d.k)),'oid','pbuy'])if(f!=='files'&&(c.r[f]===undefined||c.r[f]==='')&&d.gone[f]!==undefined&&d.gone[f]!=='')c.r[f]=c.p[f]=d.gone[f];
    if(d.gone.files?.length){const H=c.r.files||[],N=d.gone.files.filter(x=>!H.some(y=>y.i===x.i));if(N.length)c.r.files=c.p.files=[...H,...N]}}
  for(const c of K.values())if(Object.keys(c.p).length)put(c.k,c.r.id,c.p);for(const d of ok)put(d.k,d.gone.id,{_del:true,mergedInto:d.keep.id});
  if(W.length)await data.saveAll(W);
  toast((ok.length?T(`✓ انحذف ${ok.length} مكرر. بتلاقيهم بالمحذوفات`,`✓ ${ok.length} removed`):'')+(shut?' '+T(`${shut} بشهر مقفول، افتح الشهر أول`,`${shut} in a closed month`):''),ok.length?{label:t('undo'),fn:async()=>{await data.saveAll(UN);data.redraw()}}:undefined);data.redraw()}
actions.dpAll=async()=>{const L=D.filter(d=>d.sure);if(L.length&&await ask(T(`رح ينحذف ${L.length} سجل مكرر، وبيضل واحد من كل شي. بينتقلوا للمحذوفات وفي تراجع. أكمل؟`,`${L.length} duplicates go to Deleted; one of each stays. Continue?`),T('نظّف','Clean'),t('cancel')))return clean(L)};
actions.dpDel=v=>D[+v]&&clean([D[+v]]);
actions.dpNo=async v=>{const d=D[+v];if(!d)return;await data.save(d.k,d.gone.id,{notDup:[...new Set([...(d.gone.notDup||[]),d.keep.id])]});data.redraw()};
actions.dpLinks=async()=>{const W=BR.filter(b=>b.to).map(b=>[b.k,b.r.id,{[b.f]:b.to}]);if(!W.length)return;await data.saveAll(W);toast(T(`✓ تصلّح ${W.length} رابط`,`✓ ${W.length} links repaired`));data.redraw()};
