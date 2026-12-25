/* سجل الوفيات على بيانات الأشخاص: بطاقات، كشف، صور، حسب السنة والعمر، فرز وبحث وإحصائية وتقرير */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,showField,isEmpty} from './fields.js';
import {face} from './people.js';
import {prefill} from './form.js';
import {openRep,kbox} from './repwin.js';
import {lgHas} from './lg.js';
import {S as LS,loadS} from './lg_shim.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,viewObj} from './ui.js';
import {paintThumbs} from './viewer.js';
const T=(a,e)=>prefs.lang==='en'?e:a,F=()=>fieldsOf('person'),name=p=>titleOf('person',p);
const BANDS=[[0,17,()=>T('أقل من 18','Under 18')],[18,39,()=>'18 – 39'],[40,59,()=>'40 – 59'],[60,74,()=>'60 – 74'],[75,89,()=>'75 – 89'],[90,200,()=>T('90 وأكثر','90 and over')]];
const U={v:localStorage.getItem('j1.dth.v')||'cards',s:localStorage.getItem('j1.dth.s')||'dod',q:'',f:{}};
viewObj(U,['v','s']);
export const dead=()=>data.list('person').filter(p=>!p._del&&!p._arc&&(p.dod||p.roles?.includes('dead')));
/* العمر: من التاريخ الكامل بالزبط، ومن سنة الميلاد بس تقريباً */
export function age(p){const d=p.dod;if(!d)return null;const y=p.dob?+p.dob.slice(0,4):+p.doby||0;if(!y)return null;let a=+d.slice(0,4)-y;if(p.dob&&d.slice(5)<p.dob.slice(5))a--;return a>=0&&a<130?a:null}
const band=p=>{const a=age(p);return a==null?'?':String(BANDS.findIndex(b=>a>=b[0]&&a<=b[1]))},rel=p=>isEmpty(p.rel)?'':showField(F().rel,p.rel);
const miss=p=>[[age(p)==null&&!p.dob&&!p.doby,T('الميلاد','Birth')],[!p.dod,T('تاريخ الوفاة','Date of death')],[!p.dcause,T('السبب','Cause')],[!p.dplace,T('مكان الوفاة','Place')]].filter(x=>x[0]).map(x=>x[1]);
const VW=()=>[['cards','🪪',T('بطاقات','Cards')],['table','📋',T('كشف','Table')],['photo','🖼',T('صور','Photos')],['year','📅',T('حسب السنة','By year')],['age','🎂',T('حسب العمر','By age')]];
const ST=()=>[['dod',T('الأحدث','Latest')],['old',T('الأقدم','Earliest')],['name',T('الاسم','Name')],['age',T('العمر','Age')]];
function list(){const w=norm(U.q),f=U.f;return dead().filter(p=>(!w||norm([name(p),p.nick,rel(p),p.dplace,p.dcause,p.burial,p.dod].filter(Boolean).join(' ')).includes(w))&&(!f.g||p.g===f.g)&&(!f.y||(p.dod||'').slice(0,4)===f.y)&&(!f.b||band(p)===f.b)&&(!f.c||(p.dcause||'')===f.c)&&(!f.miss||miss(p).length))
  .sort((a,b)=>U.s==='name'?name(a).localeCompare(name(b),prefs.lang):U.s==='age'?(age(b)??-1)-(age(a)??-1):U.s==='old'?(a.dod||'9').localeCompare(b.dod||'9'):(b.dod||'').localeCompare(a.dod||''))}
