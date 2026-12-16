/* شاشة الإدخال الموحّدة. كل الشاشات بتنبني من وصفها بـ kinds.js.
   المسودة: كل كتابة بتنحفظ مشفّرة على الجهاز خلال ثلث ثانية، وبترجع لحالها لما تفتح نفس الشاشة. */
import {KINDS,fieldsOf} from './kinds.js';
import {TYPES,Bad,west,options,labelOf,canAdd,addItem,chips,items,itemName,isEmpty} from './fields.js';
import {flip} from './keys.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {ago} from './fmt.js';
import {tiles,paintThumbs,openViewer,isViewing} from './viewer.js';
import {$,esc,norm,toast,ask,actions} from './ui.js';
let S=null,timer,queue=Promise.resolve();
const J=JSON.stringify,fid=f=>'f_'+f,go=h=>{location.hash=h};
const visible=f=>!S.F[f].when||S.F[f].when(S.raw);
const changed=f=>J(S.raw[f])!==S.orig[f];
export const dirty=()=>!!S&&Object.keys(S.F).some(f=>changed(f)||S.loose[f]);
function open(kind,id,copy){
  const key=kind+'|'+(copy?'new':id||'new'),way=key+(copy?id:'');if(S?.way===way)return true;
  flush();const F=fieldsOf(kind),rec=id?data.get(kind,id):null;if(id&&(!rec||rec._del))return false;
  S={kind,key,way,F,id:copy?null:id,raw:{},orig:{},base:{},err:{},loose:{},en:{},from:0,enc:data.draftKey(kind)};
  const blank={};
  for(const f in F){
    const T=TYPES[F[f].t],v=rec&&!(copy&&F[f].t==='date')?rec[f]:undefined;
    blank[f]=T.raw(F[f].def&&!S.id?F[f].def():undefined);S.raw[f]=v===undefined?structuredClone(blank[f]):T.raw(v);
    S.orig[f]=J(copy?blank[f]:S.raw[f]);if(S.id)S.base[f]=data.heads(kind,S.id,f);
  }
  const d=!copy&&data.draft(key);if(d){for(const f in d.raw)if(F[f])S.raw[f]=d.raw[f];Object.assign(S.loose,d.loose);if(d.base)S.base=d.base;S.from=d.t}
  if(copy)later();
  return true;
}
export function close(){flush();S=null}
/* ---- المسودة ---- */
function later(){clearTimeout(timer);timer=setTimeout(flush,300);mark()}
export function flush(){
  clearTimeout(timer);timer=0;if(!S||S.done)return queue;
  const s=S,raw={};for(const f in s.F)if(changed(f))raw[f]=s.raw[f];
  const d=Object.keys(raw).length||Object.keys(s.loose).length?{raw:structuredClone(raw),loose:{...s.loose},base:s.base,t:Date.now()}:null;
  const sig=J([d?.raw,d?.loose]);if(sig===s.sig||(!d&&!s.sig&&!s.from))return queue;s.sig=sig;
  return queue=queue.then(()=>data.putDraft(s.key,d,s.enc)).catch(e=>{s.sig='';console.warn('draft:',e?.name);toast(t('draftFail'))});
}
function mark(){const e=$('#fstate');if(!e)return;const k=dirty()?'stDraft':S.id?'stEdit':'stNew';e.textContent=t(k);e.className='badge '+k}
/* ---- الرسم ---- */
const label=(f,x)=>`<span class="lb"><label ${['yes','select','files'].includes(x.t)?'':`for="${fid(f)}"`} id="${fid(f)}_n">${esc(pick(x.n))}${x.req?` <b class="rq" aria-hidden="true">*</b>`:''}</label>${(x.ar||x.en)&&prefs.lang==='ar'?`<button type="button" class="kb" data-kb="${f}" aria-label="${esc(t('kbHint'))}" title="${esc(t('kbHint'))}"></button>`:''}</span>`;
const one=f=>{const x=S.F[f];return `<div class="fld ${x.wide?'wide2':''}" data-f="${f}" ${visible(f)?'':'hidden'}>${label(f,x)}${TYPES[x.t].html(fid(f),x,S.raw[f])}<p class="err" id="${fid(f)}_e" role="alert"></p><p class="note" id="${fid(f)}_w"></p></div>`};
export function formPage(kind,id,copy){
  const K=KINDS[kind];if(!open(kind,id,copy))return null;
  const secs=K.sections,title=S.id?t('editX',{x:pick(K.one)}):t('newX',{x:pick(K.one)});
  return {title,form:true,key:'',html:`<div class="fhead"><button class="ib" data-act="fBack" aria-label="${esc(t('back'))}"><span class="bk" aria-hidden="true"></span></button><span class="ic">${K.icon}</span><h1>${esc(title)}</h1><span id="fstate"></span></div>
   ${S.from?`<p class="info" id="fdraft">${t('draftBack',{x:ago(S.from)})} <button class="lk" data-act="fDrop">${t('draftDrop')}</button></p>`:''}<p class="info warnbox" id="fnew" hidden>${t('changedWhile')}</p>
   ${secs.length>1?`<div class="fsecs" role="group" aria-label="${esc(t('sections'))}">${secs.map((s,i)=>`<button data-act="fSec" data-v="${i}">${s.icon} ${esc(pick(s.n))}<span class="reddot" data-sd="${i}" hidden></span></button>`).join('')}</div>`:''}
   <form id="rec" novalidate>${secs.map((s,i)=>`<section class="panel fsec" id="sec${i}"><h2>${s.icon} ${esc(pick(s.n))}</h2><div class="fgrid">${Object.keys(s.f).map(one).join('')}</div></section>`).join('')}</form>
   <div class="fbar"><button class="btn p" data-act="fSave">💾 ${t('save')}</button>${S.id?`<button class="btn" data-act="fDrop">${t('dropEdit')}</button>`:`<button class="btn" data-act="fSaveNew">${t('saveNew')}</button><button class="btn" data-act="fClear">🧽 ${t('clearAll')}</button>`}</div>`};
}
/* بعد ما تنرسم الشاشة */
export function mounted(){if(!S||!$('#rec'))return;mark();for(const f in S.F){kbMark(f);if(S.loose[f])looseText(f);if(S.err[f])err(f,S.err[f]);dup(f)}check();if(!S.id&&!dirty()&&matchMedia('(pointer:fine)').matches)$('#rec input')?.focus()}
export function check(){const e=$('#fnew');if(S?.id&&e)e.hidden=!Object.keys(S.F).some(f=>J(data.heads(S.kind,S.id,f))!==J(S.base[f]||[]))}
const kbLang=f=>S.F[f].en?(S.en[f]?'':'en'):S.F[f].ar?(S.en[f]?'':'ar'):'';
function kbMark(f){const b=$(`[data-kb="${f}"]`);if(b){b.textContent=kbLang(f)==='ar'?t('kbAr'):kbLang(f)==='en'?'EN':t('kbOff');b.classList.toggle('off',!kbLang(f))}}
function err(f,e){S.err[f]=e;const p=$('#'+fid(f)+'_e'),i=$('#'+fid(f));if(!p)return;p.textContent=e?t(e.message,e.vars):'';i?.toggleAttribute('aria-invalid',!!e);dots()}
function dots(){KINDS[S.kind].sections.forEach((s,i)=>{const d=$(`[data-sd="${i}"]`);if(d)d.hidden=!Object.keys(s.f).some(f=>S.err[f]&&visible(f))})}
function dup(f){if(!S.F[f].dup)return;const w=norm(S.raw[f]),r=w&&data.list(S.kind).find(r=>r.id!==S.id&&norm(r[f])===w),p=$('#'+fid(f)+'_w');if(p)p.innerHTML=r?`⚠ ${t('dupWarn')} <a href="${KINDS[S.kind].home}/${esc(r.id)}">${esc(r[f])}</a>`:''}
function set(f,v){S.raw[f]=v;if(S.err[f])err(f,null);for(const x in S.F)if(S.F[x].when)$(`[data-f="${x}"]`).hidden=!visible(x);dots();dup(f);later()}
/* ---- الحفظ ---- */
async function save(again){
  if(!S||S.busy)return;if(S.adding)return toast(t('filesBusy'));const s=S,vals={};let first=null;
  for(const f in s.F){
    if(!visible(f))continue;let e=null,v;
    try{if(s.loose[f])throw new Bad(canAdd(s.F[f])?'looseAdd':'loosePick');v=TYPES[s.F[f].t].value(s.raw[f]);if(s.F[f].req&&isEmpty(v))throw new Bad('required')}catch(x){if(!(x instanceof Bad))throw x;e=x}
    err(f,e);if(e){first||=f;continue}
    if(s.id?changed(f):!isEmpty(v))vals[f]=v;
  }
  if(first){const i=$('#'+fid(first));(i.matches('input,textarea,button')?i:$('button',i)).focus({preventScroll:true});i.closest('.fld').scrollIntoView({block:'center'});return toast(t('fixFields'))}
  const id=s.id||newId(),home=KINDS[s.kind].home;s.busy=true;
  try{
    const ids=Object.keys(vals).filter(f=>s.F[f].t==='files').flatMap(f=>(vals[f]||[]).map(x=>x.i));if(ids.length)await data.files().keep(ids);
    if(Object.keys(vals).length)await data.save(s.kind,id,vals,s.base);
    s.done=true;clearTimeout(timer);await queue;await data.putDraft(s.key,null,s.enc);
    for(const f in vals)if(s.F[f].t==='money'&&vals[f])data.setCoin(vals[f].c);
  }catch(e){console.error(e);s.busy=false;s.done=false;return toast(t('saveFail'))}
  if(S===s)S=null;
  toast(t('savedX',{x:String(vals[KINDS[s.kind].title]??data.get(s.kind,id)?.[KINDS[s.kind].title]??'')}),!again&&!s.id?{label:t('addAnother'),fn:()=>go(home+'/new')}:null);
  if(again){if(location.hash===home+'/new')data.redraw(true);else go(home+'/new')}else go(home+'/'+id);
}
actions.fSave=()=>save(false);
actions.fSaveNew=()=>save(true);
actions.fBack=()=>{const h=KINDS[S.kind].home+(S.id?'/'+S.id:'');go(h)};
actions.fSec=i=>$('#sec'+i).scrollIntoView({block:'start',behavior:'smooth'});
async function drop(s){s.done=true;await queue;await data.putDraft(s.key,null,s.enc);if(S===s)S=null}
actions.fDrop=async()=>{const s=S;if(dirty()&&!await ask(t('dropAsk'),t('dropYes'),t('keepEdit')))return;await drop(s);s.id?go(KINDS[s.kind].home+'/'+s.id):data.redraw(true)};
actions.fClear=()=>{
  const was=structuredClone({raw:S.raw,loose:S.loose}),way=S.way;for(const f in S.F)S.raw[f]=JSON.parse(S.orig[f]);S.loose={};S.err={};later();data.redraw();
  toast(t('cleared'),{label:t('undo'),fn:()=>{if(S?.way!==way)return;Object.assign(S,was);later();data.redraw()}});
};
/* ---- القائمة مع البحث والإضافة ---- */
const fieldOf=e=>e.closest?.('[data-f]')?.dataset.f;
const coinOf=i=>i.id.endsWith('_c')&&S.F[fieldOf(i)].t==='money';
const defOf=i=>coinOf(i)?{t:'coin'}:S.F[fieldOf(i)];
let cur=0,opts=[];
function menu(i,q){
  const d=defOf(i),f=fieldOf(i),ul=$('#'+i.id+'_l'),w=norm(q);
  opts=options(d,q).filter(o=>d.t!=='tags'||!S.raw[f].includes(o.v)).slice(0,60);
  if(canAdd(d)&&w&&!items(d.list).some(r=>[r.ar,r.en].some(x=>x&&norm(x)===w)))opts.push({add:west(q).trim()});
  cur=Math.min(cur,Math.max(0,opts.length-1));
  ul.innerHTML=opts.map((o,n)=>`<li role="option" id="${i.id}_o${n}" data-o="${n}" aria-selected="${n===cur}" ${o.add?'class="addo"':''}>${o.add?`＋ ${esc(t('addX',{x:o.add}))}`:`${o.i?o.i+' ':''}${esc(o.l)}${o.d?` <small>${esc(o.d)}</small>`:''}`}</li>`).join('')||`<li class="none">${t(canAdd(d)?'typeToAdd':'noMatch')}</li>`;
  ul.hidden=false;i.setAttribute('aria-expanded','true');i.setAttribute('aria-activedescendant',opts.length?`${i.id}_o${cur}`:'');$('[aria-selected=true]',ul)?.scrollIntoView({block:'nearest'});
}
function shut(i){const ul=$('#'+i.id+'_l');if(ul&&!ul.hidden){ul.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')}}
async function choose(i,o){
  const f=fieldOf(i),d=defOf(i);let v=o.v;if(o.add){v=newId();const s=S;await addItem(d.list,o.add,v);if(S!==s||!i.isConnected)return}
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
  const L=[...list];if(!L.length||!S)return;const s=S;let bad='';s.adding=(s.adding||0)+L.length;const all=s.adding;navigator.storage?.persist?.();
  for(const x of L){
    const p=$('#'+fid(f)+'_p');if(S===s&&p)p.textContent=t('preparing',{a:all-s.adding+1,n:all});
    try{const it=await data.addFile(s.kind,x);if(S!==s){toast(t('filesStopped'));return}set(f,[...S.raw[f],it]);redrawFiles(f);if(it.t==='file'&&/^hei[cf]$/.test(it.e))bad=t('heicNote')}
    catch(e){if(S!==s)return;console.warn('files:',e?.message);bad=t(e?.kind||(e?.name==='QuotaExceededError'?'fileQuota':'fileBad'),{x:x.name||''})}
    finally{s.adding--}
  }
  const p=$('#'+fid(f)+'_p');if(p&&!s.adding)p.textContent=bad;if(bad)toast(bad);
}
async function fileOp(f,op,id){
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
    if(i.matches('[role=combobox]')){cur=0;S.loose[f]=i.value.trim();if(!S.loose[f])delete S.loose[f];if(S.err[f])err(f,null);menu(i,i.value);return later()}
    const w=west(i.value);if(w!==i.value){const p=i.selectionStart;i.value=w;try{i.setSelectionRange(p,p)}catch{}}
    set(f,S.F[f].t==='money'?{...S.raw[f],a:i.value}:i.value);
  });
  on('beforeinput',(e,i)=>{
    const f=fieldOf(i);if(e.inputType!=='insertText'||!e.data||e.isComposing||prefs.lang!=='ar'||!f||!i.matches('input,textarea')||!matchMedia('(pointer:fine)').matches)return;
    const d=S.F[f],lang=i.matches('[role=combobox]')?(canAdd(d)?'ar':''):kbLang(f);if(!lang)return;
    const x=[...e.data].length===1?flip(e.data,lang,flipped):null;if(e.data!==' ')flipped=x!=null;if(x==null)return;
    e.preventDefault();i.setRangeText(x,i.selectionStart,i.selectionEnd,'end');i.dispatchEvent(new Event('input',{bubbles:true}));
  });
  on('focusin',(e,i)=>{flipped=false;if(i.matches('[role=combobox]')){cur=0;i.select();menu(i,'')}});
  on('focusout',(e,i)=>{if(i.matches('[role=combobox]'))settle(i)});
  on('pointerdown',(e,i)=>{const o=i.closest('[role=listbox]');if(o)e.preventDefault()}); /* حتى ما يضيع التركيز */
  on('click',(e,i)=>{
    const f=fieldOf(i),o=i.closest('[data-o]'),u=i.closest('[data-untag]'),k=i.closest('[data-kb]'),b=i.closest('[data-k]'),w=i.closest('.sw'),a=i.closest('[data-fa]');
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
    if(e.key==='Enter'&&i.matches('#rec input')){
      e.preventDefault();if(cb&&opts.length&&(i.value.trim()||cur)&&(S.loose[fieldOf(i)]||cur))return choose(i,opts[cur]);
      const L=[...document.querySelectorAll('#rec input:not([type=file]),#rec textarea,#rec .sw,#rec .seg')].filter(x=>x.offsetParent),n=L[L.indexOf(i)+1];n?(n.matches('.seg')?$('button',n):n).focus():$('[data-act=fSave]').focus();
    }
  });
  addEventListener('pagehide',()=>flush());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
}
