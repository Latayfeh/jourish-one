/* الإعدادات ← القوائم: الأقسام والبنود، الوسوم، المهن، صلة القرابة، الدول، العملات */
import * as data from './data.js';
import {item,itemName,items,allCodes,west} from './fields.js';
import {newId} from './crypto.js';
import {t,pick} from './i18n.js';
import {$,esc,norm,toast,ask,actions,forms,viewOf} from './ui.js';
const TABS=[['cat','🗂️','lCats'],['noteTag','🏷️','lTags'],['project','🏗️','lProjects'],['market','🏛️','lMarkets'],['pay','💳','lPays'],['trade','🔧','lTrades'],['rel','👪','lRels'],['country','🌍','lCountries'],['coin','💱','lCoins']],CODE=['country','coin'];
const OPTS=[['oRole','🙋','lORole'],['oType','🏢','lOType'],['oProp','🏠','lOProp'],['oDoc','🛂','lODoc'],['oPm','💵','lOPm'],['oZk','🤲','lOZk']],isO=l=>OPTS.some(x=>x[0]===l);
let tab='cat',arc=false,D=null;
viewOf(()=>[tab,arc],v=>{[tab,arc]=v});
const TYPE={out:'tOut',in:'tIn',both:'tBoth'},ON={xfer:'tBanks',card:'tCards',cash:'tCash',wallet:'tWallet',cus:'tCus'};
function row(r,U,i,n){
  const c=CODE.includes(r.list),u=U.get(r.id)||0,id=esc(r.id),x=itemName(r);
  return `<li ${arc?'':`draggable="true" data-drag="${id}"`}>${arc?'':`<span class="grip" aria-hidden="true" title="${esc(t('dragHint'))}">⠿</span>`}<span class="tx"><b>${isO(r.list)?esc(r.ic||'🔹')+' ':''}<bdi>${esc(x)}</bdi></b><small>${c?esc(r.code):r.ar&&r.en?esc(pick([r.en,r.ar])):`<span class="late">${t(r.ar?'noEn':'noAr')}</span>`}${r.type?' · '+t(TYPE[r.type]):''}${isO(r.list)&&r.seed?' · '+t('lBuilt'):''}${r.list==='pay'?' · '+t(ON[r.on]||ON.xfer):''}${u?' · '+t('usedN',{n:u}):''}${r.memo?' · '+esc(r.memo):''}</small></span>${arc?`<button class="btn" data-act="lArc" data-v="${id}">↩ ${t('restoreIt')}</button>`:`<button class="ib" data-act="lUp" data-v="${id}" aria-label="${esc(t('up',{x}))}" ${i?'':'disabled'}>↑</button><button class="ib" data-act="lDown" data-v="${id}" aria-label="${esc(t('down',{x}))}" ${i<n-1?'':'disabled'}>↓</button>${c?'':`<button class="ib" data-act="lEdit" data-v="${id}" aria-label="${esc(t('edit')+' '+x)}">✏️</button>`}${r.lock?'':u||r.seed||c?`<button class="ib" data-act="lArc" data-v="${id}" aria-label="${esc(t('archive')+' '+x)}" title="${esc(t('archive'))}">🗄️</button>`:`<button class="ib" data-act="lDel" data-v="${id}" aria-label="${esc(t('del')+' '+x)}" title="${esc(t('del'))}">🗑</button>`}`}</li>`;
}
const group=(list,cat)=>items(list,arc).filter(r=>!cat||r.cat===cat);
const rows=(L,U)=>L.length?`<ul class="lst">${L.map((r,i)=>row(r,U,i,L.length)).join('')}</ul>`:`<p class="none">${t(arc?'noneArc':'noneYet')}</p>`;
export function listsBody(){
  const U=data.uses();let b;
  if(tab==='cat'&&!arc){
    const C=group('cat');
    b=(C.length?C.map((c,i)=>{const I=group('item',c.id);return `<details class="panel" id="c_${esc(c.id)}"><summary><i>🗂️</i><b>${esc(itemName(c))} <small class="mut">${t('nItems',{n:I.length})}</small></b><span class="chev" aria-hidden="true"></span></summary><ul class="lst top">${row(c,U,i,C.length)}</ul>${I.length?rows(I,U):''}<button class="btn" data-act="lAdd" data-v="item:${esc(c.id)}">＋ ${t('addItem')}</button></details>`}).join(''):`<p class="none">${t('noCats')}</p><p class="none"><a class="btn" href="#/settings/import">⬇️ ${t('iPickTitle')}</a></p>`);
  }else b=`<section class="panel">${tab==='cat'?rows([...group('cat'),...group('item')],U):rows(group(tab),U)}</section>`;
  const add=arc?'':CODE.includes(tab)?`<div class="f"><label for="lnew">${t(tab==='country'?'addCountry':'addCoin')}</label><select id="lnew" data-change="lCode"><option value="">${t('choose')}</option>${allCodes(tab).filter(x=>!items(tab).some(r=>r.code===x.v)).map(x=>`<option value="${x.v}">${esc(x.l)}${tab==='coin'?' · '+x.v:''}</option>`).join('')}</select></div>`:`<button class="btn p" data-act="lAdd" data-v="${tab}">＋ ${t(tab==='cat'?'addCat':'addOne')}</button>`;
  return {key:'lists',live:true,html:`${[['lOpts',OPTS],['lLists',TABS]].map(([h,L])=>`<p class="mut"><b>${t(h)}</b></p><div class="seg ltabs" role="group" aria-label="${esc(t(h))}">${L.map(([k,i,n])=>`<button data-act="lTab" data-v="${k}" aria-pressed="${k===tab}">${i} ${t(n)}</button>`).join('')}</div>`).join('')}<p class="mut">${t(isO(tab)?'lOptNote':tab==='pay'?'payNote':CODE.includes(tab)?'lCodeNote':'lNote')}</p><div class="tools">${add}<button class="btn" data-act="lShowArc" aria-pressed="${arc}">🗄️ ${t('archived')}</button></div>${b}`};
}
actions.lTab=k=>{tab=k;arc=false;data.redraw()};
actions.lShowArc=()=>{arc=!arc;data.redraw()};
const safe=f=>async v=>{try{await f(v)}catch(e){console.error(e);toast(t('saveFail'))}};
/* سجل جاهز (seed) لسا مش محفوظ: بينحفظ كامل أول مرة */
const base=r=>r.seed&&!data.get('list',r.id)?{list:r.list,...(r.code?{code:r.code}:{ar:r.ar,en:r.en,...(r.ic?{ic:r.ic,o:r.o}:{})})}:{};
actions.lArc=safe(async id=>{const r=item(id),a=!r._arc;await data.save('list',id,{...base(r),_arc:a});toast(t(a?'archivedNow':'unarchivedNow'),{label:t('undo'),fn:()=>data.save('list',id,{_arc:!a})})});
actions.lDel=safe(async id=>{if(data.uses().get(id))return toast(t('lockedDel'));if(!await ask(t('delAsk'),t('del'),t('cancel')))return;await data.remove('list',id);toast(t('deleted'),{label:t('undo'),fn:()=>data.save('list',id,{_del:false})})});
const move=d=>safe(async id=>{const r=item(id),L=group(r.list,r.list==='item'?r.cat:''),i=L.findIndex(x=>x.id===id),j=i+d;if(!L[j])return;[L[i],L[j]]=[L[j],L[i]];await data.saveAll(L.map((x,n)=>x.o===n?null:['list',x.id,{...base(x),o:n}]).filter(Boolean))});
actions.lUp=move(-1);actions.lDown=move(1);
/* السحب بالماوس: داخل نفس القائمة (ونفس القسم للبنود) */
let drag=null;const same=(a,b)=>a.list===b.list&&(a.list!=='item'||a.cat===b.cat);
document.addEventListener('dragstart',e=>{const li=e.target.closest?.('[data-drag]');if(!li)return;drag=li.dataset.drag;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',itemName(item(drag)));li.classList.add('dragging')});
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.dragging,.dropb,.dropa').forEach(x=>x.classList.remove('dragging','dropb','dropa'))});
const spot=e=>{const li=drag&&e.target.closest?.('[data-drag]');if(!li||li.dataset.drag===drag||!same(item(drag),item(li.dataset.drag)))return null;const r=li.getBoundingClientRect();return {li,after:e.clientY>r.top+r.height/2}};
document.addEventListener('dragover',e=>{const s=spot(e);document.querySelectorAll('.dropb,.dropa').forEach(x=>x.classList.remove('dropb','dropa'));if(!s)return;e.preventDefault();s.li.classList.add(s.after?'dropa':'dropb')});
document.addEventListener('drop',e=>{const s=spot(e);if(!s)return;e.preventDefault();const id=drag,r=item(id),L=group(r.list,r.list==='item'?r.cat:'').filter(x=>x.id!==id),j=L.findIndex(x=>x.id===s.li.dataset.drag)+(s.after?1:0);L.splice(j,0,r);
  safe(()=>data.saveAll(L.map((x,n)=>x.o===n?null:['list',x.id,{...base(x),o:n}]).filter(Boolean)))()});
export const addCode=safe(async i=>{const v=i.value,k=tab;if(!v)return;const id=k[0]+(k==='coin'?'m':'c')+'-'+v;await data.save('list',id,{list:k,code:v,_arc:false,o:items(k).length});toast(t('savedX',{x:itemName(item(id))}))});
/* ---- إضافة وتعديل ---- */
function open(d){
  D=d;const r=d.r||{},c=d.list==='item'?item(d.cat):null,el=$('#dlg'),f=(k,n,dir)=>`<div class="f"><label for="l_${k}">${t(n)}</label><input id="l_${k}" dir="${dir}" autocomplete="off" maxlength="80" value="${esc(r[k]||'')}"></div>`;
  el.className='edit';const h=t(d.r?'edit':d.list==='item'?'addItem':d.list==='cat'?'addCat':'addOne')+(c?' · '+itemName(c):'');el.setAttribute('aria-label',h);
  el.innerHTML=`<div class="dh"><b>${esc(h)}</b><button class="ib" type="button" data-act="lClose" aria-label="${esc(t('close'))}">✕</button></div><form data-form="listEdit" novalidate>${f('ar','nameAr','rtl')}${f('en','nameEn','ltr')}${isO(d.list)?f('ic','lIcon','auto').replace('maxlength="80"','maxlength="12" placeholder="🔹"'):''}${d.list==='pay'?`<div class="f"><label for="l_on">${t('payOn')}</label><select id="l_on">${Object.entries(ON).map(([k,n])=>`<option value="${k}" ${(r.on||'xfer')===k?'selected':''}>${t(n)}</option>`).join('')}</select></div>`:''}${['cat','item'].includes(d.list)?`<div class="f"><label for="l_type">${t('itemType')}</label><select id="l_type">${Object.entries(TYPE).map(([k,n])=>`<option value="${k}" ${(r.type||c?.type||'out')===k?'selected':''}>${t(n)}</option>`).join('')}</select></div>`:''}<p class="err" id="l_err" role="alert"></p><div class="row"><button class="btn p">💾 ${t('save')}</button>${d.r?'':`<button class="btn" type="button" data-act="lMore">${t('saveNew')}</button>`}</div></form>`;
  if(!el.open)el.showModal();$('#l_ar').focus();
}
const read=()=>({ar:west($('#l_ar').value).trim().replace(/\s+/g,' '),en:west($('#l_en').value).trim().replace(/\s+/g,' '),...($('#l_ic')?{ic:$('#l_ic').value.trim()}:{}),...($('#l_type')?{type:$('#l_type').value}:{}),...($('#l_on')?{on:$('#l_on').value}:{})});
const typed=()=>{const v=read(),r=D?.r||{};return v.ar!==(r.ar||'')||v.en!==(r.en||'')||v.ic!==undefined&&v.ic!==(r.ic||'')};
async function store(again){
  const v=read(),d=D,bad=k=>{$('#l_err').textContent=t(k)};
  if(!v.ar&&!v.en)return bad('nameOne');
  const same=items(d.list).concat(items(d.list,true)).find(r=>r.id!==d.r?.id&&(d.list!=='item'||r.cat===d.cat)&&[r.ar,r.en].some(x=>x&&[v.ar,v.en].some(y=>y&&norm(x)===norm(y))));
  if(same)return bad(same._arc?'nameArc':'nameDup');
  try{await data.save('list',d.r?.id||newId(),{...(d.r?base(d.r):{list:d.list,o:group(d.list,d.cat).length,...(d.cat?{cat:d.cat}:{})}),...v})}catch(e){console.error(e);return bad('saveFail')}
  toast(t('savedX',{x:pick([v.ar||v.en,v.en||v.ar])}));if(d.cat){const e=document.getElementById('c_'+d.cat);if(e)e.open=true}
  if(again)open({list:d.list,cat:d.cat});else{D=null;$('#dlg').close()}
}
forms.listEdit=()=>store(false);actions.lMore=()=>store(true);
actions.lAdd=v=>{const [list,cat]=v.split(':');open({list,cat})};
actions.lEdit=id=>{const r=item(id);open({list:r.list,cat:r.cat,r})};
/* ما بتتسكّر بالغلط وفيها كتابة: أول مرة بتنبّه */
export const mayClose=()=>{if($('#dlg').className!=='edit'||!D||!typed()||D.warned)return true;D.warned=true;$('#l_err').textContent=t('closeTwice');return false};
actions.lClose=()=>{if(mayClose())$('#dlg').close()};
