/* الضمان والتقاعد: دفعات الاشتراك من حركات الموقع الجديد (دفتر واحد)، وتنبيه الرصيد بالرئيسية.
   شاشة القديم (lg_core.js) بتنادي SSPAYS/SSPAY/SSPARTY/SSPTAB من هون. */
import * as data from './data.js';
import {S,loadS,render} from './lg_shim.js';
import {lgHas} from './lg.js';
import {decimals,dateText,titleOf} from './fields.js';
import {convert} from './fx.js';
import {SAVING} from './money.js';
import {prefill} from './form.js';
import {esc,toast,norm,changes} from './ui.js';
import {today} from './kinds.js';
const dec=c=>{try{return 10**decimals(c)}catch{return 100}},curOf=r=>r.cur||'JOD';
/* دفعات القديم على هالاشتراك */
const oldP=r=>r.pid?S.tx.filter(t=>t?.to?.kind==='party'&&t.to.id===r.pid):[];
/* شخص الاشتراك بالموقع الجديد: المربوط، أو اللي راحت عليه دفعاته القديمة بالاستيراد (ممكن انعمل بلا رقم قديم)، أو بالرقم القديم، أو بنفس الاسم */
export function whoOf(r){const ok=id=>{const p=id&&data.get('person',id);return !!p&&!p._del};if(ok(r.who))return r.who;if(!r.pid)return '';
  const O=new Set(S.tx.flatMap(t=>[t?.to?.kind==='party'&&t.to.id===r.pid&&'life:'+t.id+(t.frm?.kind==='party'?':2':''),t?.frm?.kind==='party'&&t.frm.id===r.pid&&'life:'+t.id]).filter(Boolean));if(O.size){const t=data.list('tx').find(t=>t.oid&&O.has(t.oid)&&t.type==='ppl'&&ok(t.person));if(t)return t.person}
  const L=data.list('person'),e=L.find(p=>p.oid==='life:p:'+r.pid);if(e)return e.id;
  const N=[r.name,(S.people||[]).find(p=>p.id===r.pid)?.name].filter(Boolean).map(norm),M=L.filter(p=>N.includes(norm(p.name||'')));return M.length===1?M[0].id:''}
