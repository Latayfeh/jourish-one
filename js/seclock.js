/* 🔢 أقفال الأقسام برقم سري: إعدادات كل مستخدم محفوظة بسجله المشفّر (lock)، والرقم نفسه ما بينحفظ، بس بصمته.
   القفل ستارة خصوصية فوق بيانات مفتوحة أصلاً بكلمة سر الموقع، مش تشفير ثاني. نسيان الرقم: كلمة سر الموقع بتفتح. */
import {GROUPS,groupOf,sectionOf} from './map.js';
import * as data from './data.js';
import {me,checkPw} from './vault.js';
import {west} from './fields.js';
import {pick} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,actions,forms,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const user=()=>data.ready()&&data.get('user',me()?.id)||{},saveU=o=>data.save('user',me().id,o);
/* ---- الرقم السري ---- */
export const pinOf=v=>west(v||'').replace(/\s/g,''),pinOk=p=>/^\d{4,12}$/.test(p);
const dig=async(p,s)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(s),iterations:150000},await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']),256));
export async function mkPin(p){const s=hex(crypto.getRandomValues(new Uint8Array(16)));return {s,h:await dig(p,s)}}
let bad=0,until=0;
/* true، أو نص الخطأ. 5 غلطات = استراحة نص دقيقة. which: 'pw' كلمة سر الموقع بدل الرقم */
export async function tryPin(v,rec,which){
  if(Date.now()<until){const n=Math.ceil((until-Date.now())/1000);return T(`استنى ${n} ثانية وجرّب`,`Wait ${n}s and try again`)}
  const ok=which==='pw'?await checkPw(v).catch(()=>false):!!rec&&await dig(pinOf(v),rec.s)===rec.h;
  if(ok){bad=0;return true}if(++bad>=5){bad=0;until=Date.now()+30e3}
  return which==='pw'?T('كلمة السر مش صح','Wrong password'):T('الرقم مش صح','Wrong PIN')}
export const pinField=(id,label)=>`<div class="f"><label for="${id}">${label}</label><input id="${id}" type="password" inputmode="numeric" dir="ltr" autocomplete="off" maxlength="12"></div>`;
/* ---- شو مقفول ---- */
const cfg=()=>user().lock||{},sec=()=>cfg().sec||{},ALIAS={'accounts/safemoves':'accounts/safe','accounts/safepages':'accounts/safe'};
const OWN=new Set(['accounts/safe','property/guarantees']),NEVER=new Set(['settings','settings/privacy','settings/users','settings/look']);
const open=new Map();let setOk=0;
const live=k=>(open.get(k)||0)>Date.now(),mins=()=>cfg().min??10,till=()=>mins()?Date.now()+mins()*6e4:Infinity;
/* مفتاح القفل الشغّال هلأ على القسم، أو فاضي */
export function held(g,s){const S=sec(),k=s&&(ALIAS[g+'/'+s]||g+'/'+s);if(S[g])return live(g)?'':g;return k&&S[k]&&!live(k)?k:''}
const WH={};for(const g of GROUPS)for(const s of g.items)if(s.kind)WH[s.kind]=[g.id,s.id];
export const heldKind=k=>WH[k]?held(...WH[k]):'';
/* أي رقم بيطلع بمكان ثاني (ملخص الرئيسية والتقارير) بيتبع قفل قسمه */
const REP={pdcr:'accounts/cheques',cxr:'daily/custody',period:'daily/moves',cmp:'daily/moves',items:'daily/moves',income:'reports/income',mfile:'daily/moves',acct:'accounts/banks',banks:'accounts/banks',worth:'reports/balance',full:'people/all',party:'people/parties',people:'people/parties',ppl:'people/all',hl:'property/inherit',hp:'property/inherit',hd:'property/hdeeds',hf:'property/heirs',shopp:'shop/report',shopr:'shop/report',sal:'shop/staff',build:'building/main'};
export const heldRep=x=>REP[x.k]?held(...REP[x.k].split('/')):x.kind?heldKind(x.kind):'';
const nameOf=k=>{const [g,s]=k.split('/'),x=s?sectionOf(g,s):groupOf(g);return x.icon+' '+pick(x.name)};
let pwMode=false;
const gate=(k,txt,frm)=>`<section class="panel seclk"><i aria-hidden="true">🔒</i><h2>${esc(nameOf(k))}</h2><p class="mut">${txt}</p><form data-form="${frm}" data-k="${esc(k)}" novalidate>${pwMode||frm==='slGate'?`<div class="f"><label for="slP">${T('كلمة سر الموقع','Site password')}</label><input id="slP" type="password" dir="auto" autocomplete="off"></div>`:pinField('slP',T('الرقم السري','PIN'))}<p class="err" role="alert"></p><button class="btn p wide">🔓 ${T('افتح','Open')}</button></form>${frm==='slGate'?'':`<button class="lk" type="button" data-act="slForgot">${pwMode?T('بدي أكتب الرقم السري','Use the PIN'):T('نسيت الرقم؟ افتح بكلمة سر الموقع','Forgot? Use the site password')}</button>`}</section>`;
export function lockGate(g,s){if(!g||!data.ready())return '';const k=held(g,s);return k?gate(k,T('هالقسم عليه رقم سري.','This section needs a PIN.'),'slOpen'):''}
const say=(f,m)=>{f.querySelector('.err').textContent=m;f.querySelector('input').select()};
forms.slOpen=async f=>{const k=f.dataset.k,c=cfg(),each=c.mode==='each',r=await tryPin($('#slP').value,each?sec()[k]:c.pin,pwMode&&'pw');if(r!==true)return say(f,r);
  for(const x of each?[k]:Object.keys(sec()))open.set(x,till());pwMode=false;data.redraw()};
