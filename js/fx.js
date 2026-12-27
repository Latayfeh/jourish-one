/* أسعار الصرف: كل يوم سجل واحد (كم من كل عملة = 1 دولار). بتنجاب لحالها من النت أول ما ينفتح الموقع،
   وبتقدر تعدّلها بإيدك (تعديلك بيغلب). الطلب للنت ما فيه أي شي من بياناتك. */
import * as data from './data.js';
import {today} from './kinds.js';
import {t} from './i18n.js';
import {esc,toast,actions,forms,$} from './ui.js';
import {histRate} from './fxhist.js';
import {decimals,west,moneyText,coinFlag} from './fields.js';
const URL_='https://open.er-api.com/v6/latest/USD';
const days=()=>data.list('fx').filter(r=>r.r).sort((a,b)=>b.date.localeCompare(a.date));
/* سعر العملة (كم منها = 1 دولار) بتاريخ معيّن: سعر محفوظ عندنا لحد شهر قبله، وإلا معدل شهره من الأسعار التاريخية،
   وإلا آخر سعر قبله، وإلا أقرب سعر بعده */
const gap=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
export function rate(c,d=today()){
  if(c==='USD')return 1;d=d||today();const L=days(),b=L.find(r=>r.date<=d&&+r.r[c]);if(b&&gap(b.date,d)<=31)return +b.r[c];const h=histRate(c,d);if(h)return h;if(b)return +b.r[c];
  for(const r of [...L].reverse())if(+r.r[c])return +r.r[c];return 0;
}
/* تحويل مبلغ بأصغر وحدة من عملة لعملة */
export function convert(n,from,to,d){
  if(from===to)return n;const a=rate(from,d),b=rate(to,d);if(!a||!b)return null;
  return Math.round(n/10**decimals(from)/a*b*10**decimals(to));
}
export const used=()=>[...new Set(['USD','JOD','ILS','AED',...data.list('acct').filter(a=>!a._arc).map(a=>a.coin),...data.list('list').filter(r=>r.list==='coin').map(r=>r.code)].filter(Boolean))];
let busy=false;
/* add: عملة جديدة لسا مش مسجّلة بالحسابات. quiet: بلا رسالة */
export async function fetchToday(force,add,quiet){
  if(busy||!data.ready())return;const d=today(),id='d-'+d,ex=data.get('fx',id);if(ex?.net&&!force&&used().every(c=>c==='USD'||+ex.r?.[c]))return;busy=true;
  try{const j=await fetch(URL_,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json());if(j.result!=='success')throw 0;
    const r={};for(const c of new Set([...used(),...Object.keys(ex?.net||{}),...(add?[add]:[])]))if(+j.rates[c])r[c]=+j.rates[c];
    await data.save('fx',id,{date:d,net:{...r},r:{...(ex?.r||{}),...r,...(ex?.me||{})},...(ex?.me?{me:ex.me}:{})});if(force&&!quiet)toast(t('fxGot'))}
  catch(e){if(force&&!quiet)toast(t('fxFail'))}busy=false;
}
data.onStart.push(()=>{fetchToday()});
addEventListener('online',()=>fetchToday());
/* صفحة الأسعار */
export function fxPage(){
  const d=today(),L=used().filter(c=>c!=='USD'),last=days()[0];
  return psBox()+metBox()+`<section class="panel"><h2>💱 ${t('fxTitle')}</h2><p class="mut">${t('fxNote')}</p>
   ${last?`<p class="mut">${t('fxFrom',{d:esc(last.date)})}</p>`:`<p class="info">${t('fxNone')}</p>`}
   <form data-form="fxSave" novalidate><div class="fxg">${L.map(c=>{const v=rate(c,d),me=data.get('fx','d-'+d)?.me?.[c];return `<div class="f"><label for="fx_${c}">${coinFlag(c)} ${t('fxOne',{c})}${me?' ✏️':''}</label><input id="fx_${c}" data-c="${c}" inputmode="decimal" dir="ltr" autocomplete="off" value="${v?esc(String(+v.toFixed(6))):''}"></div>`}).join('')}</div>
   <div class="row start"><button class="btn p">💾 ${t('save')}</button><button class="btn" type="button" data-act="fxNet">🌐 ${t('fxNow')}</button></div></form></section>`;
}
/* فلسطين: 3 أزواج، كل زوج بالرسمي (تلقائي) وسعر البنك والصراف (بإيدك، بتاريخه) */
export const PAIRS=[['JOD','ILS'],['USD','ILS'],['JOD','USD']];
/* اتجاه كل زوج (زر ⇄)، محفوظ على الجهاز */
const inv=()=>new Set(JSON.parse(localStorage.getItem('j1.fxinv')||'[]'));
actions.fxFlip=k=>{const S=inv();S.has(k)?S.delete(k):S.add(k);localStorage.setItem('j1.fxinv',JSON.stringify([...S]));data.redraw()};
/* الذهب والفضة: سعر فوري كل ما تفتح الصفحة (ما بينحفظ بالبيانات) */
let MET=JSON.parse(localStorage.getItem('j1.metals')||'null'),metBusy=false;
export async function metals(force){if(metBusy||!force&&MET&&Date.now()-MET.t<5*60e3)return !!MET;metBusy=true;let ok=false;
  try{const g=s=>fetch('https://api.gold-api.com/price/'+s,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json());const [a,b]=await Promise.all([g('XAU'),g('XAG')]);
    if(+a.price&&+b.price){ok=true;MET={t:Date.now(),au:+a.price,ag:+b.price};localStorage.setItem('j1.metals',JSON.stringify(MET));if(location.hash.includes('/rates'))data.redraw()}}catch{}metBusy=false;return ok}
