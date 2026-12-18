/* المفكرة السريعة: زر 📝 بالشريط من أي صفحة. اكتب واحفظ، ومع تذكير إذا بدك. بتنحفظ بنفس سجل المذكرات المشفّر */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {dateText} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,actions,forms,changes,toast,pDate} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,H=KINDS.note.home;
let txt='';
function draw(){
  const d=$('#dlg'),L=data.list('note').filter(r=>!r._arc).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||b._t-a._t).slice(0,8);
  d.className='edit memo';d.setAttribute('aria-label',T('المفكرة','Notebook'));
  d.innerHTML=`<div class="dh"><b>📝 ${T('المفكرة','Notebook')}</b><button class="ib" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div>
   <form data-form="memo" novalidate><textarea id="mmt" rows="5" dir="auto" placeholder="${T('اكتب أي شي… أول سطر بيصير العنوان','Write anything… the first line is the title')}">${esc(txt)}</textarea>
   <div class="row start"><label class="chk"><input type="checkbox" id="mmr" data-change="mmR"> ⏰ ${T('ذكّرني','Remind me')}</label><input type="text" id="mmd" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${dateText(today())}" hidden aria-label="${T('يوم التذكير','Remind on')}"><span class="sp"></span><button class="btn p">💾 ${T('حفظ','Save')}</button></div></form>
   ${L.length?`<ul class="plain mml">${L.map(r=>`<li><a href="${H}/${esc(r.id)}"><b>${esc(r.title||'?')}</b><small>${esc(r.date?dateText(r.date):'')}${r.remind&&!r.done?' · ⏰ '+esc(dateText(r.due||today())):''}</small></a><a class="ib" href="${H}/${esc(r.id)}/edit" aria-label="${T('تعديل','Edit')}">✏️</a></li>`).join('')}</ul>`:''}<p class="mma"><a class="btn" href="${H}">📚 ${T('كل المفكرة','All notes')}</a></p>`;
  if(!d.open)d.showModal();$('#mmt').focus();
}
actions.memo=()=>{if(data.ready())draw()};
changes.mmR=i=>{$('#mmd').hidden=!i.checked};
document.addEventListener('input',e=>{if(e.target.id==='mmt')txt=e.target.value});
forms.memo=async()=>{
  const v=txt.trim();if(!v)return $('#mmt').focus();const [a,...b]=v.split('\n'),rem=$('#mmr').checked,due=rem?pDate($('#mmd').value):'';if(rem&&!due)return $('#mmd').classList.add('bad');
  const title=a.trim().slice(0,90),body=[a.trim().length>90?a.trim():'',...b].join('\n').trim();
  try{await data.save('note',newId(),{title,date:today(),...(body?{body}:{}),...(rem?{remind:true,due}:{})});txt='';toast(T('✓ انحفظت بالمفكرة','✓ Saved'));draw()}catch(e){console.error(e);toast(T('ما انحفظت، جرّب مرة ثانية','Not saved'))}
};
actions.calc=()=>{if($('#dlg').open)$('#dlg').close();window.mwCalc?.flip()};
