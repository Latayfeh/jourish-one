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
/* حالة العرض (بحث، فرز، تبويبات، سنة): كل شاشة بتسجّل تبعتها هون، والدخول من رابط بيرجّعها للأصل. التفضيلات (دولة، عملة، شكل العرض) مش منها */
const VS=[],cp=o=>structuredClone(o),js=o=>JSON.stringify(o,(k,v)=>v instanceof Set?[...v]:v instanceof Map?[...v]:v);
export const viewOf=(get,set,def=cp(get()))=>{VS.push([get,set,def])};
export const viewObj=(o,keep=[])=>viewOf(()=>Object.fromEntries(Object.entries(o).filter(([k])=>!keep.includes(k))),v=>{for(const k of Object.keys(o))if(!keep.includes(k))delete o[k];Object.assign(o,v)});
export const viewNow=()=>VS.map(v=>cp(v[0]()));
/* بلا قيمة: الأصل. soft: بس اللي لسا على الأصل بيرجع للمحفوظ */
export const viewSet=(A,soft)=>VS.forEach((v,i)=>{if(!soft||js(v[0]())===js(v[2]))v[1](cp(A?A[i]:v[2]))});
export const forms={},changes={};
/* سؤال نعم/لا. التسكير بأي طريقة = لا */
/* صوت قصير للتأكيد (بدون ملفات صوت) */
let AC=null;export function chime(hi){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='sine';o.frequency.setValueAtTime(hi?880:620,n);if(hi)o.frequency.setValueAtTime(1320,n+.09);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.18,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.28);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.3)}catch{}}
export function ask(text,yes,no){chime();return new Promise(ok=>{
  const d=$('#dlg');let r=false,did=false;if(d.open)d.close();d.className='ask';d.setAttribute('aria-label',text);
  d.innerHTML=`<p>${esc(text)}</p><div class="row"><button class="btn">${esc(no)}</button><button class="btn p">${esc(yes)}</button></div>`;
  const [n,y]=d.querySelectorAll('button');n.onclick=()=>{did=true;d.close()};y.onclick=()=>{r=did=true;d.close()};
  /* خبر إغلاق النافذة اللي كانت مفتوحة قبل السؤال بيوصل متأخر: مش جواب */
  const end=()=>{if(d.open&&!did)return;d.removeEventListener('close',end);ok(r)};d.addEventListener('close',end);d.showModal();
})}
export function listen(){document.addEventListener('change',e=>{const el=e.target;/* التاريخ وهو بينكتب: السنة بتمرّ بـ 0002، 0020… ما نحدّث الشاشة لحد ما تكمل */if(el.type==='date'&&el.value&&+el.value.slice(0,4)<1900)return;changes[el.dataset.change]?.(el)});document.addEventListener('submit',e=>{e.preventDefault();forms[e.target.dataset.form]?.(e.target)});document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  const b=e.target.closest('[data-act]');
  if(b&&actions[b.dataset.act]){e.preventDefault();actions[b.dataset.act](b.dataset.v,b)}
})}

actions.hintT=k=>{const off=localStorage.getItem('j1.hint.'+k)==='0';localStorage.setItem('j1.hint.'+k,off?'1':'0');const b=document.querySelector('.hintb');if(b){b.classList.toggle('off',!off);b.querySelector('.hbx').textContent=off?'✕':'ℹ️'}};

/* خانة تاريخ نصية يوم/شهر/سنة (.dtx): الشحطات لحالها، وبتنحسب بس لما تكمل */
export const pDate=v=>{v=v.trim();if(!v)return '';const m=v.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/);if(!m)return null;const [d,mo,y]=[+m[1],+m[2],+m[3]],x=new Date(Date.UTC(y,mo-1,d));return x.getUTCDate()===d&&x.getUTCMonth()===mo-1&&y>1900?x.toISOString().slice(0,10):null};
document.addEventListener('input',e=>{const el=e.target;if(!el.classList?.contains('dtx'))return;el.classList.remove('bad');if(e.inputType?.startsWith('delete'))return;const d=el.value.replace(/\D/g,'').slice(0,8);el.value=d.length>4?d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4):d.length>2?d.slice(0,2)+'/'+d.slice(2):d});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList?.contains('dtx'))e.target.dispatchEvent(new Event('change',{bubbles:true}))});
