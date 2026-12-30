/* اليومية المؤقتة، زي الموقع القديم: دول فوق، أقسام، أزرار كبيرة، إدخال عدة مصاريف مرة وحدة، وبعدين ترحيل.
   المسودة (jd) ما بتأثر على أي رصيد لحد ما تترحّل وتصير حركة (tx). */
import {ccHead} from './accgrp.js';
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {me} from './vault.js';
import {newId} from './crypto.js';
import {moneyText,dateText,titleOf,items,item,itemName,parseMoney,options,Bad,west,decimals} from './fields.js';
import {HOME,isShut,flag} from './money.js';
import {convert} from './fx.js';
import {countries,tripAt,DEFA} from './ccbar.js';
import {S as LS,loadS} from './lg_shim.js';
import {clip} from './attach.js';
import {ck,selBar,EXTRA,chosen,unpick} from './sel.js';
import {listRep} from './repwin.js';
import {prefs} from './prefs.js';
import {t} from './i18n.js';
import {steps,wayOf,moveName,inW,pmSet} from './banks.js';
import {openQuick} from './form.js';
import {DRAFT} from './rows.js';
import {$,esc,norm,toast,ask,actions,changes,forms,chime,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,PAGE='#/daily/journal',BUILD='project-build',live=k=>data.list(k).filter(r=>!r._del&&!r._arc),A=id=>id&&data.get('acct',id),acN=id=>A(id)?titleOf('acct',A(id)):'',pN=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'',mt=v=>moneyText(v)+' '+v.c;
const K=()=>({out:['🧾',T('صرفت','Spent')],in:['💰',T('قبضت','Received')],pay:['💸',T('دفعت لشخص','Paid a person')],recv:['📥',T('استلمت من شخص','Got from a person')],move:['🔁',T('حوّلت بين حساباتي','Moved between accounts')]});
const SEC=()=>[['me','👤',T('شخصي','Personal')],['fam','👨‍👩‍👧',T('العائلة','Family')],['trip','✈️',T('سفرة','Trip')],['hb','🏗',T('البناء','Building')]];
const minus=r=>r.dir==='out'||r.dir==='pay';
export const posted=r=>{const x=r.tx&&data.get('tx',r.tx);return !!x&&!x._del};
const V={f:'all',sec:'me',n:8};
viewObj(V);
/* ---- الإعدادات: الدولة على هالجهاز، والحساب الافتراضي وطريقة الترحيل مع بياناتك ---- */
const user=()=>data.get('user',me()?.id)||{},J=s=>{try{return JSON.parse(s||'{}')||{}}catch{return {}}};
export const cc=()=>{const L=countries(),x=localStorage.getItem('j1.jcc');if(x&&L.includes(x))return x;const tr=tripAt(today())?.country;return tr&&L.includes(tr)?tr:L.includes('AE')||!L.length?'AE':L[0]};
const ok=id=>{const a=A(id);return a&&!a._del&&!a._arc};
/* الافتراضي: اللي اخترته هون، وإلا اللي كان مختار باليومية القديمة */
export function defOf(c){const d=J(user().jdef);if(c in d)return ok(d[c])?d[c]:'';
  try{loadS();for(const id of Object.values(LS.settings?.daily?.def||{})){const a=id&&data.list('acct').find(a=>a.oid==='life:'+id);if(a&&a.country===c&&ok(a.id))return a.id}}catch{}return ''}
DEFA.of=c=>data.ready()?defOf(c):'';
const setDef=(c,id)=>data.save('user',me().id,{jdef:JSON.stringify({...J(user().jdef),[c]:id})});
const curOf=c=>A(defOf(c))?.coin||HOME[c]||live('acct').find(a=>a.country===c)?.coin||'AED',cN=c=>c==='AE'?T('الإمارات','UAE'):new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c);
actions.jcC=v=>{localStorage.setItem('j1.jcc',v);data.redraw()};actions.jcS=v=>{V.sec=v;data.redraw()};actions.jcF=v=>{V.f=v;V.n=8;data.redraw()};actions.jcAll=()=>{V.n=V.n===8?1e4:8;data.redraw()};
/* ---- شو ناقص، وشو بدّه سعر صرف ---- */
const miss=r=>!r.amount?.n?T('المبلغ','amount'):!ok(r.acct)?T('الحساب','account'):(r.dir==='pay'||r.dir==='recv')&&!pN(r.who)?T('مين الشخص','person'):r.dir==='move'&&!ok(r.to)?T('لأي حساب','target account'):r.dir==='move'&&r.to===r.acct?T('الحسابين نفس الشي','same account'):'';
const fxy=r=>!miss(r)&&(A(r.acct).coin!==r.amount.c||r.dir==='move'&&A(r.to).coin!==r.amount.c);
const oldItem=r=>{if(r.it||!r.item)return '';const w=norm(r.item),p=w.split(/\s*[>›،,]\s*/).pop();return items('item').find(i=>[i.ar,i.en].some(x=>x&&(norm(x)===w||norm(x)===p)))?.id||''};
function txOf(r,amt,got){
  const it=r.it||oldItem(r),a=amt||r.amount,memo=[r.item&&!oldItem(r)&&!r.it?r.item:'',r.memo,a.c!==r.amount.c?mt(r.amount):''].filter(Boolean).join(' · '),x={date:r.date,amount:a,...(memo?{memo}:{}),...(r.trip&&r.dir!=='move'?{trip:r.trip}:{}),...(r.project?{project:r.project}:{}),...(r.files?.length?{files:r.files}:{}),...(r.pm?{pm:r.pm}:{}),...(r.pmx?{pmx:r.pmx}:{}),...(r.chq?{chq:r.chq}:{})};
  if((r.dir==='in'||r.dir==='out')&&r.who)x.who=r.who;
  if(r.dir==='in')return {...x,type:'in',to:r.acct,...(it?{item:it}:{})};
  if(r.dir==='pay')return {...x,type:'ppl',person:r.who,dir:'give',moved:true,from:r.acct};
  if(r.dir==='recv')return {...x,type:'ppl',person:r.who,dir:'take',moved:true,to:r.acct};
  if(r.dir==='move')return {...x,type:'move',from:r.acct,to:r.to,...(got?{got}:{})};
  return {...x,type:'out',from:r.acct,...(it?{item:it}:{}),...(r.mem?{mem:r.mem}:{})};
}
const ready=r=>!posted(r)&&!miss(r)&&!fxy(r)&&!isShut(r.date);
async function post(L,amt,got){const W=[],U=[];for(const r of L){const id=newId();W.push(['tx',id,txOf(r,amt,got)],['jd',r.id,{tx:id}]);U.push(['tx',id,{_del:true}],['jd',r.id,{tx:''}])}
  if(!W.length)return;await data.saveAll(W);chime(1);toast(T(L.length>1?`✓ ترحّلت ${L.length} حركة`:'✓ ترحّلت',`✓ ${L.length} posted`),{label:t('undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw()}
let FX=null;
actions.jdPost=async id=>{const r=data.get('jd',id);if(!r||posted(r))return;const m=miss(r);if(m)return toast(T('ناقصها: ','Missing: ')+m);if(isShut(r.date))return toast(t('mLocked'));if(!fxy(r))return post([r]);
  /* عملة غير عملة الحساب: كم انخصم أو وصل فعلياً؟ */
  FX=r;const f=(id,c,l)=>{const v=c===r.amount.c?r.amount.n:convert(r.amount.n,r.amount.c,c,r.date);return `<div class="f"><label for="${id}">${esc(l)} <b>${c}</b></label><input id="${id}" data-c="${c}" inputmode="decimal" dir="ltr" autocomplete="off" value="${v===null?'':esc(moneyText({n:v,c}))}"></div>`},d=$('#dlg');
  d.className='edit';d.setAttribute('aria-label',T('ترحيل بعملة ثانية','Post in another currency'));
  d.innerHTML=`<div class="dh"><b>💱 ${esc(mt(r.amount))}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><form data-form="jdFx" novalidate><p class="mut">${T('العملة غير عملة الحساب. هاد تقدير بسعر الصرف، عدّله حسب كشف البنك.','Different currency from the account. This is an estimate; correct it from the bank statement.')}</p>${f('jfx1',A(r.acct).coin,(r.dir==='in'||r.dir==='recv'?T('قديش وصل لـ','Received into'):T('قديش انخصم من','Taken from'))+' '+acN(r.acct))}${r.dir==='move'?f('jfx2',A(r.to).coin,T('قديش وصل لـ','Received into')+' '+acN(r.to)):''}<p class="err" id="jfxe" role="alert"></p><div class="row"><button class="btn p">✅ ${T('رحّل','Post')}</button></div></form>`;if(!d.open)d.showModal()};
forms.jdFx=async()=>{const r=FX,g=id=>{const i=$('#'+id);return i?parseMoney(i.value,i.dataset.c):null};try{const a=g('jfx1'),b=g('jfx2');if(!(a?.n>0)||$('#jfx2')&&!(b?.n>0))throw new Bad('mustPositive');FX=null;$('#dlg').close();await post([r],a,b&&b.c!==a.c?b:null)}catch(e){if(!(e instanceof Bad))throw e;$('#jfxe').textContent=t(e.message,e.vars)}};
actions.jdPostAll=async()=>{const L=shown().filter(r=>!posted(r)),R=L.filter(ready),rest=L.length-R.length;if(!R.length)return toast(T('ما في ولا وحدة جاهزة للترحيل.','Nothing is ready to post.'));
  if(!await ask(T(`رح تترحّل ${R.length} حركة لحساباتها.`,`${R.length} entries will be posted.`)+(rest?' '+T(`${rest} بيضلوا مسودات (ناقصهم إشي أو بدهم سعر صرف).`,`${rest} stay as drafts.`):'')+' '+sumT(R),T('رحّل الكل','Post all'),t('cancel')))return;await post(R)};
actions.jdBack=async id=>{const r=data.get('jd',id);if(!r||!posted(r))return;if(isShut(r.date))return toast(t('mLocked'));if(!await ask(T('بترجع مسودة، والحركة بتنشال من الحسابات. أكمل؟','It becomes a draft again and the move is removed. Continue?'),T('رجّعها','Unpost'),t('cancel')))return;const x=r.tx;await data.saveAll([['tx',x,{_del:true}],['jd',id,{tx:''}]]);if(location.hash.startsWith(KINDS.tx.home+'/'+x))location.hash=KINDS.tx.home;toast(T('✓ رجعت مسودة','✓ Back to draft'),{label:t('undo'),fn:async()=>{await data.saveAll([['tx',x,{_del:false}],['jd',id,{tx:x}]]);data.redraw()}});data.redraw()};
actions.jdMode=async()=>{const now=user().jmode==='now';await data.save('user',me().id,{jmode:now?'':'now'});toast(now?T('الترحيل صار يدوي: كل إشي بيضل مسودة','Manual posting'):T('الترحيل صار فوري: الكاملة بتترحّل أول ما تسجّلها','Complete entries post at once'));data.redraw()};
/* ---- الصفحة ---- */
const weekStart=()=>{const d=new Date(today()+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+1)%7));return d.toISOString().slice(0,10)};
const range=()=>{const n=today();return V.f==='today'?[n,n]:V.f==='week'?[weekStart(),n]:V.f==='month'?[n.slice(0,8)+'01',n]:['','9999']};
const all=()=>live('jd'),shown=()=>{const [a,b]=range();return all().filter(r=>(r.date||'')>=a&&(r.date||'')<=b&&!posted(r)).sort((x,y)=>(y.date||'').localeCompare(x.date||'')||y._t-x._t)};
const sums=L=>{const M={};for(const r of L)if(r.amount){const y=M[r.amount.c]||(M[r.amount.c]={o:0,i:0,m:0});y[r.dir==='move'?'m':minus(r)?'o':'i']+=r.amount.n}return Object.entries(M)};
const sumT=L=>sums(L).map(([c,y])=>[y.o?T('صرف ','out ')+mt({n:y.o,c}):'',y.i?T('قبض ','in ')+mt({n:y.i,c}):'',y.m?T('تحويل ','moved ')+mt({n:y.m,c}):''].filter(Boolean).join(' · ')).join(' | ');
const itN=r=>r.it?itemName(item(r.it)):r.item||'';
KINDS.jd.name=r=>[K()[r.dir||'out']?.[0],r.amount?mt(r.amount):'',itN(r)||pN(r.who),r.memo].filter(Boolean).join(' · ')||'?';
KINDS.jd.badge=r=>posted(r)?'🟢':'🟡';
KINDS.jd.top=r=>posted(r)?`<p class="np"><a class="btn" href="${KINDS.tx.home}/${esc(r.tx)}">💸 ${T('الحركة المرحّلة','Posted move')}</a> <button class="btn" data-act="jdBack" data-v="${esc(r.id)}">↩ ${T('رجّعها مسودة','Unpost')}</button></p>`:`<p class="np"><button class="btn p" data-act="jdPost" data-v="${esc(r.id)}">✅ ${T('رحّل','Post')}</button></p>`;
function card(r){
  const p=posted(r),m=p?'':miss(r),x=!p&&!m&&fxy(r),id=esc(r.id),way=r.dir==='in'||r.dir==='recv'?[pN(r.who),acN(r.acct)]:[acN(r.acct),r.dir==='move'?acN(r.to):pN(r.who)],k=K()[r.dir||'out'],ex=[r.mem?'👤 '+pN(r.mem):'',r.trip&&data.get('trip',r.trip)?'✈️ '+titleOf('trip',data.get('trip',r.trip)):''].filter(Boolean).join(' · ');
  return `<div class="jdc ${p?'isp':''}"><div class="jd1">${ck('jd',r.id)}<i class="jdi" aria-hidden="true">${r.project===BUILD?'🏗':k[0]}</i><div class="jdw"><b>${esc(itN(r)||r.memo||k[1])}</b>${itN(r)&&r.memo?` <small class="mut">· ${esc(r.memo)}</small>`:''}<small class="mut jdr">${esc(r.date?dateText(r.date):'')} · ${esc(way.filter(Boolean).join(' ← '))||`<span class="neg">${T('بدون حساب','No account')}</span>`}${ex?' · '+esc(ex):''}</small></div><b class="jda ${r.dir==='move'?'':minus(r)?'neg':'pos'}" dir="ltr">${r.amount?esc(mt(r.amount)):'—'}</b></div>
   <div class="jd2"><span class="jds ${p?'ok':m?'bad':x?'fx':''}">${p?'🟢 '+T('مرحّلة','Posted'):m?'⚠ '+T('ناقص: ','Missing: ')+esc(m):x?'💱 '+T('بدها سعر صرف','Needs a rate'):'🟡 '+T('مسودة','Draft')}</span><span class="ra np">${clip('jd',r)}${p?`<button class="btn sm" data-act="jdBack" data-v="${id}">↩ ${T('رجّعها','Unpost')}</button>`:`${m?'':`<button class="btn sm p" data-act="jdPost" data-v="${id}">✅ ${T('رحّل','Post')}</button>`}<a class="ib" href="${PAGE}/${id}/edit" aria-label="${esc(t('edit'))}" title="${esc(t('edit'))}">✏️</a><button class="ib" data-act="rDelL" data-v="jd/${id}" aria-label="${esc(t('del'))}" title="${esc(t('del'))}">🗑</button>`}</span></div></div>`;
}
const chip=(a,v,l,on)=>`<button class="jcp" data-act="${a}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
/* الإدخال السريع: فوق الحركات بنفس الشاشة */
export function quickBody(){
  const c=cc(),C=countries(),k=K(),df=defOf(c),now=user().jmode==='now';
  const q=(d,i,n)=>`<button class="jdq" data-act="jqGo" data-v="${d}"><span aria-hidden="true">${i||k[d][0]}</span>${n||k[d][1]}</button>`;
  const Q={me:['out','in','pay','recv','move'].map(d=>q(d)).join('')+q('move:me:atm','🏧',T('سحبت كاش','Withdrew cash'))+q('move:me:dep','🏦',T('أودعت بالبنك','Deposited'))+q('move:me:pay','💳',T('سددت بطاقة','Paid a card')),fam:q('out:fam','👨‍👩‍👧',T('مصروف على فرد','Spent on a member'))+q('pay:fam','💸',T('أعطيت فرد','Gave a member')),trip:q('out:trip','✈️',T('مصروف سفرة','Trip expense'))+`<a class="jdq" href="#/daily/trips/new"><span aria-hidden="true">🆕</span>${T('سفرة جديدة','New trip')}</a>`,hb:q('out:hb','🏗',T('مصروف بناء','Building expense'))+q('pay:hb','👷',T('دفعة لمعلم أو مورّد','Paid a contractor'))};
  return `<section class="panel jdhd np"><div class="jcts">${C.length>1?C.map(x=>chip('jcC',x,`${x===c?'✓ ':''}${flag(x)}${esc(cN(x))} <small>${curOf(x)}</small>`,x===c)).join(''):''}<button class="jcp df ${df?'':'need'}" data-act="jdDef">📌 ${T('الافتراضي: ','Default: ')}<b>${df?esc(acN(df)):T('اختار حسابك','choose')}</b></button></div>
   <div class="jdsec s4" role="group">${SEC().map(([s,i,n])=>`<button data-act="jcS" data-v="${s}" aria-pressed="${V.sec===s}"><span aria-hidden="true">${i}</span>${n}</button>`).join('')}</div>
   <div class="jdqs">${Q[V.sec]||Q.me}<button class="jdq ln" data-act="jdLine"><span aria-hidden="true">⚡</span>${T('اكتبها بسطر','One line')}</button></div>
   <p class="mut jdm">${now?T('الأزرار بتفتح شاشة الأسطر، والحفظ بينزل على الحساب فوراً.','The buttons open the entry screen; saving posts to the account.'):T('الأزرار بتفتح شاشة الأسطر: «حفظ» بينزل على الحساب، و«خليها مسودة» بتستنى لحد ما ترحّلها.','The buttons open the entry screen: Save posts it, Keep as draft waits.')} <button class="btn sm" data-act="jdMode">⚙️ ${T('الترحيل: ','Posting: ')}${now?T('فوري','instant'):T('يدوي','manual')}</button></p></section>`}
/* المسودات: بتطلع بس إذا في */
export function draftsBody(){
  const n=all().filter(r=>!posted(r)).length;if(!n)return '';const L=shown(),R=L.filter(ready).length,S=L.slice(0,V.n);
  return `<section class="panel jdbx" id="jdbx"><h2>🟡 ${T('مسودات بتستنى الترحيل','Drafts waiting to be posted')} (${n})</h2><p class="mut">${T('لسا ما بتأثر على أي رصيد.','They do not affect any balance yet.')}${L.length?' '+esc(sumT(L)):''}</p>
   <div class="jcts np">${[['all',T('كل الأيام','Any day')],['today',T('اليوم','Today')],['week',T('هالأسبوع','This week')],['month',T('هالشهر','This month')]].map(([v,l])=>chip('jcF',v,l,V.f===v)).join('')}</div>
   <div class="row start np">${R?`<button class="btn p" data-act="jdPostAll">✅ ${T('رحّل الكل','Post all')} (${R})</button>`:''}<button class="btn" data-act="jdRep">🖨 ${T('تقرير','Report')}</button><a class="btn" href="${PAGE}/list">☰ ${T('قائمة المسودات والمرحّل','Drafts & posted list')}</a></div>
   ${selBar('jd',S.map(r=>r.id))}<div class="jdl">${S.map(card).join('')||`<p class="none">${T('ما في مسودات بهالفترة.','No drafts in this period.')}</p>`}</div>${L.length>8?`<p class="np"><button class="btn sm" data-act="jcAll">${S.length<L.length?T(`عرض الكل (${L.length})`,`Show all (${L.length})`):T('عرض أقل','Show less')}</button></p>`:''}</section>`}
actions.jdRep=()=>listRep('jd',shown(),{});
/* تذكير بالرئيسية: مسودات صار إلها أسبوع */
export function jdAlert(){const x=new Date(Date.now()-7*864e5).toISOString().slice(0,10),n=all().filter(r=>!posted(r)&&(r.date||'')<=x).length;return n?`<p class="info">📒 ${T(`عندك ${n} مسودة باليومية صار إلها أكثر من أسبوع.`,`${n} journal drafts are over a week old.`)} <a href="${PAGE}">${T('رحّلها','Post them')}</a></p>`:''}
/* ---- الحساب الافتراضي لكل دولة ---- */
const TYI={bank:'🏦',card:'💳',cash:'💵',cus:'💼',wallet:'👛'},opt=(v,l,s)=>`<option value="${esc(v)}" ${s===v?'selected':''}>${esc(l)}</option>`;
/* حسابات الدولة أول، وبعدها باقي الدول */
function accO(sel,c){const L=live('acct').sort((a,b)=>titleOf('acct',a).localeCompare(titleOf('acct',b))),one=a=>opt(a.id,`${TYI[a.type]||'🏦'} ${titleOf('acct',a)}${a.bank&&!(a.name||'').includes(a.bank)?' · '+a.bank:''} · ${a.coin}`,sel);
  return `<option value="">${T('— اختار الحساب —','— choose account —')}</option>`+[c,...countries().filter(x=>x!==c),''].map(x=>[x,L.filter(a=>(a.country||'')===x)]).filter(x=>x[1].length).map(([x,M])=>`<optgroup class="ccg" dir="ltr" label="${esc(ccHead(x))}">${M.map(one).join('')}</optgroup>`).join('')}
const dlg=(title,html,cls='edit')=>{const d=$('#dlg');d.className=cls;d.setAttribute('aria-label',title);d.innerHTML=`<div class="dh"><b>${esc(title)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div>${html}`;if(!d.open)d.showModal();return d};
actions.jdDef=()=>dlg('📌 '+T('الحساب الافتراضي لكل دولة','Default account per country'),`<form data-form="jdDef" novalidate><p class="mut">${T('هالحساب بيطلع مختار لحاله باليومية وبقيد الصرف.','Picked automatically in the journal and when you record spending.')}</p>${(countries().length?countries():['AE']).map(c=>`<div class="f"><label for="jdf_${c}">${flag(c)}${esc(cN(c))}</label><select id="jdf_${c}" data-c="${c}">${accO(defOf(c),c)}</select></div>`).join('')}<div class="row"><button class="btn p">💾 ${t('save')}</button></div></form>`);
forms.jdDef=async f=>{const d=J(user().jdef);for(const s of f.querySelectorAll('select'))d[s.dataset.c]=s.value;await data.save('user',me().id,{jdef:JSON.stringify(d)});$('#dlg').close();toast(T('✓ انحفظ','✓ Saved'));data.redraw()};
/* المسودات المعلّمة: حساب واحد إلهم كلهم */
EXTRA.jd=()=>`<button class="btn sm p" data-act="jdSetA">🏦 ${T('حط الحساب','Set account')}</button>`;
const drafts=()=>chosen('jd').map(id=>data.get('jd',id)).filter(r=>r&&!posted(r)&&!isShut(r.date));
actions.jdSetA=()=>{const L=drafts();if(!L.length)return toast(T('المعلّم كله مرحّل أو بشهر مقفول.','Everything selected is posted or in a closed month.'));const h=L.filter(r=>r.acct).length;
  dlg('🏦 '+T('الحساب للمسودات المعلّمة','Account for the selected drafts'),`<form data-form="jdSetA" novalidate><p class="mut">${T(`${L.length} مسودة. بينحط الحساب بس، والترحيل بيضل عليك.`,`${L.length} drafts. Only the account is set; you still post them.`)}</p><div class="f"><label for="jsa">${T('طلعت من أي حساب؟','Which account?')}</label><select id="jsa">${accO(defOf(cc()),cc())}</select></div>${h?`<label class="chk"><input type="checkbox" id="jsx"> ${T(`غيّر كمان الـ${h} اللي إلهم حساب`,`Also change the ${h} that already have one`)}</label>`:''}<p class="err" id="jse" role="alert"></p><div class="row"><button class="btn p">💾 ${t('save')}</button></div></form>`)};
forms.jdSetA=async f=>{const v=$('#jsa').value;if(!v){$('#jse').textContent=T('اختار الحساب.','Choose the account.');return}
  const L=drafts().filter(r=>(!r.acct||$('#jsx')?.checked)&&r.acct!==v&&r.to!==v),U=L.map(r=>['jd',r.id,{acct:r.acct||''}]);$('#dlg').close();if(!L.length)return toast(T('ما في شي يتغيّر.','Nothing to change.'));
  await data.saveAll(L.map(r=>['jd',r.id,{acct:v}]));unpick('jd');data.redraw();toast(T(`✓ انحط الحساب على ${L.length}`,`✓ Account set on ${L.length}`),{label:t('undo'),fn:()=>data.saveAll(U).then(()=>data.redraw())})};
/* ---- البنود: الأكثر استعمالاً، وبعدها كل قسم ببنوده ---- */
function itemO(dir,sel){
  const io=dir==='in'?'in':'out',C=items('cat'),CT=new Map(C.map(c=>[c.id,c])),I=items('item').filter(i=>{const y=i.type||CT.get(i.cat)?.type||'both';return y==='both'||y===io}),U=new Map();for(const x of [...data.list('tx'),...data.list('jd')]){const i=x.item&&CTI(x)||x.it;if(i)U.set(i,(U.get(i)||0)+1)}
  const nm=i=>itemName(i),top=I.filter(i=>U.get(i.id)).sort((a,b)=>U.get(b.id)-U.get(a.id)).slice(0,8),G=C.map(c=>[itemName(c),I.filter(i=>i.cat===c.id)]),free=I.filter(i=>!CT.has(i.cat));
  const all=[['⭐ '+T('الأكثر استعمالاً','Most used'),top],...G,[T('غير مصنّف','Uncategorised'),free]].filter(x=>x[1].length);let done=false;
  return `<option value="">${T('— على شو؟ —','— item —')}</option>`+all.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(i=>{const s=!done&&i.id===sel;if(s)done=true;return `<option value="${esc(i.id)}" ${s?'selected':''}>${esc(nm(i))}</option>`}).join('')}</optgroup>`).join('')+`<option value="__new">＋ ${T('بند جديد…','New item…')}</option>`;
}
const CTI=x=>x.type?x.item:'';
/* ---- نافذة الإدخال: عدة أسطر مرة وحدة ---- */
let F=null;
const hasItem=()=>F.dir==='out'||F.dir==='in',blank=()=>({a:'',it:'',memo:'',date:''});
const rowH=(r,i)=>`<div class="jmr ${hasItem()?'':'noi'}"><input class="jma" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="${T('المبلغ','Amount')}" aria-label="${T('المبلغ','Amount')} ${i+1}" value="${esc(r.a)}">${hasItem()?`<span class="jmi"><select class="jmc" data-change="jmItem" aria-label="${T('البند','Item')}">${itemO(F.dir,r.it)}</select></span>`:''}<span class="jmd"><input class="jmm" data-sug="jd.memo" data-change="jmMemo" autocomplete="off" dir="auto" maxlength="200" placeholder="${T('التفاصيل (اختياري)','Details (optional)')}" aria-label="${T('التفاصيل','Details')}" value="${esc(r.memo)}"></span><input class="jmt" type="date" data-change="jmDate" aria-label="${t('rpDate')}" value="${esc(r.date||F.date)}" ${r.date?'data-own="1"':''}><button type="button" class="ib" data-act="jmDel" aria-label="${T('شيل السطر','Remove line')}" title="${T('شيل السطر','Remove line')}">✕</button></div>`;
function read(){const d=$('#jmf');if(!d||!F)return;for(const k of ['acct','to','cur','date','mem','trip','who','chq']){const e=$('#jm_'+k);if(e)F[k]=e.value}
  F.rows=[...d.querySelectorAll('.jmr')].map(r=>({a:$('.jma',r).value,it:$('.jmc',r)?.value||'',nw:$('.jmn',r)?.value,memo:$('.jmm',r).value,date:$('.jmt',r).dataset.own?$('.jmt',r).value:''}))}
function draw(){
  const c=cc(),k=K()[F.dir],fam=live('person').filter(p=>(p.roles||[]).includes('fam')&&!(p.roles||[]).includes('dead')).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b))),trips=live('trip').sort((a,b)=>(b.from||'').localeCompare(a.from||'')),sel=(id,l,o,x='')=>`<label class="${x}">${l}<select id="jm_${id}" data-change="jmHead">${o}</select></label>`,pin=F.acct&&F.acct!==defOf(A(F.acct)?.country||c),S=SEC().find(s=>s[0]===F.sec);
  const PT={atm:['🏧',T('سحبت كاش من البنك','Withdrew cash')],dep:['🏦',T('أودعت كاش بالبنك','Deposited cash')],pay:['💳',T('سددت بطاقة (مش مصروف، تحويل)','Paid a card (a move, not an expense)')]}[F.pre];
  dlg(PT?PT.join(' '):`${S&&F.sec!=='me'?S[1]:k[0]} ${k[1]}${S&&F.sec!=='me'?' · '+S[2]:''}`,`<form id="jmf" data-form="jdMulti" novalidate><p class="mut">${T('كل مصروف بسطر. أول ما تكتب المبلغ بيطلع سطر جديد لحاله.','One entry per line. A new line appears as you type.')} ${user().jmode==='now'?'':T('بيتسجلوا مسودات لحد ما ترحّلهم.','They stay drafts until posted.')}</p>
   <div class="jmh">${F.sec==='fam'&&F.dir==='out'?sel('mem',T('على مين؟','For whom?'),`<option value="">${T('— اختار —','— choose —')}</option>`+fam.map(p=>opt(p.id,titleOf('person',p),F.mem)).join(''),'w'):''}${F.sec==='trip'?sel('trip',T('أي سفرة؟','Which trip?'),`<option value="">${T('— اختار —','— choose —')}</option>`+trips.map(x=>opt(x.id,titleOf('trip',x),F.trip)).join(''),'w'):''}${F.dir==='pay'||F.dir==='recv'?`<label class="w">${F.dir==='pay'?T('لمين؟','To whom?'):T('من مين؟','From whom?')}<span><input id="jm_who" data-sug="${F.sec==='fam'?'fam':'people'}" autocomplete="off" dir="auto" placeholder="${T('اكتب الاسم واختاره','Type and pick the name')}" value="${esc(F.who)}"></span></label>`:''}
    ${acW('acct',F.dir==='in'||F.dir==='recv'?T('لوين دخلت؟','Into which account?'):T('من وين طلعت؟','From which account?'),c)}${F.dir==='move'?acW('to',T('لوين راحت؟','To which account?'),c)+`<p class="mut w">${esc(moveName(F.acct,F.to))}</p>`:''}${F.pm&&F.dir!=='move'?`<label class="w">${F.pm==='chq'?T('رقم الشيك','Cheque no.'):T('رقم المرجع (اختياري)','Reference no. (optional)')}<input id="jm_chq" dir="ltr" autocomplete="off" maxlength="40" value="${esc(F.chq||'')}"></label>`:''}
    ${sel('cur',T('العملة','Currency'),[...new Set([F.cur,...options({t:'coin'}).map(o=>o.v)])].slice(0,14).map(x=>opt(x,x,F.cur)).join(''))}<label>${T('التاريخ','Date')}<input id="jm_date" type="date" data-change="jmDay" value="${esc(F.date)}"></label></div>
   ${pin?`<p><button type="button" class="btn sm" data-act="jmPin">📌 ${T('خلّي هالحساب الافتراضي','Make this the default account')}</button></p>`:''}
   <div class="jmt0"><div class="jmhd ${hasItem()?'':'noi'}" aria-hidden="true"><b>${T('المبلغ','Amount')}</b>${hasItem()?`<b>${T('البند','Item')}</b>`:''}<b>${T('البيان','Details')}</b><b>${T('التاريخ','Date')}</b><b></b></div><div id="jmrows">${F.rows.map(rowH).join('')}</div></div><p class="mut" id="jmsum"></p><p class="err" id="jme" role="alert"></p><div class="row"><button type="button" class="btn" data-act="jmClear" data-clr="1">🧽 ${t('clearAll')}</button><button class="btn p" id="jmok">💾 ${T('سجّل','Save')}</button></div></form>`,'edit jdm');tot()}
