/* الفرز: مفتاح مقارنة من النص الظاهر (تاريخ، رقم، أو اسم)، وكبسة على راس العمود بأي جدول بالموقع */
import {prefs} from './prefs.js';
import {viewOf} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
export function keyOf(v){
  const s=String(v??'').replace(/[\u200e\u200f\u2066-\u2069]/g,'').trim();if(!s||s==='—'||s==='؟')return '';
  const d=/^(\d{2})\/(\d{2})\/(\d{4})/.exec(s);if(d)return +(d[3]+d[2]+d[1]);
  const n=/^([+\-−]?)[^\d\p{L}+\-−]*([\d,]+(?:\.\d+)?)\s*[%$₪]?\s*(\p{L}{1,5})?$/u.exec(s);if(n)return +n[2].replace(/,/g,'')*(n[1]&&n[1]!=='+'?-1:1);
  return s.replace(/^[^\p{L}\d]+/u,'')||s}
/* الفاضي بالآخر دايماً، والأرقام قبل الأسماء */
export function cmpKey(a,b,d=1){const x=a==='',y=b==='';if(x||y)return x-y;const p=typeof a==='number',q=typeof b==='number';if(p!==q)return (p?-1:1)*d;return (p?a-b:a.localeCompare(b,prefs.lang,{numeric:true}))*d}
const M=new Map();viewOf(()=>M,v=>{M.clear();for(const x of v)M.set(...x)});
const idOf=(tb,i)=>location.hash+'#'+i+'#'+tb.tHead.textContent;
/* الجداول اللي فيها «الرصيد بعد الحركة» أو سطور مدموجة ترتيبها من التاريخ، فما بتنفرز */
const okT=tb=>{const H=tb.tHead,B=tb.tBodies;if(!H||H.rows.length!==1||B.length!==1||B[0].rows.length<3||tb.closest('.lgx,.paper,.ltab'))return false;const n=H.rows[0].cells.length;
  return !/رصيد بعد|الرصيد الجاري|Running|Balance after/.test(H.textContent)&&[...B[0].rows].every(r=>r.cells.length===n&&[...r.cells].every(c=>c.colSpan===1&&c.rowSpan===1))};
function run(tb,i,d){const B=tb.tBodies[0],R=[...B.rows];R.forEach((r,j)=>r.dataset.so??=j);const V=c=>keyOf(c.querySelector('input,select')?.value??c.textContent);
  R.sort((a,b)=>(d?cmpKey(V(a.cells[i]),V(b.cells[i]),d):0)||a.dataset.so-b.dataset.so);B.append(...R);
  [...tb.tHead.rows[0].cells].forEach((h,j)=>{if(d&&j===i)h.setAttribute('aria-sort',d>0?'ascending':'descending');else h.removeAttribute('aria-sort')})}
export function dressSort(root){[...root.querySelectorAll('table.stmt')].forEach((tb,i)=>{if(!okT(tb))return;tb.dataset.sk=idOf(tb,i);
  for(const h of tb.tHead.rows[0].cells)if(h.textContent.trim()&&!h.querySelector('button,input,a')){h.classList.add('sth');h.tabIndex=0;h.title=T('اكبس للفرز','Press to sort')}
  const s=M.get(tb.dataset.sk);if(s)run(tb,...s)})}
function hit(h){const tb=h.closest('table'),i=h.cellIndex,k=tb.dataset.sk,s=M.get(k),d=s?.[0]!==i?1:s[1]===1?-1:0;d?M.set(k,[i,d]):M.delete(k);run(tb,i,d)}
document.addEventListener('click',e=>{const h=e.target.closest?.('th.sth');if(h)hit(h)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('th.sth')){e.preventDefault();hit(e.target)}});