actions.slForgot=()=>{pwMode=!pwMode;const i=$('#slP');if(i)i.value='';data.redraw()};
export const lockNow=()=>{open.clear();setOk=0;pwMode=false};
actions.slLockNow=()=>{open.clear();toast(T('🔒 انقفلت الأقسام','🔒 Sections locked'));data.redraw()};
addEventListener('j1lock',lockNow);
/* المدة بتنعد من آخر حركة، مش من وقت الفتح */
let seen=0;for(const e of ['pointerdown','pointermove','keydown','input','wheel','touchmove'])addEventListener(e,()=>{const n=Date.now();if(n-seen<2000)return;seen=n;for(const [k,x] of open)if(x>n)open.set(k,till())},{passive:true,capture:true});
/* الوقت خلص: بيرجع ينقفل، إلا إذا عم تعبّي شاشة إدخال أو في نافذة مفتوحة */
setInterval(()=>{if(document.body.classList.contains('forming')||$('#dlg')?.open)return;let hit=false;for(const [k,x] of open)if(x<=Date.now()){open.delete(k);hit=true}if(hit&&data.ready())data.redraw()},5000);
/* ---- شاشة الإعدادات ---- */
const anyPin=()=>!!(user().hid?.pin||Object.keys(sec()).length);
export const setGate=()=>anyPin()&&setOk<Date.now()?gate('settings/privacy',T('عشان ما حدا غيرك يغيّر الأقفال، اكتب كلمة سر الموقع.','Type the site password so only you can change the locks.'),'slGate'):'';
export const okSet=()=>{setOk=Date.now()+10*6e4};
forms.slGate=async f=>{const r=await tryPin($('#slP').value,null,'pw');if(r!==true)return say(f,r);okSet();data.redraw()};
let wait=''; /* القسم اللي عم ينحطله رقم هلأ */
const put=async o=>{okSet();await saveU({lock:{mode:'one',min:10,...cfg(),...o}});data.redraw()};
const sw=(k,on,dis,l)=>`<label class="psw"><input type="checkbox" id="sw_${k.replace('/','_')}" data-change="slTog" data-v="${k}" ${on?'checked':''} ${dis?'disabled':''} aria-label="${esc(l)}"><span aria-hidden="true"></span></label>`;
const mode=()=>cfg().mode||'one';
function row(k,icon,n,under,cls=''){const on=!!sec()[k]||under,each=mode()==='each';
  return `<li class="slr ${cls}"><i>${icon}</i><span>${esc(n)}${under?`<small class="mut">${T('مع المجموعة','With the group')}</small>`:''}</span>${on&&!under&&each?`<button class="btn sm" type="button" data-act="slNew" data-v="${k}">🔢 ${T('غيّر الرقم','Change PIN')}</button>`:''}${sw(k,on||wait===k,under,T('رقم سري: ','PIN: ')+n)}${wait===k?`<form class="slp" data-form="slPin" data-k="${k}" novalidate>${pinField('slN',T('الرقم السري لهالقسم (4 أرقام أو أكثر)','PIN for this section (4+ digits)'))}<button class="btn p">💾 ${T('احفظ','Save')}</button><button class="btn" type="button" data-act="slCancel">${T('إلغاء','Cancel')}</button><p class="err" role="alert"></p></form>`:''}</li>`}