/* الحساب خطوة خطوة، والقائمة الكاملة تحتها لمن بدّه */
function acW(k,l,c){F.st||={};F.cs||={};const a=A(F[k]);if(a)F.cs[k]=a.country||'';const cc=F.cs[k]??c;
  return `<div class="w apw"><b>${l}</b><div class="aps" data-ap="j:${k}">${steps({key:'j:'+k,cc,ccs:countries(),sel:F[k],move:F.dir==='move',pm:F.pm,st:F.st[k]||={},set:v=>{read();F[k]=v;if(k==='acct'&&A(v)&&!F.rows.some(r=>r.a))F.cur=A(v).coin;draw()},setCc:x=>{read();F.cs[k]=x;F[k]=''},setPm:x=>{F.pm=x},draw:()=>{read();draw()}})}</div>
   <details class="apall"><summary>${T('أو اختار من كل الحسابات','Or pick from all accounts')}</summary><select id="jm_${k}" data-change="jmHead" aria-label="${esc(l)}">${accO(F[k],c)}</select></details></div>`}
/* المجموع، والسطر الجديد لحاله */
const amt=v=>{try{return parseMoney(v,F.cur)?.n||0}catch{return 0}};
function tot(){const R=[...document.querySelectorAll('#jmrows .jmr')],N=R.map(r=>amt($('.jma',r).value)).filter(n=>n>0),e=$('#jmsum');if(!e)return;e.textContent=N.length?T(`${N.length} سطر · المجموع `,`${N.length} lines · total `)+moneyText({n:N.reduce((a,b)=>a+b,0),c:F.cur})+' '+F.cur:'';$('#jmok').textContent='💾 '+(N.length>1?T(`سجّل ${N.length}`,`Save ${N.length}`):T('سجّل','Save'));
  const l=R.at(-1);if(l&&amt($('.jma',l).value)>0&&R.length<40)$('#jmrows').insertAdjacentHTML('beforeend',rowH(blank(),R.length))}
