/* 🙈 إخفاء الأرقام: الموقع بيفتح والمبالغ مخفية بكل مكان، وبتظهر من زر العين (برقم سري إذا بدك)، وبترجع تنخفي بعد وقت.
   المبالغ بتتغطّى بالرسم بس (CSS Highlight)، بدون ما يتغيّر نص الصفحة، فما بيخرب ولا حساب ولا تعبئة. */
import * as data from './data.js';
import {prefs} from './prefs.js';
import {$,actions,forms,changes,toast} from './ui.js';
import {user,saveU,mkPin,pinOf,pinOk,pinField,tryPin,times,lockBody,setGate,okSet} from './seclock.js';
import {ST} from './lg_shim.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B=document.body,cfg=()=>user().hid||{};
let shown=false,tm=null;
export const hidden=()=>B.classList.contains('hid');
/* مبلغ: فيه فواصل آلاف أو كسور، أو رقم جنبه عملة. التواريخ والنسخ والنسب المئوية بتضل */
const NUM=/(?<![\d.,/:v])[-−+]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+)(?![\d/:]|[.,]\d|\s?%)|(?<![\d.,/:])[-−+]?\d+(?=\s*(?:AED|JOD|USD|ILS|EUR|SAR|KWD|GBP|₪|\$|€|درهم|دينار|شيكل|شيقل|دولار|ريال))/g;
export const isNum=s=>(s.match(NUM)||[]);
const SKIP='[data-nohide],.vchip,#mwc,script,style,textarea,select,.gate,.seclk',HL=!!globalThis.CSS?.highlights&&typeof Highlight==='function';
/* تغطية صفحة وحدة (صفحة الشخص) والأرقام بباقي الموقع ظاهرة: بيعبّيها stmt.js */
export const PART={on:()=>false,show:()=>{}};let was=false;
export function scan(){const part=!hidden()&&PART.on();was=part;B.classList.toggle('hidp',part);
  for(const e of document.querySelectorAll('.hx'))e.classList.remove('hx');
  if(!hidden()&&!part){if(HL)CSS.highlights.delete('hid');return}
  const R=[],W=document.createTreeWalker(part?$('#main'):B,NodeFilter.SHOW_TEXT,n=>/\d/.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP);
  for(let n;n=W.nextNode();){const M=[...n.data.matchAll(NUM)],p=n.parentElement;if(!M.length||!p||p.closest(SKIP))continue;
    if(!HL||p.closest('svg')){p.classList.add('hx');continue}
    for(const m of M)R.push(new StaticRange({startContainer:n,startOffset:m.index,endContainer:n,endOffset:m.index+m[0].length}))}
  if(HL){const h=new Highlight();for(const r of R)h.add(r);CSS.highlights.set('hid',h)}}
const MO=new MutationObserver(()=>{if(hidden()||was||PART.on()){scan();MO.takeRecords()}});MO.observe(B,{childList:true,subtree:true,characterData:true});
/* الحالة حسب الإعدادات: مطفي = الأرقام ظاهرة دايماً */
export function sync(){const on=data.ready()&&!cfg().off&&!shown;if(on!==hidden()){B.classList.toggle('hid',on);ST.shShow=!on&&data.ready();scan();MO.takeRecords()}
  const b=$('#eye');if(b){b.hidden=!data.ready()||!!cfg().off;b.textContent=on?'🙈':'👁️';const l=on?T('أظهر الأرقام','Show numbers'):T('أخفِ الأرقام','Hide numbers');b.title=l;b.setAttribute('aria-label',l);b.setAttribute('aria-pressed',String(on))}}
export const eyeBtn=()=>'<button class="ib eye" id="eye" data-act="eye" hidden></button>';
function hide(){shown=false;clearTimeout(tm);sync()}
const hideNow=()=>{hide();data.redraw()};
function timer(){clearTimeout(tm);const m=cfg().min??10;if(m)tm=setTimeout(()=>{hide();if(!B.classList.contains('forming'))data.redraw();toast(T('🙈 رجعت الأرقام انخفت','🙈 Numbers hidden again'))},m*6e4)}
/* المدة بتنعد من آخر حركة، مش من وقت الإظهار */
let seen=0;for(const e of ['pointerdown','pointermove','keydown','input','wheel','touchmove'])addEventListener(e,()=>{const n=Date.now();if(!shown||n-seen<2000)return;seen=n;timer()},{passive:true,capture:true});
function show(){shown=true;timer();sync();data.redraw()}
addEventListener('j1lock',hide);
let done=null,pw=false;
const finish=()=>{const f=done;done=null;f?.(!hidden())};
function askPin(){const d=$('#dlg'),l=T('أظهر الأرقام','Show numbers');d.className='edit hidp';d.setAttribute('aria-label',l);
  d.innerHTML=`<div class="dh"><b>👁️ ${l}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><form data-form="hdShow" novalidate>${pw?`<div class="f"><label for="hdP">${T('كلمة سر الموقع','Site password')}</label><input id="hdP" type="password" dir="auto" autocomplete="off"></div>`:pinField('hdP',T('الرقم السري','PIN'))}<p class="err" role="alert"></p><button class="btn p wide">👁️ ${l}</button></form><button class="lk" type="button" data-act="hdForgot">${pw?T('بدي أكتب الرقم السري','Use the PIN'):T('نسيت الرقم؟ افتح بكلمة سر الموقع','Forgot? Use the site password')}</button>`;
  if(!d.open){d.showModal();d.addEventListener('close',finish,{once:true})}$('#hdP').focus()}
