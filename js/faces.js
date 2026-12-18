/* صورة الشخص جنب اسمه بأي شاشة: بعد كل رسم منشوف الخانات اللي نصّها اسم شخص أو موظف، ومنحط صورته (أو أول حرف).
   الاسم المكرر لشخصين ما بينحط له صورة إلا إذا الرابط بيقول مين هو. وموظف المحل بيطلع جنبه مجموع رواتبه. */
import * as data from './data.js';
import {KINDS,today,fieldsOf} from './kinds.js';
import {face} from './people.js';
import {titleOf,moneyText,dateText,showField} from './fields.js';
import {S as LS,ST} from './lg_shim.js';
import {paintThumbs} from './viewer.js';
import {SUM} from './sumbar.js';
import {prefs} from './prefs.js';
import {esc,norm} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,key=s=>norm(String(s||'').replace(/[^\p{L}\p{N}\s.'-]/gu,' ')),live=k=>data.list(k).filter(r=>!r._del);
let IX=null,at=0;
function index(){if(IX&&Date.now()-at<400)return IX;const P=new Map(),E=new Map();
  const put=(M,n,r)=>{const k=key(n);if(k.length>2)M.set(k,M.has(k)&&M.get(k)?.id!==r.id?null:r)};
  for(const r of live('person'))for(const n of new Set([titleOf('person',r),r.name]))put(P,n,r);
  for(const r of live('semp'))put(E,r.name,r);
  at=Date.now();return IX={P,E}}
/* صورة الموظف: صورته هو، وإلا صورة نفس الشخص من صفحة الأشخاص */
export const empFace=(r,cls='')=>{if(r.photo?.[0])return face(r,cls);const p=r.who&&data.get('person',r.who)||index().P.get(key(r.name));return face(p&&!p._del?p:{name:r.name},cls)};
/* ---- الرواتب ---- */
const isSal=x=>x.type==='sal'||(x.type==='out'&&x.cout==='sal'),sals=id=>live('shop').filter(x=>x.emp===id&&isSal(x)&&x.amount?.n).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
const add=L=>{const M=new Map();for(const x of L)M.set(x.amount.c,(M.get(x.amount.c)||0)+x.amount.n);return [...M]},mt=(n,c)=>moneyText({n,c})+' '+c;
export const paid=id=>add(sals(id)).map(([c,n])=>mt(n,c)).join(' + ');
/* الشاشة المنقولة إلها نسختها من الحركات، ونفس زر إخفاء الأرقام */
function oldPaid(name){const s=LS.shop,e=(s?.emp||[]).find(x=>key(x.nm)===key(name));if(!e)return '';const n=(s.tx||[]).filter(x=>x.em===e.id&&(x.k==='sal'||(x.k==='out'&&x.c==='sal'))).reduce((a,x)=>a+(+x.a||0),0);
  return !n?'':ST.shShow?new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n)+' '+(s.cur||'AED'):'•••'}
const K=KINDS.semp;
K.xcols=()=>{const F=fieldsOf('semp'),sh=f=>r=>r[f]?showField(F[f],r[f]):'',c=(f,o)=>({l:F[f].n[prefs.lang==='en'?1:0],v:sh(f),...o});
  return [{l:T('الموظف','Employee'),v:r=>titleOf('semp',r),w:1,b:1},{l:T('مجموع الرواتب','Total salaries'),m:r=>{const A=add(sals(r.id));return A.length?{n:A[0][1],c:A[0][0]}:null},n:1},{l:T('كم راتب','Payments'),v:r=>String(sals(r.id).length||''),n:1},{l:T('آخر راتب','Last paid'),v:r=>{const x=sals(r.id)[0];return x?.date?dateText(x.date):''},d:1},c('job'),{l:T('الراتب','Salary'),m:r=>r.sal?.c?r.sal:null,n:1,no:1},c('from',{d:1}),c('iq',{d:1}),c('pp',{d:1})]};
K.badge=r=>{const p=paid(r.id);return p?'💵 '+p:''};
SUM.semp=R=>{const W=R.map(r=>({r,A:add(sals(r.id))})),M=new Map();for(const w of W)for(const [c,n] of w.A)M.set(c,(M.get(c)||0)+n);const y=today().slice(0,4),Y=add(R.flatMap(r=>sals(r.id).filter(x=>(x.date||'').startsWith(y))));
  return {C:[],figs:[...[...M].map(([c,n])=>[T('مجموع الرواتب','Total salaries'),n,c]),...Y.map(([c,n])=>[T('رواتب ','Salaries ')+y,n,c]),[T('الموظفين','Staff'),null,String(R.length)],[T('على راس عملهم','Current'),null,String(R.filter(r=>!r.to).length)]],title:T('مين استلم أكثر','Most paid'),bars:W.filter(w=>w.A[0]).sort((a,b)=>b.A[0][1]-a.A[0][1]).slice(0,8).map(w=>({l:titleOf('semp',w.r),h:K.home+'/'+w.r.id,n:w.A[0][1],c:w.A[0][0]}))}};
K.top=r=>{const L=sals(r.id);if(!L.length)return '';const Y=new Map();for(const x of L){const y=(x.date||'—').slice(0,4);(Y.get(y)||Y.set(y,[]).get(y)).push(x)}
  return `<div class="kpis k"><div class="main"><small>${T('مجموع الرواتب اللي استلمها','Total salaries received')}</small><b dir="ltr">${esc(paid(r.id))}</b></div>${[...Y].slice(0,5).map(([y,A])=>`<div><small>${esc(y)} (${A.length})</small><b dir="ltr">${esc(add(A).map(([c,n])=>mt(n,c)).join(' + '))}</b></div>`).join('')}</div>
   <details class="panel"><summary><i>💵</i><b>${T('كل الرواتب','All salaries')} (${L.length})</b><span class="chev" aria-hidden="true"></span></summary><div class="tw"><table class="stmt"><tbody>${L.map(x=>`<tr><td><a href="${KINDS.shop.home}/${esc(x.id)}">${esc(x.date?dateText(x.date):'—')}</a></td><td>${esc(x.memo||'')}</td><td class="num" dir="ltr">${esc(mt(x.amount.n,x.amount.c))}</td></tr>`).join('')}</tbody></table></div></details>`};
/* ---- الصورة جنب الاسم ---- */
const PK='td,td a,td b,td span,dd a,dd bdi,li a,li b,.rcd>b,.clg a,h3 a',HAS='.av,.avatar,.mtav,.tav,.hfa,.ic,img';
function dress(){const M=document.getElementById('main');if(!M||!data.ready())return;let I=null,n=0;
  for(const e of M.querySelectorAll(PK)){if(e.childElementCount||e.dataset.pf)continue;const s=e.textContent;if(s.length<3||s.length>70||/^[\d\s.,:/٪%•-]+$/.test(s))continue;e.dataset.pf=1;
    const box=e.closest('td,dd,li,.rcw,.clg>div,h3')||e;if(e.closest('.lt1,.prs,.tcard,.paper,.seg,.gtabs,.hist,label,button')||(box.querySelector(HAS)))continue;
    I||=index();const h=/#\/people\/all\/([^/?]+)/.exec(e.getAttribute('href')||''),k=key(s),r=h?data.get('person',h[1]):I.P.get(k),m=/^#\/shop/.test(location.hash)?I.E.get(k):null;if(!r&&!m)continue;
    if(h&&k!==key(titleOf('person',r))&&k!==key(r?.name))continue;
    const a=document.createElement('template');a.innerHTML=m?empFace(m,'pf'):face(r,'pf');const f=a.content.firstElementChild;f.dataset.pf=1;
    (e.matches('td,dd')?e.prepend(f):e.before(f));n++;
    if(m&&e.closest('td')?.cellIndex===0&&!e.closest('table').querySelector('.paidh')){const p=e.closest('.lgx')?oldPaid(s):paid(m.id);if(p)e.insertAdjacentHTML(e.matches('td')?'beforeend':'afterend',`<small class="psal">${T('مجموع الرواتب: ','Salaries: ')}<bdi dir="ltr">${esc(p)}</bdi></small>`)}}
  if(n)paintThumbs()}
const go=()=>{try{dress()}catch(x){console.warn('faces',x)}};
new MutationObserver(go).observe(document.getElementById('main'),{childList:true,subtree:true});
