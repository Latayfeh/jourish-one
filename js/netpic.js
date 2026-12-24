/* صورة من النت: شاشة صغيرة فيها الاسم (قابل للتعديل) وزر لكل موقع بحث. الموقع بيفتح بتبويب جديد بحسابك أنت،
   وبتنسخ الصورة وبترجع تكبس لصق. ما منسحب شي لحالنا من أي موقع */
import {prefs} from './prefs.js';
import {$,esc} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,Q=encodeURIComponent,SOC=' (site:facebook.com OR site:instagram.com OR site:linkedin.com OR site:tiktok.com)';
export const sites=(q,man)=>[
  ['🖼️',T('صور جوجل','Google Images'),'https://www.google.com/search?udm=2&q='+Q(q)],
  ['🌐',T('كل السوشال مرة وحدة','All social at once'),'https://www.google.com/search?udm=2&q='+Q(q+SOC)],
  ['📘',T('فيسبوك','Facebook'),`https://www.facebook.com/search/${man?'people':'top'}/?q=`+Q(q)],
  ['📷',T('إنستغرام','Instagram'),'https://www.instagram.com/explore/search/keyword/?q='+Q(q)],
  ['💼',T('لينكدإن','LinkedIn'),`https://www.linkedin.com/search/results/${man?'people':'all'}/?keywords=`+Q(q)],
  ['🎵',T('تيك توك','TikTok'),'https://www.tiktok.com/search?q='+Q(q)],
  ['✖️',T('إكس (تويتر)','X (Twitter)'),'https://x.com/search?q='+Q(q)+(man?'&f=user':'')],
  ['🔎',T('صور بينغ','Bing Images'),'https://www.bing.com/images/search?q='+Q(q)],
  ['🌍',T('كل النت','The whole web'),'https://www.google.com/search?q='+Q(q)]];
export function netPic({names,man,paste}){
  const d=$('#dlg'),N=[...new Set(names.filter(Boolean))];if(d.open)d.close();d.className='ask npd';d.setAttribute('aria-label',T('صورة من النت','Picture from the web'));
  d.innerHTML=`<h2>🌐 ${T('صورة من النت','Picture from the web')}</h2><label for="npq">${T('شو ندوّر؟ فيك تعدّل الاسم أو تزيد البلد أو الشغل','Search for? Edit the name, or add a city or job')}</label><input id="npq" type="search" autocomplete="off" value="${esc(N[0]||'')}">${N.length>1?`<div class="npn">${N.map(n=>`<button type="button" class="btn sm" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
  <div class="npg"></div><p class="mut">${T('فيسبوك وإنستغرام ولينكدإن لازم تكون داخل بحسابك بالمتصفح. افتح الصورة، زر يمين «نسخ الصورة»، وارجع اكبس «لصق».','Facebook, Instagram and LinkedIn need you signed in. Open the picture, right-click “Copy image”, come back and press Paste.')}</p><div class="row"><button type="button" class="btn" data-x="no">${T('إغلاق','Close')}</button><button type="button" class="btn p" data-x="paste">📋 ${T('لصق الصورة','Paste picture')}</button></div>`;
  const i=d.querySelector('#npq'),g=d.querySelector('.npg'),draw=()=>{const q=i.value.trim();g.innerHTML=q?sites(q,man).map(([c,n,h])=>`<a class="btn" href="${esc(h)}" target="_blank" rel="noopener noreferrer"><i aria-hidden="true">${c}</i> ${esc(n)}</a>`).join(''):`<p class="mut">${T('اكتب الاسم أول','Type a name first')}</p>`};
  i.oninput=draw;for(const b of d.querySelectorAll('[data-n]'))b.onclick=()=>{i.value=b.dataset.n;draw()};
  d.querySelector('[data-x=no]').onclick=()=>d.close();d.querySelector('[data-x=paste]').onclick=()=>{d.close();paste()};draw();d.showModal()}
