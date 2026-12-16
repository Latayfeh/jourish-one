export const $=(s,r=document)=>r.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tm;
export function toast(m){const e=$('#toast');e.textContent=m;e.className='on';clearTimeout(tm);tm=setTimeout(()=>{e.className='';e.textContent=''},3500)}
/* للبحث: بلا تشكيل، والهمزات والتاء المربوطة والألف المقصورة موحّدة */
export const norm=s=>String(s??'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0629/g,'\u0647').replace(/\u0649/g,'\u064A').replace(/\s+/g,' ').trim();
/* كل زر: data-act="اسم" وdata-v="قيمة". ما في كود جوّا الـ HTML */
export const actions={};
export function listen(){document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  const b=e.target.closest('[data-act]');
  if(b&&actions[b.dataset.act]){e.preventDefault();actions[b.dataset.act](b.dataset.v,b)}
})}