const stat=L=>{const A=L.map(age).filter(a=>a!=null);return {n:L.length,m:L.filter(p=>p.g==='m').length,f:L.filter(p=>p.g==='f').length,avg:A.length?Math.round(A.reduce((x,y)=>x+y,0)/A.length):null,max:A.length?Math.max(...A):null,min:A.length?Math.min(...A):null,k:A.length}};
const ago=p=>{if(!p.dod||p.dod>today())return '';const n=Math.floor((Date.parse(today())-Date.parse(p.dod))/864e5),y=Math.floor(n/365.25);return y?T(y===1?'قبل سنة':y===2?'قبل سنتين':y<11?`قبل ${y} سنين`:`قبل ${y} سنة`,`${y} y ago`):n>=30?T(`قبل ${Math.floor(n/30.44)} شهر`,`${Math.floor(n/30.44)} mo ago`):T(`قبل ${n} يوم`,`${n} d ago`)};
const born=p=>p.dob?dateText(p.dob):p.doby?String(p.doby):'؟',home=p=>`${KINDS.person.home}/${esc(p.id)}`,ageT=p=>{const a=age(p);return a==null?'':(p.dob?'':'≈ ')+a};
const card=p=>`<article class="dtc"><a href="${home(p)}">${face(p)}<span class="dtb"><b>${esc(name(p))}</b><small>${[rel(p),p.dcause].filter(Boolean).map(esc).join(' · ')}</small><small>👶 <bdi>${esc(born(p))}</bdi> · 🕊 <bdi>${p.dod?esc(dateText(p.dod)):'؟'}</bdi></small><small>${[p.dplace&&'📍 '+p.dplace,ago(p)].filter(Boolean).map(esc).join(' · ')}</small></span><span class="dta"><b>${ageT(p)||'؟'}</b><small>${T('سنة','yrs')}</small></span></a></article>`;
const heads=()=>[T('الاسم','Name'),T('صلة القرابة','Relation'),T('الميلاد','Born'),T('الوفاة','Died'),T('العمر','Age'),T('مكان الوفاة','Place'),T('السبب','Cause'),T('مكان الدفن','Burial')];
const tab=(L,ln)=>`<div class="tw"><table class="stmt"><thead><tr><th>#</th>${heads().map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${L.map((p,i)=>`<tr><td>${i+1}</td><td class="lwho">${ln?`<a href="${home(p)}">${face(p)}<b>${esc(name(p))}</b></a>`:esc(name(p))}</td><td>${esc(rel(p))}</td><td><bdi>${esc(born(p))}</bdi></td><td><bdi>${p.dod?esc(dateText(p.dod)):'—'}</bdi></td><td class="num">${ageT(p)}</td><td>${esc(p.dplace||'')}</td><td>${esc(p.dcause||'')}</td><td>${esc(p.burial||'')}</td></tr>`).join('')}</tbody></table></div>`;
function inner(){const L=list();if(!L.length)return `<p class="none">${T('ما في نتائج.','No results.')}</p>`;
  if(U.v==='table')return tab(L,1);
  if(U.v==='photo')return `<div class="dtp">${L.map(p=>`<a href="${home(p)}">${face(p)}<b>${esc(name(p))}</b><small>${[p.dod&&p.dod.slice(0,4),ageT(p)&&ageT(p)+' '+T('سنة','yrs')].filter(Boolean).join(' · ')}</small></a>`).join('')}</div>`;
  if(U.v==='cards')return `<div class="dtg">${L.map(card).join('')}</div>`;
  const G=new Map();for(const p of L){const k=U.v==='year'?(p.dod||'').slice(0,4):band(p);(G.get(k)||G.set(k,[]).get(k)).push(p)}
  return [...G].sort((a,b)=>U.v==='year'?b[0].localeCompare(a[0]):(b[0]==='?'?-1:+b[0])-(a[0]==='?'?-1:+a[0])).map(([k,A])=>{const s=stat(A);return `<details class="panel" open><summary><b>${!k||k==='?'?T('غير معروف','Unknown'):U.v==='year'?k:BANDS[+k][2]()}</b> (${A.length}) <small class="mut">${T('ذكور','Male')} ${s.m} · ${T('إناث','Female')} ${s.f}${s.avg!=null?` · ${T('متوسط العمر','Average age')} ${s.avg}`:''}</small></summary><div class="dtg">${A.map(card).join('')}</div></details>`}).join('')}