export const metal=()=>MET;
/* كل أسعار العملات العامة (للمحوّل): محفوظة على الجهاز، وبتتجدد كل 6 ساعات */
let ALL=null;export const allRates={get(){if(!ALL)try{ALL=JSON.parse(localStorage.getItem('j1.allfx'))||{r:{}}}catch{ALL={r:{}}}return ALL.r},
  async load(force){allRates.get();if(!force&&ALL.t&&Date.now()-ALL.t<6*36e5)return true;try{const j=await fetch(URL_,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json());if(j.result!=='success')return false;ALL={t:Date.now(),r:j.rates};localStorage.setItem('j1.allfx',JSON.stringify(ALL));if(force)await fetchToday(true);return true}catch{return false}}};
const OZ=31.1035;
function metBox(){metals();if(!MET)return `<section class="panel"><h2>🥇 ${t('mtTitle')}</h2><p class="mut">${t('wait')}</p></section>`;
  const r=(n,d=2)=>esc((+n).toLocaleString('en',{minimumFractionDigits:d,maximumFractionDigits:d})),gm=MET.au/OZ,MC=['AED','USD','ILS','JOD'];
  const row=(l,usd)=>`<tr><td>${l}</td>${MC.map(c=>{const x=c==='USD'?1:per('USD',c);return `<td><bdi>${x?r(usd*x,c==='JOD'?3:2):'—'}</bdi></td>`}).join('')}</tr>`;
  return `<section class="panel"><h2>🥇 ${t('mtTitle')}</h2><p class="mut">${t('mtNote',{d:new Date(MET.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})})}</p>
   <div class="recon"><div class="tw"><table class="mt"><thead><tr><th></th>${MC.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>
   ${row(t('mtOz'),MET.au)}${row(t('mtG24'),gm)}${row(t('mtG21'),gm*21/24)}${row(t('mtG18'),gm*18/24)}${row(t('mtAgOz'),MET.ag)}${row(t('mtAgG'),MET.ag/OZ)}
   </tbody></table></div></div><div class="row start"><button class="btn" type="button" data-act="mtNow">🔄 ${t('fxNow')}</button></div></section>`}
actions.mtNow=()=>{MET=null;metals()};
export const per=(a,b,d)=>{const x=rate(a,d),y=rate(b,d);return x&&y?y/x:0};
export const lastMine=(k,w)=>{const f=inv().has(k);for(const r of days())if(+r.ps?.[k]?.[w])return {v:f?1/+r.ps[k][w]:+r.ps[k][w],d:r.date};return null};
const n4=v=>esc(String(+(+v).toFixed(4)));
export function psBox(){
  const d=today(),cell=(k,w,off)=>{const m=lastMine(k,w),diff=m&&off?(m.v/off-1)*100:null;return `<td><input id="ps_${k}_${w}" data-ps="${k}" data-w="${w}" inputmode="decimal" dir="ltr" autocomplete="off" value="${m&&m.d===d?n4(m.v):''}" placeholder="${m?n4(m.v):'—'}" aria-label="${t(w==='bank'?'psBank':'psEx')} ${k}">${m?`<small class="mut">${m.d===d?t('psToday'):esc(m.d)}${diff!=null?` · <span dir="ltr">${diff>=0?'+':''}${diff.toFixed(2)}%</span>`:''}</small>`:''}</td>`};
  return `<section class="panel"><h2>🇵🇸 ${t('psTitle')}</h2><p class="mut">${t('psNote')}</p>
   <form data-form="fxPs" novalidate><div class="recon"><div class="tw"><table><thead><tr><th>${t('psPair')}</th><th>${t('psOff')}</th><th>${t('psBank')}</th><th>${t('psEx')}</th></tr></thead><tbody>
   ${PAIRS.map(([a0,b0])=>{const k=a0+'-'+b0,[a,b]=inv().has(k)?[b0,a0]:[a0,b0],off=per(a,b,d);return `<tr><td>1 ${a} = ? ${b} <button class="btn sm" type="button" data-act="fxFlip" data-v="${k}" aria-label="${t('fxFlip')}">⇄</button></td><td dir="ltr"><b>${off?n4(off):'—'}</b></td>${cell(k,'bank',off)}${cell(k,'ex',off)}</tr>`}).join('')}
   </tbody></table></div></div><div class="row start"><button class="btn p">💾 ${t('save')}</button></div></form></section>`;
}
forms.fxPs=async()=>{
  const d=today(),id='d-'+d,ex=data.get('fx',id)||{date:d,r:{}},ps=JSON.parse(JSON.stringify(ex.ps||{}));
  for(const i of document.querySelectorAll('[data-ps]')){const v=+west(i.value).replace(/[,\s]/g,''),k=i.dataset.ps,w=i.dataset.w;ps[k]||={};if(v>0)ps[k][w]=inv().has(k)?1/v:v;else delete ps[k][w]}
  await data.save('fx',id,{date:d,r:ex.r||{},...(ex.net?{net:ex.net}:{}),...(ex.me?{me:ex.me}:{}),ps});toast(t('fxSaved'));data.redraw();
};
forms.fxSave=async()=>{
  const d=today(),id='d-'+d,ex=data.get('fx',id)||{},me={...(ex.me||{})};
  for(const i of document.querySelectorAll('[data-c]')){const v=+west(i.value).replace(/[,\s]/g,'');if(!v||v<0)continue;if(Math.abs(v-(ex.net?.[i.dataset.c]||0))>1e-9)me[i.dataset.c]=v;else delete me[i.dataset.c]}
  await data.save('fx',id,{date:d,...(ex.net?{net:ex.net}:{}),me,r:{...(ex.net||ex.r||{}),...me}});toast(t('fxSaved'));data.redraw();
};
actions.fxNet=async()=>{await fetchToday(true);data.redraw()};
