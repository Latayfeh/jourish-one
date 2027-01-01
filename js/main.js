import {viewOf as foldView} from './ui.js';
import {GROUPS,ordered} from './map.js';
import {t,pick} from './i18n.js';
import {prefs,setPref,applyPrefs,isDark,onSystemTheme} from './prefs.js';
import {$,esc,toast,actions,changes,listen,viewOf,viewNow,viewSet} from './ui.js';
import {page,view} from './pages.js';
import {openSearch} from './search.js';
import {startUpdates} from './update.js';
import './hover.js';
import './tips.js';
import {VERSION} from './version.js';
import './money.js';
import './fx.js';
import './assets.js';
import './papers.js';
import './docview.js';
import './carview.js';
import './carimp.js';
import './carref.js';
import './build.js';
import './stmt.js';
import './lgperson.js';
import './recon.js';
import './daily.js';
import './matui.js';
import './calc.js';
import './memo.js';
import './reprec.js';
import {startAuth,leave,brand,nameOf} from './auth.js';
import {isOpen,me} from './vault.js';
import * as data from './data.js';
import {paint} from './syncui.js';
import {paintThumbs,closeViewer,startViewer} from './viewer.js';
import {closeRep} from './repwin.js';
import {dress} from './letter.js';
import './prices.js';
import './faces.js';
import './fit.js';
import './lgsel.js';import './clr.js';import './sugg.js';
import './cashbox.js';
import './boxcount.js';
import './boxes.js';
import './oldlog.js';
import {dressSort} from './sort.js';
import './trips.js';
import './rates.js';
import {sync as syncHide,eyeBtn} from './hide.js';
import './myland.js';
import {addCode,mayClose} from './lists.js';
import {reset as closeImport} from './import.js';
import {forget,startForm,hopping,mounted,check,close as closeForm,dirty,flush} from './form.js';
const path=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
const link=(href,cls,on,icon,name)=>`<a href="${href}" class="${cls}" ${on?'aria-current="page"':''}><i>${icon}</i><span>${esc(name)}</span></a>`;
const QUICK=['daily','accounts','people'];
function chrome(group,isHome){
  const open=isOpen();if(!open){closeForm();closeViewer();closeImport();closeRep()}document.body.classList.toggle('locked',!open);
  $('#skip').textContent=t('skip');
  $('#top').innerHTML=`<a class="logo" href="#/" aria-label="${esc(t('home'))}"><b>J1</b><span>Jourish One</span></a><a class="vchip" href="#/settings/look" dir="ltr" aria-label="${esc(t('version'))} ${VERSION}">v${VERSION}</a>${open?`<button class="ib srch" data-act="search" aria-label="${esc(t('search'))}">🔍 <span>${t('search')}</span><kbd>Ctrl K</kbd></button><button class="ib tl" data-act="memo" aria-label="${esc(t('tlMemo'))}" title="${esc(t('tlMemo'))}">📝</button><button class="ib tl" data-act="calc" aria-label="${esc(t('tlCalc'))}" title="${esc(t('tlCalc'))} (F2)">🧮</button><button class="ib tl" data-act="rates" aria-label="${esc(t('tlRates'))}" title="${esc(t('tlRates'))}">💱</button>${eyeBtn()}`:''}<span class="sp"></span>${open?`<a class="ib cloud" href="#/settings/sync" aria-label="${esc(t('syncPage'))}">☁️<span data-dot class="dot"></span></a>`:''}<button class="ib" data-act="lang" aria-label="${esc(t('otherLang'))}" lang="${prefs.lang==='ar'?'en':'ar'}">${t('otherLangShort')}</button><button class="ib" data-act="dark" aria-label="${esc(isDark()?t('toLight'):t('toDark'))}">${isDark()?'☀️':'🌙'}</button>${open?`<button class="ib" data-act="lock" aria-label="${esc(t('lockNow'))}">🔒</button><a class="mebox" href="#/settings/users" aria-label="${esc(nameOf(me()))}">${brand(me())}<span class="dot" data-dot></span><span class="nm">${esc(nameOf(me()))}</span></a>`:''}`;
  if(!open){$('#groups').innerHTML=$('#bottom').innerHTML='';return}
  const g=$('#groups');g.setAttribute('role','navigation');g.setAttribute('aria-label',t('mainMenu'));
  g.innerHTML=link('#/','pill c-home',isHome,'🏠',t('home'))+GROUPS.map(k=>link('#/'+k.id,'pill c-'+k.id,group===k.id,k.icon,pick(k.short||k.name))).join('');
  g.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  const b=$('#bottom');b.setAttribute('role','navigation');b.setAttribute('aria-label',t('quickMenu'));
  b.innerHTML=link('#/','',isHome,'🏠',t('home'))+GROUPS.filter(k=>QUICK.includes(k.id)).map(k=>link('#/'+k.id,'',group===k.id,k.icon,pick(k.short||k.name))).join('')+`<button data-act="more" ${group&&!QUICK.includes(group)?'class="cur"':''}><i>☰</i><span>${t('more')}</span></button>`;
}
let shown,live,forming=false,errNow=null;const pos={};
/* صفحة فيها خطأ ما بتوقّف الدخول ولا باقي الموقع */
function safePage(P){try{return page(P)}catch(e){console.error('page',P.join('/'),e);return {title:t('failed'),key:'bad',html:`<section class="panel"><p class="info warnbox" role="alert">${t('pageBad')} (${esc(P.slice(0,3).join('/'))}: ${esc(String(e?.message||e).slice(0,120))})</p><p><a class="btn p" href="#/">🏠 ${t('home')}</a></p></section>`}}}
function render(moved){
  const y0=scrollY;applyPrefs();const P=path(),p=safePage(P),a=document.activeElement,key=a?.dataset?.act&&[a.dataset.act,a.dataset.v];
  /* تبديل اللغة أو اللون بنص التعبئة ما بيمسح المكتوب */
  const at=P.join('/')+'|'+p.key,keep=p.key&&at===shown&&!moved?[...document.querySelectorAll('#main input[id]')].filter(i=>i.type!=='file'&&i.value!==i.defaultValue).map(i=>[i.id,i.value]):[],opened=keep.length||!moved?[...document.querySelectorAll('#main details[open][id]')].map(d=>d.id):[];shown=at;live=p.live;if(!p.form)closeForm();document.body.classList.toggle('forming',!!p.form);forming=!!p.form;
  const fid=!moved&&a?.id&&a.matches('#main input')?a.id:'',sel=fid&&a.type!=='file'?[a.selectionStart,a.selectionEnd]:null;
  chrome(p.group,!P.length);if(p.group)$('#main').dataset.g=p.group;else delete $('#main').dataset.g;$('#main').innerHTML=p.html;document.title=p.title+' · Jourish One';
  for(const [i,v] of keep){const e=document.getElementById(i);if(e)e.value=v}
  for(const i of opened){const e=document.getElementById(i);if(e)e.open=true}
  syncHide();if(isOpen())paint();
  if(forming)mounted();else if(isOpen())forget();
  dress($('#main'));dressSort($('#main'));paintThumbs();fold();
  if(moved){scrollTo(0,moved===true?0:moved);if(!forming||!document.activeElement?.closest('#rec'))$('#main').focus({preventScroll:true})}
  else if(fid){const e=document.getElementById(fid);e?.focus();try{e?.setSelectionRange(...sel)}catch{}}
  else if(key)[...document.querySelectorAll('[data-act]')].find(b=>b.dataset.act===key[0]&&b.dataset.v===key[1]&&!b.disabled)?.focus({preventScroll:true});
  /* نفس الصفحة بتضل مكانها بعد كل كبسة */
  if(!moved&&!fid&&!forming&&Math.abs(scrollY-y0)>1)scrollTo(0,y0);
}
/* البنوك والصناديق: مطوية دايماً، والمفتوح بيرجع ينطوي لما تطلع من الصفحة */
let BF={};const isBk=s=>s.matches('.bkx:not(.bxk)');foldView(()=>BF,v=>{BF=v},{});
/* طي الأقسام: كل قسم عنوانه بيفتح ويسكّر، وزر افتح/سكّر الكل. الحالة محفوظة لكل صفحة */
const FK='j1.fold',fs=()=>{try{return JSON.parse(localStorage.getItem(FK))||{}}catch{return {}}};
function fold(){if(forming)return;const P=[...document.querySelectorAll('#main section.panel')].filter(s=>!s.classList.contains('gate')&&!s.closest('.paper,#rchome')&&s.querySelector(':scope>h2'));if(P.length<2)return;
  const S=fs(),pg=location.hash.split('/').slice(0,3).join('/');
  P.forEach((s,i)=>{const h=s.querySelector(':scope>h2'),k=pg+'|'+h.textContent.replace(/[\d,.()]+/g,'').trim(),o=isBk(s)?!!BF[k]:k in S?S[k]:(P.length<3||i===0||!!s.dataset.op||s.classList.contains('stmt'));s.dataset.fk=k;s.classList.add('fold');s.classList.toggle('shut',!o);h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',o)});
  const b=document.createElement('div');b.className='foldbar np';b.innerHTML=`<button class="btn sm" data-act="foldAll" data-v="1">▾ ${t('openAll')}</button><button class="btn sm" data-act="foldAll" data-v="">▸ ${t('closeAll')}</button>`;P[0].before(b)}
function setFold(s,o){s.classList.toggle('shut',!o);s.querySelector(':scope>h2').setAttribute('aria-expanded',o);if(isBk(s)){BF[s.dataset.fk]=o;return}const S=fs();S[s.dataset.fk]=o;localStorage.setItem(FK,JSON.stringify(S))}
actions.foldAll=v=>document.querySelectorAll('#main section.fold').forEach(s=>setFold(s,!!v));
const foldHit=e=>{const h=e.target.closest('#main section.fold>h2');if(!h||e.target.closest('a,button,input,select,label'))return;if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();const s=h.parentElement;setFold(s,s.classList.contains('shut'))};
document.addEventListener('click',foldHit);document.addEventListener('keydown',foldHit);
actions.lang=()=>{setPref('lang',prefs.lang==='ar'?'en':'ar');render()};
actions.dark=()=>{setPref('theme',isDark()?'light':'dark');render()};
actions.pref=v=>{const [k,x]=v.split(':');setPref(k,x);render()};
const flip=(k,v)=>{setPref(k,prefs[k].includes(v)?prefs[k].filter(x=>x!==v):[...prefs[k],v]);render()};
actions.cardOpen=v=>flip('open',v);
actions.cardHide=v=>flip('hidden',v);
actions.arrange=()=>{view.arrange=!view.arrange;render()};
function move(v,d){const L=ordered(prefs.order).map(g=>g.id),i=L.indexOf(v),j=i+d;if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];setPref('order',L);render()}
actions.cardUp=v=>move(v,-1);
actions.cardDown=v=>move(v,1);
actions.more=()=>{
  const d=$('#dlg');d.className='sheet';d.setAttribute('aria-label',t('allGroups'));
  d.innerHTML=`<div class="dh"><b>${t('allGroups')}</b><button class="ib" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><div class="row tls"><button class="btn" data-act="memo">📝 ${t('tlMemo')}</button><button class="btn" data-act="calc">🧮 ${t('tlCalc')}</button><button class="btn" data-act="rates">💱 ${t('tlRates')}</button></div><div class="grid">${GROUPS.map(g=>`<a href="#/${g.id}" class="c-${g.id}" data-act="closeDlgGo" data-v="#/${g.id}"><i>${g.icon}</i><span>${esc(pick(g.name))}</span></a>`).join('')}</div>`;
  d.showModal();
};
new ResizeObserver(()=>document.documentElement.style.setProperty('--head',$('#head').offsetHeight+'px')).observe($('#head'));
listen();onSystemTheme(()=>render());
$('#skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus()});
/* شاشة فيها إدخال ما بتسكّر من كبسة على الفراغ، حتى ما يروح اللي انكتب */
$('#dlg').addEventListener('click',e=>{const d=$('#dlg');if(e.target!==d||d.querySelector('form'))return;const r=d.getBoundingClientRect(),inn=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(!inn&&mayClose())d.close()});
$('#dlg').addEventListener('cancel',e=>{if(!mayClose())e.preventDefault()});
changes.lCode=addCode;
/* الدخول على صفحة من رابط: بتفتح على الأصل. الرجوع (زر المتصفح أو بعد التعديل): على اللي كنت فيه */
viewOf(()=>localStorage.getItem(FK)||'',v=>v?localStorage.setItem(FK,v):localStorage.removeItem(FK),'');
const secOf=h=>(h||'#/').split('/').slice(0,3).join('/'),stash=new Map();let trav=false,linked='';
globalThis.navigation?.addEventListener?.('navigate',e=>{trav=e.navigationType==='traverse'});
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#/"]');if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target)return;const to=a.getAttribute('href'),now=location.hash||'#/';
  if(to===now){if(!forming&&a.closest('.gtabs,#head')){viewSet();render(true)}return}
  if(secOf(to)!==secOf(now)){stash.set(secOf(now),viewNow());stash.delete(secOf(to));linked=to;viewSet()}},true);