export const times=v=>[[1,T('دقيقة','1 minute')],[5,T('5 دقايق','5 minutes')],[10,T('10 دقايق','10 minutes')],[15,T('ربع ساعة','15 minutes')],[30,T('نص ساعة','30 minutes')],[60,T('ساعة','1 hour')],[0,T('لما ينقفل الموقع بس','Only when the site locks')]].map(([n,l])=>`<option value="${n}" ${+v===n?'selected':''}>${l}</option>`).join('');
export function lockBody(){const S=sec(),m=mode(),n=Object.keys(S).length;
  return `<section class="panel" data-op="1"><h2>🔢 ${T('رقم سري للأقسام','Section PINs')}</h2><p class="mut">${T('اختار شو بدك يكون عليه رقم سري. القسم بيضل ظاهر بالقائمة وعليه 🔒، وما بينفتح إلا بالرقم.','Choose what needs a PIN. A locked section stays in the menu with 🔒 and opens only with the PIN.')}</p>
   <div class="seg" role="group" aria-label="${T('نوع الرقم','PIN type')}"><button type="button" data-act="slMode" data-v="one" aria-pressed="${m==='one'}">🔑 ${T('رقم واحد للكل','One PIN for all')}</button><button type="button" data-act="slMode" data-v="each" aria-pressed="${m==='each'}">🔢 ${T('رقم لكل قسم','A PIN per section')}</button></div>
   ${m==='one'?`<form class="slp" data-form="slOne" novalidate>${pinField('slU',cfg().pin?T('غيّر الرقم الموحّد','Change the shared PIN'):T('الرقم الموحّد (4 أرقام أو أكثر)','Shared PIN (4+ digits)'))}<button class="btn p">💾 ${T('احفظ','Save')}</button>${cfg().pin?`<span class="badge">✓ ${T('محطوط','Set')}</span>`:''}<p class="err" role="alert"></p></form>`:''}
   <div class="f slm"><label for="slMin">${T('بيرجع ينقفل لحاله بعد','Locks again after')}</label><select id="slMin" data-change="slMin">${times(mins())}</select></div>
   ${n?`<p class="info">🔒 ${T('عليهم رقم سري','With a PIN')}: ${n} <button class="btn sm" type="button" data-act="slLockNow">${T('اقفلهم هلأ','Lock them now')}</button></p>`:''}
   ${GROUPS.map(g=>{const L=g.items.filter(s=>!NEVER.has(g.id+'/'+s.id)&&!ALIAS[g.id+'/'+s.id]),c=S[g.id]?L.length:L.filter(s=>S[g.id+'/'+s.id]).length;
     return `<details class="slg c-${g.id}" id="sl_${g.id}" ${wait.split('/')[0]===g.id?'open':''}><summary><i>${g.icon}</i><b>${esc(pick(g.name))}</b>${c?`<span class="badge">🔒 ${c}</span>`:''}<span class="chev" aria-hidden="true"></span></summary><ul>${NEVER.has(g.id)?'':row(g.id,'🗂️',T('المجموعة كلها','The whole group'),false,'all')}${L.map(s=>OWN.has(g.id+'/'+s.id)?`<li class="slr"><i>${s.icon}</i><span>${esc(pick(s.name))}<small class="mut">${T('مقفولة أصلاً بكلمة سر الموقع','Already locked by the site password')}</small></span>🔐</li>`:row(g.id+'/'+s.id,s.icon,pick(s.name),!!S[g.id])).join('')}</ul></details>`}).join('')}
   <p class="mut">ℹ️ ${T('القفل بيخبّي القسم وملخصه من الرئيسية وتقاريره والبحث. الإحصائيات وصافي الثروة بيجمعوا من كل الأقسام: إذا بدك تخبّيهم، اقفل مجموعة «التقارير» كمان.','A lock hides the section, its home summary, its reports and search results. Statistics and net worth add up everything: lock the Reports group too if you want them hidden.')}</p></section>`}
changes.slMin=i=>put({min:+i.value});
changes.slTog=async i=>{const k=i.dataset.v,S={...sec()};
  if(!i.checked){const had=!!S[k];delete S[k];open.delete(k);wait='';return had?put({sec:S}):data.redraw()}
  if(mode()==='each'){wait=k;data.redraw();$('#slN')?.focus();return}
  if(!cfg().pin){i.checked=false;toast(T('حط الرقم الموحّد أول من فوق','Set the shared PIN above first'));$('#slU')?.focus();return}
  S[k]=1;await put({sec:S});toast('🔒 '+nameOf(k))};
actions.slNew=k=>{wait=k;data.redraw();$('#slN')?.focus()};
actions.slCancel=()=>{wait='';data.redraw()};
const short=()=>T('الرقم لازم يكون 4 أرقام أو أكثر','The PIN needs 4 or more digits');
forms.slPin=async f=>{const p=pinOf($('#slN').value),k=f.dataset.k;if(!pinOk(p))return say(f,short());const h=await mkPin(p);wait='';open.delete(k);$('#slN').value='';await put({mode:'each',sec:{...sec(),[k]:h}});toast('🔒 '+nameOf(k))};
forms.slOne=async f=>{const p=pinOf($('#slU').value);if(!pinOk(p))return say(f,short());$('#slU').value='';await put({pin:await mkPin(p)});toast(T('✓ انحفظ الرقم الموحّد','✓ Shared PIN saved'))};
/* من موحّد لمنفصل: كل قسم بياخد الرقم الموحّد لحد ما تغيّره. وبالعكس: إذا ما في رقم موحّد، بياخد رقم أول قسم */
actions.slMode=async m=>{if(m===mode())return;const S=sec(),c=cfg(),K=Object.keys(S),all=f=>Object.fromEntries(K.map(k=>[k,f(k)]));wait='';
  if(m==='each')return put({mode:m,sec:all(()=>c.pin)});
  const pin=c.pin||S[K[0]]||null;await put({mode:m,pin,sec:all(()=>1)});if(K.length)toast(c.pin?T('رجع الرقم الموحّد لكل الأقسام','The shared PIN is back for all sections'):T('الرقم الموحّد صار رقم أول قسم. غيّره إذا بدك.','The first section PIN is now shared. Change it if you like.'))};
