/* حصصي من أراضي الإرث: بتنقرا من «قسمة الإرث» (الوضع الحالي بعد التبديل والشراء والبيع)، وبتنضاف للأملاك بكبسة.
   القسمة نفسها ما بتتغيّر أبداً، وكل قطعة بتنضاف مرة وحدة */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import * as V from './vault.js';
import {loadS,ST} from './lg_shim.js';
import {lgHas} from './lg.js';
import {options} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,nf=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:1}),r1=n=>Math.round(n*10)/10;
let C=null,loading=null,bad=false,cc='PS',OFF=new Set();
const need=()=>loading||(loading=import('./lg_core.js').then(m=>{C=m;data.redraw()}).catch(e=>{bad=true;console.warn('myland',e);data.redraw()}));
/* الحساب دايماً على الوضع الحالي، مهما كانت شاشة القسمة مفتوحة على شو */
const now=f=>{loadS();const v=ST.herV;ST.herV='cur';try{return f()}finally{ST.herV=v}};
const me=names=>{const u=data.get('user',V.me()?.id)||{};if(names.includes(u.hlMe))return u.hlMe;
  const h=data.list('heir').find(r=>!r._del&&/^(أنا|انا)$/.test(String(r.role||'').trim())),w=norm(u.shown||V.me()?.name||'').split(' ')[0];return names.find(n=>h&&n===h.short)||names.find(n=>w&&norm(n).split(' ')[0]===w)||''};
