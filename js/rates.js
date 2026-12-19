/* 💱 الأسعار السريعة: شاشة منبثقة من أي صفحة: محوّل (مبلغ، من، إلى)، أسعار الإمارات وفلسطين والأردن، والذهب هلأ.
   الأسعار أرقام عامة: ما بتنخفي مع «إخفاء الأرقام»، وما بينبعت للنت أي شي من بياناتك. */
import * as data from './data.js';
import {rate,lastMine,metal,metals,allRates} from './fx.js';
import {HOME,flag} from './money.js';
import {west,dateText} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,actions,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,OZ=31.1035;
const BOX=[['AE',[['AED','USD'],['AED','JOD'],['AED','ILS']]],['PS',[['JOD','ILS'],['JOD','USD'],['USD','ILS']]],['JO',[['JOD','USD'],['JOD','AED'],['JOD','ILS']]]];
const CUR={PS:['ILS','JOD','USD'],AE:['AED','USD'],JO:['JOD','USD']},GOLD={G24:1,G21:21/24,G18:18/24};
const LS='j1.conv',st=(()=>{try{return JSON.parse(localStorage.getItem(LS))||{}}catch{return {}}})();
st.from||='AE|AED';st.to||='PS|ILS';let amt='1000',gc=st.gc||'AED';
const keep=()=>localStorage.setItem(LS,JSON.stringify({from:st.from,to:st.to,gc}));
const lang=()=>prefs.lang==='en'?'en':'ar',land=c=>new Intl.DisplayNames(lang(),{type:'region'}).of(c),SHORT={ILS:['شيكل','Shekel'],USD:['دولار','US dollar']},coin=c=>{if(SHORT[c])return T(...SHORT[c]);try{return new Intl.DisplayNames(lang(),{type:'currency'}).of(c)}catch{return c}};
/* كم دولار بيسوى 1 من العملة (أو غرام الذهب) */
export function usd(u){if(GOLD[u]){const m=metal();return m?m.au/OZ*GOLD[u]:0}const r=rate(u)||+allRates.get()[u]||0;return r?1/r:0}
export const conv=(n,a,b)=>{const x=usd(a),y=usd(b);return x&&y?n*x/y:null};
const f=(n,d)=>n==null||!isFinite(n)?'—':n.toLocaleString('en-US',{minimumFractionDigits:Math.min(d,2),maximumFractionDigits:d}),p4=n=>f(n,n&&n<10?4:2);
const opts=v=>{const g=(l,L)=>`<optgroup label="${esc(l)}">${L.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${esc(n)}</option>`).join('')}</optgroup>`,one=(cc,L)=>g(flag(cc)+land(cc),L.map(c=>[cc+'|'+c,`${flag(cc)}${coin(c)} (${c})`]));
  return Object.entries(CUR).map(([cc,L])=>one(cc,L)).join('')+Object.entries({...HOME,EU:'EUR'}).filter(([cc,c])=>!CUR[cc]&&usd(c)).map(([cc,c])=>one(cc,[c])).join('')+(metal()?g('🥇 '+T('ذهب','Gold'),[['AU|G24',T('غرام ذهب 24','Gold gram 24K')],['AU|G21',T('غرام ذهب 21','Gold gram 21K')],['AU|G18',T('غرام ذهب 18','Gold gram 18K')]]):'')};
const unit=v=>v.split('|')[1],nm=u=>GOLD[u]?T('غرام ذهب '+u.slice(1),u.slice(1)+'K gold gram'):coin(u);
function result(){const n=+west(amt).replace(/[,\s]/g,'')||0,a=unit(st.from),b=unit(st.to);
  return `<b dir="ltr">${f(conv(n,a,b),2)}</b> <span>${esc(nm(b))}</span><small>${esc(`1 ${nm(a)} = ${p4(conv(1,a,b))} ${nm(b)}`)}</small>`}
const line=([a,b])=>{const m=lastMine(a+'-'+b,'ex');return `<div class="rtr"><b dir="ltr">1 ${a} = ${p4(conv(1,a,b))} ${b}</b><small><bdi>1 ${b} = ${p4(conv(1,b,a))} ${a}</bdi>${m?` · ${T('الصرّاف','Exchange shop')}: <bdi>${p4(m.v)}</bdi> (${esc(dateText(m.d))})`:''}</small></div>`};
const GC=['AED','JOD','USD','ILS'];
function gold(){const m=metal();if(!m)return `<p class="mut">${T('سعر الذهب بدّه نت. جرّب 🔄 تحديث.','Gold needs internet. Try 🔄 Refresh.')}</p>`;
  const k=x=>conv(1,'G24',gc)*x,row=(n,v)=>`<div class="rtg"><small>${n}</small><b dir="ltr">${f(v,2)}</b></div>`;
  return `<div class="seg">${GC.map(c=>`<button type="button" data-act="rtGc" data-v="${c}" aria-pressed="${c===gc}">${c}</button>`).join('')}</div><div class="rtgs">${row(T('غرام 24','Gram 24K'),k(1))}${row(T('غرام 21','Gram 21K'),k(21/24))}${row(T('غرام 18','Gram 18K'),k(18/24))}${row(T('الأونصة','Ounce'),k(OZ))}</div>
   <p class="mut">${T('سعر الذهب الخام','Raw gold price')} <bdi>${esc(new Date(m.t).toLocaleString('en-GB',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</bdi>${T('، بدون المصنعية والضريبة.',', without making charge and tax.')}</p>`}
function draw(){const d=$('#dlg'),L=data.list('fx').filter(r=>r.r).map(r=>r.date).sort().pop();d.className='edit rates';d.setAttribute('aria-label',T('أسعار الصرف والذهب','Rates & gold'));
  d.innerHTML=`<div class="dh"><b>💱 ${T('أسعار الصرف والذهب','Rates & gold')}</b><button class="btn sm" type="button" data-act="rtNow">🔄 ${T('تحديث','Refresh')}</button><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div>
   <div class="rtb" data-nohide><section class="rtc"><div class="f"><label for="rtA">${T('المبلغ','Amount')}</label><input id="rtA" inputmode="decimal" data-show dir="ltr" autocomplete="off" value="${esc(amt)}"></div>
    <div class="f"><label for="rtF">${T('من','From')}</label><select id="rtF" data-change="rtFrom">${opts(st.from)}</select></div><button class="ib rtx" type="button" data-act="rtSwap" aria-label="${T('اقلب الاتجاه','Swap')}">⇄</button>
    <div class="f"><label for="rtT">${T('إلى','To')}</label><select id="rtT" data-change="rtTo">${opts(st.to)}</select></div><p class="rtres" id="rtR" role="status">${result()}</p></section>
   <div class="rtcs">${BOX.map(([cc,L])=>`<section><h3>${flag(cc)}${esc(land(cc))}</h3>${L.map(line).join('')}</section>`).join('')}<section class="rtau"><h3>🥇 ${T('الذهب هلأ','Gold now')}</h3>${gold()}</section></div>
   <p class="mut">${T('السعر الرسمي','Official rate')}${L?` <bdi>${esc(dateText(L))}</bdi>`:''}. ${T('الصرّاف والبنك بيختلفوا شوي.','Banks and exchange shops differ slightly.')} <a href="#/accounts/rates" data-act="closeDlgGo" data-v="#/accounts/rates">${T('صفحة الأسعار الكاملة','Full rates page')}</a></p></div>`;
  if(!d.open)d.showModal()}
const shown=()=>$('#dlg').open&&$('#dlg').classList.contains('rates'),fill=()=>{const r=$('#rtR');if(r)r.innerHTML=result()};
/* التحديث ما بيمسح اللي عم ينكتب */
const again=()=>{if(!shown())return;const a=document.activeElement,on=a?.id,c=a?.selectionStart;draw();const e=on&&document.getElementById(on);if(e){e.focus();try{e.setSelectionRange(c,c)}catch{}}};
actions.rates=()=>{if(!data.ready())return;if($('#dlg').open)$('#dlg').close();draw();$('#rtA').select();metals().then(again);allRates.load().then(again)};
actions.rtNow=async(_,b)=>{b.disabled=true;const [x,y]=await Promise.all([metals(true),allRates.load(true)]);again();toast(x&&y?T('✓ تحدّثت الأسعار','✓ Rates updated'):T('ما في نت. هاي آخر أسعار محفوظة.','Offline. Showing the last saved rates.'))};
actions.rtSwap=()=>{[st.from,st.to]=[st.to,st.from];keep();draw()};
actions.rtGc=c=>{gc=c;keep();draw()};
changes.rtFrom=i=>{st.from=i.value;keep();fill()};changes.rtTo=i=>{st.to=i.value;keep();fill()};
document.addEventListener('input',e=>{if(e.target.id==='rtA'){amt=e.target.value;fill()}});
