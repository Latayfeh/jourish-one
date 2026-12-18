/* القائمة وعرض السجل والمحذوفات والتذكيرات: وحدة لكل الأنواع */
import {KINDS,fieldsOf,nextDue,today} from './kinds.js';
import {showField,isEmpty,items,itemName,dateText,titleOf} from './fields.js';
import {head as personHead,family,face,isDead,HOME} from './people.js';
import * as data from './data.js';
import {me} from './vault.js';
import {when,ago} from './fmt.js';
import {conflictBox} from './syncui.js';
import {OLD} from './templates.js';
import {gallery} from './viewer.js';
import {t,pick} from './i18n.js';
import {sumBox} from './sumbar.js';
import {$,esc,norm,toast,ask,actions,changes,chime,pDate} from './ui.js';
const L={},st=k=>L[k]||={q:'',tag:'',from:'',to:'',arc:false,n:60};
const has=r=>k=>Array.isArray(r[k])?r[k]:r[k]?[r[k]]:[];
function rows(k){
  const K=KINDS[k],s=st(k),F=fieldsOf(k),w=norm(s.q);
  return data.list(k).filter(r=>!!r._arc===s.arc&&(!K.only||K.only(r))&&(!s.tag||has(r)(K.filter).includes(s.tag))&&(!K.dates||((!s.from||r[K.dates]>=s.from)&&(!s.to||r[K.dates]<=s.to)))&&(!w||norm(Object.keys(F).filter(f=>!isEmpty(r[f])).map(f=>showField(F[f],r[f])).join(' ')).includes(w)))
    .sort((a,b)=>K.asc?titleOf(k,a).localeCompare(titleOf(k,b)):K.sort?String(b[K.sort]||'').localeCompare(String(a[K.sort]||''))||b._t-a._t:b._t-a._t);
}
/* صورة السطر: صورة الشخص، شعار الجهة أو البنك، وإلا رمز النوع */
const TY={bank:'🏦',cash:'💵',card:'💳',cus:'💼',wallet:'👛'};
const img=(p,cls='')=>`<span class="av pv ${cls}" aria-hidden="true"><img alt="" class="r${p.r||0}" data-th="${esc(p.i)}" data-g="${esc(p.g)}"></span>`;
/* الاسم بدون كلمة بنك أو شركة وبدون أل التعريف، وبيتطابق إذا واحد جوّا الثاني */
const core=v=>norm(v||'').replace(/\b(bank|co|company)\b/gi,' ').split(/[\s\-–_.,()]+/).filter(w=>w&&!OLD.orgW.test(w)).map(w=>w.replace(OLD.alW,'')).join(' ').trim();
const same=(a,b)=>{const x=core(a),y=core(b);return !!x&&!!y&&(x===y||(' '+y+' ').includes(' '+x+' ')||(' '+x+' ').includes(' '+y+' '))};
export const logoOf=(what,v)=>{if(!v)return null;return data.list('logo').find(x=>!x._del&&x.logo?.[0]&&(what==='country'?x.what==='country'&&x.country===v:x.what===what&&same(x.name,v)))?.logo[0]||null};
const bankLogo=r=>{if(r.logo?.[0])return r.logo[0];const L=logoOf('bank',r.bank)||(r.type!=='bank'&&r.type!=='card'?null:logoOf('bank',r.name));if(L)return L;const b=norm(r.bank||'');return b?data.list('acct').find(x=>x.logo?.[0]&&norm(x.bank||'')===b)?.logo[0]:null};
export function pic(k,r){if(k==='person'){if(r.photo?.[0])return face(r);const L=logoOf('org',r.name||r.full);return L?img(L,'lgo'):r.org?`<span class="ic">🏢</span>`:face(r)}
  if(k==='acct'){const l=bankLogo(r);if(l)return img(l,'lgo');const b=(r.bank||'').trim();return b&&(r.type==='bank'||r.type==='card')?`<span class="ic bnk h${[...b].reduce((h,c)=>h+c.charCodeAt(0),0)%8}">${esc([...b.replace(new RegExp('^('+t('bankW')+')\\s*','i'),'').replace(new RegExp('^'+t('alW'),'i'),'')][0]||'🏦')}</span>`:`<span class="ic">${TY[r.type]||KINDS[k].icon}</span>`}
  const f=Object.entries(fieldsOf(k)).find(([n,x])=>x.t==='files'&&/photo|logo|pic/.test(n)&&r[n]?.[0]);return f?img(r[f[0]][0]):`<span class="ic">${KINDS[k].icon}</span>`}