/* حصص أي شخص هلأ (لكشف الشخص): null = لسا عم تتحمّل */
export const sharesOf=n=>C?now(()=>C.herMine(n)):(need(),null);
/* كل حصة: جديدة، أو مضافة، أو مساحتها تغيّرت، أو في عقار بنفس الاسم */
export function plan(n){const P=data.list('prop').filter(p=>!p._del);return now(()=>C.herMine(n)).map(x=>{const p=P.find(p=>p.hl===x.id),a=r1(x.area),like=!p&&P.find(p=>[p.name,p.location].some(s=>s&&norm(s)===norm(x.loc)));return {...x,a,p,like,st:p?(a&&r1(+p.area||0)!==a?'upd':'ok'):like?'like':'new'}})}
const land=x=>{const b=x.k?r1(x.area*x.buy/x.k):0,all=x.buy&&x.buy>=x.k-1e-9;return {area:x.a||'',how:x.buy?(all?'buy':'mix'):'inh',areaB:x.buy&&!all?b:'',areaI:x.buy&&!all?r1(x.a-b):''}};
/* ملك جديد بدون المرور بالقسمة */
export const addOwn=()=>`<div class="lcard np ownadd"><b>➕ ${T('ملك جديد؟ ضيفه من هون مباشرة','New property? Add it here')}</b><a class="btn p" href="${KINDS.prop.home}/new">🏢 ${T('عقار (شقة، محل، أرض…)','Property')}</a><a class="btn" href="${KINDS.prop.home}/new/kind:land,how:inh">🌳 ${T('أرض ورثة مش بالقسمة','Inherited land not in the division')}</a><small class="mut">${T('ما في داعي تصنّفه بقسمة الإرث. القسمة بس للأراضي اللي مع باقي الورثة.','No need to classify it in the division; that is only for land shared with the other heirs.')}</small></div>`;
export function myLandBody(){return addOwn()+mineBody()}
function mineBody(){
  if(!lgHas('her'))return `<p class="none">${T('قسمة الإرث لسا ما انجابت من الموقع القديم.','The inheritance division has not been imported yet.')} <a href="#/settings/import">⬇️ ${T('استيراد','Import')}</a></p>`;
  if(bad)return `<p class="info warnbox">⚠ ${T('ما قدرت أقرأ القسمة. جرّب تحدّث الصفحة.','Could not read the division. Reload the page.')}</p>`;if(!C){need();return '<p class="none">⏳ …</p>'}
  const names=now(()=>C.herNames()),m=me(names),L=m?plan(m):[],todo=L.filter(x=>x.st!=='ok'),on=x=>x.st!=='ok'&&(x.st==='like'?OFF.has('+'+x.id):!OFF.has(x.id)),n=L.filter(on).length,A=L.reduce((s,x)=>s+x.a,0),O=L.reduce((s,x)=>s+x.olive,0);
  return `<section class="panel"><h2>🌳 ${T('حصصي من أراضي الإرث','My shares of the inherited land')}</h2><p class="mut">${T('محسوبة من قسمة الإرث على وضعها هلأ: بعد التبديل والشراء والتنازل والبيع. القسمة نفسها ما بيتغيّر فيها إشي.','Worked out from the division as it stands now. The division itself is not changed.')}</p>
   <div class="boxf np"><label>${T('اسمي بالقسمة','My name in the division')}<select data-change="mlWho" id="mlwho"><option value="">${T('اختار اسمك…','Choose…')}</option>${names.map(x=>`<option ${x===m?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label>${T('الأراضي بأي دولة؟','Country')}<select data-change="mlCc">${options({t:'country'}).map(o=>`<option value="${o.v}" ${o.v===cc?'selected':''}>${esc((o.i||'')+o.l)}</option>`).join('')}</select></label></div></section>
  ${!m?'':`<div class="k kpis"><div class="main"><small>${T('مجموع حصتي','My total')}</small><b dir="ltr">${nf(A)} m²</b></div><div><small>${T('القطع','Plots')}</small><b>${L.length}</b></div><div><small>🫒 ${T('زيتون','Olives')}</small><b>${nf(O)}</b></div><div><small>${T('مضافة لأملاكي','In my property')}</small><b>${L.filter(x=>x.p).length}</b></div></div>
  <section class="panel">${L.length?`<div class="tw"><table class="stmt" id="mltab"><thead><tr><th class="np"></th><th>${T('القطعة','Plot')}</th><th>${T('حصتي','My share')}</th><th class="num">${T('مساحة حصتي (م²)','My area (m²)')}</th><th class="num">${T('من أصل','Out of')}</th><th class="num">🫒</th><th>${T('ملاحظات','Notes')}</th><th>${T('الحالة','Status')}</th></tr></thead><tbody>${L.map(x=>`<tr><td class="np">${x.st==='ok'?'':`<input type="checkbox" data-change="mlOn" data-v="${esc(x.id)}" ${on(x)?'checked':''} aria-label="${esc(x.loc)}">`}</td><td>${x.no?`<small class="mut">${esc(x.no)}</small> `:''}<b>${esc(x.loc)}</b></td><td>${esc(x.fr)}</td><td class="num"><b>${x.a?nf(x.a):'—'}</b></td><td class="num">${x.tot?nf(x.tot):''}</td><td class="num">${x.olive?nf(x.olive):''}</td><td><small>${esc([...x.notes,x.oth.length?T('مع: ','With: ')+x.oth.join('، '):''].filter(Boolean).join(' · '))}</small></td><td>${x.p?`<a href="${KINDS.prop.home}/${esc(x.p.id)}">${x.st==='ok'?'✅ '+T('بأملاكك','Added'):'🔄 '+T('المساحة تغيّرت','Area changed')}</a>`:x.like?`<a href="${KINDS.prop.home}/${esc(x.like.id)}">⚠ ${T('في عقار بنفس الاسم','Same name exists')}</a>`:'🆕'}</td></tr>`).join('')}</tbody></table></div>
   <p class="row start np"><button class="btn p" data-act="mlAdd" ${n?'':'disabled'}>＋ ${n?T(`ضيف أو حدّث ${n} بأملاكي`,`Add or update ${n}`):todo.length?T('علّم القطع اللي بدك إياها','Tick the plots you want'):T('كل حصصك موجودة بأملاكك ✓','All added ✓')}</button><a class="btn" href="#/property/inherit">🌳 ${T('قسمة الإرث','Division')}</a></p>`:`<p class="none">${T('ما في حصص حالية بهالاسم.','No current shares under this name.')}</p>`}</section>`}`}
changes.mlWho=async i=>{OFF.clear();await data.save('user',V.me().id,{hlMe:i.value});data.redraw()};
changes.mlCc=i=>{cc=i.value};
changes.mlOn=i=>{const v=i.dataset.v,k=OFF.has('+'+v)||i.checked&&!OFF.has(v)?'+'+v:v;OFF.has(k)?OFF.delete(k):OFF.add(k);data.redraw()};
let busy=false;
actions.mlAdd=async()=>{if(busy||!C)return;busy=true;try{const names=now(()=>C.herNames()),m=me(names);if(!m)return;const L=plan(m).filter(x=>x.st!=='ok'&&(x.st==='like'?OFF.has('+'+x.id):!OFF.has(x.id))),back=[];
  const W=L.map(x=>{const g=land(x);if(x.p){back.push(['prop',x.p.id,Object.fromEntries(Object.keys(g).map(k=>[k,x.p[k]??'']))]);return ['prop',x.p.id,g]}
    const id='hl-'+x.id.replace(/[^\w-]/g,'_');back.push(['prop',id,{_del:true}]);
    return ['prop',id,{_del:false,_arc:false,hl:x.id,country:cc,name:x.loc+(x.fr&&x.fr!=='كامل'?' – '+x.fr:''),kind:'land',location:x.loc,...g,from:T('قسمة الإرث','Inheritance division'),has:x.olive?T(`زيتون: ${nf(x.olive)}`,`Olive trees: ${nf(x.olive)}`):'',memo:[x.tot?T(`مساحة القطعة كاملة ${nf(x.tot)} م²`,`Whole plot ${nf(x.tot)} m²`):'',...x.notes,x.oth.length?T('الشركاء: ','Partners: ')+x.oth.join('، '):''].filter(Boolean).join('\n')}]});
  if(!W.length)return;await data.saveAll(W);OFF.clear();toast(T(`✓ انضافت ${W.length} قطعة لأملاكك`,`✓ ${W.length} plots saved`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(back);data.redraw()}});data.redraw()}finally{busy=false}};
{const o=KINDS.prop.head;KINDS.prop.head=(...a)=>(o?o(...a):'')+(lgHas('her')?`<p class="np"><a class="btn" href="#/property/mine">🌳 ${T('أراضيي من الإرث','My inherited land')}</a></p>`:'')}