function views(a,b){const l=linked===location.hash;linked='';if(a===b||l)return;stash.set(a,viewNow());const s=stash.get(b);if(s)viewSet(s,!trav)}
addEventListener('hashchange',e=>{
  leave();const old=new URL(e.oldURL).hash,now=location.hash;pos[old]=scrollY;views(secOf(old),secOf(now));
  const hop=hopping();if(forming&&dirty()){flush();if(!hop)toast(t('draftKept'))}
  const y=(old.startsWith(now+'/')||/^#\/(people\/match|settings\/cmp)$/.test(now)&&old.split('/').length>3)&&pos[now]||true;view.arrange=false;closeViewer();if($('#dlg').open)$('#dlg').close();render(y)});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();if(isOpen())openSearch()}});
addEventListener('offline',()=>toast(t('offline')));
data.listen(()=>{if(!isOpen())return;if(live)render();else{chrome(path()[0],!path().length);syncHide();paint();if(forming)check()}},()=>{if(isOpen()){paint();if(live&&shown!==undefined&&location.hash.startsWith('#/settings/sync')&&errNow!==data.engine()?.err){errNow=data.engine()?.err;render()}}},render);startForm();startViewer();
startAuth(render).catch(e=>{console.error(e);toast(t('noStorage'))}).then(()=>{render();startUpdates()});
