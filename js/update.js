/* الفتح بدون نت + التحديث: النسخة الجديدة بتستنى لحد ما تكبس «حدّث هلأ» */
import {t} from './i18n.js';
import {$,toast,actions,esc} from './ui.js';
import {isOpen} from './vault.js';
import {VERSION} from './version.js';
let reg,wait,last=0;
/* على شاشة الدخول وما في إشي مكتوب: التحديث لحاله بدون سؤال */
const idle=()=>{const p=$('#pw');return !!p&&!isOpen()&&(!p.value||p.matches(':autofill'))&&!['wait','ok'].includes($('#bioBtn')?.dataset.s)};
const upNote=()=>{try{return JSON.parse(localStorage.getItem('j1.upnote')||'[]')[1]||''}catch{return ''}};
function ready(w){wait=w;if(idle())return actions.updateNow();const N=upNote(),m=`<span>🔄 ${t('newVersion')}${N?' · '+esc(N):''} · ${t('updateHint')}</span>`;$('#update').innerHTML=`<div class="run" aria-hidden="true"><div>${m.repeat(6)}</div><div>${m.repeat(6)}</div></div><span class="vh">${t('newVersion')}</span><button class="btn upbtn" data-act="updateNow">⬆ ${t('updateNow')}</button>`}
function watch(w){w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready(w)})}
/* تبويب ثاني ممكن يكون فعّل النسخة قبلنا، فبيكفي إعادة تحميل. وإذا ما رد خلال 4 ثواني بنعيد التحميل كمان */
let going=false;
const reload=()=>{if(going!=='done'){going='done';location.reload()}};
actions.updateNow=()=>{if(going)return;going=true;if(wait?.state!=='installed')return reload();wait.postMessage('go');setTimeout(reload,4000)};
/* خادم النشر ممكن يعطي ملف sw.js قديم لحد 10 دقايق. فبنقرا رقم النسخة (ver.json) برابط ما بيتخزّن،
   وإذا في أحدث بنسجّل sw.js?v=<الجديد>، فالرابط جديد وما في نسخة قديمة منه بالطريق */
const num=v=>String(v).split('.').map(Number),newer=(a,b)=>{const x=num(a),y=num(b);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0);return false};
async function probe(){
  if(wait||reg?.installing)return true;
  const r=await fetch('ver.json?x='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('ver');const J=await r.json(),v=J.version;if(J.note)try{localStorage.setItem('j1.upnote',JSON.stringify([v,J.note]))}catch{}
  if(!newer(v,VERSION)){await reg.update().catch(()=>{});return !!(reg.installing||reg.waiting)}
  reg=await navigator.serviceWorker.register('sw.js?v='+encodeURIComponent(v),{updateViaCache:'none'});return true;
}
actions.checkUpdate=async()=>{
  if(!reg)return toast(t('checkFail'));
  try{if(!await probe())toast(t('upToDate'))}catch{toast(t('checkFail'))}
};
export async function startUpdates(){
  try{const [v,n]=JSON.parse(localStorage.getItem('j1.upnote')||'[]');if(v===VERSION&&n&&localStorage.getItem('j1.upseen')!==v){localStorage.setItem('j1.upseen',v);setTimeout(()=>toast('✨ '+VERSION+' · '+n),1500)}}catch{}
  if(!('serviceWorker' in navigator))return;
  try{
    reg=await navigator.serviceWorker.register('sw.js?v='+encodeURIComponent(VERSION),{updateViaCache:'none'});
    const had=!!navigator.serviceWorker.controller;let first=!had;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(first){first=false;return}if(going||idle())reload();else ready(navigator.serviceWorker.controller)});
    if(reg.waiting&&navigator.serviceWorker.controller)ready(reg.waiting);
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    /* الموقع المفتوح بيشيّك أول ما يفتح، وكل ما ترجعله أو تتنقّل، وكل 5 دقايق */
    const look=()=>{if(document.hidden||Date.now()-last<60000)return;last=Date.now();if(wait){if(idle())actions.updateNow();return}probe().catch(()=>{})};
    document.addEventListener('visibilitychange',look);addEventListener('focus',look);addEventListener('online',look);addEventListener('hashchange',look);setInterval(look,300000);setTimeout(look,3000);
    navigator.serviceWorker.ready.then(()=>{const e=$('#off');if(e)e.textContent=t('offlineOk')});
  }catch{}
}