/* تكبير الصورة لما تمرّ عليها بالماوس */
{let Z=null;document.addEventListener('mouseover',e=>{const i=e.target.closest?.('.av img[src],.pv img[src],.thumbs img[src]');if(!i){if(Z)Z.hidden=true;return}
  if(!Z){Z=document.createElement('img');Z.id='zoom';Z.alt='';document.body.append(Z)}Z.src=i.src;Z.className=i.className;const b=i.getBoundingClientRect(),W=260,x=Math.min(innerWidth-W-8,Math.max(8,b.left+b.width/2-W/2)),y=b.bottom+8+W>innerHeight?b.top-W-8:b.bottom+8;Z.style.left=x+'px';Z.style.top=Math.max(8,y)+'px';Z.hidden=false});
 addEventListener('scroll',()=>{if(Z)Z.hidden=true},{passive:true})}
const count=s=>[s.q,s.tag,s.from,s.to].filter(Boolean).length;
function body(k){
  const K=KINDS[k],s=st(k),R=rows(k),F=fieldsOf(k),n=count(s),sub=K.pair?['st','date','end']:k==='person'?['nick','rel','trade','phone']:Object.keys(F).filter(f=>f!==K.title&&!['long','yes','time','files'].includes(F[f].t)),clips=r=>Object.keys(F).filter(f=>F[f].t==='files').reduce((n,f)=>n+(r[f]?.length||0),0);
  const V=localStorage.getItem('j1.view.'+k)||'list',vb=`<span class="seg vsw">${[['list','☰',t('vList')],['table','▦',t('vTable')],['cards','▣',t('vCards')]].map(([x,i,l])=>`<button data-act="rView" data-v="${k}:${x}" aria-pressed="${V===x}" title="${esc(l)}">${i} ${esc(l)}</button>`).join('')}</span>`;
  const head=`<div class="lbar"><b>${t('nRecords',{n:R.length})}</b>${vb}<button class="btn ${n?'hot':''}" data-act="rClear" data-v="${k}" ${n?'':'disabled'}>🧹 ${t('clearFilter',{n})}</button></div>`,sh=(r,f)=>!isEmpty(r[f])&&(!F[f].when||F[f].when(r))?esc(showField(F[f],r[f])):'';
  if(R.length&&V==='table'){const C=(K.cols||sub).filter(f=>F[f]).slice(0,6);return head+`<div class="tw"><table class="stmt ltab"><thead><tr><th></th><th>${esc(pick(K.one))}</th>${C.map(f=>`<th>${esc(pick(F[f].n).replace(/\s*\(.*\)$/,''))}</th>`).join('')}${K.badge?'<th></th>':''}<th></th></tr></thead><tbody>${R.slice(0,s.n).map(r=>`<tr><td>${pic(k,r)}</td><td><a href="${K.home}/${esc(r.id)}"><b>${esc(titleOf(k,r))}</b></a></td>${C.map(f=>`<td>${sh(r,f)}</td>`).join('')}${K.badge?`<td class="num" dir="ltr">${esc(K.badge(r))}</td>`:''}<td><a class="btn sm" href="${K.home}/${esc(r.id)}/edit">✏️</a></td></tr>`).join('')}</tbody></table></div>`+(R.length>s.n?`<p><button class="btn" data-act="rMore" data-v="${k}">${t('more')}</button></p>`:'')}
  if(R.length&&V==='cards')return head+`<div class="rgrid">${R.slice(0,s.n).map(r=>`<a class="rcd" href="${K.home}/${esc(r.id)}">${pic(k,r)}<b>${esc(titleOf(k,r))}</b>${K.badge?`<span class="num" dir="ltr">${esc(K.badge(r))}</span>`:''}<small>${sub.map(f=>sh(r,f)).filter(Boolean).slice(0,3).join('<br>')}</small></a>`).join('')}</div>`+(R.length>s.n?`<p><button class="btn" data-act="rMore" data-v="${k}">${t('more')}</button></p>`:'');
  return head+
   (R.length?`<ul class="recs">${R.slice(0,s.n).map(r=>`<li><a href="${K.home}/${esc(r.id)}">${pic(k,r)}<span class="tx"><b>${esc(titleOf(k,r))}${k==='person'&&isDead(r)?' 🕊':''}</b><small>${sub.filter(f=>!isEmpty(r[f])&&(!F[f].when||F[f].when(r))).slice(0,3).map(f=>esc(showField(F[f],r[f]))).join(' · ')}</small></span>${clips(r)?`<span class="badge" title="${esc(t('nFiles',{n:clips(r)}))}">📎 ${clips(r)}</span>`:''}${K.badge?`<span class="badge num" dir="ltr">${esc(K.badge(r))}</span>`:''}${r.remind&&!r.done?`<span class="badge ${r.due<=today()?'late':''}">⏰ ${esc(dateText(r.due||today()))}</span>`:r.remind?'<span class="badge">✓</span>':''}<b class="go" aria-hidden="true"></b></a><span class="ra np"><a class="ib" href="${K.home}/${esc(r.id)}/edit" aria-label="${esc(t('edit'))}" title="${esc(t('edit'))}">✏️</a><button class="ib" data-act="rArchive" data-v="${k}/${esc(r.id)}" aria-label="${esc(t(r._arc?'unarchive':'archive'))}" title="${esc(t(r._arc?'unarchive':'archive'))}">${r._arc?'↩':'🗄️'}</button><button class="ib" data-act="rDelL" data-v="${k}/${esc(r.id)}" aria-label="${esc(t('del'))}" title="${esc(t('del'))}">🗑</button></span></li>`).join('')}</ul>${R.length>s.n?`<button class="btn wide" data-act="rMore" data-v="${k}">${t('more')}</button>`:''}`
   :`<p class="none">${t(n?'noneFilter':s.arc?'noneArc':'noneYet')}</p>`);
}
export function listPage(k){
  const K=KINDS[k],s=st(k),ff=K.filter&&fieldsOf(k)[K.filter],tags=!ff?[]:ff.o?ff.o.map(([id,n])=>({id,n:pick(n)})):items(ff.list).map(x=>({id:x.id,n:itemName(x)})),D=data.drafts4(k),hd=K.head?K.head():'';
  return `<div class="tools"><a class="btn p" href="${K.home}/new">＋ ${t('newX',{x:pick(K.one)})}</a><input type="search" id="rq" data-k="${k}" value="${esc(s.q)}" placeholder="${esc(t('filterHint'))}" aria-label="${esc(t('filterHint'))}"><button class="btn" data-act="rArc" data-v="${k}" aria-pressed="${s.arc}">🗄️ ${t('archived')}</button><button class="btn" data-act="rPrint" data-v="${k}">🖨 ${t('print')}</button></div>
   ${D.map(d=>`<p class="info np">📝 ${t('draftHere',{x:ago(d.t)})} <a href="${K.home}/new${d.tok?'/'+esc(d.tok):''}">${t('draftGo')}</a></p>`).join('')}
   ${tags.length&&!K.noTags?`<div class="seg chipsf">${tags.map(x=>`<button data-act="rTag" data-v="${k}:${esc(x.id)}" aria-pressed="${s.tag===x.id}">${esc(x.n)}</button>`).join('')}</div>`:''}
   ${K.dates?`<div class="range"><label>${t('from')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" id="rfrom" data-change="rDate" data-k="${k}" value="${s.from?dateText(s.from):''}"></label><label>${t('to')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" id="rto" data-change="rDate" data-k="${k}" value="${s.to?dateText(s.to):''}"></label></div>`:''}
   ${sumBox(k,rows(k),!!count(s),s.arc)}${hd}<div id="rl">${body(k)}</div>`;
}
const redo=k=>{const e=$('#rl');if(e)e.innerHTML=body(k);const m=$('#sm');if(m)m.outerHTML=sumBox(k,rows(k),!!count(st(k)),st(k).arc)};
document.addEventListener('input',e=>{if(e.target.id==='rq'){const k=e.target.dataset.k;st(k).q=e.target.value;st(k).n=60;redo(k)}});
changes.rDate=i=>{const v=pDate(i.value);if(v===null){i.classList.add('bad');return}st(i.dataset.k)[i.id==='rfrom'?'from':'to']=v;redo(i.dataset.k)};
actions.rView=v=>{const i=v.indexOf(':');localStorage.setItem('j1.view.'+v.slice(0,i),v.slice(i+1));data.redraw()};
actions.rTag=v=>{const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);st(k).tag=st(k).tag===x?'':x;data.redraw()};
actions.rClear=k=>{Object.assign(st(k),{q:'',tag:'',from:'',to:''});$('#rq').value='';data.redraw()};
actions.rArc=k=>{st(k).arc=!st(k).arc;data.redraw()};
actions.rPrint=k=>{st(k).n=1e9;redo(k);setTimeout(()=>print(),50)};
actions.vPrint=()=>{const m=document.querySelector('main'),h=m.querySelector('.fhead h1')?.textContent||'',ic=m.querySelector('.fhead .ic')?.textContent||'',d=new Date(),now=[d.getDate(),d.getMonth()+1].map(x=>String(x).padStart(2,'0')).join('/')+'/'+d.getFullYear(),S=localStorage.getItem('j1.rsig')==='1',S2=localStorage.getItem('j1.rsig2')==='1';
  const P=document.createElement('article');P.className='paper';P.id='paper';P.innerHTML=`<div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>${esc(ic)} ${esc(h)}</b></div></div><div>${t('rpPrinted')}: ${now}</div></div>`+[...m.querySelectorAll('section.panel')].filter(x=>x.querySelector('dl')).map(x=>`<h3>${x.querySelector('h2')?.innerHTML||''}</h3><table class="stmt"><tbody>${[...x.querySelectorAll('dl>div')].map(r=>`<tr><th>${r.querySelector('dt')?.innerHTML||''}</th><td>${r.querySelector('dd')?.innerHTML||''}</td></tr>`).join('')}</tbody></table>`).join('')+(S||S2?`<div class="sig">${S?`<div>${t('rpSigLine')}: ............</div>`:''}${S2?`<div>${t('rpSig2Line')}: ............</div>`:''}<div>${t('rpDate')}: ............</div></div>`:'');
  m.append(P);const b=document.body,ot=document.title;b.classList.add('printing');document.title=h;const off=()=>{b.classList.remove('printing');P.remove();document.title=ot;removeEventListener('afterprint',off)};addEventListener('afterprint',off);print()};
