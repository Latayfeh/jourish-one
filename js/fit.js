/* الجداول ما بتطلع عن إطار الصفحة: إذا الجدول أعرض من مكانه منصغّر الهوامش، وبعدها منوسّع الصفحة إذا الشاشة بتسمح،
   وإذا ضل أعرض بيتحرّك لحاله يمين وشمال جوّا إطاره. وأي جدول بلا إطار منعمله واحد. التقارير المطبوعة ما منلمسها */
import {prefs} from './prefs.js';
import {fitPaper} from './pfit.js';
const M=document.getElementById('main'),over=w=>w.clientWidth>0&&w.scrollWidth>w.clientWidth+1;
export function fit(){
  M.classList.remove('mwide');
  for(const t of M.querySelectorAll('table.stmt,table.mt')){if(t.closest('.paper,.lgx')||!t.offsetWidth)continue;const p=t.parentElement;
    if(!/auto|scroll/.test(getComputedStyle(p).overflowX)&&t.offsetWidth>p.clientWidth+1){const w=document.createElement('div');w.className='tw';p.insertBefore(w,t);w.append(t)}}
  const W=[...M.querySelectorAll('.tw')].filter(w=>!w.closest('.paper,.lgx')&&w.querySelector(':scope>table'));
  for(const w of W)w.classList.remove('tight','slide');
  let L=W.filter(over);for(const w of L)w.classList.add('tight');
  L=L.filter(over);if(L.length&&innerWidth>1260)M.classList.add('mwide');
  for(const w of L)if(over(w)){w.classList.add('slide');w.dataset.h=prefs.lang==='en'?'↔ Slide the table to see the rest':'↔ اسحب الجدول يمين وشمال لتشوف الباقي'}}
const go=()=>{try{fit();M.querySelectorAll('.paper').forEach(p=>fitPaper(p))}catch(x){console.warn('fit',x)}O.takeRecords()};
const O=new MutationObserver(go);
O.observe(M,{childList:true,subtree:true});addEventListener('resize',go);document.addEventListener('toggle',go,true);M.addEventListener('click',()=>setTimeout(go,30));
