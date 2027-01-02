/* مركز التقارير لكل الموقع: واجهة (بحث، مفضلة، آخر تقارير، أقسام)، وتقرير مفتوح بفلتر واحد و«شو يطلع» وورقة موحّدة.
   الحسابات نفسها بـ reports.js وwealth.js وdaily.js؛ هون بس الترتيب والعرض */
import {held,heldKind,heldRep} from './seclock.js';
import {rentsOf} from './trace.js';
import {pdcSecs} from './pdc.js';import {zkSecs} from './zakat.js';import {penSecs} from './sspen.js';
import {empSecs,hasEmp} from './rentemp.js';
import {tenSecs,tenIds} from './tenant.js';
import {extSecs,extIds,extList,extAll} from './extcus.js';
import {R,BODY,tbl,K as kb,m,inRange,buildPeople,isDead,memRows} from './reports.js';
import {KINDS,fieldsOf,today,isOrg,tpOf,TP} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,itemName,item} from './fields.js';
import {funding} from './funding.js';
import {effect,balances,netBal,flag} from './money.js';
import {countries} from './ccbar.js';
import {fullRows} from './stmt.js';
import {conSecs,conTitle,isWorker,conIds} from './deals.js';
import {listHtml,groupsOf,clean,hooks} from './repwin.js';
import {incomeBody,balanceBody} from './wealth.js';
import {shopReport,shopYr} from './daily.js';
import {HOOK,deadBox,ageText,children,marriages} from './people.js';
import {A as LA,ST} from './lg_shim.js';
import {lgHas} from './lg.js';
import {sharesOf} from './myland.js';
import {me} from './vault.js';
import {quickHead} from './letter.js';
import {prefs} from './prefs.js';
import {pick} from './i18n.js';
import {$,esc,norm,actions,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del),byT=k=>(a,b)=>titleOf(k,a).localeCompare(titleOf(k,b),'ar');
const pn=id=>{const p=id&&data.get('person',id);return p?titleOf('person',p):''},an=id=>{const a=id&&data.get('acct',id);return a?KINDS.acct.name?.(a)||a.name||'':''};
const NONE=()=>`<p>${T('ما في شي بهالفلتر.','Nothing for this filter.')}</p>`,n2=(n,c,k='')=>`<td class="n ${k}">${n?esc(m(n,c)):''}</td>`;
Object.assign(R,{q:'',cur:'',grp:'',sum:false,vs:'prev',land:false,w:false,all:false});
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let HIDE=LS('j1.rhide',{});
/* ---- الفترات ---- */
const iso=(Y,M,D)=>new Date(Date.UTC(Y,M,D)).toISOString().slice(0,10);
const range=q=>{const d=new Date(),y=d.getFullYear(),k=d.getMonth();return q==='m'?[iso(y,k,1),iso(y,k+1,0)]:q==='pm'?[iso(y,k-1,1),iso(y,k,0)]:q==='y'?[iso(y,0,1),iso(y,11,31)]:q==='py'?[iso(y-1,0,1),iso(y-1,11,31)]:['','']};
const QS=()=>[['m',T('هالشهر','This month')],['pm',T('الشهر الماضي','Last month')],['y',T('هالسنة','This year')],['py',T('السنة الماضية','Last year')],['',T('الكل','All')]];
const setQ=q=>{R.q=q;[R.from,R.to]=range(q)},curQ=()=>QS().map(x=>x[0]).find(q=>{const [a,b]=range(q);return a===R.from&&b===R.to})??'x';
const perTxt=()=>R.from||R.to?`${R.from?dateText(R.from):'…'} – ${R.to?dateText(R.to):'…'}`:T('كل الفترة','All time');
/* ---- تقارير جديدة ---- */
const secs=(L,k)=>L.filter(s=>s[2]&&!(HIDE[k]||[]).includes('§'+s[0])).map(([,n,h],i)=>`<section class="${i&&k==='mfile'?'pbr':''}"><h2>${n}</h2>${h}</section>`).join('')||NONE();
const heldLock=k=>!!KINDS[k].locked?.()||!!heldKind(k),herLock=()=>lgHas('her')&&ST.herOpen!=='lg'||!!held('property','inherit');
function herOf(pid){const h=live('heir').find(x=>x.person===pid);if(!h?.short)return '';if(herLock())return `<p class="mut">🔒 ${T('قسم الإرث مقفول. افتحه أول وبتطلع حصصه هون.','Inheritance is locked. Open it first.')}</p>`;
  const L=sharesOf(h.short);if(!L)return `<p class="mut">${T('لحظة، عم تتحمّل…','Loading…')}</p>`;const A=L.reduce((a,x)=>a+(+x.area||0),0),f=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:1});
  return L.length?tbl(['#',T('الموقع','Location'),T('الحصة','Share'),T('المساحة م²','Area m²'),T('ملاحظات','Notes')],L.map(x=>`<tr><td>${esc(x.no||'')}</td><td>${esc(x.loc||'')}</td><td class="n">${x.k}/${x.N}</td><td class="n">${f(x.area)}</td><td>${esc((x.notes||[]).join('، '))}</td></tr>`),`<tr><td></td><td>${T('المجموع','Total')} (${L.length})</td><td></td><td class="n">${f(A)}</td><td></td></tr>`):''}
const shopIn=()=>live('shop').filter(x=>x.amount?.n&&inRange(x.date||'')),isSal=x=>x.type==='sal'||(x.type==='out'&&x.cout==='sal');
const addTo=(M,k,n)=>M.set(k,(M.get(k)||0)+n),sumM=M=>[...M.values()].reduce((a,b)=>a+b,0);
function salTbl(only){const M=new Map();for(const x of shopIn())if(isSal(x)&&(!only||only.has(x.emp))){const c=x.amount.c,k=x.emp+'|'+c,y=M.get(k)||{e:x.emp,c,n:0,q:0,last:''};y.n+=x.amount.n;y.q++;if((x.date||'')>y.last)y.last=x.date;M.set(k,y)}
  const L=[...M.values()].sort((a,b)=>b.n-a.n),C=new Map();L.forEach(y=>addTo(C,y.c,y.n));return L.length?tbl([T('الموظف','Employee'),T('كم راتب','Payments'),T('آخر راتب','Last'),T('المجموع','Total')],L.map(y=>`<tr><td>${esc(y.e?titleOf('semp',data.get('semp',y.e)||{}):T('بدون موظف','No employee'))}</td><td class="n">${y.q}</td><td>${esc(y.last?dateText(y.last):'')}</td>${n2(y.n,y.c)}</tr>`),[...C].map(([c,n])=>`<tr><td colspan="3">${T('المجموع','Total')} · ${c}</td>${n2(n,c)}</tr>`).join('')):''}
