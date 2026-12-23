/* زر «فضّي الحقول» بكل نافذة أو نموذج فيه خانتين أو أكثر وما عنده زر مسح، وزر «امسح الفلتر» بشريط الفلاتر بالشاشات المنقولة.
   المسح على الشاشة بس (ما بينحفظ شي)، ومعه تراجع. شاشات الدخول والأسعار مستثنية. */
import {prefs} from './prefs.js';
import {toast,actions} from './ui.js';
import {t} from './i18n.js';
const T=(a,e)=>prefs.lang==='en'?e:a,NO=/^(login|fresh|iPw|spSave|fxSave|fxPs|memo|letter|letterq|shownName|pxSave)$/;
const FLD='input:not([type=checkbox],[type=radio],[type=hidden],[type=file],[type=button],[type=submit],[type=password],[type=color],[type=range]),select,textarea';
const fields=b=>[...b.querySelectorAll(FLD)].filter(e=>!e.disabled&&!e.readOnly&&(e.tagName!=='SELECT'||[...e.options].some(o=>o.value==='')));
const fire=e=>{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
const btn=(act,txt,cls)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.dataset.act=act;b.dataset.clr='1';b.textContent=txt;return b};
const HAS='[data-clr],[data-act=fClear],[data-act=rpClr],[data-act=rClear]',WORD=/🧹|🧽|مسح الفرز|امسح الفلتر/;
function dress(){
  for(const b of document.querySelectorAll('#lgmodal .mod,#lgdlg .mod,#main form[data-form],#dlg form[data-form]')){
    if(b.querySelector(HAS)||b.closest('.gate')||NO.test(b.dataset.form||'')||!document.body.classList.contains('forming')&&document.body.classList.contains('locked'))continue;
    if(b.matches('form')&&b.querySelector('[type=password]')||fields(b).length<2)continue;
    const ft=b.querySelector('.dft')||[...b.querySelectorAll('button.p,button:not([type]),button[type=submit]')].at(-1)?.parentElement;if(!ft)continue;
    const main=ft.querySelector('button');if(!main)continue;main.after(btn('clrForm','🧽 '+t('clearAll'),ft.matches('.dft')?'btn sec':'btn'))}
  for(const b of document.querySelectorAll('#lgpage .tool')){if(b.querySelector(HAS)||WORD.test(b.textContent)||b.closest('form,.paper')||fields(b).length<2)continue;b.append(btn('clrBar','🧹 '+T('امسح الفلتر','Clear filter'),'btn sec sm'))}
}
actions.clrForm=(v,b)=>{const box=b.closest('.mod,form'),L=fields(box).map(e=>[e,e.value]);for(const [e] of L)if(e.value){e.value='';fire(e)}
  L[0]?.[0].focus();toast(t('cleared'),{label:t('undo'),fn:()=>{for(const [e,x] of L)if(e.isConnected&&e.value!==x){e.value=x;fire(e)}}})};
/* كل تغيير فلتر بيعيد رسم الشاشة، فمنرجع ندوّر على الشريط بعد كل واحد */
actions.clrBar=(v,b)=>{const i=[...document.querySelectorAll('#lgpage .tool')].indexOf(b.closest('.tool'));for(let n=0;n<12;n++){const bar=document.querySelectorAll('#lgpage .tool')[i],e=bar&&fields(bar).find(x=>x.value);if(!e)break;e.value='';fire(e)}};
let on=false;const go=()=>{if(on)return;on=true;queueMicrotask(()=>{on=false;try{dress()}catch(x){console.warn('clr',x)}})};
const O=new MutationObserver(go);for(const id of ['main','dlg'])O.observe(document.getElementById(id),{childList:true,subtree:true});
