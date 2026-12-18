/* راس التقارير الموحّد: العنوان على اليمين، الشعار على اليسار، وسطر التواصل تحتهم. والاسم والتوقيع من الإعدادات.
   هالمعلومات بتنحفظ مشفّرة بسجل المستخدم، ومش مكتوبة بكود الموقع */
import * as data from './data.js';
import {me} from './vault.js';
import {prefs} from './prefs.js';
import {esc,actions,changes,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,rec=()=>(me()&&data.get('user',me().id))||{};
export const headHtml=()=>{const r=rec(),l=r.logo,n=r.rhead||r.shown||me()?.name||'Jourish One';return `<div class="lh"><div class="lht"><b>${esc(n)}</b></div>${l?`<img alt="" src="${esc(l)}">`:'<i>J1</i>'}${r.rline?`<p dir="auto">${esc(r.rline)}</p>`:''}</div>`};
/* كل ورقة بتنعرض (تقارير، خزنة، إرث، شاشات القديم) بتاخذ نفس الراس مرة وحدة */
export function dress(root=document){if(!me())return;for(const p of root.querySelectorAll('.paper')){if(!p.querySelector('.lh'))p.insertAdjacentHTML('afterbegin',headHtml());const s=p.querySelector('.sig>.sg0'),r=rec();if(s&&(r.sign||r.signName)){s.className='sg';s.innerHTML=signHtml()}}}
export const signHtml=()=>{const r=rec();return `${r.sign?`<img alt="" src="${esc(r.sign)}">`:''}<span>${esc(r.signName||T('التوقيع','Signature'))}</span>`};
export const letterBody=()=>{const r=rec();return `<section class="panel"><h2>🖨 ${T('راس التقارير والتوقيع','Report header & signature')}</h2><p class="mut">${T('بيطلعوا على كل تقرير وكل ورقة بتنطبع. بينحفظوا مشفّرين مع بياناتك.','Shown on every printed report. Stored encrypted with your data.')}</p>
  <form data-form="letter" novalidate><div class="f"><label for="lhh">${T('عنوان الراس','Header title')}</label><input id="lhh" dir="auto" maxlength="80" value="${esc(r.rhead||'')}" placeholder="${esc(T('مثال: الموقع الرسمي – الاسم','Example: Official site – name'))}"></div>
  <div class="f"><label for="lhl">${T('سطر العنوان والتواصل','Address & contact line')}</label><input id="lhl" dir="auto" maxlength="200" value="${esc(r.rline||'')}" placeholder="${esc(T('الدولة – المدينة – الموبايل – الإيميل','Country – city – mobile – e-mail'))}"></div>
  <div class="f"><label for="lhs">${T('الاسم تحت التوقيع','Name under the signature')}</label><input id="lhs" dir="auto" maxlength="80" value="${esc(r.signName||'')}"></div>
  <div class="row start"><button class="btn p">💾 ${T('حفظ','Save')}</button><label class="btn">✍️ ${r.sign?T('غيّر صورة التوقيع','Change signature image'):T('حط صورة التوقيع','Add signature image')}<input type="file" class="vh" accept="image/*" data-change="signPic"></label>${r.sign?`<button type="button" class="btn" data-act="signOff">🗑 ${T('شيل التوقيع','Remove signature')}</button>`:''}</div></form>
  <p class="mut">${T('الشعار بيتغيّر من «المستخدمين والأمان». والتوقيع بيطلع لما تشغّل «توقيع» بشاشة التقرير.','The logo is set in Users & security. Tick Signature in the report window to print it.')}</p>
  <article class="paper lhp">${headHtml()}<div class="sig"><div class="sg">${signHtml()}</div></div></article></section>`};
const keep=f=>data.save('user',me().id,f);
forms.letter=async f=>{await keep({rhead:f.lhh.value.trim(),rline:f.lhl.value.trim(),signName:f.lhs.value.trim()});toast(T('✓ انحفظ','✓ Saved'))};
actions.signOff=async()=>{await keep({sign:''})};
/* الخلفية البيضا بتصير شفافة حتى يبيّن التوقيع لحاله */
changes.signPic=async i=>{try{const b=await createImageBitmap(i.files[0],{imageOrientation:'from-image'}),s=Math.min(1,420/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4){const l=(p[k]+p[k+1]+p[k+2])/3;if(l>165)p[k+3]=Math.min(p[k+3],Math.max(0,(225-l)/60*255))}x.putImageData(d,0,0);
  await keep({sign:c.toDataURL('image/png')});toast(T('✓ انحفظ التوقيع','✓ Signature saved'))}catch(e){console.warn('sign',e?.name);toast(T('الصورة ما انفتحت','Could not open the image'))}};
