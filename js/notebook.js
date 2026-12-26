/* المفكرة اليومية: ورقة لكل يوم بتنحفظ لحالها، تقويم، تذكيرات، وتقرير شهر أو سنة.
   ورقة اليوم = مذكرة عادية رقمها day-<التاريخ>، فبتضل بالبحث والقائمة والمزامنة مثل الباقي */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {dateText} from './fields.js';
import {prefs} from './prefs.js';
import {isOpen} from './vault.js';
import {openRep} from './repwin.js';
import {addTo,clip} from './attach.js';
import {gallery,paintThumbs} from './viewer.js';
import {$,esc,actions,forms,changes,toast,pDate,viewOf} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,H=KINDS.note.home,ISO=/^\d{4}-\d{2}-\d{2}$/;
const loc=()=>prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn';
const fmtD=(d,o,l=loc())=>new Intl.DateTimeFormat(l,{timeZone:'UTC',...o}).format(new Date(d+'T12:00:00Z'));
const add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const addM=(m,n)=>{const [y,x]=m.split('-').map(Number);return new Date(Date.UTC(y,x-1+n,1)).toISOString().slice(0,7)};
const notes=()=>data.list('note').filter(r=>!r._arc&&!r._del),pid=d=>'day-'+d,isPage=r=>r.id.startsWith('day-');
const filesOf=d=>{const r=data.get('note',pid(d));return r&&!r._del?r.files||[]:[]};
const bodyOf=d=>{const r=data.get('note',pid(d));return r&&!r._del?r.body||'':''};
let TB='rem',DAY='',M='',last='',timer=0,rep={y:'',m:''};
/* بالموبايل: قسم واحد بكل مرة (الورقة، التقويم، المرفقات…) بدل صفحة طويلة. MB = القسم المفتوح */
let MB='page';const mq=matchMedia('(max-width:900px)'),mob=()=>mq.matches;
viewOf(()=>[TB,DAY,M,MB],v=>{[TB,DAY,M]=v;MB=v[3]||'page'});
/* الورقة بالموبايل بتطول مع الكتابة، فالنزول لآخرها بتمرير الصفحة العادي */
const GROW=!CSS.supports('field-sizing','content');
function grow(){const e=$('#nbt');if(!e||!GROW)return;if(!mob()){e.style.height='';return}const y=scrollY;e.style.height='auto';e.style.height=e.scrollHeight+4+'px';scrollTo(0,y)}
/* ---- الحفظ التلقائي ---- */
let chain=Promise.resolve();
function flush(){clearTimeout(timer);const e=$('#nbt');if(!e||!isOpen())return chain;const d=e.dataset.d,v=e.value;if(v===last)return chain;
  const was=last;last=v;const t=v.trim();
  chain=chain.then(()=>data.save('note',pid(d),t||filesOf(d).length?{title:(t.split('\n')[0].trim()||dateText(d)).slice(0,90),date:d,body:v,_del:false}:{_del:true}))
    .then(()=>{const s=$('#nbs');if(s)s.textContent=T('✔ محفوظ','✔ Saved');const c=$('#nbcal');if(c)c.innerHTML=cal()})
    .catch(x=>{console.error(x);if(last===v)last=was;const s=$('#nbs');if(s)s.textContent=T('⚠ ما انحفظت، جرّب مرة ثانية','⚠ Not saved, try again')});
  return chain}
