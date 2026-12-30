/* شاشة الإدخال الموحّدة. كل الشاشات بتنبني من وصفها بـ kinds.js.
   المسودة: كل كتابة بتنحفظ مشفّرة على الجهاز خلال ثلث ثانية، وبترجع لحالها لما تفتح نفس الشاشة. */
import {KINDS,fieldsOf,tpOf,TP} from './kinds.js';
import {TYPES,Bad,west,options,labelOf,canAdd,addItem,chips,items,itemName,isEmpty,titleOf} from './fields.js';
import {check as checkRec,after,isAncestor,fullName} from './people.js';
import {checkTx,confirmTx} from './money.js';
import * as cc from './ccbar.js';
import * as rw from './rows.js';
import {flip} from './keys.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {ago} from './fmt.js';
import {netPic} from './netpic.js';
import {tiles,paintThumbs,openViewer,isViewing} from './viewer.js';
import {$,esc,norm,toast,ask,actions} from './ui.js';
let S=null,timer,queue=Promise.resolve();
/* ret: شاشة بتستنى شخص جديد · pre: قيم أولية · give: الشخص اللي انضاف */
const ret=new Map(),pre=new Map(),give=new Map();
let hop=false;
/* فتحنا ملف شخص أو عقار من زر جنب الحقل: بعد الحفظ أو الرجوع منرجع لنفس الشاشة */
const from=new Map();
/* قيم الشاشة المفتوحة (لقوائم الاقتراح) */
export const peek=()=>S?.raw||{};
/* نموذج جديد معبّى مسبقاً، وبعد الحفظ أو الرجوع بيرجع لـ back */
export function prefill(kind,f,country,back){const tok='n:'+newId();ret.set(tok,{hash:back,key:'',f:''});cc.want(kind,country);pre.set(tok,f);location.hash=KINDS[kind].home+'/new/'+tok}
/* الأزرار السريعة باليومية: نفس شاشة الأسطر، معبّاية. o.need = خانة لازم تتعبّى، o.ap = خطوة الحساب */
const quick=new Map();
export function openQuick(tok,f,o={}){quick.set(tok,{f,o});if(o.cc)cc.want('tx',o.cc);location.hash=KINDS.tx.home+'/new/'+tok}
/* انتقال لإضافة شخص مش خروج من الشاشة */
export const hopping=()=>{const h=hop;hop=false;return h};
const J=JSON.stringify,fid=f=>'f_'+f,go=h=>{location.hash=h};
const visible=f=>!S.F[f].when||S.F[f].when(S.raw);
const changed=f=>J(S.raw[f])!==S.orig[f];
export const dirty=()=>!!S&&(Object.keys(S.F).some(f=>changed(f)||S.loose[f])||!!S.multi&&S.rows.some((r,i)=>i!==S.at&&rw.filled(r)));
function open(kind,id,copy,tok=''){
  const key=kind+'|'+(copy?'new':id||'new')+(tok?'|'+tok:''),way=key+(copy?id:'');if(S?.way===way)return true;
  flush();const rec=id?data.get(kind,id):null,F=fieldsOf(kind);if(id&&(!rec||rec._del))return false;
  const links=Object.fromEntries(tok.split(',').map(x=>{const i=x.indexOf(':');return [x.slice(0,i),x.slice(i+1)]}).filter(([f,v])=>F[f]?.t==='person'&&data.get('person',v)||F[f]?.t==='select'&&F[f].o?.some(o=>o[0]===v)||F[f]?.t==='rec'&&data.get(F[f].of,v)));
  S={kind,key,way,F,tok,home:Object.entries(links).find(([f])=>F[f].t==='person')?.[1]||'',id:copy?null:id,raw:{},orig:{},base:{},err:{},loose:{},en:{},from:0,enc:data.draftKey(kind)};
  const blank={};
  for(const f in F){
    const T=TYPES[F[f].t],v=rec&&!(copy&&F[f].t==='date')?rec[f]:undefined;
    blank[f]=T.raw(F[f].def&&!S.id?F[f].def():undefined);S.raw[f]=rec&&F[f].from?F[f].from(rec):v===undefined?structuredClone(blank[f]):T.raw(v);if(links[f])S.raw[f]=links[f];if(tok&&f==='roles'&&kind==='person'&&(links.fa||links.mo))S.raw[f]=['fam'];
    S.orig[f]=J(copy?blank[f]:S.raw[f]);if(S.id)S.base[f]=data.heads(kind,S.id,f);
  }
  const Q=kind==='tx'&&!id&&quick.get(tok);if(Q){for(const f in Q.f)if(F[f]){S.raw[f]=structuredClone(Q.f[f]);S.orig[f]=J(S.raw[f]);blank[f]=structuredClone(Q.f[f])}S.ap=structuredClone(Q.o.ap||{});S.need=Q.o.need;if(S.need)S.F={...F,[S.need]:{...F[S.need],req:1}}}
  const d=!copy&&data.draft(key);if(d){for(const f in d.raw)if(F[f])S.raw[f]=d.raw[f];Object.assign(S.loose,d.loose);if(d.base)S.base=d.base;S.from=d.t}
  const P=pre.get(tok);if(P&&!d){for(const f in P)if(F[f])S.raw[f]=P[f];later()}
  cc.init(S,d);
  if(kind==='tx'&&!id&&!ret.has(tok))rw.start(S,blank,d);
  if(give.has(key)){const {f,v}=give.get(key);give.delete(key);S.raw[f]=v;delete S.loose[f];later()}
  if(copy)later();
  return true;
}
export function close(){flush();S=null;from.clear()}
export const forget=()=>from.clear();
/* تعديل سجل من صفحة قائمة (المقارنة)، والحفظ أو الإلغاء بيرجّعوا لنفس الصفحة */
export const editBack=(k,id)=>{from.set(k+'/'+id,location.hash);hop=true;go(KINDS[k].home+'/'+id+'/edit')};
/* ---- المسودة ---- */
function later(){clearTimeout(timer);timer=setTimeout(flush,300);mark()}
export function flush(){
  clearTimeout(timer);timer=0;if(!S||S.done)return queue;
  const s=S,raw={};for(const f in s.F)if(changed(f))raw[f]=s.raw[f];
  const many=s.multi&&s.rows.length>1;if(many)rw.stash(s);
  const d=many||Object.keys(raw).length||Object.keys(s.loose).length?{raw:structuredClone(raw),loose:{...s.loose},base:s.base,t:Date.now(),...(many?{rows:structuredClone(s.rows),at:s.at}:{})}:null;
  const sig=J([d?.raw,d?.loose,d?.rows,d?.at]);if(sig===s.sig||(!d&&!s.sig&&!s.from))return queue;s.sig=sig;
  return queue=queue.then(()=>data.putDraft(s.key,d,s.enc)).catch(e=>{s.sig='';console.warn('draft:',e?.name);toast(t('draftFail'))});
}
function mark(){const e=$('#fstate');if(!e)return;const k=dirty()?'stDraft':S.id?'stEdit':'stNew';e.textContent=t(k);e.className='badge '+k}
/* ---- الرسم ---- */
const OPENS=['person','acct','rec'],ofK=f=>S.F[f].of||S.F[f].t,linked=f=>{const r=S.raw[f]&&data.get(ofK(f),S.raw[f]);return !!r&&!r._del};
const label=(f,x)=>`<span class="lb"><label ${['yes','select','files','flags'].includes(x.t)?'':`for="${fid(f)}"`} id="${fid(f)}_n">${esc(pick(x.n))}${x.req?` <b class="rq" aria-hidden="true">*</b>`:''}</label>${(x.ar||x.en)&&prefs.lang==='ar'?`<button type="button" class="kb" data-kb="${f}" aria-label="${esc(t('kbHint'))}" title="${esc(t('kbHint'))}"></button>`:''}${OPENS.includes(x.t)?`<button type="button" class="opb" data-act="fOpen" data-v="${f}" ${linked(f)?'':'hidden'}>✏️ ${t(x.t==='person'?'fOpenP':'fOpenR')}</button>`:''}</span>${x.h?`<small class="fh">${esc(pick(x.h))}</small>`:''}`;
const one=(f,row)=>{let x=S.F[f];if(row===true)x=f==='dir'?{...x,o:rw.DIR}:f==='memo'&&!String(S.raw.memo).includes('\n')?{...x,t:'text'}:x;return `<div class="fld ${row===true?'c-'+f:x.wide||cc.scoped(S,f)&&S.kind!=='lease'?'wide2':''}" data-f="${f}" ${visible(f)&&!x.quiet?'':'hidden'}>${cc.barTo(S,f)}${label(f,x)}${cc.stepBox(S,f)}${TYPES[x.t].html(fid(f),x,S.raw[f])}<p class="err" id="${fid(f)}_e" role="alert"></p><p class="note" id="${fid(f)}_w"></p></div>`};
export function formPage(kind,id,copy,tok){
  const K=KINDS[kind];if(!open(kind,id,copy,tok))return null;S.up=false;
  const secs=K.sections,nm1=pick(S.kind==='person'?TP[tpOf(S.raw)][1]:K.one),title=t(S.id?'editX':'newX',{x:nm1});
  return {title,form:true,key:'',html:`<div class="fhead"><button class="ib" data-act="fBack" aria-label="${esc(t('back'))}"><span class="bk" aria-hidden="true"></span></button><span class="ic">${K.icon}</span><h1>${esc(title)}</h1><span id="fstate"></span></div>
   ${S.from?`<p class="info" id="fdraft">${t('draftBack',{x:ago(S.from)})} <button class="lk" data-act="fDrop">${t('draftDrop')}</button></p>`:''}${ret.has(tok)?`<p class="info">${t('backAfter')}</p>`:from.has(kind+'/'+S.id)?`<p class="info">↩ ${t('backEdit')}</p>`:kind==='marriage'?`${S.home&&!S.id?`<p class="info">💍 ${t('whoSpouse')}</p>`:''}<details class="info"><summary>❓ ${t('marHelpT')}</summary><ol>${t('marHelp').split('|').map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`:''}<p class="info warnbox" id="fnew" hidden>${t('changedWhile')}</p>
   ${secs.length>1?`<div class="fsecs" role="group" aria-label="${esc(t('sections'))}">${secs.map((s,i)=>`<button data-act="fSec" data-v="${i}">${s.icon} ${esc(pick(s.n))}<span class="reddot" data-sd="${i}" hidden></span></button>`).join('')}</div>`:''}
   <form id="rec" novalidate ${S.multi?'class="mr"':''}>${secs.map((s,i)=>`<section class="panel fsec ${s.fold&&s.fold(S.raw)&&!Object.keys(s.f).some(f=>S.F[f].t!=='files'&&(S.need===f||S.loose[f]||S.raw[f]&&typeof S.raw[f]!=='object'))?'fcl':''}" id="sec${i}"><h2>${s.icon} ${esc(pick(s.n))}${S.multi&&i?'<span data-rn></span>':''}${s.fold?` <button type="button" class="ib" data-act="fFold" data-v="${i}" aria-label="${esc(t('foldT'))} ${esc(pick(s.n))}"><span class="chev" aria-hidden="true"></span></button>`:''}</h2>${i?'':cc.bar(S)}<div class="fgrid">${(S.multi&&!i?rw.HEAD:Object.keys(s.f)).map(f=>one(f)).join('')}</div>${S.multi&&!i?`<div id="txrbox">${rw.html(S,one)}</div>`:''}</section>`).join('')}</form>
   <div class="fbar"><button class="btn p" data-act="fSave">💾 ${t('save')}</button>${S.id?`<button class="btn" data-act="fDrop">${t('dropEdit')}</button>`:`<button class="btn" data-act="fSaveNew">${t('saveNew')}</button>${S.multi&&rw.DRAFT.on()?`<button class="btn" data-act="fDraft">🟡 ${rw.DRAFT.name()}</button>`:''}<button class="btn" data-act="fClear">🧽 ${t('clearAll')}</button>${S.home||ret.has(tok)?`<button class="btn" data-act="fBack">${t(ret.has(tok)?'cancel':'laterBtn')}</button>`:''}`}</div>`};
}
/* بعد ما تنرسم الشاشة */
const dress=()=>{show();for(const f in S.F){kbMark(f);if(S.loose[f])looseText(f);if(S.err[f])err(f,S.err[f]);dup(f)}if(S.multi)rw.paint(S,t('save'))};
/* تبديل السطر المفتوح: بينرسموا الأسطر وتفاصيل السطر بس، والحساب اللي فوق بيضل مكانه */
function rowsDraw(f){
  S.up=false;$('#txrbox').innerHTML=rw.html(S,one);KINDS[S.kind].sections.forEach((s,i)=>{if(i)$('#sec'+i+' .fgrid').innerHTML=Object.keys(s.f).map(x=>one(x)).join('')});
  S.up=true;dress();paintThumbs();if(f){const i=$('#'+fid(f)),b=i?.matches('input,textarea')?i:i&&$('button',i);b?.focus({preventScroll:true});b?.closest('.txr')?.scrollIntoView({block:'nearest'})}later();
}
const rowOk=()=>S?.multi&&!S.busy&&(S.adding?(toast(t('filesBusy')),false):true);
actions.txrGo=v=>{if(!rowOk())return;const [i,f]=v.split('~');rw.stash(S);rw.load(S,+i);rowsDraw(f)};
actions.txrNew=f=>{if(!rowOk())return;rw.stash(S);const n=S.rows.length-1;if(rw.filled(S.rows[n]))rw.add(S);else rw.load(S,n);rowsDraw(f||'date')};
actions.txrDel=v=>{if(!rowOk())return;const s=S;rw.stash(S);const was=structuredClone({rows:S.rows,at:S.at});rw.del(S,+v);rowsDraw('');if(rw.filled(was.rows[+v]))toast(t('deleted'),{label:t('undo'),fn:()=>{if(S!==s||!rowOk())return;S.rows=was.rows;rw.load(S,was.at);rowsDraw('')}})};
actions.txrF=v=>{if(!rowOk())return;if(+v!==S.at){rw.stash(S);rw.load(S,+v);rowsDraw('')}$('#sec2').scrollIntoView({block:'center',behavior:'smooth'})};
/* آخر خانة بالسطر: السطر اللي بعده، وإذا ما في بينعمل جديد */
const rowNext=()=>{if(!S.raw.amount.a&&!S.loose.amount)return $('#f_amount').focus();if(S.at<S.rows.length-1)actions.txrGo(S.at+1+'~date');else actions.txrNew('date')};
export function mounted(){if(!S||!$('#rec'))return;S.up=true;mark();dress();check();if(!S.id&&!dirty()&&matchMedia('(pointer:fine)').matches)$('#rec input')?.focus()}
export function check(){const e=$('#fnew');if(S?.id&&e)e.hidden=!Object.keys(S.F).some(f=>J(data.heads(S.kind,S.id,f))!==J(S.base[f]||[]))}
const kbLang=f=>S.F[f].en?(S.en[f]?'':'en'):S.F[f].ar?(S.en[f]?'':'ar'):'';
function kbMark(f){const b=$(`[data-kb="${f}"]`);if(b){b.textContent=kbLang(f)==='ar'?t('kbAr'):kbLang(f)==='en'?'EN':t('kbOff');b.classList.toggle('off',!kbLang(f))}}
function err(f,e){S.err[f]=e;const p=$('#'+fid(f)+'_e'),i=$('#'+fid(f));if(!p)return;p.textContent=e?t(e.message,e.vars):'';i?.toggleAttribute('aria-invalid',!!e);dots()}
function dots(){KINDS[S.kind].sections.forEach((s,i)=>{const d=$(`[data-sd="${i}"]`);if(d)d.hidden=!Object.keys(s.f).some(f=>S.err[f]&&visible(f))})}
function dup(f){
  if(!S.F[f].dup)return;const w=norm(S.raw[f]),r=w&&data.list(S.kind).find(r=>r.id!==S.id&&norm(r[f])===w&&!(S.kind==='acct'&&S.raw.no&&r.no&&S.raw.no!==r.no)),p=$('#'+fid(f)+'_w'),full=S.kind==='person'?fullName(S.raw[f],S.raw.fa):'';if(!p)return;
  p.innerHTML=r?`⚠ ${t('dupWarn')} <a href="${KINDS[S.kind].home}/${esc(r.id)}">${esc(r[f])}</a>${!S.id&&S.kind==='person'&&(ret.has(S.tok)||S.home)?` <button type="button" class="btn" data-fh="same:${esc(r.id)}">✓ ${t('samePut')}</button>`:''}`:full?`<button type="button" class="btn" data-fh="full">💡 ${t('makeFull',{x:esc(full)})}</button>`:'';
}
/* الشخص موجود أصلاً: بينربط هون بدل ما ينعمل مرة ثانية */
async function same(id){
  const s=S,R=ret.get(s.tok);
  if(R){await drop(s);ret.delete(s.tok);give.set(R.key,{f:R.f,v:id});return go(R.hash)}
  const L=Object.fromEntries(['fa','mo'].filter(f=>s.tok.includes(f+':')).map(f=>[f,s.raw[f]]).filter(x=>x[1])),r=data.get('person',id),was={};
  for(const f in L){if(isAncestor(id,L[f]))return toast(t('cycle'));was[f]=r[f]||''}
  if(Object.keys(L).some(f=>was[f]&&was[f]!==L[f])&&!await ask(t('otherParent',{x:titleOf('person',r)}),t('change'),t('cancel')))return;
  try{await data.save('person',id,L)}catch(e){console.error(e);return toast(t('saveFail'))}
  await drop(s);go(KINDS.person.home+'/'+s.home);toast(t('linkedX',{x:titleOf('person',r)}),{label:t('undo'),fn:()=>data.save('person',id,was)});
}
/* اسم مش موجود بحقل شخص: بتنفتح بطاقته كاملة، وبعدها بنرجع لنفس المكان */
async function nest(f,name,d,tp){
  const s=S,tok='n:'+newId();delete s.loose[f];later();await flush();if(S!==s)return;
  ret.set(tok,{hash:location.hash,key:s.key,f});pre.set(tok,{name,...(tp?{tp}:{}),...(d.g?{g:d.g}:{})});hop=true;go(KINDS.person.home+'/new/'+tok);
}
/* أقسام كل حقولها مخفية بتختفي كمان */
function show(){KINDS[S.kind].sections.forEach((s,i)=>{const off=!Object.keys(s.f).some(visible),a=$('#sec'+i),b=$(`.fsecs [data-v="${i}"]`);if(a)a.hidden=off;if(b)b.hidden=off})}
function set(f,v){const c0=S.multi&&S.raw.amount.c;S.raw[f]=v;const P=KINDS[S.kind].onSet?.(f,v,S.raw);if(P)for(const x in P){S.raw[x]=P[x];const c=$('#'+fid(x)+'_c'),i=$('#'+fid(x));if(c)c.value=P[x].c;else if(i?.matches('input')){delete S.loose[x];i.value=labelOf(S.F[x],P[x])||''}}cc.touched(S,f);if(S.multi){rw.pair(S);if(f!=='amount')rw.coins(S,c0);if(f==='date')rw.day(S);cc.paint(S)}if(S.err[f])err(f,null);for(const x in S.F)if(S.F[x].when)$(`[data-f="${x}"]`).hidden=!visible(x);show();dots();dup(f);const ob=$(`[data-act=fOpen][data-v="${f}"]`);if(ob)ob.hidden=!linked(f);if(f==='fa'&&S.F.name)dup('name');if(S.multi){if(f==='type'&&S.up)rowsDraw('');else rw.paint(S,t('save'))}later()}
/* اختيار من برّا الحقل (خطوات الحساب) */
export function putField(f,v){if(!S||!S.F[f])return;delete S.loose[f];set(f,v);const i=$('#'+fid(f));if(i?.matches('input'))i.value=labelOf(S.F[f],v)}
/* ---- الحفظ ---- */
/* حفظ كل الأسطر مرة وحدة: يا بينحفظوا كلهم يا ولا واحد */
async function saveRows(again){
  const s=S,at=s.at,out=[];rw.stash(s);let bad=-1;
  for(let i=0;i<s.rows.length;i++){
    const r=s.rows[i];r.bad=false;if(!rw.filled(r))continue;rw.load(s,i);const v=vet(s);
    if(v.first){r.bad=!rw.HEAD.includes(v.first);if(bad<0)bad=i}else out.push(v);
  }
  if(bad>=0||!out.length){rw.load(s,Math.max(0,bad));const v=vet(s);rowsDraw('');for(const f in v.E)err(f,v.E[f]);return stop(v.first)}
  rw.load(s,at);s.busy=true;
  const ok=await ask(rw.sure(s,out.map(o=>o.now)),t('saveIt'),t('cancel'));if(!ok||S!==s){s.busy=false;return}
  const L=out.map(o=>['tx',newId(),o.vals]);
  try{
    const ids=L.flatMap(x=>(x[2].files||[]).map(f=>f.i));if(ids.length)await data.files().keep(ids);
    await data.saveAll(L);s.done=true;clearTimeout(timer);await queue;await data.putDraft(s.key,null,s.enc);data.setCoin(L.at(-1)[2].amount.c);
  }catch(e){console.error(e);s.busy=false;s.done=false;return toast(t('saveFail'))}
  if(again)cc.keep(s);if(S===s)S=null;pre.delete(s.tok);const home=KINDS.tx.home;
  toast(L.length>1?rw.done(L.length):t('savedX',{x:titleOf('tx',data.get('tx',L[0][1]))}));
  if(again){if(location.hash.startsWith(home+'/new'))data.redraw(true);else go(home+'/new')}else go(s.home?KINDS.person.home+'/'+s.home:L.length>1?home:home+'/'+L[0][1]);
}
/* كل الأسطر مسودات باليومية: اللي ناقصه حساب أو شخص عادي، بس المبلغ والتاريخ لازم */
actions.fDraft=async()=>{
  if(!S?.multi||S.busy)return;const s=S,at=s.at,L=[];if(s.adding)return toast(t('filesBusy'));rw.stash(s);
  for(let i=0;i<s.rows.length;i++){if(!rw.filled(s.rows[i]))continue;rw.load(s,i);const v=vet(s,f=>f!=='amount'&&f!=='date');if(v.first){rowsDraw('');for(const f in v.E)err(f,v.E[f]);return stop(v.first)}L.push(v.now)}
  rw.load(s,at);if(!L.length){rowsDraw('');err('amount',new Bad('required'));return stop('amount')}
  s.busy=true;try{const no=await rw.DRAFT.save(L);if(no){s.busy=false;return toast(no)}s.done=true;clearTimeout(timer);await queue;await data.putDraft(s.key,null,s.enc)}catch(e){console.error(e);s.busy=false;s.done=false;return toast(t('saveFail'))}
  if(S===s)S=null;go(KINDS.tx.home);
};
function stop(f){const i=$('#'+fid(f));(i.matches('input,textarea,button')?i:$('button',i)).focus({preventScroll:true});i.closest('.fld').scrollIntoView({block:'center'});return toast(t('fixFields'))}
/* فحص اللي بالشاشة: vals للحفظ، now كل الظاهر، E الأخطاء */
function vet(s,lax){
  const vals={},now={},E={};let first=null;
  for(const f in s.F){
    if(!visible(f))continue;
    try{if(s.loose[f])throw new Bad(canAdd(s.F[f])?'looseAdd':'loosePick');const v=TYPES[s.F[f].t].value(s.raw[f],s.F[f]);if(s.F[f].req&&isEmpty(v)&&!lax?.(f))throw new Bad('required');now[f]=v;if(!isEmpty(v))vals[f]=v}catch(x){if(!(x instanceof Bad))throw x;E[f]=x;first||=f}
  }
  if(!first&&!lax){const bad={...checkRec(s.kind,now,null),...checkTx(s.kind,now,null)};for(const f in bad){E[f]=new Bad(bad[f]);first||=f}}
  return {vals,now,E,first};
}
async function save(again){
  if(!S||S.busy)return;if(S.adding)return toast(t('filesBusy'));if(S.multi&&S.rows.length>1)return saveRows(again);const s=S,vals={};let first=null;
  for(const f in s.F){
    if(!visible(f)){if(s.id&&s.F[f].wipe&&isEmpty(s.raw[f])&&changed(f))vals[f]='';continue}let e=null,v;
    try{if(s.loose[f])throw new Bad(canAdd(s.F[f])?'looseAdd':'loosePick');v=TYPES[s.F[f].t].value(s.raw[f],s.F[f]);if(s.F[f].req&&isEmpty(v))throw new Bad('required')}catch(x){if(!(x instanceof Bad))throw x;e=x}
    err(f,e);if(e){first||=f;continue}
    if(s.id?changed(f):!isEmpty(v))vals[f]=v;
  }
  const now={};if(!first){for(const f in s.F)if(visible(f))now[f]=TYPES[s.F[f].t].value(s.raw[f],s.F[f]);const bad={...checkRec(s.kind,now,s.id),...checkTx(s.kind,now,s.id)};for(const f in bad){err(f,new Bad(bad[f]));first||=f}}
  if(first)return stop(first);
  if(s.kind==='tx'){const q=confirmTx(now,s.id);if(q){s.busy=true;const ok=await ask(q,t('saveIt'),t('cancel'));s.busy=false;if(!ok||S!==s)return}}
  if(KINDS[s.kind].sure){s.busy=true;const ok=await KINDS[s.kind].sure(now,s.id);s.busy=false;if(!ok||S!==s)return}
  const id=s.id||newId(),home=KINDS[s.kind].home;let A={};s.busy=true;
  try{
    const ids=Object.keys(vals).filter(f=>s.F[f].t==='files').flatMap(f=>(vals[f]||[]).map(x=>x.i));if(ids.length)await data.files().keep(ids);
    if(Object.keys(vals).length)await data.save(s.kind,id,vals,s.base);
    s.done=true;clearTimeout(timer);await queue;await data.putDraft(s.key,null,s.enc);
    for(const f in vals)if(s.F[f].t==='money'&&vals[f])data.setCoin(vals[f].c);
    A=await after(s.kind,id,vals,!s.id).catch(e=>{console.error(e);return {}});
  }catch(e){console.error(e);s.busy=false;s.done=false;return toast(t('saveFail'))}
  if(again)cc.keep(s);if(S===s)S=null;
  const R=ret.get(s.tok),name=titleOf(s.kind,data.get(s.kind,id));pre.delete(s.tok);
  if(R){ret.delete(s.tok);give.set(R.key,{f:R.f,v:id});hop=true;toast(t('savedX',{x:name}));return go(R.hash)}
  const bk=s.id&&from.get(s.kind+'/'+s.id);from.delete(s.kind+'/'+s.id);
  /* الشخص انحفظ خلص. إضافة الزوجة سؤال، مش إجبار */
  if(A.go&&!s.tok&&!again){if(await ask(t(A.ask),t('marYes'),t('marNo'))){hop=true;return go(A.go)}}
  if(bk){hop=true;toast(t('savedX',{x:name}));return go(bk)}
  toast(t('savedX',{x:name})+(A.say?' · '+t(A.say):''),!again&&!s.id&&!s.tok?{label:t('addAnother'),fn:()=>go(home+'/new')}:null);
  if(again){if(location.hash.startsWith(home+'/new'))data.redraw(true);else go(home+'/new')}else go(s.home?KINDS.person.home+'/'+s.home:home+'/'+id);
}
actions.fSave=()=>save(false);
actions.fSaveNew=()=>save(true);
actions.fDropTo=h=>{if(!S)return go(h);hop=true;return drop(S).then(()=>go(h))};
/* ✏️ جنب الحقل: ملف المختار بيفتح للتعديل */
actions.fOpen=async f=>{const s=S;if(!s||!linked(f))return;const k=ofK(f),id=s.raw[f];if(s.adding)return toast(t('filesBusy'));later();await flush();if(S!==s)return;from.set(k+'/'+id,location.hash);hop=true;go(KINDS[k].home+'/'+id+'/edit')};
actions.fBack=()=>{const k=S.tok,R=ret.get(k),fk=S.kind+'/'+S.id,bk=S.id&&from.get(fk);if(bk){from.delete(fk);hop=true;return go(bk)}if(R){hop=true;return drop(S).then(()=>{ret.delete(k);pre.delete(k);go(R.hash)})}go(S.home?KINDS.person.home+'/'+S.home:KINDS[S.kind].home+(S.id?'/'+S.id:''))};
actions.fFold=i=>$('#sec'+i).classList.toggle('fcl');
actions.fSec=i=>$('#sec'+i).classList.remove('fcl')||$('#sec'+i).scrollIntoView({block:'start',behavior:'smooth'});
async function drop(s){s.done=true;await queue;await data.putDraft(s.key,null,s.enc);if(S===s)S=null}
actions.fDrop=async()=>{const s=S;if(dirty()&&!await ask(t('dropAsk'),t('dropYes'),t('keepEdit')))return;await drop(s);const bk=s.id&&from.get(s.kind+'/'+s.id);if(bk){from.delete(s.kind+'/'+s.id);hop=true;return go(bk)}s.id?go(KINDS[s.kind].home+'/'+s.id):data.redraw(true)};
actions.fClear=()=>{
  const was=structuredClone({raw:S.raw,loose:S.loose,...(S.multi?{rows:S.rows,at:S.at}:{})}),way=S.way;for(const f in S.F)S.raw[f]=JSON.parse(S.orig[f]);S.loose={};S.err={};cc.init(S);if(S.multi)rw.reset(S);later();data.redraw();
  toast(t('cleared'),{label:t('undo'),fn:()=>{if(S?.way!==way)return;Object.assign(S,was);later();data.redraw()}});
};
/* ---- القائمة مع البحث والإضافة ---- */
const fieldOf=e=>e.closest?.('[data-f]')?.dataset.f;
const coinOf=i=>i.id.endsWith('_c')&&S.F[fieldOf(i)].t==='money';
const defOf=i=>{if(coinOf(i))return {t:'coin'};const d=S.F[fieldOf(i)];return d.t==='person'&&S.kind==='person'?{...d,not:S.id}:d};
actions.fCc=v=>{if(!S)return;const c0=S.multi&&S.raw.amount.c;for(const f of cc.pickCc(S,v))if(S.err[f])err(f,null);if(S.multi){rw.pair(S);rw.coins(S,c0);cc.paint(S);rw.paint(S,t('save'))}later();const i=document.activeElement;if(i?.matches('#rec [role=combobox]')&&!$('#'+i.id+'_l').hidden&&defOf(i).t==='acct'){cur=0;wide='';menu(i,'')}};
let cur=0,opts=[],wide='';
function menu(i,q){
  const d=defOf(i),f=fieldOf(i),ul=$('#'+i.id+'_l'),w=norm(q);
  opts=d.t==='acct'&&cc.scoped(S,f)?cc.acctOpts(S,f,q,wide===f):options(d,q).filter(o=>d.t!=='tags'||!S.raw[f].includes(o.v)).slice(0,d.t==='person'?400:60);
  if(d.t==='person'?w:canAdd(d)&&w&&!items(d.list).some(r=>[r.ar,r.en].some(x=>x&&norm(x)===w))){opts.push({add:west(q).trim()});if(d.t==='person'&&!d.g)opts.push({add:west(q).trim(),tp:'org'})}
  cur=Math.min(cur,Math.max(0,opts.length-1));
  ul.innerHTML=opts.map((o,n)=>`${o.g&&o.g!==opts[n-1]?.g?`<li class="ogrp ${o.cc&&o.g.length<4?'ogcc':''}" role="presentation">${esc(o.g)}</li>`:''}<li role="option" id="${i.id}_o${n}" data-o="${n}" aria-selected="${n===cur}" ${o.add||o.more?'class="addo"':''}>${o.add?`＋ ${esc(t(o.tp?'newOrg':d.t==='person'?'newPerson':'addX',{x:o.add}))}`:`${o.i?o.i+' ':''}${esc(o.l)}${o.d?` <small>${esc(o.d)}</small>`:''}`}</li>`).join('')||`<li class="none">${t(canAdd(d)?'typeToAdd':'noMatch')}</li>`;
  ul.hidden=false;i.setAttribute('aria-expanded','true');i.setAttribute('aria-activedescendant',opts.length?`${i.id}_o${cur}`:'');$('[aria-selected=true]',ul)?.scrollIntoView({block:'nearest'});
}
function shut(i){const ul=$('#'+i.id+'_l');if(ul&&!ul.hidden){ul.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')}}
async function choose(i,o){
  const f=fieldOf(i),d=defOf(i);let v=o.v;if(o.more){wide=f;cur=0;return menu(i,'')}if(o.add&&d.t==='person')return nest(f,o.add,d,o.tp);if(o.add){v=newId();const s=S;await addItem(d.list,o.add,v);if(S!==s||!i.isConnected)return}
  delete S.loose[f];
  if(d.t==='tags'){i.value='';if(!S.raw[f].includes(v))set(f,[...S.raw[f],v]);$('#'+fid(f)+'_t').innerHTML=chips(fid(f),d,S.raw[f]);cur=0;menu(i,'')}
  else{i.value=labelOf(d,v);set(f,coinOf(i)?{...S.raw[f],c:v}:v);shut(i)}
}
function looseText(f){const i=$('#'+fid(f)+(S.F[f].t==='money'?'_c':''));if(i)i.value=S.loose[f]}
/* ترك الحقل: إذا المكتوب مطابق بينختار لحاله، وإذا لأ بيضل وبينبّه وقت الحفظ */
function settle(i){
  const f=fieldOf(i),d=defOf(i),q=i.value.trim();shut(i);if(!f)return;
  if(!q){delete S.loose[f];if(d.t!=='tags'&&!coinOf(i)&&S.raw[f])set(f,'');else if(coinOf(i))i.value=S.raw[f].c||'';else later();return}
  if(d.t!=='tags'&&q===labelOf(d,coinOf(i)?S.raw[f].c:S.raw[f])){delete S.loose[f];return}
  const hit=options(d,q).filter(o=>norm(o.l)===norm(q)||norm(o.s).split(' ').includes(norm(q))&&d.t==='coin');
  if(hit.length===1)return choose(i,hit[0]).then(()=>shut(i));
  S.loose[f]=q;later();
}
/* ---- المرفقات ---- */
const filesF=()=>Object.keys(S?.F||{}).filter(f=>S.F[f].t==='files'&&visible(f));
function redrawFiles(f){const g=$('#'+fid(f)+'_g');if(g){g.innerHTML=tiles(S.raw[f]);paintThumbs()}}
async function addFiles(f,list){
  const L=[...list].slice(0,S?.F[f].one?1:undefined);if(!L.length||!S)return;const s=S;let bad='';s.adding=(s.adding||0)+L.length;const all=s.adding;navigator.storage?.persist?.();
  for(const x of L){
    const p=$('#'+fid(f)+'_p');if(S===s&&p)p.textContent=t('preparing',{a:all-s.adding+1,n:all});
    try{const it=await data.addFile(s.kind,x);if(S!==s){toast(t('filesStopped'));return}set(f,S.F[f].one?[it]:[...S.raw[f],it]);redrawFiles(f);if(it.t==='file'&&/^hei[cf]$/.test(it.e))bad=t('heicNote')}
    catch(e){if(S!==s)return;console.warn('files:',e?.message);bad=t(e?.kind||(e?.name==='QuotaExceededError'?'fileQuota':'fileBad'),{x:x.name||''})}
    finally{s.adding--}
  }
  const p=$('#'+fid(f)+'_p');if(p&&!s.adding)p.textContent=bad;if(bad)toast(bad);
}
async function fileOp(f,op,id){
  if(op==='net'){const v=x=>typeof x==='string'?x.trim():'',man=['person','heir','semp'].includes(S.kind),lg=S.kind==='logo'||f==='logo',q=[S.raw[KINDS[S.kind].title],S.raw.model,lg?'logo '+(S.raw.bankEn||S.raw.bank||''):''].map(v).filter(Boolean).join(' ').trim();return netPic({names:[q,...(lg?[]:['nameEn','nick'].map(k=>v(S.raw[k])))],man,paste:()=>fileOp(f,'paste')})}
  if(op==='paste')try{const A=[];for(const c of await navigator.clipboard.read())for(const y of c.types)if(y.startsWith('image/')){A.push(new File([await c.getType(y)],'paste.'+y.slice(6)));break}return A.length?addFiles(f,A):toast(t('pasteNone'))}catch{return toast(t('pasteKeys'))}
  const L=[...S.raw[f]],i=L.findIndex(x=>x.i===id),s=S;if(i<0)return;
  if(op==='view')return openViewer(L,i);
  if(op==='del'){const [x]=L.splice(i,1);set(f,L);redrawFiles(f);$('#'+fid(f)+' [data-pick]').focus({preventScroll:true});return toast(t('deleted'),{label:t('undo'),fn:()=>{if(S!==s)return;const M=[...S.raw[f]];M.splice(i,0,x);set(f,M);redrawFiles(f)}})}
  if(op==='turn')L[i]={...L[i],r:((L[i].r||0)+1)%4};else{const j=op==='next'?i+1:i-1;if(!L[j])return;[L[i],L[j]]=[L[j],L[i]]}
  set(f,L);redrawFiles(f);const b=$(`[data-fid="${id}"] [data-fa="${op}"]`);(b?.disabled?$(`[data-fid="${id}"] .pic`):b)?.focus();
}
const inForm=e=>S&&e.target.closest?.('#rec');
export function startForm(){
  const on=(n,f,o)=>document.addEventListener(n,e=>{if(inForm(e))f(e,e.target)},o);
  let flipped=false,drag='';
  on('change',(e,i)=>{if(i.matches('[data-pick]')){addFiles(fieldOf(i),i.files);i.value=''}});
  document.addEventListener('paste',e=>{const f=filesF();if(!f.length||!$('#rec')||isViewing()||!e.clipboardData.files.length)return;e.preventDefault();addFiles(f.includes(fieldOf(e.target))?fieldOf(e.target):f[0],e.clipboardData.files)});
  const outside=e=>!drag&&e.dataTransfer?.types.includes('Files');
  on('dragstart',(e,i)=>{const l=i.closest?.('[data-fid]');if(l&&!i.matches('input')){drag=l.dataset.fid;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')}else if(l)e.preventDefault()});
  document.addEventListener('dragend',()=>{drag=''});
  document.addEventListener('dragover',e=>{if(outside(e)||drag&&e.target.closest?.('[data-fid]'))e.preventDefault();document.body.classList.toggle('dropping',!!(outside(e)&&filesF().length&&$('#rec')))});
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dropping')});
  document.addEventListener('drop',e=>{
    document.body.classList.remove('dropping');
    if(outside(e)){e.preventDefault();const f=filesF();if(f.length&&$('#rec'))addFiles(f.includes(fieldOf(e.target))?fieldOf(e.target):f[0],e.dataTransfer.files);return}
    const l=drag&&e.target.closest?.('[data-fid]'),f=l&&fieldOf(l);if(!f)return;e.preventDefault();
    const L=[...S.raw[f]],a=L.findIndex(x=>x.i===drag),b=L.findIndex(x=>x.i===l.dataset.fid);drag='';if(a<0||a===b)return;L.splice(b,0,L.splice(a,1)[0]);set(f,L);redrawFiles(f);
  });
  on('input',(e,i)=>{
    const f=fieldOf(i);if(!f||i.type==='file')return;
    if(i.matches('[data-ft]')){const id=i.closest('[data-fid]').dataset.fid;return set(f,S.raw[f].map(x=>x.i===id?{...x,n:i.value}:x))}
    if(i.matches('[role=combobox]')){cur=0;S.loose[f]=i.value.trim();if(!S.loose[f])delete S.loose[f];if(S.err[f])err(f,null);menu(i,i.value);if(S.multi)rw.paint(S,t('save'));return later()}
    const w=west(i.value);if(w!==i.value){const p=i.selectionStart;i.value=w;try{i.setSelectionRange(p,p)}catch{}}
    set(f,S.F[f].t==='money'?{...S.raw[f],a:i.value}:i.value);
  });
  on('beforeinput',(e,i)=>{
    const f=fieldOf(i);if(e.inputType!=='insertText'||!e.data||e.isComposing||prefs.lang!=='ar'||!f||!i.matches('input,textarea')||!matchMedia('(pointer:fine)').matches)return;
    const d=S.F[f],lang=i.matches('[role=combobox]')?(canAdd(d)?'ar':''):kbLang(f);if(!lang)return;
    const x=[...e.data].length===1?flip(e.data,lang,flipped):null;if(e.data!==' ')flipped=x!=null;if(x==null)return;
    e.preventDefault();i.setRangeText(x,i.selectionStart,i.selectionEnd,'end');i.dispatchEvent(new Event('input',{bubbles:true}));
  });
  on('focusin',(e,i)=>{flipped=false;if(i.matches('[role=combobox]')){cur=0;wide='';i.select();menu(i,'')}});
  on('focusout',(e,i)=>{if(S.up&&i.matches('[role=combobox]'))settle(i)}); /* up: حقل الشاشة القديمة ما بيكتب بالجديدة */
  on('pointerdown',(e,i)=>{const o=i.closest('[role=listbox]');if(o)e.preventDefault()}); /* حتى ما يضيع التركيز */
  on('click',(e,i)=>{
    const f=fieldOf(i),o=i.closest('[data-o]'),u=i.closest('[data-untag]'),k=i.closest('[data-kb]'),b=i.closest('[data-k]'),w=i.closest('.sw'),a=i.closest('[data-fa]'),h=i.closest('[data-fh]'),g=i.closest('[data-flag]');
    if(h){if(h.dataset.fh==='full'){const n=fullName(S.raw.name,S.raw.fa);if(n){$('#f_name').value=n;set('name',n)}return}return same(h.dataset.fh.slice(5))}
    if(g){const k=g.dataset.flag,on=!S.raw[f].includes(k);set(f,on?[...S.raw[f],k]:S.raw[f].filter(x=>x!==k));return g.setAttribute('aria-pressed',on)}
    if(a)return fileOp(f,a.dataset.fa,a.closest('[data-fid]')?.dataset.fid);
    if(o)choose($('[role=combobox]',o.closest('.combo')),opts[o.dataset.o]);
    else if(u){set(f,S.raw[f].filter(x=>x!==u.dataset.untag));$('#'+fid(f)+'_t').innerHTML=chips(fid(f),S.F[f],S.raw[f]);$('#'+fid(f)).focus()}
    else if(k){S.en[k.dataset.kb]=!S.en[k.dataset.kb];kbMark(k.dataset.kb);$('#'+fid(k.dataset.kb)).focus()}
    else if(b){set(f,b.dataset.k);b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
    else if(w){set(f,!S.raw[f]);w.setAttribute('aria-checked',S.raw[f])}
    else if(i.matches('[role=combobox]')&&$('#'+i.id+'_l').hidden)menu(i,'');
  });
  document.addEventListener('submit',e=>{if(e.target.id==='rec')e.preventDefault()});
  document.addEventListener('keydown',e=>{
    if(!S||!$('#rec')||$('#dlg').open||isViewing()||e.isComposing)return;const i=e.target;
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();if(i.matches('[role=combobox]'))settle(i);return save(false)}
    const cb=i.matches('#rec [role=combobox]')&&!$('#'+i.id+'_l').hidden;
    if(e.key==='Escape'){e.preventDefault();return cb?shut(i):actions.fBack()}
    if(cb&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();cur=Math.max(0,Math.min(opts.length-1,cur+(e.key==='ArrowDown'?1:-1)));return menu(i,S.loose[fieldOf(i)]||'')}
    if(e.key==='Backspace'&&i.matches('[role=combobox]')&&!i.value&&defOf(i).t==='tags'){const f=fieldOf(i);if(S.raw[f].length){set(f,S.raw[f].slice(0,-1));$('#'+fid(f)+'_t').innerHTML=chips(fid(f),S.F[f],S.raw[f]);menu(i,'')}return}
    if(S.multi&&i.id==='f_memo'&&i.matches('input')&&!e.shiftKey&&(e.key==='Enter'||e.key==='Tab'&&S.raw.amount.a&&S.at===S.rows.length-1)){e.preventDefault();return rowNext()}
    if(e.key==='Enter'&&i.matches('#rec input')){
      e.preventDefault();if(cb&&opts.length&&(i.value.trim()||cur)&&(S.loose[fieldOf(i)]||cur))return choose(i,opts[cur]);
      const L=[...document.querySelectorAll('#rec input:not([type=file]):not([data-ft]),#rec textarea,#rec .sw,#rec .seg')].filter(x=>x.offsetParent),n=L[L.indexOf(i)+1];n?(n.matches('.seg')?$('button',n):n).focus():$('[data-act=fSave]').focus();
    }
  });
  addEventListener('pagehide',()=>flush());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
}