SAVING.ids=()=>{if(!lgHas('ss'))return new Set();try{loadS();return new Set(S.ss.map(whoOf).filter(Boolean))}catch{return new Set()}};
/* الدفعات = الحركات الجديدة على هالشخص + دفعات القديم اللي ما انتقلت للحركات أبداً. المحذوف بالجديد ما بيرجع. */
export function SSPAYS(r){const who=whoOf(r),cur=curOf(r),L=[],O=oldP(r);
  const have=new Set();if(O.length)for(const t of [...data.list('tx'),...data.deleted('tx').filter(t=>!t.wiped)])if(t.oid)have.add(t.oid);
  if(who)for(const t of data.list('tx'))if(t.type==='ppl'&&t.dir==='give'&&t.person===who&&t.amount){const c=t.amount.c;let n=t.amount.n/dec(c),fx='';
    if(c!==cur){const v=convert(t.amount.n,c,cur,t.date);if(v===null||!isFinite(v)){L.push({id:t.id,nw:1,date:t.date,desc:(t.memo||'')+' ⚠ '+n+' '+c+' بلا سعر صرف: مش محسوبة',note:'',fn:t.from?titleOf('acct',data.get('acct',t.from)):'',to:{kind:'party',id:r.pid,amt:0,cur}});continue}fx=' ('+n+' '+c+' تقريباً)';n=Math.round(v)/dec(cur)}
    L.push({id:t.id,nw:1,date:t.date,desc:(t.memo||'')+fx,note:'',fn:t.from?titleOf('acct',data.get('acct',t.from)):'',to:{kind:'party',id:r.pid,amt:n,cur}})}
  for(const t of O)if(!have.has('life:'+t.id)&&!have.has('life:'+t.id+':2'))L.push({...t,fn:'من القديم'});
  return L.sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
/* بالقديم كانت بتعمل «جهة» جديدة. هون الشخص بينعمل أول ما تكبس دفعة. */
export function SSPARTY(r){if(!r.pid)r.pid='ss'+Date.now().toString(36);return (S.people||[]).find(p=>p.id===r.pid)||{}}
export async function SSPAY(r,save){SSPARTY(r);let who=whoOf(r);
  if(!who){who='ss-'+r.pid;await data.save('person',who,{name:r.name,roles:['party'],org:true,oid:'life:p:'+r.pid,_del:false});toast('انضافت جهة «'+r.name+'» بالأشخاص عشان تنربط الدفعات فيها')}
  if(r.who!==who){r.who=who;save()}
  const cc=/^[A-Z]{2}$/.test(r.country||'')?r.country:{Jordan:'JO',UAE:'AE',Palestine:'PS'}[r.country];
  prefill('tx',{type:'ppl',person:who,dir:'give',moved:true,memo:'دفعة '+r.name},cc,'#/accounts/ss')}
export const SSPTAB=P=>P.length?`<div class="tw"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>من</th><th class="num">المبلغ</th><th></th></tr></thead><tbody>${P.map(t=>`<tr><td>${esc(dateText(t.date||'--'))}</td><td>${esc(t.desc||'')}</td><td>${esc(t.fn||'')}</td><td class="num">${t.to.amt.toLocaleString('en',{maximumFractionDigits:3})}</td><td>${t.nw?`<a href="#/daily/moves/${esc(t.id)}">افتح</a>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">ما في دفعات مسجّلة.</p>';
/* نفس حسبة القديم (ssLedger/ssMoDed) مختصرة للتنبيه، لأن كود الشاشة بيتحمّل بس لما تفتحها. الفحص بيقارنهم ببعض. */
const p2=n=>String(n).padStart(2,'0'),eom=(y,m)=>{const d=new Date(y,m+1,0);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
function ded(r,y){const inc=1+(r.inc==null||r.inc===''?10:+r.inc)/100,W=r.wages||{},ya=Object.keys(W).map(Number).sort((a,b)=>a-b),ys=ya.filter(x=>x<=y);
  if(!ys.length&&+r.ded>0)return +r.ded*inc**Math.max(0,y-+(r.balAt||today()).slice(0,4));
  const w=ys.length?+W[ys.at(-1)]*inc**(y-ys.at(-1)):+r.wage0>0||!ya.length?+r.wage0||0:+W[ya[0]]/inc**(ya[0]-y);return w*(+r.rate||0)/100}
export function ssState(r){const est=!r.balAt,base=r.balAt||r.start;if(!base)return null;const t=today();let b=est?0:+r.bal0||0;
  for(const p of SSPAYS(r))if(est?p.date>=base:p.date>base)b+=p.to.amt;
  for(let y=+base.slice(0,4),m=+base.slice(5,7)-(est?1:0),i=0;i<1200;i++,m++){const e=eom(y,m);if(e>t)break;b-=ded(r,+e.slice(0,4))}
  const e=eom(+t.slice(0,4),+t.slice(5,7)-1);return {bal:b,end:e===t?b:b-ded(r,+t.slice(0,4)),mo:ded(r,+t.slice(0,4))}}
/* كم شهر بيكفي الرصيد، وكم لازم يتسدد لمدة معيّنة. التسوية آخر كل شهر، والأجر بيزيد مع السنين زي الجدول المتوقع. */
const ym=(y,m)=>{const d=new Date(y,m,1);return d.getFullYear()+'-'+p2(d.getMonth()+1)};
export function ssCover(r){const s=ssState(r);if(!s||!(s.mo>0))return null;const t=today(),y=+t.slice(0,4),m=+t.slice(5,7)-1,o=eom(y,m)===t?1:0;
  const at=i=>ym(y,m+o+i),due=i=>ded(r,+at(i).slice(0,4));
  let n=0,left=s.bal;while(n<600&&left-due(n)>=-0.005)left-=due(n++);
  /* لازم يتسدد حتى يغطي أول N تسوية */
  const need=N=>{let x=-s.bal;for(let i=0;i<N;i++)x+=due(i);return x>0.005?Math.ceil(x*100-1e-6)/100:0};
  const e=/^\d{4}-\d{2}$/.test(r.endM||'')?r.endM:'2028-11',N=(+e.slice(0,4)-+at(0).slice(0,4))*12+(+e.slice(5,7)-+at(0).slice(5,7))+1;
  return {bal:s.bal,n,left:Math.max(0,left),at,due,need,end:N>0?N:0}}
const WANT={},f2=n=>n.toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2}),
  mon=n=>n===1?'شهر واحد':n===2?'شهرين':n+(n%100>=3&&n%100<=10?' أشهر':' شهر');
const covSay=(c,cur)=>c.n?`بيكفي <b>${mon(c.n)}</b>، لغاية آخر ${esc(c.at(c.n-1))}`:`<b class="neg">ما بيكفي ولا شهر</b>: لازم تسدد <b class="hm">${f2(c.need(1))} ${esc(cur)}</b> حتى يغطي آخر ${esc(c.at(0))}`;
function covTb(r,c,print){const cur=curOf(r),w=WANT[r.id],aed=cur!=='AED'&&convert(1000,cur,'AED',today())>0?x=>{const v=convert(Math.round(x*dec(cur)),cur,'AED',today());return v===null||!isFinite(v)?'—':f2(v/dec('AED'))}:0;
  const N=[...new Set([1,3,6,12,c.end,w].filter(n=>n>0))].sort((a,b)=>a-b);
  return `<table><thead><tr><th>حتى يكفي</th><th>لغاية آخر</th><th class="n num">لازم تسدد (${esc(cur)})</th>${aed?'<th class="n num">≈ بالدرهم</th>':''}</tr></thead><tbody>${N.map(n=>{const x=c.need(n);return `<tr${n===w&&!print?' class="sscw"':''}><td>${n===c.end?'لنهاية الاشتراك ('+mon(n)+')':mon(n)}</td><td class="nw">${esc(c.at(n-1))}</td><td class="${x?'n num':''}">${x?`<b>${f2(x)}</b>`:'<span class="pos">✓ مغطّى</span>'}</td>${aed?`<td class="n num">${x?aed(x):''}</td>`:''}</tr>`}).join('')}</tbody></table>`}
export const SSCOVL=r=>{const c=ssCover(r);return c?`<div class="sscl">⏳ ${covSay(c,curOf(r))}</div>`:''};
export function SSCOVER(r){const c=ssCover(r);if(!c)return '';
  return `<div class="sscov" data-r="${esc(r.id)}"><h4>⏳ كم شهر بيكفي الرصيد؟</h4><p>${covSay(c,curOf(r))}${c.n&&c.left>0.005?`، وبيضل <span class="hm">${f2(c.left)} ${esc(curOf(r))}</span> ما بتكمّل الشهر اللي بعده`:''}.</p>
   <label>بدي يكفي كم شهر؟ <input type="number" inputmode="numeric" min="1" max="600" step="1" value="${WANT[r.id]||''}" placeholder="مثلاً 24" data-change="sscWant" data-v="${esc(r.id)}"></label>
   <div class="tw">${covTb(r,c)}</div><p class="mut">محسوب من هالشهر على الاقتطاع الشهري مع زيادة الأجر السنوية. والرصيد اللي عليك داخل بالمبلغ.</p></div>`}
export const SSCOVP=r=>{const c=ssCover(r);return c?`<h3>⏳ كم شهر بيكفي الرصيد</h3><p>${covSay(c,curOf(r))}.</p>${covTb(r,c,1)}`:''};
changes.sscWant=(a,b)=>{const el=[a,b].find(x=>x?.dataset)||document.activeElement,id=el.dataset.v,n=Math.min(600,Math.floor(+el.value||0));if(n>0)WANT[id]=n;else delete WANT[id];
  const r=S.ss.find(r=>r.id===id),x=el.closest('.sscov');if(r&&x)x.outerHTML=SSCOVER(r)};
/* نافذة البيانات: حقول الكشف بتضل زي ما كتبها، وجنب كل واحد قيمته محسوبة لليوم */
export function SSLIVE(r,st){const g=document.querySelector('#lgmodal .fgrid'),s=ssState(r);if(!g)return;const c=curOf(r),t=today(),f=n=>n.toLocaleString('en',{maximumFractionDigits:3}),
  hint=(k,h)=>{const i=document.getElementById('f_'+k);if(i){const e=document.createElement('small');e.className='sslv';e.innerHTML='🔄 لليوم: <b>'+h+'</b>';i.after(e)}};
  g.insertAdjacentHTML('beforebegin',`<p class="info sslvb">🔄 <b>محسوب لحاله لليوم ${esc(dateText(t))}:</b> الاشتراكات <b>${f(st.months)}</b> شهر${s?` · الرصيد <b class="hm">${f(s.bal)} ${esc(c)}</b> · الاقتطاع الشهري <b class="hm">${f(s.mo)}</b>`:''}.<br>الحقول تحت هي أرقام آخر كشف من الضمان، وما بدها تعديل كل شهر. غيّرها بس لما يوصلك كشف جديد.</p>`);
  if(r.monthsAt)hint('months',f(st.months)+' شهر');if(s){hint('bal0',`<span class="hm">${f(s.bal)} ${esc(c)}</span>`);if(s.mo>0)hint('ded',`<span class="hm">${f(s.mo)} ${esc(c)}</span>`)}}
/* الصفحة مفتوحة وصارت دفعة جديدة (من جهاز ثاني مثلاً) أو تغيّر اليوم: بتتحدّث لحالها، إلا إذا نافذة مفتوحة أو عم تكتب */
const stamp=()=>today()+'|'+S.ss.map(r=>SSPAYS(r).map(p=>p.id+p.date+p.to.amt).join()).join('|');let mark='';
function fresh(){if(location.hash!=='#/accounts/ss'||!lgHas('ss')||document.hidden){mark='';return}if(!document.querySelector('#lgpage .ssbl'))return;if(document.querySelector('#lgmodal>*,#lgdlg>*')||document.activeElement?.matches?.('input,select,textarea'))return;
  try{loadS();const k=stamp();if(mark&&k!==mark)render();mark=k}catch(e){console.warn('ss fresh',e?.message)}}
export const ssFresh=fresh;setInterval(fresh,15000);
/* الرئيسية: بس لما الرصيد خلص أو ما بيكفي آخر الشهر */
export function ssAlert(){if(!lgHas('ss'))return '';try{loadS();const f=n=>n.toLocaleString('en',{maximumFractionDigits:2});
  const pen=new Set([...data.list('tx'),...data.list('srec')].map(t=>t.sp).filter(Boolean));return S.ss.filter(r=>!pen.has(r.id)).map(r=>{const s=ssState(r);if(!s||!(s.mo>0)||s.end>=-0.005)return '';
    return `<p class="info warnbox">🏛 ${s.bal<=0.005?`رصيد «${esc(r.name)}» خلص (${f(s.bal)} ${esc(curOf(r))})`:`رصيد «${esc(r.name)}» ما بيكفي تسوية آخر هالشهر: ناقص ${f(-s.end)} ${esc(curOf(r))}`} <a href="#/accounts/ss">افتح الضمان</a></p>`}).join('')}catch(e){console.warn('ss',e);return ''}}