document.addEventListener('input',e=>{if(F&&e.target.matches?.('#jmf .jma')){const w=west(e.target.value);if(w!==e.target.value)e.target.value=w;tot()}});
/* سحب من الصرّاف، إيداع، سداد بطاقة: الطريقة بالجهتين مختارة لحالها */
function preset(p,c){const [x,y]={atm:['xfer','cash'],dep:['cash','xfer'],pay:['xfer','card']}[p],L=live('acct').filter(a=>(a.country||'')===c),put=(k,w)=>{const M=L.filter(a=>wayOf(a)===w),d=F[k]&&wayOf(A(F[k]))===w?F[k]:M.length===1?M[0].id:'';F[k]=d;if(!d)F.st[k]={cc:c,m:w,b:'',open:true}};put('acct',x);put('to',y);if(A(F.acct))F.cur=A(F.acct).coin}
actions.jdNew=v=>{if(v==='pay:hb')return actions.conPay('');const [dir,sec,pre='']=v.split(':');if(!live('acct').length)return toast(T('ضيف حساب واحد على الأقل أول.','Add an account first.'));
  const s=sec||'me',keep=F&&F.dir===dir&&F.sec===s&&(F.pre||'')===pre&&F.rows.some(r=>r.a||r.memo);if(!keep){const c=cc(),tr=s==='trip'?(tripAt(today())||live('trip').sort((a,b)=>(b.from||'').localeCompare(a.from||''))[0]):null,ac=tr&&tr.country&&tr.country!==c?defOf(tr.country)||defOf(c):defOf(c);
    F={dir,sec:s,acct:ac||'',to:'',cur:A(ac)?.coin||curOf(c),date:today(),mem:'',trip:tr?.id||'',who:'',rows:[blank()],pre,st:{acct:{},to:{}},cs:{acct:A(ac)?.country||c,to:c}};if(pre)preset(pre,c)}
  draw();if(keep)toast(T('رجّعتلك اللي كنت كاتبه','Your unsaved lines are back'));((!F.who&&$('#jm_who'))||$('#jmf .jma'))?.focus()};