actions.rMore=k=>{st(k).n+=100;redo(k)};

/* ---- عرض سجل ---- */
const fieldName=(k,f)=>f==='_del'?t('fDel'):f==='_arc'?t('fArc'):fieldsOf(k)[f]?pick(fieldsOf(k)[f].n):f;
export const valueText=(k,f,v)=>f[0]==='_'?t(v?'yes':'no'):KINDS[k].sections&&fieldsOf(k)[f]?showField(fieldsOf(k)[f],v):isEmpty(v)?t('empty'):String(v).startsWith('data:')?t('photo'):String(v);
const history=(k,id)=>data.history(k,id).slice().reverse().map((o,i,A)=>`<li><small>${when(o.t)} · ${esc(data.deviceName(o.d))}</small>${Object.keys(o.f).map(f=>{const b=data.before(o,f);return `<div><b>${esc(fieldName(k,f))}:</b> ${b===undefined?'':`<del>${esc(valueText(k,f,b))}</del> `}<ins>${esc(valueText(k,f,o.f[f]))}</ins></div>`}).join('')}${i<A.length-1?`<button class="btn" data-act="rUndo" data-v="${k}/${esc(id)}/${esc(o.i)}">↩ ${t('undoThis')}</button>`:''}</li>`).join('');
export function viewPage(k,id){
  const K=KINDS[k],r=data.get(k,id);if(!r)return null;
  const F=fieldsOf(k),d=data.draft(k+'|'+id),v=`${k}/${id}`,H=conflictBox(`${k}/${id}`),U=r._del?0:data.uses().get(id)||0;
  return {title:titleOf(k,r),html:`<div class="fhead"><a class="ib" href="${K.home}" aria-label="${esc(t('back'))}"><span class="bk" aria-hidden="true"></span></a><span class="ic">${K.icon}</span><h1>${esc(titleOf(k,r))}</h1>${r._del?`<span class="badge late">${t('inTrash')}</span>`:r._arc?`<span class="badge">${t('archived')}</span>`:''}</div>
   <div class="row start acts stk">${r._del?`<button class="btn p" data-act="rBack" data-v="${v}">↩ ${t('restoreIt')}</button>`:`<a class="btn p" href="${K.home}/${esc(id)}/edit">✏️ ${t('edit')}</a>${r.remind&&!r.done?`<button class="btn" data-act="rDone" data-v="${esc(id)}">✓ ${t('done')}</button>`:''}<a class="btn" href="${K.home}/${esc(id)}/copy">📄 ${t('copyNew')}</a><button class="btn" data-act="vPrint">🖨 ${t('print')}</button><button class="btn" data-act="rArchive" data-v="${v}">🗄️ ${t(r._arc?'unarchive':'archive')}</button>${U?'':`<button class="btn" data-act="rDel" data-v="${v}">🗑 ${t('del')}</button>`}`}</div>${U?`<p class="mut np">🔒 ${t('lockedN',{n:U})}</p>`:''}
   ${d&&!r._del?`<p class="info">📝 ${t('draftHere',{x:ago(d.t)})} <a href="${K.home}/${esc(id)}/edit">${t('draftGo')}</a></p>`:''}${H}${k==='person'?personHead(r)+family(r):''}${K.top&&!r._del?K.top(r):''}
   ${K.sections.map(s=>{const f=Object.keys(s.f).filter(f=>(f!==K.title||K.pair)&&!(k==='person'&&['nick','roles','photo','fa','mo'].includes(f))&&!isEmpty(r[f])&&(!F[f].when||F[f].when(r)));return f.length?`<section class="panel"><h2>${s.icon} ${esc(pick(s.n))}</h2><dl class="dl">${f.map(f=>`<div class="${F[f].wide?'wide2':''}"><dt>${esc(pick(F[f].n))}</dt><dd ${F[f].t==='long'?'dir="auto"':''}>${F[f].t==='files'?gallery(r[f],`${v}/${f}`)+'<p class="fprog" data-fup role="status"></p>':F[f].t==='person'?`<a href="${HOME}/${esc(r[f])}">${esc(showField(F[f],r[f]))}</a>`:F[f].t==='url'?`<a href="${esc(r[f])}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(r[f])}</a>`:`<bdi>${esc(showField(F[f],r[f]))}</bdi>`}</dd></div>`).join('')}</dl></section>`:''}).join('')}
   <details class="panel" id="hist"><summary><i>🕘</i><b>${t('histTitle')}</b><span class="chev" aria-hidden="true"></span></summary><ul class="hist">${history(k,id)}</ul></details>`};
}
const cut=v=>{const i=v.indexOf('/');return [v.slice(0,i),v.slice(i+1)]};
const undoTo=(k,id,f)=>({label:t('undo'),fn:()=>data.save(k,id,f)});
const safe=f=>async v=>{try{await f(v)}catch(e){console.error(e);toast(t('saveFail'))}};
/* الحذف من القائمة: اللي إله حركات ما بينحذف، بينعرض أرشفته بداله */
actions.rDelL=safe(async v=>{const [k,id]=cut(v);if(data.uses().get(id)){if(await ask(t('lockedArc'),'🗄️ '+t('archive'),t('cancel'))){await data.save(k,id,{_arc:true});chime(1);toast(t('arcDone'))}return}if(!await ask(t('delAsk'),t('del'),t('cancel')))return;await data.remove(k,id);chime(1);toast(t('deleted'),undoTo(k,id,{_del:false}))});
actions.rDel=safe(async v=>{const [k,id]=cut(v);if(data.uses().get(id))return toast(t('lockedDel'));if(!await ask(t('delAsk'),t('del'),t('cancel')))return;await data.remove(k,id);location.hash=KINDS[k].home;toast(t('deleted'),undoTo(k,id,{_del:false}))});
actions.rBack=safe(async v=>{const [k,id]=cut(v);await data.save(k,id,{_del:false});toast(t('restored'))});
actions.rArchive=safe(async v=>{const [k,id]=cut(v),a=!data.get(k,id)._arc;if(!await ask(t(a?'arcAsk':'unarcAsk',{x:titleOf(k,data.get(k,id))}),a?'🗄️ '+t('archive'):'↩ '+t('unarchive'),t('cancel')))return;await data.save(k,id,{_arc:a});chime(1);toast(t(a?'archivedNow':'unarchivedNow'),undoTo(k,id,{_arc:!a}))});
actions.rUndo=safe(async v=>{const [k,r]=cut(v),[id,op]=cut(r),o=data.history(k,id).find(x=>x.i===op);if(!o||!await ask(t('undoAsk'),t('undoThis'),t('cancel')))return;const f={};for(const x in o.f)f[x]=data.before(o,x)??(x[0]==='_'?false:'');await data.save(k,id,f);toast(t('undone'))});
actions.rDone=safe(async id=>{const r=data.get('note',id),was={done:!!r.done,due:r.due},f=r.repeat?{due:nextDue(r.due,r.repeat)}:{done:true};await data.save('note',id,f);toast(r.repeat?t('doneNext',{x:dateText(f.due)}):t('doneIt'),undoTo('note',id,was))});

/* ---- الرئيسية ---- */
export function reminders(){
  const R=data.list('note').filter(r=>r.remind&&!r.done&&!r._arc&&r.due&&r.due<=today()).sort((a,b)=>(a.due+(a.time||'')).localeCompare(b.due+(b.time||'')));
  const c=data.conflicts().length;
  return (c?`<p class="info warnbox">⚠ ${t('homeConf',{n:c})} <a href="#/settings/sync">${t('homeConfGo')}</a></p>`:'')+(R.length?`<section class="panel remind"><h2>🔔 ${t('remToday')} <span class="num">${R.length}</span></h2><ul>${R.slice(0,8).map(r=>`<li><a href="#/daily/notes/${esc(r.id)}"><b>${esc(r.title)}</b><small class="${r.due<today()?'late':''}">${r.due<today()?t('lateSince',{x:dateText(r.due)}):t('today')}${r.time?' · '+esc(r.time):''}</small></a><button class="btn" data-act="rDone" data-v="${esc(r.id)}">✓ ${t('done')}</button></li>`).join('')}</ul></section>`:'');
}
/* ---- المحذوفات وسجل التعديلات ---- */
export function trashPage(){
  const M=30*864e5,shown=Object.keys(KINDS).filter(k=>KINDS[k].sections),D=shown.flatMap(k=>data.deleted(k).map(r=>({k,r}))).filter(x=>Date.now()-x.r._t<M).sort((a,b)=>b.r._t-a.r._t);
  const E=data.recent(40).filter(o=>shown.includes(o.k.split('/')[0]));
  return `<section class="panel"><h2>🗑 ${t('trashTitle')}</h2><p class="mut">${t('trashText')}</p>${D.length?`<ul class="devs">${D.map(({k,r})=>`<li>${KINDS[k].icon} <a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a><small class="mut">${t('daysLeft',{n:Math.max(1,Math.ceil((M-Date.now()+r._t)/864e5))})}</small><button class="btn" data-act="rBack" data-v="${k}/${esc(r.id)}">↩ ${t('restoreIt')}</button></li>`).join('')}</ul>`:`<p class="none">${t('trashNone')}</p>`}</section>
   <section class="panel"><h2>🕘 ${t('logTitle')}</h2>${E.length?`<ul class="hist">${E.map(o=>{const [k,id]=cut(o.k),r=data.get(k,id);return `<li><small>${when(o.t)} · ${esc(data.deviceName(o.d))}</small><div>${KINDS[k].icon} <a href="${KINDS[k].home}/${esc(id)}">${esc(titleOf(k,r))}</a>: ${Object.keys(o.f).map(f=>esc(fieldName(k,f))).join(t('comma'))}</div></li>`}).join('')}</ul>`:`<p class="none">${t('logNone')}</p>`}</section>`;
}
