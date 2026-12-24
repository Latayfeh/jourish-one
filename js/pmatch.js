/* مطابقة الأفراد مع القديم: بيانات القديم محفوظة جوّا الموقع من آخر استيراد، فبنقارن كل شخص وبنعبّي الناقص بلا ملف جديد وبلا مسح.
   نفس منطق الاستيراد (plan.js): الفاضي بس بيتعبّى، واللي مكتوب هون ما بيتغيّر إلا بزر «خذ القديم» */
import * as data from './data.js';
import {KINDS,fieldsOf,isOrg} from './kinds.js';
import {titleOf,showField} from './fields.js';
import {plan} from './plan.js';
import {oldRows,oldPics} from './oldsite.js';
import {pics} from './import.js';
import {S as LS,loadS} from './lg_shim.js';
import {lgHas} from './lg.js';
import {TEXT,t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {okMap,okPut,hash,box,tools} from './cmp.js';
import {editBack} from './form.js';
import {esc,actions,ask,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
let R=null,key=null,CH={},EXTRA={},busy=false;
/* أسطر القديم بتنقرا مرة وحدة (الأرقام الجديدة لازم تضل ثابتة)، والخطة بتنحسب كل رسمة */
function run(){loadS();const k=[LS.people,LS.tree,LS.reg,LS.mort];if(!key||k.some((x,i)=>x!==key[i])){key=k;CH={};EXTRA={};
    const rows=oldRows(LS,'life').filter(r=>r.k==='people'||r.k==='marriages').map((r,i)=>({...r,key:'m'+i}));R={rows,pics:oldPics(LS)}}
  /* «شيل القديم» و«خلّيه فاضي»: محفوظين، فما بيرجعوا بكل زيارة */
  const OK=okMap(),ch={...CH};for(const r of R.rows)if(r.oid&&OK['per|'+r.oid])ch[r.key]=ch[r.key+'g']='skip';
  const p=plan({rows:R.rows,later:[],notes:[],files:[],ch,extra:EXTRA,add:false,f:'',more:{},types:[['out',TEXT.tOut],['in',TEXT.tIn],['both',TEXT.tBoth]]}),L=p.lines.filter(o=>o.k==='people'),byO=new Map(L.filter(o=>o.oid&&o.to).map(o=>[o.oid,o.to]));
  /* زواج قلت «ما بدي إياه»: ما بيطلع وما بينكتب */
  const WP=new Map(p.writes.filter(w=>w[0]==='person').map(w=>[w[1],w[2]]));for(const o of L)if(o.oid&&o.ex&&o.set)for(const f of Object.keys(o.set))if(f!=='oid'&&f!=='oids'&&OK[per(o)+'|'+f]===hash(o.set[f])){delete WP.get(o.to)?.[f];delete o.set[f]}
  p.writes=p.writes.filter(w=>Object.keys(w[2]).length);for(const o of L)if(o.oid)o.ok=OK;
  const off=p.lines.filter(o=>o.k==='marriages'&&o.to&&OK[mk(o)]);if(off.length){const X=new Set(off.map(o=>o.to));p.writes=p.writes.filter(w=>!(w[0]==='marriage'&&X.has(w[1])));for(const o of off)o.st='skip'}
  const noPic=R.pics.filter(([os])=>{if(OK['pic|'+os[0]])return false;const id=os.map(o=>byO.get(o)).find(Boolean);return id&&!data.get('person',id)?.photo?.length});
  return {p,L,M:p.lines.filter(o=>o.k==='marriages'),noPic,byO}}
const mk=o=>'mar|'+o.v.h+'|'+o.v.w;
const F=f=>f==='oid'?'':pick(fieldsOf('person')[f]?.n||[f,f]);
let NM=new Map();
const show=(f,v)=>(f==='fa'||f==='mo')&&!data.get('person',v)?esc(NM.get(v)||'?'):showField(fieldsOf('person')[f],v,'person',f);
const gap=o=>Object.keys(o.set||{}).filter(f=>f!=='oid'&&f!=='oids');
const diff=o=>o.ex?Object.keys(o.v).filter(f=>!['roles','oid'].includes(f)&&!(f==='doby'&&o.ex.dob)&&!(f==='moN'&&o.ex.mo)&&fieldsOf('person')[f]&&o.ex[f]!==undefined&&o.ex[f]!==''&&o.ex[f]!==null&&String(o.ex[f])!==String(o.v[f])&&o.ok?.[per(o)+'|'+f]!==hash(o.v[f])):[];
const B=(a,v,h)=>`<button class="btn sm" data-act="${a}" data-v="${esc(v)}">${h}</button>`,per=o=>'per|'+o.oid,offB=o=>o.oid?B('pmOff',o.oid,'🚫 '+T('شيل القديم','Leave old out')):'';
const link=(id,n)=>`<a href="${KINDS.person.home}/${esc(id)}">${esc(n)}</a>`;
export function matchBody(){
  if(!lgHas('people')&&!lgHas('tree')&&!lgHas('reg'))return `<section class="panel empty"><h2>${T('بيانات القديم لسا ما انجابت','Old data is not here yet')}</h2><p>${T('صدّر ملف j1x من الموقع القديم واستورده، وارجع لهون.','Import the old .j1x file first.')}</p><a class="btn p" href="#/settings/import">⬇️ ${T('الاستيراد','Import')}</a></section>`;
  const {p,L,M,noPic,byO}=run();NM=new Map(L.filter(o=>o.to).map(o=>[o.to,o.title]));const N=L.filter(o=>o.st==='new'),U=L.filter(o=>o.st==='upd'&&gap(o).length),IG=L.filter(o=>o.ok?.[per(o)]),A=L.filter(o=>o.st==='ask'),X=L.filter(o=>o.st==='bad'&&!IG.includes(o)),SK=L.filter(o=>o.st==='skip'&&!IG.includes(o)),D=L.filter(o=>diff(o).length),MN=M.filter(o=>o.st==='new'||o.st==='upd'),okN=L.filter(o=>o.ex&&!gap(o).length).length;
  const miss=(LS.atts||[]).filter(a=>['people','tree','reg','mort'].includes(a.t)&&a.path&&!LS.lgf?.[a.path]).length;
  const noG=data.list('person').filter(r=>!r._arc&&!r.g&&!isOrg(r)).length,n=N.length+U.length+noPic.length+MN.length;
  const k=(i,l,v,c='')=>`<div><small>${i} ${l}</small><b class="${c}">${v}</b></div>`;
  return `<div class="k kpis">${k('📚',T('بالقديم','In old'),L.length-SK.length-IG.length)}${k('✅',T('كاملين هون','Complete here'),okN)}${k('➕',T('مش موجودين هون','Missing here'),N.length,N.length?'late':'')}${k('✏️',T('ناقصهم تفاصيل','Missing details'),U.length,U.length?'late':'')}${k('📷',T('ناقصهم صورة','Missing photo'),noPic.length,noPic.length?'late':'')}</div>
  <section class="panel"><div class="row start"><button class="btn p" data-act="pmAll" ${n&&!busy?'':'disabled'}>📥 ${busy?T('لحظة…','Working…'):n?T('جيب كل الناقص من القديم','Bring everything missing'):T('ما في ناقص ✓','Nothing missing ✓')}</button><a class="btn" href="#/settings/clean">🧹 ${T('تنظيف البيانات','Clean up')}${noG?` (${noG} ${T('بلا جنس','no gender')})`:''}</a></div><p class="mut">${T('بيعبّي الفاضي وبيضيف اللي مش موجود. ما بيمسح حدا، وما بيغيّر شي كتبته هون.','Only fills blanks and adds missing people. Nothing is deleted or overwritten.')}</p>${miss?`<p class="late">📎 ${T(`في ${miss} ملف ووثيقة للأفراد لسا ما انجابوا. صدّر ملف المرفقات j1a من القديم واستورده.`,`${miss} attached files are not here yet. Import the .j1a file.`)}</p>`:''}</section>
  ${box('p1','❓',T('محتاجين قرارك','Need your decision'),A.length,T('اسم شبيه أو مكرر. هو نفس الشخص ولا غيره؟','Similar or repeated name.'),`<ul class="plain cl">${A.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.msgs.map(([m,v={}])=>esc(t(m,{...v,...(v.id?{x:titleOf('person',data.get('person',v.id))}:{}),...(v.f?{f:F(v.f)}:{})}))).join(' · ')}</small></span><span class="row">${o.opts.map(c=>`<button class="btn sm" data-act="pmPick" data-v="${esc(o.pk||o.key)}:${c}">${{upd:'🔗 '+T('نفسه','Same'),new:'➕ '+T('غيره، ضيفه','Different, add'),skip:'🚫 '+T('اتركه','Skip'),m:'♂',f:'♀'}[c]}</button>`).join('')}${o.msgs.filter(m=>m[1]?.id).slice(0,1).map(m=>tools('person',m[1].id)).join('')}</span></li>`).join('')}</ul>`,1)}
  ${box('p2','➕',T('موجودين بالقديم ومش هون','In old, not here'),N.length,'',`<ul class="plain cl">${N.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${esc(gap(o).filter(f=>f!=='name').map(F).join('، '))}</small></span><span class="row">${o.oid?B('pmOne',o.oid,'➕ '+T('ضيفه','Add'))+B('pmOneE',o.oid,'✏️ '+T('ضيفه وعدّله','Add & edit')):''}${offB(o)}</span></li>`).join('')}</ul>`,1)}
  ${box('p3','✏️',T('ناقصهم تفاصيل','Missing details'),U.length,'',`<ul class="plain cl">${U.map(o=>`<li><span>${link(o.to,o.title)} <small class="mut">${gap(o).map(f=>`${esc(F(f))}: <bdi>${show(f,o.set[f])}</bdi>`).join(' · ')}</small></span><span class="row">${o.oid?B('pmOne',o.oid,'📥 '+T('كمّله','Fill'))+B('pmBlank',o.oid,T('خلّيه فاضي','Leave blank')):''}${o.ex?.id?tools('person',o.ex.id):''}${offB(o)}</span></li>`).join('')}</ul>`)}
  ${box('p4','📷',T('ناقصهم صورة','Missing photo'),noPic.length,'',`<ul class="plain cl">${noPic.map(([os])=>{const id=os.map(x=>byO.get(x)).find(Boolean),h=id&&data.get('person',id);return `<li>${h?link(id,titleOf('person',h)):esc(NM.get(id)||'?')}<span class="row">${h?B('pmPic',os[0],'📷 '+T('جيب صورته','Bring photo')):''}${B('pmNoPic',os[0],'🚫 '+T('بلا صورة','No photo'))}</span></li>`}).join('')}</ul>`)}
  ${box('p5','↔',T('مختلفين بين الموقعين','Different'),D.length,T('المعتمد هو المكتوب هون. إذا القديم هو الصح، اكبس «خذ القديم».','The new value is kept unless you take the old one.'),`<div class="tw"><table class="stmt"><thead><tr><th>${T('الشخص','Person')}</th><th>${T('الخانة','Field')}</th><th>${T('هون','Here')}</th><th>${T('بالقديم','Old')}</th><th></th></tr></thead><tbody>${D.map(o=>diff(o).map((f,i)=>`<tr><td>${link(o.ex.id,titleOf('person',o.ex))}${i?'':`<span class="row np">${tools('person',o.ex.id)}${offB(o)}</span>`}</td><td>${esc(F(f))}</td><td>${show(f,o.ex[f])}</td><td>${show(f,o.v[f])}</td><td><span class="row"><button class="btn sm" data-act="pmOld" data-v="${esc(o.key)}:${f}">${T('خذ القديم','Take old')}</button><button class="btn sm" data-act="pmKeep" data-v="${esc(o.key)}:${f}">${T('خلّي الجديد','Keep new')}</button></span></td></tr>`).join('')).join('')}</tbody></table></div>`)}
  ${box('p6','💍',T('زواجات ناقصة','Missing marriages'),MN.length,T('إذا صار طلاق والقديم لسا كاتبهم متزوجين، اكبس «انضاف كطلاق» أو «ما بدي إياه».','If they divorced and the old site still says married, add it as divorced or skip it.'),`<ul class="plain cl">${MN.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.st==='upd'?T('موجود هون، بيتكمّل الفاضي','Already here, blanks filled')+': '+Object.keys(o.set).map(f=>esc(pick(fieldsOf('marriage')[f]?.n||[f,f]))).join('، '):T('بينضاف كـ','Added as')+' '+esc(showField(fieldsOf('marriage').st,o.v.st))}</small></span>${o.st==='upd'?`<span class="row">${B('pmMar',mk(o),'📥 '+T('كمّله','Fill'))}${B('pmNo',mk(o),T('خلّيه زي ما هو','Leave it'))}${tools('marriage',o.to)}</span>`:''}${o.st==='new'?`<span class="row">${B('pmMar',mk(o),'➕ '+T('ضيفه','Add'))}${o.v.st!=='div'?`<button class="btn sm" data-act="pmDiv" data-v="${esc(mk(o))}">💔 ${T('انضاف كطلاق','Add as divorced')}</button>`:''}<button class="btn sm" data-act="pmNo" data-v="${esc(mk(o))}">🚫 ${T('ما بدي إياه','Not needed')}</button></span>`:''}</li>`).join('')}</ul>`,1)}
  ${box('p7','⛔',T('ما بينجابوا بسبب خطأ','Cannot be read'),X.length,T('صلّحهم بالقديم أو ضيفهم بإيدك.','Fix them in the old site or add by hand.'),`<ul class="plain cl">${X.map(o=>`<li><span><b>${esc(o.title)}</b> <small class="mut">${o.msgs.map(([m,v={}])=>esc(t(m,{...v,...(v.f?{f:F(v.f)}:{})}))).join(' · ')}</small></span>${offB(o)}</li>`).join('')}</ul>`)}
  ${box('p8','🏢',T('مش أشخاص (بنوك وجهات) أو تركتهم','Not people, or skipped'),SK.length,'',`<p>${SK.map(o=>esc(o.title)).join('، ')}</p>`)}
  ${box('p9','🚫',T('شلتهم من المطابقة','Left out'),IG.length,'',`<ul class="plain cl">${IG.map(o=>`<li><b>${esc(o.title)}</b>${B('pmBack',o.oid,'↩ '+T('رجّعه للمطابقة','Match again'))}</li>`).join('')}</ul>`)}`}
const mark=M=>data.saveAll([okPut(M)]),byOid=v=>run().L.find(o=>o.oid===v);
/* كل زر على شخص واحد، والصفحة بتضل مكانها */
const act=f=>async v=>{if(busy)return;try{const m=await f(v);if(m)toast(m)}catch(e){console.error(e);toast(t('saveFail'))}data.redraw()};
async function one(v){const {p,L}=run(),o=L.find(o=>o.oid===v&&(o.st==='new'||o.st==='upd')),w=o&&p.writes.find(w=>w[0]==='person'&&w[1]===o.to);if(!w)return '';
  const f={...w[2]};for(const x of ['fa','mo'])if(f[x]&&!data.get('person',f[x]))delete f[x];await data.saveAll([...p.writes.filter(w=>w[0]==='list'&&w[1]===f.trade),['person',o.to,f]]);if(o.st==='new')await pics(R.pics.filter(([os])=>os.includes(v)));return o.to}
actions.pmOne=act(async v=>await one(v)&&T('✓ تم','✓ Done'));
actions.pmOneE=async v=>{if(busy)return;try{const id=await one(v);if(id)editBack('person',id)}catch(e){console.error(e);toast(t('saveFail'))}};
actions.pmOff=act(async v=>{await mark({['per|'+v]:1});return T('✓ انشال من المطابقة','✓ Left out')});
actions.pmBack=act(async v=>{await mark({['per|'+v]:0});return T('✓ رجع للمطابقة','✓ Matched again')});
actions.pmBlank=act(async v=>{const o=byOid(v);if(!o)return '';await mark(Object.fromEntries(gap(o).map(f=>[per(o)+'|'+f,hash(o.set[f])])));return T('✓ بيضل فاضي','✓ Left blank')});
actions.pmKeep=act(async v=>{const i=v.lastIndexOf(':'),f=v.slice(i+1),o=run().L.find(x=>x.key===v.slice(0,i));if(!o?.oid)return '';await mark({[per(o)+'|'+f]:hash(o.v[f])});return T('✓ بيضل الجديد','✓ New value kept')});
actions.pmPic=act(async v=>{run();return await pics(R.pics.filter(([os])=>os[0]===v))?T('✓ انجابت الصورة','✓ Photo added'):T('ما زبطت الصورة','Could not read the photo')});
actions.pmNoPic=act(async v=>{await mark({['pic|'+v]:1});return T('✓ تمام','✓ Done')});
actions.pmMar=act(async v=>{const o=marOf(v),w=o&&run().p.writes.find(w=>w[0]==='marriage'&&w[1]===o.to);if(!w)return '';if(!data.get('person',o.v.h)||!data.get('person',o.v.w))return T('ضيف الشخصين أول','Add both people first');await data.saveAll([w]);return T('✓ تم','✓ Done')});
actions.pmPick=v=>{const i=v.lastIndexOf(':');if(v.slice(i+1)==='skip'){const k=v.slice(0,i),o=run().L.find(o=>o.oid&&(o.pk||o.key)===k);if(o)return actions.pmOff(o.oid)}CH[v.slice(0,i)]=v.slice(i+1);data.redraw()};
const marOf=v=>run().M.find(o=>(o.st==='new'||o.st==='upd')&&mk(o)===v);
actions.pmNo=async v=>{if(busy||!marOf(v))return;await data.saveAll([okPut({[v]:1})]);toast(T('✓ تمام، ما رح ينضاف','✓ Done'));data.redraw()};
actions.pmDiv=async v=>{const o=!busy&&marOf(v);if(o?.st!=='new')return;const {end,...x}=o.set;await data.save('marriage',o.to,{...x,...(o.v.st==='div'&&end?{end}:{}),st:'div'});toast(T('✓ انضاف كطلاق','✓ Added as divorced'));data.redraw()};
actions.pmOld=async v=>{const [k,f]=v.split(':'),o=run().L.find(x=>x.key===k);if(!o?.ex)return;await data.save('person',o.ex.id,{[f]:o.v[f],...(f==='dob'?{doby:''}:{})});toast(T('✓ انحط القديم','✓ Done'));data.redraw()};
actions.pmAll=async()=>{if(busy)return;const {p,L,noPic}=run(),a=L.filter(o=>o.st==='new').length,b=L.filter(o=>o.st==='upd'&&gap(o).length).length;
  if(!await ask(T(`بنضيف ${a} شخص، وبنعبّي ناقص ${b}، وبنجيب ${noPic.length} صورة. ما بينمسح شي. نكمّل؟`,`Add ${a}, complete ${b}, bring ${noPic.length} photos?`),'📥 '+T('جيبهم','Bring'),t('cancel'))||busy)return;
  busy=true;data.redraw();try{if(p.writes.length)await data.saveAll(p.writes);const n=await pics(R.pics);toast(T(`✓ تم: ${a} جديد، ${b} اتكمّلوا، ${n} صورة`,`✓ ${a} added, ${b} completed, ${n} photos`))}catch(e){console.error(e);toast(t('saveFail'))}busy=false;data.redraw()};
