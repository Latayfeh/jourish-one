/* الفتح بدون نت + التحديث: النسخة الجديدة بتستنى لحد ما تكبس «حدّث هلأ» */
import {t} from './i18n.js';
import {$,toast,actions} from './ui.js';
let reg,wait;
function ready(w){wait=w;$('#update').innerHTML=`<span>${t('newVersion')}</span><button class="btn p" data-act="updateNow">${t('updateNow')}</button>`}
function watch(w){w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready(w)})}
actions.updateNow=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});wait?.postMessage('go')};
actions.checkUpdate=async()=>{
  if(!reg)return toast(t('checkFail'));
  try{await reg.update();if(!reg.installing&&!reg.waiting)toast(t('upToDate'))}catch{toast(t('checkFail'))}
};
export async function startUpdates(){
  if(!('serviceWorker' in navigator))return;
  try{
    reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
    if(reg.waiting&&navigator.serviceWorker.controller)ready(reg.waiting);
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    navigator.serviceWorker.ready.then(()=>{const e=$('#off');if(e)e.textContent=t('offlineOk')});
  }catch{}
}
