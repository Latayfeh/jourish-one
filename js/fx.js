/* أسعار الصرف: كل يوم سجل واحد (كم من كل عملة = 1 دولار). بتنجاب لحالها من النت أول ما ينفتح الموقع،
   وبتقدر تعدّلها بإيدك (تعديلك بيغلب). الطلب للنت ما فيه أي شي من بياناتك. */
import * as data from './data.js';
import {today} from './kinds.js';
import {t} from './i18n.js';
import {esc,toast,actions,forms,$} from './ui.js';
import {decimals,west,moneyText} from './fields.js';
const URL_='https://open.er-api.com/v6/latest/USD';
const days=()=>data.list('fx').filter(r=>r.r).sort((a,b)=>b.date.localeCompare(a.date));
/* سعر العملة (كم منها = 1 دولار) بتاريخ معيّن: آخر سعر قبله أو فيه، وإذا ما في، أقرب سعر بعده */
export function rate(c,d=today()){
  if(c==='USD')return 1;const L=days();for(const r of L)if(r.date<=d&&+r.r[c])return +r.r[c];
  for(const r of [...L].reverse())if(+r.r[c])return +r.r[c];return 0;
}
/* تحويل مبلغ بأصغر وحدة من عملة لعملة */
export function convert(n,from,to,d){
  if(from===to)return n;const a=rate(from,d),b=rate(to,d);if(!a||!b)return null;
  return Math.round(n/10**decimals(from)/a*b*10**decimals(to));
}
export const used=()=>[...new Set(['USD','JOD','ILS',...data.list('acct').filter(a=>!a._arc).map(a=>a.coin),...data.list('list').filter(r=>r.list==='coin').map(r=>r.code)].filter(Boolean))];
let busy=false;
export async function fetchToday(force){
  if(busy||!data.ready())return;const d=today(),id='d-'+d,ex=data.get('fx',id);if(ex?.net&&!force)return;busy=true;
  try{const j=await fetch(URL_,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json());if(j.result!=='success')throw 0;
    const r={};for(const c of used())if(+j.rates[c])r[c]=+j.rates[c];
    await data.save('fx',id,{date:d,net:{...r},r:{...r,...(ex?.me||{})},...(ex?.me?{me:ex.me}:{})});if(force)toast(t('fxGot'))}
  catch(e){if(force)toast(t('fxFail'))}busy=false;
}
data.onStart.push(()=>{fetchToday()});
addEventListener('online',()=>fetchToday());
/* صفحة الأسعار */
export function fxPage(){
  const d=today(),L=used().filter(c=>c!=='USD'),last=days()[0];
  return psBox()+`<section class="panel"><h2>💱 ${t('fxTitle')}</h2><p class="mut">${t('fxNote')}</p>
   ${last?`<p class="mut">${t('fxFrom',{d:esc(last.date)})}</p>`:`<p class="info">${t('fxNone')}</p>`}
   <form data-form="fxSave" novalidate><div class="fxg">${L.map(c=>{const v=rate(c,d),me=data.get('fx','d-'+d)?.me?.[c];return `<div class="f"><label for="fx_${c}">${t('fxOne',{c})}${me?' ✏️':''}</label><input id="fx_${c}" data-c="${c}" inputmode="decimal" dir="ltr" autocomplete="off" value="${v?esc(String(+v.toFixed(6))):''}"></div>`}).join('')}</div>
   <div class="row start"><button class="btn p">💾 ${t('save')}</button><button class="btn" type="button" data-act="fxNet">🌐 ${t('fxNow')}</button></div></form></section>`;
}
/* فلسطين: 3 أزواج، كل زوج بالرسمي (تلقائي) وسعر البنك والصراف (بإيدك، بتاريخه) */
export const PAIRS=[['JOD','ILS'],['JOD','USD'],['USD','ILS']];
export const per=(a,b,d)=>{const x=rate(a,d),y=rate(b,d);return x&&y?y/x:0};
const lastMine=(k,w)=>{for(const r of days())if(+r.ps?.[k]?.[w])return {v:+r.ps[k][w],d:r.date};return null};
const n4=v=>esc(String(+(+v).toFixed(4)));
export function psBox(){
  const d=today(),cell=(k,w,off)=>{const m=lastMine(k,w),diff=m&&off?(m.v/off-1)*100:null;return `<td><input id="ps_${k}_${w}" data-ps="${k}" data-w="${w}" inputmode="decimal" dir="ltr" autocomplete="off" value="${m&&m.d===d?n4(m.v):''}" placeholder="${m?n4(m.v):'—'}" aria-label="${t(w==='bank'?'psBank':'psEx')} ${k}">${m?`<small class="mut">${m.d===d?t('psToday'):esc(m.d)}${diff!=null?` · <span dir="ltr">${diff>=0?'+':''}${diff.toFixed(2)}%</span>`:''}</small>`:''}</td>`};
  return `<section class="panel"><h2>🇵🇸 ${t('psTitle')}</h2><p class="mut">${t('psNote')}</p>
   <form data-form="fxPs" novalidate><div class="recon"><div class="tw"><table><thead><tr><th>${t('psPair')}</th><th>${t('psOff')}</th><th>${t('psBank')}</th><th>${t('psEx')}</th></tr></thead><tbody>
   ${PAIRS.map(([a,b])=>{const k=a+'-'+b,off=per(a,b,d);return `<tr><td>1 ${a} = ? ${b}</td><td dir="ltr"><b>${off?n4(off):'—'}</b></td>${cell(k,'bank',off)}${cell(k,'ex',off)}</tr>`}).join('')}
   </tbody></table></div></div><div class="row start"><button class="btn p">💾 ${t('save')}</button></div></form></section>`;
}
forms.fxPs=async()=>{
  const d=today(),id='d-'+d,ex=data.get('fx',id)||{date:d,r:{}},ps=JSON.parse(JSON.stringify(ex.ps||{}));
  for(const i of document.querySelectorAll('[data-ps]')){const v=+west(i.value).replace(/[,\s]/g,''),k=i.dataset.ps,w=i.dataset.w;ps[k]||={};if(v>0)ps[k][w]=v;else delete ps[k][w]}
  await data.save('fx',id,{date:d,r:ex.r||{},...(ex.net?{net:ex.net}:{}),...(ex.me?{me:ex.me}:{}),ps});toast(t('fxSaved'));data.redraw();
};
forms.fxSave=async()=>{
  const d=today(),id='d-'+d,ex=data.get('fx',id)||{},me={...(ex.me||{})};
  for(const i of document.querySelectorAll('[data-c]')){const v=+west(i.value).replace(/[,\s]/g,'');if(!v||v<0)continue;if(Math.abs(v-(ex.net?.[i.dataset.c]||0))>1e-9)me[i.dataset.c]=v;else delete me[i.dataset.c]}
  await data.save('fx',id,{date:d,...(ex.net?{net:ex.net}:{}),me,r:{...(ex.net||ex.r||{}),...me}});toast(t('fxSaved'));data.redraw();
};
actions.fxNet=async()=>{await fetchToday(true);data.redraw()};
