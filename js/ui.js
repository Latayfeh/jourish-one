export const $=(s,r=document)=>r.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tm;
export function toast(m,act){
  const e=$('#toast'),off=()=>{e.className='';e.textContent=''};e.textContent=m;e.className='on';
  if(act){const b=document.createElement('button');b.textContent=act.label;b.onclick=()=>{off();act.fn()};e.append(b)}
  clearTimeout(tm);tm=setTimeout(off,act?8000:3500);
}
/* للبحث: بلا تشكيل، والهمزات والتاء المربوطة والألف المقصورة موحّدة */
export const norm=s=>String(s??'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0629/g,'\u0647').replace(/\u0649/g,'\u064A').replace(/\s+/g,' ').trim();
/* كل زر: data-act="اسم" وdata-v="قيمة". ما في كود جوّا الـ HTML */
export const actions={};
export const forms={},changes={};
/* سؤال نعم/لا. التسكير بأي طريقة = لا */
/* صوت قصير للتأكيد (بدون ملفات صوت) */
let AC=null;export function chime(hi){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='sine';o.frequency.setValueAtTime(hi?880:620,n);if(hi)o.frequency.setValueAtTime(1320,n+.09);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.18,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.28);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.3)}catch{}}
export function ask(text,yes,no){chime();return new Promise(ok=>{
  const d=$('#dlg');let r=false;if(d.open)d.close();d.className='ask';d.setAttribute('aria-label',text);
  d.innerHTML=`<p>${esc(text)}</p><div class="row"><button class="btn">${esc(no)}</button><button class="btn p">${esc(yes)}</button></div>`;
  const [n,y]=d.querySelectorAll('button');n.onclick=()=>d.close();y.onclick=()=>{r=true;d.close()};
  d.addEventListener('close',()=>ok(r),{once:true});d.showModal();
})}
export function listen(){document.addEventListener('change',e=>{const el=e.target;/* التاريخ وهو بينكتب: السنة بتمرّ بـ 0002، 0020… ما نحدّث الشاشة لحد ما تكمل */if(el.type==='date'&&el.value&&+el.value.slice(0,4)<1900)return;changes[el.dataset.change]?.(el)});document.addEventListener('submit',e=>{e.preventDefault();forms[e.target.dataset.form]?.(e.target)});document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  const b=e.target.closest('[data-act]');
  if(b&&actions[b.dataset.act]){e.preventDefault();actions[b.dataset.act](b.dataset.v,b)}
})}