/* الأزرار السريعة: بيفتحوا شاشة الأسطر معبّاية بالنوع والحساب والقسم */
actions.jqGo=v=>{if(v==='pay:hb')return actions.conPay('');const [dir,sec='me',pre='']=v.split(':');if(!live('acct').length)return toast(T('ضيف حساب واحد على الأقل أول.','Add an account first.'));
  const c0=cc(),tr=sec==='trip'?(tripAt(today())||live('trip').sort((a,b)=>(b.from||'').localeCompare(a.from||''))[0]):null,c=tr?.country||c0,o={cc:c,ap:{}},f={type:dir==='pay'||dir==='recv'?'ppl':dir};let a=pre?'':defOf(c)||(tr?defOf(c0):'');
  if(dir==='pay'||dir==='recv')Object.assign(f,{dir:dir==='pay'?'give':'take',moved:true,from:a,to:a});
  else if(dir==='in')f.to=a;else if(dir==='out')f.from=a;
  else if(pre){const [x,y]={atm:['xfer','cash'],dep:['cash','xfer'],pay:['xfer','card']}[pre],L=live('acct').filter(q=>(q.country||'')===c),put=(k,w)=>{const M=L.filter(q=>wayOf(q)===w),d=defOf(c),z=M.some(q=>q.id===d)?d:M.length===1?M[0].id:'';f[k]=z;if(!z)o.ap[k]={cc:c,m:w,b:'',open:true}};put('from',x);put('to',y);a=f.from}
  else f.from=a;
  f.amount={a:'',c:A(a)?.coin||curOf(c)};if(tr)f.trip=tr.id;if(sec==='hb')f.project=BUILD;if(sec==='fam'&&dir==='out')o.need='mem';
  openQuick('q-'+v.replace(/:/g,'-'),f,o)};