/* بيرجع true إذا الأرقام صارت ظاهرة */
export async function reveal(){if(!hidden())return true;if(!cfg().pin){show();return true}
  const d=$('#dlg');if(d.open){d.close();await new Promise(r=>setTimeout(r))}pw=false;return new Promise(ok=>{done=ok;askPin()})}
forms.hdShow=async f=>{const r=await tryPin($('#hdP').value,cfg().pin,pw&&'pw');if(r!==true){$('.err',f).textContent=r;$('#hdP').select();return}show();$('#dlg').close()};
actions.hdForgot=()=>{pw=!pw;askPin()};
actions.eye=()=>hidden()?reveal():hideNow();
/* الطباعة والتصدير والأرقام مخفية: بيسأل قبل، عشان ما تطلع الورقة مغطّاة */
const real=window.print.bind(window);
window.print=()=>{if(!hidden()){if(!PART.on())return real();PART.show();return void setTimeout(()=>real(),120)}reveal().then(ok=>ok?setTimeout(()=>real(),60):dispatchEvent(new Event('afterprint')))};
document.addEventListener('click',e=>{const b=hidden()&&e.target.closest?.('[data-act=rpCsv],[data-act=rwCsv],[data-act=stCsv],[data-lg-click="34"],[data-lg-click="35"]');if(!b||!e.isTrusted)return;e.preventDefault();e.stopImmediatePropagation();reveal().then(ok=>{if(ok)toast(T('ظهرت الأرقام. اكبس الزر مرة ثانية.','Numbers shown. Press the button again.'))})},true);
/* ---- الإعدادات ← إخفاء الأرقام والأقفال ---- */
const put=async o=>{okSet();await saveU({hid:{min:10,...cfg(),...o}});sync();data.redraw()};
export function privacyBody(){const g=setGate();if(g)return g;const c=cfg();
  return `<section class="panel" data-op="1"><h2>🙈 ${T('إخفاء الأرقام','Hide numbers')}</h2><p class="mut">${T('الموقع بيفتح والمبالغ مغطّاة بكل الصفحات. زر 👁️ فوق بيظهرها.','The site opens with amounts covered on every page. The 👁️ button on top shows them.')}</p>
   <div class="set"><b>${T('افتح الموقع والأرقام مخفية','Open with numbers hidden')}</b><label class="psw"><input type="checkbox" id="hdOn" data-change="hdOn" ${c.off?'':'checked'} aria-label="${T('افتح الموقع والأرقام مخفية','Open with numbers hidden')}"><span aria-hidden="true"></span></label></div>
   ${c.off?'':`<div class="f slm"><label for="hdMin">${T('بترجع تنخفي بعد','Hide again after')}</label><select id="hdMin" data-change="hdMin">${times(c.min??10)}</select></div>
   <form class="slp" data-form="hdPin" novalidate>${pinField('hdN',c.pin?T('غيّر الرقم السري للأرقام','Change the numbers PIN'):T('رقم سري لإظهار الأرقام (اختياري)','PIN to show numbers (optional)'))}<button class="btn p">💾 ${T('احفظ','Save')}</button>${c.pin?`<span class="badge">✓ ${T('محطوط','Set')}</span><button class="btn" type="button" data-act="hdNoPin">${T('شيل الرقم','Remove PIN')}</button>`:''}<p class="err" role="alert"></p></form>`}</section>`+lockBody()}
changes.hdOn=i=>{shown=false;return put({off:!i.checked})};
changes.hdMin=i=>put({min:+i.value}).then(()=>{if(shown)timer()});
forms.hdPin=async f=>{const p=pinOf($('#hdN').value);if(!pinOk(p)){$('.err',f).textContent=T('الرقم لازم يكون 4 أرقام أو أكثر','The PIN needs 4 or more digits');return}$('#hdN').value='';await put({pin:await mkPin(p)});toast(T('✓ انحفظ الرقم','✓ PIN saved'))};
actions.hdNoPin=async()=>{await put({pin:null});toast(T('انشال الرقم السري','PIN removed'))};
