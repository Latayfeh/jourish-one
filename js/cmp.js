/* مقارنة القديم بالجديد: الشاشات القديمة والقوائم الجديدة كل وحدة إلها نسخة بيانات لحالها، وهون بنشوف الفرق سجل بسجل.
   الترجمة من القديم هي نفسها تبعت الاستيراد (oldsite/oldmoney/moneyplan)، فاللي بيطلع فرق هو فرق حقيقي مش اختلاف كتابة.
   win=new: الجديدة هي اللي بتضل، فبنجيب الناقص وبنختار الصح. win=old: القديمة بتضل، فبنبيّن بس اللي انكتب بالجديدة ومش فيها. */
import * as data from './data.js';
import {KINDS,fieldsOf} from './kinds.js';
import {titleOf,showField} from './fields.js';
import {oldRows} from './oldsite.js';
import {planHold} from './moneyplan.js';
import {lastShop,lastSafe} from './oldmoney.js';
import {S as LS,loadS} from './lg_shim.js';
import {lgHas} from './lg.js';
import {lockGate} from './seclock.js';
import {t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {norm,esc,actions,ask,toast} from './ui.js';
import {editBack} from './form.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
/* [نوع السجل، أيقونة، اسم، مجموعة، قسم، مفتاح القديم، مين بيضل] */
const SEC=[['doc','🪪',['الوثائق','Documents'],'docs','papers','docs','new'],['car','🚗',['سياراتك','Your cars'],'property','cars','cars','new'],['cexp','🔧',['مصاريف السيارات','Car expenses'],'property','carx','cars','new'],['scar','🏪',['سيارات المحل','Shop cars'],'shop','cars','shop','new'],
 ['hland','🗺️',['أراضي الإرث','Inherited land'],'property','hlands','her','old'],['hdeed','📜',['الحجج','Deeds'],'property','hdeeds','her','old'],['heir','👪',['أفراد القسمة','Family in division'],'property','heirs','her','old'],['will','🖋️',['الوصية','Will'],'docs','will','will','old']];
const ROW={docs:'doc',cars:'car',carx:'cexp',scar:'scar',hland:'hland',hdeed:'hdeed',heir:'heir',will:'will'},NOPE=new Set(['oid','oids','_arc']);
let cur='doc',rows=null,key=null,busy=false;
/* القرار «خلّي الجديد» بينحفظ ببصمة القيمة القديمة، فإذا تغيّرت القديمة بيرجع السؤال */
export const hash=v=>{let h=5381;for(const c of JSON.stringify(v))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const okRec=()=>data.list('lgcy').filter(r=>r.name==='o:cmpOk').sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];
export const okMap=()=>{try{return JSON.parse(okRec()?.json||'{}')||{}}catch{return {}}};
export const okPut=(M)=>['lgcy',okRec()?.id||'lg-o_cmpOk',{name:'o:cmpOk',json:JSON.stringify({...okMap(),...M}),at:new Date().toISOString(),_del:false}];
const no=v=>v==null||v===''||(Array.isArray(v)&&!v.length);
const flat=v=>typeof v==='object'?JSON.stringify([v.n,v.c]):norm(String(v));
const same=(a,b)=>flat(a)===flat(b);
/* انكتبت بإيد بالموقع الجديد؟ (آخر كتابة للخانة مش هي اللي أنشأت السجل) */
const typed=(k,id,f)=>{const H=data.history(k,id).filter(o=>o.f),L=H.filter(o=>f in o.f);return L.length>0&&L[L.length-1]!==H[0]};
function read(){loadS();const k=['docs','cars','her','will','shop','people','tree','reg','mort'].map(x=>LS[x]);if(key&&k.every((x,i)=>x===key[i]))return rows;key=k;
  const sh=lastShop.s,sf=lastSafe.s;try{const sub={people:LS.people,tree:LS.tree,reg:LS.reg,mort:LS.mort,docs:LS.docs,cars:LS.cars,her:LS.her,will:LS.will,shop:LS.shop&&{cur:LS.shop.cur,cars:LS.shop.cars,cont:LS.shop.cont},settings:{}};rows=oldRows(sub,'life').filter(r=>ROW[r.k])}finally{lastShop.s=sh;lastSafe.s=sf}return rows}
export function compare(){
  const R=read(),names=new Map(),byOid=new Map(),C=[];
  for(const p of data.list('person')){const n=norm(p.name);(names.get(n)||names.set(n,[]).get(n)).push(p.id);for(const o of [p.oid,...(p.oids||[])])if(o)byOid.set(o,p.id)}
  const pid=n=>{const L=names.get(norm(n))||[];return L.length===1?{id:L[0]}:{}};
  planHold({rows:R,ch:{},extra:{},cmp:C},{line:(r,title)=>({key:r.key,k:r.k,id:r.id,title,msgs:[],v:{}}),say:()=>{},put:()=>{},A:new Map(),pid,rowOid:byOid});
  const OK=okMap(),out=Object.fromEntries(SEC.map(s=>[s[0],{old:0,same:0,miss:[],gone:[],off:[],fill:[],diff:[],only:[]}]));
  const gone=Object.fromEntries(SEC.map(([k])=>[k,new Map(data.deleted(k).flatMap(r=>[r.oid,...(r.oids||[])].filter(Boolean).map(o=>[o,r.id])))])),seen=Object.fromEntries(SEC.map(([k])=>[k,new Set()]));
  for(const c of C){const g=out[c.kind];if(!g||c.kind==='cexp'&&!data.get('car',c.rec.car))continue;g.old++;const oid=c.v.oid,F=fieldsOf(c.kind);c.k=c.kind+'|'+oid;
    if(!c.e){if(OK[c.k])g.off.push(c);else if(gone[c.kind].has(oid)){c.was=gone[c.kind].get(oid);g.gone.push(c)}else g.miss.push(c);continue}
    seen[c.kind].add(c.e.id);if(OK[c.k]){g.off.push(c);continue}c.gap={};c.dif=[];
    for(const f in c.rec){const a=c.rec[f],b=c.e[f];if(NOPE.has(f)||!F[f]||no(a))continue;
      if(no(b)){if(OK[c.k+'|'+f]!==hash(a))c.gap[f]=a}
      else if(!same(a,b)&&!(c.kind==='car'&&(f==='status'&&a==='use'||f==='country'&&!c.v.cc))&&OK[c.k+'|'+f]!==hash(a))c.dif.push(f)}
    const n=Object.keys(c.gap).length;if(n)g.fill.push(c);if(c.dif.length)g.diff.push(c);if(!n&&!c.dif.length)g.same++}
  /* الطوارئ بالوصية ما إلها شاشة قديمة، فما بتنحسب فرق */
  for(const [k] of SEC)out[k].only=data.list(k).filter(r=>!r._arc&&!seen[k].has(r.id)&&!(k==='will'&&r.part==='emerg'));
  return out}
/* شو ضايل: بالأقسام اللي القديمة بتضل فيها، الفرق المهم بس اللي انكتب بإيدك بالجديدة */
const hand=(k,c)=>c.dif.filter(f=>typed(k,c.e.id,f));
const left=(s,g)=>s[6]==='new'?g.miss.length+g.fill.length+g.diff.length:g.only.length+g.diff.filter(c=>hand(s[0],c).length).length;
const label=(k,f)=>pick(fieldsOf(k)[f].n);
/* رقم الوثيقة آخر 4 بس، والوصية بلا محتوى */
const show=(k,f,v)=>k==='will'?'•••':k==='doc'&&f==='num'?'••'+esc(String(v).slice(-4)):f==='person'?esc(titleOf('person',data.get('person',v))):showField(fieldsOf(k)[f],v,k,f);
const who=(k,r)=>k==='will'?pick(fieldsOf('will').part.o.find(o=>o[0]===r.part)?.[1]||['?','?']):titleOf(k,r);
const link=(k,r)=>`<a href="${KINDS[k].home}/${esc(r.id)}">${esc(who(k,r))}</a>`;
const title=(k,c)=>k==='doc'?[who(k,c.rec),c.v.who?.name&&!c.rec.person?c.v.who.name:''].filter(Boolean).join(' · '):who(k,c.rec);
/* كل صندوق بيضل زي ما تركته (مفتوح أو مسكّر) بعد أي كبسة */
const OPEN={};document.addEventListener('toggle',e=>{const b=e.target?.dataset?.bx;if(b&&e.target.isConnected)OPEN[b]=e.target.open},true);
export const box=(id,i,h,n,note,body,open)=>n?`<details class="panel pm" data-bx="${id}" ${OPEN[id]??open?'open':''}><summary><b>${i} ${h} (${n})</b></summary>${note?`<p class="mut">${note}</p>`:''}${body}</details>`:'';
const sec=k=>SEC.find(s=>s[0]===k),B=(a,v,h,c='')=>`<button class="btn sm ${c}" data-act="${a}" data-v="${esc(v)}">${h}</button>`;
/* أزرار السجل الجديد: تعديل بيرجع لنفس المكان، وحذف بيروح على المحذوفات */
export const tools=(k,id)=>B('cmEdit',k+'/'+id,'✏️ '+T('عدّل','Edit'))+B('cmDel',k+'/'+id,'🗑 '+T('احذف الجديد','Delete new'));
function part(s,g){const [k,,,gid,sid,,win]=s,N=win==='new',old=k==='cexp'?'#/property/cars/old':N?`#/${gid}/${sid}/old`:`#/${gid}/${sid}`;
  const kp=(i,l,v,c='')=>`<div><small>${i} ${l}</small><b class="${c}">${v}</b></div>`,nb=g.miss.length+g.fill.length;
  const kpis=`<div class="k kpis">${kp('📚',T('بالقديمة','In old'),g.old)}${kp('✅',T('متطابق','Matching'),g.same)}${kp('➕',T('بالقديمة ومش بالجديدة','Only in old'),g.miss.length,N&&g.miss.length?'late':'')}${kp('↔',T('مختلف','Different'),g.diff.length,g.diff.length?'late':'')}${kp('🆕',T('بالجديدة بس','Only in new'),g.only.length,!N&&g.only.length?'late':'')}</div>`;
  const only=g.only.length?`<ul class="plain cl">${g.only.map(r=>`<li>${link(k,r)}<span class="row">${tools(k,r.id)}</span></li>`).join('')}</ul>`:'';
  if(!N){const H=g.diff.map(c=>[c,hand(k,c)]).filter(x=>x[1].length),n=g.only.length+H.length;
    return kpis+`<section class="panel"><p>${n?'⚠️ '+T(`في ${n} سجل انكتب بالقائمة الجديدة ومش موجود هيك بالقديمة. إذا بدك إياه، اكتبه بالشاشة القديمة، لأن القائمة الجديدة صارت مخفية.`,`${n} records were written in the new list only. Copy what you need to the old screen, as the new list is hidden.`):'✅ '+T('ما في إشي انكتب بالقائمة الجديدة لحالها. وهي مخفية هلأ، والشاشة القديمة هي المعتمدة.','Nothing was written only in the new list. It is hidden now; the old screen is the one in use.')}</p><div class="row start"><a class="btn" href="${old}">📖 ${T('افتح الشاشة القديمة','Open the old screen')}</a></div></section>`
      +box('c1','🆕',T('مكتوب بالجديدة بس','Only in the new list'),g.only.length,'',only,1)
      +box('c2','✏️',T('عدّلته بالجديدة','Edited in the new list'),H.length,'',table(k,H,0),1)}
  const sug=g.diff.flatMap(c=>c.dif.map(f=>[c,f])).length;
  return kpis+`<section class="panel"><div class="row start"><button class="btn p" data-act="cmAll" ${nb&&!busy?'':'disabled'}>📥 ${busy?T('لحظة…','Working…'):nb?T('جيب كل الناقص للجديدة','Bring everything missing'):T('ما في ناقص ✓','Nothing missing ✓')}</button>${sug?`<button class="btn" data-act="cmSug" ${busy?'disabled':''}>⭐ ${T('اعتمد المقترح لكل المختلف','Use the suggestion for all')} (${sug})</button>`:''}<a class="btn" href="${old}">📖 ${T('افتح الشاشة القديمة','Open the old screen')}</a></div><p class="mut">${T('«جيب الناقص» بيضيف اللي مش موجود وبيعبّي الخانة الفاضية بس. ما بيمسح وما بيغيّر شي مكتوب، والقديمة بتضل زي ما هي.','Adds missing records and fills blanks only. Nothing is deleted, and the old copy stays as it is.')}</p></section>`
    +box('c3','↔',T('مختلف: أي وحدة الصح؟','Different: which one is right?'),g.diff.length,T('⭐ هو المقترح: إذا عدّلت الخانة بالجديدة بإيدك بنقترح الجديد، وإذا ما لمستها بالجديدة معناها انعدّلت بالقديمة.','⭐ is the suggestion: the new value if you edited it here, otherwise the old one.'),table(k,g.diff.map(c=>[c,c.dif]),1),1)
    +box('c4','➕',T('بالقديمة ومش بالجديدة','Only in the old screen'),g.miss.length,'',`<ul class="plain cl">${g.miss.map(c=>`<li><span><b>${esc(title(k,c))}</b> <small class="mut">${Object.keys(c.rec).filter(f=>fieldsOf(k)[f]&&!NOPE.has(f)).slice(0,5).map(f=>`${esc(label(k,f))}: <bdi>${show(k,f,c.rec[f])}</bdi>`).join(' · ')}</small></span><span class="row">${B('cmAdd',c.k,'➕ '+T('ضيفه','Add'))}${B('cmAddE',c.k,'✏️ '+T('ضيفه وعدّله','Add & edit'))}${B('cmNo',c.k,'🚫 '+T('شيل القديم','Leave old out'))}</span></li>`).join('')}</ul>`,1)
    +box('c5','✏️',T('خانات فاضية بالجديدة','Blank in the new list'),g.fill.length,'',`<ul class="plain cl">${g.fill.map(c=>`<li><span>${link(k,c.e)} <small class="mut">${Object.keys(c.gap).map(f=>`${esc(label(k,f))}: <bdi>${show(k,f,c.gap[f])}</bdi>`).join(' · ')}</small></span><span class="row">${B('cmFill',c.k,'📥 '+T('كمّله','Fill'))}${B('cmBlank',c.k,T('خلّيه فاضي','Leave blank'))}${tools(k,c.e.id)}</span></li>`).join('')}</ul>`)
    +box('c6','🗑',T('محذوف من الجديدة ولسا بالقديمة','Deleted in new, still in old'),g.gone.length,T('ما بنرجّعهم لحالنا. إذا انحذف واحد بالغلط، ضيفه من هون.','Not brought back unless you add them.'),`<ul class="plain cl">${g.gone.map(c=>`<li><b>${esc(title(k,c))}</b>${B('cmAdd',c.k,'➕ '+T('رجّعه','Bring back'))}</li>`).join('')}</ul>`)
    +box('c8','🚫',T('شلتهم من المقارنة','Left out'),g.off.length,'',`<ul class="plain cl">${g.off.map(c=>`<li><b>${esc(title(k,c))}</b>${B('cmBack',c.k,'↩ '+T('رجّعه للمقارنة','Compare again'))}</li>`).join('')}</ul>`)
    +box('c7','🆕',T('بالجديدة بس','Only in the new list'),g.only.length,T('هدول تمام، ما بدهم إشي.','These are fine.'),only)}
const table=(k,L,act)=>`<div class="tw"><table class="stmt"><thead><tr><th>${T('السجل','Record')}</th><th>${T('الخانة','Field')}</th><th>${T('بالجديدة','New')}</th><th>${T('بالقديمة','Old')}</th>${act?'<th></th>':''}</tr></thead><tbody>${L.map(([c,F])=>F.map((f,i)=>{const n=act&&typed(k,c.e.id,f);return `<tr><td>${link(k,c.e)}${i?'':`<span class="row np">${tools(k,c.e.id)}${act?B('cmNo',c.k,'🚫 '+T('شيل القديم','Leave old out')):''}</span>`}</td><td>${esc(label(k,f))}</td><td>${act&&n?'⭐ ':''}${show(k,f,c.e[f])}</td><td>${act&&!n?'⭐ ':''}${show(k,f,c.rec[f])}</td>${act?`<td><span class="row">${B('cmKeep',c.k+'|'+f,T('خلّي الجديد','Keep new'),n?'p':'')}${B('cmOld',c.k+'|'+f,T('خذ القديم','Take old'),n?'':'p')}</span></td>`:''}</tr>`}).join('')).join('')}</tbody></table></div>`;
export function cmpBody(){
  const L=SEC.filter(s=>lgHas(s[5]));
  if(!L.length&&!lgHas('people'))return `<section class="panel empty"><h2>${T('ما في بيانات قديمة هون','No old data here')}</h2><p>${T('المقارنة بتشتغل بعد ما تستورد ملف الموقع القديم.','Import the old site file first.')}</p></section>`;
  const X=compare();if(!L.some(s=>s[0]===cur))cur=L[0]?.[0];const s=sec(cur);
  return `<section class="panel np"><p class="mut">${T('الشاشة القديمة والقائمة الجديدة إلهم نسختين منفصلات. هون بتشوف الفرق بينهم.','The old screen and the new list are separate copies. See what differs.')}</p><div class="row start" role="group" aria-label="${T('القسم','Section')}">${L.map(x=>{const n=left(x,X[x[0]]);return `<button class="btn sm ${x[0]===cur?'p':''}" data-act="cmTab" data-v="${x[0]}" aria-pressed="${x[0]===cur}">${x[1]} ${pick(x[2])} ${n?`(${n})`:'✓'}</button>`}).join('')}<a class="btn sm" href="#/people/match">👤 ${T('الأشخاص والوفيات: صفحة المطابقة','People & deaths: match page')}</a></div></section>`
    +(s?`<h2>${s[1]} ${pick(s[2])} · ${s[6]==='new'?T('الجديدة بتضل','the new one stays'):T('القديمة بتضل','the old one stays')}</h2>`+(lockGate(s[3],s[4])||part(s,X[cur])):'')}
const find=k=>{const g=compare()[k.split('|')[0]];return [...g.miss,...g.gone,...g.fill,...g.diff,...g.off].find(c=>c.k===k)};
/* آخر جزء هو الخانة، والرقم القديم ممكن يكون فيه أي حرف */
const cut=v=>{const i=v.lastIndexOf('|');return [v.slice(0,i),v.slice(i+1)]};
async function run(f,msg){if(busy)return;busy=true;data.redraw();try{await f();toast(msg)}catch(e){console.error(e);toast(t('saveFail'))}busy=false;data.redraw()}
const add=c=>[c.kind,c.o.id,{...c.rec,oid:c.v.oid}];
/* المحذوف بيرجع هو نفسه، مش نسخة ثانية */
const put1=async c=>{if(c.was){await data.save(c.kind,c.was,{_del:false});return c.was}await data.saveAll([add(c)]);return c.o.id};
actions.cmAddE=async v=>{if(busy)return;const c=find(v);if(!c||c.e)return;try{editBack(c.kind,await put1(c))}catch(e){console.error(e);toast(t('saveFail'))}};
actions.cmFill=v=>run(async()=>{const c=find(v);if(c?.e&&c.gap&&Object.keys(c.gap).length)await data.save(c.kind,c.e.id,c.gap)},T('✓ اكتمل','✓ Filled'));
actions.cmBlank=v=>run(async()=>{const c=find(v);if(c?.gap)await data.saveAll([okPut(Object.fromEntries(Object.entries(c.gap).map(([f,x])=>[c.k+'|'+f,hash(x)])))])},T('✓ بيضل فاضي','✓ Left blank'));
actions.cmBack=v=>run(()=>data.saveAll([okPut({[v]:0})]),T('✓ رجع للمقارنة','✓ Compared again'));
actions.cmEdit=v=>{const i=v.indexOf('/');editBack(v.slice(0,i),v.slice(i+1))};
/* حذف الجديد: القديم المقابل بينشال من المقارنة كمان، وإلا «جيب الناقص» بيرجّعه */
actions.cmDel=async v=>{if(busy)return;const i=v.indexOf('/'),k=v.slice(0,i),id=v.slice(i+1),r=data.get(k,id);if(!r)return;await actions.rDelL(v);const n=data.get(k,id);if(n&&!n._del&&!(n._arc&&!r._arc))return;
  const O=k==='marriage'?['mar|'+r.h+'|'+r.w]:[r.oid,...(r.oids||[])].filter(Boolean).map(o=>(k==='person'?'per':k)+'|'+o);if(O.length)await data.saveAll([okPut(Object.fromEntries(O.map(o=>[o,1])))]);data.redraw()};
/* كم سجل لسا بدّه مراجعة بقسم معيّن، وزر بيفتح المقارنة عليه */
export const leftOf=k=>left(sec(k),compare()[k]);
actions.cmGo=v=>{cur=v;location.hash='#/settings/cmp'};
actions.cmTab=v=>{cur=v;data.redraw()};
actions.cmAdd=v=>run(async()=>{const c=find(v);if(c&&!c.e)await put1(c)},T('✓ انضاف','✓ Added'));
actions.cmNo=v=>run(()=>data.saveAll([okPut({[v]:1})]),T('✓ تمام، ما رح نسأل عنه','✓ Done'));
actions.cmOld=v=>run(async()=>{const [k,f]=cut(v),c=find(k);if(c?.e&&!no(c.rec[f]))await data.save(c.kind,c.e.id,{[f]:c.rec[f]})},T('✓ انحط القديم','✓ Old value used'));
actions.cmKeep=v=>run(async()=>{const [k,f]=cut(v),c=find(k);if(c)await data.saveAll([okPut({[v]:hash(c.rec[f])})])},T('✓ بيضل الجديد','✓ New value kept'));
actions.cmAll=async()=>{if(busy)return;const k=cur,g=compare()[k];if(sec(k)?.[6]!=='new'||!(g.miss.length+g.fill.length))return;
  if(!await ask(T(`${pick(sec(k)[2])}: بنضيف ${g.miss.length} سجل، وبنعبّي الفاضي بـ ${g.fill.length}. ما بينمسح شي. نكمّل؟`,`${pick(sec(k)[2])}: add ${g.miss.length}, complete ${g.fill.length}?`),'📥 '+T('جيبهم','Bring'),t('cancel')))return;
  await run(()=>{const h=compare()[k];return data.saveAll([...h.miss.map(add),...h.fill.map(c=>[k,c.e.id,c.gap])])},T('✓ اكتملت القائمة الجديدة','✓ The new list is complete'))};
actions.cmSug=async()=>{if(busy)return;const k=cur,P=compare()[k].diff.flatMap(c=>c.dif.map(f=>[c,f,typed(k,c.e.id,f)])),a=P.filter(x=>!x[2]),b=P.filter(x=>x[2]);if(sec(k)?.[6]!=='new'||!P.length)return;
  if(!await ask(T(`بناخذ القديم بـ ${a.length} خانة، وبنخلّي الجديد بـ ${b.length}. نكمّل؟`,`Take the old value in ${a.length} fields and keep the new one in ${b.length}?`),'⭐ '+T('اعتمد','Use it'),t('cancel')))return;
  await run(()=>{const M=new Map();for(const [c,f] of a){const x=M.get(c.e.id)||M.set(c.e.id,{}).get(c.e.id);x[f]=c.rec[f]}return data.saveAll([...[...M].map(([id,f])=>[k,id,f]),...(b.length?[okPut(Object.fromEntries(b.map(([c,f])=>[c.k+'|'+f,hash(c.rec[f])])))]:[])])},T('✓ انحل كل المختلف','✓ All settled'))};