/* من شاشة الأسطر لمسودات. اللي فيها تفاصيل ما بتسعها المسودة بترجع برسالة وما بينحفظ شي */
DRAFT.on=()=>user().jmode!=='now';
DRAFT.save=async L=>{const N=[];for(const x of L){
    if(['prop','car','via','fund','lease','rl','recur'].some(k=>x[k])||x.got?.n)return T('في تفاصيل (عقار أو سيارة أو عقد…) ما بتنحفظ بالمسودة. احفظها حركة عادية.','Some details do not fit a draft. Save it as a normal entry.');
    if(x.type==='ppl'&&!x.moved)return T('المسودة بس لحركة طلعت من حسابك أو دخلت عليه. هاي احفظها عادي.','Drafts are only for money moving in your accounts.');
    const dir=x.type==='ppl'?x.dir==='take'?'recv':'pay':x.type,acct=dir==='in'||dir==='recv'?x.to:x.from,who=x.type==='ppl'?x.person:x.who,o={dir,date:x.date,amount:x.amount,acct,who,to:dir==='move'?x.to:'',it:x.item,memo:x.memo,mem:x.mem,trip:x.trip,project:x.project,pm:x.pm,pmx:x.pmx,chq:x.chq,files:x.files?.length?x.files:''};
    N.push([newId(),Object.fromEntries(Object.entries(o).filter(e=>e[1]))])}
  await data.saveAll(N.map(([id,o])=>['jd',id,o]));chime(1);toast(T(N.length>1?`✓ انسجلت ${N.length} مسودات`:'✓ انسجلت مسودة',`✓ ${N.length} saved as draft`),{label:t('undo'),fn:async()=>{await data.saveAll(N.map(([id])=>['jd',id,{_del:true}]));data.redraw()}});return ''};
