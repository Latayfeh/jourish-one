/* مطابقة الأفراد مع القديم: بيانات القديم محفوظة جوّا الموقع من آخر استيراد، فبنقارن كل شخص وبنعبّي الناقص بلا ملف جديد وبلا مسح.
   نفس منطق الاستيراد (plan.js): الفاضي بس بيتعبّى، واللي مكتوب هون ما بيتغيّر إلا بزر «خذ القديم» */
import * as data from './data.js';
import {KINDS,fieldsOf} from './kinds.js';
import {titleOf,showField} from './fields.js';
import {plan} from './plan.js';
import {oldRows,oldPics} from './oldsite.js';
import {pics} from './import.js';
import {S as LS,loadS} from './lg_shim.js';
import {lgHas} from './lg.js';
import {TEXT,t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {okMap,okPut} from './cmp.js';
import {esc,actions,ask,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
let R=null,key=null,CH={},EXTRA={},busy=false;
/* أسطر القديم بتنقرا مرة وحدة (الأرقام الجديدة لازم تضل ثابتة)، والخطة بتنحسب كل رسمة */
function run(){loadS();const k=[LS.people,LS.tree,LS.reg,LS.mort];if(!key||k.some((x,i)=>x!==key[i])){key=k;CH={};EXTRA={};
    const rows=oldRows(LS,'life').filter(r=>r.k==='people'||r.k==='marriages').map((r,i)=>({...r,key:'m'+i}));R={rows,pics:oldPics(LS)}}
  const p=plan({rows:R.rows,later:[],notes:[],files:[],ch:CH,extra:EXTRA,add:false,f:'',more:{},types:[['out',TEXT.tOut],['in',TEXT.tIn],['both',TEXT.tBoth]]}),L=p.lines.filter(o=>o.k==='people'),byO=new Map(L.filter(o=>o.oid&&o.to).map(o=>[o.oid,o.to]));
  /* زواج قلت «ما بدي إياه»: ما بيطلع وما بينكتب */
  const OK=okMap(),off=p.lines.filter(o=>o.k==='marriages'&&o.to&&OK[mk(o)]);if(off.length){const X=new Set(off.filter(o=>o.st==='new').map(o=>o.to));p.writes=p.writes.filter(w=>!(w[0]==='marriage'&&X.has(w[1])));for(const o of off)if(o.st==='new')o.st='skip'}
  const noPic=R.pics.filter(([os])=>{const id=os.map(o=>byO.get(o)).find(Boolean);return id&&!data.get('person',id)?.photo?.length});
  return {p,L,M:p.lines.filter(o=>o.k==='marriages'),noPic,byO}}
const mk=o=>'mar|'+o.v.h+'|'+o.v.w;
const F=f=>f==='oid'?'':pick(fieldsOf('person')[f]?.n||[f,f]);
let NM=new Map();
const show=(f,v)=>(f==='fa'||f==='mo')&&!data.get('person',v)?esc(NM.get(v)||'?'):showField(fieldsOf('person')[f],v,'person',f);
const gap=o=>Object.keys(o.set||{}).filter(f=>f!=='oid'&&f!=='oids');
const diff=o=>o.ex?Object.keys(o.v).filter(f=>!['roles','oid'].includes(f)&&!(f==='doby'&&o.ex.dob)&&!(f==='moN'&&o.ex.mo)&&fieldsOf('person')[f]&&o.ex[f]!==undefined&&o.ex[f]!==''&&o.ex[f]!==null&&String(o.ex[f])!==String(o.v[f])):[];
const box=(i,h,n,note,body,open)=>n?`<details class="panel pm" ${open?'open':''}><summary><b>${i} ${h} (${n})</b></summary>${note?`<p class="mut">${note}</p>`:''}${body}</details>`:'';
const link=(id,n)=>`<a href="${KINDS.person.home}/${esc(id)}">${esc(n)}</a>`;
export function matchBody(){
  if(!lgHas('people')&&!lgHas('tree')&&!lgHas('reg'))return `<section class="panel empty"><h2>${T('بيانات القديم لسا ما انجابت','Old data is not here yet')}</h2><p>${T('صدّر ملف j1x من الموقع القديم واستورده، وارجع لهون.','Import the old .j1x file first.')}</p><a class="btn p" href="#/settings/import">⬇️ ${T('الاستيراد','Import')}</a></section>`;
  const {p,L,M,noPic}=run();NM=new Map(L.filter(o=>o.to).map(o=>[o.to,o.title]));const N=L.filter(o=>o.st==='new'),U=L.filter(o=>o.st==='upd'&&gap(o).length),A=L.filter(o=>o.st==='ask'),X=L.filter(o=>o.st==='bad'),SK=L.filter(o=>o.st==='skip'),D=L.filter(o=>diff(o).length),MN=M.filter(o=>o.st==='new'||o.st==='upd'),okN=L.filter(o=>o.ex&&!gap(o).length).length;
  const miss=(LS.atts||[]).filter(a=>['people','tree','reg','mort'].includes(a.t)&&a.path&&!LS.lgf?.[a.path]).length;
  const noG=data.list('person').filter(r=>!r._arc&&!r.g&&!r.org).length,n=N.length+U.length+noPic.length+MN.length;
  const k=(i,l,v,c='')=>`<div><small>${i} ${l}</small><b class="${c}">${v}</b></div>`;
  return `<div class="k kpis">${k('📚',T('بالقديم','In old'),L.length-SK.length)}${k('✅',T('كاملين هون','Complete here'),okN)}${k('➕',T('مش موجودين هون','Missing here'),N.length,N.length?'late':'')}${k('✏️',T('ناقصهم تفاصيل','Missing details'),U.length,U.length?'late':'')}${k('📷',T('ناقصهم صورة','Missing photo'),noPic.length,noPic.length?'late':'')}</div>
  <section class="panel"><div class="row start"><button class="btn p" data-act="pmAll" ${n&&!busy?'':'disabled'}>📥 ${busy?T('لحظة…','Working…'):n?T('جيب كل الناقص من القديم','Bring everything missing'):T('ما في ناقص ✓','Nothing missing ✓')}</button><a class="btn" href="#/settings/clean">🧹 ${T('تنظيف البيانات','Clean up')}${noG?` (${noG} ${T('بلا جنس','no gender')})`:''}</a></div><p class="mut">${T('بيعبّي الفاضي وبيضيف اللي مش موجود. ما بيمسح حدا، وما بيغيّر شي كتبته هون.','Only fills blanks and adds missing people. Nothing is deleted or overwritten.')}</p>${miss?`<p class="late">📎 ${T(`في ${miss} ملف ووثيقة للأفراد لسا ما انجابوا. صدّر ملف المرفقات j1a من القديم واستورده.`,`${miss} attached files are not here yet. Import the .j1a file.`)}</p>`:''}</section>
  ${box('❓',T('محتاجين قرارك','Need your decision'),A.length,T('اسم شبيه أو مكرر. هو نفس الشخص ولا غيره؟','Similar or repeated name.'),`<ul class="plain cl">${A.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.msgs.map(([m,v={}])=>esc(t(m,{...v,...(v.id?{x:titleOf('person',data.get('person',v.id))}:{}),...(v.f?{f:F(v.f)}:{})}))).join(' · ')}</small></span><span class="row">${o.opts.map(c=>`<button class="btn sm" data-act="pmPick" data-v="${esc(o.pk||o.key)}:${c}">${{upd:'🔗 '+T('نفسه','Same'),new:'➕ '+T('غيره، ضيفه','Different, add'),skip:'🚫 '+T('اتركه','Skip'),m:'♂',f:'♀'}[c]}</button>`).join('')}</span></li>`).join('')}</ul>`,1)}
  ${box('➕',T('موجودين بالقديم ومش هون','In old, not here'),N.length,'',`<ul class="plain cl">${N.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${esc(gap(o).filter(f=>f!=='name').map(F).join('، '))}</small></span></li>`).join('')}</ul>`,1)}
  ${box('✏️',T('ناقصهم تفاصيل','Missing details'),U.length,'',`<ul class="plain cl">${U.map(o=>`<li><span>${link(o.to,o.title)} <small class="mut">${gap(o).map(f=>`${esc(F(f))}: <bdi>${show(f,o.set[f])}</bdi>`).join(' · ')}</small></span></li>`).join('')}</ul>`)}
  ${box('↔',T('مختلفين بين الموقعين','Different'),D.length,T('المعتمد هو المكتوب هون. إذا القديم هو الصح، اكبس «خذ القديم».','The new value is kept unless you take the old one.'),`<div class="tw"><table class="stmt"><thead><tr><th>${T('الشخص','Person')}</th><th>${T('الخانة','Field')}</th><th>${T('هون','Here')}</th><th>${T('بالقديم','Old')}</th><th></th></tr></thead><tbody>${D.map(o=>diff(o).map(f=>`<tr><td>${link(o.ex.id,titleOf('person',o.ex))}</td><td>${esc(F(f))}</td><td>${show(f,o.ex[f])}</td><td>${show(f,o.v[f])}</td><td><button class="btn sm" data-act="pmOld" data-v="${esc(o.key)}:${f}">${T('خذ القديم','Take old')}</button></td></tr>`).join('')).join('')}</tbody></table></div>`)}
  ${box('💍',T('زواجات ناقصة','Missing marriages'),MN.length,T('إذا صار طلاق والقديم لسا كاتبهم متزوجين، اكبس «انضاف كطلاق» أو «ما بدي إياه».','If they divorced and the old site still says married, add it as divorced or skip it.'),`<ul class="plain cl">${MN.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.st==='upd'?T('موجود هون، بيتكمّل الفاضي','Already here, blanks filled')+': '+Object.keys(o.set).map(f=>esc(pick(fieldsOf('marriage')[f]?.n||[f,f]))).join('، '):T('بينضاف كـ','Added as')+' '+esc(showField(fieldsOf('marriage').st,o.v.st))}</small></span>${o.st==='new'?`<span class="row">${o.v.st!=='div'?`<button class="btn sm" data-act="pmDiv" data-v="${esc(mk(o))}">💔 ${T('انضاف كطلاق','Add as divorced')}</button>`:''}<button class="btn sm" data-act="pmNo" data-v="${esc(mk(o))}">🚫 ${T('ما بدي إياه','Not needed')}</button></span>`:''}</li>`).join('')}</ul>`,1)}
  ${box('⛔',T('ما بينجابوا بسبب خطأ','Cannot be read'),X.length,T('صلّحهم بالقديم أو ضيفهم بإيدك.','Fix them in the old site or add by hand.'),`<ul class="plain cl">${X.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.msgs.map(([m,v={}])=>esc(t(m,{...v,...(v.f?{f:F(v.f)}:{})}))).join(' · ')}</small></span></li>`).join('')}</ul>`)}
  ${box('🏢',T('مش أشخاص (بنوك وجهات) أو تركتهم','Not people, or skipped'),SK.length,'',`<p>${SK.map(o=>esc(o.title)).join('، ')}</p>`)}`}