/* أسماء بالسجل القديم مش موجودة هون كمتوفين */
function lost(){if(!lgHas('mort'))return null;try{loadS();const D=dead(),O=new Set(D.flatMap(p=>[p.oid,...(p.oids||[])]).filter(Boolean)),N=new Set(D.map(p=>norm(name(p))));return (LS.mort||[]).filter(x=>x?.name&&!O.has('life:m:'+x.id)&&!N.has(norm(x.name))).length}catch{return null}}
export function deathsBody(){const A=dead(),L=list(),s=stat(L),f=U.f,y=today().slice(0,4),on=U.q||Object.values(f).some(Boolean),z=lost();
  const kp=(l,v,sub,a)=>a?`<button class="dtk" data-act="dthF" data-v="${a}" aria-pressed="${f[a.split(':')[0]]===a.split(':')[1]}"><small>${l}</small><b>${v}</b><small>${sub}</small></button>`:`<div class="dtk"><small>${l}</small><b>${v}</b><small>${sub}</small></div>`;
  const cnt=k=>{const M=new Map();for(const p of L){const v=k(p);if(v)M.set(v,(M.get(v)||0)+1)}return [...M]},bars=(h,k,R)=>{const mx=Math.max(1,...R.map(r=>r[2]));return R.length?`<div><h3>${h}</h3>${R.map(([v,l,n])=>`<button class="dtl" data-act="dthF" data-v="${k}:${esc(v)}" aria-pressed="${f[k]===v}"><span>${esc(l)}</span><progress max="${mx}" value="${n}" aria-hidden="true"></progress><b>${n}</b></button>`).join('')}</div>`:''};
  const bn=cnt(band),top=(M,n)=>M.sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,n])=>[k,k,n]);
  return `<section class="panel dth"><p class="dtt"><b>🕊 ${T('رحمهم الله','In loving memory')}</b></p><div class="dtks">${kp(T('العدد','Total'),s.n,on?T('حسب الفلتر','Filtered'):T('الكل','All'))}${kp(T('ذكور','Male'),s.m,'','g:m')}${kp(T('إناث','Female'),s.f,'','g:f')}${kp(T('متوسط العمر','Average age'),s.avg??'—',s.k?T(`من ${s.k} عمرهم معروف`,`of ${s.k} known`):'')}${kp(T('الأكبر / الأصغر','Oldest / youngest'),s.max==null?'—':s.max+' / '+s.min,'')}${kp(T('هالسنة','This year'),A.filter(p=>(p.dod||'').startsWith(y)).length,y,'y:'+y)}</div></section>
  ${z!=null?`<p class="info np">${z?`⚠️ ${T(`${z} اسم بالسجل القديم مش موجود هون كمتوفى (أو اسمه مكتوب بشكل ثاني).`,`${z} names in the old record are not here, or are spelled differently.`)} <a class="btn sm p" href="#/people/match">${T('راجعهم','Review')}</a>`:`✅ ${T('كل أسماء السجل القديم موجودة هون.','Every name in the old record is here.')}`} <a class="btn sm" href="#/people/deaths/old">📖 ${T('السجل القديم','Old record')}</a></p>`:''}
  <div class="row start np"><button class="btn p" data-act="dthNew">＋ ${T('إضافة وفاة','Add a death')}</button><button class="btn" data-act="dthRep">🖨 ${T('تقرير','Report')}</button><button class="btn" data-act="dthF" data-v="miss:1" aria-pressed="${!!f.miss}">⚠️ ${T('ناقص معلومات','Missing details')} (${A.filter(p=>miss(p).length).length})</button><input type="search" id="dthq" value="${esc(U.q)}" dir="auto" placeholder="${T('بحث بالاسم أو المكان أو السبب','Search name, place or cause')}" aria-label="${T('بحث','Search')}">${on?`<button class="btn hot" data-act="dthClr">🧹 ${T('امسح الفرز','Clear filters')}</button>`:''}</div>
  <div class="row start np"><span class="seg">${VW().map(([v,i,l])=>`<button data-act="dthV" data-v="${v}" aria-pressed="${U.v===v}">${i} ${l}</button>`).join('')}</span><span class="seg" role="group" aria-label="${T('الترتيب','Sort')}">${ST().map(([v,l])=>`<button data-act="dthS" data-v="${v}" aria-pressed="${U.s===v}">${l}</button>`).join('')}</span></div>
  ${A.length?`<details class="panel np" data-bx="dthst"><summary><b>📊 ${T('الإحصائية','Statistics')}</b> <small class="mut">${T('اكبس على أي سطر ليصير فلتر','Press a row to filter')}</small></summary><div class="dtst">${bars(T('الأعمار','Ages'),'b',[...BANDS.map((b,i)=>[String(i),b[2](),bn.find(x=>x[0]===String(i))?.[1]||0]),...(bn.some(x=>x[0]==='?')?[['?',T('غير معروف','Unknown'),bn.find(x=>x[0]==='?')[1]]]:[])])}${bars(T('السنوات','Years'),'y',cnt(p=>(p.dod||'').slice(0,4)).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,15).map(([k,n])=>[k,k,n]))}${bars(T('السبب','Cause'),'c',top(cnt(p=>p.dcause),10))}</div></details>`:''}
  <div id="dthl">${inner()}</div>`}
actions.dthV=v=>{U.v=v;localStorage.setItem('j1.dth.v',v);data.redraw()};
actions.dthS=v=>{U.s=v;localStorage.setItem('j1.dth.s',v);data.redraw()};
actions.dthF=v=>{const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);U.f[k]=U.f[k]===x?'':x;data.redraw()};
actions.dthClr=()=>{U.f={};U.q='';data.redraw()};
actions.dthNew=()=>prefill('person',{roles:['fam','dead']},'',location.hash);
actions.dthRep=()=>openRep({icon:'🕊',title:T('سجل الوفيات','Memorial record'),land:true,build:()=>{const L=list(),s=stat(L);return {html:kbox([[T('العدد','Total'),s.n],[T('ذكور','Male'),s.m],[T('إناث','Female'),s.f],[T('متوسط العمر','Average age'),s.avg??'—']])+tab(L)}}});
document.addEventListener('input',e=>{if(e.target.id!=='dthq')return;U.q=e.target.value;const d=$('#dthl');if(d){d.innerHTML=inner();paintThumbs()}});
