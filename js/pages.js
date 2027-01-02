import {groupOf,sectionOf,ordered,SETG,shownOf} from './map.js';
import {t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {esc} from './ui.js';
import {VERSION} from './version.js';
import {gatePage,securityBody} from './auth.js';
import {syncBody} from './syncui.js';
import {isOpen} from './vault.js';
import * as data from './data.js';
import {KINDS,isOrg} from './kinds.js';
import './repwin.js';
import {listPage,viewPage,trashPage,reminders} from './records.js';
import {formPage} from './form.js';
import {listsBody} from './lists.js';
import {importBody} from './import.js';
import {fxPage} from './fx.js';
import {cleanBody} from './clean.js';import {cmpBody} from './cmp.js';
import {reportsBody} from './repc.js';
import {hint} from './hints.js';
import {lockGate,held} from './seclock.js';
import {privacyBody} from './hide.js';
import {ONE,lgBody,lgHas,lgTab,LEG} from './lg.js';
import {amanaBody,amanaOne} from './amana.js';
import {matchBody} from './pmatch.js';
import {freshBody} from './fresh.js';
import {incomeBody,balanceBody,monthBody,oldArchive,attNote} from './wealth.js';
import {ssAlert} from './lgss.js';
import {checksBody} from './checks.js';import {deathsBody} from './deaths.js';import {dupsBody} from './dups.js';
import {treeBody} from './tree.js';
import {letterBody} from './letter.js';
import {shopMain} from './shop.js';
import {buildBody} from './buildmain.js';
import {notebookBody} from './notebook.js';
import {boxBody,boxTitle,cntAlert} from './cashbox.js';import {rentAlert} from './assets.js';import {pdcAlert} from './pdc.js';import {zakatBody,zkAlert} from './zakat.js';import {penBody} from './sspen.js';
import {myLandBody,addOwn} from './myland.js';
import {quickBody,draftsBody,jdAlert} from './journal.js';
import {rentsBody} from './rents.js';import './propacc.js';import './propxl.js';import {cardAlert} from './banks.js';
import {safeBody,safeIsOpen} from './safe.js';
import {transfersBody,dueBox,homeSum,archiveBody,shopReport,shopYr,inheritBody} from './daily.js';
import './opts.js';import {parties} from './trace.js';import {typesBody} from './ptypes.js';import {rewindBody} from './rewind.js';import './heldpart.js';import './conpay.js';import './swapfix.js';import {repairBody} from './repair.js';import './tenant.js';import './shoplink.js';import './chqback.js';import './pics.js';
import {statBody,homeStat,statHome,hasStat} from './stats.js';
export const view={arrange:false};
const ready=data.ready;
const lk=(g,s)=>held(g.id,s.id)?'<em class="lk1" aria-hidden="true">🔒</em>':'';
const tile=(g,s)=>`<li><a href="#/${g.id}/${s.id}"><i class="ic">${s.icon}</i><span>${esc(pick(s.name))}${lk(g,s)}${s.d?`<small class="tds">${esc(pick(s.d))}</small>`:''}</span><b class="go" aria-hidden="true"></b></a></li>`;
/* الأملاك: الإيجارات والعقارات بصف، وتوزيع الورثة بصف لحاله */
const INH=['inherit','hlands','hdeeds','heirs','hextra'],parts=(g,L)=>g.id==='settings'?SETG.map(([p,i,n])=>[i+' '+pick(n),L.filter(s=>s.p===p)]):g.id!=='property'?[['',L]]:[['🏘️ '+t('gpOwn'),L.filter(s=>!INH.includes(s.id))],['🌳 '+t('gpInh'),L.filter(s=>INH.includes(s.id))]];
const tiles=g=>parts(g,shownOf(g)).map(([h,L])=>(h?`<h2 class="gph">${h}</h2>`:'')+`<ul class="tiles">${L.map(s=>tile(g,s)).join('')}</ul>`).join('');
const dateNow=()=>new Intl.DateTimeFormat(prefs.lang==='ar'?'ar-JO-u-nu-latn':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
function arrangeCard(g,i,n){
  const x=pick(g.name),hid=prefs.hidden.includes(g.id);
  return `<section class="card c-${g.id} ${hid?'hid':''}"><div class="ar"><i class="ic">${g.icon}</i><b>${esc(x)}${hid?`<small>${t('hiddenNow')}</small>`:''}</b>
    <button class="ib" data-act="cardUp" data-v="${g.id}" aria-label="${esc(t('up',{x}))}" ${i?'':'disabled'}>↑</button>
    <button class="ib" data-act="cardDown" data-v="${g.id}" aria-label="${esc(t('down',{x}))}" ${i<n-1?'':'disabled'}>↓</button>
    <button class="ib" data-act="cardHide" data-v="${g.id}">${hid?t('show'):t('hide')}</button></div></section>`;
}
function card(g){
  const open=prefs.open.includes(g.id);
  return `<section class="card c-${g.id} ${open?'open':''}"><h2><button data-act="cardOpen" data-v="${g.id}" aria-expanded="${open}"><i class="ic">${g.icon}</i><span>${esc(pick(g.name))}<small>${secN(g)}</small></span><b class="chev" aria-hidden="true"></b></button></h2>${open?tiles(g):''}</section>`;
}
function home(){
  const all=ordered(prefs.order),L=view.arrange?all:all.filter(g=>!prefs.hidden.includes(g.id)),so=ready()&&statHome()&&hasStat()&&!view.arrange,al=!ready()?'':(held('daily','notes')?'':reminders())+(held('accounts','ss')?'':ssAlert())+(held('daily','journal')?'':jdAlert())+(held('daily','recurring')?'':dueBox())+(held('accounts','banks')?'':cardAlert())+(held('property','leases')?'':rentAlert())+(held('accounts','box')?'':cntAlert())+(held('accounts','cheques')?'':pdcAlert())+(held('accounts','zakat')?'':zkAlert());
  return {title:t('home'),live:true,html:`<div class="ph"><div><h1>${t('welcome')}</h1><p class="mut">${esc(dateNow())}</p></div><button class="btn" data-act="arrange" aria-pressed="${view.arrange}">${view.arrange?t('arrangeDone'):t('arrange')}</button></div>
    ${so?'':al}${so||!ready()?'':held('accounts','banks')||held('daily','moves')?`<p class="info">🔒 ${t('hsHeld')}</p>`:homeSum()}${so?homeStat(al)+`<details class="panel spl" data-sp="home:cards" ${localStorage.getItem('j1.split.home:cards')==='1'?'open':''}><summary><b>${t('hmCards')}</b></summary>`:''}<div class="cards">${L.map((g,i)=>view.arrange?arrangeCard(g,i,L.length):card(g)).join('')}</div>${so?'</details>':''}`};
}
const choice=(k,opts)=>`<div class="seg" role="group" aria-labelledby="l_${k}">${opts.map(([v,l])=>`<button data-act="pref" data-v="${k}:${v}" aria-pressed="${prefs[k]===v}">${esc(l)}</button>`).join('')}</div>`;
const look=()=>`<section class="panel">
  <div class="set"><b id="l_lang">${t('lang')}</b>${choice('lang',[['ar','العربية'],['en','English']])}</div>
  <div class="set"><b id="l_theme">${t('theme')}</b>${choice('theme',[['auto',t('themeAuto')],['light',t('themeLight')],['dark',t('themeDark')]])}</div>
  <div class="set"><b id="l_size">${t('size')}</b>${choice('size',[['s',t('sizeS')],['m',t('sizeM')],['l',t('sizeL')]])}</div><p class="mut">${t('lookNote')}</p></section>
  <section class="panel"><h2>${t('about')}</h2><div class="set"><b>${t('version')}</b><span dir="ltr">${VERSION}</span></div><p class="mut" id="off">${navigator.serviceWorker?.controller?t('offlineOk'):t('offlineNo')}</p><button class="btn" data-act="checkUpdate">${t('checkUpdate')}</button></section>`;
const head=(g,title,icon,sub='',solo)=>`<div class="crumb"><a href="#/">${t('home')}</a>${sub?'':`<span aria-hidden="true">/</span><a href="#/${g.id}">${esc(pick(g.name))}</a>`}</div><div class="banner c-${g.id}"><i class="ic">${icon}</i><div><h1>${esc(title)}</h1>${sub?`<p>${sub}</p>`:''}</div>${sub||g.id==='settings'?'':`<button class="btn bpr np" data-act="pgPrint">🖨 <span>${t('print')}</span></button>`}</div>${sub?'':(solo?'':gtabs(g))+hint()}`;
/* الإعدادات: سطر المجموعات، وتحته أقسام المجموعة المفتوحة بس */
const stabs=(g,h)=>{const L=shownOf(g),id=h.split('/')[2],at=L.find(x=>x.id===id)?.p,a=(u,i,n,on,p)=>`<a href="${u}" class="c-${g.id}${p?' stg':''}"${on?` aria-current="${p?'true':'page'}"`:''}><i aria-hidden="true">${i}</i>${esc(pick(n))}</a>`;
  return `<div class="gtabs sset np" role="navigation" aria-label="${esc(pick(g.name))}">${SETG.map(([p,i,n])=>a('#/'+g.id+'/'+L.find(x=>x.p===p).id,i,n,p===at,1)).join('')}${at?`<b class="gtl" aria-hidden="true"></b>${L.filter(x=>x.p===at).map(x=>a('#/'+g.id+'/'+x.id,x.icon,x.name,x.id===id)).join('')}`:''}</div>`};
const secN=g=>{const n=shownOf(g).length;return t(n>10?'sectionCountM':'sectionCount',{n})};
const gtabs=g=>{let h=(location.hash||'').split('/').slice(0,3).join('/');if(h==='#/people/types')h='#/people/orgs';if(h==='#/daily/journal')h='#/daily/moves';if(g.id==='settings')return stabs(g,h);return `<div class="gtabs np" role="navigation" aria-label="${esc(pick(g.name))}">${parts(g,shownOf(g).filter(it=>!/^safe(moves|pages)$/.test(it.id))).map(([q,L])=>(q?`<b class="gtl">${q}</b>`:'')+L.map(it=>{const u='#/'+g.id+'/'+it.id;return `<a href="${u}" class="c-${g.id}"${u===h?' aria-current="page"':''}><i aria-hidden="true">${it.icon}</i>${esc(pick(it.name))}${lk(g,it)}</a>`}).join('')).join('')}</div>`};
export function page([gid,sid,extra,act,more]){
  if(!isOpen())return gatePage();
  if(!gid)return home();
  const g=groupOf(gid);
  {const L=g&&lockGate(gid,gid==='people'&&/^(orgs|types)$/.test(sid)?'all':g.items.some(x=>x.id===sid)?sid:'');if(L){const S0=sectionOf(gid,sid)||g;return {group:gid,title:pick(S0.name),key:'seclk',html:head(g,pick(S0.name),S0.icon)+L}}}
  if(gid==='settings'&&sid==='rewind'&&!act){const S0=sectionOf(gid,sid);return {group:gid,title:pick(S0.name),key:'rewind',live:true,html:ready()?head(g,pick(S0.name),S0.icon)+rewindBody(extra):`<p class="none">${t('wait')}</p>`}}
  if(gid==='settings'&&sid==='privacy'&&!extra){const S0=sectionOf(gid,sid);return {group:gid,title:pick(S0.name),key:'privacy',live:true,html:ready()?head(g,pick(S0.name),S0.icon)+privacyBody():`<p class="none">${t('wait')}</p>`}}
  if(g&&!sid)return {group:gid,title:pick(g.name),html:head(g,pick(g.name),g.icon,secN(g))+`<div class="c-${g.id}">${tiles(g)}</div>`};
  if(extra==='list'&&!act&&!(LEG[gid+'/'+sid]&&lgHas(LEG[gid+'/'+sid][1]))&&sid!=='notes'&&sid!=='journal')extra=undefined; /* القائمة هي نفسها الشاشة إذا ما في بيانات قديمة */
  const s0=g&&sectionOf(gid,sid),s=s0&&(!extra||s0.kind||sid==='custody'||sid==='box'&&!act)&&!more&&s0;
  if(gid==='accounts'&&(sid==='safemoves'||sid==='safepages')&&!safeIsOpen()){const S0=sectionOf(gid,'safe');return {group:gid,title:pick(S0.name),html:head(g,pick(S0.name),S0.icon)+safeBody()}}
  if(gid==='property'&&sid==='guarantees'&&!safeIsOpen()){const S0=sectionOf(gid,sid);return {group:gid,title:pick(S0.name),html:head(g,pick(S0.name),S0.icon)+safeBody()}}
  /* أقسام منقولة حرفياً من القديم: الافتراضي شاشة القديم، و/list القائمة الجديدة (والأشخاص بالعكس: /old للقديم) */
  if(gid==='accounts'&&sid==='ss'&&extra==='pen'){const nm=pick(s0.name);return {group:gid,title:nm,key:'ssp'+(act||''),live:!act||!ready(),html:ready()?head(g,nm,s0.icon)+penBody(act||''):`<p class="none">${t('wait')}</p>`}}
  {const L=LEG[gid+'/'+sid];if(L?.[5]&&!ready())return {group:gid,title:pick(s0.name),live:true,html:`<p class="none">${t('wait')}</p>`};
    if(L&&s0&&ready()&&(lgHas(L[1])||L[5])){const [pg,,tab,rev]=L,nm=pick(s0.name),base=`#/${gid}/${sid}`;
    const old=rev?extra==='old':!extra,lst=rev?!extra||extra==='list':extra==='list',n=s0.kind?data.list(s0.kind).filter(r=>!r._arc&&!(s0.kind==='person'&&isOrg(r))&&(!KINDS[s0.kind].only||KINDS[s0.kind].only(r))).length:0;
    const tabs=s0.kind&&!ONE.has(gid+'/'+sid)?`<p class="lgsw seg np">${[[rev?base+'/old':base,t('lgScr'),old],[rev?base:base+'/list',t(sid==='will'?'lgEm':'lgLst')+' ('+n+')',lst]].sort((a,b)=>rev?1:0).map(([u,l,on])=>`<a href="${u}" ${on?'aria-current="page"':''}>${l}</a>`).join('')}</p>`:'';
    const an=/^(docs|cars|people|heritage)$/.test(pg)?attNote():'';
    if(old&&!act){lgTab(tab,L[4]);return {group:gid,title:nm,html:head(g,nm,s0.icon)+tabs+an+lgBody(pg)}}
    if(lst&&!act&&s0.kind)return {group:gid,title:nm,key:'list',live:true,html:head(g,nm,s0.icon)+tabs+an+listPage(s0.kind)}}}
  if(gid==='building'&&sid==='main'&&!extra){const nm=pick(s0.name);if(!ready())return {group:gid,title:nm,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title:nm,live:true,html:head(g,nm,s0.icon,'',1)+buildBody()}}
  if(gid==='daily'&&sid==='notes'&&ready()&&(!extra||extra==='day'||extra==='list')){const nm=pick(s0.name);
    if(extra==='list')return {group:gid,title:nm,key:'list',live:true,html:head(g,nm,s0.icon)+`<p class="lgsw seg np"><a href="#/daily/notes">📒 ${nm}</a><a href="#/daily/notes/list" aria-current="page">☰ ${t('lgLst')}</a></p>`+listPage('note')};
    return {group:gid,title:nm,html:head(g,nm,s0.icon)+notebookBody(act)}}
  /* شاشة وحدة: إدخال سريع، المسودات، وبعدها الحركات (رابط اليومية المؤقتة بيفتحها) */
  if(gid==='daily'&&(sid==='journal'||sid==='moves')&&!extra&&ready()){const m0=sectionOf(gid,'moves'),nm=pick(m0.name),lk=lockGate(gid,'moves');if(lk)return {group:gid,title:nm,key:'seclk',html:head(g,nm,m0.icon)+lk};
    return {group:gid,title:nm,key:'list',live:true,html:head(g,nm,m0.icon)+(held(gid,'journal')?`<p class="np"><a class="btn sm" href="#/daily/journal">🔒 ${pick(sectionOf(gid,'journal').name)}</a></p>`:quickBody()+draftsBody())+listPage('tx')}}
  if(gid==='daily'&&sid==='journal'&&ready()&&extra==='list'&&!act){const nm=pick(s0.name);return {group:gid,title:nm,key:'list',live:true,html:head(g,nm,s0.icon)+(extra?`<p class="lgsw seg np"><a href="#/daily/moves">📥 ${pick(sectionOf(gid,'moves').name)}</a><a href="#/daily/journal/list" aria-current="page">☰ ${t('lgLst')}</a></p>`+listPage('jd'):'')}}
  if(gid==='property'&&sid==='rents'&&!act){const nm=pick(s0.name);return {group:gid,title:nm,live:true,html:ready()?head(g,nm,s0.icon)+rentsBody(extra):`<p class="none">${t('wait')}</p>`}}
  if(gid==='accounts'&&sid==='zakat'&&(!extra||extra==='new'||extra==='inv')){const nm=pick(s0.name);return {group:gid,title:nm,key:'zk'+(extra||'')+(act||''),live:extra!=='new'||!ready(),html:ready()?head(g,nm,s0.icon)+zakatBody(extra,act):`<p class="none">${t('wait')}</p>`}}
  if(s&&(s.kind||sid==='trash')){
    if(!ready())return {group:gid,title:pick(s.name),live:true,html:`<p class="none">${t('wait')}</p>`};
    if(!extra)return {group:gid,title:pick(s.name),key:'list',live:true,html:head(g,pick(s.name),s.icon)+(s.kind?listPage(s.kind):trashPage())};
    const p=extra==='new'?formPage(s.kind,null,false,act):act==='edit'||act==='copy'?formPage(s.kind,extra,act==='copy'):act?null:viewPage(s.kind,extra);
    if(p)return {group:gid,live:!p.form,...p};
    return {group:gid,title:t('notFound'),html:`<section class="panel empty"><h1>${t('notFound')}</h1><p>${t('goneText')}</p><a class="btn p" href="#/${gid}/${sid}">${pick(s.name)}</a></section>`};
  }
  if(!s)return {title:t('notFound'),html:`<section class="panel empty"><h1>${t('notFound')}</h1><p>${t('notFoundText')}</p><a class="btn p" href="#/">${t('home')}</a></section>`};
  const title=pick(s.name);
  if(gid==='property'&&sid==='mine'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,key:'mine',live:true,html:head(g,title,s.icon)+myLandBody()}}
  if(gid==='accounts'&&sid==='box'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};const bt=boxTitle()||title;return {group:gid,title:bt,key:'box'+(extra||''),live:true,html:head(g,bt,s.icon)+boxBody()}}
  if(gid==='accounts'&&sid==='rates'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+fxPage()}}
  if(gid==='daily'&&sid==='custody'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};
    if(extra==='ext')return {group:gid,title,html:head(g,title,s.icon)+'<p class="np"><a class="btn sm" href="#/daily/custody">↩ '+esc(title)+'</a></p>'+lgBody('cx')};
    const one=extra&&amanaOne(extra);return {group:gid,title,live:true,html:head(g,title,s.icon)+(one||amanaBody())}}
  if(gid==='daily'&&sid==='transfers'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+transfersBody()}}
  if(gid==='settings'&&sid==='cmp'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+cmpBody()}}
  if(gid==='people'&&sid==='match'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+matchBody()}}
  if(gid==='people'&&sid==='tree'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+treeBody()}}
  if(gid==='accounts'&&sid==='safe'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+safeBody()}}
  if(sid==='inherit'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};if(lgHas('her')){lgTab(null);return {group:gid,title,html:head(g,title,s.icon)+addOwn()+lgBody('heritage')}}return {group:gid,title,live:true,html:head(g,title,s.icon)+addOwn()+`<p class="info">${t('lgNeed')}</p>`+inheritBody()}}
  if(gid==='shop'&&sid==='main'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon,'',1)+shopMain(()=>shopReport(shopYr()))}}
  if(gid==='shop'&&sid==='report'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+shopReport(shopYr())}}
  if(gid==='people'&&(sid==='orgs'||sid==='types')){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,key:sid==='orgs'?'list':'types',live:true,html:head(g,title,s.icon)+(sid==='orgs'?listPage('person','o'):typesBody())}}
  if(sid==='archive'||sid==='parties'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+(sid==='archive'?attNote()+oldArchive()+archiveBody():parties())}}
  if(sid==='deaths'||sid==='stats'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+(sid==='deaths'?deathsBody():statBody())}}
  if(sid==='checks'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+repairBody()+dupsBody()+checksBody()}}
  if(gid==='reports'&&(sid==='income'||sid==='balance'||sid==='month')){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+(sid==='income'?incomeBody():sid==='balance'?balanceBody():monthBody())}}
  if(sid==='center'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,live:true,html:head(g,title,s.icon)+reportsBody()}}
  if(gid==='settings'&&sid==='look')return {group:gid,title,html:head(g,title,s.icon)+look()};
  if(gid==='settings'&&sid==='letter'){if(!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};return {group:gid,title,key:'letter',live:true,html:head(g,title,s.icon)+letterBody()}};
  if(gid==='settings'&&(sid==='users'||sid==='sync'||sid==='lists'||sid==='import'||sid==='clean'||sid==='fresh')){if((sid==='lists'||sid==='import'||sid==='clean'||sid==='fresh')&&!ready())return {group:gid,title,live:true,html:`<p class="none">${t('wait')}</p>`};const b=sid==='sync'?syncBody():sid==='lists'?listsBody():sid==='import'?importBody():sid==='clean'?cleanBody():sid==='fresh'?freshBody():securityBody();return {group:gid,title,key:b.key,live:b.live,html:head(g,title,s.icon)+b.html}}
  return {group:gid,title,html:head(g,title,s.icon)+`<section class="panel empty c-${gid}"><ol class="steps" aria-label="${esc(t('stageOf',{n:s.stage}))}">${[1,2,3,4,5].map(n=>`<li class="${n===s.stage?'on':''}">${n}</li>`).join('')}</ol><h2>${t('soonTitle')}</h2><p>${t('soonText',{n:s.stage})}</p></section>`};
}