/* سكّرت بلا حفظ: المرة الجاي بتفتح فاضية، واللي كان مكتوب بيرجع بكبسة */
$('#dlg').addEventListener('close',()=>{if(!F||$('#dlg').open)return;read();const was=F;F=null;if(was.who||was.rows.some(r=>r.a||r.memo))toast(T('سكّرت بلا ما تسجّل.','Closed without saving.'),{label:T('رجّع اللي كتبته','Bring it back'),fn:()=>{F=was;draw()}})});
changes.jmHead=i=>{read();if(i.id==='jm_acct'&&A(i.value)&&!F.rows.some(r=>r.a))F.cur=A(i.value).coin;else if(i.id==='jm_acct'&&A(i.value)&&F.cur!==A(i.value).coin)toast(T(`انتبه: عملة الحساب ${A(i.value).coin}`,`Account currency is ${A(i.value).coin}`));draw();$('#'+i.id)?.focus()};
changes.jmDay=i=>{for(const d of document.querySelectorAll('.jmt'))if(!d.dataset.own)d.value=i.value};changes.jmDate=i=>{i.dataset.own='1'};
changes.jmItem=s=>{if(s.value!=='__new')return;s.closest('.jmi').insertAdjacentHTML('beforeend',`<input class="jmn" autocomplete="off" dir="auto" maxlength="60" placeholder="${T('اسم البند الجديد','New item name')}">`);s.hidden=true;s.nextElementSibling.focus()};
/* نفس التفاصيل انكتبت قبل؟ البند بيتعبّى لحاله */
changes.jmMemo=i=>{const s=$('.jmc',i.closest('.jmr')),w=norm(i.value);if(!s||s.value||!w)return;const r=[...data.list('tx').filter(x=>!x._del&&x.item),...data.list('jd').filter(x=>!x._del&&x.it)].filter(x=>norm(x.memo)===w).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0],id=r&&(r.type?r.item:r.it);if(id&&[...s.options].some(o=>o.value===id))s.value=id};
actions.jmDel=(v,b)=>{const r=b.closest('.jmr');if(r.parentNode.children.length>1)r.remove();else for(const e of r.querySelectorAll('input:not([type=date]),select'))e.value='';tot()};
actions.jmClear=()=>{read();const was=structuredClone(F);F.rows=[blank()];draw();toast(t('cleared'),{label:t('undo'),fn:()=>{F=was;draw()}})};
actions.jmPin=async()=>{read();const a=A(F.acct);if(!a)return;await setDef(a.country||cc(),a.id);toast(T('📌 صار الافتراضي','📌 Default set'));draw()};
/* البند الجديد بينحط تحت قسم «أخرى» إذا موجود */
async function newItem(n,dir,W){const x=west(n||'').trim().replace(/\s+/g,' ');if(!x)return '';const same=items('item').find(i=>[i.ar,i.en].some(y=>y&&norm(y)===norm(x)));if(same)return same.id;const dup=W.find(w=>w[0]==='list'&&norm(w[2].ar||w[2].en)===norm(x));if(dup)return dup[1];
  const io=dir==='in'?'in':'out',cat=items('cat').find(c=>(c.type||io)===io&&/أخرى|اخرى|غير|other/i.test([c.ar,c.en].join(' ')));const id=newId();W.push(['list',id,{list:'item',[/[\u0600-\u06FF]/.test(x)?'ar':'en']:x,type:io,...(cat?{cat:cat.id}:{})}]);return id}