document.addEventListener('input',e=>{if(e.target.id!=='nbt')return;grow();const s=$('#nbs');if(s)s.textContent='…';clearTimeout(timer);timer=setTimeout(flush,700)});
document.addEventListener('focusout',e=>{if(e.target.id==='nbt')flush()});
addEventListener('hashchange',()=>{flush()},true);addEventListener('pagehide',()=>{flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
/* ---- التقويم والتذكيرات ---- */
function cal(){const R=notes(),N=new Set(R.filter(r=>r.date&&!r.remind).map(r=>r.date)),A=new Map();for(const r of R)if(r.remind&&r.due)A.set(r.due,A.get(r.due)||!r.done);
  const f=M+'-01',s=add(f,-new Date(f+'T12:00:00Z').getUTCDay()),D=[...Array(42)].map((_,i)=>add(s,i)),n=D[35].slice(0,7)===M?42:35;
  return `<div class="nbch"><button class="ib" data-act="nbM" data-v="-1" aria-label="${T('الشهر اللي قبل','Previous month')}">${T('›','‹')}</button><b>${esc(fmtD(f,{month:'long',year:'numeric'}))}</b><button class="ib" data-act="nbM" data-v="1" aria-label="${T('الشهر اللي بعد','Next month')}">${T('‹','›')}</button></div>
   <div class="nbc">${D.slice(0,7).map(d=>`<span>${esc(fmtD(d,{weekday:'narrow'}))}</span>`).join('')}${D.slice(0,n).map(d=>`<a href="${H}/day/${d}" class="${d.slice(0,7)!==M?'out ':''}${d===today()?'td':''}" ${d===DAY?'aria-current="date"':''} aria-label="${dateText(d)}${N.has(d)?T('، فيه ملاحظة',', has a note'):''}${A.has(d)?T('، فيه تذكير',', has a reminder'):''}">${+d.slice(8)}<i>${N.has(d)?'<u class="n"></u>':''}${A.has(d)?`<u class="${A.get(d)?'r':'d'}"></u>`:''}</i></a>`).join('')}</div>
   <p class="mut nblg"><u class="n"></u> ${T('ملاحظة','Note')} <u class="r"></u> ${T('تذكير','Reminder')}</p>`}
const remRow=r=>`<li class="${r.done?'dn':''}"><a href="${H}/${esc(r.id)}"><b>${esc(r.title||'?')}</b><small>📅 ${esc(dateText(r.due))}${r.time?' · 🕒 '+esc(r.time):''}${+r.bef?' · 🔔 '+T(`قبل ${r.bef} يوم`,`${r.bef} day(s) before`):''}</small></a>${clip('note',r)}${r.done?'✅':`<button class="btn sm" data-act="nbDone" data-v="${esc(r.id)}">✓ ${T('تم','Done')}</button>`}</li>`;
/* مرفقات اليوم: قد ما بدك صور وملفات، عرض مباشر */
const atts=()=>{const L=filesOf(DAY);return `<h3>📎 ${T('مرفقات هاليوم','Files of the day')}${L.length?` (${L.length})`:''}</h3><div class="row start"><label class="btn p">⬆ ${T('ارفع','Upload')}<input type="file" multiple class="vh" data-change="nbUp"></label><button class="btn" data-act="nbPaste">📋 ${T('الصق صورة','Paste image')}</button><label class="btn cam">📷 ${T('صوّر','Camera')}<input type="file" accept="image/*" capture="environment" class="vh" data-change="nbUp"></label>${L.length?`<button class="btn" data-act="aMenu" data-v="note/${pid(DAY)}">✏️ ${T('رتّب أو احذف','Manage')}</button>`:''}</div><p class="fprog" id="nbup" role="status"></p>${L.length?gallery(L,'note/'+pid(DAY)+'/files'):`<p class="mut">${T('ما في مرفقات. بتقدر ترفع أكثر من ملف مع بعض.','No files yet. You can pick several at once.')}</p>`}`};
const refresh=()=>{const a=$('#nbatt');if(!a)return;a.innerHTML=atts();const n=filesOf(DAY).length;for(const e of document.querySelectorAll('[data-nbn]'))e.textContent=n||'';$('#nbcal').innerHTML=cal();paintThumbs()};
changes.nbUp=async i=>{const d=DAY,L=[...i.files];i.value='';if(!L.length)return;await flush();const r=data.get('note',pid(d));if(!r||r._del)await data.save('note',pid(d),{title:dateText(d),date:d,body:'',files:[],_del:false});
  const p=$('#nbup');if(p)p.textContent=T('عم برفع…','Uploading…');const x=await addTo('note',pid(d),L);if(DAY===d)refresh();toast(x.bad.length?T('ما زبط: ','Failed: ')+x.bad.join('، '):T(`✓ انرفع ${x.n}`,`✓ Added ${x.n}`))};
$('#dlg').addEventListener('close',()=>{if($('#nbatt'))refresh()});
/* لصق صورة منسوخة: من الزر، أو Ctrl+V وإنت بالمفكرة. النص المنسوخ بيضل ينلصق عادي */
const putPics=async L=>{if(!mob())actions.nbTab('att');await changes.nbUp({files:L,value:''})};
actions.nbPaste=async()=>{let L=[];try{for(const c of await navigator.clipboard.read()){const y=c.types.find(x=>x.startsWith('image/'));if(y)L.push(new File([await c.getType(y)],`${T('صورة','image')}-${L.length+1}.${y.slice(6).split('+')[0]}`,{type:y}))}}
  catch{return toast(mob()?T('المتصفح ما سمح باللصق. اسمح لما يسألك، أو استعمل «ارفع».','The browser did not allow pasting. Allow it, or use Upload.'):T('المتصفح ما سمح. جرّب Ctrl+V.','The browser did not allow it. Try Ctrl+V.'))}
  return L.length?putPics(L):toast(T('ما في صورة منسوخة. انسخ الصورة أول.','No copied picture. Copy one first.'))};
document.addEventListener('paste',e=>{const F=[...e.clipboardData?.files||[]];if(!$('#nbatt')||!F.length||document.querySelector('dialog[open]')||e.clipboardData.getData('text/plain'))return;e.preventDefault();putPics(F)});
const TABS=()=>[['page','📝',T('الورقة','Page')],['cal','🗓',T('التقويم','Calendar')],['rem','⏰',T('تذكيرات','Reminders')],['att','📎',T('مرفقات','Files')],['up','📅',T('الجاية','Coming')],['rep','🖨',T('تقرير','Report')]];
const cur=k=>k===(mob()?MB:TB),two=k=>k==='page'||k==='cal';
function tabsOn(){const w=$('.nbw');if(!w)return;w.dataset.mb=MB;for(const b of document.querySelectorAll('.nbtb button'))b.setAttribute('aria-pressed',cur(b.dataset.v));for(const p of document.querySelectorAll('[data-nbp]'))p.hidden=p.dataset.nbp!==TB;grow()}
actions.nbTab=v=>{MB=v;if(!two(v))TB=v;tabsOn();if(v==='att')paintThumbs()};
mq.addEventListener('change',tabsOn);
/* كبسة على يوم بالتقويم بترجّع لورقته */
document.addEventListener('click',e=>{if(e.target.closest?.('#nbcal .nbc a'))actions.nbTab('page')});
export function notebookBody(d){
  d=ISO.test(d||'')&&!isNaN(Date.parse(d))?d:today();if(d!==DAY||!M)M=d.slice(0,7);if(d!==DAY)MB='page';requestAnimationFrame(grow);DAY=d;last=bodyOf(d);
  const R=notes(),same=R.filter(r=>r.date===d&&!isPage(r)),rem=R.filter(r=>r.remind&&r.due===d),up=R.filter(r=>r.remind&&!r.done&&r.due>=today()&&r.due!==d).sort((a,b)=>(a.due+(a.time||'')).localeCompare(b.due+(b.time||''))).slice(0,30);
  if(!rep.y)rep={y:today().slice(0,4),m:today().slice(5,7)};
  const Y=[...new Set([today().slice(0,4),rep.y,...R.map(r=>(r.date||'').slice(0,4)).filter(Boolean)])].sort().reverse();
  let hij='';try{hij=fmtD(d,{day:'numeric',month:'long',year:'numeric'},(prefs.lang==='en'?'en-GB':'ar-SA')+'-u-ca-islamic-umalqura-nu-latn')}catch{}
  const pn=k=>`data-nbp="${k}" ${TB===k?'':'hidden'}`;
  return `<div class="nbtop np"><p class="lgsw seg np"><a href="${H}" aria-current="page">📒 ${T('المفكرة','Notebook')}</a><a href="${H}/list">☰ ${T('كل المذكرات','All notes')} (${R.length})</a></p>
  <div class="row start np nbh"><a class="btn" href="${H}/day/${add(d,-1)}" aria-label="${T('اليوم اللي قبل','Previous day')}">${T('→','←')}<span class="nbl"> ${T('اليوم اللي قبل','Previous day')}</span></a><a class="btn p" href="${H}/day/${today()}">${T('اليوم','Today')}</a><a class="btn" href="${H}/day/${add(d,1)}" aria-label="${T('اليوم اللي بعد','Next day')}"><span class="nbl">${T('اليوم اللي بعد','Next day')} </span>${T('←','→')}</a><input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${dateText(d)}" data-change="nbGo" aria-label="${T('روح ليوم','Go to day')}"><button class="btn" data-act="nbShow" aria-label="${T('اعرض أو اطبع','View or print')}">🖨<span class="nbl"> ${T('اعرض أو اطبع','View or print')}</span></button></div></div>
  <div class="nbw" data-mb="${MB}"><div><div class="nbp"><div class="nbt"><div><b>${esc(fmtD(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}${d===today()?` <em>${T('اليوم','Today')}</em>`:''}</b><small>${esc(hij)}</small></div><span><span id="nbs" class="mut" role="status"></span> <button class="nbclip np" data-act="nbPaste" title="${T('الصق صورة منسوخة','Paste a copied picture')}" aria-label="${T('الصق صورة منسوخة','Paste a copied picture')}">📋</button> <button class="nbclip np" data-act="nbTab" data-v="att" aria-label="${T('مرفقات هاليوم','Files of the day')}">📎 <b data-nbn>${filesOf(d).length||''}</b></button></span></div>
    <textarea id="nbt" data-d="${d}" dir="auto" aria-label="${T('ورقة اليوم','Page of the day')}" placeholder="${T('اكتب ملاحظاتك لهاليوم… بتنحفظ لحالها','Write for this day… it saves itself')}">${esc(last)}</textarea></div>
    ${same.length?`<section class="panel"><h3>📌 ${T('مذكرات ثانية بهاليوم','Other notes on this day')}</h3><ul class="plain mml">${same.map(r=>`<li><a href="${H}/${esc(r.id)}"><b>${esc(r.title||'?')}</b>${r.body?`<small>${esc(r.body.slice(0,160))}</small>`:''}</a>${clip('note',r)}</li>`).join('')}</ul></section>`:''}</div>
   <div class="nbside"><section class="panel" id="nbcal">${cal()}</section>
    <div class="seg nbtb np">${TABS().map(([k,i,l])=>`<button class="${two(k)?'nbm':''}" data-act="nbTab" data-v="${k}" aria-pressed="${cur(k)}" title="${l}">${i} <span>${l}</span></button>`).join('')}</div>
    <section class="panel" id="nbatt" ${pn('att')}>${atts()}</section>
    <section class="panel" ${pn('rem')}><h3>⏰ ${T('تذكيرات هاليوم','Reminders this day')}</h3>${rem.length?`<ul class="plain nbr">${rem.map(remRow).join('')}</ul>`:`<p class="mut">${T('ما في تذكيرات على هاليوم','No reminders on this day')}</p>`}
     <form data-form="nbRem" novalidate class="nbf"><input id="nbrT" maxlength="120" dir="auto" placeholder="${T('بشو أذكّرك؟','Remind you of what?')}" aria-label="${T('بشو أذكّرك؟','Remind you of what?')}"><div><input id="nbrD" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${dateText(d)}" aria-label="${T('يوم الموعد','Date')}"><input id="nbrH" type="time" aria-label="${T('الساعة','Time')}"></div>
      <select id="nbrB" aria-label="${T('متى أنبّهك؟','When to alert?')}"><option value="">🔔 ${T('نبّهني بنفس اليوم','Alert on the day')}</option>${[1,3,7,14,30].map(n=>`<option value="${n}">🔔 ${T(`نبّهني قبل ${n} يوم`,`Alert ${n} day(s) before`)}</option>`).join('')}</select><button class="btn p">➕ ${T('ضيف التذكير','Add reminder')}</button></form></section>
    <section class="panel" ${pn('up')}><h3>📅 ${T('التذكيرات الجاية','Coming up')}</h3>${up.length?`<ul class="plain nbr">${up.map(remRow).join('')}</ul>`:`<p class="mut">${T('ما في تذكيرات جاية','Nothing coming up')}</p>`}</section>
    <section class="panel np" ${pn('rep')}><h3>🖨 ${T('تقرير من تاريخ لتاريخ','Report between two dates')}</h3><div class="row start nbft"><label>${T('من','From')} <input id="nbRf" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy"></label><label>${T('إلى','To')} <input id="nbRt" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy"></label><button class="btn p" data-act="nbRange">👁 ${T('اعرض','View')}</button></div><h3>${T('أو شهر أو سنة','Or a month or year')}</h3><div class="row start"><select id="nbRm" data-change="nbRep" data-k="m" aria-label="${T('الشهر','Month')}"><option value="">${T('كل السنة','Whole year')}</option>${[...Array(12)].map((_,i)=>{const v=String(i+1).padStart(2,'0');return `<option value="${v}" ${rep.m===v?'selected':''}>${esc(fmtD('2026-'+v+'-01',{month:'long'}))}</option>`}).join('')}</select><select id="nbRy" data-change="nbRep" data-k="y" aria-label="${T('السنة','Year')}">${Y.map(y=>`<option ${y===rep.y?'selected':''}>${y}</option>`).join('')}</select><button class="btn p" data-act="nbPrint">🖨 ${T('اطلع التقرير','Open report')}</button></div></section></div></div>`}
actions.nbM=v=>{M=addM(M,+v);$('#nbcal').innerHTML=cal()};
changes.nbGo=i=>{const d=pDate(i.value);if(!d)return i.classList.add('bad');location.hash=H+'/day/'+d};
changes.nbRep=i=>{rep[i.dataset.k]=i.value};
/* التذكير المتكرر إله منطقه بزر «تم» الموجود أصلاً */
actions.nbDone=async v=>{await flush();await actions.rDone(v);data.redraw()};
forms.nbRem=async()=>{const ti=$('#nbrT').value.trim(),due=pDate($('#nbrD').value);if(!ti)return $('#nbrT').focus();if(!due)return $('#nbrD').classList.add('bad');
  const time=$('#nbrH').value,bef=$('#nbrB').value;await flush();await data.save('note',newId(),{title:ti,date:today(),remind:true,due,...(time?{time}:{}),...(bef?{bef}:{})});toast(T('✓ انضاف التذكير','✓ Reminder added'));data.redraw()};
/* ---- التقرير ---- */
const mEnd=m=>add(addM(m,1)+'-01',-1);
actions.nbPrint=()=>{const {y,m}=rep;return show(m?`${y}-${m}-01`:`${y}-01-01`,m?mEnd(y+'-'+m):`${y}-12-31`)};
/* الزر اللي فوق: شهر اليوم المفتوح، و«من» و«إلى» بيتغيّروا بشاشة العرض نفسها */
actions.nbShow=()=>show(DAY.slice(0,7)+'-01',mEnd(DAY.slice(0,7)));
actions.nbRange=()=>{const [f,t]=['nbRf','nbRt'].map(i=>{const e=$('#'+i),v=pDate(e.value);e.classList.toggle('bad',v===null);return v});if(f===null||t===null)return;if(!f&&!t)return $('#nbRf').focus();if(f&&t&&f>t)return toast(T('«من» لازم يكون قبل «إلى»','“From” must be before “To”'));return show(f,t)};
async function show(a,b){await flush();
  openRep({title:T('المفكرة','Notebook'),icon:'📒',dates:true,from:a,to:b,build:O=>{const at=r=>r.remind&&r.due?r.due:r.date||'',L=notes().filter(r=>{const d=at(r);return d&&(!O.from||d>=O.from)&&(!O.to||d<=O.to)}).sort((p,q)=>at(p).localeCompare(at(q)));
    const txt=r=>isPage(r)?r.body:[r.title,r.body].filter(Boolean).join('\n');
    return {html:L.length?`<div class="k"><div><small>${T('أيام مكتوبة','Days written')}</small><b>${new Set(L.filter(r=>!r.remind).map(at)).size}</b></div><div><small>${T('تذكيرات','Reminders')}</small><b>${L.filter(r=>r.remind).length}</b></div></div><table class="nbrep"><thead><tr><th>${T('اليوم','Day')}</th><th>${T('المكتوب','Text')}</th></tr></thead><tbody>${L.map(r=>`<tr><td>${esc(fmtD(at(r),{weekday:'long'}))}<br><bdi>${esc(dateText(at(r)))}</bdi></td><td>${r.remind?(r.done?'✅ ':'⏰ '):''}${esc(txt(r)||'').replace(/\n/g,'<br>')}${r.files?.length?`<br><small>📎 ${esc(r.files.map(f=>f.n||f.e||'').filter(Boolean).join(' · ')||r.files.length)}</small>`:''}</td></tr>`).join('')}</tbody></table>`:`<p class="none">${T('ما في شي مكتوب بهالفترة','Nothing written in this period')}</p>`}}})}
/* ---- تنبيه بالوقت والموقع مفتوح: رنّة ورسالة ---- */
const rang=new Set();
function beep(){try{const c=new AudioContext();[880,1175,1568].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,c.currentTime+i*.18);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+i*.18+.3);o.connect(g).connect(c.destination);o.start(c.currentTime+i*.18);o.stop(c.currentTime+i*.18+.32)});setTimeout(()=>c.close(),1500)}catch{}}
export function tick(now=new Date()){if(!isOpen()||!data.ready())return 0;const hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');let n=0;
  for(const r of notes())if(r.remind&&!r.done&&r.time&&r.due===today()&&r.time<=hm&&!rang.has(r.id+r.due+r.time)){rang.add(r.id+r.due+r.time);n++;toast('⏰ '+r.title+' · '+r.time)}
  if(n)beep();return n}
setInterval(tick,30000);