/* كشف المعلم: المورّد اللي إله كشف مستورد بيطلع كشفه، والباقي بالأجزاء */
const conBody=(pid,only)=>{if(live('mat').some(r=>r.who===pid)){const o=[R.sup,R.stg];R.sup=pid;R.stg='';try{return [['bd','🧱 '+T('حساب البناء','Building account'),BODY.build()]]}finally{[R.sup,R.stg]=o}}return conSecs(pid,{tbl,K:kb,inRange,from:R.from,only})};
const hasDeal=pid=>live('deal').some(d=>d.who===pid);
/* كل شي إله بورقة وحدة */
const SKIP=new Set(['person','tx','cost','deal','mat','marriage','acct','heir','lgcy','mtot','semp','shop','vbill']);
export function fullSecs(pid){
  const p=data.get('person',pid),F=fieldsOf('person'),L=[];if(!p)return L;
  const kv=R=>`<table class="kv"><tbody>${R.filter(x=>x[1]).map(([l,v])=>`<tr><th>${esc(l)}</th><td>${v}</td></tr>`).join('')}</tbody></table>`,nm=k=>pick(F[k].n);
  L.push(['info','👤 '+T('المعلومات','Details'),kv([[T('الاسم','Name'),esc(titleOf('person',p))+deadBox(p)],[nm('en'),esc(p.en||'')],[nm('nick'),esc(p.nick||'')],[nm('phone'),`<bdi dir="ltr">${esc([p.phone,p.phone2].filter(Boolean).join(' / '))}</bdi>`.replace('<bdi dir="ltr"></bdi>','')],[nm('email'),esc(p.email||'')],[nm('dob'),p.dob?esc(dateText(p.dob)+' · '+ageText(p)):esc(p.doby||'')],[nm('nat'),esc(p.nat||'')],[nm('addr'),esc(p.addr||'')]])]);
  const par=[p.fa,p.mo].map(pn).filter(Boolean),sp=marriages(pid).map(x=>pn(x.h===pid?x.w:x.h)).filter(Boolean),ch=children(pid).map(c=>titleOf('person',c));
  if(par.length||sp.length||ch.length)L.push(['fam','👪 '+T('العائلة','Family'),kv([[T('الأهل','Parents'),esc(par.join('، '))],[T('الزواج','Spouse'),esc(sp.join('، '))],[T('الأولاد','Children')+(ch.length?` (${ch.length})`:''),esc(ch.join('، '))]])]);
  if(fullRows(pid).length||memRows(pid).length)L.push(['mv','📒 '+T('الحركات والرصيد','Moves & balance'),BODY.party()]);
  const A=live('acct').filter(a=>a.owner===pid);if(A.length){const B=balances();L.push(['ac','💼 '+T('حسابات وعُهد باسمه','Accounts & custody'),tbl([T('الحساب','Account'),T('العملة','Coin'),T('الرصيد','Balance')],A.map(a=>`<tr><td>${esc(an(a.id))}</td><td>${esc(a.coin||'')}</td>${n2(B.get(a.id)||0,a.coin)}</tr>`))])}
  if(buildPeople().some(x=>x.id===pid)){const o=[R.sup,R.stg];R.sup=pid;R.stg='';try{L.push(...conBody(pid))}finally{[R.sup,R.stg]=o}}
  L.push(...extSecs(pid,R));
  const E=new Set(live('semp').filter(e=>e.who===pid||norm(e.name)===norm(p.name||'')).map(e=>e.id)),s=E.size&&salTbl(E);if(s)L.push(['sl','💵 '+T('رواتبه من المحل','Shop salaries'),s]);
  const h=herOf(pid);if(h)L.push(['her','🗺️ '+T('حصصه من الأراضي (الوضع الحالي)','Land shares (current)'),h]);
  for(const k in KINDS){const K=KINDS[k];if(SKIP.has(k)||!K.sections||heldLock(k))continue;const ff=Object.entries(fieldsOf(k)).filter(([,x])=>x.t==='person').map(x=>x[0]);if(!ff.length)continue;
    const r=live(k).filter(x=>!x._arc&&ff.some(f=>x[f]===pid)&&(k!=='jd'||!x.tx)&&(K.dates!=='date'||inRange(x.date||'')));if(r.length)L.push([k,K.icon+' '+esc(secName(k)),listHtml(k,r,{},[])])}
  {const q=rentsOf(pid),Z=q.tx.filter(x=>x.type!=='in'&&inRange(x.date||''));
    if(q.L.size){L.push(['lsn','🔑 '+T('كشف الإيجار','Rent statement'),tenSecs(pid,R).map(x=>x[2]).join('')]);
      if(Z.length)L.push(['rtx','💰 '+T('حركات على عقوده','Entries on their leases'),listHtml('tx',Z,{},[])])}}
  return L}
const SEC={doc:['الوثائق','Documents'],lease:['عقود الإيجار','Leases'],event:['المناسبات','Occasions'],edu:['التعليم','Education'],note:['المذكرات','Notes'],remit:['الحوالات','Remittances'],trip:['السفرات','Trips'],recur:['الدفعات المتكررة','Recurring payments'],dep:['الودائع','Deposits'],prop:['العقارات','Properties'],car:['السيارات','Cars'],diwan:['ديوان العائلة','Family diwan'],val:['المقتنيات','Valuables']},secName=k=>pick(SEC[k]||KINDS[k].one);
/* ملف الشهر: أهم تقارير الفترة ورا بعض */
function mSecs(){const L=[['mon','💰 '+T('المصاريف والدخل','Income & expenses'),BODY.period()]];
  const A=live('acct').filter(a=>!a._arc),M=new Map(A.map(a=>[a.id,{a,s:a.open?.n||0,i:0,o:0}]));for(const x of live('tx'))for(const [id,n] of effect(x)){const y=M.get(id);if(!y||(R.to&&x.date>R.to))continue;if(R.from&&x.date<R.from)y.s+=n;else n>0?y.i+=n:y.o-=n}
  const W=[...M.values()].filter(y=>y.i||y.o).sort((p,q)=>an(p.a.id).localeCompare(an(q.a.id),'ar'));if(W.length)L.push(['acc','🏦 '+T('حركة الحسابات','Account movement'),tbl([T('الحساب','Account'),T('أول الفترة','Start'),T('دخل','In'),T('طلع','Out'),T('آخر الفترة','End')],W.map(y=>`<tr><td>${esc(an(y.a.id))}</td>${n2(y.s,y.a.coin)}${n2(y.i,y.a.coin,'pos')}${n2(y.o,y.a.coin,'neg')}${n2(y.s+y.i-y.o,y.a.coin)}</tr>`))]);
  const sh=shopPer();if(sh)L.push(['shop','🏪 '+T('المحل','Shop'),sh]);const sl=salTbl();if(sl)L.push(['sal','👷 '+T('رواتب المحل','Shop salaries'),sl]);
  const c=live('cost').filter(x=>x.amount&&inRange(x.date||''));if(c.length)L.push(['bld','🧱 '+T('مصاريف البناء حسب المرحلة','Building costs by stage'),listHtml('cost',c,{grp:'stage',sum:true},groupsOf('cost',c).some(g=>g[0]==='stage')?groupsOf('cost',c):[['stage',T('المرحلة','Stage')]])]);
  if(live('person').some(p=>netBal(p.id).length))L.push(['ppl','👥 '+T('مين إله ومين عليه (لليوم)','Balances with people (today)'),BODY.people()]);return L}