const person=n=>{const w=norm(n);return w?live('person').filter(p=>[titleOf('person',p),p.name,p.nick,p.en].some(x=>x&&norm(x)===w))[0]?.id||'':''};
let busy=false;
forms.jdMulti=async()=>{if(busy)return;read();const bad=m=>{$('#jme').textContent=m},R=F.rows.filter(r=>r.a.trim()||r.memo.trim()||r.it&&r.it!=='__new');
  if(!R.length)return bad(T('اكتب مبلغ واحد على الأقل','Enter at least one amount'));let who='';
  if(F.dir==='pay'||F.dir==='recv'){who=person(F.who);if(!who)return bad(F.who.trim()?T('هالاسم مش بالأشخاص. اختاره من القائمة، أو ضيفه من قسم الأشخاص أول.','Pick the name from the list, or add the person first.'):T('اكتب اسم الشخص','Enter the person'))}
  if(F.sec==='fam'&&F.dir==='out'&&!F.mem)return bad(T('اختار على مين المصروف','Choose the family member'));if(F.sec==='trip'&&!F.trip)return bad(T('اختار السفرة','Choose the trip'));if(F.dir==='move'&&F.to&&F.to===F.acct)return bad(T('الحسابين نفس الشي','Both accounts are the same'));
  const W=[],N=[];for(const r of R){let a;try{a=parseMoney(r.a,F.cur)}catch(e){return bad(t(e.message,e.vars))}if(!(a?.n>0))return bad(T('في سطر بلا مبلغ صحيح','A line has no valid amount'));
    const it=hasItem()?r.it==='__new'?await newItem(r.nw,F.dir,W):r.it:'',o={dir:F.dir,date:r.date||F.date||today(),amount:a,acct:F.acct,...(it?{it}:{}),...(r.memo.trim()?{memo:west(r.memo).trim()}:{}),...(who?{who}:{}),...(F.pm&&F.dir!=='move'&&A(F.acct)&&inW(A(F.acct),F.pm)?{...Object.fromEntries(Object.entries(pmSet(F.pm)).filter(x=>x[1])),...(F.chq?.trim()?{chq:west(F.chq).trim()}:{})}:{}),...(F.dir==='move'?{to:F.to}:{}),...(F.sec==='fam'&&F.dir==='out'?{mem:F.mem}:{}),...(F.sec==='trip'?{trip:F.trip}:{}),...(F.sec==='hb'?{project:BUILD}:{})};N.push([newId(),o])}
  busy=true;try{await data.saveAll([...W,...N.map(([id,o])=>['jd',id,o])]);F=null;$('#dlg').close();const now=user().jmode==='now'?N.map(([id])=>data.get('jd',id)).filter(ready):[];if(now.length)await post(now);else{chime(1);toast(T(N.length>1?`✓ انسجلت ${N.length} مسودات`:'✓ انسجلت مسودة',`✓ ${N.length} saved as draft`),{label:t('undo'),fn:async()=>{await data.saveAll(N.map(([id])=>['jd',id,{_del:true}]));data.redraw()}});data.redraw()}}
  catch(e){console.error(e);bad(t('saveFail'))}finally{busy=false}};
