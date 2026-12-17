/* شاشة «استيراد من إكسل»: اختار الملف ← معاينة ← حفظ ← تراجع إذا بدك */
import * as data from './data.js';
import {read} from './xlsx.js';
import {rowsOf,plan,inverse,fieldOf,brief} from './plan.js';
import {isOld,openOld,oldRows,later as oldLater} from './oldsite.js';
import {titleOf,peopleSub} from './fields.js';
import {TEXT,t,pick} from './i18n.js';
import {$,esc,toast,ask,actions,changes,forms} from './ui.js';
const PAGE=60,ST=[['ask','❓'],['bad','⛔'],['new','➕'],['upd','✏️'],['same','✓'],['skip','🚫']],SECS=[['people','👤','iPeople'],['marriages','💍','iMarriages'],['categories','🗂️','lCats'],['notes','📝','iNotes']];
let S=null,D=null,W=null,busy=false,run=0;
export const reset=()=>{S=D=W=null;busy=false;run++};
const nameOf=id=>{const r=data.get('person',id),x=peopleSub(r||{});return titleOf('person',r)+(x?' ('+x+')':'')};
const label=(o,f)=>f==='type'?t('itemType'):f==='roles'?t('iRole'):pick(fieldOf(o.k,f).n);
const msg=(o,[k,v={}])=>t(k,{...v,...(v.f?{f:label(o,v.f)}:{}),...(v.fs?{f:v.fs.map(f=>label(o,f)).join(t('comma'))}:{}),...(v.id?{x:nameOf(v.id)}:{})});
const OPT={new:['iOptNew','iOptOther'],upd:['iOptUpd','iOptSame'],skip:['iOptSkip','iOptSkip'],m:['iOptM','iOptM'],f:['iOptF','iOptF']};
function line(o){
  const unsure=o.opts.length>2||o.auto===''||o.opts.includes('new')&&o.auto==='skip',sub=brief(o);
  return `<li class="im i-${o.st}"><span class="tx"><b><bdi>${esc(o.title)}</bdi></b><small>${t('iRow',{n:o.n})}${sub?' · '+esc(sub):''}</small>${o.msgs.map(m=>`<small class="im-m">${esc(msg(o,m))}</small>`).join('')}</span><span class="badge b-${o.st}">${ST.find(s=>s[0]===o.st)[1]} ${t('iS_'+o.st)}</span>${o.opts.length>1?`<span class="seg" role="group" aria-label="${esc(o.title)}">${o.opts.map(k=>`<button data-act="iPick" data-v="${o.pk||o.key}:${k}" aria-pressed="${o.act===k}">${t(OPT[k][unsure?1:0])}</button>`).join('')}</span>`:''}</li>`;
}
const pickBox=()=>`<section class="panel" id="drop"><h2>⬇️ ${t('iPickTitle')}</h2><p>${t('iPickText')}</p><label class="btn p">📄 ${t('iPickBtn')}<input type="file" id="ifile" class="vh" multiple accept=".xlsx,.j1x,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" data-change="iFile"></label><p class="mut">${t('iPickNote')}</p></section>`;
export function importBody(){
  const r=(html,live=true)=>({key:'import',live,html});
  if(busy)return r(`<p class="none" role="status">${t('wait')}</p>`);
  if(D)return r(`<section class="panel empty"><h2>✅ ${t(D.undone?'iUndone':'iDone')}</h2>${D.undone?'':`<p>${t('iDoneText',{a:D.a,b:D.b})}</p><p class="mut">${t('iMoveFile')}</p>`}<div class="row">${D.undone?'':`${D.people?`<a class="btn p" href="#/people/all">👤 ${t('iPeople')}</a>`:''}${D.cats?`<a class="btn p" href="#/settings/lists">🗂️ ${t('lCats')}</a>`:''}`}<button class="btn" data-act="iAgain">⬇️ ${t('iAgain')}</button>${D.undone?'':`<button class="btn" data-act="iUndo">↩ ${t('iUndo')}</button>`}</div></section>`);
  if(W)return r(`<section class="panel"><h2>🔐 ${t('oldTitle')}</h2><p>${t('oldText',{x:esc(W.olds.map(x=>x.name).join(' · '))})}</p><form data-form="iPw" novalidate><div class="f"><label for="ipw">${t('oldPw')}</label><input id="ipw" type="password" autocomplete="off" dir="ltr"></div><p class="err" id="ipw_e" role="alert">${W.err?t(W.err):''}</p><div class="row start"><button class="btn p">🔓 ${t('oldOpen')}</button><button class="btn" type="button" data-act="iCancel">${t('cancel')}</button></div></form></section>`);
  if(!S)return r(pickBox());
  const p=plan(S),c=p.count,n=c.new+c.upd+(S.add?p.missing.length:0),f=S.f;
  const secs=SECS.map(([k,i,name])=>{
    const L=p.lines.filter(o=>o.k===k),V=(f?L.filter(o=>o.st===f):L).map((o,j)=>[o,j]).sort((a,b)=>ST.findIndex(s=>s[0]===a[0].st)-ST.findIndex(s=>s[0]===b[0].st)||a[1]-b[1]).map(x=>x[0]),m=S.more[k]||PAGE;
    return V.length?`<section class="panel"><h2>${i} ${t(name)} <small class="mut">${V.length}</small></h2><ul class="lst">${V.slice(0,m).map(line).join('')}</ul>${V.length>m?`<button class="btn" data-act="iMore" data-v="${k}">${t('iMore',{n:V.length-m})}</button>`:''}</section>`:'';
  }).join('');
  return r(`<section class="panel"><p class="mut"><bdi>📄 ${esc(S.files.join(' · '))}</bdi></p>
    ${S.later.map(x=>`<p class="info">${esc(x.c?t('oldLater',{x:x.name,c:x.c,n:x.n}):t('iLater',{x:x.name,n:x.n}))}</p>`).join('')}${S.notes.map(x=>`<p class="info">${esc(t('iExample',{x:x.name}))}</p>`).join('')}
    <div class="seg ltabs" role="group" aria-label="${esc(t('iPreview'))}"><button data-act="iFilter" data-v="" aria-pressed="${!f}">${t('iAll')} ${p.lines.length}</button>${ST.filter(([k])=>c[k]).map(([k,i])=>`<button data-act="iFilter" data-v="${k}" aria-pressed="${f===k}">${i} ${t('iS_'+k)} ${c[k]}</button>`).join('')}</div>
    ${c.ask?`<p class="info">${t('iAskText',{n:c.ask})}</p>`:''}<p class="mut">${t('iRule')}</p></section>
    ${p.missing.length?`<section class="panel"><div class="set"><b id="l_iadd">${t('iAddMissing',{n:p.missing.length})}</b><button type="button" class="sw" role="switch" aria-checked="${S.add}" aria-labelledby="l_iadd" data-act="iAdd"><span></span></button></div><details id="imiss"><summary>▾ ${t('iNames')}</summary><ul class="links">${p.missing.map(m=>`<li><bdi>${esc(m.name)}</bdi>${m.near?` <small class="late">${esc(t('iNearName',{x:m.near}))}</small>`:''}</li>`).join('')}</ul></details></section>`:''}
    ${secs||`<p class="none">${t('iEmpty')}</p>`}
    <div class="ibar"><span aria-live="polite">${t('iWill',{a:c.new+(S.add?p.missing.length:0),b:c.upd})}${c.ask+c.bad?' · '+t('iLeft',{n:c.ask+c.bad}):''}</span><button class="btn" data-act="iCancel">${t('cancel')}</button><button class="btn p" data-act="iSave" ${n?'':'disabled'}>💾 ${t('iSave',{n})}</button></div>`);
}
async function open(files){
  if(busy||!files.length)return;const me=++run;busy=true;data.redraw();
  const N={rows:[],later:[],notes:[],files:[],ch:{},extra:{},add:false,f:'',more:{},types:[['out',TEXT.tOut],['in',TEXT.tIn],['both',TEXT.tBoth]]};let err='';
  const olds=[];
  for(const f of files)try{
    if(/\.j1x$/i.test(f.name)||f.size<4e7&&(await f.slice(0,1).text())==='{'){let o;try{o=JSON.parse(await f.text())}catch{}if(!isOld(o))throw Object.assign(new Error(),{key:'xNotOurs'});olds.push({name:f.name,o});continue}
    const x=rowsOf(await read(f));if(!x.known&&!x.later.length)throw Object.assign(new Error(),{key:'xNotOurs'});
    N.files.push(f.name);for(const r of x.rows)N.rows.push({...r,key:'r'+N.rows.length});N.later.push(...x.later);N.notes.push(...x.notes);
  }catch(e){if(!e.key)console.error(e);err=t(e.key||'xBad',{x:f.name})}
  if(me!==run)return;
  busy=false;if(olds.length){W={N,olds};D=null;S=null}else if(N.files.length){S=N;D=null}data.redraw();if(err)toast(err);
  if(olds.length)setTimeout(()=>$('#ipw')?.focus(),50);
}
forms.iPw=async()=>{
  if(!W||busy)return;const pw=$('#ipw').value,w=W,me=++run;if(!pw)return;busy=true;data.redraw();
  try{for(const x of w.olds){const old=await openOld(x.o,pw);for(const r of oldRows(old,x.o.site))w.N.rows.push({...r,key:'r'+w.N.rows.length});w.N.later.push(...oldLater(old));w.N.files.push(x.name)}
    if(me!==run)return;W=null;S=w.N}
  catch(e){if(me!==run)return;if(!e.key)console.error(e);w.err=e.key||'xBad';w.N.rows=w.N.rows.filter(r=>!r.old);w.N.later=w.N.later.filter(x=>!x.c);w.N.files=w.N.files.filter(f=>!w.olds.some(o=>o.name===f))}
  busy=false;data.redraw();if(W)setTimeout(()=>$('#ipw')?.focus(),50);
};
changes.iFile=i=>{const L=[...i.files];i.value='';return open(L)};
actions.iPick=v=>{const i=v.lastIndexOf(':');S.ch[v.slice(0,i)]=v.slice(i+1);data.redraw()};
actions.iFilter=v=>{S.f=v;data.redraw()};
actions.iMore=k=>{S.more[k]=(S.more[k]||PAGE)+200;data.redraw()};
actions.iAdd=()=>{S.add=!S.add;data.redraw()};
actions.iCancel=async()=>{if(W){W=null;return data.redraw()}if(!Object.keys(S.ch).length||await ask(t('iCancelAsk'),t('iCancelYes'),t('back'))){S=null;data.redraw()}};
actions.iAgain=()=>{D=null;data.redraw()};
actions.iSave=async()=>{
  if(busy||!S)return;const p=plan(S);if(!p.writes.length)return;const back=inverse(p.writes);busy=true;const me=++run;
  try{await data.saveAll(p.writes);if(me!==run)return;const L=p.lines.filter(o=>o.st==='new'||o.st==='upd');D={back,a:p.count.new+(S.add?p.missing.length:0),b:p.count.upd,people:L.some(o=>o.k!=='categories'),cats:L.some(o=>o.k==='categories')};S=null}
  catch(e){console.error(e);toast(t('saveFail'))}
  if(me===run){busy=false;data.redraw();scrollTo(0,0)}
};
actions.iUndo=async()=>{if(busy||!D||!await ask(t('iUndoAsk'),t('iUndo'),t('back'))||!D)return;busy=true;try{await data.saveAll(D.back);D={undone:true}}catch(e){console.error(e);toast(t('saveFail'))}busy=false;data.redraw()};
/* السحب لهون */
const here=e=>$('#drop')&&[...e.dataTransfer?.types||[]].includes('Files');
document.addEventListener('dragover',e=>{if(here(e))e.preventDefault()});
document.addEventListener('drop',e=>{if(here(e)){e.preventDefault();open([...e.dataTransfer.files])}});
