/* بداية نظيفة: بتفضّي الموقع الجديد قبل ما تستورد نسخة كاملة وحدة. نسخة احتياط أول، والفضا علامة حذف بس فبينفع الرجوع.
   بيضل: المستخدمين والأجهزة، القوائم (دول وعملات وبنود)، أسعار الصرف، الشعارات، والملفات المرفوعة (بترجع تنربط لحالها) */
import * as data from './data.js';
import * as dbx from './dbx.js';
import {KINDS} from './kinds.js';
import {pick,t} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,actions,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,KEEP=new Set(['user','dev','list','fx','logo']);
let busy='';
const kinds=()=>Object.keys(KINDS).filter(k=>!KEEP.has(k));
const all=()=>kinds().flatMap(k=>data.list(k).filter(r=>!(k==='lgcy'&&r.name==='files')).map(r=>[k,r]));
const gone=()=>kinds().flatMap(k=>data.deleted(k).filter(r=>r.wiped&&r.wiped!=='x').map(r=>[k,r]));
const main=()=>data.list('person').length+data.list('tx').length+data.list('acct').length;
export function freshBody(){
  const A=all(),G=gone(),C=new Map();for(const [k,r] of A){const x=C.get(k)||C.set(k,{n:0,own:0}).get(k);x.n++;if(!r.oid)x.own++}
  const L=[...C].filter(([k])=>k!=='lgcy'&&KINDS[k].one).sort((a,b)=>b[1].n-a[1].n),word=T('نظّف','CLEAN');
  return {live:true,html:`${busy?`<section class="panel"><p role="status">⏳ ${esc(busy)}</p></section>`:''}
  ${G.length?`<section class="panel"><h2>↩ ${T('الموقع تفضّى','Site emptied')}</h2><p>${T(`${G.length} سجل محفوظين على جنب.`,`${G.length} records set aside.`)} ${main()?T('في بيانات جديدة هلأ، فالرجوع مسكّر حتى ما يتكرر كل شي.','New data exists, so undo is closed.'):''}</p><div class="row start">${main()?'':`<a class="btn p" href="#/settings/import">⬇️ ${T('استورد النسخة الكاملة','Import the full copy')}</a><button class="btn" data-act="frUndo" ${busy?'disabled':''}>↩ ${T('رجّع كل شي مثل ما كان','Put everything back')}</button>`}</div></section>`:''}
  <section class="panel"><h2>📋 ${T('الترتيب','Steps')}</h2><ol><li>${T('صدّر ملف j1x من الموقع الرسمي ومن الحبايل، اليوم، حتى يكون فيهم آخر شي.','Export .j1x from both old sites today.')}</li><li>${T('فضّي الموقع من تحت.','Empty the site below.')}</li><li>${T('استورد الملفين مع بعض مرة وحدة.','Import both files together.')}</li><li>${T('استورد ملفات المرفقات j1a. اللي انرفع قبل ما بيرجع ينرفع، بس بينربط.','Import the .j1a files; uploaded ones are only re-linked.')}</li></ol></section>
  <section class="panel"><h2>✨ ${T('شو رح يفضى','What will be emptied')} (${A.length})</h2>${A.length?`<div class="tw"><table class="stmt"><thead><tr><th>${T('النوع','Kind')}</th><th>${T('العدد','Count')}</th><th>${T('بلا رقم من القديم','Without an old number')}</th></tr></thead><tbody>${L.map(([k,x])=>`<tr><td>${KINDS[k].icon} ${esc(pick(KINDS[k].one))}</td><td class="num">${x.n}</td><td class="num">${x.own||''}</td></tr>`).join('')}</tbody></table></div>
  <p class="late">${T('«بلا رقم من القديم» يعني إنضاف هون، أو عمله الاستيراد لحاله (زي الزواجات). إذا كتبت شي بإيدك هون ومش موجود بالقديم، ما رح يرجع مع الاستيراد.','Records without an old number were added here or created by the import. Anything typed only here will not come back.')}</p>
  <p class="mut">${T('بيضل: المستخدمين، البنود والدول والعملات، أسعار الصرف، الشعارات، والملفات المرفوعة.','Kept: users, lists, rates, logos and uploaded files.')} ${dbx.linked()?T('قبل الفضا بتنعمل نسخة احتياط على Dropbox لحالها، وإذا ما زبطت ما بينمسح شي.','A Dropbox backup is made first; if it fails nothing is emptied.'):T('قبل الفضا بينزل ملف نسخة احتياط على جهازك. خلّيه عندك.','A backup file is downloaded first. Keep it.')}</p>
  <form data-form="fresh" novalidate><label class="fld"><span>${T(`اكتب «${word}» للتأكيد`,`Type “${word}” to confirm`)}</span><input id="frw" autocomplete="off" dir="auto"></label><p class="err" id="fre" role="alert"></p><div class="row start"><button class="btn p" ${busy?'disabled':''}>✨ ${T('فضّي الموقع','Empty the site')}</button></div></form>`:`<p>✅ ${T('الموقع فاضي وجاهز للاستيراد.','The site is empty and ready.')} <a href="#/settings/import">⬇️ ${T('الاستيراد','Import')}</a></p>`}</section>`};
}
async function backup(){const E=data.engine();
  if(dbx.linked()){await E.sync();if(E.err)throw new Error('sync');await E.backup(true);return}
  const u=URL.createObjectURL(new Blob([await E.bundle()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='Jourish-One-قبل-التنظيف.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000)}
forms.fresh=async()=>{if(busy)return;const e=$('#fre');if($('#frw').value.trim().toUpperCase()!==T('نظّف','CLEAN')&&$('#frw').value.trim()!=='نظف'){e.textContent=T('الكلمة مش مطابقة','The word does not match');return}
  busy=T('بعمل نسخة الاحتياط…','Backing up…');data.redraw();
  try{await backup()}catch(x){console.warn('fresh',x?.message);busy='';data.redraw();return toast(T('نسخة الاحتياط ما زبطت، فما انمسح شي. تأكد من النت وجرّب.','Backup failed; nothing was emptied.'))}
  busy=T('بفضّي…','Emptying…');data.redraw();const w=Date.now();
  try{await data.saveAll(all().map(([k,r])=>[k,r.id,{_del:true,wiped:w}]));toast(T('✓ تفضّى الموقع. استورد النسخة الكاملة','✓ Emptied. Now import'))}catch(x){console.error(x);toast(t('saveFail'))}busy='';data.redraw();scrollTo(0,0)};
actions.frUndo=async()=>{if(busy||main())return;busy=T('برجّع…','Restoring…');data.redraw();try{await data.saveAll(gone().map(([k,r])=>[k,r.id,{_del:false,wiped:0}]));toast(T('✓ رجع كل شي','✓ Restored'))}catch(x){console.error(x);toast(t('saveFail'))}busy='';data.redraw()};
