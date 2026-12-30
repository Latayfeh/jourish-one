/* راس التقارير الموحّد: العنوان على اليمين، الشعار على اليسار، وسطر التواصل تحتهم. والاسم والتوقيع من الإعدادات.
   هالمعلومات بتنحفظ مشفّرة بسجل المستخدم، ومش مكتوبة بكود الموقع */
import * as data from './data.js';
import {me} from './vault.js';
import {prefs} from './prefs.js';
import {textDir} from './textdir.js';
import {S as LS,loadS} from './lg_shim.js';
import {esc,norm,actions,changes,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,rec=()=>(me()&&data.get('user',me().id))||{};
/* الاسم المحفوظ تحت الشعار، والعنوان، وسطر التواصل. الموبايل والإيميل: اللي انكتبوا بالإعدادات، وإلا من صفحة صاحب الموقع بالأشخاص */
const ar=s=>/[\u0621-\u064A]/.test(s||''),fl=s=>{const q=norm(s||'').split(' ').filter(Boolean);return q.length>1?q[0]+' '+q.at(-1):''};
function mine(n){const L=data.list('person').filter(p=>!p._del),by=id=>id&&L.find(p=>p.id===id),u=rec(),H=data.list('heir').filter(h=>!h._del),a=by((H.find(h=>u.hlMe&&h.short===u.hlMe)||H.find(h=>/^(أنا|انا)$/.test(String(h.role||'').trim())))?.person);
  const w=fl(n),M=w?L.filter(p=>fl(p.name)===w||fl(p.en)===w):[],Q=M.filter(p=>p.phone||p.email);return Q.length===1?Q[0]:M.length===1?M[0]:a||by(localStorage.getItem('j1.tme'))||{}}
/* الترويسة بالعربي: إذا الاسم المحفوظ إنجليزي بناخذ الاسم العربي (الأول والأخير) من صفحته بالأشخاص */
export function headInfo(){const r=rec(),N=[r.rname,r.signName,r.shown,me()?.name].filter(Boolean),raw=r.rname||N.find(ar)||N[0]||'Jourish One',p=mine(raw),w=(p.name||'').trim().split(/\s+/),name=r.rname||ar(raw)||!ar(p.name)||prefs.lang==='en'?raw:[w[0],w.length>1?w.at(-1):''].join(' ').trim(),line=r.rline||'',ph=r.rph||(/\d[\d\s-]{6,}/.test(line)?'':p.phone||''),em=r.rem||(/@/.test(line)?'':p.email||'');
  return {logo:r.logo,name,title:r.rhead||T('الموقع الرسمي','Official site')+' – '+name,line,ph,em,okName:ar(name)||!!r.rname,contact:!!(ph||/\d{6}/.test(line.replace(/[\s-]/g,'')))&&!!(em||/@/.test(line))}}
/* خانات سريعة بأول مركز التقارير إذا ناقص شي */
export const quickHead=()=>{const h=headInfo();if(h.contact&&h.okName)return '';return `<section class="panel np"><h2>🖨 ${T('كمّل راس التقرير','Complete the report header')}</h2><p class="mut">${T('مرة وحدة بس، وبيطلعوا على كل تقرير. بينحفظوا مشفّرين مع بياناتك.','Only once; shown on every report and stored encrypted.')}</p><form data-form="letterq" novalidate class="rpbar">
  <label class="fld"><span>${T('الاسم بالعربي','Name')}</span><input id="lqn" dir="auto" maxlength="80" value="${esc(h.okName?h.name:'')}"></label><label class="fld"><span>📱 ${T('الموبايل','Mobile')}</span><input id="lqp" type="tel" dir="ltr" maxlength="60" value="${esc(h.ph)}"></label><label class="fld"><span>✉️ ${T('الإيميل','E-mail')}</span><input id="lqe" type="email" dir="ltr" maxlength="100" value="${esc(h.em)}"></label><button class="btn p">💾 ${T('حفظ','Save')}</button></form></section>`};
/* تقارير المحل: شعار المحل واسمه على اليمين (من إعدادات المحل، أو اللي انحط هون)، وشعار صاحب الموقع على اليسار */
export function shopInfo(){try{loadS()}catch{}const r=rec(),s=LS.shop||{},en=prefs.lang==='en';return {logo:r.slogo||s.logo||'',name:r.sname||(en&&s.en)||s.nm||'',ph:r.sph||'',em:r.sem||'',line:r.sline||''}}
const SHOPREP=/^(shopp|shopr|sal|shop|scar|scont|spart|semp)$/;
export const isShop=p=>p.dataset.rk?SHOPREP.test(p.dataset.rk):/^#\/shop(\/|$)/.test(location.hash);
export const headHtml=shop=>{const h=headInfo(),m=shop?shopInfo():null,sh=m&&(m.logo||m.name)?m:null;if(sh){if(sh.ph||sh.em||sh.line)Object.assign(h,{ph:sh.ph,em:sh.em,line:sh.line});if(sh.name)h.title=sh.name}const C=[h.line&&`<span dir="auto">${esc(h.line)}</span>`,h.ph&&`<span>📱 <bdi dir="ltr">${esc(h.ph)}</bdi></span>`,h.em&&`<span>✉️ <bdi dir="ltr">${esc(h.em)}</bdi></span>`].filter(Boolean);return `<div class="lh${sh?' shop':''}">${sh?`<div class="lhg lhs">${sh.logo?`<img alt="" src="${esc(sh.logo)}">`:'<i>🏪</i>'}${sh.name?`<b>${esc(sh.name)}</b>`:''}</div>`:''}<div class="lht"><b>${esc(h.title)}</b></div><div class="lhg">${h.logo?`<img alt="" src="${esc(h.logo)}">`:'<i>J1</i>'}<b>${esc(h.name)}</b></div>${C.length?`<p>${C.join('')}</p>`:''}</div>`};
/* كل ورقة بتنعرض (تقارير، خزنة، إرث، شاشات القديم) بتاخذ نفس الراس مرة وحدة */
export function dress(root=document){if(!me())return;for(const p of root.querySelectorAll('.paper')){if(!p.querySelector('.lh'))p.insertAdjacentHTML('afterbegin',headHtml(isShop(p)));const s=p.querySelector('.sig>.sg0'),r=rec();if(s&&(r.sign||r.signName)){s.className='sg';s.innerHTML=signHtml()}stampIt(p)}textDir(root)}
/* ---- الختم: التوقيع والاسم بالعربي والإنجليزي وتاريخ يوم الطباعة. بيطلع بدل التوقيع على أي ورقة لما يكون شغّال ---- */
/* الختم والتوقيع مطفيين من الأول بكل تقرير، وبيرجعوا مطفيين لما تطلع منه */
let ON=false;
export const stampOn=()=>ON;
const stBtn=()=>`<button type="button" class="btn sm stbt" data-act="stampTg" aria-pressed="${ON}">🔏 ${ON?T('شيل الختم والتوقيع','Remove stamp and signature'):T('ضيف الختم والتوقيع','Add stamp and signature')}</button>`;
export const stampBtn=stBtn;
export const setStamp=v=>{ON=!!v;for(const p of document.querySelectorAll('.paper'))stampIt(p);for(const b of document.querySelectorAll('.stbt'))b.outerHTML=stBtn()};
actions.stampTg=()=>{setStamp(!ON);document.querySelector('#rep[open] .stbt,#lgmodal .stbt,#main .stbt')?.focus({preventScroll:true})};
addEventListener('hashchange',()=>{if(ON)setStamp(false)});
const two=s=>{const w=String(s||'').trim().split(/\s+/).filter(Boolean);return w.length>1?w[0]+' '+w.at(-1):w[0]||''};
export function stampNames(){const r=rec(),n=headInfo().name,p=mine(n);return {a:r.stA||(ar(n)?n:ar(p.name)?two(p.name):''),e:r.stE||two(p.en)||(ar(n)?'':n)}}
const dmy=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()}`};
export function stampSvg(){const r=rec(),{a,e}=stampNames(),s=r.sign,x=s?468:325,W=s?300:560,both=a&&e,fit=(t,z,k)=>Math.min(z,Math.floor(W/(Math.max(1,t.length)*k))),gem=(X,Y)=>`<path d="M${X} ${Y-7}l7 7-7 7-7-7z" fill="#16308c"/>`;
  /* 650×300 = 6.5×3 سم بالطباعة */
  return `<svg viewBox="0 0 650 300" role="img" aria-label="${esc(T('ختم','Stamp')+' '+(a||e))}"><g fill="none" stroke="#16308c"><rect x="4" y="4" width="642" height="292" rx="22" stroke-width="7"/><rect x="16" y="16" width="618" height="268" rx="12" stroke-width="2.2"/>${s?'<path d="M304 36V98M304 134V200" stroke-width="2.6"/>':''}${both?`<path d="M${x-130} 122H${x-18}M${x+18} 122H${x+130}" stroke-width="2.6"/>`:''}<path d="M30 218H620" stroke-width="2.6"/></g>${s?gem(304,116):''}${both?gem(x,122):''}${s?`<image href="${esc(s)}" x="28" y="30" width="264" height="176" preserveAspectRatio="xMidYMid meet"/>`:''}${a?`<text class="sta" x="${x}" y="${both?96:136}" direction="rtl" font-size="${fit(a,78,.36)}">${esc(a)}</text>`:''}${e?`<text class="ste" x="${x}" y="${both?178:134}" direction="ltr" font-size="${fit(e,44,.59)}">${esc(e)}</text>`:''}<text class="stl" x="500" y="264" direction="rtl" font-size="44" fill="#16308c">${T('تاريخ الطباعة','Print date')}</text><text class="std" x="196" y="267" direction="ltr" font-size="46" fill="#16308c">${dmy()}</text></svg>`}
/* نفس الورقة بتنرسم أكثر من مرة: دايماً ختم واحد بتاريخ هلأ. وفوق الورقة إشارة التشغيل، إلا بنافذة التقرير لأنها بشريطها */
/* شاشات القديم عندها صورة توقيع لحالها من إعدادات القديم: التوقيع المحفوظ هون هو المعتمد بكل مكان */
const OLDS='.sigft img,.sgon img',oldSign=p=>{const s=rec().sign;if(s)for(const i of p.querySelectorAll(OLDS))if(i.getAttribute('src')!==s)i.setAttribute('src',s)};
/* بعد تغيير الصورة: كل ختم وتوقيع ظاهر هلأ بيتبدّل فوراً */
const fresh=()=>{for(const b of document.querySelectorAll('.stmp .smps'))b.innerHTML=stampSvg();for(const s of document.querySelectorAll('.paper .sg'))s.innerHTML=signHtml();for(const p of document.querySelectorAll('.paper'))oldSign(p)};
/* خانة «التاريخ» جنب التوقيع والطرف الثاني: بتتعبّى بتاريخ الطباعة */
const dateSlot=p=>{const d=p.querySelector('.sig>div:last-child');if(!d)return;const b=d.querySelector('.sgd');if(b)b.textContent=dmy();else if(/^(التاريخ|Date)$/.test(d.textContent.trim()))d.insertAdjacentHTML('afterbegin',`<b class="sgd" dir="ltr">${dmy()}</b>`)};
function stampIt(p){oldSign(p);dateSlot(p);if(p.classList.contains('lhp')||p.closest('#rprint'))return;const on=stampOn(),g=p.querySelector('.sig');let b=p.querySelector(':scope>.stmp');p.classList.toggle('stamped',on);
  /* آخر الورقة قطعة وحدة: خانة الطرف الثاني (إذا مطلوبة) والختم جنبها، بدل سطر التواقيع كله */
  const two=!!g&&/الطرف الثاني|Second party/.test(g.textContent);
  if(!on)b?.remove();else{if(!b){b=document.createElement('div');b.className='stmp';p.append(b)}b.innerHTML=`<div class="smpw">${two?`<div class="smp2">${T('توقيع الطرف الثاني','Second party')}</div>`:''}<div class="smps">${stampSvg()}</div></div>`}
  /* نفس الزر تحت الورقة، عند مكان الختم */
  if(p.nextElementSibling?.classList.contains('stck2'))p.nextElementSibling.remove();p.insertAdjacentHTML('afterend',`<p class="stck2 np">${stBtn()}</p>`);
  const box=p.closest('#main,#lgmodal');if(box&&!p.closest('#rep')&&!box.querySelector('.stck'))p.insertAdjacentHTML('beforebegin',`<p class="stck np">${stBtn()}</p>`)}
export const signHtml=()=>{const r=rec();return `${r.sign?`<img alt="" src="${esc(r.sign)}">`:''}<span>${esc(r.signName||T('التوقيع','Signature'))}</span>`};
export const letterBody=()=>{const r=rec();return `<section class="panel"><h2>🖨 ${T('راس التقارير والتوقيع','Report header & signature')}</h2><p class="mut">${T('بيطلعوا على كل تقرير وكل ورقة بتنطبع. بينحفظوا مشفّرين مع بياناتك.','Shown on every printed report. Stored encrypted with your data.')}</p>
  <form data-form="letter" novalidate><div class="f"><label for="lhh">${T('عنوان الراس','Header title')}</label><input id="lhh" dir="auto" maxlength="80" value="${esc(r.rhead||'')}" placeholder="${esc(headInfo().title)}"></div>
  <div class="f"><label for="lhn">${T('الاسم تحت الشعار','Name under the logo')}</label><input id="lhn" dir="auto" maxlength="80" value="${esc(r.rname||'')}" placeholder="${esc(headInfo().name)}"></div>
  <div class="f"><label for="lhp">📱 ${T('الموبايل','Mobile')}</label><input id="lhp" type="tel" dir="ltr" maxlength="60" value="${esc(r.rph||'')}" placeholder="${esc(headInfo().ph)}"></div>
  <div class="f"><label for="lhe">✉️ ${T('الإيميل','E-mail')}</label><input id="lhe" type="email" dir="ltr" maxlength="100" value="${esc(r.rem||'')}" placeholder="${esc(headInfo().em)}"></div>
  <div class="f"><label for="lhl">${T('سطر إضافي (العنوان مثلاً)','Extra line (address)')}</label><input id="lhl" dir="auto" maxlength="200" value="${esc(r.rline||'')}" placeholder="${esc(T('الدولة – المدينة','Country – city'))}"></div>
  <div class="f"><label for="lhs">${T('الاسم تحت التوقيع','Name under the signature')}</label><input id="lhs" dir="auto" maxlength="80" value="${esc(r.signName||'')}"></div>
  <h3>🔏 ${T('الختم','Stamp')}</h3><p class="mut">${T('توقيعك واسمك، وتاريخ يوم الطباعة بينكتب لحاله. بيطلع بس لما تكبس «🔏 ضيف الختم والتوقيع» بالتقرير.','Your signature and name with the print date. Shown only when you press Add stamp and signature on a report.')}</p>
  <div class="f"><label for="lta">${T('الاسم بالعربي على الختم','Arabic name on the stamp')}</label><input id="lta" dir="rtl" maxlength="40" value="${esc(r.stA||'')}" placeholder="${esc(stampNames().a)}"></div>
  <div class="f"><label for="lte">${T('الاسم بالإنجليزي على الختم','English name on the stamp')}</label><input id="lte" dir="ltr" maxlength="40" value="${esc(r.stE||'')}" placeholder="${esc(stampNames().e)}"></div>
  <div class="stmp"><div class="smps">${stampSvg()}</div></div>${r.sign?'':`<p class="info">✍️ ${T('حط صورة توقيعك من الزر تحت حتى يطلع جوّا الختم.','Add your signature image below to show it in the stamp.')}</p>`}
  <h3>🏪 ${T('تقارير المحل','Shop reports')}</h3><p class="mut">${T('شعار المحل واسمه بيطلعوا على اليمين بتقارير المحل بس. الفاضي بياخذ من إعدادات المحل، والموبايل والإيميل الفاضيين بياخذوا تبعونك.','Shown on shop reports only. Blanks use the shop settings, and your own contact.')}</p>
  <div class="f"><label for="lsn">${T('اسم المحل','Shop name')}</label><input id="lsn" dir="auto" maxlength="80" value="${esc(r.sname||'')}" placeholder="${esc(shopInfo().name)}"></div>
  <div class="f"><label for="lsp">📱 ${T('موبايل المحل (اختياري)','Shop mobile (optional)')}</label><input id="lsp" type="tel" dir="ltr" maxlength="60" value="${esc(r.sph||'')}"></div>
  <div class="f"><label for="lse">✉️ ${T('إيميل المحل (اختياري)','Shop e-mail (optional)')}</label><input id="lse" type="email" dir="ltr" maxlength="100" value="${esc(r.sem||'')}"></div>
  <div class="f"><label for="lsl">${T('عنوان المحل (اختياري)','Shop address (optional)')}</label><input id="lsl" dir="auto" maxlength="200" value="${esc(r.sline||'')}"></div>
  <div class="row start"><label class="btn">🏪 ${shopInfo().logo?T('غيّر شعار المحل','Change shop logo'):T('حط شعار المحل','Add shop logo')}<input type="file" class="vh" accept="image/*" data-change="shopPic"></label>${r.slogo?`<button type="button" class="btn" data-act="shopPicOff">🗑 ${T('شيل هالشعار','Remove this logo')}</button>`:''}</div>
  <div class="row start"><button class="btn p">💾 ${T('حفظ','Save')}</button><label class="btn">✍️ ${r.sign?T('غيّر صورة التوقيع','Change signature image'):T('حط صورة التوقيع','Add signature image')}<input type="file" class="vh" accept="image/*" data-change="signPic"></label>${r.sign?`<button type="button" class="btn" data-act="signOff">🗑 ${T('شيل التوقيع','Remove signature')}</button>`:''}</div></form>
  <p class="mut">${T('الشعار بيتغيّر من «الحساب وكلمة السر». والتوقيع بيطلع جوّا الختم.','The logo is set in Account & password. The signature prints inside the stamp.')}</p>
  <article class="paper lhp">${headHtml()}<div class="sig"><div class="sg">${signHtml()}</div></div></article>${shopInfo().logo||shopInfo().name?`<h3>🏪 ${T('هيك بيطلع بتقارير المحل','On shop reports')}</h3><article class="paper lhp">${headHtml(true)}</article>`:''}</section>`};
const keep=f=>data.save('user',me().id,f);
forms.letterq=async f=>{const v=i=>f[i].value.trim(),o={};for(const [i,k] of [['lqn','rname'],['lqp','rph'],['lqe','rem']])if(v(i))o[k]=v(i);if(!Object.keys(o).length)return toast(T('اكتب الموبايل أو الإيميل أول','Type the mobile or e-mail first'));await keep(o);toast(T('✓ انحفظ على كل التقارير','✓ Saved for all reports'));data.redraw()};
forms.letter=async f=>{await keep({rhead:f.lhh.value.trim(),rline:f.lhl.value.trim(),signName:f.lhs.value.trim(),...(f.lhn?{rname:f.lhn.value.trim(),rph:f.lhp.value.trim(),rem:f.lhe.value.trim()}:{}),...(f.lta?{stA:f.lta.value.trim(),stE:f.lte.value.trim()}:{}),...(f.lsn?{sname:f.lsn.value.trim(),sph:f.lsp.value.trim(),sem:f.lse.value.trim(),sline:f.lsl.value.trim()}:{})});toast(T('✓ انحفظ','✓ Saved'))};
actions.shopPicOff=async()=>{await keep({slogo:''})};
changes.shopPic=async i=>{try{const b=await createImageBitmap(i.files[0],{imageOrientation:'from-image'}),s=Math.min(1,360/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);
  await keep({slogo:c.toDataURL('image/png')});toast(T('✓ انحفظ شعار المحل','✓ Shop logo saved'))}catch(e){console.warn('shop logo',e?.name);toast(T('الصورة ما انفتحت','Could not open the image'))}};
actions.signOff=async()=>{await keep({sign:''});fresh()};
/* الخلفية البيضا بتصير شفافة حتى يبيّن التوقيع لحاله */
changes.signPic=async i=>{try{const b=await createImageBitmap(i.files[0],{imageOrientation:'from-image'}),s=Math.min(1,420/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4){const l=(p[k]+p[k+1]+p[k+2])/3;if(l>165)p[k+3]=Math.min(p[k+3],Math.max(0,(225-l)/60*255))}x.putImageData(d,0,0);
  await keep({sign:c.toDataURL('image/png')});fresh();toast(T('✓ انحفظ التوقيع','✓ Signature saved'))}catch(e){console.warn('sign',e?.name);toast(T('الصورة ما انفتحت','Could not open the image'))}};

/* تقارير الشاشات المنقولة بتنفتح بنافذة لحالها: كمان بتاخذ نفس الترويسة */
let MODAL=false;const MN=document.getElementById('main');if(MN)new MutationObserver(()=>{const b=document.getElementById('lgmodal');if(!b){if(MODAL){MODAL=false;if(ON)setStamp(false)}return}MODAL=true;if([...b.querySelectorAll('.paper')].some(p=>!p.querySelector('.lh')))dress(b);oldSign(b)}).observe(MN,{childList:true,subtree:true});