actions.pmPick=v=>{const i=v.lastIndexOf(':');CH[v.slice(0,i)]=v.slice(i+1);data.redraw()};
const marOf=v=>run().M.find(o=>o.st==='new'&&mk(o)===v);
actions.pmNo=async v=>{if(busy||!marOf(v))return;await data.saveAll([okPut({[v]:1})]);toast(T('✓ تمام، ما رح ينضاف','✓ Done'));data.redraw()};
actions.pmDiv=async v=>{const o=!busy&&marOf(v);if(!o)return;const {end,...x}=o.set;await data.save('marriage',o.to,{...x,...(o.v.st==='div'&&end?{end}:{}),st:'div'});toast(T('✓ انضاف كطلاق','✓ Added as divorced'));data.redraw()};
actions.pmOld=async v=>{const [k,f]=v.split(':'),o=run().L.find(x=>x.key===k);if(!o?.ex)return;await data.save('person',o.ex.id,{[f]:o.v[f],...(f==='dob'?{doby:''}:{})});toast(T('✓ انحط القديم','✓ Done'));data.redraw()};
actions.pmAll=async()=>{if(busy)return;const {p,L,noPic}=run(),a=L.filter(o=>o.st==='new').length,b=L.filter(o=>o.st==='upd'&&gap(o).length).length;
  if(!await ask(T(`بنضيف ${a} شخص، وبنعبّي ناقص ${b}، وبنجيب ${noPic.length} صورة. ما بينمسح شي. نكمّل؟`,`Add ${a}, complete ${b}, bring ${noPic.length} photos?`),'📥 '+T('جيبهم','Bring'),t('cancel'))||busy)return;
  busy=true;data.redraw();try{if(p.writes.length)await data.saveAll(p.writes);const n=await pics(R.pics);toast(T(`✓ تم: ${a} جديد، ${b} اتكمّلوا، ${n} صورة`,`✓ ${a} added, ${b} completed, ${n} photos`))}catch(e){console.error(e);toast(t('saveFail'))}busy=false;data.redraw()};