function shopPer(){const S=shopIn();if(!S.length)return '';const F=KINDS.shop.sections[0].f,cn=(f,c)=>c==='sal'?T('رواتب','Salaries'):pick((F[f].o.find(o=>o[0]===c)||[0,[T('بدون تصنيف','No category'),'No category']])[1]),C={};
  for(const x of S){const i=x.type==='in',o=x.type==='out'||x.type==='sal';if(!i&&!o)continue;const k=x.amount.c+(x.us?'|us':''),y=C[k]||(C[k]={i:new Map(),o:new Map()});addTo(i?y.i:y.o,i?cn('cin',x.cin):cn('cout',isSal(x)?'sal':x.cout),x.amount.n)}
  return Object.entries(C).sort((a,b)=>a[0].includes('|')-b[0].includes('|')).map(([ck,y])=>{const [c,us]=ck.split('|'),I=sumM(y.i),O=sumM(y.o),r=(M,t)=>tbl([T('التصنيف','Category'),T('المبلغ','Amount'),'%'],[...M].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<tr><td>${esc(k)}</td>${n2(n,c)}<td class="n">${t?Math.round(n/t*100):0}%</td></tr>`),`<tr><td>${T('المجموع','Total')}</td>${n2(t,c)}<td></td></tr>`);
    return (us?`<h2>${T('حساب أمريكا','USA account')}</h2>`:'')+kb([[T('الربح أو الخسارة','Profit / loss'),m(I-O,c),I-O<0?'neg':'pos'],['💰 '+T('الإيرادات','Income'),m(I,c)],['💸 '+T('المصاريف','Expenses'),m(O,c)]])+`<h3>💰 ${T('الإيرادات','Income')}</h3>${r(y.i,I)}<h3>💸 ${T('المصاريف','Expenses')}</h3>${r(y.o,O)}`}).join('')}
/* ---- التقرير الشامل: أي تقارير بورقة وحدة، ولكل واحد الشخص أو الحساب تبعه ---- */
let MG=LS('j1.mega',{on:[],w:{}}),MGO=false;const mSave=()=>put('j1.mega',MG);
const mgList=()=>CAT().map(([i,n,L])=>[i,n,L.filter(x=>x.k!=='mega'&&x.k!=='mfile'&&!x.h&&(x.s||x.e||x.f0||x.kind||BODY[x.k]||x.k==='cmp'))]).filter(g=>g[2].length);
const pfOf=k=>Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='person').map(f=>f[0]);
const mgWho=x=>{const o=x.o||'';return o.includes('a')?'acct':o.includes('p')?'pid':o.includes('s')?'sup':x.kind&&x.kind!=='person'&&pfOf(x.kind).length?'k':''};
function megaCtl(){const G=mgList(),on=new Set(MG.on),cache={};const P=x=>{const w=mgWho(x);if(!w)return '';const v=MG.w[x.k]||'';if(w==='acct')return opt('',T('اختار الحساب…','Pick an account…'))+aGroups(v,'');
    const ids=w==='sup'?buildPeople().map(p=>p.id):w==='k'?[...new Set(live(x.kind).flatMap(r=>pfOf(x.kind).map(f=>r[f])))]:[...(cache[x.ttl&&x.k!=='ten'?'t':x.k]||=busy(x))];return opt('',w==='pid'?T('اختار الشخص…','Pick a person…'):T('الكل','Everyone'))+ids.map(i=>data.get('person',i)).filter(p=>p&&!p._del).sort(byT('person')).map(p=>opt(p.id,titleOf('person',p),p.id===v)).join('')};
  return `<details class="np" id="mgd" ${MGO||!MG.on.length?'open':''}><summary><b>☑️ ${T('اختار شو بدك بالتقرير','Choose what goes in')}</b> <span class="badge">${MG.on.length}</span></summary><p class="mut">${T('علّم التقارير اللي بدك إياها، وجنب كل واحد اختار الشخص أو الحساب. الفترة من فوق بتنطبق على الكل.','Tick the reports and pick a person or account beside each. The period above applies to all.')}</p>
   <label class="fld"><span>${T('نفس الشخص لكل اللي بيقبل','Same person for all that accept one')}</span><select data-change="mgAll">${opt('',T('— اختار —','— pick —'))+live('person').filter(p=>!p._arc).sort(byT('person')).map(p=>opt(p.id,titleOf('person',p))).join('')}</select></label>
   <div class="mgl">${G.map(([i,n,L])=>`<fieldset><legend>${i} ${esc(n)}</legend>${L.map(x=>`<div class="mgr"><label class="chk"><input type="checkbox" data-change="mgChk" value="${esc(x.k)}" ${on.has(x.k)?'checked':''}> ${x.i} ${esc(x.n)}</label>${on.has(x.k)&&mgWho(x)?`<select data-change="mgWho" data-k="${esc(x.k)}" aria-label="${esc(T('لمين: ','For: ')+x.n)}">${P(x)}</select>`:''}</div>`).join('')}</fieldset>`).join('')}</div><p class="row start"><button class="btn" data-act="mgNone">🧹 ${T('شيل الكل','Clear all')}</button></p></details>`}
function megaSecs(){const L=[],keep={acct:R.acct,pid:R.pid,sup:R.sup,stg:R.stg,k:R.k,grp:R.grp,cur:R.cur,sum:R.sum};
  for(const [,,G] of mgList())for(const x of G){if(!MG.on.includes(x.k))continue;const w=mgWho(x),v=MG.w[x.k]||'';Object.assign(R,{acct:'',cty:'',pid:'',sup:'',stg:'',grp:'',cur:'',[w]:v,k:x.k});let h='';
    try{h=(w==='acct'||w==='pid')&&!v?`<p class="mut">👆 ${T('اختار الشخص أو الحساب لهالتقرير من فوق.','Pick the person or account for this one above.')}</p>`:bodyOf(x,w==='k'&&v?r=>pfOf(x.kind).some(f=>r[f]===v):null).html}catch(e){console.error('mega',x.k,e);h=`<p>⚠ ${T('هالتقرير ما طلع.','This report failed.')}</p>`}finally{Object.assign(R,keep);delete R.undefined;delete R['']}
    L.push(['m:'+x.k,`${x.i} ${esc(x.n)}${v?' – '+esc(w==='acct'?an(v):pn(v)):''}`,`<div class="pgc">${h}</div>`])}
  return L.length?L:[['none','☑️ '+T('التقرير فاضي','Empty report'),`<p>${T('علّم التقارير اللي بدك إياها من فوق.','Tick the reports you want above.')}</p>`]]}
changes.mgChk=i=>{MGO=true;const S=new Set(MG.on);i.checked?S.add(i.value):S.delete(i.value);MG.on=[...S];mSave();data.redraw()};
changes.mgWho=i=>{MGO=true;MG.w={...MG.w,[i.dataset.k]:i.value};mSave();data.redraw()};
changes.mgAll=i=>{MGO=true;if(!i.value)return;for(const [,,L] of mgList())for(const x of L)if(['pid','sup','k'].includes(mgWho(x))&&MG.on.includes(x.k))MG.w={...MG.w,[x.k]:i.value};mSave();data.redraw()};
actions.mgNone=()=>{MGO=true;MG={on:[],w:{}};mSave();data.redraw()};
document.addEventListener('toggle',e=>{if(e.target?.id==='mgd'&&e.target.isConnected)MGO=e.target.open},true);
/* مقارنة فترتين */
function other(){const f=new Date((R.from||today())+'T00:00:00Z'),e=new Date((R.to||today())+'T00:00:00Z'),Y=f.getUTCFullYear(),M=f.getUTCMonth(),y2=e.getUTCFullYear(),m2=e.getUTCMonth(),full=f.getUTCDate()===1&&new Date(e.getTime()+864e5).getUTCDate()===1;
  if(R.vs==='ly')return [iso(Y-1,M,f.getUTCDate()),full?iso(y2-1,m2+1,0):iso(y2-1,m2,e.getUTCDate())];if(full){const n=(y2-Y)*12+m2-M+1;return [iso(Y,M-n,1),iso(Y,M,0)]}const d=Math.round((e-f)/864e5)+1;return [new Date(f-d*864e5).toISOString().slice(0,10),new Date(f-864e5).toISOString().slice(0,10)]}
function cmp(){if(!R.from||!R.to)return `<p>${T('حدد من وإلى، أو اكبس على فترة جاهزة.','Pick a period first.')}</p>`;const [a,b]=other(),C={},isF=funding();
  for(const x of live('tx')){if(x.type!=='in'&&x.type!=='out'||isF(x)||!x.amount?.n||(R.cur&&x.amount.c!==R.cur))continue;const w=inRange(x.date)?0:x.date>=a&&x.date<=b?1:-1;if(w<0)continue;const g=C[x.amount.c]||(C[x.amount.c]={in:new Map(),out:new Map()}),k=x.item||'',r=g[x.type].get(k)||g[x.type].set(k,[0,0]).get(k);r[w]+=x.amount.n}
  const pc=(n,o)=>o?(n>o?'▲ ':n<o?'▼ ':'')+Math.abs(Math.round((n-o)/o*100))+'%':'—',lb=(x,y)=>dateText(x)+' – '+dateText(y);
  return `<p class="mut">${T('الفترة','Period')}: <b>${esc(lb(R.from,R.to))}</b> · ${T('مقارنة مع','compared to')}: <b>${esc(lb(a,b))}</b></p>`+(Object.entries(C).map(([c,g])=>{const s=(M,i)=>[...M.values()].reduce((q,r)=>q+r[i],0),one=(M,t,good)=>{if(!M.size)return '';const A=s(M,0),B=s(M,1);
    return `<h3>${t}</h3>`+tbl([T('البند','Item'),T('هالفترة','This period'),T('الفترة الثانية','Other period'),T('الفرق','Change'),'%'],[...M].sort((p,q)=>Math.max(...q[1])-Math.max(...p[1])).map(([k,[n,o]])=>`<tr><td>${esc(k?itemName(item(k)):T('بدون بند','No item'))}</td>${n2(n,c)}${n2(o,c)}${n2(n-o,c,(n>o)===good?'pos':'neg')}<td class="n">${pc(n,o)}</td></tr>`),`<tr><td>${T('المجموع','Total')}</td>${n2(A,c)}${n2(B,c)}${n2(A-B,c)}<td class="n">${pc(A,B)}</td></tr>`)};
    const I=[s(g.in,0),s(g.in,1)],O=[s(g.out,0),s(g.out,1)];return `<h2>${c}</h2>`+kb([[T('الصافي هالفترة','Net this period'),m(I[0]-O[0],c)],[T('الصافي بالفترة الثانية','Net other period'),m(I[1]-O[1],c)],[T('فرق المصروف','Expense change'),pc(O[0],O[1]),O[0]>O[1]?'neg':'pos']])+one(g.out,'💸 '+T('المصاريف','Expenses'),false)+one(g.in,'💰 '+T('الدخل','Income'),true)}).join('')||NONE())}
/* ---- الفهرس ---- o: acct pid sup yr d(فترة) c(عملة) v(مقارنة) */
const lst=(k,i,n,d)=>live(k).some(r=>!r._arc)?{k:'l:'+k,i,n,d,kind:k,o:KINDS[k].dates?'dg':'g'}:null,go=(k,i,n,d,h)=>({k,i,n,d,h}),ol=(k,i,n,d,h,f)=>({k,i,n,d,h,f});
const CAT=()=>{const H=lgHas('her'),her='#/property/hlands';return [
 ['💰',T('المصاريف والدخل','Income & expenses'),[
  {k:'mega',i:'📚',n:T('التقرير الشامل','Combined report'),d:T('علّم كل اللي بدك إياه بورقة وحدة','Tick anything, print it as one'),o:'d',s:megaSecs},
  {k:'period',i:'📅',n:T('تقرير الفترة','Period report'),d:T('شو دخل وشو انصرف حسب البند','Income and expenses by item'),o:'dc'},
  {k:'cmp',i:'⚖️',n:T('مقارنة فترتين','Compare two periods'),d:T('كل بند مع الفرق والنسبة','Each item with the change'),o:'dcv'},
  {k:'items',i:'🗂️',n:T('البنود شهر بشهر','Items by month'),d:T('12 شهر جنب بعض','Twelve months side by side'),o:'yc'},
  {k:'income',i:'📉',n:T('كشف الدخل السنوي','Yearly income statement'),d:T('كله محوّل لعملة وحدة','Converted to one currency'),e:incomeBody},
  lst('tx','💸',T('كل الحركات','All moves'),T('مع تجميع حسب الشهر أو البند','Grouped by month or item')),
  {k:'mfile',i:'🗃️',n:T('ملف الشهر','Month file'),d:T('كل تقارير الشهر بملف واحد','All month reports in one file'),o:'dc',s:mSecs}]],
 ['🏦',T('الحسابات والثروة','Accounts & wealth'),[
  {k:'acct',i:'🧾',n:T('كشف حساب','Account statement'),d:T('حركات حساب واحد مع الرصيد','One account with running balance'),o:'ad'},
  {k:'banks',i:'🏦',n:T('كل الأرصدة','All balances'),d:T('حسب الدولة والبنك','By country and bank')},
  {k:'worth',i:'💎',n:T('صافي الثروة','Net worth'),d:T('اللي إلك ناقص اللي عليك','Assets minus liabilities'),e:balanceBody},
  {k:'pdcr',i:'🧾',n:T('الشيكات المؤجلة','Post-dated cheques'),d:T('الباقي لكل شهر، واللي انصرف، والسنوات الماضية','Remaining, cleared and past years'),o:'d',s:()=>pdcSecs(R.from,R.to)},
  hasEmp()&&{k:'empr',i:'🏢',n:T('دفعات جهة العمل للإيجار','Employer rent payments'),d:T('كم دفعت جهة العمل وكم كمّلت أنا، سنة بسنة','What the employer paid and what I paid'),o:'d',s:()=>empSecs(R.from,R.to)},
  lst('dep','📈',T('الودائع','Deposits'),T('المبالغ وتواريخ الانتهاء','Amounts and end dates')),lst('stock','📊',T('الأسهم','Stocks'),T('الكميات والأسعار','Shares and prices')),lst('remit','📨',T('الحوالات','Remittances'),T('لمين ومن وين','To whom and from where')),lst('val','💍',T('المقتنيات','Valuables'),T('الذهب والقطع','Gold and items')),{k:'zkr',i:'🌙',n:T('الزكاة والصدقات','Zakat and charity'),d:T('الدفعات سنة بسنة، وكل جرد بتفاصيله','Payments by year and every count'),o:'d',s:()=>zkSecs(R.from,R.to)},
  {k:'sspr',i:'💵',n:T('راتب الضمان','Pension received'),d:T('الراتب والمعالين، وكم رجع من اللي دفعته وكم باقي','Pension, dependants and what is left to recover'),o:'d',s:()=>penSecs(R.from,R.to)},
  go('ss','🛡️',T('الضمان الاجتماعي','Social security'),T('كشوفه من شاشته','From its own screen'),'#/accounts/ss')]],
 ['👥',T('الأشخاص','People'),[
  {k:'people',i:'⚖️',n:T('الديون: عليّ ولمين','Debts: what I owe and am owed'),d:T('كل اسم مرة وحدة، ومعهم البطاقات','Each name once, plus cards')},
  {k:'full',i:'📋',n:T('كشف شخص أو جهة كامل','Full statement'),d:T('كل شي إله بورقة وحدة','Everything on one paper'),o:'pdc',s:()=>fullSecs(R.pid)},
  (lgHas('custx')||extAll().length)&&{k:'cxr',i:'🤝',n:T('كشف عهدة خارجية','External custody statement'),d:T('مصاري مع أمين بيصرف عن العيلة، وحصة كل واحد','Money held by a trustee, with each share'),o:'pd',none:()=>extList(R),s:()=>extSecs(R.pid,R)},
  {k:'ppl',i:'👪',n:T('دليل الأشخاص','People directory'),d:T('حسب الصفة مع التلفون','By role with phones')},
  lst('person','👤',T('قائمة الأشخاص','People list'),T('مع تواريخ الميلاد والأهل','With births and parents')),lst('marriage','💍',T('الزواج','Marriages'),T('القائم والمنتهي','Current and ended')),lst('doc','🪪',T('الوثائق','Documents'),T('الأرقام وتواريخ الانتهاء','Numbers and expiry dates')),lst('edu','🎓',T('التعليم','Education'),T('الأقساط والمصاريف','Fees and costs')),lst('event','🎉',T('المناسبات','Occasions'),T('شو عطينا وشو أخذنا','Given and received')),
  lgHas('mort')&&ol('mort','🕊️',T('سجل الوفيات','Memorial record'),T('مع الأعمار والتواريخ','With ages and dates'),'#/people/deaths/old',()=>LA.mtRep()),
  lgHas('will')&&ol('will','🖋️',T('الوصية','Will'),T('الوثيقة الكاملة','The full document'),'#/docs/will',()=>LA.wlDocRep())]],
 ['🏘️',T('الأملاك والإرث','Property & inheritance'),[
  {k:'ten',i:'🔑',n:T('كشف حساب مستأجر','Tenant statement'),d:T('كل عقد: المطلوب والمدفوع والباقي','Each contract: due, paid and left'),o:'pd',ttl:id=>T('كشف حساب مستأجر: ','Tenant statement: ')+pn(id),s:()=>tenSecs(R.pid,R)},
  lst('prop','🏢',T('العقارات','Properties'),T('المساحة والقيمة والمكان','Area, value and location')),lst('lease','📜',T('عقود الإيجار','Leases'),T('المستأجرين والأقساط','Tenants and rent')),lst('rentp','💵',T('دفعات الإيجار','Rent payments'),T('حسب التاريخ','By date')),lst('pval','📐',T('تقييم العقارات','Valuations'),T('القيمة حسب التاريخ','Value over time')),
  lst('car','🚗',T('السيارات','Cars'),T('الترخيص والتأمين','Registration and insurance')),lst('gua','🧾',T('الضمانات والشيكات','Guarantees & cheques'),T('المبالغ والاستحقاق','Amounts and due dates')),
  ...(H?[ol('hl','🗺️',T('قسمة الأراضي','Land division'),T('كل القطع وأصحابها','All plots and owners'),her,()=>LA.repHer('lands')),ol('hp','👥',T('الحصص حسب الأشخاص','Shares by person'),T('حصة كل واحد بالتفصيل','Each person in detail'),her,()=>LA.herTblPrint()),ol('hd','📜',T('الحجج','Deeds'),T('الحجج والأوراق العقارية','Property deeds'),'#/property/hdeeds',()=>LA.repHer('deeds')),ol('hf','👨‍👩‍👧',T('أفراد القسمة','Family in division'),T('الأسماء والجنسيات','Names and nationalities'),'#/property/heirs',()=>LA.repHer('fam'))]:[lst('hland','🗺️',T('أراضي الإرث','Inherited plots'),T('القطع والحصص','Plots and shares')),lst('hdeed','📜',T('الحجج','Deeds'),T('الحجج والأوراق','Property deeds'))])]],
 ['🏪',T('المحل','Shop'),[
  {k:'shopp',i:'📊',n:T('ربح وخسارة المحل','Shop profit & loss'),d:T('الإيرادات والمصاريف بأي فترة','Any period by category'),o:'d',f0:()=>shopPer()||NONE()},
  {k:'shopr',i:'🧮',n:T('ميزانية المحل','Shop balance'),d:T('الصناديق والتصنيفات وسنة بسنة','Boxes, categories, by year'),e:()=>shopReport(shopYr())},
  {k:'sal',i:'👷',n:T('رواتب الموظفين','Staff salaries'),d:T('مجموع كل موظف بالفترة','Total per employee'),o:'d',f0:()=>salTbl()||NONE()},
  lst('shop','📥',T('حركات المحل','Shop moves'),T('مع تجميع حسب الشهر','Grouped by month')),lst('scar','🚗',T('سيارات المحل','Shop cars'),T('الكلفة والبيع','Cost and sale')),lst('scont','🚢',T('الحاويات','Containers'),T('حسب التاريخ','By date')),lst('spart','🤝',T('الشركاء','Partners'),T('النسبة ورأس المال','Share and capital'))]],
 ['🧱',T('البناء','Building'),[
  {k:'con',i:'📄',n:T('كشف حساب شامل لمعلم','Full contractor statement'),d:T('الاتفاق والخصم والدفعات والباقي','Agreement, discounts, payments, balance'),o:'pd',ttl:id=>conTitle(id,1),s:()=>conBody(R.pid)},{k:'conp',i:'💵',n:T('كشف دفعات معلم','Contractor payments'),d:T('الدفعات بالتاريخ والرقم بس','Payments only'),o:'pd',ttl:id=>conTitle(id,0),s:()=>conBody(R.pid,1)},
  {k:'build',i:'🧱',n:T('حساب البناء','Building account'),d:T('حسب المعلم أو المورّد أو المرحلة','By contractor, supplier or stage'),o:'sd'},
  lst('cost','🧾',T('مصاريف البناء','Building costs'),T('مع تجميع حسب المرحلة','Grouped by stage')),lst('deal','🤝',T('الاتفاقيات','Agreements'),T('مع المعلمين','With contractors')),lst('mat','📦',T('كشوف المواد','Materials'),T('فواتير المورّدين','Supplier invoices')),lst('est','📐',T('البنود التقديرية','Estimates'),T('المتوقع لكل بند','Expected per line')),lst('stage','🪜',T('المراحل','Stages'),T('التواريخ والتفاصيل','Dates and details')),lst('landp','🌱',T('ثمن الأرض','Land price'),T('الدفعات','Payments'))]],
 ['🧰',T('متابعة','Follow-up'),[go('month','🗓',T('روتين الشهر والميزانية','Month routine & budget'),T('مطابقة وملاحظة وقفل الشهر','Reconcile, note, lock'),'#/reports/month'),go('stats','📊',T('الإحصائيات','Statistics'),T('أرقام عن كل الأقسام','Figures for all sections'),'#/reports/stats'),go('checks','🔎',T('النواقص والتكرار','Gaps & duplicates'),T('شو ناقص أو مكرر','Missing or repeated'),'#/reports/checks'),go('tree','🌲',T('شجرة العائلة','Family tree'),T('للطباعة على ورقة بالعرض','Print in landscape'),'#/people/tree')]]
 ].map(([i,n,L])=>[i,n,L.filter(Boolean)]).filter(g=>g[2].length)};
const ALL=()=>CAT().flatMap(g=>g[2]),/* انشال من القائمة (الكشف الكامل بيغني عنه)، وبيضل يفتح من التقارير المحفوظة */
  OLDP=()=>({k:'party',i:'📇',n:T('كشف متعامل','Contact statement'),d:'',o:'pdc'}),find=k=>ALL().find(x=>x.k===k)||(k==='party'?OLDP():undefined);
/* ---- المفضلة وآخر التقارير ---- */
const KEYS=['k','acct','pid','sup','stg','q','from','to','yr','cur','grp','sum','vs','det','bk'];
const state=()=>{const x=find(R.k),o=x?.o||'',s={};for(const f of KEYS){const use=f==='k'||(f==='acct'&&o.includes('a'))||(f==='pid'&&o.includes('p'))||((f==='sup'||f==='stg'||f==='det'||f==='bk')&&o.includes('s'))||(['q','from','to'].includes(f)&&o.includes('d'))||(f==='yr'&&o.includes('y'))||(f==='cur'&&o.includes('c'))||((f==='grp'||f==='sum')&&o.includes('g'))||(f==='vs'&&o.includes('v'));if(use&&R[f])s[f]=R[f]}if(s.q){delete s.from;delete s.to}return s};
const favs=()=>{try{return JSON.parse(data.get('user',me()?.id)?.rfav||'[]')}catch{return []}},same=(a,b)=>KEYS.every(f=>(a[f]||'')===(b[f]||''));
const who=s=>[s.acct&&an(s.acct),s.pid&&pn(s.pid),s.sup&&pn(s.sup),s.stg&&data.get('stage',s.stg)?.name].filter(Boolean).join(' · '),sSub=s=>{const o=find(s.k)?.o||'';return [o.includes('y')?s.yr:'',o.includes('d')?s.q?QS().find(x=>x[0]===s.q)?.[1]:s.from||s.to?`${s.from?dateText(s.from):'…'} – ${s.to?dateText(s.to):'…'}`:T('كل الفترة','All time'):'',s.cur].filter(Boolean).join(' · ')};
function open(s){Object.assign(R,{acct:'',cty:'',pid:'',sup:'',stg:'',q:'',from:'',to:'',cur:'',grp:'',sum:false,vs:'prev',det:false,bk:false},s);if(!s.yr)R.yr=String(new Date().getFullYear());if(s.q)setQ(s.q);R.w=false;if(location.hash!=='#/reports/center')location.hash='#/reports/center';else data.redraw();scrollTo(0,0)}
const shot=(s,i,cls)=>{const x=find(s.k);return x?`<button class="rcf" data-act="${cls}" data-v="${i}"><i>${x.i}</i><span><b>${esc(x.n)}${who(s)?' – '+esc(who(s)):''}</b><small>${esc(sSub(s))}</small></span></button>`:''};
const recent=()=>LS('j1.rrec',[]).filter(s=>find(s.k)&&(!s.pid||pn(s.pid))&&(!s.acct||an(s.acct)));
const ready=x=>!(x.o||'').includes('p')&&!(x.o||'').includes('a')||!!((x.o||'').includes('p')?R.pid:R.acct);
const keepRec=x=>{if(!ready(x))return;const s=state();put('j1.rrec',[s,...LS('j1.rrec',[]).filter(r=>!(r.k===s.k&&r.pid===s.pid&&r.acct===s.acct&&r.sup===s.sup))].slice(0,4))};
actions.rcFav=v=>open(favs()[+v]);actions.rcLast=v=>open(recent()[+v]);
actions.rcSave=async()=>{const s=state(),L=favs(),i=L.findIndex(f=>same(f,s));if(i>=0)L.splice(i,1);else L.unshift(s);await data.save('user',me().id,{rfav:JSON.stringify(L.slice(0,24))});toast(i>=0?T('انشال من المفضلة','Removed from favourites'):T('⭐ انحفظ بالمفضلة','⭐ Saved to favourites'))};
/* ---- فتح تقرير ---- */
actions.rpK=v=>{if(!v){R.k='';data.redraw();return scrollTo(0,0)}const x=find(v);if(!x)return;if(x.h&&!x.f){location.hash=x.h;return}if(x.f)return oldRep(x);
  if((v==='mfile'||v==='cmp'||v==='mega')&&!R.from)setQ('m');if(x.kind&&KINDS[x.kind].dates!=='date')setQ('');R.k=v;R.grp='';R.sum=false;R.w=false;data.redraw();scrollTo(0,0);setTimeout(()=>document.querySelector('.rpnav [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'}),60)};
/* تقارير الشاشات المقفولة: بنفتح الشاشة، وإذا مقفولة بنستنى لحد ما تنفتح */
function oldRep(x){if(location.hash!==x.h)location.hash=x.h;let n=0,said=false;const tick=()=>{if(location.hash!==x.h||n++>600)return;const pg=document.getElementById('lgpage'),lock=pg?.querySelector('.hlock');if(pg&&pg.children.length&&!lock&&document.getElementById('lgmodal')&&LA.repPrint){try{x.f()}catch(e){console.warn('rep',e);toast(T('التقرير ما انفتح','Could not open the report'))}return}
  if(lock&&!said){said=true;toast(T('🔒 افتح القسم، والتقرير بيطلع لحاله','🔒 Unlock the section and the report opens'))}setTimeout(tick,200)};setTimeout(tick,200)}
actions.openRep=v=>{const i=v.indexOf(':'),k=v.slice(0,i),id=v.slice(i+1);open({k,...(k==='acct'?{acct:id}:{pid:id})})};
actions.rpQuick=v=>{setQ(v);data.redraw()};
actions.rpClr=()=>{Object.assign(R,{acct:'',cty:'',pid:'',sup:'',stg:'',from:'',to:'',q:'',cur:'',grp:'',sum:false});data.redraw()};
changes.rcCur=i=>{R.cur=i.value;data.redraw()};changes.rcGrp=i=>{R.grp=i.value;if(!R.grp)R.sum=false;data.redraw()};changes.rcVs=i=>{R.vs=i.value;data.redraw()};
changes.rcChk=i=>{const k=i.dataset.k;if(k==='faces')localStorage.setItem('j1.rfaces',i.checked?'1':'0');else R[k]=i.checked;data.redraw()};
changes.rcHide=i=>{const L=new Set(HIDE[R.k]||[]);i.checked?L.delete(i.value):L.add(i.value);HIDE={...HIDE,[R.k]:[...L]};if(!L.size)delete HIDE[R.k];put('j1.rhide',HIDE);data.redraw()};
actions.rcW=()=>{R.w=!R.w;data.redraw()};
HOOK.full=r=>`<div class="row start np"><button class="btn" data-act="openRep" data-v="full:${esc(r.id)}">📋 ${T('كشفه الكامل','Full report')}</button></div>`;
/* ---- الفلتر ---- */
const WIDE=new Set(['rpAcct','rpPid','rbSup']),sel=(l,ch,o)=>`<label class="fld ${WIDE.has(ch)?'fw':''}"><span>${l}</span><select data-change="${ch}" ${ch==='rpAcct'?'dir="auto"':''}>${o}</select></label>`,opt=(v,n,on)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(n)}</option>`;
/* القائمة العادية: اللي إلهم شغل بس. كشف المتعامل = إله حركات، والكشف الكامل = عايش وإله أي سجل */
function busy(x){if(x.k==='ten')return tenIds();if(x.k==='cxr')return extIds();if(x.ttl)return new Set([...conIds(),...live('person').filter(p=>isWorker(p.id)).map(p=>p.id)]);const S=new Set();if(x.k==='party'){for(const r of live('tx'))for(const f of ['person','who','via','mem'])if(r[f])S.add(r[f]);return S}
  for(const k in KINDS){if(!KINDS[k].sections||['person','marriage','heir','lgcy'].includes(k))continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='person').map(f=>f[0]);if(F.length)for(const r of live(k))for(const f of F)if(r[f])S.add(r[f])}
  for(const p of live('person'))if(isDead(p))S.delete(p.id);return S}
const allChk=n=>`<label class="chk"><input type="checkbox" data-change="rcChk" data-k="all" ${R.all?'checked':''}> 👥 ${T('كل الأشخاص مع المتوفين','Everyone, including the deceased')}${n?` (${n})`:''}</label>`;
function pGroups(x){const B=R.all?null:busy(x),O=fieldsOf('person').roles.o,U=new Set(),P=live('person').filter(p=>p.id===R.pid||!p._arc&&(!B||B.has(p.id))).sort(byT('person')),out=[];for(const [k,n] of O){const L=P.filter(p=>!U.has(p.id)&&!isOrg(p)&&p.roles?.includes(k));L.forEach(p=>U.add(p.id));if(L.length)out.push([pick(n),L])}const r=P.filter(p=>!U.has(p.id)&&!isOrg(p));if(r.length)out.push([T('بدون صفة','No role'),r]);for(const k of ['org','svc','am']){const L=P.filter(p=>tpOf(p)===k);if(L.length)out.push([TP[k][0]+' '+T(...TP[k][2]),L])}
  return out.map(([g,L])=>`<optgroup label="${esc(g)} (${L.length})">${L.map(p=>opt(p.id,titleOf('person',p),p.id===R.pid)).join('')}</optgroup>`).join('')}
/* الحسابات: كل دولة لحالها، وجوّاها الحسابات بعدها البطاقات بعدها الكاش */
const ccN=c=>c?flag(c)+({AE:T('الإمارات','UAE')}[c]||new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c)):T('بلا دولة','No country'),ACK=[['bank','🏦',['حسابات','Accounts']],['card','💳',['بطاقات','Cards']],['cash','💵',['كاش وغيره','Cash & other']]],ack=a=>a.type==='card'?'card':a.type==='bank'||!a.type?'bank':'cash';
const ccsOf=()=>{const L=live('acct').filter(a=>!a._arc);return [...countries().filter(c=>L.some(a=>a.country===c)),...(L.some(a=>!a.country)?['-']:[])]};
function aGroups(on,cc){const L=live('acct').filter(a=>!a._arc||a.id===on).sort(byT('acct')),C=[...new Set([...ccsOf(),...L.map(a=>a.country||'-')])].filter(c=>!cc||c===cc);
  return C.flatMap(c=>ACK.map(([k,i,n])=>{const M=L.filter(a=>(a.country||'-')===c&&ack(a)===k);return M.length?`<optgroup label="${esc(ccN(c==='-'?'':c))} · ${i} ${esc(T(...n))} (${M.length})">${M.map(a=>opt(a.id,an(a.id)+' · '+(a.coin||''),a.id===on)).join('')}</optgroup>`:''})).join('')}
const ccBtns=()=>{const C=ccsOf();return C.length<2?'':`<span class="qbtns rpcc" role="group" aria-label="${T('الدولة','Country')}">${[['',T('🌍 كل الدول','🌍 All')],...C.map(c=>[c,ccN(c==='-'?'':c)])].map(([c,n])=>`<button class="btn sm ${c===R.cty?'p':''}" data-act="rpCty" data-v="${esc(c)}" aria-pressed="${c===R.cty}">${esc(n)}</button>`).join('')}</span>`};
actions.rpCty=c=>{R.cty=c;const a=data.get('acct',R.acct);if(a&&c&&(a.country||'-')!==c)R.acct='';data.redraw()};
function opts(x,ctl,cols,S,grps){
  const o=x.o||'',q=curQ(),coins=[...new Set([...live('tx').map(t=>t.amount?.c),...live('acct').map(a=>a.coin)])].filter(Boolean).sort(),fv=favs().some(f=>same(f,state())),H=new Set(HIDE[R.k]||[]),chk=(k,l,on)=>`<label class="chk"><input type="checkbox" data-change="rcChk" data-k="${k}" ${on?'checked':''}> ${l}</label>`,hid=(v,l)=>`<label class="chk"><input type="checkbox" data-change="rcHide" value="${esc(v)}" ${H.has(v)?'':'checked'}> ${l}</label>`;
  const yrs=[...new Set([...live('tx').map(t=>t.date?.slice(0,4)),R.yr])].filter(Boolean).sort().reverse(),D=(k,l,v)=>`<label class="fld fd"><span>${l}</span><input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${v?esc(dateText(v)):''}" data-change="${k}"></label>`;
  return `<div class="rpbar">${o.includes('a')?ccBtns()+sel(T('الحساب','Account'),'rpAcct',opt('','—')+aGroups(R.acct,R.cty)):''}${o.includes('p')?sel(T('الشخص أو الجهة','Person or organisation'),'rpPid',opt('','—')+pGroups(x)):''}${o.includes('p')||x.k==='ppl'||x.kind==='person'?allChk(live('person').filter(p=>!p._arc).length):''}
   ${o.includes('s')?sel(T('المعلم أو المورّد','Contractor or supplier'),'rbSup',opt('',T('الكل','All'))+buildPeople().map(p=>opt(p.id,titleOf('person',p),p.id===R.sup)).join(''))+sel(T('المرحلة','Stage'),'rbStg',opt('',T('كل المراحل','All stages'))+live('stage').map(s=>opt(s.id,s.name||'?',s.id===R.stg)).join(''))+(R.sup&&live('mat').some(r=>r.who===R.sup&&r.items)?`<label class="chk"><input type="checkbox" data-change="rcChk" data-k="det" ${R.det?'checked':''}> 🧾 ${T('تفصيلي: أصناف كل فاتورة','Detailed: items of every invoice')}</label>`:'')+(R.sup&&live('mat').some(r=>r.who===R.sup)&&live('cost').some(r=>r.who===R.sup)?`<label class="chk"><input type="checkbox" data-change="rcChk" data-k="bk" ${R.bk?'checked':''}> 💵 ${T('قارن مع مصاريفي (للمراجعة)','Compare with my costs (for checking)')}</label>`:''):''}
   ${o.includes('c')&&coins.length>1?sel(T('العملة','Currency'),'rcCur',opt('',T('كل العملات','All'))+coins.map(c=>opt(c,c,c===R.cur)).join('')):''}${o.includes('v')?sel(T('قارنها مع','Compare with'),'rcVs',opt('prev',T('الفترة اللي قبلها','Previous period'),R.vs==='prev')+opt('ly',T('نفس الفترة السنة الماضية','Same period last year'),R.vs==='ly')):''}
   ${grps.length?sel(T('تجميع حسب','Group by'),'rcGrp',opt('',T('بدون','None'))+grps.map(([v,l])=>opt(v,l,v===R.grp)).join('')):''}
   ${o.includes('d')?`${D('rpFrom',T('من','From'),R.from)}${D('rpTo',T('إلى','To'),R.to)}<span class="qbtns">${QS().map(([v,n])=>`<button class="btn sm ${q===v?'p':''}" data-act="rpQuick" data-v="${v}">${esc(n)}</button>`).join('')}</span>`:''}${o.includes('y')?`<span class="qbtns">${yrs.map(y=>`<button class="btn sm ${y===R.yr?'p':''}" data-act="rpYr" data-v="${y}">${y}</button>`).join('')}</span>`:''}</div>${ctl}
   <div class="rpact"><button class="btn" data-act="rcW" aria-expanded="${R.w}">⚙️ ${T('شو يطلع','What to show')}${H.size?` (−${H.size})`:''}</button><button class="btn" data-act="rcSave" aria-pressed="${fv}">${fv?'⭐ '+T('محفوظ','Saved'):'☆ '+T('احفظه','Save it')}</button><button class="btn ${R.acct||R.cty||R.pid||R.sup||R.stg||R.from||R.to||R.cur||R.grp?'hot':''}" data-act="rpClr">🧹 ${T('امسح الفلتر','Clear')}</button><button class="btn" data-act="rpCsv">⬇ Excel</button><button class="btn p" data-act="rpPrint">🖨 ${T('طباعة أو PDF','Print or PDF')}</button></div>
   ${R.w?`<div class="rcw">${S.length?`<fieldset><legend>${T('الأقسام','Sections')}</legend>${S.map(s=>hid('§'+s[0],s[1])).join('')}</fieldset>`:''}${cols.length>1?`<fieldset><legend>${T('الأعمدة','Columns')}</legend>${cols.map(c=>hid(c,esc(c))).join('')}</fieldset>`:''}<fieldset><legend>${T('الشكل','Layout')}</legend>${chk('sum',T('المجاميع بس (بلا تفصيل)','Totals only'),R.sum)}${chk('faces','👤 '+T('صور الأشخاص','Faces'),localStorage.getItem('j1.rfaces')!=='0')}${chk('land',T('ورقة بالعرض','Landscape'),R.land)}<label class="chk"><input type="checkbox" data-change="rpSig2" ${R.sig2?'checked':''}> ✍️ ${T('توقيع طرف ثاني','Second party')}</label></fieldset></div>`:''}`}
/* ---- الجسم: إخفاء الأعمدة والمجاميع بيشتغل على أي جدول ---- */
const thName=h=>h.textContent.replace(/\s+/g,' ').trim();
function shape(b){const H=new Set(HIDE[R.k]||[]),cols=[];for(const tb of b.querySelectorAll('table')){const h=tb.tHead?.rows[0];if(!h)continue;const N=[...h.cells].map(thName);N.forEach((n,i)=>{if(i&&n&&!/^[\d#%]+$/.test(n)&&!cols.includes(n))cols.push(n)});
    const off=N.map((n,i)=>i&&H.has(n)?i:-1).filter(i=>i>=0);if(off.length)for(const r of tb.rows){let p=0;for(const c of [...r.cells]){const s=c.colSpan,k=off.filter(i=>i>=p&&i<p+s).length;p+=s;if(k>=s)c.remove();else if(k)c.colSpan=s-k}}
    if(R.sum&&!R.grp&&tb.tFoot&&tb.tBodies[0]?.rows.length>1)tb.tBodies[0].replaceChildren()}return cols}
function embed(html){const d=document.createElement('div');d.innerHTML=html;const ctl=[...d.children].filter(x=>x.matches('.panel.np,.seg.np')).map(x=>x.outerHTML).join(''),c=clean(d),p=c.querySelector('.paper');p?.querySelector('.hd')?.remove();return {ctl,html:`<div class="pgc">${p?p.innerHTML:c.innerHTML}</div>`}}
function bodyOf(x,only){
  let html='',ctl='',S=[],grps=[];const o=x.o||'';
  const hk=heldRep(x);if(hk)html=`<p class="rcp">🔒 ${T('هالقسم مقفول برقم سري.','This section has a PIN.')} <a href="#/${hk}">${T('افتحه','Open it')}</a></p>`;
  else if(o.includes('p')&&!R.pid)html=x.none?x.none():x.k==='party'?BODY.party():`<p class="rcp">👆 ${T('اختار الشخص من فوق.','Pick a person above.')}</p>`;
  else if(x.kind){const K=KINDS[x.kind];if(heldLock(x.kind))html=`<p class="rcp">🔒 ${T('هالقسم مقفول.','This section is locked.')} <a href="${K.home}">${T('افتحه','Open it')}</a></p>`;else{const dt=K.dates,L=live(x.kind).filter(r=>!r._arc&&(!only||only(r))&&(x.kind!=='person'||R.all||!isDead(r))&&(!K.only||K.only(r))&&(!dt||(!R.from&&!R.to)||(r[dt]&&inRange(r[dt])))).sort((a,b)=>dt?String(a[dt]||'').localeCompare(String(b[dt]||'')):titleOf(x.kind,a).localeCompare(titleOf(x.kind,b),'ar'));grps=groupsOf(x.kind,L);html=L.length?listHtml(x.kind,L,{grp:grps.some(g=>g[0]===R.grp)?R.grp:'',sum:R.sum},grps):NONE()}}
  else if(x.s){S=x.s();html=secs(S,x.k)}else if(x.e){const e=embed(x.e());html=e.html;ctl=e.ctl}else html=x.f0?x.f0():x.k==='cmp'?cmp():BODY[x.k]();
  return {html,ctl,S,grps}}
function view(x){
  const o=x.o||'';let {html,ctl,S,grps}=bodyOf(x);if(x.k==='mega')ctl=megaCtl();
  const d=document.createElement('div');d.innerHTML=html;const cols=shape(d),H=o.includes('p')&&R.pid,per=o.includes('d')?perTxt():o.includes('y')?R.yr:dateText(today()),sub=[o.includes('c')&&R.cur,o.includes('s')&&[R.sup&&pn(R.sup),R.stg&&data.get('stage',R.stg)?.name].filter(Boolean).join(' · '),o.includes('a')&&an(R.acct),per].filter(Boolean).join(' · '),
   ttl=H&&x.ttl?x.ttl(R.pid):H&&x.k==='full'&&isWorker(R.pid)?conTitle(R.pid,hasDeal(R.pid)):x.n+(H?' – '+pn(R.pid):o.includes('a')&&R.acct?' – '+an(R.acct):''),n=new Date(),p=v=>String(v).padStart(2,'0');keepRec(x);
  const art=document.createElement('div');art.innerHTML=`<article class="paper ${R.land?'land':''}" id="paper" data-rk="${esc(x.k)}" data-title="${esc(ttl)}"><div class="hd"><div><h1></h1><div><b>${x.i} ${esc(ttl)}</b></div><div>${esc(sub)}</div></div><div>${T('تاريخ الطباعة','Printed')}: <span dir="ltr">${p(n.getDate())}/${p(n.getMonth()+1)}/${n.getFullYear()}</span></div></div>${d.innerHTML}${R.sig2?`<div class="sig"><div>${T('توقيع الطرف الثاني','Second party')}</div><div>${T('التاريخ','Date')}</div></div>`:''}</article>`;
  try{hooks.faces(art,localStorage.getItem('j1.rfaces')!=='0')}catch(e){console.warn('faces',e)}
  return {o:opts(x,ctl,cols,S,grps),p:art.innerHTML}}
/* ---- البحث ---- */
function results(q){const w=norm(q);if(w.length<2)return '';const has=s=>norm(s||'').includes(w),L=[];for(const x of ALL())if(has(x.n)||has(x.d))L.push(`<button class="rcf" data-act="rpK" data-v="${esc(x.k)}"><i>${x.i}</i><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></button>`);
  for(const p of live('person').filter(p=>has(titleOf('person',p))||has(p.nick)||has(p.en)).sort(byT('person')).slice(0,12))L.push(`<button class="rcf" data-act="openRep" data-v="full:${esc(p.id)}"><i>📋</i><span><b>${esc(titleOf('person',p))}</b><small>${T('كشفه الكامل','Full report')}</small></span></button>`);
  for(const a of live('acct').filter(a=>!a._arc&&(has(an(a.id))||has(a.bank))).slice(0,10))L.push(`<button class="rcf" data-act="openRep" data-v="acct:${esc(a.id)}"><i>🧾</i><span><b>${esc(an(a.id))}</b><small>${T('كشف حساب','Account statement')}</small></span></button>`);
  return L.length?`<div class="rcfs">${L.join('')}</div>`:`<p class="mut">${T('ما لقيت شي بهالاسم.','Nothing found.')}</p>`}
document.addEventListener('input',e=>{if(e.target.id!=='rcq')return;const r=$('#rcres');r.innerHTML=results(e.target.value);$('#rchome').hidden=!!r.innerHTML});
export function reportsBody(){
  const x=R.k&&find(R.k);if(!x){const F=favs(),C=recent();
    return `${quickHead()}<section class="panel np rcs"><input type="search" id="rcq" autocomplete="off" placeholder="${T('اكتب اسم تقرير أو شخص أو حساب…','Type a report, person or account…')}" aria-label="${T('بحث بالتقارير','Search reports')}"><div id="rcres" role="status"></div><div class="row start rcq"><a class="btn" href="#/reports/stats">📊 ${T('الإحصائيات','Statistics')}</a><a class="btn" href="#/reports/month">🗓 ${T('روتين الشهر','Month routine')}</a><a class="btn" href="#/reports/checks">🔎 ${T('النواقص والتكرار','Gaps & duplicates')}</a><button class="btn p" data-act="rpK" data-v="mega">📚 ${T('التقرير الشامل','Combined report')}</button></div></section><div id="rchome">
    ${F.length?`<section class="panel"><h2>⭐ ${T('المفضلة','Favourites')}</h2><div class="rcfs">${F.map((s,i)=>shot(s,i,'rcFav')).join('')}</div></section>`:''}${C.length?`<section class="panel"><h2>🕘 ${T('آخر تقارير فتحتها','Recent reports')}</h2><div class="rcfs">${C.map((s,i)=>shot(s,i,'rcLast')).join('')}</div></section>`:''}
    <div class="rcg">${CAT().map(([i,n,L])=>`<section class="panel"><h2>${i} ${esc(n)}</h2><div class="rcl">${L.map(x=>`<button data-act="rpK" data-v="${esc(x.k)}"><i>${x.i}</i><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></button>`).join('')}</div></section>`).join('')}</div></div>`}
  const v=view(x),nav=`<aside class="rpnav np"><button data-act="rpK" data-v="">↩ ${T('كل التقارير','All reports')}</button>${CAT().map(([i,n,L])=>{const on=L.some(y=>y.k===x.k);return on?`<div class="rpg"><small>${i} ${esc(n)}</small>${L.filter(y=>!y.h).map(y=>`<button data-act="rpK" data-v="${esc(y.k)}" aria-pressed="${y.k===x.k}">${y.i} ${esc(y.n)}</button>`).join('')}</div>`:''}).join('')}</aside>`;
  return `<div class="rpl">${nav}<div class="rpmain"><section class="panel np rpopts">${v.o}</section>${v.p}</div></div>`}