/* ---- ⚡ بسطر: «بنزين 120»، «دفعت لسعيد 500»، «راتب 28000» ---- */
export function parseLine(s){
  const x=west(s).trim(),m=x.replace(/(\d)[,٬](?=\d{3})/g,'$1').match(/\d+(\.\d+)?/);if(!m)return null;let rest=x.replace(/(\d)[,٬](?=\d{3})/g,'$1').replace(m[0],' ').replace(/\s+/g,' ').trim();const c=cc(),r={date:today(),acct:defOf(c)},w=()=>norm(rest);
  if(/(^|\s)(امبارح|مبارح|أمس|امس)(\s|$)/.test(rest)){const d=new Date(today()+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-1);r.date=d.toISOString().slice(0,10);rest=rest.replace(/(^|\s)(امبارح|مبارح|أمس|امس)(?=\s|$)/,' ').trim()}
  const CU=[['AED',/درهم|دراهم|\baed\b/i],['JOD',/دينار|دنانير|\bjod\b/i],['ILS',/شيكل|شيقل|\bils\b/i],['USD',/دولار|\busd\b|\$/i],['EUR',/يورو|\beur\b/i],['SAR',/ريال|\bsar\b/i]].find(y=>y[1].test(rest));if(CU)rest=rest.replace(CU[1],' ').replace(/\s+/g,' ').trim();
  if(/نقد|كاش|\bcash\b/i.test(rest)){const a=live('acct').find(a=>a.type==='cash'&&a.country===c);if(a)r.acct=a.id;rest=rest.replace(/نقداً|نقدا|نقدي|نقد|كاش|\bcash\b/i,' ').replace(/\s+/g,' ').trim()}
  const who=(re,d)=>{const y=rest.match(re);if(!y)return false;const q=norm(y[1]),P=live('person').filter(p=>[titleOf('person',p),p.nick].some(n=>n&&(norm(n)===q||norm(n).startsWith(q+' ')||q.startsWith(norm(n)+' '))));r.dir=d;if(P.length===1){r.who=P[0].id;rest=''}return true};
  if(!who(/^(?:دفعت|أعطيت|اعطيت|حولت)\s+(?:ل|لـ|إلى|الى)?\s*(.+)$/,'pay')&&!who(/^(?:استلمت|أخذت|اخذت|قبضت)\s+من\s+(.+)$/,'recv')){
    const I=items('item'),CT=new Map(items('cat').map(z=>[z.id,z])),hit=I.flatMap(i=>[i.ar,i.en].filter(Boolean).map(n=>({i,n:norm(n)}))).filter(o=>(' '+w()+' ').includes(' '+o.n+' ')).sort((a,b)=>b.n.length-a.n.length)[0]?.i,y=hit&&(hit.type||CT.get(hit.cat)?.type);
    r.dir=/^(قبضت|دخل|وصلني)(\s|$)/.test(rest)||y==='in'?'in':'out';rest=rest.replace(/^(صرفت|قبضت|دفعت|وصلني)(\s+على)?\s*/,'');if(hit){r.it=hit.id;if([hit.ar,hit.en].some(n=>n&&norm(n)===w()))rest=''}}
  const cur=CU?.[0]||A(r.acct)?.coin||curOf(c);let a;try{a=parseMoney(m[0],cur)}catch{return null}if(!(a?.n>0))return null;return {...r,amount:a,...(rest?{memo:rest}:{})}}
actions.jdLine=()=>{dlg('⚡ '+T('اكتبها بسطر','One line'),`<form data-form="jdLine" novalidate><div class="f"><label for="jdln">${T('اكتب الحركة بكلامك','Type it in your words')}</label><input id="jdln" autocomplete="off" dir="auto" maxlength="200"></div><p class="mut">${T('أمثلة: «بنزين 120 كاش»، «دفعت لسعيد 500»، «استلمت من محمد 300»، «سوق امبارح 80». بتنسجل مسودة وبتقدر تعدّلها.','e.g. "petrol 120 cash". Saved as a draft you can edit.')}</p><p class="err" id="jdlne" role="alert"></p><div class="row"><button class="btn p">💾 ${T('سجّل','Save')}</button></div></form>`);$('#jdln').focus()};
forms.jdLine=async()=>{const o=parseLine($('#jdln').value);if(!o){$('#jdlne').textContent=T('اكتب المبلغ بالأرقام','Write the amount in digits');return}if(V.sec==='hb')o.project=BUILD;const id=newId();await data.save('jd',id,o);$('#dlg').close();const r=data.get('jd',id);if(user().jmode==='now'&&ready(r))return post([r]);toast(T('✓ انسجلت مسودة','✓ Saved as draft')+(miss(r)?' · '+T('ناقصها: ','missing: ')+miss(r):''),{label:t('undo'),fn:async()=>{await data.remove('jd',id);data.redraw()}});data.redraw()};
/* حركة مرحّلة من مسودة: بترجع من صفحتها */
{const o=KINDS.tx.top;KINDS.tx.top=r=>{const j=live('jd').find(x=>x.tx===r.id);return (j&&!r._del?`<p class="np"><button class="btn sm" data-act="jdBack" data-v="${esc(j.id)}">↩ ${T('رجّعها مسودة','Back to draft')}</button></p>`:'')+(o?o(r):'')}}
