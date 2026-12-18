/* راس التقارير الموحّد: العنوان على اليمين، الشعار على اليسار، وسطر التواصل تحتهم. والاسم والتوقيع من الإعدادات.
   هالمعلومات بتنحفظ مشفّرة بسجل المستخدم، ومش مكتوبة بكود الموقع */
import * as data from './data.js';
import {me} from './vault.js';
import {prefs} from './prefs.js';
import {esc,norm,actions,changes,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,rec=()=>(me()&&data.get('user',me().id))||{};
/* الاسم المحفوظ تحت الشعار، والعنوان، وسطر التواصل. الموبايل والإيميل: اللي انكتبوا بالإعدادات، وإلا من صفحة صاحب الموقع بالأشخاص */
const mine=n=>{const L=data.list('person').filter(p=>!p._del),a=localStorage.getItem('j1.tme'),w=norm(n).split(' '),x=a&&L.find(p=>p.id===a);if(x)return x;const M=w.length>1?L.filter(p=>{const q=norm(p.name||'').split(' ');return q[0]===w[0]&&q.at(-1)===w.at(-1)&&(p.phone||p.email)}):[];return M.length===1?M[0]:{}};
export function headInfo(){const r=rec(),name=r.rname||r.signName||r.shown||me()?.name||'Jourish One',p=mine(name),line=r.rline||'',ph=r.rph||(/\d[\d\s-]{6,}/.test(line)?'':p.phone||''),em=r.rem||(/@/.test(line)?'':p.email||'');
  return {logo:r.logo,name,title:r.rhead||T('الموقع الرسمي','Official site')+' – '+name,line,ph,em,contact:!!(ph||em||/\d{6}|@/.test(line.replace(/[\s-]/g,'')))}}
export const headHtml=()=>{const h=headInfo(),C=[h.line&&`<span dir="auto">${esc(h.line)}</span>`,h.ph&&`<span>📱 <bdi dir="ltr">${esc(h.ph)}</bdi></span>`,h.em&&`<span>✉️ <bdi dir="ltr">${esc(h.em)}</bdi></span>`].filter(Boolean);return `<div class="lh"><div class="lht"><b>${esc(h.title)}</b></div><div class="lhg">${h.logo?`<img alt="" src="${esc(h.logo)}">`:'<i>J1</i>'}<b>${esc(h.name)}</b></div>${C.length?`<p>${C.join('')}</p>`:''}</div>`};
/* كل ورقة بتنعرض (تقارير، خزنة، إرث، شاشات القديم) بتاخذ نفس الراس مرة وحدة */
export function dress(root=document){if(!me())return;for(const p of root.querySelectorAll('.paper')){if(!p.querySelector('.lh'))p.insertAdjacentHTML('afterbegin',headHtml());const s=p.querySelector('.sig>.sg0'),r=rec();if(s&&(r.sign||r.signName)){s.className='sg';s.innerHTML=signHtml()}}}
export const signHtml=()=>{const r=rec();return `${r.sign?`<img alt="" src="${esc(r.sign)}">`:''}<span>${esc(r.signName||T('التوقيع','Signature'))}</span>`};
export const letterBody=()=>{const r=rec();return `<section class="panel"><h2>🖨 ${T('راس التقارير والتوقيع','Report header & signature')}</h2><p class="mut">${T('بيطلعوا على كل تقرير وكل ورقة بتنطبع. بينحفظوا مشفّرين مع بياناتك.','Shown on every printed report. Stored encrypted with your data.')}</p>
  <form data-form="letter" novalidate><div class="f"><label for="lhh">${T('عنوان الراس','Header title')}</label><input id="lhh" dir="auto" maxlength="80" value="${esc(r.rhead||'')}" placeholder="${esc(headInfo().title)}"></div>
  <div class="f"><label for="lhn">${T('الاسم تحت الشعار','Name under the logo')}</label><input id="lhn" dir="auto" maxlength="80" value="${esc(r.rname||'')}" placeholder="${esc(headInfo().name)}"></div>
  <div class="f"><label for="lhp">📱 ${T('الموبايل','Mobile')}</label><input id="lhp" type="tel" dir="ltr" maxlength="60" value="${esc(r.rph||'')}" placeholder="${esc(headInfo().ph)}"></div>
  <div class="f"><label for="lhe">✉️ ${T('الإيميل','E-mail')}</label><input id="lhe" type="email" dir="ltr" maxlength="100" value="${esc(r.rem||'')}" placeholder="${esc(headInfo().em)}"></div>
  <div class="f"><label for="lhl">${T('سطر إضافي (العنوان مثلاً)','Extra line (address)')}</label><input id="lhl" dir="auto" maxlength="200" value="${esc(r.rline||'')}" placeholder="${esc(T('الدولة – المدينة','Country – city'))}"></div>
  <div class="f"><label for="lhs">${T('الاسم تحت التوقيع','Name under the signature')}</label><input id="lhs" dir="auto" maxlength="80" value="${esc(r.signName||'')}"></div>
  <div class="row start"><button class="btn p">💾 ${T('حفظ','Save')}</button><label class="btn">✍️ ${r.sign?T('غيّر صورة التوقيع','Change signature image'):T('حط صورة التوقيع','Add signature image')}<input type="file" class="vh" accept="image/*" data-change="signPic"></label>${r.sign?`<button type="button" class="btn" data-act="signOff">🗑 ${T('شيل التوقيع','Remove signature')}</button>`:''}</div></form>
  <p class="mut">${T('الشعار بيتغيّر من «المستخدمين والأمان». والتوقيع بيطلع لما تشغّل «توقيع» بشاشة التقرير.','The logo is set in Users & security. Tick Signature in the report window to print it.')}</p>
  <article class="paper lhp">${headHtml()}<div class="sig"><div class="sg">${signHtml()}</div></div></article></section>`};
const keep=f=>data.save('user',me().id,f);
forms.letter=async f=>{await keep({rhead:f.lhh.value.trim(),rline:f.lhl.value.trim(),signName:f.lhs.value.trim(),...(f.lhn?{rname:f.lhn.value.trim(),rph:f.lhp.value.trim(),rem:f.lhe.value.trim()}:{})});toast(T('✓ انحفظ','✓ Saved'))};
actions.signOff=async()=>{await keep({sign:''})};
/* الخلفية البيضا بتصير شفافة حتى يبيّن التوقيع لحاله */
changes.signPic=async i=>{try{const b=await createImageBitmap(i.files[0],{imageOrientation:'from-image'}),s=Math.min(1,420/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4){const l=(p[k]+p[k+1]+p[k+2])/3;if(l>165)p[k+3]=Math.min(p[k+3],Math.max(0,(225-l)/60*255))}x.putImageData(d,0,0);
  await keep({sign:c.toDataURL('image/png')});toast(T('✓ انحفظ التوقيع','✓ Signature saved'))}catch(e){console.warn('sign',e?.name);toast(T('الصورة ما انفتحت','Could not open the image'))}};

/* تقارير الشاشات المنقولة بتنفتح بنافذة لحالها: كمان بتاخذ نفس الترويسة */
const MN=document.getElementById('main');if(MN)new MutationObserver(()=>{const b=document.getElementById('lgmodal');if(b&&[...b.querySelectorAll('.paper')].some(p=>!p.querySelector('.lh')))dress(b)}).observe(MN,{childList:true,subtree:true});
