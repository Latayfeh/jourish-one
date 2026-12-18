/* راس التقارير الموحّد: العنوان على اليمين، الشعار على اليسار، وسطر التواصل تحتهم. والاسم والتوقيع من الإعدادات.
   هالمعلومات بتنحفظ مشفّرة بسجل المستخدم، ومش مكتوبة بكود الموقع */
import * as data from './data.js';
import {me} from './vault.js';
import {prefs} from './prefs.js';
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
forms.letterq=async f=>{const v=i=>f[i].value.trim(),o={};for(const [i,k] of [['lqn','rname'],['lqp','rph'],['lqe','rem']])if(v(i))o[k]=v(i);if(!Object.keys(o).length)return toast(T('اكتب الموبايل أو الإيميل أول','Type the mobile or e-mail first'));await keep(o);toast(T('✓ انحفظ على كل التقارير','✓ Saved for all reports'));data.redraw()};
forms.letter=async f=>{await keep({rhead:f.lhh.value.trim(),rline:f.lhl.value.trim(),signName:f.lhs.value.trim(),...(f.lhn?{rname:f.lhn.value.trim(),rph:f.lhp.value.trim(),rem:f.lhe.value.trim()}:{})});toast(T('✓ انحفظ','✓ Saved'))};
actions.signOff=async()=>{await keep({sign:''})};
/* الخلفية البيضا بتصير شفافة حتى يبيّن التوقيع لحاله */
changes.signPic=async i=>{try{const b=await createImageBitmap(i.files[0],{imageOrientation:'from-image'}),s=Math.min(1,420/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4){const l=(p[k]+p[k+1]+p[k+2])/3;if(l>165)p[k+3]=Math.min(p[k+3],Math.max(0,(225-l)/60*255))}x.putImageData(d,0,0);
  await keep({sign:c.toDataURL('image/png')});toast(T('✓ انحفظ التوقيع','✓ Signature saved'))}catch(e){console.warn('sign',e?.name);toast(T('الصورة ما انفتحت','Could not open the image'))}};

/* تقارير الشاشات المنقولة بتنفتح بنافذة لحالها: كمان بتاخذ نفس الترويسة */
const MN=document.getElementById('main');if(MN)new MutationObserver(()=>{const b=document.getElementById('lgmodal');if(b&&[...b.querySelectorAll('.paper')].some(p=>!p.querySelector('.lh')))dress(b)}).observe(MN,{childList:true,subtree:true});
