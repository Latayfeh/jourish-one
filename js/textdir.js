/* اتجاه الكتابة بجداول التقارير: كل خانة حسب لغتها. إنجليزي يسار، عربي يمين، والمخلوط حسب اللغة الأكثر.
   إذا الخانة نصين بلغتين ورا بعض بلا أي علامة بينهم، بتطلع فاصلة للعرض بس (CSS)، والنص نفسه ما بيتغيّر */
const AR=/[\u0621-\u064A\u0671-\u06D3]/g,EN=/[A-Za-z]/g,NUM=/^[\s\d.,+\-−–—()%=≈/:]*(?:[A-Z]{3}|₪|\$|€)?\s*$/;
const cnt=(s,x)=>(s.match(x)||[]).length,words=s=>s.trim().split(/\s+/).length;
export function dirOf(s){if(!s||NUM.test(s))return '';const a=cnt(s,AR),e=cnt(s,EN);if(!a&&!e)return '';if(a===e)return s.search(AR)<s.search(EN)?'rtl':'ltr';return a>e?'rtl':'ltr'}
/* نقطة التحويل بين اللغتين: مرة وحدة بس، وبينهم فراغ بس، ومش كلمة مقابل كلمة (مثل «بنك ADCB») ولا كود فيه أرقام */
export function splitAt(s){const m=/^([^\u0621-\u06D3]*[A-Za-z][^\u0621-\u06D3]*?)(\s+)([\u0621-\u06D3][^A-Za-z]*)$/.exec(s)||/^([^A-Za-z]*[\u0621-\u06D3][^A-Za-z]*?)(\s+)([A-Za-z][^\u0621-\u06D3]*)$/.exec(s);
  if(!m||/[.,،؛;:\-–—|·/(«"]$/.test(m[1])||/\d/.test(m[3])||words(m[1])+words(m[3])<3||cnt(m[3],AR)+cnt(m[3],EN)<3)return null;return [m[1],m[2],m[3]]}
function comma(c,d){for(const n of [...c.childNodes].flatMap(x=>x.nodeType===3?[x]:x.nodeType===1&&/^(A|B|SPAN)$/.test(x.tagName)&&!x.classList.contains('tdc')?[...x.childNodes].filter(y=>y.nodeType===3):[])){const p=splitAt(n.data);if(!p)continue;
  const s=document.createElement('span'),b=document.createElement('bdi');s.className=d==='rtl'?'tdc tdca':'tdc';b.textContent=p[2];s.append(p[1],b);n.data=p[0];n.after(s)}}
const set=(c,d)=>{c.classList.remove('tdl','tdr');if(d){c.dir=d;c.classList.add(d==='ltr'?'tdl':'tdr')}};
const page=()=>document.documentElement.dir==='ltr'?'ltr':'rtl';
const skip=c=>c.matches('.n,.num,.i')||!!c.querySelector('input,select,textarea,table,button');
export function textDir(root){for(const t of root.querySelectorAll('.paper table,table.stmt')){const H=t.tHead?.rows.length===1?t.tHead.rows[0]:null,V=[],plain=!t.querySelector('[rowspan]');
  for(const r of t.rows){if(r===H)continue;let i=0;for(const c of r.cells){const at=i;i+=c.colSpan;if(skip(c))continue;const d=dirOf(c.textContent);if(!d)continue;/* سطر المجموع بيمشي مع لغة التقرير */if(c.colSpan>1){set(c,page());continue}if(!c.matches('.tdl,.tdr')){comma(c,d);set(c,d)}if(c.colSpan===1&&r.parentNode.tagName==='TBODY'){const v=V[at]||=[0,0];v[d==='ltr'?0:1]++}}}
  /* عنوان العمود بيمشي مع اللي تحته، حتى ما يكون العنوان بجهة والكتابة بجهة */
  if(H&&plain){let i=0;for(const c of H.cells){const v=V[i];i+=c.colSpan;if(!v||c.matches('.n,.num'))continue;const d=v[0]===v[1]?page():v[0]>v[1]?'ltr':'rtl';c.classList.remove('tdl','tdr');c.classList.add(d==='ltr'?'tdl':'tdr')}}}}
