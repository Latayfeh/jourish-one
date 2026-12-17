/* مولَّد تلقائياً من الموقع القديم (Tools/legacy/build.py) — لا تعدّل هون، عدّل بالأداة */
import {S,ST,A,R,UI,render,save,go,hidSet,pinOK,dbxGetBin,dbxPutBin,dbxDel,kdf,aesEnc,aesDec,b64,lsGet,lsSet,LGPASS,LGRUN,LGD,LGV,LGFN,FILE,MODE,DBX,DBX_APP_KEY,apiArg,dbxKey,dbxToken} from './lg_shim.js';
let page='heritage',DEK='lg',dirty=false,saveT=0,idleT=0;
const $=(s,e=document)=>e.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const x=parseFloat(v);return isNaN(x)?0:x};
const fmt=(v,d=2)=>(+v||0).toLocaleString('en-US',{maximumFractionDigits:d});
const uid=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const CURS={ILS:'شيقل ₪',USD:'دولار $',JOD:'دينار أردني',AED:'درهم إماراتي'};
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const sum=(a,f)=>a.reduce((t,x)=>t+(+f(x)||0),0);
const te=new TextEncoder(),td=new TextDecoder();
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function wrap(secret,raw){const salt=crypto.getRandomValues(new Uint8Array(16));const k=await kdf(secret,salt);return{salt:b64(salt),...await aesEnc(k,raw)}}
async function unwrap(secret,o){const k=await kdf(secret,ub64(o.salt));return aesDec(k,o)}
const importDek=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
let V=null,VDEK=null,vT=null;const VLOCK_MIN=3;
const autoSave=()=>{UI.auS=1;try{save()}finally{UI.auS=0}};
function download(){if(!FILE)return;const b=new Blob([JSON.stringify(FILE)],{type:'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Jourish_Personal_'+today()+'.data';a.click();if(S){S.settings.lastBackup=today();save()}}

const L=h=>{$('#lbox').innerHTML=h;document.querySelectorAll('#lbox input[type=password]').forEach(i=>{const w=document.createElement('div');w.className='pwwrap';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.textContent='👁';b.title='إظهار / إخفاء الباسورد';b.onclick=()=>{i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈';i.focus()};w.appendChild(b)})};
const E=m=>{const e=$('#err');if(e)e.textContent=m};
function toast(msg,undo,bad){
  clearTimeout(UI.tT);document.querySelector('.toast')?.remove();
  const t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.setAttribute('role','status');
  t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button type="button">↶ تراجع</button>':''}<i class="tb" data-lgs="animation-duration:${undo?6:3.5}s"></i>`;
  if(undo)t.querySelector('button').onclick=()=>{undo();t.remove();toast('رجّعناها ✓')};
  document.body.appendChild(t);UI.tT=setTimeout(()=>t.remove(),undo?6000:3500);
}
function dlg(html){const d=$('#lgdlg');d.innerHTML=`<div class="mod dlg" data-lg-click="0"><div role="dialog" aria-modal="true">${html}</div></div>`;setTimeout(()=>{const f=d.querySelector('input,select')||d.querySelector('.dft .btn');f&&f.focus()},30)}
function dlgClose(){$('#lgdlg').innerHTML='';UI.res=null}
function dlgCancel(){const r=UI.res;dlgClose();r&&r(null)}
function ask(msg,{title='تأكيد',ok='متابعة',danger=false,cancel='إلغاء'}={}){return new Promise(res=>{
  UI.res=v=>res(!!v);
  dlg(`<div class="dhd"><h3>${esc(title)}</h3><button type="button" class="x" data-lg-click="1" aria-label="إغلاق">✕</button></div><p class="dmsg">${esc(msg)}</p><div class="dft"><button type="button" class="btn ${danger?'red':''}" id="dok">${esc(ok)}</button>${cancel?`<button type="button" class="btn sec" data-lg-click="2">${esc(cancel)}</button>`:''}</div>`);
  $('#dok').onclick=()=>{const r=UI.res;dlgClose();r&&r(true)};
})}
const info=(msg,title='تنبيه')=>ask(msg,{title,ok:'تمام',cancel:''});
function addWrap(inp,id,key){return `<div class="addw" data-for="${id}" data-lgs="display:flex;gap:6px">${inp.replace('<select ','<select data-lgs="flex:1" ')}<button type="button" class="btn sec sm" title="مش موجود؟ أضفه" data-lg-click="3" data-x3_0="${id}" data-x3_1="${key}">＋</button></div>`}
function listAdd(key,v){if(key==='_')return v;const c=cfgS();if(key==='countries'){c.countries=c.countries||{};if(!Object.keys(c.countries).some(k=>k===v||c.countries[k]===v))c.countries[v]=v;return Object.keys(c.countries).find(k=>k===v||c.countries[k]===v)}
  c[key]=c[key]||[];const ex=c[key].find(x=>String(x).trim()===v);if(!ex)c[key].push(v);return ex||v}
function inlAdd(id,key){const sel=document.getElementById(id);if(!sel)return;const w=sel.closest('.addw')||sel.parentNode;if(w.querySelector('.inla'))return;
  const box=document.createElement('div');box.className='inla';box.style.cssText='display:flex;gap:6px;margin-top:6px';
  box.innerHTML='<input type="text" placeholder="اكتب الاسم الجديد" data-lgs="flex:1"><button type="button" class="btn sm">إضافة</button><button type="button" class="btn sec sm">إلغاء</button>';w.after(box);
  const inp=box.querySelector('input'),done=()=>{const v=norm(inp.value);if(!v)return inp.focus();const k=listAdd(key,v);
    if(![...sel.options].some(o=>o.value===k)){const o=document.createElement('option');o.value=k;o.textContent=v;sel.appendChild(o)}sel.value=k;sel.dispatchEvent(new Event('change',{bubbles:true}));box.remove();toast('✓ انضاف: '+v)};
  box.children[1].onclick=done;box.children[2].onclick=()=>box.remove();inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();done()}if(e.key==='Escape'){e.stopPropagation();box.remove()}};inp.focus()}
function askForm(title,fields,{ok='حفظ',check,note}={}){return new Promise(res=>{
  UI.res=res;
  const h=fields.map(f=>{const id='dq_'+f.k;
    let inp=f.t==='select'?`<select id="${id}">${f.o.map(o=>{const ov=o.v??o,ol=o.l??o;return `<option value="${esc(ov)}" ${String(ov)===String(f.v??'')?'selected':''}>${esc(ol)}</option>`}).join('')}</select>`
     :`<input id="${id}" type="${f.t||'text'}" ${f.t==='number'?'step="any"':''} value="${esc(f.v??'')}" ${f.ph?`placeholder="${esc(f.ph)}"`:''} autocomplete="off" ${f.dl?`list="dl_${id}"`:''}>${f.dl?`<datalist id="dl_${id}">${f.dl.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}`;
    if(f.t==='select'&&f.addL)inp=addWrap(inp,id,f.addL);
    return `<div class="${fields.length<3||f.wide?'fw':''}"><label for="${id}">${esc(f.l)}${f.req?' <b class="neg">*</b>':''}</label>${inp}</div>`}).join('');
  dlg(`<form id="dqf" novalidate><div class="dhd"><h3>${esc(title)}</h3><button type="button" class="x" data-lg-click="4" aria-label="إغلاق">✕</button></div>${note?`<div class="note">${note}</div>`:''}<div class="fgrid">${h}</div><div class="err" id="dqerr"></div><div class="dft"><button class="btn" type="submit">${esc(ok)}</button><button class="btn sec" type="button" data-lg-click="5">إلغاء</button></div></form>`);
  $('#dqf').onsubmit=async ev=>{ev.preventDefault();const v={};
    fields.forEach(f=>{let x=$('#dq_'+f.k).value;if(f.t!=='password')x=x.trim();v[f.k]=x});
    for(const f of fields)if(f.req&&!v[f.k]){$('#dqerr').textContent='الحقل مطلوب: '+f.l;return}
    if(check){$('#dqerr').textContent='جاري التحقق…';const e=await check(v);if(e){$('#dqerr').textContent=e;return}}
    const r=UI.res;dlgClose();r&&r(v)};
})}
let PS=null,PSF=null;
function openForm(title,fields,row,onSave){
  const v=row||{};
  const h=fields.map(f=>{
    const id='f_'+f.k;
    if(f.t==='money'){
      const cur=v.cur||'ILS';
      return `<div class="fw esec" data-wrap="${f.k}"><label>${f.l}</label><div class="row3"><input type="number" step="any" id="f_orig" value="${v.orig??v.amt??''}" data-lg-input="6">
      <select id="f_cur" data-lg-change="7">${Object.keys(CURS).map(c=>`<option value="${c}" ${c===cur?'selected':''}>${CURS[c]}</option>`).join('')}</select>
      <input type="number" step="any" id="f_rate" value="${v.rate||rateOf(cur)}" data-lg-input="8" title="سعر الصرف: كم شيقل لكل وحدة"></div>
      <div class="mut" data-lgs="font-size:12px">المبلغ · العملة · سعر الصرف (شيقل لكل وحدة – عدّله يدوياً إذا لزم)</div><div class="ils" id="f_ils"></div></div>`;
    }
    let inp='';
    if(f.t==='select')inp=`<select id="${id}" ${f.fill?`data-lg-change="9" data-x9_0="${f.fill}"`:''}>${(f.o(v)).map(o=>{const ov=o.v??o,ol=o.l??o;return `<option value="${esc(ov)}" ${String(v[f.k]??f.d??'')===String(ov)?'selected':''}>${esc(ol)}</option>`}).join('')}</select>`;
    else if(f.t==='list')inp=`<input id="${id}" list="dl_${f.k}" value="${esc(v[f.k]??'')}" ${f.dep?`data-dep="${f.dep}"`:''}><datalist id="dl_${f.k}">${(f.o(v)).map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`;
    else if(f.t==='textarea')inp=`<textarea id="${id}" rows="2">${esc(v[f.k]??'')}</textarea>`;
    else inp=`<input id="${id}" type="${f.t||'text'}" ${f.t==='number'?'step="any"':''} value="${esc(v[f.k]??f.d??'')}">`;
    if(f.t==='select'&&f.addL&&!f.addP&&!f.addFn)inp=addWrap(inp,id,f.addL);
    if(f.t==='select'&&(f.addP||f.addFn))inp=`<div data-lgs="display:flex;gap:6px">${inp.replace('<select ','<select data-lgs="flex:1" ')}<button type="button" class="btn sec sm" title="مش موجود؟ أضفه" data-lg-click="10" data-x10_0="${f.addFn||'A.addPerson'}" data-x10_1="${id}">＋ جديد</button></div>`;
    return `<div data-wrap="${f.k}" data-more="${f.more?1:''}" class="${f.t==='textarea'||f.wide?'fw':''}"><label for="${id}">${f.l}${f.req?' <b class="neg">*</b>':''}</label>${inp}</div>`;
  }).join('');
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="11"><div role="dialog" aria-modal="true" data-lgs="max-width:${fields.length>3?680:540}px"><div class="dhd"><h3>${title}</h3><button type="button" class="x" data-lg-click="12" aria-label="إغلاق">✕</button></div><div class="fgrid">${h}</div><div class="err" id="ferr"></div>
   <div class="dft" id="fft"><button class="btn" id="fsave" type="button">حفظ</button><button class="btn sec" type="button" id="fagain">حفظ وإضافة غيره</button><button class="btn sec" type="button" data-lg-click="13">إلغاء</button><span class="sp"></span><button class="btn sec sm" type="button" data-lg-click="14">🧹 مسح الحقول</button></div></div></div>`;
  // حقول إضافية داخل "تفاصيل إضافية" + حقول تظهر حسب الحاجة
  const mw=[...document.querySelectorAll('#lgmodal [data-more="1"]')];
  if(mw.length){const d=document.createElement('details');d.className='more';d.innerHTML='<summary>تفاصيل إضافية (اختياري)</summary><div class="fgrid"></div>';mw[0].before(d);mw.forEach(w=>d.lastChild.appendChild(w));if(fields.some(f=>f.more&&v[f.k]))d.open=true}
  const fv=()=>Object.fromEntries(fields.filter(f=>f.t!=='money').map(f=>[f.k,($('#f_'+f.k)||{}).value]));
  const applyShow=()=>{const cur=fv();fields.filter(f=>f.show).forEach(f=>{const w=$(`#lgmodal [data-wrap="${f.k}"]`);if(w)w.classList.toggle('hide',!f.show(cur))})};
  applyShow();
  UI.fd=false;$('#lgmodal .mod>div').addEventListener('input',()=>{UI.fd=true});$('#lgmodal .mod>div').addEventListener('change',()=>{UI.fd=true;applyShow()});
  if(!row||!row.id)$('#fagain').onclick=()=>{UI.again=1;$('#fsave').click()};else $('#fagain').remove();
  setTimeout(()=>{const f=$('#lgmodal input:not([type=hidden]),#lgmodal select');f&&f.focus()},30);
  // تبعيات (بنك حسب الدولة)
  fields.filter(f=>f.dep).forEach(f=>{const d=$('#f_'+f.dep);d&&d.addEventListener('change',()=>{const o=f.o({[f.dep]:d.value});
    if(f.t==='select'){const sel=$('#f_'+f.k),cur=sel.value;sel.innerHTML=o.map(x=>{const ov=x.v??x,ol=x.l??x;return `<option value="${esc(ov)}">${esc(ol)}</option>`}).join('');if(o.some(x=>(x.v??x)===cur))sel.value=cur}
    else $('#dl_'+f.k).innerHTML=o.map(x=>`<option value="${esc(x)}">`).join('')})});
  if(fields.some(f=>f.t==='money'))moneyCalc();
  $('#fsave').onclick=()=>{
    const out={...v};
    for(const f of fields){
      if(f.t==='money'){out.orig=num($('#f_orig').value);out.cur=$('#f_cur').value;out.rate=num($('#f_rate').value)||1;out.amt=Math.round(out.orig*out.rate*100)/100;continue}
      const hid=f.show&&!f.show(fv());if(hid){out[f.k]=f.t==='number'?0:'';continue}
      let val=$('#f_'+f.k).value;if(f.t==='number')val=num(val);if(f.t==='list'||f.t==='text')val=val.trim();
      if(f.req&&!val&&val!==0){$('#ferr').textContent='الحقل مطلوب: '+f.l;return}
      out[f.k]=val;if(f.learn)learn(f.learn,val);
    }
    const again=UI.again;UI.again=0;onSave(out);closeM(true);save();render();
    if(again){openForm(title,fields,{...(row||{}),...Object.fromEntries(['date','phase','src','cat','custodian','vendor','acc','type','page','cur','rate'].filter(k=>out[k]!==undefined).map(k=>[k,out[k]]))},onSave);toast('✓ انحفظ، أضف التالي')}else toast('✓ انحفظ');
  };
}
function closeM(force){
  if(!force&&UI.fd&&$('#lgmodal .mod')){const f=$('#fft');if(!f||$('#fft .unsaved'))return;
    f.insertAdjacentHTML('beforeend',`<div class="unsaved"><span>فيه تعديلات ما انحفظت. تبي تحذفها؟</span><span class="sp" data-lgs="flex:1"></span><button type="button" class="btn red sm" data-lg-click="15">احذف التعديلات</button><button type="button" class="btn sec sm" data-lg-click="16">ارجع للنموذج</button></div>`);return}
  $('#lgmodal').innerHTML='';UI.fd=false;UI.again=0}
function clearForm(){
  document.querySelectorAll('#lgmodal input,#lgmodal textarea').forEach(i=>{if(i.type!=='checkbox')i.value=''});
  document.querySelectorAll('#lgmodal select').forEach(x=>x.selectedIndex=0);
  const c=$('#f_cur'),r=$('#f_rate');if(c&&r){r.value=rateOf(c.value)}
  if($('#f_ils'))moneyCalc();const e=$('#ferr');if(e)e.textContent='';
}
function moneyCalc(){const o=num($('#f_orig').value),r=num($('#f_rate').value)||1,c=$('#f_cur').value;$('#f_ils').textContent='= '+fmt(o*r)+' شيقل'+(c!=='ILS'?'':'')}
function curChg(){$('#f_rate').value=rateOf($('#f_cur').value);moneyCalc()}

const strip=h=>String(h??'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
function sortVal(c,r){if(c.s)return c.s(r);if(c.k)return r[c.k]??'';const t=strip(c.f?c.f(r):''),f=t.split(' ')[0].replace(/,/g,'');return /^-?\d/.test(f)&&!isNaN(parseFloat(f))&&!/^\d{4}-\d\d/.test(t)?parseFloat(f):t}
function table(cols,rows,{tab,foot,actions=true,extra}={}){
  const key=(tab||'x')+'|'+cols.map(c=>strip(c.l)).join(','),so=ST.sort[key];
  if(so&&cols[so.i]){const c=cols[so.i];rows=[...rows].sort((a,b)=>{const x=sortVal(c,a),y=sortVal(c,b);return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'ar'))*so.d})}
  const sel=actions&&tab&&rows.length&&rows.every(r=>r.id);UI.sel=UI.sel||new Set();
  const head=(sel?'<th class="sc"><input type="checkbox" aria-label="تحديد الكل" title="تحديد الكل" data-lg-click="17"></th>':'')+cols.map((c,i)=>`<th class="${c.n?'n':''} srt" data-a="sort" data-k="${esc(key)}" data-i="${i}" title="ترتيب">${c.l}${so&&so.i===i?(so.d>0?' ▲':' ▼'):''}</th>`).join('')+(actions?'<th></th>':'');
  if(actions&&tab){UI.tbl=UI.tbl||{};UI.tbl[tab]={cols,extra,rows:Object.fromEntries(rows.map(r=>[r.id,r]))}}
  const body=rows.map(r=>{const pk=sel&&UI.sel.has(tab+'|'+r.id);return `<tr ${actions&&tab?`data-row="${tab}" data-id="${r.id}" tabindex="0"`:''} ${pk?'class="picked"':''}>${sel?`<td class="sc" data-l=""><input type="checkbox" class="sel" data-t="${tab}" data-id="${r.id}" ${pk?'checked':''} data-lg-click="18" aria-label="تحديد"></td>`:''}${cols.map(c=>`<td class="${c.n?'n':''}" data-l="${esc(strip(c.l))}">${c.f?c.f(r):esc(r[c.k]??'')}</td>`).join('')}${actions?`<td data-lgs="white-space:nowrap" data-l="">${r.link?'<span class="pill" title="دفعة مربوطة: مصروف + حساب معلم + مصدر الدفع">🔗</span> ':''}${(()=>{const n=tab&&S.atts?attsOf(tab,r.id).length:0;return n&&!cols.some(c=>c.l==='📎')?attChip(tab,r.id)+' ':''})()}${extra?extra(r):''}</td>`:''}</tr>`}).join('');
  return `<div class="tw"><table><thead><tr>${head}</tr></thead><tbody>${body||`<tr><td colspan="${cols.length+2}" class="mut">لا يوجد بيانات</td></tr>`}</tbody>${foot?`<tfoot><tr>${foot}</tr></tfoot>`:''}</table></div>`;
}
const ATT_MAX=15*1024*1024,ATT_OK=['docs','people','tx','accounts','deposits','stocks','props','leases','emerg','ss','trips','edu','cars','herLand','herDeed','herFam','herEstate','diwan','tree','reg','mort','memo'];
const attsOf=(t,id)=>(S.atts||[]).filter(a=>a.t===t&&a.rid===id);
const attIcon=a=>/^image\//.test(a.type)?'🖼':/pdf/.test(a.type)?'📄':/^audio\//.test(a.type)?'🎧':/^video\//.test(a.type)?'🎬':'📎';
const guessMime=n=>{const e=((n||'').split('.').pop()||'').toLowerCase();return({mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',opus:'audio/ogg',ogg:'audio/ogg',wav:'audio/wav',amr:'audio/amr',mp4:'video/mp4',mov:'video/quicktime',pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',txt:'text/plain'})[e]||'application/octet-stream'};
const fmtSize=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
async function shrinkImg(f){
  if(!/^image\/(jpeg|png|webp|heic|heif)/.test(f.type)||f.size<500e3)return{bytes:new Uint8Array(await f.arrayBuffer()),type:f.type||'application/octet-stream'};
  try{const bmp=await createImageBitmap(f),sc=Math.min(1,2200/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    if(b&&b.size<f.size)return{bytes:new Uint8Array(await b.arrayBuffer()),type:'image/jpeg'}}catch(e){}
  return{bytes:new Uint8Array(await f.arrayBuffer()),type:f.type||'application/octet-stream'};
}
function attBoxHTML(t,rid){
  if(!ATT_OK.includes(t))return '';
  const L=attsOf(t,rid),hint=t==='rent'?'العقد، الهويات، الشيكات، أي أوراق':/^her/.test(t)?'صور، PDF، تسجيلات صوتية، فيديو':'فواتير، إيصالات، صور، عقود';
  return `<div class="attbox" id="attbox"><div data-lgs="display:flex;align-items:center;gap:8px;margin:12px 0 6px"><b>📎 المرفقات</b><span class="mut" data-lgs="font-size:12px">${hint}</span><span data-lgs="flex:1"></span>${isTouch()?`<button class="btn sec sm" type="button" data-lg-click="19" data-x19_0="${t}" data-x19_1="${rid}">📷 تصوير</button>`:''}<button class="btn sec sm" type="button" data-lg-click="20" data-x20_0="${t}" data-x20_1="${rid}">＋ إرفاق ملف</button></div>
   ${L.length?L.map(a=>`<div class="attrw"><button type="button" class="attrow" data-lg-click="21" data-x21_0="${a.id}"><span>${a.thumb?`<img class="athumb" src="${a.thumb}" alt="">`:attIcon(a)}</span><span class="an">${esc(a.name)}</span><small>${fmtSize(a.size)} · ${esc(a.date)}</small></button><button type="button" class="attdel" title="تعديل الاسم" aria-label="تعديل اسم ${esc(a.name)}" data-lg-click="22" data-x22_0="${a.id}">✏️</button><button type="button" class="attdel" title="حذف المرفق" aria-label="حذف ${esc(a.name)}" data-lg-click="23" data-x23_0="${a.id}">🗑</button></div>`).join(''):'<div class="mut" data-lgs="font-size:13px">ما فيه مرفقات. صوّر أو اختر ملف (صورة أو PDF).</div>'}</div>`;
}
A.attRefresh=(t,rid)=>{const b=$('#attbox');if(b)b.outerHTML=attBoxHTML(t,rid)};
A.attAdd=(t,rid,cam)=>{
  if(MODE!=='dbx')return info(location.protocol==='file:'?'أنت فاتح النسخة المحلية القديمة من الكمبيوتر، وهذي ما فيها Dropbox. افتح الرابط: latayfeh.github.io/jourish، والمرفقات تشتغل هناك.':'المرفقات تنحفظ مشفّرة في Dropbox. هذا المتصفح مو مربوط للحين: اقفل التطبيق 🔒 واضغط «ربط مع Dropbox».','المرفقات تحتاج Dropbox');
  const i=document.createElement('input');i.type='file';i.multiple=!cam;i.accept=cam?'image/*':'image/*,application/pdf,audio/*,video/*,.doc,.docx,.xls,.xlsx,.txt,.mp3,.m4a,.opus,.ogg,.wav,.aac,.amr,.mp4,.mov';if(cam)i.capture='environment';
  i.onchange=()=>attUpload([...i.files],t,rid);
  i.click();
};
async function attUpload(fs,t,rid){if(!fs.length)return;let ok=0;
    for(const f of fs){
      if(f.size>ATT_MAX*2){toast('«'+f.name+'» كبير جداً (أكثر من 30MB)',null,1);continue}
      toast('جاري تشفير ورفع «'+f.name+'»…');
      try{const {bytes,type}=await shrinkImg(f);if(bytes.length>ATT_MAX){toast('«'+f.name+'» أكبر من 15MB',null,1);continue}
        const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await LGPASS(bytes));
        const blob=new Uint8Array(12+ct.length);blob.set(iv);blob.set(ct,12);const id='a'+uid();
        const path=await dbxPutBin('/patt/'+id+'.bin',blob);
        (S.atts=S.atts||[]).push({id,t,rid,name:f.name,type:type||guessMime(f.name),size:bytes.length,date:today(),path,...(/^image\//.test(type||'')?{thumb:await attThumb(new Blob([bytes],{type}))}:{})});ok++}
      catch(e){toast('فشل رفع «'+f.name+'». تأكد من الإنترنت',null,1)}}
    if(ok){save();A.attRefresh(t,rid);render();toast('✓ انرفع '+ok+' ملف مشفّر');if($('#lgdlg .attbox')&&UI.reAtt&&UI.reAtt.t===t&&UI.reAtt.rid===rid)UI.reAtt.fn()}}
A.attView=async id=>{
  const a=(S.atts||[]).find(x=>x.id===id);if(!a)return;
  toast('جاري تحميل وفك تشفير «'+a.name+'»…');
  try{const b=await dbxGetBin(a.path),plain=await LGPASS(b.slice(12));
    const url=URL.createObjectURL(new Blob([plain],{type:a.type}));UI.attUrl&&URL.revokeObjectURL(UI.attUrl);UI.attUrl=url;
    const body=/^image\//.test(a.type)?`<img src="${url}" alt="${esc(a.name)}" data-lgs="max-width:100%;border-radius:8px">`:/pdf/.test(a.type)?`<iframe src="${url}" title="${esc(a.name)}" data-lgs="width:100%;height:65vh;border:1px solid var(--line);border-radius:8px"></iframe>`:/^audio\//.test(a.type)?`<div data-lgs="padding:20px 8px;text-align:center"><div data-lgs="font-size:48px">🎧</div><audio controls autoplay src="${url}" data-lgs="width:100%;margin-top:10px"></audio></div>`:/^video\//.test(a.type)?`<video controls src="${url}" data-lgs="width:100%;max-height:65vh;border-radius:8px"></video>`:'<div class="mut">ما نقدر نعرض هذا النوع هنا. نزّله وافتحه.</div>';
    UI.res=null;dlg(`<div class="dhd"><h3>${attIcon(a)} ${esc(a.name)}</h3><button type="button" class="x" data-lg-click="24" aria-label="إغلاق">✕</button></div>${body}
      <div class="dft"><a class="btn" href="${url}" download="${esc(a.name)}">⬇ تنزيل</a><button class="btn sec" type="button" data-lg-click="25">إغلاق</button><span class="sp"></span><button class="btn red sm" type="button" data-lg-click="26" data-x26_0="${a.id}">حذف المرفق</button></div>`);
    $('#lgdlg .mod>div').style.maxWidth='820px';document.querySelector('.toast')?.remove()}
  catch(e){toast('ما قدرنا نفتح المرفق. تأكد من الإنترنت',null,1)}
};
async function attThumb(blob){try{const b=await createImageBitmap(blob),k=Math.min(1,96/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch(e){return ''}}
function attChip(t,rid){const L=attsOf(t,rid);if(!L.length)return '';const th=L.filter(a=>a.thumb).slice(0,3);
  return `<button type="button" class="attchip" title="المرفقات: عرض، تعديل، حذف" data-lg-click="27" data-x27_0="${t}" data-x27_1="${rid}">${th.length?th.map(a=>`<img class="athumb" src="${a.thumb}" alt="">`).join(''):attIcon(L[0])}<b>${L.length}</b></button>`}
A.attMenu=(t,rid,again)=>{UI.res=null;UI.reAtt={t,rid,fn:()=>A.attMenu(t,rid,1)};dlg(`<div class="dhd"><h3>📎 المرفقات</h3><button type="button" class="x" data-lg-click="28" aria-label="إغلاق">✕</button></div>${attBoxHTML(t,rid).replace(' id="attbox"','')}`);if(!again)attFill(t,rid)};
async function attFill(t,rid){const L=attsOf(t,rid).filter(a=>/^image\//.test(a.type)&&!a.thumb&&!a.noTh).slice(0,8);if(!L.length||MODE!=='dbx')return;let n=0;
  for(const a of L){try{const b=await dbxGetBin(a.path),pl=await LGPASS(b.slice(12)),th=await attThumb(new Blob([pl],{type:a.type}));if(!S)return;if(th){a.thumb=th;n++}else a.noTh=1}catch(e){}}
  if(n&&S){save();render();if($('#lgdlg .attbox')&&UI.reAtt&&UI.reAtt.rid===rid)UI.reAtt.fn()}}
A.attRen=async id=>{const a=(S.atts||[]).find(x=>x.id===id);if(!a)return;const was=!!$('#lgdlg .attbox');const r=await askForm('✏️ تعديل اسم المرفق',[{k:'n',l:'الاسم',v:a.name,req:1}],{ok:'حفظ'});
  if(r){const ex=(a.name.match(/\.[a-z0-9]{2,5}$/i)||[''])[0];a.name=r.n.trim()+(ex&&!r.n.trim().toLowerCase().endsWith(ex.toLowerCase())?ex:'');save();A.attRefresh(a.t,a.rid);render()}
  if(was&&UI.reAtt&&UI.reAtt.rid===a.rid)UI.reAtt.fn()};
A.attDel=async id=>{const a=(S.atts||[]).find(x=>x.id===id);if(!a)return;const wasBox=!!$('#lgdlg .attbox');dlgCancel();
  if(!(await ask('حذف المرفق «'+a.name+'» نهائياً؟',{title:'حذف مرفق',ok:'حذف',danger:true})))return;
  S.atts=S.atts.filter(x=>x.id!==id);save();await dbxDel(a.path);A.attRefresh(a.t,a.rid);render();toast('انحذف المرفق');if(wasBox&&UI.reAtt&&UI.reAtt.t===a.t&&UI.reAtt.rid===a.rid)UI.reAtt.fn()};
const byDate=a=>[...a].sort((x,y)=>(y.date||'0').localeCompare(x.date||'0'));
const money=(r,k='amt')=>{const x=r[k];return `<span>${fmt(x)}</span>${r.cur&&r.cur!=='ILS'?`<div class="mut" data-lgs="font-size:11px">${fmt(r.orig)} ${r.cur} × ${r.rate}</div>`:''}`};
const dateF=r=>r.date?esc(r.date):'<span class="neg">بدون تاريخ</span>';

function bars(items,{h=200,color='var(--pri)'}={}){
  if(!items.length)return '<div class="mut">لا يوجد بيانات</div>';
  const W=Math.max(320,items.length*52),mx=Math.max(...items.map(i=>i.v),1),bw=W/items.length;
  return `<div data-lgs="overflow-x:auto"><svg viewBox="0 0 ${W} ${h+46}" width="${W}" data-lgs="max-width:none;min-width:100%">${items.map((it,i)=>{const bh=it.v/mx*h;return `<g><rect x="${i*bw+6}" y="${h-bh+14}" width="${bw-12}" height="${Math.max(bh,1)}" rx="3" fill="${it.c||color}"/><text x="${i*bw+bw/2}" y="${h-bh+9}" font-size="10" text-anchor="middle" fill="var(--ink)">${fmt(it.v,0)}</text><text x="${i*bw+bw/2}" y="${h+30}" font-size="10" text-anchor="middle" fill="var(--mut)">${esc(it.l)}</text></g>`}).join('')}</svg></div>`;
}
function line(points){
  if(points.length<2)return '<div class="mut">لا يكفي بيانات</div>';
  const W=560,H=190,mx=Math.max(...points.map(p=>p.v),1),st=(W-50)/(points.length-1);
  const pts=points.map((p,i)=>[40+i*st,H-20-p.v/mx*(H-40)]);
  return `<svg viewBox="0 0 ${W} ${H+10}" width="100%"><polyline fill="none" stroke="var(--pri)" stroke-width="2.5" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--pri)"/>${i%Math.ceil(points.length/10)==0?`<text x="${p[0]}" y="${H+4}" font-size="10" text-anchor="middle" fill="var(--mut)">${points[i].l}</text>`:''}`).join('')}<text x="4" y="14" font-size="10" fill="var(--mut)">${fmt(mx,0)}</text></svg>`;
}
function groupSum(rows,keyF,valF=r=>r.amt){const m={};rows.forEach(r=>{const k=keyF(r);m[k]=(m[k]||0)+(+valF(r)||0)});return m}

function sumBox(main,items,brks=[]){items=items.filter(Boolean);
  return `<section class="sumbox"><div class="sgrid" data-lgs="--n:${items.length}"><div class="smain ${main.bad?'bad':''}"><small>${main.l}</small><b>${bdiN(main.v)}</b>${main.s?`<span>${main.s}</span>`:''}</div>${items.map(i=>`<div><small>${i.l}</small><b class="${i.c||''}">${bdiN(i.v)}</b>${i.s?`<span>${i.s}</span>`:''}</div>`).join('')}</div>${brks.join('')}</section>`}
function chipsRow(title,pairs,{tot,on,unit=''}={}){if(!pairs.length)return '';
  return `<div class="sbrk"><span class="mut">${title}:</span>${pairs.map(([k,v])=>`<button type="button" class="sch" ${on?`data-lg-click="29" data-x29_0="${on(k)}" title="فلترة"`:'data-lgs="cursor:default"'}><span>${esc(k)}</span><b>${fmt(v)}${unit}</b>${tot?`<i>${Math.round(v/tot*100)}%</i>`:''}</button>`).join('')}</div>`}
const sortedPairs=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
function repWin(title,sub,body){
  const head=repHead,tag=phTag;
  $('#lgmodal').innerHTML=`<div class="mod repov" data-lg-click="30"><div role="dialog" aria-modal="true" aria-label="${esc(title)}">
   <div class="reptool"><b>${esc(title)}</b><button class="btn" type="button" data-lg-click="31">🖨 طباعة / PDF</button><button class="btn sec" type="button" data-lg-click="32">📤 مشاركة / حفظ</button><button class="btn sec" type="button" data-lg-click="33">⬇ Excel</button><button class="x" type="button" data-lg-click="34" aria-label="إغلاق">✕</button></div>
   <article class="paper" id="paper" data-title="${esc(title)}"><div class="hd"><div><h1>${esc(head)}</h1><div><b>${esc(title)}</b></div><div>${esc(sub)}</div>${tag?`<div><b>${esc(tag)}</b></div>`:''}</div><div data-lgs="text-align:left">تاريخ الطباعة: ${today()}</div></div>${body}</article></div></div>`;
  UI.fd=false;
}
A.repPrint=()=>{const pp=$('#paper');if(!pp)return;const b=document.body,ot=document.title;let began=0;
  const on=()=>{began=1},off=()=>{b.classList.remove('printing');document.title=ot;window.removeEventListener('afterprint',off);window.removeEventListener('beforeprint',on);document.removeEventListener('pointerdown',late,true)},late=()=>off();
  b.classList.add('printing');document.title=(pp.dataset.title||ot)+' '+today();window.addEventListener('beforeprint',on);window.addEventListener('afterprint',off);
  setTimeout(()=>document.addEventListener('pointerdown',late,true),1500);
  try{window.print()}catch(e){off();return A.repShare()}
  setTimeout(()=>{if(!began){off();toast('جهازك ما فتح شاشة الطباعة. استعمل «📤 مشاركة / حفظ»',null,1)}},2500)};
A.repShare=async()=>{const pp=$('#paper');if(!pp)return;const c=pp.cloneNode(true);
  const css=[...document.querySelectorAll('style')].map(x=>x.textContent).join('\n');
  const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(pp.dataset.title||'تقرير')+'</title><style>'+css+'\nbody{display:block;background:#fff;margin:0;padding:10px;height:auto;overflow:auto}.paper{max-width:900px;margin:auto;overflow:visible}</style></head><body>'+c.outerHTML+'</body></html>';
  await saveFile(new Blob([html],{type:'text/html'}),(pp.dataset.title||'تقرير')+'_'+today()+'.html')};
A.repCsv=()=>{
  const pp=$('#paper');if(!pp)return;const q=v=>'"'+String(v??'').replace(/"/g,'""').trim()+'"';const out=[];
  const nv=v=>{v=String(v).trim();return /^-?[\d,]+(\.\d+)?(\s*(₪|%|[A-Z]{3}|د\.أ))?$/.test(v)?v.replace(/[^\d.-]/g,''):q(v)};
  out.push(q(pp.querySelector('.hd h1').textContent));
  pp.querySelectorAll('.hd>div:first-child>div').forEach(d=>out.push(q(d.textContent)));out.push('');
  pp.querySelectorAll('.k').forEach(k=>{k.querySelectorAll(':scope>div').forEach(d=>out.push(q(d.querySelector('small').textContent)+','+nv(d.querySelector('b').textContent)));out.push('')});
  [...pp.querySelectorAll('h2,h3,table')].forEach(el=>{if(el.tagName==='H2'||el.tagName==='H3')out.push(q(el.textContent));if(el.tagName==='TABLE'){el.querySelectorAll('tr').forEach(tr=>out.push([...tr.children].map(c=>nv(c.textContent)).join(',')));out.push('')}});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+out.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=(pp.dataset.title||'تقرير').replace(/[\\/:*?"<>|]/g,'-')+'_'+today()+'.csv';a.click();if(!isIOS)toast('✓ نزل الملف. افتحه بـ Excel')};
const loadJs=src=>new Promise((res,rej)=>{if([...document.scripts].some(s=>s.src===src))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('تعذّر تحميل '+src));document.head.appendChild(s)});
const rateOf=()=>1;
let repHead='Jourish Life',phTag='';
const nz=t=>String(t??'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,'').toLowerCase();
const inR=(d,f,t)=>(!f&&!t)||(d&&(!f||d>=f)&&(!t||d<=t));
const perStr=(f,t)=>(f||t)?`الفترة: ${f||'البداية'} إلى ${t||'اليوم'}`:'كل الفترات';
const rt=(cols,rows,foot)=>`<table><thead><tr>${cols.map(c=>`<th class="${c.n?'n':''}">${c.l}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td class="${c.n?'n':''}">${c.f?c.f(r):esc(r[c.k]??'')}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="9">لا يوجد بيانات</td></tr>'}</tbody>${foot?`<tfoot><tr>${foot}</tr></tfoot>`:''}</table>`;
const kp=a=>`<div class="k">${a.map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</div>`;
const cfgS=()=>S.settings;
const ctry=c=>(cfgS().countries||{})[c]||c||'';
const acct=id=>S.accounts.find(a=>a.id===id),person=id=>S.people.find(p=>p.id===id);
const accIc=a=>/بطاقة/.test((a&&a.kind)||'')?'💳':(a&&a.kind)==='نقد'?'💵':'';
const accNm=a=>a?((accIc(a)?accIc(a)+' ':'')+a.name+(a.last4?' •••'+a.last4:'')):'—';
const accLabel=a=>a?`${a.bank} · ${accNm(a)}`:'—';
const accFull=a=>a?`${ctry(a.country)} · ${accLabel(a)} (${a.cur})`:'—';
const accSorted=()=>[...S.accounts].sort((x,y)=>(ctry(x.country)+x.bank+x.name).localeCompare(ctry(y.country)+y.bank+y.name,'ar'));
const byName=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar');
const countryOpts=()=>Object.keys(cfgS().countries).map(c=>({v:c,l:ctry(c)}));
const curOpts=()=>cfgS().currencies.map(c=>({v:c,l:c}));
const banksOf=c=>[...new Set(S.accounts.filter(a=>a.country===c).map(a=>a.bank))].sort();
const bankOpts=c=>{const L=banksOf(c);return L.some(b=>/نقد|كاش/.test(b))?L:[...L,'نقداً']};
const daysTo=d=>d?Math.round((new Date(d)-new Date(today()))/864e5):null;
function learn(list,v){v=norm(v);const L=cfgS()[list];if(v&&Array.isArray(L)&&!L.includes(v))L.push(v)}
function rateAED(cur,date){if(cur==='AED')return 1;const rs=S.rates.filter(r=>r.cur===cur).sort((a,b)=>a.date.localeCompare(b.date));let best=null;for(const r of rs){if(!date||r.date<=date)best=r}return (best||rs[0]||{aed:1}).aed}
const hasRate=c=>c==='AED'||S.rates.some(r=>r.cur===c);
const conv=(amt,f,t,d)=>amt*rateAED(f,d)/rateAED(t,d);
const toAED=(amt,cur,d)=>amt*rateAED(cur,d||today());
const inC=c=>!ST.ctry||c===ST.ctry;

const TY={
 t_pay:{l:'دفعت لشخص',ic:'💸',d:'من حسابك لشخص أو جهة',f:'acct',t:'party'},
 t_recv:{l:'استلمت من شخص',ic:'📥',d:'من شخص لحسابك',f:'party',t:'acct'},
 t_acct:{l:'تحويل بين حساباتي',ic:'🔁',d:'بين بنوكك، حتى لو بين بلدين',f:'acct',t:'acct'},
 exp:{l:'مصروف',ic:'🧾',d:'صرف من حساب',f:'acct',t:null},
 inc:{l:'إيراد',ic:'💰',d:'دخل لحساب (راتب، أرباح…)',f:null,t:'acct'},
 party_dr:{l:'قيد عليه',ic:'📝',d:'صار عليه لك (بدون حركة بنك)',f:null,t:'party'},
 party_cr:{l:'قيد إله',ic:'📝',d:'صار إله عندك (بدون حركة بنك)',f:'party',t:null},
 t_pp:{l:'تسوية بين شخصين',ic:'🤝',d:'واحد دفع عنك لواحد ثاني',f:'party',t:'party'},
 rent:{l:'قبض إيجار',ic:'🏘',d:'إيجار وصل لحسابك',f:null,t:'acct'},
 rent_p:{l:'إيجار قبضه حدا عنك',ic:'🏠',d:'قريب أو وكيل قبض الإيجار (بيصير عليه إلك)',f:null,t:'party'}};
const tyL=k=>(TY[k]||{}).l||k||'';
function accBal(a){let b=+a.open||0;S.tx.forEach(t=>{if(t.to&&t.to.kind==='acct'&&t.to.id===a.id)b+=+t.to.amt||0;if(t.frm&&t.frm.kind==='acct'&&t.frm.id===a.id)b-=(+t.frm.amt||0)+(+t.fee||0)});return b}
function partyBals(p){const m={};S.tx.forEach(t=>{if(t.to&&t.to.kind==='party'&&t.to.id===p.id)m[t.to.cur]=(m[t.to.cur]||0)+(+t.to.amt||0);if(t.frm&&t.frm.kind==='party'&&t.frm.id===p.id)m[t.frm.cur]=(m[t.frm.cur]||0)-(+t.frm.amt||0)});Object.keys(m).forEach(c=>{if(Math.abs(m[c])<0.005)delete m[c]});return m}
const pNet=p=>{const b=partyBals(p);let n=0;for(const c in b)n+=toAED(b[c],c);return n};
const balTxt=(b,cur)=>`<span class="${b>0.005?'pos':b<-0.005?'neg':'mut'}">${fmt(Math.abs(b))} ${cur} ${b>0.005?'عليه':b<-0.005?'إله':''}</span>`;
const pName=id=>(person(id)||{}).name||'؟';
const legName=l=>!l?'':l.kind==='acct'?accLabel(acct(l.id)):l.via?pName(l.via)+' (على حساب '+pName(l.id)+')':pName(l.id);
const stmtTot=rows=>{const T={};rows.forEach(r=>{const x=T[r.cur]=T[r.cur]||{out:0,inn:0,via:0};if(r.via)x.via+=r.amt;else if(r.v>0)x.out+=r.v;else x.inn+=-r.v});return T};
const pCols=(rows,rep)=>{const hasVia=rows.some(r=>r.via),A=v=>fmt(v);return[
  rep?{l:'التاريخ',k:'date'}:{l:'التاريخ',f:dateF},{l:'التفاصيل',f:r=>esc(rDesc(r))},{l:'الطرف الآخر',f:r=>esc(r.other)},
  {l:'📤 سلّمته / عليه',n:1,f:r=>!r.via&&r.v>0?A(r.v)+' '+r.cur:''},{l:'📥 استلمت منه / إله',n:1,f:r=>!r.via&&r.v<0?A(-r.v)+' '+r.cur:''},
  ...(hasVia?[{l:'🔁 بالنيابة (للعلم)',n:1,f:r=>r.via?A(r.amt)+' '+r.cur:''}]:[]),
  {l:'الرصيد',n:1,f:r=>rep?fmt(Math.abs(r.bal))+' '+r.cur+(r.bal>0.005?' عليه':r.bal<-0.005?' إله':''):balTxt(r.bal,r.cur)}]};
const totKp=rows=>{const T=stmtTot(rows),o=[];Object.keys(T).forEach(c=>{const x=T[c];if(x.inn)o.push(['📥 مجموع اللي استلمته منه ('+c+')',fmt(x.inn)]);if(x.out)o.push(['📤 مجموع اللي سلّمته / عليه ('+c+')',fmt(x.out)]);if(x.via)o.push(['🔁 استلم/سلّم بالنيابة عن غيره ('+c+')',fmt(x.via)])});return o};
const rDesc=r=>(r.t.desc||tyL(r.t.type))+(r.vn?' · '+r.vn:'');
const txHits=(t,f)=>(t.frm&&(f(t.frm)||(t.frm.via&&f({...t.frm,id:t.frm.via}))))||(t.to&&(f(t.to)||(t.to.via&&f({...t.to,id:t.to.via}))));
const C={};
A.del=async(t,id)=>{
  const used=(k,id)=>S.tx.some(x=>(x.to&&x.to.kind===k&&(x.to.id===id||x.to.via===id))||(x.frm&&x.frm.kind===k&&(x.frm.id===id||x.frm.via===id)));
  if(t==='accounts'&&used('acct',id))return info('على هذا الحساب حركات. احذفها أو انقلها لحساب ثاني أول.');
  if(t==='people'&&used('party',id))return info('على هذا الشخص حركات. استخدم "دمج مع شخص ثاني" بدل الحذف.');
  if(t==='people'&&S.docs.some(x=>x.person===id))return info('عنده وثائق. احذفها أو انقلها أول.');
  if(t==='people'&&S.leases.some(l=>l.tenant===id))return info('مستأجر بعقد إيجار. احذف العقد أول.');
  if(t==='leases'&&S.tx.some(x=>x.lease===id))return info('على العقد دفعات مسجّلة. احذفها أو خلّي العقد "منتهي".');
  if(t==='tx'){const x=S.tx.find(y=>y.id===id);if(x&&x.hb)return A.hbUndoTx(id)}
  if(t==='occ'){const snap=JSON.stringify(S);S.occ=S.occ.filter(o=>o.id!==id);S.tx=S.tx.filter(x=>x.occ!==id);save();render();return toast('انحذفت المناسبة',()=>{S=JSON.parse(snap);save();render()})}
  const L=C[t].arr(),i=L.findIndex(x=>x.id===id);if(i<0)return;
  const [row]=L.splice(i,1);if(t==='people'&&ST.person===id)ST.person=null;if(t==='accounts'&&ST.acct===id)ST.acct=null;
  save();render();toast('انحذف',()=>{L.splice(i,0,row);save();render()})};

function bulkRemove(items){let ok=0,skip=0;const used=(k,id)=>S.tx.some(x=>(x.to&&x.to.kind===k&&(x.to.id===id||x.to.via===id))||(x.frm&&x.frm.kind===k&&(x.frm.id===id||x.frm.via===id)));
  items.forEach(({t,id})=>{const L=C[t]&&C[t].arr();if(!L)return;const i=L.findIndex(x=>x.id===id);if(i<0)return;
    if((t==='accounts'&&used('acct',id))||(t==='people'&&(used('party',id)||S.tx.some(x=>x.mem===id)||S.docs.some(d=>d.person===id)||S.leases.some(l=>l.tenant===id)))||(t==='props'&&(S.leases.some(l=>l.prop===id)||S.tx.some(x=>x.prop===id)))||(t==='leases'&&S.tx.some(x=>x.lease===id))){skip++;return}
    if(t==='tx'&&L[i].hb){skip++;return}
    L.splice(i,1);if(t==='occ')S.tx=S.tx.filter(x=>x.occ!==id);ok++});
  if(ST.person&&!person(ST.person))ST.person=null;if(ST.acct&&!acct(ST.acct))ST.acct=null;return{ok,skip}}
function acctSel(id,sel){const a0=acct(sel)||accSorted()[0]||{},cs=[...new Set(accSorted().map(a=>a.country))];
  const pb=(lv,tt)=>`<button type="button" class="btn sec sm" title="${tt}" data-lg-click="35" data-x35_0="${id}" data-x35_1="${lv}">＋</button>`;
  return `<div class="acas" data-for="${id}"><div data-lgs="display:flex;gap:6px"><select data-l="c" aria-label="الدولة" data-lgs="flex:1" data-lg-change="36" data-x36_0="${id}">${cs.map(c=>`<option value="${esc(c)}" ${c===a0.country?'selected':''}>🌍 ${esc(ctry(c))}</option>`).join('')}</select>${pb('c','دولة جديدة')}</div>
   <div data-lgs="display:flex;gap:6px"><select data-l="b" aria-label="البنك" data-lgs="flex:1" data-lg-change="37" data-x37_0="${id}">${banksOf(a0.country).map(b=>`<option value="${esc(b)}" ${b===a0.bank?'selected':''}>${b==='نقداً'||/نقد|كاش/.test(b)?'💵':'🏦'} ${esc(b)}</option>`).join('')}</select>${pb('b','بنك جديد أو نقداً بهالدولة')}</div>
   <div data-lgs="display:flex;gap:6px"><select id="${id}" aria-label="الحساب" data-lgs="flex:1" data-lg-change="38" data-x38_0="${id}">${S.accounts.filter(a=>a.country===a0.country&&a.bank===a0.bank).map(a=>`<option value="${a.id}" ${a.id===a0.id?'selected':''}>${esc(accNm(a))} (${a.cur})</option>`).join('')}</select>${pb('a','حساب جديد بهالبنك')}</div></div>`}
A.addAcctEnt=async(id,lv)=>{const w0=acasW(id),c0=w0&&w0.querySelector('[data-l=c]').value,b0=w0&&w0.querySelector('[data-l=b]').value;
  const a=await A.addAcct(lv==='a'?{country:c0,bank:b0}:lv==='b'?{country:c0,newBank:1}:{country:''});if(!a)return;const w=acasW(id),c=w.querySelector('[data-l=c]');if(![...c.options].some(o=>o.value===a.country)){const o=document.createElement('option');o.value=a.country;o.textContent='🌍 '+ctry(a.country);c.appendChild(o)}acasSet(id,a.id)};
const acasW=id=>document.querySelector(`.acas[data-for="${id}"]`);
function acasC(id){const w=acasW(id),c=w.querySelector('[data-l=c]').value;w.querySelector('[data-l=b]').innerHTML=banksOf(c).map(b=>`<option value="${esc(b)}">🏦 ${esc(b)}</option>`).join('');acasB(id)}
function acasB(id){const w=acasW(id),c=w.querySelector('[data-l=c]').value,b=w.querySelector('[data-l=b]').value;$('#'+id).innerHTML=S.accounts.filter(a=>a.country===c&&a.bank===b).map(a=>`<option value="${a.id}">${esc(accNm(a))} (${a.cur})</option>`).join('');entLeg(id)}
function acasSet(id,aid){const a=acct(aid),w=acasW(id);if(!a||!w)return;w.querySelector('[data-l=c]').value=a.country;acasC(id);w.querySelector('[data-l=b]').value=a.bank;acasB(id);$('#'+id).value=a.id;entLeg(id)}
function partySel(id,sel){const g={};[...S.people].sort(byName).forEach(p=>{const k=p.kind==='item'?'بنود ومشاريع':p.tag==='أمانة / عهدة'?'💼 الأمانات والعهد':ctry(p.country)||'بدون بلد';(g[k]=g[k]||[]).push(p)});
  return `<div data-lgs="display:flex;gap:6px"><select id="${id}" data-lg-change="39" data-x39_0="${id}" data-lgs="flex:1">${Object.keys(g).map(c=>`<optgroup label="${esc(c)}">${g[c].map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="btn sec sm" title="شخص جديد" data-lg-click="40" data-x40_0="${id}">＋</button></div>`}
function openEntry(row,pre){
  if(!S.accounts.length)return info('أضف حساب بنكي واحد على الأقل أول (من صفحة الحسابات).');
  const v=row||Object.assign({type:'t_pay',date:UI.lastDate||today()},pre||{});
  const cs=cfgS().currencies,curSel=(id,sel)=>`<select id="${id}" data-lg-change="41">${cs.map(c=>`<option ${c===sel?'selected':''}>${c}</option>`).join('')}</select>`;
  UI.ent={car:v.car||'',trip:v.trip||'',fund:v.fund||'',row:row?row.id:null,fk:v.frm?(v.frm.via||v.frm.id):null,tk:v.to?(v.to.via||v.to.id):null,own:(v.frm&&v.frm.via?v.frm.id:v.to&&v.to.via?v.to.id:''),edit:!!row,mem:v.mem||'',recurId:v.recurId||null,lease:v.lease||'',prop:v.prop||'',fc:v.frm&&v.frm.cur,tc:v.to&&v.to.cur};
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="42"><div role="dialog" aria-modal="true" class="entd" data-lgs="max-width:780px"><div class="dhd"><h3>${row?'✏️ تعديل حركة':'⚡ حركة فلوس جديدة'}</h3><button type="button" class="x" data-lg-click="43" aria-label="إغلاق">✕</button></div>
   <div class="etypes" id="e_types">${Object.keys(TY).map(k=>`<span class="tab ${k===v.type?'on':''}" data-k="${k}" title="${esc(TY[k].d||'')}" data-lg-click="44" data-x44_0="${k}"><i>${TY[k].ic}</i><span>${TY[k].l}</span></span>`).join('')}</div><div class="etyd mut" id="e_tyd"></div>
   <input type="hidden" id="e_type" value="${v.type}">
   <div class="row2 erow"><div><label for="e_date">التاريخ</label><input type="date" id="e_date" value="${v.date||today()}" data-lg-change="45"></div><div><label for="e_desc">التفاصيل</label><input id="e_desc" value="${esc(v.desc||'')}" placeholder="شو هي الحركة؟"></div></div>
   <div class="eflow" id="e_flow"><div id="e_fromb" class="panel efrom"><div class="eh"><span class="edot"></span>من</div><div class="e_pick_from"></div>
    <div class="row2"><div><label for="e_amt_from">المبلغ</label><input type="number" step="any" id="e_amt_from" value="${v.frm?v.frm.amt:''}" data-lg-input="46"></div><div><label>العملة</label>${curSel('e_cur_from',v.frm?v.frm.cur:'AED')}</div></div></div>
   <div class="earw" id="e_arw" aria-hidden="true">←</div>
   <div id="e_tob" class="panel eto"><div class="eh"><span class="edot"></span>إلى</div><div class="e_pick_to"></div>
    <div class="row2"><div><label for="e_amt_to">المبلغ</label><input type="number" step="any" id="e_amt_to" value="${v.to?v.to.amt:''}" data-lg-input="47"></div><div><label>العملة</label>${curSel('e_cur_to',v.to?v.to.cur:'AED')}</div></div></div></div>
   <div id="e_rateb" class="erate"><div class="row2"><div><label for="e_rate">سعر التحويل (للوحدة)</label><input type="number" step="any" id="e_rate" value="${v.rate||''}" data-lg-input="48"></div><div id="e_feew"><label for="e_fee">عمولة (بعملة المرسل)</label><input type="number" step="any" id="e_fee" value="${v.fee||0}" data-lg-input="49"></div></div><div class="mut" id="e_hint" data-lgs="font-size:12px"></div></div>
   <div id="e_ownb"></div>
   <div id="e_imp" class="eimp"></div>
   <div class="ex2"><div id="e_catb"><label for="e_cat">التصنيف</label><input id="e_cat" list="dl_cats" value="${esc(v.cat||'')}"><datalist id="dl_cats">${cfgS().cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
   <div id="e_memb"></div><div id="e_tripb"></div><div id="e_carb"></div><div id="e_propb"></div><div id="e_hbb"></div>
   <div><label for="e_note">ملاحظات</label><input id="e_note" value="${esc(v.note||'')}"></div></div>
   ${row||v.recurId?(v.recurId?`<div class="note" data-lgs="margin-top:10px">🔁 هذي دفعة من حركة متكررة. بعد الحفظ بيتقدّم موعدها للمرة الجاية.</div>`:''):`<div data-lgs="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap"><label data-lgs="display:flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" id="e_rec" data-lgs="width:auto"> 🔁 كرّرها (راتب، قسط، فاتورة…)</label><select id="e_every" data-lgs="width:auto" aria-label="التكرار">${EVERY_R.map(e=>`<option ${e==='شهري'?'selected':''}>${e}</option>`).join('')}</select><label data-lgs="display:flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" id="e_rauto" data-lgs="width:auto"> سجّلها لحالها بموعدها</label><label data-lgs="display:flex;gap:6px;align-items:center;margin:0">لغاية <input type="date" id="e_rend" data-lgs="width:auto"></label></div>`}
   <div class="err" id="ferr"></div>
   <div class="dft" id="fft"><button class="btn" id="fsave" type="button" data-lg-click="50">حفظ</button><button class="btn sec" id="e_camb" type="button" data-lg-click="51" title="صوّر الفاتورة أو اختر صورة">📷 فاتورة</button>${row?'':`<button class="btn sec" type="button" data-lg-click="52">حفظ وإضافة غيرها</button>`}<button class="btn sec" type="button" data-lg-click="53">إلغاء</button>${row?`<span class="sp"></span><button class="btn red sm" type="button" data-lg-click="54" data-x54_0="${row.id}">حذف</button>`:''}</div></div></div>`;
  UI.fd=false;const box=$('#lgmodal .mod>div');box.addEventListener('input',()=>{UI.fd=true});
  entType(v.type,true);setTimeout(()=>{const w=$('#e_fromb'),f=w&&!w.classList.contains('hide')?$('#e_amt_from'):$('#e_amt_to');if(f)f.focus()},40);
}
function entType(k,init){
  $('#e_type').value=k;document.querySelectorAll('#e_types .tab').forEach(e=>e.classList.toggle('on',e.dataset.k===k));
  const T=TY[k],e=UI.ent,sh=(id,on)=>$('#'+id).classList.toggle('hide',!on);
  sh('e_fromb',!!T.f);sh('e_tob',!!T.t);$('#e_flow').classList.toggle('one',!(T.f&&T.t));$('#e_tyd').textContent=T.d||'';sh('e_rateb',!!(T.f&&T.t));sh('e_catb',k==='exp'||k==='inc'||k==='party_cr');
  {const mb=$('#e_memb'),M=members(),cur=$('#e_mem')?$('#e_mem').value:UI.ent.mem;mb.classList.toggle('hide',!(k==='exp'&&M.length));mb.innerHTML=k==='exp'&&M.length?`<label for="e_mem">👨‍👩‍👧 على مين من العائلة؟ (اختياري)</label><select id="e_mem"><option value="">— مش لفرد معيّن</option>${M.map(p=>`<option value="${p.id}" ${p.id===cur?'selected':''}>${esc(p.name)}${p.rel?' ('+esc(p.rel)+')':''}</option>`).join('')}</select>`:''}
  {const tb=$('#e_tripb'),L=(S.trips||[]).slice().sort((a,b)=>(b.from||'').localeCompare(a.from||'')),cur=$('#e_trip')?$('#e_trip').value:UI.ent.trip,d=$('#e_date').value,auto=cur||(k==='exp'?((L.find(x=>x.from&&x.to&&d>=x.from&&d<=x.to)||{}).id||''):'');
   tb.classList.toggle('hide',!L.length||['rent','rent_p','t_acct'].includes(k));tb.innerHTML=L.length&&!['rent','rent_p','t_acct'].includes(k)?`<label for="e_trip">✈️ ${k==='exp'?'مصروف سفرة؟':'صارت خلال سفرة؟'} (اختياري)</label><select id="e_trip"><option value="">— لا</option>${L.slice(0,40).map(x=>`<option value="${x.id}" ${x.id===auto?'selected':''}>${esc(x.name||x.dest)}${x.from?' · '+x.from:''}</option>`).join('')}</select>`:''}
  {const cb=$('#e_carb'),L=(S.cars||[]).filter(c=>!(+c.salePrice||c.saleDate)||c.id===UI.ent.car),cur=$('#e_car')?$('#e_car').value:UI.ent.car;cb.classList.toggle('hide',!(k==='exp'&&L.length));
   cb.innerHTML=k==='exp'&&L.length?`<label for="e_car">🚗 مصروف سيارة؟ (اختياري)</label><select id="e_car"><option value="">— لا</option>${L.map(c=>`<option value="${c.id}" ${c.id===cur?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}
  {const pb=$('#e_propb'),rentT=k==='rent'||k==='rent_p',sel=$('#e_lease')?$('#e_lease').value:$('#e_prop')?$('#e_prop').value:'';pb.classList.toggle('hide',!(rentT||['exp','inc','party_cr'].includes(k)));
   pb.innerHTML=rentT?(S.leases.length?`<label for="e_lease">عقد الإيجار <b class="neg">*</b></label><select id="e_lease">${S.leases.map(l=>`<option value="${l.id}" ${l.id===(UI.ent.lease||sel)?'selected':''}>${esc(leaseLabel(l))}${leaseActive(l)?'':' (منتهي)'}</option>`).join('')}</select>`:'<div class="note">ما فيه عقود إيجار. أضف عقار وعقد من صفحة "الأملاك والإيجارات" أول.</div>')
    :`<label for="e_prop">العقار (اختياري)</label><select id="e_prop"><option value="">— بدون عقار</option>${S.props.map(p=>`<option value="${p.id}" ${p.id===(UI.ent.prop||sel)?'selected':''}>${esc(p.name)} – ${esc(ctry(p.country))}</option>`).join('')}</select>`}
  const keepF=init?e.fk:($('#e_from_id')&&$('#e_from_id').closest('.e_pick_from')&&UI.entKF===T.f?$('#e_from_id').value:null);
  const keepT=init?e.tk:($('#e_to_id')&&UI.entKT===T.t?$('#e_to_id').value:null);
  $('.e_pick_from').innerHTML=T.f==='acct'?acctSel('e_from_id',keepF):T.f==='party'?partySel('e_from_id',keepF):'';
  $('.e_pick_to').innerHTML=T.t==='acct'?acctSel('e_to_id',keepT):T.t==='party'?partySel('e_to_id',keepT):'';
  UI.entKF=T.f;UI.entKT=T.t;entOwn(init);
  if(T.f==='acct'&&T.t==='acct'&&!keepT){const f=$('#e_from_id').value,o=accSorted().find(a=>a.id!==f);if(o)acasSet('e_to_id',o.id)}
  $('#e_feew').classList.toggle('hide',T.f!=='acct');
  if(T.f)entLeg('e_from_id',init);if(T.t)entLeg('e_to_id',init);
  if(!init||!e.edit)entCalc('cur');
}
function entHb(){const b=$('#e_hbb');if(!b)return;const k=$('#e_type').value,to=$('#e_to_id'),m=!($('#e_own')&&$('#e_own').value)&&k==='t_pay'&&to&&!UI.ent.edit&&TY[k].t==='party'?hbMatch(to.value):null;
  b.innerHTML=m?`<label class="note" data-lgs="display:flex;gap:8px;align-items:flex-start;cursor:pointer;margin-top:10px"><input type="checkbox" id="e_hb" value="${esc(m.v)}" checked data-lgs="width:auto;margin-top:4px" data-lg-change="55"><span>🏗 <b>${esc(person(to.value).name)}</b> موجود بالحبايل (${esc(m.l)}). <b>دفعة للبناية؟</b> بتنسجّل هناك كمان، وهون على «مشروع الحبايل» بدل ما تصير دين عليه.</span></label>`:''}
function entOwn(init){const b=$('#e_ownb');if(!b)return;const k=$('#e_type').value;if(k!=='t_pay'&&k!=='t_recv'){b.innerHTML='';return}
  const cur=init?(UI.ent.own||''):($('#e_own')?$('#e_own').value:''),pay=k==='t_pay';
  const L=S.people.filter(p=>p.kind!=='item').map(p=>({p,n:pNet(p)})).sort((a,b)=>pay?(a.n-b.n):(b.n-a.n)||byName(a.p,b.p));
  const lab=x=>{const bb=partyBals(x.p),ks=Object.keys(bb);return esc(x.p.name)+(ks.length?' — '+ks.map(c=>(bb[c]<0?'إله ':'عليه ')+fmt(Math.abs(bb[c]))+' '+c).join(' + '):'')};
  b.innerHTML=`<div class="esec eown"><label for="e_own">💼 ${pay?'هالفلوس من أمانة مين؟':'هالفلوس لأمانة مين؟ (اللي دفع فعلياً اختاره فوق)'}</label><div data-lgs="display:flex;gap:6px"><select id="e_own" data-lgs="flex:1" data-lg-change="56"><option value="">— ${pay?'دفعة عادية (بتصير عليه هو)':'استلام عادي (بتصير إله هو)'}</option><optgroup data-am="1" label="💼 الأمانات والعهد">${L.filter(x=>isAm(x.p)).map(x=>`<option value="${x.p.id}" ${x.p.id===cur?'selected':''}>${lab(x)}</option>`).join('')}</optgroup><optgroup label="👥 أشخاص">${L.filter(x=>!isAm(x.p)).map(x=>`<option value="${x.p.id}" ${x.p.id===cur?'selected':''}>${lab(x)}</option>`).join('')}</optgroup></select><button type="button" class="btn sec sm" title="أمانة جديدة" data-lg-click="57">＋ أمانة</button></div>
   <div class="mut" data-lgs="font-size:12px;margin-top:4px">مثال: استلمت من سعيد 2500، وسلّمت منها لمحمد 500 → اختار هون «سعيد». محمد بيضل رصيده زي ما هو، وسعيد بينقص إله عندك. وبالكشف بتطلع «استلمت» و«سلّمت».</div></div>`}
const entAmId=()=>{const k=$('#e_type').value,o=$('#e_own')&&$('#e_own').value;if(o&&isAm(person(o)))return o;const el=k==='t_pay'?$('#e_to_id'):k==='t_recv'?$('#e_from_id'):null;return el&&isAm(person(el.value))?el.value:''};
const amFunds=id=>[...new Set(S.tx.filter(x=>x.fund&&[x.frm,x.to].some(l=>l&&l.kind==='party'&&l.id===id)).map(x=>x.fund))];
function entFund(){const b=$('#e_ownb');if(!b)return;let w=$('#e_fundw');const id=entAmId();
  if(!id){if(w)w.remove();return}
  if(!w){w=document.createElement('div');w.id='e_fundw';w.className='esec';b.appendChild(w)}
  const cur=$('#e_fund')?$('#e_fund').value:(UI.ent.fund||'');
  w.innerHTML=`<label for="e_fund">📂 الحصة / مسحوب من <span class="mut" data-lgs="font-weight:400">(اختياري: لمين هالمبلغ من حصص الأمانة)</span></label><input id="e_fund" list="dl_fund" value="${esc(cur)}" placeholder="مثلاً: حصة سعيد، وصية أمي…"><datalist id="dl_fund">${amFunds(id).map(f=>`<option value="${esc(f)}">`).join('')}</datalist>`}
function entLeg(id,init){
  const el=$('#'+id);if(!el)return;const side=id.includes('from')?'from':'to',c=$('#e_cur_'+side),T=TY[$('#e_type').value],kind=side==='from'?T.f:T.t;
  if(kind==='acct'){const a=acct(el.value);if(a){c.value=a.cur;c.disabled=true}}
  else{c.disabled=false;const p=person(el.value),keep=init&&(UI.ent.edit||(side==='from'?UI.ent.fc:UI.ent.tc));if(p&&!keep)c.value=p.cur||c.value}
  if(!(init&&UI.ent.edit))entCalc('cur');
  entHb();entImpact();entFund();
}
function entCalc(src){entCalc0(src);entImpact()}
function entImpact(){const box=$('#e_imp');if(!box)return;const T=TY[$('#e_type').value],all=S.tx,rows=[];
  if(UI.ent&&UI.ent.row)S.tx=all.filter(x=>x.id!==UI.ent.row);
  try{const leg=(side,sg)=>{const kind=side==='from'?T.f:T.t,el=$('#e_'+side+'_id');if(!kind||!el||!el.value)return;
      const amt=num($('#e_amt_'+side).value)||0,cur=$('#e_cur_'+side).value;
      if(kind==='acct'){const a=acct(el.value);if(!a)return;const fee=side==='from'&&$('#e_fee')?num($('#e_fee').value)||0:0,b=accBal(a);rows.push({ic:'🏦',n:accLabel(a),sub:ctry(a.country),cur:a.cur,b,af:b+sg*amt-fee,acc:1})}
      else{let p=person(el.value);if(!p)return;if(side==='to'&&$('#e_hb')&&$('#e_hb').checked)p=S.people.find(x=>x.kind==='item'&&x.name===HB_NAME)||{name:HB_NAME,kind:'item',id:'_hb'};
        const ow=$('#e_own')&&$('#e_own').value?person($('#e_own').value):null;
        if(ow&&ow.id!==p.id){const b=partyBals(p)[cur]||0;rows.push({ic:'👤',n:p.name,sub:(side==='to'?'استلم':'سلّم')+' على حساب '+ow.name+' · ما بيتأثر',cur,b,af:b});const b2=partyBals(ow)[cur]||0;rows.push({ic:'💼',n:ow.name,sub:'صاحب الفلوس',cur,b:b2,af:b2+sg*amt});return}
        const b=partyBals(p)[cur]||0;rows.push({ic:p.kind==='item'?'🏗':'👤',n:p.name,sub:p.rel||p.tag||'',cur,b,af:b+sg*amt})}};
    leg('from',-1);leg('to',1)}finally{S.tx=all}
  const pv=(r,v)=>{if(r.acc)return`<span class="${v<0?'neg':''}">${fmt(v)}</span> <small>${esc(r.cur)}</small>`;if(Math.abs(v)<0.005)return'<span class="pos">مسدّد ✓</span>';return v>0?`<span class="ewo">عليه ${fmt(v)}</span> <small>${esc(r.cur)}</small>`:`<span class="neg">إله ${fmt(-v)}</span> <small>${esc(r.cur)}</small>`};
  if(!rows.length){box.innerHTML='';box.classList.add('hide');return}box.classList.remove('hide');
  const moved=rows.some(r=>Math.abs(r.af-r.b)>0.004);
  box.innerHTML=`<h4>🧮 أثر الحركة على الأرصدة${moved?'':' <span class="mut" data-lgs="font-weight:400">· اكتب المبلغ لتشوف الأثر</span>'}</h4>`+rows.map(r=>{const d=r.af-r.b;return`<div class="eir"><span class="eic">${r.ic}</span><div class="ein"><b>${esc(r.n)}</b>${r.sub?`<small class="mut">${esc(r.sub)}</small>`:''}</div><div class="eb4"><small class="mut">الآن</small>${pv(r,r.b)}</div><span class="ear">←</span><div class="eaf"><small class="mut">بعد الحفظ</small><b>${pv(r,r.af)}</b></div><span dir="ltr" class="edl ${Math.abs(d)<0.004?'mut':d>0?'pos':'neg'}">${Math.abs(d)<0.004?'—':(d>0?'+':'−')+fmt(Math.abs(d))}</span></div>`}).join('')}
function entCalc0(src){
  const T=TY[$('#e_type').value];if(!(T.f&&T.t))return;
  const d=$('#e_date').value,cf=$('#e_cur_from').value,ct=$('#e_cur_to').value,af=num($('#e_amt_from').value),auto=conv(1,cf,ct,d);
  $('#e_hint').textContent=cf===ct?'نفس العملة':`السعر التلقائي بتاريخ الحركة: 1 ${cf} = ${+auto.toFixed(5)} ${ct}`+(hasRate(cf)&&hasRate(ct)?'':' (ما فيه سعر مسجّل لإحدى العملتين)');
  if(src==='to'){const at=num($('#e_amt_to').value);if(af)$('#e_rate').value=+(at/af).toFixed(6);return}
  if(src==='rate'){$('#e_amt_to').value=+(af*num($('#e_rate').value)).toFixed(2);return}
  if(src==='cur')$('#e_rate').value=+auto.toFixed(6);
  $('#e_amt_to').value=+(af*num($('#e_rate').value)).toFixed(2);
}
async function entSave(){
  const k=$('#e_type').value,T=TY[k],E2=m=>{$('#ferr').textContent=m;UI.again=0};
  const date=$('#e_date').value;if(!date)return E2('التاريخ مطلوب');
  const old=UI.ent.row?S.tx.find(x=>x.id===UI.ent.row):null;
  const t={id:UI.ent.row||uid(),date,desc:$('#e_desc').value.trim(),type:k,note:$('#e_note').value.trim(),cat:'',fee:0};
  if(T.f){const af=num($('#e_amt_from').value);if(!(af>0))return E2('اكتب المبلغ');t.frm={kind:T.f,id:$('#e_from_id').value,amt:af,cur:$('#e_cur_from').value}}
  if(T.t){const at=T.f?num($('#e_amt_to').value):num($('#e_amt_to').value);if(!(at>0))return E2('اكتب المبلغ');t.to={kind:T.t,id:$('#e_to_id').value,amt:at,cur:$('#e_cur_to').value}}
  if(T.f&&T.t){t.rate=num($('#e_rate').value)||1;if(T.f==='acct')t.fee=num($('#e_fee').value)}else if(T.f==='acct')t.fee=num($('#e_fee').value);
  if(k==='exp'||k==='inc'||k==='party_cr'){t.cat=norm($('#e_cat').value);if(t.cat)learn('cats',t.cat)}if(typeof catOnSave==='function')catOnSave(t,k);
  if($('#e_trip')&&$('#e_trip').value)t.trip=$('#e_trip').value;
  if(k==='exp'&&$('#e_car')&&$('#e_car').value)t.car=$('#e_car').value;
  if(k==='exp'&&$('#e_mem')&&$('#e_mem').value){t.mem=$('#e_mem').value;if(t.cat)learn('memCats',t.cat)}
  if(k==='rent'||k==='rent_p'){const l=lease($('#e_lease')&&$('#e_lease').value);if(!l)return E2('اختر عقد الإيجار');t.lease=l.id;t.prop=l.prop;t.cat='إيجار'}
  else if($('#e_prop')&&$('#e_prop').value)t.prop=$('#e_prop').value;
  if(T.f&&T.t&&t.frm.kind===t.to.kind&&t.frm.id===t.to.id)return E2('المصدر والوجهة نفس الشي');
  {const ow=$('#e_own')&&$('#e_own').value,L=k==='t_pay'?t.to:k==='t_recv'?t.frm:null;if(ow&&L&&L.kind==='party'){if(ow===L.id)return E2('صاحب الفلوس هو نفسه الشخص. خلّيها «عادية».');L.via=L.id;L.id=ow;if(!t.desc)t.desc=(k==='t_pay'?'تسليم لـ ':'استلام من ')+pName(L.via)+' على حساب '+pName(ow)}
   const PL=k==='t_pay'?t.to:k==='t_recv'?t.frm:null,fv=$('#e_fund')?norm($('#e_fund').value):'';if(fv&&PL&&PL.kind==='party'&&isAm(person(PL.id)))t.fund=fv}
  const base=t.frm||t.to;t.aed=Math.round(base.amt*rateAED(base.cur,date)*100)/100;
  if(!old){const dup=S.tx.find(x=>x.date===date&&x.type===k&&Math.abs((x.aed||0)-t.aed)<0.01);if(dup&&!(await ask(`فيه حركة بنفس التاريخ والنوع والمبلغ: "${dup.desc||tyL(dup.type)}". متأكد إنها حركة ثانية؟`,{title:'حركة مكررة؟',ok:'نعم، احفظها'})))return}
  if(k==='t_pay'&&$('#e_hb')&&$('#e_hb').checked&&t.frm&&t.frm.kind==='acct'){const a=acct(t.frm.id),who=person(t.to.id);E2('جاري التسجيل بالحبايل…');
    try{const res=await hbPush($('#e_hb').value,a,t.frm.amt,date,t.desc||('دفعة لـ'+(who?who.name:'')),'');t.hb={ref:res.ref,tk:$('#e_hb').value,label:res.label};t.to={kind:'party',id:hbParty().id,amt:t.frm.amt,cur:t.frm.cur};if(!t.desc)t.desc='دفعة لـ'+(who?who.name:'')+' (البناية)'}
    catch(e){return E2(hbErr(e)+' ما انحفظ شي. شيل علامة الربط إذا بدك تحفظها هون بس.')}}
  UI.lastDate=date;const i=S.tx.findIndex(x=>x.id===t.id);const prev=i>=0?S.tx[i]:null;if(i>=0)S.tx[i]=t;else S.tx.push(t);if(UI.ent.files&&UI.ent.files.length){const fs=UI.ent.files;UI.ent.files=null;setTimeout(()=>attUpload(fs,'tx',t.id),300)}
  const rc=UI.ent.recurId&&recur(UI.ent.recurId),rcOld=rc&&rc.next;if(rc)rc.next=nextDate(rc.next,rc.every);
  let newR=null;if($('#e_rec')&&$('#e_rec').checked){const ev=$('#e_every').value;newR={id:uid(),title:t.desc||t.cat||tyL(k),tpl:JSON.parse(JSON.stringify({type:k,desc:t.desc,frm:t.frm,to:t.to,rate:t.rate,fee:t.fee,cat:t.cat,prop:t.prop,lease:t.lease,mem:t.mem,note:t.note,fund:t.fund})),every:ev,next:nextDate(date,ev),remind:3,active:true,auto:!!($('#e_rauto')&&$('#e_rauto').checked),end:($('#e_rend')&&$('#e_rend').value)||''};S.recur.push(newR)}
  const again=UI.again;UI.again=0;closeM(true);save();render();
  const undo=()=>{const j=S.tx.findIndex(x=>x.id===t.id);if(prev)S.tx[j]=prev;else if(j>=0)S.tx.splice(j,1);if(rc)rc.next=rcOld;if(newR)S.recur=S.recur.filter(x=>x!==newR);save();render()};
  if(again){openEntry(null,{type:k,date,mem:t.mem,lease:t.lease,prop:t.prop,frm:t.frm?{...t.frm,amt:''}:null,to:t.to?{...t.to,amt:''}:null});toast('✓ انحفظت. أضف التالية',undo)}
  else if(newR)toast(`✓ انحفظت، وصارت متكررة (${newR.every}) · الجاية ${newR.next}`,undo);
  else toast(`✓ ${prev?'تعدّلت':'انحفظت'}: ${legName(t.frm)||tyL(k)} ➜ ${legName(t.to)||t.cat||tyL(k)}`,undo);
}

const ctryNote=()=>ST.ctry?`<div class="note">المعروض: <b>${esc(ctry(ST.ctry))}</b> فقط. <a class="lnk" data-lg-click="58">عرض كل البلدان</a></div>`:'';

function partyStmt(p,cur){const L=[];
  S.tx.forEach(t=>{if(t.to&&t.to.kind==='party'&&t.to.id===p.id&&(!cur||t.to.cur===cur))L.push({id:t.id,t,date:t.date,cur:t.to.cur,v:+t.to.amt,other:t.to.via?'سلّمت لـ '+pName(t.to.via):t.frm?legName(t.frm):'قيد'});
    if(t.frm&&t.frm.kind==='party'&&t.frm.id===p.id&&(!cur||t.frm.cur===cur))L.push({id:t.id,t,date:t.date,cur:t.frm.cur,v:-t.frm.amt,other:t.frm.via?'استلمت من '+pName(t.frm.via):t.to?legName(t.to):'قيد'});
    /* هو بس استلم أو سلّم على حساب غيره: بيطلع بالكشف للعلم، وما بيأثّر على رصيده */
    [['to','استلمها'],['frm','سلّمها']].forEach(([k,w])=>{const l=t[k];if(l&&l.kind==='party'&&l.via===p.id&&(!cur||l.cur===cur))L.push({id:t.id,t,date:t.date,cur:l.cur,v:0,via:1,amt:+l.amt,other:'على حساب '+pName(l.id),vn:'🔁 '+w+' '+fmt(+l.amt)+' '+l.cur+' على حساب '+pName(l.id)+' (ما بتأثر على رصيده)'})})});
  L.sort((x,y)=>(x.date||'').localeCompare(y.date||''));const run={};L.forEach(r=>{run[r.cur]=(run[r.cur]||0)+r.v;r.bal=run[r.cur]});return L}
const pCreated=p=>{if(p.created)return p.created;const m=/^i([0-9a-z]{8})/.exec(p.id||'');if(m){const t=parseInt(m[1],36);if(t>1.4e12&&t<4e12)return iso(new Date(t))}return ''};
const pLast=p=>{let d='';S.tx.forEach(t=>{if(t.date>d&&txHits(t,l=>l.kind==='party'&&l.id===p.id))d=t.date});return d};
const pAvatar=p=>(p.photo||(typeof logoSrc==='function'&&(p.tag==='بنك'||p.tag==='جهة / شركة')&&logoSrc(p.name)))?`<img class="avatar" src="${p.photo||logoSrc(p.name)}" alt="" data-lgs="width:34px;height:34px;flex:none">`:`<span class="avatar" data-lgs="width:34px;height:34px;font-size:15px;${p.tag==='عائلة'?'':p.tag==='بنك'||p.tag==='جهة / شركة'?'background:#e7eef8;color:#3f6db3':'background:var(--sunk);color:var(--ink)'}">${esc((p.name||'?').trim().slice(0,1))}</span>`;
R.people=()=>{
  if(ST.person)return personPage(person(ST.person));
  const q=nz(ST.pq),base=S.people.filter(p=>!p.fam&&inC(p.country));
  let ps=base.filter(p=>(!ST.ptag||p.tag===ST.ptag)&&(!ST.prel||(p.rel||'')===ST.prel)&&(!ST.pc||p.country===ST.pc)&&(!ST.pbal||(ST.pbal==='recv'?pNet(p)>0.5:ST.pbal==='pay'?pNet(p)<-0.5:Math.abs(pNet(p))<=0.5))&&(!q||nz([p.name,p.rel,p.phone,p.note].join(' ')).includes(q)));
  const nets=new Map(ps.map(p=>[p.id,pNet(p)])),recv=sum(ps,p=>Math.max(0,nets.get(p.id))),pay=sum(ps,p=>Math.max(0,-nets.get(p.id)));
  const opt=(arr,v,all)=>`<option value="">${all}</option>`+arr.map(o=>`<option value="${esc(o[0])}" ${o[0]===v?'selected':''}>${esc(o[1])} (${o[2]})</option>`).join('');
  const cnt=f=>{const m={};base.forEach(p=>{const k=f(p);if(k)m[k]=(m[k]||0)+1});return m};
  const tags=cnt(p=>p.tag),rels=cnt(p=>p.rel),cs=cnt(p=>p.country);
  const cols=[{l:'الاسم',f:p=>`<a class="lnk" data-a="person" data-id="${p.id}" data-lgs="display:flex;gap:10px;align-items:center;text-decoration:none;color:inherit">${pAvatar(p)}<span><b>${esc(p.name)}</b> <span class="pno">#${p.no||""}</span>${String(p.note||'').startsWith('راجع')?' ⚠️':''}${p.phone?`<br><small class="mut" dir="ltr">${esc(p.phone)}</small>`:''}${(x=>x&&'<br>'+x)(pxTag('p:'+p.id))}</span></a>`,s:p=>p.name},
   {l:'التصنيف',f:p=>p.tag?`<span class="pill">${esc(p.tag)}</span>`:'',s:p=>p.tag||''},{l:'العلاقة',k:'rel'},{l:'البلد',f:p=>ctryF(p.country),s:p=>ctry(p.country)},
   {l:'الرصيد',n:1,f:p=>{const b=partyBals(p),ks=Object.keys(b);return (ks.map(c=>balTxt(b[c],c)).join('<br>')||'<span class="mut">—</span>')+(hbCustBal(p)!=null?`<br><small class="hbcb" title="عُهدة الحبايل">🏗 عُهدة ${fmt(hbCustBal(p),0)} ₪</small>`:'')},s:p=>nets.get(p.id)},
   {l:'آخر حركة',f:p=>esc(pLast(p)||'—'),s:p=>pLast(p)},{l:'تاريخ التسجيل',f:p=>esc(pCreated(p)||'—'),s:p=>pCreated(p)}];
  const k='people|'+cols.map(c=>c.l).join(',');if(!ST.sort[k])ST.sort[k]={i:0,d:1};
  return `${ctryNote()}${sumBox({l:'جهات التعامل',v:ps.length,s:ps.length===base.length?'الكل':'من '+base.length+' بعد الفلترة'},[{l:'إلك عندهم',v:fmt(recv,0)+' د',c:'pos'},{l:'إلهم عليك',v:fmt(pay,0)+' د',c:'neg'}],[chipsRow('التصنيف',sortedPairs(tags),{on:k=>`ST.ptag=ST.ptag==='${k}'?'':'${k}'`})])}
  <div class="tool"><button class="btn" data-a="add" data-t="people">+ جهة تعامل</button><button class="btn sec" data-lg-click="59">🪪 متعامل من جواز / هوية</button><button class="btn sec" data-lg-click="60" title="اربط أسماء الإرث وعُهد الحبايل بالأشخاص">🆔 توحيد الأسماء</button><button class="btn sec" data-lg-click="61" title="اختار مجموعة صور ووزّعها على الأشخاص">📷 رفع صور</button><input id="pq" placeholder="بحث بالاسم أو الرقم أو الملاحظة…" value="${esc(ST.pq)}" data-lg-input="62">
   <select data-lg-change="63" aria-label="البلد">${opt(Object.keys(cs).map(c=>[c,'🌍 '+ctry(c),cs[c]]),ST.pc,'كل البلدان')}</select>
   <select data-lg-change="64" aria-label="التصنيف">${opt(Object.keys(tags).map(t=>[t,t,tags[t]]),ST.ptag,'كل التصنيفات')}</select>
   <select data-lg-change="65" aria-label="العلاقة">${opt(Object.keys(rels).map(t=>[t,t,rels[t]]),ST.prel,'كل العلاقات')}</select>
   <select data-lg-change="66" aria-label="الرصيد"><option value="">كل الأرصدة</option><option value="recv" ${ST.pbal==='recv'?'selected':''}>عليهم إلك</option><option value="pay" ${ST.pbal==='pay'?'selected':''}>إلهم عليك</option><option value="zero" ${ST.pbal==='zero'?'selected':''}>مسكّرين (صفر)</option></select>
   ${ST.pq||ST.ptag||ST.prel||ST.pc||ST.pbal?`<button class="btn sec" data-lg-click="67">🧹 مسح</button>`:''}
   ${members().length?`<button class="btn sec" data-lg-click="68">👨‍👩‍👧 أفراد العائلة (${members().length})</button>`:''}</div>`+
  table(cols,ps,{tab:'people',extra:p=>`<button class="btn sm" data-a="person" data-id="${p.id}">فتح</button> `})};

function personPage(p){
  if(!p){ST.person=null;return R.people()}
  const famNote=p.fam?`<div class="note">👨‍👩‍👧 ${esc(p.name)} من أفراد العائلة. <a class="lnk" data-lg-click="69" data-x69_0="${p.id}">صفحة مصاريفه ←</a></div>`:'';
  const b=partyBals(p),ks=Object.keys(b),rows=partyStmt(p).reverse(),docs=S.docs.filter(d=>d.person===p.id),n=pNet(p);
  return sumBox({l:n>0.5?'عليه إلك (تقريباً)':n<-0.5?'إله عليك (تقريباً)':'الحساب',v:fmt(Math.abs(n),0)+' د',s:esc([p.tag,p.rel,ctry(p.country)].filter(Boolean).join(' · ')),bad:n<-0.5},
    ks.map(c=>({l:'الرصيد بـ '+c,v:balTxt(b[c],c)})).concat([{l:'الحركات',v:rows.length},{l:'الوثائق',v:docs.length}]))+
  `<section class="panel" data-lgs="margin-top:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span data-lg-click="70" data-x70_0="${p.id}" title="📷 إضافة / تغيير الصورة" data-lgs="cursor:pointer;position:relative">${pAvatar(p).replace('width:34px;height:34px','width:64px;height:64px').replace('font-size:15px','font-size:26px')}<small data-lgs="position:absolute;bottom:-4px;left:-4px;background:var(--card);border-radius:50%;padding:1px 3px;box-shadow:var(--shadow);font-size:12px">📷</small></span><div data-lgs="flex:1;min-width:200px"><h3 data-lgs="margin:0">${esc(p.name)} <span class="pno">#${p.no||""}</span></h3><div class="mut" data-lgs="font-size:13px;margin-top:3px">${esc([p.tag,p.rel,ctry(p.country)].filter(Boolean).join(' · '))}</div>${pxBox('p:'+p.id)}</div><div class="sumlist" data-lgs="min-width:240px"><div><span>📅 تاريخ التسجيل</span><b>${esc(pCreated(p)||'—')}</b></div><div><span>🕒 آخر حركة</span><b>${esc(pLast(p)||'—')}</b></div>${p.phone?`<div><span>📞 التواصل</span><b dir="ltr">${esc(p.phone)}</b></div>`:''}${p.cur?`<div><span>💱 عملة التعامل</span><b>${esc(p.cur)}</b></div>`:''}</div></section>${famNote}${p.note?`<div class="note">${esc(p.note)}</div>`:''}
  <div class="tool"><button class="btn" data-lg-click="71">💸 دفعت له</button><button class="btn" data-lg-click="72">📥 استلمت منه</button><button class="btn sec" data-lg-click="73">📝 قيد عليه</button><button class="btn sec" data-lg-click="74">📝 قيد إله</button>
   <span data-lgs="flex:1"></span>${p.kind==='item'?'':`<button class="btn sec sm" data-lg-click="75" data-x75_0="${p.id}">🪪 اقرأ جواز / هوية</button>`}<button class="btn sec sm" data-lg-click="76" data-x76_0="${p.id}">💬 كشف كنص</button><button class="btn sec sm" data-lg-click="77" data-x77_0="${p.id}">🖨 كشف حساب</button><button class="btn sec sm" data-a="edit" data-t="people" data-id="${p.id}">تعديل</button><button class="btn sec sm" data-lg-click="78" data-x78_0="${p.id}">دمج مع آخر</button><button class="btn red sm" data-a="del" data-t="people" data-id="${p.id}">حذف</button></div>
  ${idLine(p)}<section class="panel"><h3>💰 كشف الحساب</h3>${(()=>{const k=totKp(rows);return k.length?`<div class="sumlist" data-lgs="margin-bottom:10px">${k.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`:''})()}${table(pCols(rows),rows,{tab:'tx'})}</section>
  <section class="panel" data-lgs="margin-top:12px"><h3>🪪 الوثائق <button class="btn sec sm" data-lg-click="79" data-x79_0="${p.id}">+ وثيقة</button></h3>${docs.length?table(docCols(),docs,{tab:'docs'}):'<span class="mut">ما فيه وثائق</span>'}</section>
  ${hbCustPanel(p)}${occSection(p)}${attBoxHTML('people',p.id)}`;
}
A.pEntry=type=>{const p=person(ST.person);if(!p)return;const leg={kind:'party',id:p.id,amt:'',cur:p.cur||'AED'};
  openEntry(null,{type,frm:['t_recv','party_cr','t_pp'].includes(type)?leg:null,to:['t_pay','party_dr'].includes(type)?leg:null})};
A.pText=id=>{const p=person(id),b=partyBals(p),rows=partyStmt(p).slice(-15);
  const txt=`كشف حساب: ${p.name}\nبتاريخ ${today()}\n\n`+rows.map(r=>r.via?`${r.date} | ${r.vn}`:`${r.date} | ${r.t.desc||tyL(r.t.type)}${r.t.to&&r.t.to.via&&r.t.to.id===id?' (سلّمتها لـ '+pName(r.t.to.via)+')':''}${r.t.frm&&r.t.frm.via&&r.t.frm.id===id?' (استلمتها من '+pName(r.t.frm.via)+')':''} | ${r.v>0?'عليك':'لك'} ${fmt(Math.abs(r.v))} ${r.cur}`).join('\n')+(()=>{const k=totKp(rows);return k.length?'\n\n'+k.map(x=>x[0]+': '+x[1]).join('\n'):''})()+`\n\nالرصيد: `+(Object.keys(b).map(c=>`${fmt(Math.abs(b[c]))} ${c} ${b[c]>0?'عليك':'لك'}`).join(' · ')||'صفر');
  UI.res=null;dlg(`<div class="dhd"><h3>💬 كشف حساب كنص</h3><button type="button" class="x" data-lg-click="80" aria-label="إغلاق">✕</button></div><div class="mut" data-lgs="font-size:12.5px">انسخه وابعته بنفسك (واتساب أو غيره). ما بينبعت شي تلقائياً.</div><textarea id="ptx" rows="12" data-lgs="width:100%;margin-top:8px">${esc(txt)}</textarea><div class="dft"><button class="btn" type="button" data-lg-click="81">📋 نسخ</button><button class="btn sec" type="button" data-lg-click="82">إغلاق</button></div>`)};
A.merge=async id=>{const p=person(id);const r=await askForm('دمج «'+p.name+'» مع شخص ثاني',[{k:'target',l:'انقل كل حركاته ووثائقه إلى',t:'select',o:S.people.filter(x=>x.id!==id).sort(byName).map(x=>({v:x.id,l:x.name+(x.country?' – '+ctry(x.country):'')})),req:1}],{ok:'دمج',note:'بعد الدمج بينحذف «'+esc(p.name)+'».'});if(!r)return;
  S.tx.forEach(t=>{[t.to,t.frm].forEach(l=>{if(l&&l.kind==='party'){if(l.id===id)l.id=r.target;if(l.via===id)l.via=r.target;if(l.via&&l.via===l.id)delete l.via}})});S.docs.forEach(d=>{if(d.person===id)d.person=r.target});
  S.people=S.people.filter(x=>x.id!==id);ST.person=r.target;save();render();toast('✓ اندمج')};

const docCols=()=>[{l:'الشخص',f:d=>`<a class="lnk" data-a="person" data-id="${d.person}">${esc((person(d.person)||{}).name||'؟')}</a>`},{l:'الوثيقة',k:'type'},{l:'الدولة',f:d=>esc(ctry(d.country))},
 {l:'الرقم',f:d=>{const n=String(d.num||'');if(!n)return '';return (ST.rev[d.id]?`<span dir="ltr" data-lgs="font-family:monospace">${esc(n)}</span>`:`<span dir="ltr" class="mut">${'•'.repeat(Math.max(n.length-4,3))}${esc(n.slice(-4))}</span>`)+` <a class="lnk" data-lg-click="83" data-x83_0="${d.id}" data-x83_1="${d.id}">${ST.rev[d.id]?'🙈':'👁'}</a>`}},
 {l:'الانتهاء',f:d=>{const n=daysTo(d.exp);return d.exp?`<span class="${n<0?'neg':n<=90?'neg':''}">${esc(d.exp)}${n<0?' (منتهية)':n<=90?' ('+n+' يوم)':''}</span>`:''}},{l:'📎',f:d=>{const n=(d.att||[]).length;return attChip('docs',d.id)+(n?' 📎'+n:'')}}];
R.docs=()=>{
  const cs=['',...Object.keys(cfgS().countries).filter(c=>S.docs.some(d=>d.country===c))];
  let rows=S.docs.filter(d=>(!ST.dc||d.country===ST.dc)&&inC(d.country)&&(!ST.dp||d.person===ST.dp));rows=[...rows].sort((a,b)=>(a.exp||'9999').localeCompare(b.exp||'9999'));
  const soon=rows.filter(d=>{const n=daysTo(d.exp);return n!==null&&n>=0&&n<=90}).length,exp=rows.filter(d=>{const n=daysTo(d.exp);return n!==null&&n<0}).length;
  const fam=S.people.filter(p=>p.tag==='عائلة'||S.docs.some(d=>d.person===p.id)).sort(byName);
  return `<div class="tabs">${cs.map(c=>`<span class="tab ${c===ST.dc?'on':''}" data-a="tab" data-t="dc" data-v="${c}">${c?ctryF(c):'كل الدول'}</span>`).join('')}</div>`+
  sumBox({l:'الوثائق',v:rows.length,s:ST.dp?esc((person(ST.dp)||{}).name||''):'كل الأشخاص'},[{l:'تنتهي خلال 90 يوم',v:soon,c:soon?'neg':''},{l:'منتهية',v:exp,c:exp?'neg':''}],[chipsRow('حسب النوع',sortedPairs(groupSum(rows,d=>d.type,()=>1)))])+
  `<div class="tool"><button class="btn" data-a="add" data-t="docs">+ وثيقة</button><select data-lg-change="84"><option value="">كل الأشخاص</option>${fam.map(p=>`<option value="${p.id}" ${p.id===ST.dp?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button class="btn sec" data-lg-click="85">🧹 مسح</button></div>`+
  table(docCols(),rows,{tab:'docs',extra:d=>(d.att||[]).length?`<button class="btn sec sm" data-lg-click="86" data-x86_0="${d.id}">📎 مرفقات (${d.att.length})</button> `:''})+
  `<div class="note">الأرقام مخفية (آخر 4 بس)، ومحفوظة مشفّرة. اضغط 👁 لعرض الرقم كامل.</div>`;
};
const dataBlob=a=>{const b=a.data.split(',')[1],bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:a.type})};
A.legAtt=id=>{const d=S.docs.find(x=>x.id===id);if(!d)return;UI.res=null;
  dlg(`<div class="dhd"><h3>📎 ${esc(d.type)} – ${esc((person(d.person)||{}).name||'')}</h3><button type="button" class="x" data-lg-click="87" aria-label="إغلاق">✕</button></div>${(d.att||[]).map((a,i)=>`<div data-lgs="display:flex;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)"><span data-lgs="flex:1">${a.type==='application/pdf'?'📄':'🖼'} ${esc(a.name)}</span><button class="btn sm" type="button" data-lg-click="88" data-x88_0="${id}" data-x88_1="${i}">عرض</button><button class="btn sec sm" type="button" data-lg-click="89" data-x89_0="${id}" data-x89_1="${i}">تنزيل</button></div>`).join('')}<div class="dft"><button class="btn sec" type="button" data-lg-click="90">إغلاق</button></div>`)};
A.legView=(id,i)=>{const a=S.docs.find(x=>x.id===id).att[i];const url=URL.createObjectURL(dataBlob(a));UI.res=null;
  dlg(`<div class="dhd"><h3>${esc(a.name)}</h3><button type="button" class="x" data-lg-click="91" data-x91_0="${id}" aria-label="رجوع">✕</button></div>${a.type==='application/pdf'?`<iframe src="${url}" data-lgs="width:100%;height:65vh;border:0"></iframe>`:`<img src="${url}" data-lgs="max-width:100%;border-radius:8px">`}`);$('#lgdlg .mod>div').style.maxWidth='820px'};
A.legDl=(id,i)=>{const a=S.docs.find(x=>x.id===id).att[i],l=document.createElement('a');l.href=URL.createObjectURL(dataBlob(a));l.download=a.name;l.click()};

A.repPerson=(id,f,t)=>{const p=person(id),all=partyStmt(p),rows=all.filter(r=>inR(r.date,f,t)),b=partyBals(p);
  repWin('كشف حساب – '+p.name,[ctry(p.country),perStr(f,t)].filter(Boolean).join(' | '),kp(Object.keys(b).map(c=>['الرصيد بـ '+c,fmt(Math.abs(b[c]))+(b[c]>0?' عليه':' إله')]).concat(totKp(rows),[['عدد الحركات',rows.length]]))+
   rt(pCols(rows,1),rows)+'<div class="sig"><div>توقيع الطرف الثاني: ............</div><div>التوقيع: ............</div></div>')};
function csv(t){const rows=S[t];if(!rows||!rows.length)return;const ks=[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>k!=='id'&&k!=='att');const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+ks.join(',')+'\n'+rows.map(r=>ks.map(k=>q(r[k])).join(',')).join('\n')],{type:'text/csv'}));a.download=t+'_'+today()+'.csv';a.click()}
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
const EVERY={'شهري':1,'كل شهرين':2,'ربع سنوي':3,'نصف سنوي':6,'سنوي':12};
const prop=id=>S.props.find(p=>p.id===id),lease=id=>S.leases.find(l=>l.id===id);
const leaseLabel=l=>{if(!l)return '—';const p=prop(l.prop),t=person(l.tenant);return [p&&p.name,l.unit,t&&t.name].filter(Boolean).join(' · ')};
const leaseActive=l=>l.status!=='منتهي'&&(!l.end||l.end>=today());
A.addAcct=async pre=>{pre=pre||{};const c0=pre.country||ST.ctry||(S.accounts[0]||{}).country||'UAE',cur0=pre.cur||(S.accounts.find(a=>a.country===c0)||{}).cur||'AED';
  const pr=askForm(pre.bank?'🏦 حساب جديد بـ '+pre.bank:'🏦 بنك / صندوق نقدي جديد',[{k:'country',l:'الدولة',t:'select',addL:'countries',o:countryOpts(),v:c0},{k:'bank',l:'البنك أو نقداً',t:'select',addL:'_',req:1,v:pre.bank||'',o:bankOpts(c0)},{k:'name',l:'اسم الحساب (جاري، توفير، بطاقة، صندوق البيت…)',req:1,v:pre.name||''},{k:'kind',l:'النوع',t:'select',o:[{v:'',l:'—'},...ACC_KINDS.map(k=>({v:k,l:k}))],v:pre.kind||''},{k:'last4',l:'آخر 4 أرقام (اختياري)',v:''},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:cfgS().currencies,v:cur0},{k:'open',l:'الرصيد الحالي',t:'number',v:0}],{ok:'إضافة'});
  {const cs=$('#dq_country'),bs=$('#dq_bank');if(cs&&bs){cs.addEventListener('change',()=>{bs.innerHTML=bankOpts(cs.value).map(b=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');const a0=S.accounts.find(a=>a.country===cs.value);if(a0&&$('#dq_cur'))$('#dq_cur').value=a0.cur});
    if(pre.newBank)setTimeout(()=>inlAdd('dq_bank','_'),30)}}
  const r=await pr;if(!r)return null;
  const a={id:uid(),country:r.country,bank:norm(r.bank),name:norm(r.name),kind:r.kind||'',last4:norm(r.last4||'').replace(/\D/g,'').slice(-4),cur:r.cur,open:num(r.open)};S.accounts.push(a);save();toast('✓ انضاف '+accFull(a));return a};
const EVERY_R=['أسبوعي','شهري','كل شهرين','ربع سنوي','نصف سنوي','سنوي'];
function nextDate(ds,every){if(every==='أسبوعي')return addDays(ds,7);const n=EVERY[every]||1,d=new Date(ds+'T00:00:00'),day=d.getDate(),t=new Date(d.getFullYear(),d.getMonth()+n,1),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day,last));return iso(t)}
const recur=id=>S.recur.find(r=>r.id===id);
const occ=id=>S.occ.find(o=>o.id===id);
const OCC_IC={'زواج':'💍','خطوبة':'💍','مولود':'👶','وفاة / عزاء':'🕊','تخرج':'🎓','نجاح':'🎓','مرض / زيارة مريض':'🏥','حج / عمرة':'🕋','سفر / عودة':'✈️','بيت جديد':'🏠','عيد':'🌙'};
const occIc=t=>OCC_IC[t]||'🎉';
function recip(pid){
  const given=S.occ.filter(o=>!o.mine&&o.person===pid&&o.gift&&(+o.gift.amt||o.gift.desc)).map(o=>({o,g:o.gift,v:toAED(+o.gift.amt||0,o.gift.cur||'AED',o.date)}));
  const got=[];S.occ.filter(o=>o.mine).forEach(o=>(o.gifts||[]).filter(g=>g.person===pid).forEach(g=>got.push({o,g,v:toAED(+g.amt||0,g.cur||'AED',o.date)})));
  return{given,got,gv:sum(given,x=>x.v),rv:sum(got,x=>x.v),n:S.occ.filter(o=>o.person===pid||(o.gifts||[]).some(g=>g.person===pid)).length}}
const recipTxt=r=>!r.given.length&&!r.got.length?'<span class="mut">ما فيه سجل واجب سابق</span>':
  `قدّمتله: <b>${r.given.map(x=>(x.g.amt?fmt(x.g.amt)+' '+x.g.cur:'')+(x.g.desc?' '+esc(x.g.desc):'')+' ('+esc(x.o.type)+' '+esc(x.o.date.slice(0,4))+')').join('، ')||'—'}</b><br>قدّملك: <b>${r.got.map(x=>(x.g.amt?fmt(x.g.amt)+' '+x.g.cur:'')+(x.g.desc?' '+esc(x.g.desc):'')+' ('+esc(x.o.type)+' '+esc(x.o.date.slice(0,4))+')').join('، ')||'—'}</b>`;
A.occForm=(id,pre,state)=>{
  const o=state||(id?JSON.parse(JSON.stringify(occ(id))):Object.assign({mine:false,date:today(),type:'زواج',role:'حضرت',gift:{kind:'نقدي',amt:'',cur:'JOD',acct:'',desc:''},gifts:[],country:ST.ctry||''},pre||{}));
  UI.occ=o;UI.occId=id||null;const ppl=[...S.people].filter(p=>p.kind!=='item').sort(byName);
  const pSel=(sel,on)=>`<div data-lgs="display:flex;gap:6px"><select data-lgs="flex:1" ${on}><option value="">— اختر</option>${ppl.map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button type="button" class="btn sec sm" data-lg-click="92">＋ جديد</button></div>`;
  const g=o.gift||{};
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="93"><div role="dialog" aria-modal="true" data-lgs="max-width:640px"><div class="dhd"><h3>${id?'تعديل مناسبة':'🎉 مناسبة جديدة'}</h3><button type="button" class="x" data-lg-click="94" aria-label="إغلاق">✕</button></div>
   <div class="tabs" data-lgs="margin-bottom:8px"><span class="tab ${!o.mine?'on':''}" data-lg-click="95">🤝 مناسبة عند غيري</span><span class="tab ${o.mine?'on':''}" data-lg-click="96">🏡 مناسبتي أنا أو عائلتي</span></div>
   <div class="row2"><div><label for="o_type">نوع المناسبة</label><input id="o_type" list="dl_occT" value="${esc(o.type||'')}"><datalist id="dl_occT">${cfgS().occTypes.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div><label for="o_date">التاريخ</label><input type="date" id="o_date" value="${esc(o.date||today())}"></div></div>
   <div class="row2"><div><label>${o.mine?'صاحب المناسبة (من عائلتك)':'صاحب المناسبة'}</label>${pSel(o.person,'id="o_person" data-lg-change="97"')}</div><div><label for="o_title">الوصف</label><input id="o_title" value="${esc(o.title||'')}" placeholder="${o.mine?'مثلاً: زواج ابني':'مثلاً: زواج ابن فلان'}"></div></div>
   <div class="row2"><div><label for="o_country">البلد</label><select id="o_country"><option value="">—</option>${countryOpts().map(c=>`<option value="${c.v}" ${c.v===o.country?'selected':''}>${esc(c.l)}</option>`).join('')}</select></div><div><label for="o_place">المكان</label><input id="o_place" value="${esc(o.place||'')}"></div></div>
   <div id="o_hint" class="note" data-lgs="margin-top:10px"></div>
   ${o.mine?`<section class="panel" data-lgs="margin-top:10px;padding:10px 12px"><b>🎁 اللي قدّموا (الواجب اللي وصلك)</b><div id="o_gifts"></div><button type="button" class="btn sec sm" data-lgs="margin-top:6px" data-lg-click="98">+ إضافة شخص</button></section>`
   :`<section class="panel" data-lgs="margin-top:10px;padding:10px 12px"><b>🎁 واجبي</b><div class="row2"><div><label for="o_role">مشاركتي</label><input id="o_role" list="dl_occR" value="${esc(o.role||'')}"><datalist id="dl_occR">${cfgS().occRoles.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div><label for="o_gk">نوع الواجب</label><select id="o_gk">${['نقدي','هدية','ذهب','بدون'].map(x=>`<option ${x===g.kind?'selected':''}>${x}</option>`).join('')}</select></div></div>
     <div class="row3"><input type="number" step="any" id="o_ga" value="${g.amt??''}" placeholder="المبلغ / القيمة"><select id="o_gc">${cfgS().currencies.map(c=>`<option ${c===(g.cur||'JOD')?'selected':''}>${c}</option>`).join('')}</select><input id="o_gd" value="${esc(g.desc||'')}" placeholder="وصف الهدية (اختياري)"></div>
     <label for="o_gacct">انخصم من حساب؟</label><select id="o_gacct"><option value="">— لا (نقدي من جيبي / بدون تسجيل بالبنك)</option>${accSorted().map(a=>`<option value="${a.id}" ${a.id===g.acct?'selected':''}>${esc(accFull(a))}</option>`).join('')}</select>
     <div class="mut" data-lgs="font-size:12px;margin-top:4px">إذا اخترت حساب، بينسجّل مصروف "واجبات ومناسبات" وبينخصم من الحساب، ومربوط بالمناسبة.</div></section>`}
   <label for="o_note">ملاحظات</label><input id="o_note" value="${esc(o.note||'')}">
   <div class="err" id="ferr"></div>
   <div class="dft" id="fft"><button class="btn" id="fsave" type="button" data-lg-click="99">حفظ</button><button class="btn sec" type="button" data-lg-click="100">إلغاء</button>${id?`<span class="sp"></span><button class="btn red sm" type="button" data-lg-click="101" data-x101_0="${id}">حذف</button>`:''}</div></div></div>`;
  UI.fd=false;$('#lgmodal .mod>div').addEventListener('input',()=>{UI.fd=true});A.occHint();if(o.mine)A.occGifts();
};
A.occKeep=()=>{const o=UI.occ;if(!o||!$('#o_type'))return;o.type=$('#o_type').value;o.date=$('#o_date').value;o.person=$('#o_person').value;o.title=$('#o_title').value;o.country=$('#o_country').value;o.place=$('#o_place').value;o.note=$('#o_note').value;
  if(!o.mine&&$('#o_role')){o.role=$('#o_role').value;o.gift={kind:$('#o_gk').value,amt:$('#o_ga').value,cur:$('#o_gc').value,desc:$('#o_gd').value,acct:$('#o_gacct').value}}
  if(o.mine&&$('#o_gifts'))document.querySelectorAll('#o_gifts [data-gi]').forEach(r=>{const i=+r.dataset.gi,g=o.gifts[i];g.person=r.querySelector('select').value;g.amt=r.querySelector('[data-k=amt]').value;g.cur=r.querySelector('[data-k=cur]').value;g.desc=r.querySelector('[data-k=desc]').value})};
A.occRe=()=>{A.occKeep();A.occForm(UI.occId,null,UI.occ)};
A.occHint=()=>{const h=$('#o_hint');if(!h)return;const pid=$('#o_person')&&$('#o_person').value;if(!pid){h.innerHTML='اختر صاحب المناسبة وبيطلعلك سجل الواجب بينكم.';return}const p=person(pid),r=recip(pid);
  h.innerHTML=`📖 <b>سجل الواجب مع ${esc(p.name)}</b>${p.rel?' ('+esc(p.rel)+')':''}:<br>${recipTxt(r)}${r.given.length||r.got.length?`<br><span class="mut">المجموع: قدّمت ${fmt(r.gv,0)} د · وصلك ${fmt(r.rv,0)} د</span>`:''}`};
A.occGifts=()=>{const o=UI.occ,box=$('#o_gifts');if(!box)return;o.gifts=o.gifts||[];const ppl=[...S.people].filter(p=>p.kind!=='item').sort(byName);
  box.innerHTML=o.gifts.map((g,i)=>`<div data-gi="${i}" data-lgs="display:grid;grid-template-columns:1.4fr .8fr .7fr 1.2fr auto;gap:6px;margin-top:6px"><select aria-label="الشخص"><option value="">— الشخص</option>${ppl.map(p=>`<option value="${p.id}" ${p.id===g.person?'selected':''}>${esc(p.name)}</option>`).join('')}</select><input data-k="amt" type="number" step="any" value="${g.amt??''}" placeholder="المبلغ"><select data-k="cur">${cfgS().currencies.map(c=>`<option ${c===(g.cur||'JOD')?'selected':''}>${c}</option>`).join('')}</select><input data-k="desc" value="${esc(g.desc||'')}" placeholder="هدية / ملاحظة"><button type="button" class="btn red sm" data-lg-click="102" data-x102_0="${i}" aria-label="حذف">✕</button></div>`).join('')||'<div class="mut" data-lgs="font-size:12.5px;margin-top:6px">ما في حدا لسا</div>'};
A.occAddGift=()=>{A.occKeep();UI.occ.gifts.push({person:'',amt:'',cur:'JOD',desc:''});A.occGifts()};
A.occSave=()=>{A.occKeep();const o=UI.occ,E2=m=>$('#ferr').textContent=m;
  if(!o.type)return E2('اكتب نوع المناسبة');if(!o.date)return E2('التاريخ مطلوب');if(!o.mine&&!o.person)return E2('اختر صاحب المناسبة');
  learn('occTypes',o.type);if(!o.mine&&o.role)learn('occRoles',o.role);
  if(o.mine){o.gifts=(o.gifts||[]).filter(g=>g.person&&(+g.amt||g.desc));o.gift=null}else{o.gifts=[];if(o.gift.kind==='بدون'){o.gift.amt='';o.gift.acct=''}}
  const snap=JSON.stringify(S),id=UI.occId||uid();o.id=id;
  const i=S.occ.findIndex(x=>x.id===id);if(i>=0)S.occ[i]=o;else S.occ.push(o);
  /* المصروف المربوط بالحساب */
  S.tx=S.tx.filter(t=>t.occ!==id);
  if(!o.mine&&o.gift&&o.gift.acct&&+o.gift.amt){const a=acct(o.gift.acct);if(a){const amt=Math.round(conv(+o.gift.amt,o.gift.cur,a.cur,o.date)*100)/100;const p=person(o.person);
    S.tx.push({id:uid(),occ:id,date:o.date,type:'exp',desc:`واجب ${o.type}${p?' – '+p.name:''}${o.title?' ('+o.title+')':''}`,frm:{kind:'acct',id:a.id,amt,cur:a.cur},cat:'واجبات ومناسبات',fee:0,note:'',aed:Math.round(toAED(amt,a.cur,o.date)*100)/100});learn('cats','واجبات ومناسبات')}}
  closeM(true);save();render();toast('✓ انحفظت المناسبة',()=>{S=JSON.parse(snap);save();render()})};
function occSection(p){const r=recip(p.id),list=byDate(S.occ.filter(o=>o.person===p.id||(o.gifts||[]).some(g=>g.person===p.id)));
  return `<section class="panel" data-lgs="margin-top:12px"><h3>🎉 المناسبات والواجب <button class="btn sec sm" data-lg-click="103" data-x103_0="${p.id}" data-x103_1="${p.country||''}">+ مناسبة</button></h3>
  ${list.length?`<div class="sumlist"><div><span>قدّمتله</span><b>${fmt(r.gv,0)} د</b></div><div><span>قدّملك</span><b class="pos">${fmt(r.rv,0)} د</b></div></div><div class="feed" data-lgs="margin-top:6px">${list.map(o=>{const mine=o.mine,g=mine?(o.gifts||[]).find(x=>x.person===p.id):o.gift;return `<div class="fi" data-lgs="cursor:pointer" data-lg-click="104" data-x104_0="${o.id}"><i>${occIc(o.type)}</i><div>${esc(o.title||o.type)}<small>${esc(o.date)} · ${mine?'مناسبتي – هو قدّم':'مناسبته – أنا قدّمت'}</small></div><b class="${mine?'pos':''}">${g&&+g.amt?fmt(g.amt)+' '+esc(g.cur||''):g&&g.desc?esc(g.desc):'—'}</b></div>`}).join('')}</div>`:'<span class="mut">ما فيه مناسبات مسجّلة معه</span>'}</section>`}

const LK=()=>{S.links=Object.assign({hababil:null,quick:[{name:'الحبايل (Jourish Home)',url:'https://latayfeh.github.io/jourish/'}]},S.links||{});return S.links};
async function dbxGetJson(path){const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+await dbxToken(),'Dropbox-API-Arg':apiArg({path})}});if(r.status===409)return null;if(!r.ok)throw new Error('download '+r.status);return JSON.parse(await r.text())}
async function hbLoad(raw){const f=await dbxGetJson('/Jourish_Home.data');if(!f)throw new Error('nofile');const k=await importDek(raw);return JSON.parse(td.decode(await aesDec(k,f.d)))}
function hbSum(H){const s=(a,f)=>sum(a||[],f),exp=s(H.expenses,e=>e.amt),land=s(H.land,e=>e.amt);
  const ven=(H.vendors||[]).map(v=>({n:v.name,r:s((H.vledger||[]).filter(l=>l.vendor===v.id),l=>(+l.owed||0)-(+l.paid||0))})).filter(v=>Math.abs(v.r)>0.5).sort((a,b)=>b.r-a.r);
  const cust={};(H.custody||[]).forEach(c=>{cust[c.custodian]=(cust[c.custodian]||0)+(c.type==='in'?c.amt:-c.amt)});
  const rp=s(H.rentPays,p=>p.amt),act=(H.rent||[]).filter(r=>r.status!=='منهي'),rd=Math.max(0,s(act,r=>r.rent)-s((H.rentPays||[]).filter(p=>act.some(t=>t.id===p.tenant)),p=>p.amt));
  const lastD=[...(H.expenses||[])].map(e=>e.date).filter(Boolean).sort().pop()||'';
  return{exp,land,ven,vr:s(ven,v=>v.r),cust,rp,rd,n:(H.expenses||[]).length,lastD,at:new Date().toISOString().slice(0,16).replace('T',' ')}}
A.hbLink=async()=>{if(MODE!=='dbx')return info('ربط الحبايل بيشتغل لما البرنامج مفتوح من Dropbox (الرابط على الإنترنت).');
  const r=await askForm('ربط ملخص الحبايل',[{k:'pw',l:'باسورد Jourish Home (الحبايل)',t:'password',req:1}],{ok:'ربط',note:'بنقرأ ملف الحبايل من Dropbox للعرض بس، وما بنعدّل فيه شي. مفتاحه بينحفظ مشفّر داخل ملفك الشخصي حتى ما نسألك كل مرة.',
    check:async v=>{try{const f=await dbxGetJson('/Jourish_Home.data');if(!f)return 'ما لقينا ملف الحبايل على Dropbox';UI.hbRaw=await unwrap(v.pw,f.pw);return null}catch(e){return 'الباسورد خطأ أو ما في إنترنت'}}});
  if(!r||!UI.hbRaw)return;LK().hababil={key:b64(UI.hbRaw),sum:null};UI.hbRaw=null;save();A.hbRefresh()};
A.hbRefresh=async()=>{const h=LK().hababil;if(!h||!h.key)return;toast('جاري تحميل ملخص الحبايل…');
  try{const H=await hbLoad(ub64(h.key));h.sum=hbSum(H);h.names=hbNamesOf(H);save();render();toast('✓ تحدّث ملخص الحبايل')}catch(e){toast(e.message==='nofile'?'ما لقينا ملف الحبايل':'ما قدرنا نقرأ الحبايل (إنترنت أو تغيّر الباسورد؟)',null,1)}};
const members=()=>S.people.filter(p=>p.fam).sort((a,b)=>(a.order||99)-(b.order||99)||byName(a,b));
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
A.addPerson=async selId=>{
  const r=await askForm('➕ إضافة اسم جديد',[{k:'name',l:'الاسم',req:1},{k:'country',l:'البلد',t:'select',addL:'countries',o:[{v:'',l:'—'},...countryOpts()],v:ST.ctry||''},{k:'tag',l:'التصنيف',t:'select',addL:'tags',o:cfgS().tags,v:'متعامل'}],{ok:'إضافة'});
  if(!r)return;const px=await pxQuick(r.name);if(!px)return;const fin=p=>{const sel=$('#'+selId);if(sel&&sel.options){if(![...sel.options].some(o=>o.value===p.id)){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;sel.appendChild(o)}sel.value=p.id;sel.dispatchEvent(new Event('change',{bubbles:true}))}return p};
  if(px.p){toast('✓ اخترنا '+px.p.name+' الموجود');return fin(px.p)}
  const p={id:uid(),name:norm(r.name),tag:r.tag,rel:'',country:r.country,cur:'AED',phone:'',note:'',created:today()};S.people.push(p);px.after(p);save();fin(p);
  toast('✓ انضاف '+p.name);return p};
const HB_NAME='🏗 مشروع الحبايل';
const hbParty=()=>{let p=S.people.find(x=>x.kind==='item'&&x.name===HB_NAME);if(!p){p={id:uid(),name:HB_NAME,tag:'بند / مشروع',kind:'item',country:'Palestine',cur:'ILS',created:today(),note:'الفلوس اللي حطّيتها بالبناية من حساباتي'};S.people.push(p)}return p};
const hbNames=()=>((LK().hababil||{}).names)||{cust:[],ven:[],acc:[]};
function hbNamesOf(H){return{cust:((H.settings||{}).custodians)||[],ven:(H.vendors||[]).map(v=>({id:v.id,name:v.name})),acc:(((H.settings||{}).accounts)||[]).map(a=>({id:a.id,name:a.name,cur:a.cur}))}}
const hbTargets=()=>{const n=hbNames();return[...n.cust.map(c=>({v:'cust:'+c,l:'🤝 عهدة: '+c,name:c})),...n.ven.map(v=>({v:'ven:'+v.id,l:'👷 معلم / مورّد: '+v.name,name:v.name})),...n.acc.map(a=>({v:'acc:'+a.id,l:'🏛 حساب الحبايل: '+a.name+' ('+a.cur+')',name:a.name}))]};
const hbMatch=pid=>{const p=person(pid);if(!p||!(LK().hababil&&LK().hababil.key))return null;const k=nz(p.name);return hbTargets().find(t=>nz(t.name)===k)||null};
async function hbOpen(){const h=LK().hababil;if(!h||!h.key)throw new Error('nolink');
  const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+await dbxToken(),'Dropbox-API-Arg':apiArg({path:'/Jourish_Home.data'})}});
  if(!r.ok)throw new Error('download');const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}'),F=JSON.parse(await r.text()),key=await importDek(ub64(h.key));
  const H=JSON.parse(td.decode(await aesDec(key,F.d)));if(!Array.isArray(H.expenses))throw new Error('badfile');return{F,rev:meta.rev,key,H}}
async function hbSave(o){o.F.d=await aesEnc(o.key,te.encode(JSON.stringify(o.H)));
  const r=await fetch('https://content.dropboxapi.com/2/files/upload',{method:'POST',headers:{Authorization:'Bearer '+await dbxToken(),'Content-Type':'application/octet-stream','Dropbox-API-Arg':apiArg({path:'/Jourish_Home.data',mode:{'.tag':'update',update:o.rev},autorename:false,mute:true})},body:JSON.stringify(o.F)});
  if(r.status===409){const e=new Error('conflict');e.conflict=1;throw e}if(!r.ok)throw new Error('upload '+r.status)}
function hbApply(H,tk,a,amt,date,desc,ref,cat){
  const hr=(H.settings&&H.settings.rates)||{},rate=a.cur==='ILS'?1:(+hr[a.cur]||rateAED(a.cur,date)/rateAED('ILS',date)),ils=Math.round(amt*rate*100)/100,ph=(H.settings&&H.settings.activePhase)||'p1';
  const src='حسابي الشخصي',from=src+' – '+accLabel(a),i=tk.indexOf(':'),kind=tk.slice(0,i),id=tk.slice(i+1);
  if(kind==='cust'){(H.custody=H.custody||[]).push({id:uid(),lifeRef:ref,custodian:id,type:'in',date,desc,amt:ils,cur:a.cur,rate,orig:amt,from,to:'',src:'',cat:'',phase:ph});return{ils,label:'عهدة '+id}}
  if(kind==='ven'){const v=(H.vendors||[]).find(x=>x.id===id),L='pay'+uid();
    (H.expenses=H.expenses||[]).push({id:uid(),lifeRef:ref,link:L,srcKey:'src:'+src,date,desc,amt:ils,cur:a.cur,rate,orig:amt,src,cat:cat||(v&&v.cat)||'',phase:ph,note:from});
    (H.vledger=H.vledger||[]).push({id:uid(),lifeRef:ref,link:L,vendor:id,date,desc,owed:0,paid:ils,src,phase:ph});return{ils,label:'المعلم '+(v?v.name:'')}}
  if(kind==='acc'){const ac=(((H.settings||{}).accounts)||[]).find(x=>x.id===id)||{},inA=ac.cur===a.cur?amt:Math.round(ils/(ac.cur==='ILS'?1:(+hr[ac.cur]||1))*100)/100;
    (H.bank=H.bank||[]).push({id:uid(),lifeRef:ref,acc:id,type:'in',date,amt:inA,party:from,desc,ref:'',note:''});return{ils,label:'حساب '+(ac.name||'')}}
  throw new Error('target')}
const hbRemove=(H,ref)=>{['custody','expenses','vledger','bank'].forEach(k=>{if(Array.isArray(H[k]))H[k]=H[k].filter(x=>x.lifeRef!==ref)})};
async function hbPush(tk,a,amt,date,desc,cat){const o=await hbOpen(),ref='lf'+uid(),r=hbApply(o.H,tk,a,amt,date,desc,ref,cat);await hbSave(o);LK().hababil.sum=hbSum(o.H);LK().hababil.names=hbNamesOf(o.H);return{ref,...r}}
const hbErr=e=>e.message==='nolink'?'الحبايل مش مربوط. اربطه من صفحة "مشاريعي".':e.conflict?'الحبايل انعدّل من جهاز ثاني هاللحظة. جرّب كمان مرة.':e.message==='badfile'?'ملف الحبايل مش سليم، افتحه وتأكد منه.':'ما قدرنا نوصل للحبايل (إنترنت أو تغيّر الباسورد؟)';
A.hbSend=async pre=>{
  if(MODE!=='dbx')return info('التحويل للحبايل بيشتغل من الرابط على الإنترنت (مع Dropbox).');
  if(!(LK().hababil&&LK().hababil.key))return A.hbLink();
  if(!hbTargets().length){try{const o=await hbOpen();LK().hababil.names=hbNamesOf(o.H);LK().hababil.sum=hbSum(o.H);save()}catch(e){return toast(hbErr(e),null,1)}}
  const r=await askForm('🏗 دفعة / تحويل للحبايل',[{k:'acct',l:'من حسابي (أي بنك بأي بلد)',t:'select',o:accSorted().map(a=>({v:a.id,l:accFull(a)})),req:1,v:(pre&&pre.acct)||''},{k:'tk',l:'لمين بالبناية',t:'select',o:hbTargets(),req:1,v:(pre&&pre.tk)||''},{k:'amt',l:'المبلغ (بعملة الحساب)',t:'number',req:1},{k:'date',l:'التاريخ',t:'date',v:today(),req:1},{k:'cat',l:'نوع الصرف (للمعلمين، اختياري)',v:''},{k:'desc',l:'البيان',v:''}],
    {ok:'سجّل بالبرنامجين',note:'بينخصم من حسابك هون (على "مشروع الحبايل")، وبينسجّل بالحبايل عند الطرف اللي اخترته: استلام بالعهدة، أو دفعة بحساب المعلم، أو إيداع بحساب البناية.',check:v=>num(v.amt)>0?null:'اكتب المبلغ'});
  if(!r)return;const a=acct(r.acct),amt=num(r.amt),tgt=hbTargets().find(x=>x.v===r.tk),desc=r.desc||('دفعة من '+accFull(a)+' ← '+(tgt?tgt.name:''));
  let res;toast('جاري التسجيل بالحبايل…');try{res=await hbPush(r.tk,a,amt,r.date,desc,norm(r.cat))}catch(e){return toast(hbErr(e)+' ما انسجّل شي.',null,1)}
  const p=hbParty(),t={id:uid(),hb:{ref:res.ref,tk:r.tk,label:res.label},date:r.date,type:'t_pay',desc:desc,frm:{kind:'acct',id:a.id,amt,cur:a.cur},to:{kind:'party',id:p.id,amt,cur:a.cur},rate:1,fee:0,cat:'',note:''};
  t.aed=Math.round(toAED(amt,a.cur,r.date)*100)/100;S.tx.push(t);save();render();toast(`✓ ${fmt(amt)} ${a.cur} من ${accLabel(a)} ← ${res.label} بالحبايل (${fmt(res.ils)} ₪)`)};
A.hbUndoTx=async tid=>{const t=S.tx.find(x=>x.id===tid);if(!t||!t.hb)return;
  if(!(await ask('حذف هالدفعة من هون ومن الحبايل ('+(t.hb.label||t.hb.cust||'')+')؟',{title:'حذف دفعة مربوطة',ok:'حذف من الاثنين',danger:true})))return;
  try{const o=await hbOpen();hbRemove(o.H,t.hb.ref);await hbSave(o);LK().hababil.sum=hbSum(o.H)}catch(e){return toast(hbErr(e)+' ما انحذف شي.',null,1)}
  S.tx=S.tx.filter(x=>x.id!==tid);save();render();toast('انحذفت من البرنامجين')};

const AM_TAG='أمانة / عهدة';
const isAm=p=>!!p&&p.tag===AM_TAG;
A.newAmana=async selId=>{const r=await askForm('💼 أمانة / عهدة جديدة',[{k:'name',l:'اسم الأمانة',req:1,ph:'مثلاً: مصروف يوسف الشهري، أمانة سعيد…'},{k:'country',l:'الدولة (وين العهدة)',t:'select',req:1,o:[{v:'',l:'— اختار الدولة'},...Object.keys(cfgS().countries||{}).map(v=>({v,l:ctry(v)}))],v:''},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:cfgS().currencies,v:'JOD'},{k:'note',l:'شو قصتها؟ (اختياري)',ph:'مثلاً: الإخوة بيدفعوا وأنا بسلّم يوسف كل شهر'}],{ok:'إضافة'});if(!r)return null;
  const p={id:uid(),name:norm(r.name),tag:AM_TAG,rel:'',country:r.country||'',cur:r.cur,phone:'',note:r.note||'',created:today()};S.people.push(p);if(!cfgS().tags.includes(AM_TAG))cfgS().tags.push(AM_TAG);save();
  const sel=selId&&$('#'+selId);if(sel){const o=document.createElement('option');o.value=p.id;o.textContent='💼 '+p.name;const g=sel.querySelector('optgroup[data-am]')||sel;g.appendChild(o);sel.value=p.id;sel.dispatchEvent(new Event('change',{bubbles:true}))}else render();
  toast('✓ انضافت الأمانة: '+p.name);return p};
const TRIPS=()=>(S.trips=S.trips||[]);
const trip=id=>TRIPS().find(t=>t.id===id);
const CARS=()=>(S.cars=S.cars||[]);
const car=id=>CARS().find(c=>c.id===id);
const CAR_CATS=['جمارك وتخليص','شحن','صيانة وتصليح','قطع غيار','تأمين وترخيص','بنزين','مخالفات','غسيل وتنظيف','متفرقات'];
const carCats=()=>{const c=cfgS();if(!Array.isArray(c.carCats))c.carCats=CAR_CATS.slice();return c.carCats};
function carRows(c){const R=[],cur=c.cur||'AED';
  (c.items||[]).forEach(i=>R.push({k:'item',id:i.id,date:i.date,cat:i.cat,desc:i.desc,amt:+i.amt,cur:i.cur||cur,aed:toAED(+i.amt,i.cur||cur,i.date||c.buyDate),src:i.by||'قيد (بدون حساب)'}));
  S.tx.filter(t=>t.car===c.id&&t.type==='exp').forEach(t=>R.push({k:'tx',id:t.id,date:t.date,cat:t.cat||'متفرقات',desc:t.desc,amt:+t.frm.amt,cur:t.frm.cur,aed:+t.aed||toAED(+t.frm.amt,t.frm.cur,t.date),src:accLabel(acct(t.frm.id))}));
  return R.sort((a,b)=>(a.date||'').localeCompare(b.date||''))}
const CAR_F=[{k:'name',l:'اسم السيارة',t:'text',req:1},{k:'model',l:'الموديل / النوع',t:'text'},{k:'year',l:'سنة الصنع',t:'number'},{k:'plate',l:'رقم اللوحة',t:'text'},{k:'country',l:'البلد',t:'select',addL:'countries',o:()=>[{v:'',l:'—'},...countryOpts()]},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:curOpts},
  {k:'buyDate',l:'تاريخ الشراء',t:'date'},{k:'buyPrice',l:'سعر الشراء',t:'number'},{k:'seller',l:'اشتريتها من',t:'text',more:1},{k:'saleDate',l:'تاريخ البيع (إذا انباعت)',t:'date'},{k:'salePrice',l:'سعر البيع',t:'number'},{k:'buyer',l:'بعتها لـ',t:'text',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}];
A.carDel=async id=>{const c=car(id);if(!(await ask(`حذف السيارة «${c.name}» مع ${(c.items||[]).length} مصروف؟ المصاريف من البنك بتضل بالسجل.`,{title:'حذف سيارة',ok:'حذف',danger:true})))return;
  const snap=JSON.stringify(c),lk=S.tx.filter(t=>t.car===id).map(t=>t.id);S.cars=CARS().filter(x=>x.id!==id);S.tx.forEach(t=>{if(t.car===id)delete t.car});ST.car=null;save();render();toast('انحذفت',()=>{CARS().push(JSON.parse(snap));S.tx.forEach(t=>{if(lk.includes(t.id))t.car=id});save();render()})};
A.carItem=async(cid,iid)=>{const c=car(cid),it=iid?(c.items||[]).find(x=>x.id===iid):null,last=(c.items||[]).slice(-1)[0]||{};
  const r=await askForm(it?'✏️ تعديل مصروف':'＋ مصروف لـ '+c.name,[{k:'date',l:'التاريخ',t:'date',v:it?it.date:today(),req:1},{k:'cat',l:'البند',t:'select',addL:'carCats',o:carCats(),v:it?it.cat:(last.cat||carCats()[0])},{k:'desc',l:'البيان',v:it?it.desc:''},{k:'amt',l:'المبلغ',t:'number',v:it?it.amt:'',req:1},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:cfgS().currencies,v:it?it.cur:(c.cur||'AED')},{k:'by',l:'ملاحظة / مين دفع',v:it?it.by||'':''}],
    {ok:it?'حفظ':'إضافة',note:it?`<button type="button" class="btn red sm" data-lg-click="105" data-x105_0="${cid}" data-x105_1="${iid}">حذف</button>`:'قيد <b>ما بيأثر على البنوك</b>. للدفع من البنك استعمل «＋ مصروف من حساب».',check:v=>num(v.amt)>0?null:'اكتب المبلغ'});
  if(!r)return;const o={date:r.date,cat:r.cat,desc:r.desc,amt:num(r.amt),cur:r.cur,by:r.by};c.items=c.items||[];if(it)Object.assign(it,o);else c.items.push({id:uid(),...o});save();render();toast(it?'✓ تعدّل':'✓ انضاف')};
A.carItemDel=(cid,iid)=>{const c=car(cid),i=c.items.findIndex(x=>x.id===iid);if(i<0)return;const [row]=c.items.splice(i,1);save();render();toast('انحذف',()=>{c.items.splice(i,0,row);save();render()})};
A.carTx=cid=>{openEntry(null,{type:'exp',car:cid});UI.ent.car=cid;setTimeout(()=>{if($('#e_car'))$('#e_car').value=cid},0)};
A.repCar=cid=>{const c=car(cid),s=carSum(c),cats=Object.keys(s.byCat);
  repWin('كشف سيارة – '+c.name,[c.model,c.year,ctry(c.country)].filter(Boolean).join(' | '),
   kp([['سعر الشراء',fmt(s.buy)],['المصاريف',fmt(s.exp)],['التكلفة الكاملة',fmt(s.tot)]].concat(s.sold?[['سعر البيع',fmt(s.sale)]]:[],[['صافي التكلفة',fmt(s.net)],['مدة الملكية',s.yrs?fmt(s.yrs,1)+' سنة':'—']]))+
   '<h3>📊 حسب البند</h3>'+rt([{l:'البند',k:'c'},{l:'بالدرهم',n:1,f:x=>fmt(x.v)}],cats.map(k=>({c:k,v:s.byCat[k]})))+
   '<h3>🧾 المصاريف</h3>'+rt([{l:'التاريخ',k:'date'},{l:'البند',k:'cat'},{l:'البيان',k:'desc'},{l:'المبلغ',n:1,f:r=>fmt(r.amt)+' '+r.cur},{l:'الدفع',k:'src'}],s.R))};
const FLAGS={JO:'<rect width="18" height="4" fill="#000"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#007a3d"/><path d="M0 0L8 6 0 12z" fill="#ce1126"/><circle cx="3" cy="6" r=".9" fill="#fff"/>',
 PS:'<rect width="18" height="4" fill="#000"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#007a3d"/><path d="M0 0L7 6 0 12z" fill="#ce1126"/>',
 AE:'<rect width="18" height="4" fill="#00732f"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#000"/><rect width="5" height="12" fill="#ff0000"/>',
 KW:'<rect width="18" height="4" fill="#007a3d"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#ce1126"/><path d="M0 0L5 4V8L0 12z" fill="#000"/>',
 US:'<rect width="18" height="12" fill="#b22234"/><path d="M0 1.4h18M0 3.2h18M0 5h18M0 6.8h18M0 8.6h18M0 10.4h18" stroke="#fff" stroke-width=".9"/><rect width="8" height="6.4" fill="#3c3b6e"/>',
 SA:'<rect width="18" height="12" fill="#006c35"/><rect x="4" y="7.5" width="10" height="1" fill="#fff"/><rect x="5" y="4" width="8" height="2" rx="1" fill="#fff" opacity=".9"/>',
 TR:'<rect width="18" height="12" fill="#e30a17"/><circle cx="7" cy="6" r="3" fill="#fff"/><circle cx="7.8" cy="6" r="2.4" fill="#e30a17"/>',
 EG:'<rect width="18" height="4" fill="#ce1126"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#000"/>'};
const FLAG_KEY=c=>{c=(c||'')+'';if(/^jo|أرد|الأردن/i.test(c))return'JO';if(/^pal|فلسط/i.test(c))return'PS';if(/^uae|إمار|امارات|الإمارات/i.test(c))return'AE';if(/^kuw|كويت/i.test(c))return'KW';if(/^usa|^us$|أمريك|امريك/i.test(c))return'US';if(/^sau|^ksa|سعود/i.test(c))return'SA';if(/^tur|ترك/i.test(c))return'TR';if(/^egy|مصر/i.test(c))return'EG';return''};
const flag=c=>{const k=FLAG_KEY(c);return k?`<svg class="flag" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">${FLAGS[k]}</svg>`:''};
const ctryF=c=>c?flag(c)+' '+esc(ctry(c)):'';
function pickPhoto(max,cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(f)};i.click()}
function photoAsk(title,chg,del){UI.res=null;dlg(`<div class="dhd"><h3>${esc(title)}</h3><button type="button" class="x" data-lg-click="106" aria-label="إغلاق">✕</button></div><div class="dft"><button type="button" class="btn" id="phc">📷 تغيير الصورة</button><button type="button" class="btn red" id="phd">🗑 شيل الصورة</button><button type="button" class="btn sec" data-lg-click="107">إلغاء</button></div>`);$('#phc').onclick=()=>{dlgClose();chg()};$('#phd').onclick=()=>{dlgClose();del()}}
A.pPhoto=id=>{const p=person(id);if(!p)return;const set=u=>{p.photo=u;save();render();toast(u?'✓ انحفظت الصورة':'انشالت الصورة')};if(p.photo)photoAsk('📷 صورة '+p.name,()=>pickPhoto(256,set),()=>set(''));else pickPhoto(256,set)};
const CAR_STAT=['قيد الاستخدام','موقوفة / مركونة','انباعت'];
const CAR_CLS=['سيدان','SUV / دفع رباعي','بيك أب','فان / باص','هاتشباك','كوبيه / رياضية','دراجة نارية','شاحنة','أخرى'];
const carSold=c=>c.status==='انباعت'||!!(+c.salePrice||c.saleDate);
const carStat=c=>carSold(c)?'انباعت':(c.status||'قيد الاستخدام');
const carStatB=c=>{const s=carStat(c);return s==='انباعت'?'<span class="cst sold">⚪ انباعت</span>':/موقوفة/.test(s)?'<span class="cst stop">🟡 موقوفة</span>':'<span class="cst on">🟢 قيد الاستخدام</span>'};
const carRen=c=>[['reg','📄 الترخيص / الملكية',c.regExp],['ins','🛡 التأمين'+(c.insCo?' – '+c.insCo:''),c.insExp],['park','🅿️ المواقف'+(c.parkName?' – '+c.parkName:''),c.parkExp],['oth',(c.otherName?'🔖 '+c.otherName:'🔖 تجديد آخر'),c.otherExp]].filter(x=>x[2]).map(x=>({k:x[0],l:x[1],d:x[2],n:daysTo(x[2])}));
const renChip=r=>{const cl=r.n<0?'bad':r.n<=7?'bad':r.n<=30?'warn':'ok',t=r.n<0?'منتهي من '+(-r.n)+' يوم':r.n===0?'اليوم':'بعد '+r.n+' يوم';return `<span class="ren ${cl}"><b>${r.l}</b><small>${esc(r.d)} · ${t}</small></span>`};
function carSum(c){const R=carRows(c),cur=c.cur||'AED',buy=toAED(+c.buyPrice||0,cur,c.buyDate),sale=toAED(+c.salePrice||0,cur,c.saleDate||today()),exp=sum(R,r=>r.aed),byCat={};
  R.forEach(r=>{byCat[r.cat||'متفرقات']=(byCat[r.cat||'متفرقات']||0)+r.aed});const sold=carSold(c),tot=buy+exp,net=tot-sale,end=c.saleDate||today(),yrs=c.buyDate&&!(sold&&!c.saleDate)?Math.max(1/12,(new Date(end)-new Date(c.buyDate))/(365.25*864e5)):0;
  return{R,buy,exp,tot,sale,net,byCat,yrs,perYear:yrs?net/yrs:0,sold}}
const carPic=(c,big)=>c.photo?`<img class="cpic ${big?'big':''}" src="${c.photo}" alt="${esc(c.name)}">`:`<div class="cpic ph ${big?'big':''}"><span>${/دراجة/.test(c.cls||'')?'🏍':/بيك|شاحنة/.test(c.cls||'')?'🛻':/فان|باص/.test(c.cls||'')?'🚐':/SUV/.test(c.cls||'')?'🚙':'🚗'}</span></div>`;
R.cars=()=>{if(ST.car&&car(ST.car))return carPage(car(ST.car));ST.car=null;
  const ord={'قيد الاستخدام':0,'موقوفة / مركونة':1,'انباعت':2},L=CARS().slice().sort((a,b)=>(ord[carStat(a)]??3)-(ord[carStat(b)]??3)||(b.buyDate||'').localeCompare(a.buyDate||'')),mine=L.filter(c=>!carSold(c));
  const soon=mine.flatMap(c=>carRen(c).filter(r=>r.n<=30).map(r=>({c,r})));
  const card=c=>{const s=carSum(c),R=carRen(c);return `<article class="ccard ${carSold(c)?'sold':''}" data-lg-click="108" data-x108_0="${c.id}">${carPic(c)}<div class="cbody"><div class="tt"><b>${esc(c.name)}</b>${carStatB(c)}</div>
     <div class="mut" data-lgs="font-size:12.5px">${esc([c.cls,c.model,c.year,c.color].filter(Boolean).join(' · '))}</div>${c.plate?`<div class="cplate">${esc(c.plate)}${c.plateSrc?' <small>'+esc(c.plateSrc)+'</small>':''}</div>`:''}
     ${!carSold(c)&&R.length?`<div class="rens">${R.map(renChip).join('')}</div>`:''}
     <div class="mut" data-lgs="font-size:12px;margin-top:6px">${carSold(c)?'صافي التكلفة <b>'+fmt(s.net,0)+' د</b>':'المصاريف '+fmt(s.exp,0)+' د'+(s.yrs?' · '+fmt(s.perYear,0)+' د/سنة':'')}</div></div></article>`};
  return sumBox({l:'السيارات',v:L.length,s:mine.length+' عندي · '+(L.length-mine.length)+' انباعت'},[{l:'تجديدات خلال 30 يوم',v:soon.length,c:soon.length?'neg':''},{l:'مصاريف السيارات اللي عندي',v:fmt(sum(mine,c=>carSum(c).exp),0)+' د'},{l:'صافي تكلفة كل السيارات',v:fmt(sum(L,c=>carSum(c).net),0)+' د'}])+
   (soon.length?`<div class="note">⏰ ${soon.map(x=>esc(x.c.name)+': '+x.r.l.replace(/^\S+\s/,'')+' '+(x.r.n<0?'منتهي':'بعد '+x.r.n+' يوم')).join(' · ')}</div>`:'')+
   `<div class="tool"><button class="btn" data-lg-click="109">＋ سيارة</button><span data-lgs="flex:1"></span>${mine.some(c=>carRen(c).length)?'<button class="btn sec sm" data-lg-click="110">📅 كل التذكيرات للتقويم</button>':''}</div>
   ${mine.length?`<h4 class="hsec">🚗 السيارات اللي عندي</h4><div class="cgrid">${L.filter(c=>!carSold(c)).map(card).join('')}</div>`:''}
   ${L.some(carSold)?`<h4 class="hsec">⚪ انباعت</h4><div class="cgrid">${L.filter(carSold).map(card).join('')}</div>`:''}${L.length?'':'<section class="panel mut">ما فيه سيارات بعد.</section>'}`};
function carPage(c){const s=carSum(c),cats=Object.keys(s.byCat).sort((a,b)=>s.byCat[b]-s.byCat[a]),mx=cats.length?s.byCat[cats[0]]:1,R=carRen(c);
  const info=[['الفئة',c.cls],['الموديل / النوع',c.model],['سنة الصنع',c.year],['اللون',c.color],['رقم اللوحة',c.plate&&(c.plate+(c.plateSrc?' – '+c.plateSrc:''))],['رقم الشاصي (VIN)',c.vin],['رقم المحرك',c.engineNo],['رقم الملكية / الرخصة',c.regNo],['شركة التأمين',c.insCo],['رقم البوليصة',c.insPolicy],['نوع التأمين',c.insType],['العداد',c.km&&fmt(c.km,0)+' كم'],['البلد',c.country&&ctry(c.country)]].filter(x=>x[1]);
  return `<div class="tool"><button class="btn sec sm" data-lg-click="111">↩ كل السيارات</button><span data-lgs="flex:1"></span><button class="btn sm" data-lg-click="112" data-x112_0="${c.id}">＋ مصروف (بدون حساب)</button><button class="btn sec sm" data-lg-click="113" data-x113_0="${c.id}">＋ مصروف من حساب</button><button class="btn sec sm" data-lg-click="114" data-x114_0="${c.id}">📷 الصورة</button>${R.length&&!carSold(c)?`<button class="btn sec sm" data-lg-click="115" data-x115_0="${c.id}">📅 تذكير بالتقويم</button>`:''}<button class="btn sec sm" data-lg-click="116" data-x116_0="${c.id}">🖨 تقرير</button><button class="btn sec sm" data-lg-click="117" data-x117_0="${c.id}">✏️ تعديل</button><button class="btn red sm" data-lg-click="118" data-x118_0="${c.id}">حذف</button></div>
  <section class="panel chead">${carPic(c,1)}<div data-lgs="flex:1;min-width:240px"><h3 data-lgs="margin:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap">🚗 ${esc(c.name)} ${carStatB(c)}</h3>${c.plate?`<div class="cplate" data-lgs="margin-top:6px">${esc(c.plate)}${c.plateSrc?' <small>'+esc(c.plateSrc)+'</small>':''}</div>`:''}
    <div class="cinfo">${info.map(x=>`<div><small>${x[0]}</small><b>${esc(String(x[1]))}</b></div>`).join('')||'<span class="mut">عبّي معلومات الملكية من «✏️ تعديل».</span>'}</div></div></section>
  ${R.length?`<section class="panel"><h3>⏰ التجديدات</h3><div class="rens big">${R.map(renChip).join('')}</div><div class="mut" data-lgs="font-size:12.5px;margin-top:8px">البرنامج بينبّهك هون وبالرئيسية قبل شهر. وللتذكير على الجوال حتى لو البرنامج مسكّر: «📅 تذكير بالتقويم» بيعمل مواعيد بتقويم جوالك بتنبيه قبل أسبوع وقبل يوم.</div></section>`:''}
  <section class="panel"><div class="sumlist"><div><span>🛒 سعر الشراء</span><b>${fmt(s.buy,0)} د</b></div><div><span>🔧 المصاريف</span><b>${fmt(s.exp,0)} د</b></div><div><span>💰 التكلفة الكاملة</span><b>${fmt(s.tot,0)} د</b></div>${s.sold?`<div><span>🤝 سعر البيع</span><b class="pos">${fmt(s.sale,0)} د</b></div><div><span>📉 صافي التكلفة</span><b class="neg">${fmt(s.net,0)} د</b></div>`:''}${s.yrs?`<div><span>📅 مدة الملكية</span><b>${fmt(s.yrs,1)} سنة · ${fmt(s.perYear,0)} د/سنة</b></div>`:''}<div><span>🛒 الشراء</span><b>${esc(c.buyDate||'—')}${c.seller?' من '+esc(c.seller):''}</b></div>${s.sold?`<div><span>🤝 البيع</span><b>${esc(c.saleDate||'—')}${c.buyer?' لـ '+esc(c.buyer):''}</b></div>`:''}</div>${c.note?`<div class="note">${esc(c.note)}</div>`:''}</section>
  <section class="panel"><h3>📊 المصاريف حسب البند</h3>${cats.map(k=>`<div data-lgs="display:grid;grid-template-columns:minmax(90px,140px) 1fr 90px;gap:8px;align-items:center;margin:6px 0"><span>${esc(k)}</span><div class="bar"><i data-lgs="width:${s.byCat[k]/mx*100}%"></i></div><span class="n" data-lgs="text-align:left">${fmt(s.byCat[k],0)} د</span></div>`).join('')||'<span class="mut">ما فيه مصاريف</span>'}</section>
  <section class="panel"><h3>🧾 المصاريف (${s.R.length})</h3>${s.R.length?table([{l:'التاريخ',f:r=>esc(r.date||'')},{l:'البند',f:r=>esc(r.cat||'')},{l:'البيان',f:r=>esc(r.desc||'')},{l:'المبلغ',n:1,f:r=>fmt(r.amt)+' '+esc(r.cur)},{l:'الدفع',f:r=>`<span class="mut">${esc(r.src)}</span>`},{l:'',f:r=>r.k==='item'?`<button class="btn sec sm" data-lg-click="119" data-x119_0="${c.id}" data-x119_1="${r.id}">تعديل</button>`:`<button class="btn sec sm" data-lg-click="120" data-x120_0="${r.id}">تعديل</button>`}],s.R.slice().reverse()):'<span class="mut">—</span>'}</section>
  <section class="panel">${attBoxHTML('cars',c.id)}</section>`}
const CAR_F2=[{k:'name',l:'اسم السيارة',t:'text',req:1},{k:'status',l:'الحالة',t:'select',o:()=>CAR_STAT},{k:'cls',l:'الفئة',t:'list',o:()=>CAR_CLS},{k:'model',l:'الموديل / النوع',t:'text'},{k:'year',l:'سنة الصنع',t:'number'},{k:'color',l:'اللون',t:'text'},
  {k:'plate',l:'رقم اللوحة',t:'text'},{k:'plateSrc',l:'جهة اللوحة (الإمارة / البلد)',t:'text'},{k:'vin',l:'رقم الشاصي (VIN)',t:'text'},{k:'regNo',l:'رقم الملكية / الرخصة',t:'text'},{k:'regExp',l:'📄 انتهاء الترخيص / الملكية',t:'date'},
  {k:'insCo',l:'🛡 شركة التأمين',t:'text'},{k:'insPolicy',l:'رقم البوليصة',t:'text'},{k:'insType',l:'نوع التأمين',t:'select',o:()=>['','شامل','ضد الغير']},{k:'insExp',l:'🛡 انتهاء التأمين',t:'date'},
  {k:'parkName',l:'🅿️ المواقف (اسم / مكان)',t:'text'},{k:'parkExp',l:'🅿️ انتهاء اشتراك المواقف',t:'date'},{k:'otherName',l:'🔖 تجديد آخر (سالك، فحص…)',t:'text'},{k:'otherExp',l:'🔖 انتهاؤه',t:'date'},
  {k:'engineNo',l:'رقم المحرك',t:'text',more:1},{k:'km',l:'العداد (كم)',t:'number',more:1},{k:'country',l:'البلد',t:'select',addL:'countries',o:()=>[{v:'',l:'—'},...countryOpts()],more:1},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:curOpts,more:1},
  {k:'buyDate',l:'تاريخ الشراء',t:'date',more:1},{k:'buyPrice',l:'سعر الشراء',t:'number',more:1},{k:'seller',l:'اشتريتها من',t:'text',more:1},{k:'saleDate',l:'تاريخ البيع',t:'date',more:1},{k:'salePrice',l:'سعر البيع',t:'number',more:1},{k:'buyer',l:'بعتها لـ',t:'text',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}];
A.carEdit=id=>{const c=id?car(id):null;openForm(c?'✏️ '+c.name:'🚗 سيارة جديدة',CAR_F2,c?{...c,status:carStat(c)}:{cur:'AED',country:'UAE',status:'قيد الاستخدام'},o=>{['year','buyPrice','salePrice','km'].forEach(k=>o[k]=num(o[k]));if(c)Object.assign(c,o);else{const n={id:uid(),items:[],...o};CARS().push(n);ST.car=n.id}})};
A.carPhoto=id=>{const c=car(id);const set=u=>{c.photo=u;save();render();toast(u?'✓ انحفظت صورة السيارة':'انشالت الصورة')};if(c.photo)photoAsk('📷 '+c.name,()=>pickPhoto(900,set),()=>set(''));else pickPhoto(900,set)};
A.carIcs=id=>{const L=(id?[car(id)]:CARS().filter(c=>!carSold(c))).filter(Boolean),ev=[];const d8=d=>d.replace(/-/g,''),st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  L.forEach(c=>carRen(c).forEach(r=>{const nd=new Date(r.d+'T00:00:00');nd.setDate(nd.getDate()+1);const e2=iso(nd).replace(/-/g,'');
    ev.push(['BEGIN:VEVENT','UID:'+c.id+'-'+r.k+'-'+d8(r.d)+'@jourish','DTSTAMP:'+st,'DTSTART;VALUE=DATE:'+d8(r.d),'DTEND;VALUE=DATE:'+e2,'SUMMARY:'+('انتهاء '+r.l.replace(/^\S+\s/,'')+' – '+c.name).replace(/[,;]/g,' '),'DESCRIPTION:'+('تذكير من Jourish Life'+(c.plate?' – لوحة '+c.plate:'')).replace(/[,;]/g,' '),
      'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:بعد أسبوع','TRIGGER:-P7D','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:بكرة','TRIGGER:-P1D','END:VALARM','END:VEVENT'].join('\r\n'))}));
  if(!ev.length)return info('ما فيه تواريخ تجديد مسجّلة. عبّيها من «✏️ تعديل» السيارة.');
  const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jourish Life//AR','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n'),u=URL.createObjectURL(new Blob([txt],{type:'text/calendar'})),a=document.createElement('a');a.href=u;a.download=(id?car(id).name:'car-renewals')+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
  info(`انعمل ملف تقويم فيه ${ev.length} موعد. افتحه على جوالك أو الكمبيوتر وضيفه للتقويم، وبيذكّرك <b>قبل أسبوع</b> و<b>قبل يوم</b> من كل انتهاء، حتى لو البرنامج مسكّر.`,'📅 تذكير بالتقويم')};
const hbCustList=()=>{const h=LK().hababil;return h&&h.sum&&h.sum.cust?Object.keys(h.sum.cust):((h&&h.names&&h.names.cust)||[])};
const hbCustOf=p=>{if(!p||p.kind==='item')return'';if(p.hbCust)return p.hbCust;if(p.hbCust==='')return'';const k=nz(p.name),L=hbCustList().filter(c=>!S.people.some(x=>x.id!==p.id&&x.hbCust===c)),ex=L.find(c=>nz(c)===k);if(ex)return ex;
  return L.find(c=>nz(c).length>=4&&k.startsWith(nz(c))&&S.people.filter(x=>x.kind!=='item'&&nz(x.name).startsWith(nz(c))).length===1)||''};
const hbCustBal=p=>{const c=hbCustOf(p),h=LK().hababil;return c&&h&&h.sum&&h.sum.cust&&h.sum.cust[c]!=null?h.sum.cust[c]:null};
function hbCustPanel(p){const c=hbCustOf(p),h=LK().hababil;if(!c||!h)return '';const b=h.sum&&h.sum.cust?h.sum.cust[c]:null;
  return `<section class="panel" data-lgs="margin-top:10px;border-inline-start:4px solid #e6a23c"><h3 data-lgs="display:flex;gap:8px;align-items:center;flex-wrap:wrap">🏗 عُهدة الحبايل: ${miniPic(p,22)}${esc(c)}<span data-lgs="flex:1"></span>${b!=null?`<b class="${b<0?'neg':''}">${fmt(b,0)} ₪</b>`:''}</h3>
   <div class="mut" data-lgs="font-size:12.5px">الرصيد من ملف الحبايل (آخر تحديث ${esc((h.sum&&h.sum.at)||'—')}). أي دفعة بتعطيها لـ${esc(p.name)} من هون وبتختار «دفعة للبناية» بتنسجّل عهدة بالحبايل كمان.</div>
   <div class="dft" data-lgs="padding:0;margin-top:8px"><button class="btn sm" data-lg-click="121" data-x121_0="${esc(c).replace(/'/g,'')}">💸 عهدة جديدة له</button><a class="btn sec sm" href="./#custody">🏗 عُهدته بالحبايل</a><button class="btn sec sm" data-lg-click="122" data-x122_0="${p.id}">🔗 تغيير الربط</button></div></section>`}
A.hbCustLink=async pid=>{const p=person(pid),L=hbCustList();if(!L.length)return info('اربط الحبايل أول وحدّث الملخص.');
  const r=await askForm('🔗 ربط '+p.name+' بأمين عُهدة بالحبايل',[{k:'c',l:'أمين العُهدة بالحبايل',t:'select',o:[{v:'',l:'— بدون ربط'},...L.map(x=>({v:x,l:x}))],v:hbCustOf(p)}],{ok:'حفظ'});if(!r)return;
  if(r.c){S.people.forEach(x=>{if(x.hbCust===r.c&&x.id!==pid)delete x.hbCust});p.hbCust=r.c}else{p.hbCust='';}save();render();toast('✓ انحفظ الربط')};
const arDig=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/،/g,',');
A.entCam=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;(UI.ent.files=UI.ent.files||[]).push(f);const b=$('#e_camb');if(b)b.textContent='📷 '+UI.ent.files.length+' صورة ✓';toast('✓ الصورة بتنرفع مع الحركة لما تحفظ')};i.click()};
function pNos(){let mx=Math.max(+S.pseq||0,0,...S.people.map(p=>+p.no||0)),ch=0;S.people.forEach(p=>{if(!p.no){p.no=++mx;ch=1}});if(+S.pseq!==mx){S.pseq=mx;ch=1}if(ch)setTimeout(()=>S&&autoSave(),0)}
function whoP(n){if(!n)return null;if(typeof n==='object')return n;n=String(n).trim();if(person(n))return person(n);const k=nz(n);
  const F=(S.her&&S.her.fam)||[],f=F.find(x=>x.short===n||(x.name||'').split(' ')[0]===n||nz(x.name)===k);if(f&&f.pid&&person(f.pid))return person(f.pid);
  const hb=S.people.find(p=>p.hbCust===n);if(hb)return hb;
  const L=S.people.filter(p=>p.kind!=='item');const ex=L.find(p=>nz(p.name)===k);if(ex)return ex;
  const fm=L.filter(p=>nz((p.name||'').split(' ')[0])===k);return fm.length===1?fm[0]:null}
const famOf=n=>{const F=(S.her&&S.her.fam)||[];n=String(n||'').trim();return F.find(x=>x.short===n||(x.name||'').split(' ')[0]===n)};
const miniPic=(n,sz)=>{let p=whoP(n);if(!(p&&p.photo)&&typeof n==='string'){const f=famOf(n);if(f&&f.photo)p={photo:f.photo}}return p&&p.photo?`<img class="mpic" src="${p.photo}" data-lgs="width:${sz||20}px;height:${sz||20}px" alt="">`:''};
A.idLink=async()=>{const F=((S.her&&S.her.fam)||[]).filter(f=>f.short||f.name),C=typeof hbCustList==='function'?hbCustList():[],ppl=S.people.filter(p=>p.kind!=='item').slice().sort(byName);
  const opts=[{v:'',l:'— مش مربوط'},...ppl.map(p=>({v:p.id,l:'#'+p.no+' '+p.name}))],fl=[];
  F.forEach(f=>fl.push({k:'f_'+f.id,l:'🌳 '+(f.short||f.name)+(f.dod?' (رحمه الله)':''),t:'select',o:opts,v:f.pid||''}));
  C.forEach(c=>{const p=S.people.find(x=>x.hbCust===c)||(typeof hbCustOf==='function'?S.people.find(x=>hbCustOf(x)===c):null);fl.push({k:'c_'+c,l:'🏗 عُهدة الحبايل: '+c,t:'select',o:opts,v:p?p.id:''})});
  if(!fl.length)return info('ما فيه أسماء من الإرث أو الحبايل لنربطها.');
  const r=await askForm('🆔 توحيد الأسماء',fl,{ok:'حفظ الربط',note:'كل اسم بالإرث أو بعُهد الحبايل اربطه بالشخص نفسه بجهات التعامل. بعدها صورته ورصيده بيطلعوا بكل مكان، وما بيصير تضارب بالأسماء.'});if(!r)return;
  F.forEach(f=>{const v=r['f_'+f.id];if(v!==undefined)f.pid=v||''});C.forEach(c=>{const v=r['c_'+c];S.people.forEach(p=>{if(p.hbCust===c)p.hbCust=''});if(v){const p=person(v);if(p)p.hbCust=c}});
  save();render();toast('✓ انحفظ توحيد الأسماء')};
A.photoBulk=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=async()=>{const fs=[...i.files].slice(0,40);if(!fs.length)return;toast('جاري تجهيز '+fs.length+' صورة…');
  const shrink=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,256/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.onerror=()=>res('');im.src=r.result};r.readAsDataURL(f)});
  const U=[];for(const f of fs){const u=await shrink(f);if(u)U.push({f,u})}
  const treeOn=ST.treeOpen&&ST.treeOpen===DEK&&S.tree&&S.tree.p&&S.tree.p.length;
  const opts=[{v:'',l:'— تجاهل'},...(treeOn?S.tree.p.map(x=>({v:'t:'+x.id,l:'🌲 '+(x.full||x.name),k:nz(x.name),k2:nz(x.full||'')})):[]),...S.people.filter(p=>p.kind!=='item').map(p=>({v:'p:'+p.id,l:'👤 #'+p.no+' '+p.name,k:nz(String(p.name).split(' ')[0]),k2:nz(p.name)}))];
  const guess=fn=>{const k=nz(fn.replace(/\.[^.]+$/,'').replace(/[_\-.]+/g,' '));const o=opts.find(o=>o.k2&&o.k2.length>=4&&k.includes(o.k2))||opts.find(o=>o.k&&o.k.length>=3&&k.includes(o.k));return o?o.v:''};
  UI.pb=U;UI.res=null;dlg(`<div class="dhd"><h3>📷 توزيع ${U.length} صورة</h3><button type="button" class="x" data-lg-click="123" aria-label="إغلاق">✕</button></div>
   <div class="mut" data-lgs="font-size:12.5px;margin-bottom:8px">اختار لكل صورة صاحبها. إذا اسم الملف فيه اسم الشخص بنختاره لحاله.${treeOn?'':' (لتوزّع على أفراد الشجرة افتح الشجرة أول.)'}</div>
   <div class="pbgrid">${U.map((x,j)=>`<div class="pbrow"><img src="${x.u}" alt=""><div data-lgs="min-width:0;flex:1"><small class="mut" data-lgs="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.f.name)}</small><select id="pb_${j}">${opts.map(o=>`<option value="${o.v}" ${o.v&&o.v===guess(x.f.name)?'selected':''}>${esc(o.l)}</option>`).join('')}</select></div></div>`).join('')}</div>
   <div class="dft"><button type="button" class="btn" id="pbok">حفظ الصور</button><button type="button" class="btn sec" data-lg-click="124">إلغاء</button></div>`);
  $('#pbok').onclick=()=>{let n=0;UI.pb.forEach((x,j)=>{const v=($('#pb_'+j)||{}).value;if(!v)return;const [t,id]=v.split(':');
      if(t==='p'){const p=person(id);if(p){p.photo=x.u;n++}}else{const tx=tp(id);if(!tx)return;const pr=tPerson(tx),f=tFam(tx);if(pr)pr.photo=x.u;else if(f)f.photo=x.u;else tx.photo=x.u;n++}});
    UI.pb=null;dlgClose();save();render();toast('✓ انحفظت '+n+' صورة')}};i.click()};
const HER=()=>{S.her=S.her||{};const h=S.her;h.lands=h.lands||[];h.deeds=h.deeds||[];h.fam=h.fam||[];h.extra=h.extra||[];return h};
const HER_PAL=['#2f7ed8','#d9480f','#2b8a3e','#ae3ec9','#e8590c','#0c8599','#c2255c','#5f3dc4','#a07400','#1c7ed6','#d6336c','#37b24d','#7048e8','#f08c00','#495057'];
function herColor(n){n=(n||'').trim();if(!n)return '#adb5bd';if(/الوالد/.test(n))return '#8d6e63';const F=HER().fam.slice().sort((a,b)=>(a.order||0)-(b.order||0)),i=F.findIndex(f=>f.short===n||(f.name||'').split(' ')[0]===n);if(i>=0)return HER_PAL[i%HER_PAL.length];let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))>>>0;return HER_PAL[h%HER_PAL.length]}
const herPill=(n,sm)=>n?`<span class="hp ${sm?'sm':''}" data-lgs="--hc:${herColor(n)}">${miniPic(n,sm?14:16)}${esc(n)}</span>`:'';
const herSur=()=>{const c={};HER().fam.forEach(f=>{const w=(f.name||'').trim().split(/\s+/);if(w.length>1){const s=w[w.length-1];c[s]=(c[s]||0)+1}});const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return b?b[0]:''};
const famShorts=()=>[...new Set(HER().fam.map(f=>f.short).filter(Boolean).concat(['الوالدة']))];
const HER_ST=[['sold',/تم البيع\s*-?\s*نهائي|بيع نهائي/,'مباعة نهائياً','#e03131','⛔'],['mort',/مرهون/,'حصة مرهونة','#f08c00','🔒'],['ceded',/تنازل/,'تنازل','#9c36b5','🤝'],['swap',/تبديل|البدل|التبديل/,'تبديل','#1971c2','🔄'],['bought',/تم الشراء|تم شراء|البيع الى|شراء حصة/,'انشرت حصة','#0ca678','🛒']];
function herStatus(l){const t=l.status||'',o=HER_ST.filter(s=>s[1].test(t)).map(s=>({k:s[0],l:s[2],c:s[3],i:s[4]}));return o.length?o:[{k:'ok',l:'على حاله',c:'#2b8a3e',i:'✅'}]}
const herShares=l=>[l.s1,l.s2,l.s3,l.s4,l.s5].map(x=>(x||'').trim()).filter(Boolean);
const dunum=m=>fmt((+m||0)/1000,2)+' دونم';
function herPersonTotals(){const T={};HER().lands.forEach(l=>{const sh=herShares(l);if(!sh.length)return;const sold=herStatus(l).some(s=>s.k==='sold'),a=(+l.area||0)/sh.length,o=(+l.olive||0)/sh.length;
  sh.forEach(n=>{const x=T[n]=T[n]||{n,area:0,olive:0,cnt:0,sold:0};if(sold){x.sold++;return}x.area+=a;x.olive+=o;x.cnt++})});return Object.values(T).sort((a,b)=>b.area-a.area)}
A.herUnlock=async()=>{const pw=$('#her_pw').value;if(!pw)return;$('#her_err').textContent='جاري التحقق…';
  try{if(!await pinOK(pw))throw 0;ST.herOpen=DEK;try{hidSet(true,true)}catch(e){};render()}catch(e){await new Promise(r=>setTimeout(r,800));$('#her_err').textContent='الباسورد خطأ';$('#her_pw').select()}};
A.herLock=()=>{ST.herOpen=null;render();toast('🔒 انقفل إرث العائلة')};
R.heritage=()=>{if(!ST.herOpen||ST.herOpen!==DEK)return `<section class="panel hlock"><div class="hli">🌳🔒</div><h3>إرث العائلة محمي</h3><div class="mut" data-lgs="font-size:13px;line-height:1.8">فيه قسمة الأرض والحجج وبيانات العائلة والوصية. اكتب الرمز السري (نفس رمز المحل) أو باسورد البرنامج لفتحه، وبيضل مفتوح وانت متنقّل لحد ما تقفله بزر «🔒 قفل» أو ينقفل البرنامج.</div>
    <input type="password" id="her_pw" data-lgs="margin-top:12px" placeholder="الرمز السري أو باسورد البرنامج" data-lg-keydown="125" aria-label="الباسورد" autocomplete="current-password"><div class="err" id="her_err"></div><button class="btn full" data-lg-click="126">فتح</button></section>`;
  const h=HER(),T=ST.herTab||'lands';
  const tabs=`<div class="htabs">${[['lands','🗺','الأراضي والقسمة',h.lands.length],['deeds','📜','الحجج',h.deeds.length],['fam','👨‍👩‍👧‍👦','العائلة',h.fam.length],['estate','⚖️','التركة والوصية',(h.estate&&h.estate.heirs||[]).length]].map(t=>`<button type="button" class="${t[0]===T?'on':''}" data-lg-click="127" data-x127_0="${t[0]}"><i>${t[1]}</i><span>${t[2]}</span><b>${t[3]}</b></button>`).join('')}</div>`;
  return tabs.replace('</div>','<button type="button" class="hlockb" data-lg-click="128" title="قفل">🔒 قفل</button></div>')+(T==='deeds'?herDeeds():T==='fam'?herFam():T==='estate'?herEstate():herLands())};
function herLands(){const h=HER(),P=ST.herP||'',q=(ST.herQ||'').trim(),PT=herPT();
  let L=h.lands.slice().sort((a,b)=>(a.no||0)-(b.no||0));if(P)L=L.filter(l=>herInv(l,P));if(q)L=L.filter(l=>[l.loc,l.status,l.note,...herShares(l)].join(' ').includes(q));
  const all=h.lands,live=all.filter(l=>!herStatus(l).some(s=>s.k==='sold')),area=sum(live,l=>+l.area||0),ol=sum(live,l=>+l.olive||0);
  const cnt=k=>all.filter(l=>herStatus(l).some(s=>s.k===k)).length;
  const kpis=`<div class="hkpi"><div><small>🗺 القطع</small><b>${all.length}</b><span>${live.length} قائمة · ${all.length-live.length} مباعة</span></div><div><small>📐 المساحة القائمة</small><b>${fmt(area,0)} م²</b><span>${dunum(area)}</span></div><div><small>🌳 الزيتون</small><b>${fmt(ol,0)}</b><span>شجرة بالقطع القائمة</span></div><div><small>🔒 حصص مرهونة</small><b>${cnt('mort')}</b><span>🔄 تبديل ${cnt('swap')} · 🤝 تنازل ${cnt('ceded')}</span></div></div>`;
  const people=`<div class="hpeople"><button type="button" class="${!P?'on':''}" data-lg-click="129"><span class="hav" data-lgs="--hc:#495057">الكل</span><small>${all.length} قطعة</small></button>${PT.map(x=>`<button type="button" class="${P===x.n?'on':''}" data-lg-click="130" data-x130_0="${esc(x.n)}"><span class="hav" data-lgs="--hc:${herColor(x.n)}">${miniPic(x.n,24)}${esc(x.n)}</span><small>${fmt(x.area,0)} م² · ${fmt(x.olive,1)} 🌳${x.sold?' · '+x.sold+(herV()==='cur'?' طلعت':' مباعة'):''}${x.got?' · +'+x.got+' جديدة':''}${x.mort?' · 🔒'+x.mort:''}</small></button>`).join('')}</div>`;
  const card=l=>{const st=herStatus(l),sh=herShares(l),main=st[0],wm=herWM(l,P);
    return `<article class="hland${wm?' hwm '+wm.k:''}" ${wm?`data-wm="${esc(wm.t)}"`:''} data-lgs="--sc:${main.c}" data-lg-click="131" data-x131_0="${l.id}"><header><span class="hno">${l.no||''}</span><h4>${esc(l.loc||'')}</h4>${st.map(s=>`<span class="hst" data-lgs="--sc:${s.c}">${s.i} ${s.l}</span>`).join('')}</header>
     <div class="hmet"><div><b>${fmt(+l.area||0,0)}</b><small>م²</small></div><div><b>${+l.olive||0}</b><small>🌳 زيتون</small></div><div><b>${+l.rows||0}</b><small>أسراب</small></div><div><b>${sh.length||'—'}</b><small>حصص</small></div></div>
     ${herV()==='cur'&&sh.length?herOwnH(l):`<div class="hsh">${sh.length?herSlots(l).map(herSlotH).join(''):'<span class="mut">ما فيه تقسيم</span>'}</div>`}
     ${l.status?`<p class="hnote">${esc(l.status)}</p>`:''}${attsOf('herLand',l.id).length?`<span class="hatt">📎 ${attsOf('herLand',l.id).length}</span>`:''}</article>`};
  const X=h.extra.filter(x=>!P||x.owner===P);
  return herVBar(P)+kpis+people+`<div class="tool"><button class="btn" data-lg-click="132">＋ قطعة أرض</button><input id="herq" placeholder="بحث بالموقع أو الاسم أو الحالة…" value="${esc(ST.herQ||'')}" data-lg-input="133" data-lgs="max-width:280px"><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="134">🖨 تقرير ${herV()==='base'?'القسمة الأساسية':'الوضع الحالي'}${P?' – '+esc(P):''}</button></div>
   <div class="hgrid">${L.map(card).join('')||'<section class="panel mut">ما فيه قطع.</section>'}</div>
   ${X.length||P?`<section class="panel" data-lgs="margin-top:14px"><h3 data-lgs="display:flex;gap:8px;align-items:center">📋 تفصيل حصص إضافية ${P?herPill(P):''}<span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="135">＋ سطر</button></h3>${X.length?table([{l:'صاحب الحصة',f:x=>herPill(x.owner)},{l:'الموقع',f:x=>esc(x.loc||'')},{l:'المساحة',n:1,f:x=>x.area?fmt(x.area,0)+' م²':''},{l:'الزيتون',n:1,f:x=>x.olive||''},{l:'الشركاء',f:x=>(x.partners||[]).map(n=>herPill(n,1)).join(' ')},{l:'',f:x=>`<button class="btn sec sm" data-lg-click="136" data-x136_0="${x.id}">تعديل</button>`}],X):'<span class="mut">ما فيه تفاصيل إضافية.</span>'}</section>`:''}`}
function herDeeds(){const h=HER(),H=ST.herH||'',q=(ST.herQ||'').trim();let D=h.deeds.slice().sort((a,b)=>(a.no||0)-(b.no||0));
  const holders=[...new Set(h.deeds.map(d=>d.holder||'— مش محدد'))];if(H)D=D.filter(d=>(d.holder||'— مش محدد')===H);if(q)D=D.filter(d=>[d.title,d.loc,d.rel,d.holder,d.note].join(' ').includes(q));
  const hc=n=>h.deeds.filter(d=>(d.holder||'— مش محدد')===n).length;
  return `<div class="hkpi"><div><small>📜 الحجج والأوراق</small><b>${h.deeds.length}</b><span>${h.deeds.filter(d=>attsOf('herDeed',d.id).length).length} مصوّرة</span></div>${holders.map(n=>`<div class="hhold ${H===n?'on':''}" data-lg-click="137" data-x137_0="${esc(n)}" data-x137_1="${esc(n)}" data-lgs="cursor:pointer"><small>📍 موجودة لدى</small><b>${esc(n)}</b><span>${hc(n)} حجة</span></div>`).join('')}</div>
   <div class="tool"><button class="btn" data-lg-click="138">＋ حجة</button><input id="herq" placeholder="بحث بالحجة أو الموقع أو صاحب العلاقة…" value="${esc(ST.herQ||'')}" data-lg-input="139" data-lgs="max-width:300px">${H?`<button class="btn sec sm" data-lg-click="140">✕ ${esc(H)}</button>`:''}<span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="141">🖨 قائمة الحجج</button></div>
   <div class="hdeeds">${D.map(d=>`<article class="hdeed" data-lg-click="142" data-x142_0="${d.id}"><span class="hno">${d.no||''}</span><div class="hdm"><b>${esc(d.title||'')}</b><small>📍 ${esc(d.loc||'—')}${d.dateTxt?' · 📅 '+esc(d.dateTxt):''}</small></div>
     <div class="hdr"><small>صاحب العلاقة</small><div>${(d.rel||'').split('/').map(x=>x.trim()).filter(Boolean).map(n=>herPill(n,1)).join(' ')||'<span class="mut">—</span>'}</div></div>
     <div class="hdr"><small>موجودة لدى</small><span class="hholder">${esc(d.holder||'—')}</span></div>
     <button type="button" class="btn sec sm" data-lg-click="143" data-x143_0="${d.id}" data-x143_1="${esc((d.title||'').replace(/'/g,''))}">📎 ${attsOf('herDeed',d.id).length?attsOf('herDeed',d.id).length+' ملف':'إرفاق'}</button></article>`).join('')||'<section class="panel mut">ما فيه حجج.</section>'}</div>`}
function herAge(a,b){if(!a)return null;const d1=new Date(a+'T00:00:00'),d2=new Date((b||today())+'T00:00:00');let y=d2.getFullYear()-d1.getFullYear(),m=d2.getMonth()-d1.getMonth(),d=d2.getDate()-d1.getDate();if(d<0){m--;d+=new Date(d2.getFullYear(),d2.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,d}}
const ageTxt=g=>g?(g.y||g.m?`${g.y?g.y+' سنة':''}${g.y&&g.m?' و':''}${g.m?g.m+' شهر':''}`:'أقل من شهر'):'—';
const herFem=f=>/^(أم|ام)$|أخت|اخت|بنت|ابنة|زوجة|جدة|عمة|خالة|الوالدة|والدة/.test(String(f.role||'').trim());
const herNextAnn=d=>{if(!d)return 999;const t=new Date(today()+'T00:00:00'),x=new Date(t.getFullYear()+d.slice(4)+'T00:00:00');if(x<t)x.setFullYear(x.getFullYear()+1);return Math.round((x-t)/864e5)};
function herFam(){const h=HER(),F=h.fam.slice().sort((a,b)=>(a.order||0)-(b.order||0)),par=F.filter(f=>/أب|أم/.test(f.role||'')),kids=F.filter(f=>!/أب|أم/.test(f.role||'')),alive=F.filter(f=>!f.dod).length;
  const nat=n=>n?`<span class="hnat">${flag(n)||'🌍'} ${esc(n)}</span>`:'';
  const card=f=>{const g=herAge(f.dob,f.dod),p=f.pid&&person(f.pid),docs=f.pid?S.docs.filter(d=>d.person===f.pid):[],exp=docs.filter(d=>{const x=daysTo(d.exp);return x!==null&&x<=90});
    return `<article class="hfam ${f.dod?'dead':''}" data-lgs="--hc:${herColor(f.short)}" data-lg-click="144" data-x144_0="${f.id}"><span data-lg-click="145" data-x145_0="${f.id}" title="📷 إضافة / تغيير الصورة" data-lgs="cursor:pointer;position:relative;flex:none">${(p&&p.photo)||f.photo?`<img class="hfa" src="${(p&&p.photo)||f.photo}" alt="" data-lgs="object-fit:cover;padding:0">`:`<div class="hfa">${esc((f.short||f.name||'?').slice(0,1))}</div>`}<small class="hcam">📷</small></span>
     <div class="hfm"><b>${esc(f.name||'')}</b>${f.role?`<small class="hrole">${esc(f.role)}</small>`:''}<div class="hen" dir="ltr">${esc(f.nameEn||'')}</div>
      <div class="hfi">${nat(f.nat)}${f.dob?`<span>🎂 ${esc(f.dob)}</span>`:''}${f.dod?`<span>🕊 ${esc(f.dod)}</span>`:''}</div>
      <div class="hage">${f.dod?(herFem(f)?'رحمها الله':'رحمه الله')+' · '+(herFem(f)?'عمرها ':'عمره ')+ageTxt(g):'العمر '+ageTxt(g)}</div>${f.dod?`<div class="hago">🕊 ${herFem(f)?'توفّيت':'توفّي'} من ${ageTxt(herAge(f.dod))}${(()=>{const n=herNextAnn(f.dod);return n<=30?` · <b>الذكرى ${n===0?'اليوم':'بعد '+n+' يوم'}</b>`:''})()}</div>`:''}
      ${pxBox('f:'+f.id)}<div class="hfd" data-lg-click="146">${p?`<a class="lnk" data-a="person" data-id="${p.id}">👤 صفحته</a> · <span>🪪 ${docs.length} وثيقة${exp.length?' <b class="neg">⚠ '+exp.length+'</b>':''}</span> <button class="btn sec sm" data-lg-click="147" data-x147_0="${p.id}">＋ وثيقة</button>`:`<button class="btn sec sm" data-lg-click="148" data-x148_0="${f.id}">🔗 اربطه بجهة تعامل</button>`}</div></div></article>`};
  return `<div class="hkpi"><div><small>👨‍👩‍👧‍👦 أفراد العائلة</small><b>${F.length}</b><span>${alive} أحياء · ${F.length-alive} رحمهم الله</span></div><div><small>🇯🇴 أردني</small><b>${F.filter(f=>/أردن/.test(f.nat||'')).length}</b><span>حسب الجواز</span></div><div><small>🇵🇸 فلسطيني</small><b>${F.filter(f=>/فلسط/.test(f.nat||'')).length}</b><span>حسب الجواز</span></div><div><small>🪪 الوثائق</small><b>${sum(F.filter(f=>f.pid),f=>S.docs.filter(d=>d.person===f.pid).length)}</b><span>من قسم الوثائق</span></div></div>
   <div class="tool"><button class="btn" data-lg-click="149">＋ فرد</button><span class="mut" data-lgs="font-size:12.5px">الأوراق الشخصية (جواز، هوية…) بتنضاف لكل واحد من «＋ وثيقة»، والبرنامج بينبّهك قبل ما تنتهي.</span><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="150">🖨 بيانات العائلة</button></div>
   ${par.length?`<h4 class="hsec">🌳 الوالدين</h4><div class="hfams par">${par.map(card).join('')}</div>`:''}<h4 class="hsec">👨‍👩‍👧‍👦 الإخوة والأخوات (حسب العمر)</h4><div class="hfams">${kids.map(card).join('')}</div>`}
const famList=()=>famShorts();
A.herDeed=id=>{const d=id?HER().deeds.find(x=>x.id===id):null,holders=[...new Set([...famShorts().filter(n=>n!=='الوالدة'),...HER().deeds.map(x=>x.holder).filter(Boolean)])];
  openForm(d?'✏️ حجة':'📜 حجة جديدة',[{k:'no',l:'الرقم',t:'number'},{k:'title',l:'تفاصيل الحجة',t:'text',req:1,wide:1},{k:'loc',l:'الموقع',t:'list',o:()=>[...new Set(HER().lands.map(x=>x.loc).concat(HER().deeds.map(x=>x.loc)).filter(Boolean))]},{k:'dateTxt',l:'التاريخ',t:'text'},
   {k:'rel',l:'صاحب العلاقة (افصل بـ /)',t:'text'},{k:'holder',l:'موجودة لدى',t:'list',o:()=>holders},{k:'note',l:'ملاحظات',t:'textarea',more:1}],
   d||{no:(Math.max(0,...HER().deeds.map(x=>+x.no||0))+1)},o=>{o.no=num(o.no);if(d)Object.assign(d,o);else HER().deeds.push({id:uid(),...o})});
  if(d)setTimeout(()=>{const f=$('#fft');if(f)f.insertAdjacentHTML('beforeend',`<button class="btn sec sm" type="button" data-lg-click="151" data-x151_0="${d.id}">📎 صورة الحجة</button><button class="btn red sm" type="button" data-lg-click="152" data-x152_0="${d.id}">حذف</button>`)},30)};
A.herFam=id=>{const f=id?HER().fam.find(x=>x.id===id):null;
  openForm(f?'✏️ '+(f.short||f.name):'👤 فرد من العائلة',pxF('f',[{k:'short',l:'الاسم المختصر (بيظهر بالقسمة)',t:'text',req:1},{k:'role',l:'الصفة',t:'select',o:()=>['أب','أم','أخ','أخت','أنا','زوج / زوجة','ابن / بنت','آخر']},{k:'name',l:'الاسم بالعربي حسب الجواز',t:'text',wide:1},{k:'nameEn',l:'الاسم بالإنجليزي حسب الجواز',t:'text',wide:1},
   {k:'nameP',l:'الاسم حسب الهوية الفلسطينية',t:'text',more:1},{k:'nat',l:'جنسية الجواز',t:'select',o:()=>['أردني','فلسطيني','إماراتي','أمريكي','آخر']},{k:'dob',l:'تاريخ الميلاد',t:'date'},{k:'dod',l:'تاريخ الوفاة (إذا متوفى)',t:'date'},{k:'order',l:'الترتيب',t:'number',more:1},
   {k:'pid',l:'مربوط بجهة التعامل',t:'select',o:()=>[{v:'',l:'—'},...S.people.filter(p=>p.kind!=='item').sort(byName).map(p=>({v:p.id,l:p.name}))]},{k:'note',l:'ملاحظات',t:'textarea',more:1}]),
   f||{order:HER().fam.length+1,nat:'أردني'},o=>{o.order=num(o.order);if(f)Object.assign(f,o);else HER().fam.push({id:uid(),...o})});
  if(f)setTimeout(()=>{const x=$('#fft');if(x)x.insertAdjacentHTML('beforeend',`<button class="btn sec sm" type="button" data-lg-click="153" data-x153_0="${f.id}" data-x153_1="${esc(f.short||'')}">📎 مرفقات</button><button class="btn red sm" type="button" data-lg-click="154" data-x154_0="${f.id}">حذف</button>`)},30)};
A.herExtra=id=>{const x=id?HER().extra.find(e=>e.id===id):null;
  openForm(x?'✏️ تفصيل حصة':'📋 تفصيل حصة',[{k:'owner',l:'صاحب الحصة',t:'list',o:famList,req:1},{k:'loc',l:'الموقع',t:'text',req:1},{k:'area',l:'المساحة (م²)',t:'number'},{k:'olive',l:'الزيتون',t:'number'},{k:'partnersTxt',l:'الشركاء (افصل بـ ،)',t:'text'}],
   x?{...x,partnersTxt:(x.partners||[]).join('، ')}:{owner:ST.herP||''},o=>{const r={owner:o.owner,loc:o.loc,area:num(o.area),olive:num(o.olive),partners:(o.partnersTxt||'').split(/[،,]/).map(s=>s.trim()).filter(Boolean)};if(x)Object.assign(x,r);else HER().extra.push({id:uid(),...r})})};
A.herDel=async(k,id)=>{const L=HER()[k],i=L.findIndex(x=>x.id===id);if(i<0)return;if(!(await ask('حذف هالسطر؟',{title:'حذف',ok:'حذف',danger:true})))return;closeM(true);const [row]=L.splice(i,1);save();render();toast('انحذف',()=>{L.splice(i,0,row);save();render()})};
A.herAtt=(t,id,title)=>{UI.res=null;UI.reAtt={t,rid:id,fn:()=>A.herAtt(t,id,title)};dlg(`<div class="dhd"><h3>📎 ${esc(title||'مرفقات')}</h3><button type="button" class="x" data-lg-click="155" aria-label="إغلاق">✕</button></div>${attBoxHTML(t,id)}<div class="dft"><button class="btn sec" type="button" data-lg-click="156">تم</button></div>`)};
A.herPhoto=id=>{const f=HER().fam.find(x=>x.id===id);if(!f)return;const p=f.pid&&person(f.pid);if(p)return A.pPhoto(p.id);const set=u=>{f.photo=u;save();render();toast(u?'✓ انحفظت الصورة':'انشالت الصورة')};if(f.photo)photoAsk('📷 صورة '+(f.short||f.name),()=>pickPhoto(256,set),()=>set(''));else pickPhoto(256,set)};
A.herLink=async id=>{const f=HER().fam.find(x=>x.id===id),r=await askForm('🔗 ربط '+(f.short||f.name),[{k:'pid',l:'جهة التعامل',t:'select',o:[{v:'',l:'— اعمل جهة جديدة باسمه'},...S.people.filter(p=>p.kind!=='item').sort(byName).map(p=>({v:p.id,l:p.name}))]}],{ok:'ربط'});if(!r)return;
  if(r.pid)f.pid=r.pid;else{const p={id:uid(),name:[f.short,herSur()].filter(Boolean).join(' '),tag:'قرابة',rel:f.role||'',country:/فلسط/.test(f.nat||'')?'Palestine':'Jordan',cur:'JOD',created:today()};S.people.push(p);f.pid=p.id}save();render();toast('✓ انربط')};
A.repHer=k=>{const h=HER();
  if(k==='lands'){const PT=herPersonTotals(),L=h.lands.slice().sort((a,b)=>(a.no||0)-(b.no||0));
    return repWin('قسمة الأرض – ورثة العائلة',today(),kp([['عدد القطع',L.length],['المساحة الكلية',fmt(sum(L,l=>+l.area||0),0)+' م²'],['الزيتون',fmt(sum(L,l=>+l.olive||0),0)]])+
     rt([{l:'م',k:'no'},{l:'الموقع',k:'loc'},{l:'المساحة م²',n:1,f:l=>fmt(+l.area||0,0)},{l:'زيتون',n:1,f:l=>+l.olive||0},{l:'أسراب',n:1,f:l=>+l.rows||0},{l:'1',f:l=>esc(l.s1||'')},{l:'2',f:l=>esc(l.s2||'')},{l:'3',f:l=>esc(l.s3||'')},{l:'4',f:l=>esc(l.s4||'')},{l:'الحالة',f:l=>esc(l.status||'')}],L)+
     '<h3>👥 لكل شخص (القطع القائمة)</h3>'+rt([{l:'الاسم',k:'n'},{l:'القطع',n:1,k:'cnt'},{l:'المساحة م²',n:1,f:x=>fmt(x.area,0)},{l:'الزيتون',n:1,f:x=>fmt(x.olive,1)},{l:'مباعة',n:1,k:'sold'}],PT))}
  if(k==='deeds')return repWin('الحجج والأوراق العقارية',today(),kp([['عدد الحجج',h.deeds.length]].concat([...new Set(h.deeds.map(d=>d.holder||'—'))].map(n=>['لدى '+n,h.deeds.filter(d=>(d.holder||'—')===n).length])))+rt([{l:'م',k:'no'},{l:'التفاصيل',k:'title'},{l:'الموقع',k:'loc'},{l:'التاريخ',k:'dateTxt'},{l:'صاحب العلاقة',k:'rel'},{l:'موجودة لدى',k:'holder'}],h.deeds.slice().sort((a,b)=>(a.no||0)-(b.no||0))));
  const F=h.fam.slice().sort((a,b)=>(a.order||0)-(b.order||0));
  repWin('بيانات العائلة',today(),rt([{l:'م',k:'order'},{l:'الاسم',k:'short'},{l:'الاسم حسب الجواز',k:'name'},{l:'English',f:f=>`<span dir="ltr">${esc(f.nameEn||'')}</span>`},{l:'الجواز',k:'nat'},{l:'الميلاد',k:'dob'},{l:'العمر',f:f=>ageTxt(herAge(f.dob,f.dod))},{l:'الوفاة',k:'dod'}],F))};
const HER_X={ok:['على حاله','✅'],sold:['مباعة','⛔'],bought:['انشرت من قبل','🛒'],swap:['تبديل مع','🔄'],ceded:['تنازل لـ','🤝'],mort:['مرهونة','🔒']};
const HER_XO=[{v:'',l:'— حسب حالة القطعة'},...Object.keys(HER_X).map(k=>({v:k,l:HER_X[k][1]+' '+HER_X[k][0]}))];
const herV=()=>ST.herV==='base'?'base':'cur';
function herSlots(l){const landSold=herStatus(l).some(x=>x.k==='sold'),inf=herInfer(l);return [1,2,3,4,5].map(i=>{const n=(l['s'+i]||'').trim();if(!n)return null;const g=inf[i]||{},man=!!l['x'+i],st=l['x'+i]||g.st||(landSold?'sold':'ok'),to=((man?l['t'+i]:g.to)||l['t'+i]||'').trim();
  const now=st==='sold'?'':(st==='swap'||st==='ceded'||st==='bought')&&to?to:n,ps=now&&now===to?herSplitTo(to):[];
  if(ps.length>1)return ps.map((p,j)=>({i,n,st,to,auto:!man&&!!g.st,now:p,f:1/ps.length,sub:j}));
  return{i,n,st,to,auto:!man&&!!g.st,now,f:1}}).flat().filter(Boolean)}
const herSplitTo=t=>String(t||'').split(/\s*[،,+]\s*/).map(x=>x.trim()).filter(Boolean);
const herN=S_=>Math.round(S_.reduce((n,x)=>n+(x.f??1),0)*1e6)/1e6;
const herQ=k=>{const r=Math.round(k*1000)/1000,w=Math.floor(r+1e-9),fr=r-w,F=[[1/2,'½'],[1/3,'⅓'],[2/3,'⅔'],[1/4,'¼'],[3/4,'¾'],[1/5,'⅕'],[1/6,'⅙']].find(([v])=>Math.abs(v-fr)<0.002);return fr<0.002?String(w):F?(w?w:'')+F[1]:String(r)};
const herInv=(l,P)=>herSlots(l).some(x=>x.n===P||(herV()==='cur'&&x.now===P));
function herPT(){const T={},cur=herV()==='cur',g=n=>T[n]=T[n]||{n,area:0,olive:0,cnt:0,sold:0,got:0,mort:0};
  HER().lands.forEach(l=>{const S_=herSlots(l);if(!S_.length)return;const NN=herN(S_),a=(+l.area||0)/NN,o=(+l.olive||0)/NN;
    S_.forEach(x=>{const f=x.f??1;if(!cur){if(x.sub)return;const y=g(x.n);y.area+=a;y.olive+=o;y.cnt++;return}
      if(x.now!==x.n)g(x.n).sold+=f;if(x.now){const y=g(x.now);y.area+=a*f;y.olive+=o*f;y.cnt+=f;if(x.now!==x.n)y.got+=f;if(x.st==='mort')y.mort+=f}})});
  return Object.values(T).sort((a,b)=>b.area-a.area)}
function herWM(l,P){if(herV()!=='cur')return null;const S_=herSlots(l);if(!S_.length)return null;
  const lost=x=>x.st==='sold'?{k:'wsold',t:'مباع'}:x.st==='bought'?{k:'wsold',t:'انباعت'+(x.to?' لـ '+x.to:'')}:x.st==='swap'?{k:'wswap',t:'تبديل'+(x.to?' مع '+x.to:'')}:x.st==='ceded'?{k:'wced',t:'تنازل'+(x.to?' لـ '+x.to:'')}:null;
  if(P){if(S_.some(x=>x.now===P)){const m=S_.find(x=>x.now===P&&x.st==='mort');return m?{k:'wmort',t:'مرهون'}:null}const x=S_.find(x=>x.n===P);return x?lost(x):null}
  if(S_.every(x=>x.st==='sold'))return{k:'wsold',t:'مباع'};if(S_.every(x=>x.st==='mort'))return{k:'wmort',t:'مرهون'};return null}
function herSlotH(x){const b=`<i>${x.i}</i>`;if(herV()!=='cur'||x.st==='ok')return `<span class="hsi">${b}${herPill(x.n)}</span>`;
  const X=HER_X[x.st]||['',''];if(x.st==='sold')return `<span class="hsi hsx" title="مباعة">${b}<s>${herPill(x.n)}</s> ⛔</span>`;
  if(x.st==='mort')return `<span class="hsi" title="مرهونة">${b}${herPill(x.n)} 🔒</span>`;
  return `<span class="hsi hsx" title="${esc(X[0]+' '+(x.to||''))}">${b}<s>${herPill(x.n)}</s> ${X[1]}→ ${x.to?herPill(x.to):'<span class="mut">؟</span>'}</span>`}
function herVBar(P){const v=herV(),L=HER().lands,nd=L.filter(l=>herStatus(l).some(s=>['swap','ceded','mort','bought'].includes(s.k))&&!herSlots(l).some(x=>x.st!=='ok')).length;
  return `<div class="hvbar"><div class="hvseg"><button type="button" class="${v==='base'?'on':''}" data-lg-click="157">📜 القسمة الأساسية</button><button type="button" class="${v==='cur'?'on':''}" data-lg-click="158">📍 الوضع الحالي</button></div>
   <span class="mut hvtx">${v==='base'?'زي ما انقسمت أول مرة، قبل أي بيع أو تبديل'+(P?' · حصص '+esc(P)+' الأصلية':''):'صافي اللي بيملكه '+(P?esc(P):'كل واحد')+' هلأ. المباع والمبدّل والمتنازل عنه ظاهر بعلامة مائية'}</span>
   ${v==='cur'&&nd?`<span class="hvwarn">⚠️ ${nd} قطعة حالتها فيها تبديل أو تنازل أو رهن بس ما انحدد لأي حصة. افتح القطعة وحدد «وضعها هلأ» لكل حصة عشان الحالي يطلع دقيق.</span>`:''}</div>`}
const hNz=t=>String(t||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
function herKnown(){const N=new Set(famShorts());HER().lands.forEach(l=>[1,2,3,4,5].forEach(i=>{['s','t'].forEach(k=>{const v=(l[k+i]||'').trim();if(v)N.add(v)})}));(HER().extra||[]).forEach(x=>{if(x.owner)N.add(x.owner)});return [...N].sort((a,b)=>b.length-a.length)}
function herFind(c,names){const out=[],used=[];names.forEach(n=>{const z=hNz(n);if(!z)return;const re=new RegExp('(^|[^\u0621-\u064A])[لوب]?('+z.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^\u0621-\u064A])','g');let m;
  while((m=re.exec(c))){const at=m.index+m[1].length;if(!used.some(u=>at<u[1]&&at+z.length>u[0])){used.push([at,at+z.length]);out.push({n,at})}}});return out.sort((a,b)=>a.at-b.at)}
function herInfer(l){const R_={},sl=[1,2,3,4,5].map(i=>({i,n:(l['s'+i]||'').trim()})).filter(x=>x.n),hold=[...new Set(sl.map(x=>x.n))],txt=hNz(l.status);if(!txt||!sl.length)return R_;
  const names=herKnown(),set=(n,st,to)=>sl.filter(x=>x.n===n&&!R_[x.i]).forEach(x=>{R_[x.i]={st,to}});
  txt.split(/\+|،|,|؛|\n|\.(?!\d)| و(?=(?:تم|تبديل|حصه|حصة|شراء|تنازل)\b)/).map(c=>(c||'').trim()).filter(Boolean).forEach(c=>{const F=herFind(c,names),H=F.filter(f=>hold.includes(f.n)),hs=c.search(/حص[ةه]/);
    const after=k=>{const i=c.search(k);if(i<0)return null;const m=c.slice(i).match(k);return F.find(f=>f.at>=i+m[0].length)||null};
    const share=()=>{if(hs<0)return [];return F.filter(f=>f.at>hs&&hold.includes(f.n)).slice(0,1).map(f=>f.n)};
    if(/مرهون/.test(c)){(share().length?share():H.slice(0,1).map(f=>f.n)).forEach(n=>set(n,'mort',''));return}
    if(/تبديل|البدل|بدل /.test(c)){const x=share()[0]||(H[0]||{}).n;if(!x)return;const z=(after(/ مع /)||F.find(f=>f.n!==x)||{}).n;if(z&&z!==x)set(x,'swap',z);return}
    if(/تنازل/.test(c)){const x=share()[0]||(H[0]||{}).n;if(!x)return;const z=(after(/ (ل|الي|لصالح) ?/)||F.find(f=>f.n!==x)||{}).n;if(z&&z!==x)set(x,'ceded',z);return}
    if(/شراء|الشراء|اشتر|البيع (الي|ل)/.test(c)){const y=(after(/من قبل|من طرف/)||after(/اشتر[يا]ه? /)||after(/البيع (الي|ل) ?/)||{}).n;if(!y)return;
      const sel=share().filter(n=>n!==y);(sel.length?sel:hold.filter(n=>n!==y)).forEach(n=>set(n,'bought',y))}});return R_}
const herCntW=n=>n===1?'حصة':n===2?'حصتين':n+' حصص';
function herOwnH(l){const S_=herSlots(l),tot=herN(S_),O={};S_.forEach(x=>{if(!x.now)return;(O[x.now]=O[x.now]||[]).push(x)});const own=Object.keys(O),sold=S_.filter(x=>!x.now&&x.st!=='waqf'),wq=S_.filter(x=>x.st==='waqf'),us=S_.filter(x=>x.st==='use');
  const how=o=>{const L=O[o],mine=herN(L.filter(x=>x.n===o)),g={};L.filter(x=>x.n!==o).forEach(x=>{const k=x.st+'|'+x.n;g[k]=(g[k]||0)+(x.f??1)});
    return [mine?(mine>1?'حصصه الأصلية ('+mine+')':'حصته الأصلية'):'',...Object.keys(g).map(k=>{const [st,n]=k.split('|'),c=g[k];return (c%1?herQ(c)+' حصة ':c>1?herCntW(c)+' ':'حصة ')+n+' ('+({bought:'شراء',swap:'تبديل',ceded:'تنازل'}[st]||'')+')'})].filter(Boolean).join(' + ')};
  const auto=S_.some(x=>x.auto);
  return `<div class="hown">${own.map(o=>{const m=O[o].filter(x=>x.st==='mort').length;return `<div class="howr">${herPill(o)}<b class="howf">${Math.abs(herN(O[o])-tot)<1e-9?'كاملة':herQ(herN(O[o]))+' من '+tot}</b>${m?`<span class="howm">🔒 ${m===O[o].length?'مرهونة':herCntW(m)+' مرهونة'}</span>`:''}</div>`}).join('')||'<span class="mut">ما ضل إشي للعيلة</span>'}</div>
   <div class="howt">${own.map(o=>`<div><b>${esc(o)}:</b> ${esc(how(o))}</div>`).join('')}${sold.length?`<div class="neg">⛔ ${herCntW(sold.length)} انباعت لبرّا العيلة (${[...new Set(sold.map(x=>x.n))].map(esc).join('، ')})</div>`:''}${us.length?`<div data-lgs="color:#2b8a3e">🌿 ${us.map(x=>'حصة '+esc(x.n)+': انتفاع لـ '+esc(x.to||'؟')+' (الملكية بتضل لـ'+esc(x.n)+')').join('، ')}</div>`:''}${wq.length?`<div data-lgs="color:#5f3dc4">🕌 ${herCntW(wq.length)} صدقة جارية (${[...new Set(wq.map(x=>x.n))].map(esc).join('، ')})</div>`:''}${auto?'<div class="mut howa">📖 من الملاحظات · للتصحيح: «وضعها هلأ» بالقطعة</div>':''}</div>`}
const EST=()=>{const h=HER();if(!h.estate)h.estate={title:'',assets:[],willPct:0,willHolder:'',willNote:'',deductions:[],heirs:[],payments:[],notes:''};const e=h.estate;['assets','deductions','heirs','payments'].forEach(k=>e[k]=e[k]||[]);return e};
const r2=v=>Math.round(v*100)/100;
function estCalc(){const e=EST(),cur='JOD',total=sum(e.assets,a=>+a.amt||0),will=r2(total*(+e.willPct||0)/100),ded=sum(e.deductions,d=>+d.amt||0),dist=r2(total-will-ded);
  const units=sum(e.heirs,h=>h.sex==='m'?2:1),unit=units?dist/units:0,share=h=>r2(unit*(h.sex==='m'?2:1));
  const holders=[...new Set(e.assets.map(a=>a.holder).concat(e.heirs.map(h=>h.payer)).filter(Boolean))];
  const H=holders.map(n=>{const held=sum(e.assets.filter(a=>a.holder===n),a=>+a.amt||0),wl=e.willHolder===n?will:0,dd=sum(e.deductions.filter(d=>d.by===n),d=>+d.amt||0),pays=e.heirs.filter(h=>h.payer===n),out=sum(pays,share);return{n,held,will:wl,ded:dd,net:r2(held-wl-dd),pays,out:r2(out),bal:r2(held-wl-dd-out)}});
  /* التسويات: اللي عنده زيادة بيدفع للي إله */
  const pos=H.filter(x=>x.bal>0.005).map(x=>({n:x.n,v:x.bal})),neg=H.filter(x=>x.bal<-0.005).map(x=>({n:x.n,v:-x.bal})),tr=[];
  for(const p of pos)for(const q of neg){if(p.v<0.005)break;if(q.v<0.005)continue;const v=r2(Math.min(p.v,q.v));tr.push({from:p.n,to:q.n,v});p.v=r2(p.v-v);q.v=r2(q.v-v)}
  const paidTo=n=>sum(e.payments.filter(p=>p.type==='share'&&p.to===n),p=>+p.amt||0),willSpent=sum(e.payments.filter(p=>p.type==='will'),p=>+p.amt||0),settled=(a,b)=>sum(e.payments.filter(p=>p.type==='settle'&&p.from===a&&p.to===b),p=>+p.amt||0);
  H.forEach(x=>{x.now=r2(x.bal-sum(e.payments.filter(p=>p.type==='settle'&&p.from===x.n),p=>+p.amt||0)+sum(e.payments.filter(p=>p.type==='settle'&&p.to===x.n),p=>+p.amt||0))});
  return{e,cur,total,will,ded,dist,units,unit,share,H,tr,paidTo,willSpent,willLeft:r2(will-willSpent),settled}}
function herEstate(){const c=estCalc(),e=c.e,C=c.cur;
  if(!e.assets.length&&!e.heirs.length)return `<section class="panel"><h3>⚖️ التركة والوصية</h3><p class="mut">سجّل الأصول (مين ماسك شو)، ونسبة الوصية، والورثة، وبيتحسب التوزيع والتسويات لحالهم.</p><div class="tool"><button class="btn" data-lg-click="159">＋ أصل</button><button class="btn sec" data-lg-click="160">＋ وارث</button><button class="btn sec" data-lg-click="161">⚙️ الوصية</button></div></section>`;
  const kpi=`<div class="hkpi"><div><small>💰 إجمالي التركة</small><b>${fmt(c.total)} ${C}</b><span>${e.assets.length} أصل</span></div><div><small>📜 الوصية ${+e.willPct||0}%</small><b>${fmt(c.will)}</b><span>لدى ${esc(e.willHolder||'—')} · باقي ${fmt(c.willLeft)}</span></div><div><small>➖ خصومات</small><b>${fmt(c.ded)}</b><span>${e.deductions.map(d=>esc(d.desc)).join('، ')||'—'}</span></div><div><small>⚖️ الباقي للتوزيع</small><b>${fmt(c.dist)}</b><span>${c.units} حصة · الحصة ${fmt(c.unit)}</span></div><div class="hsx"><small>👨 نصيب الذكر</small><b>${fmt(c.unit*2)}</b><span>👩 نصيب الأنثى ${fmt(c.unit)}</span></div></div>`;
  const holders=`<div class="eholders">${c.H.map(x=>{const st=x.now>0.01?`<span class="ebal pos">💼 باقي عنده ${fmt(x.now)}</span>`:x.now<-0.01?`<span class="ebal neg">⬅ إله ${fmt(-x.now)}</span>`:`<span class="ebal ok">✓ مسكّر${Math.abs(x.bal)>0.01?' (بعد التسوية)':''}</span>`;
    return `<article class="eh" data-lgs="--hc:${herColor(x.n)}"><header><span class="hav" data-lgs="--hc:${herColor(x.n)}">${miniPic(x.n,24)}${esc(x.n)}</span>${st}</header>
     <div class="erows">${e.assets.filter(a=>a.holder===x.n).map(a=>`<div class="er" data-lg-click="162" data-x162_0="${a.id}"><span>📥 ${esc(a.desc)}${+a.usd?` <small class="mut">(${fmt(a.usd)} $)</small>`:''}</span><b>${fmt(a.amt)}</b></div>`).join('')}
      ${x.will?`<div class="er neg"><span>📜 الوصية ${+e.willPct}% (بتضل عنده)</span><b>−${fmt(x.will)}</b></div>`:''}${e.deductions.filter(d=>d.by===x.n).map(d=>`<div class="er neg" data-lg-click="163" data-x163_0="${d.id}"><span>➖ ${esc(d.desc)}</span><b>−${fmt(d.amt)}</b></div>`).join('')}
      <div class="er tot"><span>للتوزيع من عنده</span><b>${fmt(x.net)}</b></div></div>
     <div class="epays">${x.pays.map(h=>{const sh=c.share(h),pd=c.paidTo(h.name),rm=r2(sh-pd);return `<div class="ep" data-lg-click="164" data-x164_0="${h.id}">${herPill(h.name,1)}<small>${h.sex==='m'?'👨':'👩'}</small><b>${fmt(sh)}</b>${pd?`<span class="est ${rm<=0.01?'pos':'ewarn'}">${rm<=0.01?'✓ وصلها':'وصل '+fmt(pd)+' · باقي '+fmt(rm)}</span>`:''}</div>`}).join('')||'<span class="mut">ما عليه ورثة</span>'}</div>
     <footer><span>بيدفع للورثة</span><b>${fmt(x.out)}</b></footer></article>`}).join('')}</div>`;
  const trs=c.tr.length?`<section class="panel"><h3>🔄 التسويات بين الماسكين</h3><div class="etr">${c.tr.map(t=>{const d=c.settled(t.from,t.to),rm=r2(t.v-d);return `<div class="et">${herPill(t.from)}<span class="ea">← بيدفع ←</span>${herPill(t.to)}<b>${fmt(t.v)} ${C}</b>${d?`<span class="${rm<=0.01?'pos':'ewarn'}">${rm<=0.01?'✓ انسدّت':'انسدّ '+fmt(d)}</span>`:`<button class="btn sec sm" data-lg-click="165" data-x165_0="${esc(t.from)}" data-x165_1="${esc(t.to)}" data-x165_2="${t.v}">سجّل إنها انسدّت</button>`}</div>`}).join('')}</div></section>`:'';
  const heirs=e.heirs.map(h=>({h,sh:c.share(h),pd:c.paidTo(h.name)}));
  const allPaid=e.heirs.length&&e.heirs.every(h=>c.share(h)-c.paidTo(h.name)<=0.01),allSet=c.tr.every(t=>t.v-c.settled(t.from,t.to)<=0.01);
  const wb=c.will>0.005?`<section class="ewill ${c.willLeft<=0.01?'done':''}"><div class="ewi">📜</div><div class="ewm"><small>الوصية ${+e.willPct||0}% ${c.willLeft<=0.01?'– انصرفت كاملة':'– لسا ما انصرفت'}</small><b>${fmt(c.willLeft)} ${C}</b><span>${c.willLeft>0.01?'موجودة لدى <strong>'+esc(e.willHolder||'—')+'</strong> حتى إنفاذ الوصية':'✓ انصرفت'}${c.willSpent?' · انصرف منها '+fmt(c.willSpent):''}</span></div>
    <div class="ews">${allPaid?'<span class="pos">✅ كل الحصص وصلت أصحابها</span>':'<span class="ewarn">⏳ فيه حصص لسا ما وصلت</span>'}${c.tr.length?(allSet?'<span class="pos">✅ التسويات انسدّت</span>':'<span class="ewarn">⏳ فيه تسويات</span>'):''}</div>
    ${c.willLeft>0.01?`<button class="btn sm" data-lg-click="166" data-x166_0="${esc(e.willHolder||'')}">＋ صرف من الوصية</button>`:''}</section>`:'';
  return kpi+wb+`<div class="tool"><button class="btn" data-lg-click="167">＋ دفعة / تحويل</button><button class="btn sec" data-lg-click="168">＋ أصل</button><button class="btn sec" data-lg-click="169">＋ وارث</button><button class="btn sec" data-lg-click="170">＋ خصم</button><button class="btn sec" data-lg-click="171">⚙️ الوصية والعنوان</button><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="172">🖨 تقرير التوزيع</button></div>
   ${e.title?`<h3 class="hsec">⚖️ ${esc(e.title)}</h3>`:''}${e.willNote?`<div class="note">📜 ${esc(e.willNote)}</div>`:''}
   ${holders}${trs}
   <div class="grid2"><section class="panel"><h3>👥 الورثة (${heirs.length})</h3>${table([{l:'الوارث',f:x=>herPill(x.h.name)+' '+pxTag('h:'+x.h.id)},{l:'',f:x=>x.h.sex==='m'?'👨 ذكر':'👩 أنثى'},{l:'الحصة',n:1,f:x=>fmt(x.sh)},{l:'بيدفعله',f:x=>esc(x.h.payer||'')},{l:'وصله',n:1,f:x=>x.pd?fmt(x.pd):''},{l:'الباقي',n:1,f:x=>{const r=r2(x.sh-x.pd);return `<b class="${r<=0.01?'pos':''}">${r<=0.01?'✓':fmt(r)}</b>`}}],heirs)}</section>
   <section class="panel"><h3>📜 الوصية (${+e.willPct||0}%)</h3><div class="sumlist"><div><span>المبلغ</span><b>${fmt(c.will)} ${C}</b></div><div><span>موجودة لدى</span><b>${esc(e.willHolder||'—')}</b></div><div><span>انصرف منها</span><b>${fmt(c.willSpent)}</b></div><div><span>الباقي لإنفاذ الوصية</span><b class="pos">${fmt(c.willLeft)}</b></div></div>
    <div class="tool" data-lgs="margin:10px 0 0"><button class="btn sec sm" data-lg-click="173" data-x173_0="${esc(e.willHolder||'')}">＋ صرف من الوصية</button></div></section></div>
   <section class="panel"><h3>🧾 سجل الدفعات والتحويلات (${e.payments.length})</h3>${e.payments.length?table([{l:'التاريخ',f:p=>esc(p.date||'')},{l:'النوع',f:p=>({share:'💸 حصة وارث',settle:'🔄 تسوية',will:'📜 من الوصية',other:'📝 أخرى'})[p.type]||''},{l:'من',f:p=>herPill(p.from,1)},{l:'إلى',f:p=>herPill(p.to,1)},{l:'المبلغ',n:1,f:p=>fmt(p.amt)+' '+esc(p.cur||C)},{l:'ملاحظة',f:p=>`<span class="mut">${esc(p.note||'')}</span>`},{l:'',f:p=>`<button class="btn sec sm" data-lg-click="174" data-x174_0="${p.id}">تعديل</button>`}],e.payments.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))):'<span class="mut">ما فيه دفعات مسجّلة.</span>'}</section>
   <section class="panel"><h3>📎 ملفات الوصية</h3><div class="mut" data-lgs="font-size:12.5px">الفتوى، تسجيلات صوتية، صور الأوراق، أي ملف يخص الوصية. كلها مشفّرة.</div>${attBoxHTML('herEstate','estate')}</section>
   ${e.notes?`<section class="panel"><h3>📝 ملاحظات</h3><div data-lgs="white-space:pre-line;line-height:1.9">${esc(e.notes)}</div></section>`:''}`}
const estHolders=()=>[...new Set(EST().assets.map(a=>a.holder).concat(EST().heirs.map(h=>h.payer)).concat(famShorts()).filter(Boolean))];
A.estSet=()=>{const e=EST();openForm('⚙️ التركة والوصية',[{k:'title',l:'العنوان',t:'text',wide:1},{k:'willPct',l:'نسبة الوصية %',t:'number'},{k:'willHolder',l:'الوصية موجودة لدى',t:'list',o:estHolders},{k:'willNote',l:'تفاصيل الوصية / الفتوى',t:'textarea',wide:1},{k:'notes',l:'ملاحظات',t:'textarea',wide:1}],{...e},o=>{e.title=o.title;e.willPct=num(o.willPct);e.willHolder=o.willHolder;e.willNote=o.willNote;e.notes=o.notes})};
A.estAsset=id=>{const e=EST(),a=id?e.assets.find(x=>x.id===id):null;openForm(a?'✏️ أصل':'💰 أصل من التركة',[{k:'holder',l:'موجود لدى / مين ماسكه',t:'list',o:estHolders,req:1},{k:'desc',l:'البيان',t:'text',req:1,wide:1},{k:'amt',l:'المبلغ (دينار)',t:'number',req:1},{k:'usd',l:'بالدولار (إذا كان)',t:'number'}],a||{},o=>{o.amt=num(o.amt);o.usd=num(o.usd);if(a)Object.assign(a,o);else e.assets.push({id:uid(),...o})});if(a)estDelBtn('assets',a.id)};
A.estDed=id=>{const e=EST(),d=id?e.deductions.find(x=>x.id===id):null;openForm(d?'✏️ خصم':'➖ خصم من التركة',[{k:'desc',l:'البيان',t:'text',req:1,wide:1},{k:'amt',l:'المبلغ',t:'number',req:1},{k:'by',l:'دفعه مين',t:'list',o:estHolders}],d||{},o=>{o.amt=num(o.amt);if(d)Object.assign(d,o);else e.deductions.push({id:uid(),...o})});if(d)estDelBtn('deductions',d.id)};
A.estHeir=id=>{const e=EST(),h=id?e.heirs.find(x=>x.id===id):null;openForm(h?'✏️ وارث':'👤 وارث',pxF('h',[{k:'name',l:'الاسم',t:'list',o:famShorts,req:1},{k:'sex',l:'',t:'select',o:()=>[{v:'m',l:'👨 ذكر (حصتين)'},{v:'f',l:'👩 أنثى (حصة)'}]},{k:'payer',l:'بيدفعله مين',t:'list',o:estHolders}]),h||{sex:'m'},o=>{if(h)Object.assign(h,o);else e.heirs.push({id:uid(),...o})});if(h)estDelBtn('heirs',h.id)};
A.estPay=async(pre,id)=>{const e=EST(),p=id?e.payments.find(x=>x.id===id):null,v=p||Object.assign({date:today(),type:'share',cur:'JOD'},pre||{});
  openForm(p?'✏️ دفعة':'💸 دفعة / تحويل',[{k:'type',l:'النوع',t:'select',o:()=>[{v:'share',l:'💸 حصة لوارث'},{v:'settle',l:'🔄 تسوية بين الماسكين'},{v:'will',l:'📜 صرف من الوصية'},{v:'other',l:'📝 أخرى'}]},{k:'date',l:'التاريخ',t:'date'},{k:'from',l:'من',t:'list',o:estHolders},{k:'to',l:'إلى',t:'list',o:()=>[...new Set(estHolders().concat(e.heirs.map(h=>h.name)))]},{k:'amt',l:'المبلغ',t:'number',req:1},{k:'cur',l:'العملة',t:'select',o:()=>cfgS().currencies},{k:'note',l:'ملاحظة',t:'text',wide:1}],v,o=>{o.amt=num(o.amt);if(p)Object.assign(p,o);else e.payments.push({id:uid(),...o})});if(p)estDelBtn('payments',p.id)};
function estDelBtn(k,id){setTimeout(()=>{const f=$('#fft');if(f)f.insertAdjacentHTML('beforeend',`<button class="btn red sm" type="button" data-lg-click="175" data-x175_0="${k}" data-x175_1="${id}">حذف</button>`)},30)}
A.estDel=async(k,id)=>{const L=EST()[k],i=L.findIndex(x=>x.id===id);if(i<0)return;if(!(await ask('حذف هالسطر؟',{title:'حذف',ok:'حذف',danger:true})))return;closeM(true);const [row]=L.splice(i,1);save();render();toast('انحذف',()=>{L.splice(i,0,row);save();render()})};
A.repEstate=()=>{const c=estCalc(),e=c.e;
  repWin(e.title||'توزيع التركة والوصية',today(),kp([['إجمالي التركة',fmt(c.total)],['الوصية '+(+e.willPct||0)+'%',fmt(c.will)],['الخصومات',fmt(c.ded)],['الباقي للتوزيع',fmt(c.dist)],['عدد الحصص',c.units],['نصيب الذكر',fmt(c.unit*2)],['نصيب الأنثى',fmt(c.unit)]])+
   '<h3>💰 الأصول</h3>'+rt([{l:'لدى',k:'holder'},{l:'البيان',k:'desc'},{l:'دينار',n:1,f:a=>fmt(a.amt)},{l:'دولار',n:1,f:a=>+a.usd?fmt(a.usd):''}],e.assets)+
   '<h3>👥 التوزيع</h3>'+rt([{l:'الوارث',f:h=>esc(h.name)},{l:'',f:h=>h.sex==='m'?'ذكر':'أنثى'},{l:'الحصة',n:1,f:h=>fmt(c.share(h))},{l:'بيدفعله',k:'payer'},{l:'وصله',n:1,f:h=>fmt(c.paidTo(h.name))},{l:'الباقي',n:1,f:h=>fmt(r2(c.share(h)-c.paidTo(h.name)))}],e.heirs)+
   '<h3>💼 الماسكين</h3>'+rt([{l:'الاسم',k:'n'},{l:'ماسك',n:1,f:x=>fmt(x.held)},{l:'الوصية',n:1,f:x=>x.will?fmt(x.will):''},{l:'خصم',n:1,f:x=>x.ded?fmt(x.ded):''},{l:'بيدفع',n:1,f:x=>fmt(x.out)},{l:'الرصيد',n:1,f:x=>fmt(x.bal)}],c.H)+
   (c.tr.length?'<h3>🔄 التسويات</h3>'+rt([{l:'من',k:'from'},{l:'إلى',k:'to'},{l:'المبلغ',n:1,f:t=>fmt(t.v)}],c.tr):'')+
   (e.notes?'<h3>📝 ملاحظات</h3><div data-lgs="white-space:pre-line">'+esc(e.notes)+'</div>':''))};
const TR=()=>{S.tree=S.tree||{};S.tree.p=S.tree.p||[];S.tree.m=S.tree.m||[];return S.tree};
const tp=id=>TR().p.find(x=>x.id===id);
const tFam=x=>x&&x.famId&&S.her&&(S.her.fam||[]).find(f=>f.id===x.famId);
const tPerson=x=>{if(!x)return null;if(x.pid&&person(x.pid))return person(x.pid);const f=tFam(x);return f&&f.pid&&person(f.pid)||null};
const P=id=>D.p.find(x=>x.id===id),kids=x=>D.p.filter(c=>c.fa===x.id||c.mo===x.id).sort((a,b)=>String(a.dob||'9').localeCompare(String(b.dob||'9'))),sps=x=>D.m.filter(m=>m.a===x.id||m.b===x.id).map(m=>P(m.a===x.id?m.b:m.a)).filter(Boolean);
const yrs=x=>{const y=d=>d?String(d).slice(0,4):'';return x.dod?(x.dobA?'~':'')+(y(x.dob)||'؟')+' – '+(x.dodA?'~':'')+y(x.dod):(x.dob?(x.dobA?'~':'')+y(x.dob):'')};
const av=(x,s)=>x.photo?'<img class="av" src="'+x.photo+'" data-lgs="width:'+s+'px;height:'+s+'px">':'<span class="av" data-lgs="width:'+s+'px;height:'+s+'px">'+es((x.name||'?')[0])+'</span>';
function card(id){const x=P(id),n=a=>a.map(o=>'<a href="#" data-lg-click="176" data-x176_0="'+o.id+'">'+es(o.name)+'</a>').join('، ')||'—';const d=document.createElement('div');d.className='dlg';d.onclick=e=>{if(e.target===d)d.remove()};
 d.innerHTML='<div><div data-lgs="text-align:center">'+av(x,96).replace('class="av"','class="av" data-lgs="margin:auto;width:96px;height:96px"')+'<h2 data-lgs="margin:6px 0 0">'+(x.dod?'🕊 ':'')+es(x.full||x.name)+'</h2><div class="mut">'+es(yrs(x))+(x.burial?' · '+es(x.burial):'')+'</div></div><p><b>الأب والأم:</b> '+n([P(x.fa),P(x.mo)].filter(Boolean))+'<br><b>الزوج/ة:</b> '+n(sps(x))+'<br><b>الأبناء:</b> '+n(kids(x))+'</p>'+(x.note?'<p>'+es(x.note)+'</p>':'')+'<button class="btn" data-lg-click="177" data-lgs="width:100%">إغلاق</button></div>';
 document.querySelectorAll('.dlg').forEach(e=>e.remove());document.body.appendChild(d)}
const xDate=v=>{if(v==null||v==='')return '';if(v instanceof Date&&!isNaN(v))return iso(v);if(typeof v==='number'){if(v>1000&&v<3000)return v+'-01-01';const d=new Date(Math.round((v-25569)*864e5));return isNaN(d)?'':iso(d)}
  v=String(v).trim();let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');m=v.match(/^(\d{4})$/);if(m)return m[1]+'-01-01';return ''};
const RG=()=>S.reg=S.reg||[];const rg=id=>RG().find(c=>c.id===id);
const RG_MAP={p:{name:'name',phone:'phone',rel:'rel',country:'country'},f:{full:'name',nameEn:'nameEn',dob:'dob',dod:'dod',nat:'nat'},t:{full:'full',nameEn:'nameEn',dob:'dob',dod:'dod',nat:'country',g:'g',job:'job',nick:'nick'},m:{full:'name',dob:'dob',dod:'dod',g:'g',job:'job',nick:'nick'}};
const rgIsP=p=>p.kind!=='item'&&!/^(بنك|جهة \/ شركة)$/.test(p.tag||'');
let RGX=null;const rgFam=id=>id&&(RGX?RGX.f.get(id):((S.her&&S.her.fam)||[]).find(f=>f.id===id));const rgTr=id=>id&&(RGX?RGX.t.get(id):((S.tree&&S.tree.p)||[]).find(x=>x.id===id));const rgMt=id=>id&&(RGX?RGX.M.get(id):(S.mort||[]).find(x=>x.id===id));const rgPp=id=>id&&(RGX?RGX.P.get(id):person(id));
const rgRec=(c,k)=>k==='p'?rgPp(c.pid):k==='f'?rgFam(c.famId):k==='m'?rgMt(c.mId):rgTr(c.trId);
const rgGet=(k,rec,rf)=>k==='m'&&rf==='dob'&&rec.dobA?'':rec[rf]==null?'':rec[rf];
const rgSet=(k,rec,rf,v)=>{rec[rf]=v;if(k==='m'&&rf==='dob'){rec.dobA=/-01-01$/.test(v)?'1':'';rec.ageAt=''}if(k==='m'&&rf==='dod')mtSeq(rec)};
const rgNew=o=>{const c={id:uid(),no:0,b:{},cf:{},...o};if(!c.no){S.pseq=(+S.pseq||0)+1;c.no=S.pseq}RG().push(c);return c};
function rgEnsure(){let n=0;const R_=RG();
  R_.forEach(c=>{if(c.pid&&!person(c.pid)){c.pid='';delete c.b.p;n++}if(c.famId&&!rgFam(c.famId)){c.famId='';delete c.b.f;n++}if(c.trId&&!rgTr(c.trId)){c.trId='';delete c.b.t;n++}});
  S.people.filter(rgIsP).forEach(p=>{if(!R_.some(c=>c.pid===p.id)){rgNew({pid:p.id,no:p.no});n++}});
  ((S.her&&S.her.fam)||[]).filter(f=>f.id&&(f.short||f.name)).forEach(f=>{let c=R_.find(c=>c.famId===f.id);if(!c){c=f.pid&&R_.find(c=>c.pid===f.pid&&!c.famId);if(c)c.famId=f.id;else rgNew({famId:f.id});n++}
    else if(f.pid&&!c.pid){const o=R_.find(x=>x.pid===f.pid);if(o&&o!==c&&!o.famId&&!(o.trId&&c.trId)){rgJoin(o,c);n++}}});
  ((S.tree&&S.tree.p)||[]).filter(x=>x.id&&(x.name||x.full)).forEach(x=>{if(R_.some(c=>c.trId===x.id))return;const c=(x.famId&&R_.find(c=>c.famId===x.famId&&!c.trId))||(x.pid&&R_.find(c=>c.pid===x.pid&&!c.trId));if(c)c.trId=x.id;else rgNew({trId:x.id});n++});
  return n}
function rgSyncOne(c){let n=0;c.b=c.b||{};c.cf=c.cf||{};const Z=v=>v==null?'':v;
  const ks=['p','f','t','m'].filter(k=>rgRec(c,k));
  ks.forEach(k=>{const rec=rgRec(c,k),B=c.b[k]=c.b[k]||{};Object.entries(RG_MAP[k]).forEach(([f,rf])=>{const v=rgGet(k,rec,rf);
    if(B[f]===undefined){if(!Z(c[f])&&v){c[f]=v;n++}else if(v&&Z(c[f])!==v)c.cf[k+'.'+f]=v;B[f]=v;n++}
    else if(v!==B[f]){if(c.cf[k+'.'+f]!==undefined){c.cf[k+'.'+f]=v;if(v===Z(c[f]))delete c.cf[k+'.'+f]}else c[f]=v;B[f]=v;n++}})});
  ks.forEach(k=>{const rec=rgRec(c,k),B=c.b[k];Object.entries(RG_MAP[k]).forEach(([f,rf])=>{if(c.cf[k+'.'+f]!==undefined)return;const v=Z(c[f]),cv=rgGet(k,rec,rf);if(k==='m'&&f==='dob'&&rec.dobA&&(/-01-01$/.test(v)||rec.dob===v))return;if(cv!==v){if(!v&&(f==='name'||f==='g'||k==='m')){c[f]=cv;return}rgSet(k,rec,rf,v);n++}if(B[f]!==v){B[f]=v;n++}})});
  Object.keys(c.cf).forEach(x=>{if(!rgRec(c,x[0])||c.cf[x]===Z(c[x.slice(2)])){delete c.cf[x];n++}});
  if(c.pid){const f=rgFam(c.famId),t=rgTr(c.trId);if(f&&f.pid!==c.pid){f.pid=c.pid;n++}if(t&&t.pid!==c.pid){t.pid=c.pid;n++}}
  const t=rgTr(c.trId);if(t&&c.famId&&t.famId!==c.famId){t.famId=c.famId;n++}return n}
function regSync(){if(!S||!S.regOn)return 0;const DX=rgDX();let n=0;RGX={f:new Map(((S.her&&S.her.fam)||[]).map(x=>[x.id,x])),t:new Map(((S.tree&&S.tree.p)||[]).map(x=>[x.id,x])),M:DX.M,P:DX.P};try{n=rgEnsure()+(S.regM?rgEnsureM():0);RG().forEach(c=>{n+=rgSyncOne(c);n+=rgPull(c,DX)})}finally{RGX=null}if(n)setTimeout(()=>S&&autoSave(),0);return n}
const rgCanJoin=(a,b)=>a!==b&&!(a.pid&&b.pid)&&!(a.famId&&b.famId)&&!(a.trId&&b.trId)&&!(a.mId&&b.mId)&&!(a.hId&&b.hId);
function rgJoin(a,b){['pid','famId','trId','mId','hId'].forEach(k=>{if(!a[k]&&b[k])a[k]=b[k]});a.oldNos=[...(a.oldNos||[]),b.no,...(b.oldNos||[])];
  ['p','f','t','m'].forEach(k=>{if(b.b&&b.b[k]&&!(a.b||{})[k]){a.b=a.b||{};delete a.b[k]}});if((b.docs||[]).length)a.docs=[...(a.docs||[]),...b.docs];['city','email','note','roles','photo','mom','pob','marital','phone2'].forEach(k=>{if(!a[k]&&b[k])a[k]=b[k]});['full','idNo','pass','job','nick','nat','nameEn','dob','dod','phone','rel','country','g'].forEach(k=>{if(!a[k]&&b[k])a[k]=b[k]});S.reg=RG().filter(x=>x!==b)}
const MT=()=>S.mort||(S.mort=[]),mtX=id=>MT().find(x=>x.id===id);
const MT_KIN=['أب','أم','جد','جدة','أخ','أخت','ابن','بنت','زوج','زوجة','عم','عمة','خال','خالة','ابن عم','بنت عم','ابن خال','بنت خال','ابن أخ','ابن أخت','نسيب','قريب من العائلة','جار','صديق','من أهل البلد'];
const MT_CAUSE=['مرض عام','جلطة','جلطة دماغية','سرطان','فجأة','هرم','طبيعي','حادث سير','حادث عمل','شهيد','قتل','غير معروف'];
const mtN=s=>String(s||'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^ء-يa-z0-9 ]/gi,' ').replace(/\s+/g,' ').trim();
function mtSeq(x){if(!x.dod){x.seq='';return}const same=MT().filter(o=>o!==x&&o.dod===x.dod&&o.seq);if(x.seq&&x.seqD===x.dod&&!same.some(o=>o.seq===x.seq))return;x.seq=Math.max(0,...same.map(o=>+o.seq))+1;x.seqD=x.dod}
const mtNo=x=>x.dod&&x.seq?x.seq+x.dod.slice(8,10)+x.dod.slice(5,7)+x.dod.slice(0,4):'';
const mtAge=x=>{if(x.ageAt)return +x.ageAt;if(!x.dob||!x.dod)return null;const y=+x.dod.slice(0,4)-+x.dob.slice(0,4),a=x.dobA||x.dob.slice(5)<=x.dod.slice(5)?y:y-1;return a>=0&&a<130?a:null};
const mtDob=x=>x.dob?(x.dobA?x.dob.slice(0,4):x.dob):'';
const mtAv=(x,s)=>x.photo?`<img class="mtav" src="${x.photo}" alt="صورة ${esc(x.name)}" data-mtz="1" data-lgs="width:${s}px;height:${s}px">`:`<span class="mtav no" data-mtz="1" data-lgs="width:${s}px;height:${s}px;font-size:${Math.max(8,Math.round(s*.2))}px">${x.g==='f'?'رحمها':'رحمه'}<br>الله</span>`;
const MT_BANDS=[['أقل من 18',0,17],['18 – 39',18,39],['40 – 59',40,59],['60 – 74',60,74],['75 – 89',75,89],['90 وأكثر',90,200]];
const mtTitle=x=>x.g==='f'?'المرحومة':'المرحوم';
const mtMiss=x=>[['dob','الميلاد'],['dod','الوفاة'],['cause','السبب'],['kin','صلة القرابة']].filter(k=>k[0]==='dob'?mtAge(x)==null:!x[k[0]]).map(k=>k[1]);
const MT_VIEW=[['cards','🪪','بطاقات'],['table','📋','كشف'],['photo','🖼','صور'],['year','📅','حسب السنة'],['fam','👨‍👩‍👧','حسب العائلة'],['age','🎂','حسب العمر']];
const MT_SORT=[['dod','تاريخ الوفاة',-1],['name','الاسم',1],['age','العمر',-1],['fam','العائلة',1],['kin','صلة القرابة',1],['dob','الميلاد',1],['pod','المكان',1],['cause','السبب',1]];
const mtUI=()=>{if(!ST.mtU){let u={};try{u=JSON.parse(localStorage.getItem('jl_mort')||'{}')}catch(e){}ST.mtU={v:MT_VIEW.some(x=>x[0]===u.v)?u.v:'cards',s:MT_SORT.some(x=>x[0]===u.s)?u.s:'dod',d:u.d===1||u.d===-1?u.d:-1}}return ST.mtU};
const mtUS=()=>{try{localStorage.setItem('jl_mort',JSON.stringify(mtUI()))}catch(e){}render()};
A.mtV=v=>{mtUI().v=v;mtUS()};
A.mtS=k=>{const u=mtUI();if(u.s===k)u.d=-u.d;else{u.s=k;u.d=MT_SORT.find(x=>x[0]===k)[2]}mtUS()};
function mtCmp(){const {s,d}=mtUI(),val=x=>s==='age'?mtAge(x):s==='name'||s==='fam'||s==='kin'||s==='pod'||s==='cause'?mtN(x[s]):x[s]||'',none=v=>v===''||v==null;
  return (a,b)=>{const p=val(a),q=val(b),n=none(p)-none(q);if(n)return n;const c=none(p)?0:typeof p==='number'?p-q:p.localeCompare(q,'ar');return c*d||(b.dod||'').localeCompare(a.dod||'')||(+a.seq||0)-(+b.seq||0)}}
const mtCardH=x=>{const a=mtAge(x);return `<article class="mtc ${x.g}" tabindex="0" data-lg-keydown="178" data-x178_0="${x.id}" data-lg-click="179" data-x179_0="${x.id}">${mtAv(x,54)}<div class="mtb"><b>${esc(x.name)}</b><div class="mtm">${x.kin?`<span class="pill">${esc(x.kin)}</span>`:''}${x.fam?`<span>👨‍👩‍👧 ${esc(x.fam)}</span>`:''}${x.cause?`<span>${esc(x.cause)}</span>`:''}</div><div class="mtm"><span>👶 <bdi>${esc(mtDob(x)||'؟')}</bdi></span><span>🕊 <bdi>${esc(x.dod||'؟')}</bdi></span>${x.pod?`<span>📍 ${esc(x.pod)}</span>`:''}</div><small class="mut"><bdi>${mtNo(x)}</bdi></small> ${pxTag('m:'+x.id)}</div><div class="mta"><b>${a==null?'؟':a}</b><small>سنة</small></div>${mtBtns(x)}</article>`};
const mtBtns=x=>`<div class="mtx"><button class="btn sec sm" aria-label="تعديل" data-lg-click="180" data-x180_0="${x.id}">✏️</button><button class="btn red sm" aria-label="حذف" data-lg-click="181" data-x181_0="${x.id}">🗑</button></div>`;
function mtTable(L){const u=mtUI(),C=[['','م',(x,i)=>i+1],['','الرقم',x=>`<bdi>${mtNo(x)}</bdi>`],['name','الاسم',x=>`<span class="mtnm">${mtAv(x,44)}<b>${esc(x.name)}${(t=>t&&'<br>'+t)(pxTag('m:'+x.id))}</b></span>`],['','الجنس',x=>x.g==='f'?'أنثى':'ذكر'],['kin','الصلة',x=>esc(x.kin||'')],['fam','العائلة',x=>esc(x.fam||'')],['dob','👶 الميلاد',x=>`<bdi>${esc(mtDob(x))}</bdi>`],['dod','🕊 الوفاة',x=>`<bdi>${esc(x.dod||'')}</bdi>`],['age','⏳ العمر',x=>mtAge(x)??'؟'],['pod','مكان الوفاة',x=>esc(x.pod||'')],['cause','السبب',x=>esc(x.cause||'')]];
  return `<div class="tw mttb"><table><thead><tr>${C.map(([k,l])=>k?`<th><button type="button" data-lg-click="182" data-x182_0="${k}">${l}${u.s===k?(u.d>0?' ▲':' ▼'):''}</button></th>`:`<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>${L.map((x,i)=>`<tr data-lg-click="183" data-x183_0="${x.id}" data-lgs="cursor:pointer">${C.map(([k,l,f])=>`<td data-l="${l}">${f(x,i)}</td>`).join('')}<td data-l="">${mtBtns(x)}</td></tr>`).join('')}</tbody></table></div>`}
function mtBody(L){const v=mtUI().v;
  if(v==='table')return mtTable(L);
  if(v==='photo')return `<div class="mtalb">${L.map(x=>`<button type="button" class="${x.g}" data-lg-click="184" data-x184_0="${x.id}">${mtAv(x,104)}<b>${esc(x.name)}</b><small>${esc(x.dod?x.dod.slice(0,4):'')}${mtAge(x)!=null?' · '+mtAge(x)+' سنة':''}</small></button>`).join('')}</div>`;
  const cards=a=>`<div class="mtlist">${a.map(mtCardH).join('')}</div>`;
  if(v==='cards')return cards(L);
  const key=x=>v==='year'?(x.dod||'').slice(0,4):v==='fam'?(x.fam||''):(()=>{const a=mtAge(x);return a==null?'':String(MT_BANDS.findIndex(b=>a>=b[1]&&a<=b[2]))})(),G=new Map();
  L.forEach(x=>{const k=key(x);if(!G.has(k))G.set(k,[]);G.get(k).push(x)});
  const ks=[...G.keys()].sort((a,b)=>!a-!b||(v==='year'?b.localeCompare(a):v==='age'?b-a:G.get(b).length-G.get(a).length||a.localeCompare(b,'ar')));
  return ks.map(k=>{const a=G.get(k),s=mtStat(a);return `<details class="mtg" open><summary><b>${esc(!k?'غير معروف':v==='age'?MT_BANDS[+k][0]+' سنة':k)}</b><span>${a.length} · ذكور ${s.m} · إناث ${s.f}${s.avg!=null&&v!=='age'?' · متوسط العمر '+s.avg:''}</span></summary>${cards(a)}</details>`}).join('')}
function mtBar(){const u=mtUI();return `<div class="mtbar" role="toolbar"><div class="mtseg" role="group" aria-label="طريقة العرض">${MT_VIEW.map(([k,ic,l])=>`<button type="button" class="${u.v===k?'on':''}" aria-pressed="${u.v===k}" data-lg-click="185" data-x185_0="${k}">${ic} ${l}</button>`).join('')}</div>
  <div class="mtseg srt" role="group" aria-label="الفرز"><span>الفرز:</span>${MT_SORT.map(([k,l])=>`<button type="button" class="${u.s===k?'on':''}" aria-pressed="${u.s===k}" data-lg-click="186" data-x186_0="${k}">${l}${u.s===k?(u.d>0?' ▲':' ▼'):''}</button>`).join('')}</div></div>`}
function mtList(){const q=mtN(ST.mtQ),f=ST.mtF||{};return MT().filter(x=>(!q||mtN([x.name,x.fam,x.nick,x.kin,x.cause,x.pob,x.pod,mtNo(x)].join(' ')).includes(q))&&(!f.g||x.g===f.g)&&(!f.y||(x.dod||'').slice(0,4)===f.y)&&(!f.fam||x.fam===f.fam)&&(!f.cause||x.cause===f.cause)&&(!f.b||(()=>{const a=mtAge(x);return f.b==='?'?a==null:a!=null&&a>=MT_BANDS[+f.b][1]&&a<=MT_BANDS[+f.b][2]})())&&(!f.miss||mtMiss(x).length)).sort(mtCmp())}
function mtStat(L){const ag=L.map(mtAge).filter(a=>a!=null),grp=k=>{const o={};L.forEach(x=>{const v=k(x);if(v)o[v]=(o[v]||0)+1});return o};
  return{n:L.length,m:L.filter(x=>x.g!=='f').length,f:L.filter(x=>x.g==='f').length,avg:ag.length?Math.round(sum(ag,a=>a)/ag.length):null,max:ag.length?Math.max(...ag):null,min:ag.length?Math.min(...ag):null,agn:ag.length,
   bands:MT_BANDS.map(b=>ag.filter(a=>a>=b[1]&&a<=b[2]).length),yrs:grp(x=>(x.dod||'').slice(0,4)),fam:grp(x=>x.fam),cause:grp(x=>x.cause)}}
A.mtF=(k,v)=>{const f=ST.mtF=ST.mtF||{};f[k]=f[k]===v?'':v;render()};
R.mort=()=>{const L=mtList(),s=mtStat(L),f=ST.mtF||{},all=MT(),act=Object.keys(f).some(k=>f[k])||ST.mtQ,ty=today().slice(0,4);
  const bars=(k,rows)=>{const mx=Math.max(1,...rows.map(r=>r[2]));return `<div class="mtbars">${rows.map(([v,l,n])=>`<button type="button" class="${f[k]===v?'on':''}" data-lg-click="187" data-x187_0="${k}" data-v="${esc(v)}"><span>${esc(l)}</span><i><em data-lgs="width:${n/mx*100}%"></em></i><b>${n}</b></button>`).join('')||'<span class="mut">—</span>'}</div>`};
  const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>[k,k,v]);
  const yr=Object.entries(s.yrs).sort((a,b)=>b[0]-a[0]).map(([k,v])=>[k,k,v]),unk=s.n-s.agn;
  const kpi=(l,v,sub,on)=>`<button type="button" class="mtk ${on?'on':''}" ${l[1]?`data-lg-click="188" data-x188_0="${l[1]}"`:''}><small>${l[0]}</small><b>${v}</b><span>${sub||''}</span></button>`;
  const head=`<section class="mthd"><div class="mtt"><b>🕊 رحمهم الله</b><span>إنّا لله وإنّا إليه راجعون</span></div><div class="mtks">
   ${kpi(['عدد الوفيات'],s.n,act?'حسب الفلتر':'الكل')}${kpi(['ذكور',"A.mtF('g','m')"],s.m,s.n?Math.round(s.m/s.n*100)+'%':'',f.g==='m')}${kpi(['إناث',"A.mtF('g','f')"],s.f,s.n?Math.round(s.f/s.n*100)+'%':'',f.g==='f')}
   ${kpi(['متوسط العمر'],s.avg==null?'—':s.avg,s.agn?'من '+s.agn+' عمرهم معروف':'')}${kpi(['الأكبر / الأصغر'],s.max==null?'—':s.max+' / '+s.min,'سنة')}${kpi(['هالسنة',`A.mtF('y','${ty}')`],all.filter(x=>(x.dod||'').slice(0,4)===ty).length,ty,f.y===ty)}</div></section>`;
  const st=all.length?`<details class="panel mtst" ${ST.mtSt===0?'':'open'} ontoggle="ST.mtSt=this.open?1:0"><summary><b>📊 الإحصائية</b> <span class="mut">اضغط على أي سطر ليصير فلتر</span></summary><div class="mtgr">
   <div><h4>الأعمار</h4>${bars('b',[...MT_BANDS.map((b,i)=>[String(i),b[0],s.bands[i]]),...(unk?[['?','غير معروف',unk]]:[])])}</div><div><h4>السنوات</h4>${bars('y',yr)}</div><div><h4>العائلات</h4>${bars('fam',top(s.fam,8))}</div><div><h4>سبب الوفاة</h4>${bars('cause',top(s.cause,8))}</div></div></details>`:'';
  const tool=`<div class="tool"><button class="btn" data-lg-click="189">＋ إضافة وفاة</button><button class="btn sec" data-lg-click="190">⬆ استيراد إكسل</button><input id="mtq" placeholder="🔍 بحث بالاسم، العائلة، الرقم…" value="${esc(ST.mtQ||'')}" data-lg-input="191" data-lgs="max-width:260px">
   ${act?`<button class="btn sec sm" data-lg-click="192">✕ إلغاء الفلتر</button>`:''}<button class="btn sec sm" data-lg-click="193">${f.miss?'✓ ':''}⚠️ ناقص (${all.filter(x=>mtMiss(x).length).length})</button><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="194">🖨 تقرير</button><button class="btn sec sm" data-lg-click="195">⬇ إكسل</button></div>`;
  const tb=L.length?mtBody(L):`<section class="panel" data-lgs="text-align:center"><p class="mut">${all.length?'ما فيه نتائج بهالفلتر.':'ما فيه سجلات بعد. اضغط «⬆ استيراد إكسل» واختار ملفك، أو «＋ إضافة وفاة».'}</p></section>`;
  return head+tool+(all.length?mtBar():'')+st+tb};
const mtOpts=(k,base)=>()=>[...new Set([...MT().map(x=>x[k]).filter(Boolean),...base])];
const MT_FORM=()=>[{k:'name',l:'الاسم الكامل',t:'text',req:1,wide:1},{k:'g',l:'الجنس',t:'select',o:()=>[{v:'m',l:'ذكر'},{v:'f',l:'أنثى'}]},{k:'kin',l:'صلة القرابة (فيك)',t:'list',o:mtOpts('kin',MT_KIN)},{k:'fam',l:'اسم العائلة',t:'list',o:mtOpts('fam',[])},
  {k:'dob',l:'👶 تاريخ الميلاد',t:'date'},{k:'dod',l:'🕊 تاريخ الوفاة',t:'date'},{k:'ageAt',l:'⏳ العمر',t:'number'},{k:'yob',l:'سنة الميلاد بس (إذا اليوم مش معروف)',t:'number'},{k:'pob',l:'مكان الميلاد',t:'list',o:mtOpts('pob',[])},{k:'pod',l:'مكان الوفاة',t:'list',o:mtOpts('pod',[])},{k:'cause',l:'سبب الوفاة',t:'list',o:mtOpts('cause',MT_CAUSE)},
  {k:'nick',l:'الكنية / اللقب',t:'text',more:1},{k:'spouse',l:'الزوج / الزوجة',t:'text',more:1},{k:'burial',l:'مكان الدفن',t:'list',o:mtOpts('burial',[]),more:1},{k:'job',l:'المهنة',t:'text',more:1},{k:'idNo',l:'رقم الهوية',t:'text',more:1},{k:'link',l:'رابط خبر / نعي',t:'url',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}];
A.mtEdit=id=>{const x=id?mtX(id):null;openForm(x?'✏️ '+esc(x.name):'🕊 إضافة وفاة',mtFields(),x?{...x,dob:x.dobA?'':x.dob,yob:x.dobA&&x.dob?+x.dob.slice(0,4):'',ageAt:x.ageAt||''}:{g:'m'},o=>{o.photo=UI.mtPh||'';const y=num(o.yob);o.ageAt=num(o.ageAt)||'';
  if(o.dob)o.dobA='';else if(y>1800&&y<2200){o.dob=y+'-01-01';o.dobA='1'}else{o.dob='';o.dobA=''}delete o.yob;if(o.dob)o.ageAt='';
  let t=x;if(x)Object.assign(x,o);else{t={...o,id:uid()};MT().push(t)}mtSeq(t);if(t.dob&&t.dod&&t.dob>t.dod)setTimeout(()=>toast('⚠️ الميلاد بعد الوفاة، راجع التواريخ',null,1),600)})};
const mtFields=()=>{const F=MT_FORM();F.px='m';F.after=row=>{mtDates();mtPhBox(row)};return F};
function mtPhBox(row){UI.mtPh=row.photo||'';const g=$('#lgmodal .fgrid');if(!g)return;const w=document.createElement('div');w.className='fw mtpb';w.id='mtpb';g.prepend(w);mtPhDraw();const m=$('#lgmodal .mod>div');
  m.addEventListener('paste',e=>{const f=[...((e.clipboardData||{}).items||[])].filter(i=>i.kind==='file'&&/^image\//.test(i.type)).map(i=>i.getAsFile())[0];if(f){e.preventDefault();mtPhFile(f)}});
  m.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});m.addEventListener('drop',e=>{const f=[...e.dataTransfer.files].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();mtPhFile(f)}})}
function mtPhDraw(){const w=$('#mtpb');if(!w)return;const n=$('#f_g');w.innerHTML=`${UI.mtPh?`<img class="mtav" src="${UI.mtPh}" alt="الصورة" data-lgs="width:84px;height:84px">`:`<span class="mtav no" data-lgs="width:84px;height:84px;font-size:16px">${n&&n.value==='f'?'رحمها':'رحمه'}<br>الله</span>`}<div><label>📷 الصورة</label><div class="mtpbb"><button type="button" class="btn sec sm" data-lg-click="196">🖼 من الجهاز</button><button type="button" class="btn sec sm" data-lg-click="197">📋 لصق</button>${UI.mtPh?`<button type="button" class="btn sec sm" data-lg-click="198">🗑 شيل الصورة</button>`:''}</div><small class="mut">أو انسخ الصورة واضغط Ctrl + V، أو اسحبها لهون.</small></div>`}
async function mtPhFile(f){const w=$('#mtpb'),u=URL.createObjectURL(f);try{const d=await wbShrink(u,false);if($('#mtpb')===w&&w){UI.mtPh=d;UI.fd=true;mtPhDraw()}}catch(e){toast(e.message==='small'?'الصورة صغيرة كثير':'ما قدرنا نقرأ الصورة',null,1)}URL.revokeObjectURL(u)}
A.mtPhPick=()=>{const i=document.createElement('input');i._ps=1;i.type='file';i.accept='image/*';i.onchange=()=>i.files[0]&&mtPhFile(i.files[0]);i.click()};
A.mtPhClip=async()=>{try{for(const it of await navigator.clipboard.read()){const t=it.types.find(t=>/^image\//.test(t));if(t)return mtPhFile(await it.getType(t))}toast('ما في صورة منسوخة. انسخ الصورة نفسها أول',null,1)}catch(e){toast('المتصفح ما سمح باللصق من الزر. اضغط Ctrl + V',null,1)}};
function mtDates(){const g=k=>$('#f_'+k),w=['dob','dod','ageAt'].map(k=>$('#lgmodal [data-wrap="'+k+'"]'));if(w.some(x=>!x))return;const b=document.createElement('div');b.className='fw mt3';w[0].before(b);w.forEach(x=>b.appendChild(x));
  const a=g('ageAt');let auto=false;const calc=()=>{const y=num(g('yob').value),o={dob:g('dob').value||(y>1800&&y<2200?y+'-01-01':''),dod:g('dod').value,dobA:g('dob').value?'':'1',ageAt:''},v=o.dob&&o.dod&&o.dob<=o.dod?mtAge(o):null;if(v!=null){a.value=v;auto=true}else if(auto){a.value='';auto=false}a.readOnly=v!=null;a.title=v!=null?'محسوب من التواريخ':'';a.classList.toggle('mtau',v!=null);b.classList.toggle('mtbad',!!(o.dob&&o.dod&&o.dob>o.dod))};
  ['dob','dod','yob'].forEach(k=>['input','change'].forEach(e=>g(k).addEventListener(e,calc)));calc()}
A.mtDel=async id=>{const x=mtX(id);if(!x||!(await ask('حذف «'+x.name+'» من سجل الوفيات؟ بتقدر تتراجع مباشرة.',{title:'🗑 حذف',ok:'حذف',danger:true})))return;const i=MT().indexOf(x);MT().splice(i,1);closeM(true);save();render();toast('انحذف',()=>{MT().splice(i,0,x);save();render()})};
A.mtPhoto=id=>{const x=mtX(id);const set=u=>{x.photo=u;save();render();A.mtCard(id)};if(x.photo)photoAsk('📷 صورة '+x.name,()=>pickPhoto(256,set),()=>set(''));else pickPhoto(256,set)};
A.mtCard=id=>{const x=mtX(id);if(!x)return;const a=mtAge(x),d=x.dod?Math.floor((new Date(today())-new Date(x.dod))/864e5):null,y=d!=null?Math.floor(d/365.25):0,ago=d==null||d<0?'':y?`قبل ${y} سنة و${Math.floor((d-y*365.25)/30.44)} شهر`:d>=30?`قبل ${Math.floor(d/30.44)} شهر`:`قبل ${d} يوم`;
  const I=[['الرقم',mtNo(x),1],['صلة القرابة',x.kin],['العائلة',x.fam],['الزوج / الزوجة',x.spouse],['👶 الميلاد',mtDob(x)+(x.pob?' · '+x.pob:'')],['🕊 الوفاة',(x.dod||'')+(x.pod?' · '+x.pod:'')],['⏳ العمر عند الوفاة',a==null?'':a+' سنة'+(x.dobA?' تقريباً':'')],['سبب الوفاة',x.cause],['مكان الدفن',x.burial],['الكنية',x.nick],['المهنة',x.job],['رقم الهوية',x.idNo,1]].filter(i=>i[1]&&String(i[1]).trim());
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="199"><div role="dialog" aria-modal="true" data-lgs="max-width:620px"><div class="dhd"><h3>🕊 ${mtTitle(x)}</h3><button type="button" class="x" data-lg-click="200" aria-label="إغلاق">✕</button></div>
   <div class="mtph"><span data-lg-click="201" data-x201_0="${id}" data-lgs="cursor:pointer" title="تغيير الصورة">${mtAv(x,92)}</span><div><h2>${esc(x.name)}</h2><div class="mut">${ago}</div>${pxBox('m:'+x.id)}${(c=>c?`<div data-lgs="margin-top:6px"><a class="lnk" data-lg-click="202" data-x202_0="${c.id}">🆔 ملفه بالسجل #${c.no} ←</a></div>`:'')(S.regOn&&rgByKey('m:'+x.id))}<button class="btn sec sm" data-lg-click="203" data-x203_0="${id}">📷 صورة</button></div></div>
   <div class="cinfo">${I.map(i=>`<div><small>${i[0]}</small><b>${i[2]?'<bdi>'+esc(i[1])+'</bdi>':esc(i[1])}</b></div>`).join('')}</div>${x.note?`<div class="note">${esc(x.note)}</div>`:''}${/^https?:/.test(x.link||'')?`<p><a href="${esc(x.link)}" target="_blank" rel="noopener">🔗 الخبر / النعي</a></p>`:''}
   ${attBoxHTML('mort',id)}<div class="dft"><button class="btn" data-lg-click="204" data-x204_0="${id}">✏️ تعديل</button><button class="btn sec" data-lg-click="205" data-x205_0="${id}">🔎 دوّر بجوجل</button><button class="btn sec" data-lg-click="206" data-x206_0="${id}">🌐 عبّي من خبر</button><button class="btn sec" data-lg-click="207" data-x207_0="${id}">🖨 بطاقة</button><span class="sp"></span><button class="btn red" data-lg-click="208" data-x208_0="${id}">حذف</button></div></div></div>`;UI.fd=false};
const mtCols=()=>[{l:'م',f:x=>x._i},{l:'الرقم',f:x=>`<bdi>${mtNo(x)}</bdi>`},{l:'الاسم',f:x=>`<span class="mtnm">${mtAv(x,34).replace(' data-mtz="1"','')}${esc(x.name)}</span>`},{l:'الصلة',k:'kin'},{l:'العائلة',k:'fam'},{l:'👶 الميلاد',f:x=>mtDob(x)},{l:'🕊 الوفاة',k:'dod'},{l:'⏳ العمر',f:x=>mtAge(x)??''},{l:'مكان الوفاة',k:'pod'},{l:'السبب',k:'cause'}];
A.mtRep=()=>{const L=mtList().map((x,i)=>({...x,_i:i+1})),s=mtStat(L);repWin('🕊 سجل الوفيات',today(),kp([['العدد',s.n],['ذكور',s.m],['إناث',s.f],['متوسط العمر',s.avg??'—']])+'<h2>الأعمار</h2>'+rt([{l:'الفئة',k:'l'},{l:'العدد',n:1,k:'n'}],MT_BANDS.map((b,i)=>({l:b[0],n:s.bands[i]})))+'<h2>السجل</h2>'+rt(mtCols(),L))};
A.mtRepP=id=>{const x=mtX(id);repWin('🕊 '+mtTitle(x)+' '+x.name,x.g==='f'?'رحمها الله وأسكنها فسيح جناته':'رحمه الله وأسكنه فسيح جناته',(x.photo?`<div data-lgs="text-align:center"><img src="${x.photo}" alt="" data-lgs="width:150px;border-radius:14px"></div>`:'')+rt([{l:'البيان',k:'a'},{l:'',k:'b'}],[['الرقم',mtNo(x)],['صلة القرابة',x.kin],['العائلة',x.fam],['الميلاد',mtDob(x)],['مكان الميلاد',x.pob],['الوفاة',x.dod],['مكان الوفاة',x.pod],['العمر',mtAge(x)??''],['السبب',x.cause],['مكان الدفن',x.burial],['ملاحظات',x.note]].filter(r=>r[1]).map(r=>({a:r[0],b:r[1]}))))};
const MT_XH=['م','الاسم','الرقم','الجنس','صلة القرابة','تاريخ الميلاد','تاريخ الوفاه','العمر عند الوفاه','اسم العائلة','مكان الميلاد','مكان الوفاه','سبب الوفاة','مكان الدفن','ملاحظات'];
const mtXL=()=>loadJs('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js').then(()=>true,()=>{info('ما قدرنا نحمّل أداة الإكسل. تأكد من الإنترنت.');return false});
A.mtOut=async()=>{if(!(await mtXL()))return;const ws=XLSX.utils.aoa_to_sheet([MT_XH,...mtList().map((x,i)=>[i+1,x.name,mtNo(x),x.g==='f'?'أنثى':'ذكر',x.kin||'',mtDob(x),x.dod||'',mtAge(x)??'',x.fam||'',x.pob||'',x.pod||'',x.cause||'',x.burial||'',x.note||''])]);ws['!cols']=[5,36,13,7,14,8,12,12,12,12,12,16,14,24].map(w=>({wch:w}));const wb=XLSX.utils.book_new();wb.Workbook={Views:[{RTL:true}]};XLSX.utils.book_append_sheet(wb,ws,'الوفيات');
  saveFile(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'سجل-الوفيات_'+today()+'.xlsx')};
const MT_FN=new Set('ندى لبنى نجوى هند مريم نوال ابتسام جواهر سعاد زينب هدى سلوى ليلى منى رباب انعام احلام سمير سهام عفاف ختام حنان ايمان منال نهاد امل تغريد ام والدة'.split(' ').filter(n=>n!=='سمير').map(mtN)),MT_MN=new Set('طه حمزه عطيه موسي عيسي مصطفي يحيي اسامه معاويه طلحه عبيده خليفه حذيفه علي مرتضي'.split(' '));
const mtG=n=>{n=mtN(n);if(/ زوجه /.test(' '+n+' '))return 'f';const w=n.split(' ')[0];if(MT_MN.has(w))return 'm';if(MT_FN.has(w)||(/ه$/.test(w)&&!/^عبد|الله$/.test(w))||/اء$/.test(w))return 'f';return 'm'};
function mtParse(R,noShift){const hi=R.findIndex(r=>r&&r.some(c=>mtN(c)==='الاسم')&&r.some(c=>/الوفا/.test(c||'')));if(hi<0)return null;
  const H=Array.from(R[hi],mtN),col=(...re)=>H.findIndex(h=>re.some(x=>x.test(h))),c={name:H.indexOf('الاسم'),no:col(/^الرقم$/,/رقم يكون/),g:col(/^الجنس/),kin:col(/صله/),dob:col(/تاريخ الميلاد/),dod:col(/تاريخ الوفا/),fam:col(/اسم العائله/),pob:col(/مكان الميلاد/),pod:col(/مكان الوفا/),cause:col(/سبب/),age:col(/العمر/),burial:col(/الدفن/),note:col(/ملاحظ/)};
  const v=(r,k)=>c[k]<0||!r?'':String(r[c[k]]??'').trim(),rows=R.slice(hi+1).map(r=>r||[]),first=rows.findIndex(r=>v(r,'name'));if(first<0)return{L:[],k:-1,dup:[]};const D=rows.slice(first);
  const dod=r=>c.dod<0||!r?'':xDate(r[c.dod]),num2=r=>{const n=v(r,'no').replace(/\D/g,'');return n.length>=9?n.slice(-4)+'-'+n.slice(-6,-4)+'-'+n.slice(-8,-6):''};
  const sc=(i,o)=>{const r=D[i],d=D[i+o];if(!v(r,'name'))return 0;let s=0;const f=mtN(v(d,'fam'));if(f&&mtN(v(r,'name')).includes(f))s+=1;const n=num2(r);if(n&&n===dod(d))s+=5;return s};
  let k=-1;const orphan=D.some((r,i)=>i>0&&!v(r,'name')&&dod(r)&&v(D[i-1],'name'));
  if(!noShift&&orphan){const at=s=>sum(D.map((_,i)=>sc(i,s>=0&&i>=s?1:0)),z=>z),b0=at(-1);let best=b0;for(let s=0;s<D.length;s++){const t=at(s);if(t>b0&&t>=best){best=t;k=s}}if(best<b0+3)k=-1}
  const L=[],dup=[];D.forEach((r,i)=>{const name=v(r,'name').replace(/\s+/g,' ');if(!name)return;const d=k>=0&&i>=k?D[i+1]:r;let g=v(r,'g');g=g?(/انث|أنث|بنت/.test(g)?'f':'m'):mtG(name);
    const x={name,g,kin:v(r,'kin'),fam:v(d,'fam'),dob:d&&c.dob>=0?xDate(d[c.dob]):'',dod:dod(d),pob:v(d,'pob'),pod:v(d,'pod'),cause:v(d,'cause').replace(/^فجاة$|^فجائي$/,'فجأة'),burial:v(d,'burial'),note:v(r,'note')};x.dobA=/-01-01$/.test(x.dob)?'1':'';if(!x.dob&&num(v(d,'age')))x.ageAt=num(v(d,'age'));
    x.nm=mtN(name).split(' ').slice(0,3).join(' ');const o=L.find(z=>z.nm===x.nm&&z.dod===x.dod);if(o){dup.push(name);['fam','dob','dobA','pob','pod','cause','kin'].forEach(q=>{if(!o[q])o[q]=x[q]});if(o.name!==name)o.note=[o.note,'مكتوب كمان: '+name].filter(Boolean).join(' · ');return}L.push(x)});
  return{L,k,dup,shiftN:k>=0?D.filter((r,i)=>i>=k&&v(r,'name')).length:0}}
A.mtIn=()=>{const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv';i.onchange=async()=>{const f=i.files[0];if(!f||!(await mtXL()))return;
  try{const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});UI.mtR=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,blankrows:true});A.mtPrev(false)}catch(e){info('ما قدرنا نقرأ الملف: '+(e.message||e))}};i.click()};
A.mtPrev=ns=>{const p=mtParse(UI.mtR,ns);if(!p)return info('ما لقينا بالملف عمود «الاسم» وعمود «تاريخ الوفاة».');if(!p.L.length)return info('الملف ما فيه أسماء.');
  const ex=x=>MT().some(o=>mtN(o.name).split(' ').slice(0,3).join(' ')===x.nm&&(o.dod||'')===(x.dod||''));UI.mtP=p.L.map(x=>({...x,ok:!ex(x),was:ex(x)}));
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="209"><div role="dialog" aria-modal="true" data-lgs="max-width:1000px"><div class="dhd"><h3>⬆ مراجعة قبل الحفظ (${p.L.length} اسم)</h3><button type="button" class="x" data-lg-click="210" aria-label="إغلاق">✕</button></div>
   ${p.k>=0?`<div class="note">⚠️ <b>بملفك البيانات نازلة سطر عن الأسماء</b> عند ${p.shiftN} اسم، فصلّحناها: كل اسم أخذ بيانات السطر اللي تحته. <button class="btn sec sm" data-lg-click="211">اعرضها زي ما هي بالملف</button></div>`:ns?`<div class="note">زي ما هي بالملف بدون تصليح. <button class="btn sec sm" data-lg-click="212">رجّع التصليح</button></div>`:''}
   ${p.dup.length?`<div class="note">اسم مكرر بنفس تاريخ الوفاة، اندمج مرة وحدة: ${p.dup.map(esc).join('، ')}</div>`:''}
   <div class="tw" data-lgs="max-height:52vh;overflow:auto"><table><thead><tr>${['✓','الاسم','الجنس','العائلة','الميلاد','الوفاة','العمر','مكان الوفاة','السبب'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${UI.mtP.map((x,j)=>`<tr><td data-l="استيراد"><input type="checkbox" data-lgs="width:auto" ${x.ok?'checked':''} data-lg-change="213" data-x213_0="${j}"></td><td data-l="الاسم"><b>${esc(x.name)}</b>${x.was?' <span class="pill">موجود</span>':''}</td><td data-l="الجنس"><select data-lg-change="214" data-x214_0="${j}" data-lgs="min-width:80px"><option value="m" ${x.g==='m'?'selected':''}>ذكر</option><option value="f" ${x.g==='f'?'selected':''}>أنثى</option></select></td><td data-l="العائلة">${esc(x.fam)}</td><td data-l="الميلاد">${esc(mtDob(x))}</td><td data-l="الوفاة">${esc(x.dod)}</td><td data-l="العمر">${mtAge(x)??'؟'}</td><td data-l="مكان الوفاة">${esc(x.pod)}</td><td data-l="السبب">${esc(x.cause)}</td></tr>`).join('')}</tbody></table></div>
   <div class="dft"><button class="btn" data-lg-click="215">✓ استورد المعلّم</button><button class="btn sec" data-lg-click="216">إلغاء</button></div></div></div>`;UI.fd=false};
A.mtSaveIn=()=>{const L=UI.mtP.filter(x=>x.ok),n=L.length,ids=[];L.sort((a,b)=>(a.dod||'').localeCompare(b.dod||'')).forEach(x=>{const {ok,was,nm,...o}=x,r={id:uid(),...o};MT().push(r);mtSeq(r);ids.push(r.id)});UI.mtP=UI.mtR=null;closeM(true);save();render();toast('✓ انضاف '+n+' اسم',()=>{S.mort=MT().filter(x=>!ids.includes(x.id));save();render()})};
const WB_MON=[['يناير','كانون الثاني','january','jan'],['فبراير','شباط','february','feb'],['مارس','آذار','اذار','march','mar'],['أبريل','ابريل','إبريل','نيسان','april','apr'],['مايو','أيار','ايار','may'],['يونيو','يونيه','حزيران','june','jun'],['يوليو','يوليه','تموز','july','jul'],['أغسطس','اغسطس','آب','august','aug'],['سبتمبر','أيلول','ايلول','september','sep'],['أكتوبر','اكتوبر','تشرين الأول','تشرين الاول','october','oct'],['نوفمبر','تشرين الثاني','november','nov'],['ديسمبر','كانون الأول','كانون الاول','december','dec']];
const wbMon=s=>{s=s.trim().toLowerCase();return WB_MON.findIndex(m=>m.includes(s))+1};
const WB_MRX=WB_MON.flat().sort((a,b)=>b.length-a.length).join('|');
const wbISO=(y,m,d)=>{y=+y;m=+m;d=+d;if(y<1850||y>+today().slice(0,4)||m<1||m>12||d<1||d>new Date(y,m,0).getDate())return '';const r=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');return r>today()?'':r};
const WB_U={واحد:1,احد:1,اثنين:2,اثنان:2,اثنتين:2,ثلاث:3,اربع:4,خمس:5,ست:6,سبع:7,ثمان:8,ثماني:8,تسع:9},WB_T={عشرين:20,عشرون:20,ثلاثين:30,ثلاثون:30,اربعين:40,اربعون:40,خمسين:50,خمسون:50,ستين:60,ستون:60,سبعين:70,سبعون:70,ثمانين:80,ثمانون:80,تسعين:90,تسعون:90};
function wbWords(s){const W=mtN(s).split(' ');for(let i=0;i<W.length;i++){const u=WB_U[W[i].replace(/ه$/,'')]||WB_U[W[i]],n=(W[i+1]||'').replace(/^و/,'');if(u&&WB_T[n])return u+WB_T[n];if(WB_T[W[i]])return WB_T[W[i]];if(/^(مائه|مئه)$/.test(W[i]))return 100}return 0}
function wbDates(t){const out=[],add=(i,len,iso)=>{if(iso&&!out.some(o=>i<o.i+o.len&&o.i<i+len))out.push({i,len,iso})};let m;
  const mon='(?:'+WB_MRX+')',monS='('+mon+')(?:\\s*[\\/\\-(]\\s*'+mon+'\\)?)?';
  const a=new RegExp('(\\d{1,2})\\s*(?:من\\s+)?(?:شهر\\s+)?[-\\/]?\\s*'+monS+'\\s*[\\/,،-]?\\s*(?:من\\s+)?(?:عام|سنة|لعام)?\\s*(\\d{4})','gi');while(m=a.exec(t))add(m.index,m[0].length,wbISO(m[3],wbMon(m[2]),m[1]));
  const b=new RegExp(monS+'\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*[,،]?\\s+(\\d{4})','gi');while(m=b.exec(t))add(m.index,m[0].length,wbISO(m[3],wbMon(m[1]),m[2]));
  const c=/(\d{4})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?!\d)/g;while(m=c.exec(t))add(m.index,m[0].length,wbISO(m[1],m[2],m[3]));
  const d=/(?<!\d)(\d{1,2})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{4})(?!\d)/g;while(m=d.exec(t))add(m.index,m[0].length,wbISO(m[3],m[2],m[1]));
  return out.sort((x,y)=>x.i-y.i)}
const WB_B=/ولد|ولدت|مواليد|الميلاد|ميلاده|ميلادها|born/gi,WB_D=/توف|وفاة|وفاته|وفاتها|انتقل|رحل|رحيل|المني[ةه]|وافته|وافتها|استشهد|ارتقى|مقتل|قتل|الفقيد|died|passed away|killed|death/gi;
const wbLast=(rx,s)=>{let p=-1,m;rx.lastIndex=0;while(m=rx.exec(s))p=m.index;return p};
function wbParse(raw){const t=kbDig(String(raw||'')).replace(/[ً-ْـ‎‏]/g,'').replace(/[ \t ]+/g,' '),r={cand:[]};let m;
  wbDates(t).forEach(x=>{const pre=t.slice(Math.max(0,x.i-60),x.i),b=wbLast(WB_B,pre),d=wbLast(WB_D,pre);
    if(b>d){if(!r.dob)r.dob=x.iso}else if(d>=0){if(!r.dod)r.dod=x.iso}else r.cand.push(x.iso)});
  if(!r.dob&&(m=t.match(/(?:مواليد|ولدت?|born)[^\d\n]{0,30}((?:18|19|20)\d\d)/i)))r.yob=+m[1];
  if((m=t.match(/[([]\s*((?:18|19|20)\d\d)\s*[-–—]\s*((?:19|20)\d\d)\s*[)\]]/))){if(!r.dob&&!r.yob)r.yob=+m[1];r.yod=+m[2]}
  const A1=/(?:عن عمر|يناهز|ناهز|البالغ[ةه]?(?: من العمر)?|عمره|عمرها|من العمر|\baged?\b|\bat the age of\b)/gi;
  while(!r.age&&(m=A1.exec(t))){const s=t.slice(m.index+m[0].length,m.index+m[0].length+45).split(/[\n.،؛]/)[0],n=s.match(/(?<!\d)(\d{1,3})(?!\d)/),v=n?+n[1]:wbWords(s);if(v>0&&v<125)r.age=v}
  if(!r.age&&(m=t.match(/(?<!\d)(\d{1,3})[- ]years?[- ]old/i)))r.age=+m[1];
  const C=[[/جلط[ةه] دماغي|سكت[ةه] دماغي|stroke/i,'جلطة دماغية'],[/جلط|سكت[ةه] قلبي|نوب[ةه] قلبي|أزم[ةه] قلبي|heart attack/i,'جلطة'],[/سرطان|المرض الخبيث|cancer/i,'سرطان'],[/حادث (?:سير|مرور|دهس)|car accident/i,'حادث سير'],[/حادث عمل|work accident/i,'حادث عمل'],[/استشهد|استشهاد|الشهيد/,'شهيد'],[/طعن|جريم[ةه] قتل|مقتل|stabbed|murder/i,'قتل'],[/كورونا|covid/i,'كورونا'],[/(?:صراع|معانا[ةه]) (?:طويل[ةه]? )?مع المرض|مرض عضال/,'مرض عام'],[/فجأ[ةه]|بشكل مفاجئ|suddenly/i,'فجأة']].find(c=>c[0].test(t));if(C)r.cause=C[1];
  if((m=t.match(/مقبر[ةه]\s+([ء-ي]+(?:\s+[ء-ي]+)?)/)))r.burial='مقبرة '+m[1];
  if((m=t.match(/(?:في|ب)\s?(?:مدين[ةه]|بلد[ةه]|قري[ةه]|مستشفى|دول[ةه])\s+([ء-ي]+)/)))r.pod=m[1];
  if((m=t.match(/https?:\/\/[^\s<>"']+/)))r.link=m[0];
  if(!r.dod&&r.cand.length===1&&r.cand[0]!==r.dob)r.dodQ=r.cand[0];
  return r}
function wbName(x,t){const T=' '+mtN(t)+' ',W=mtN(x.name.replace(/\(.*?\)/g,'')).split(' ').filter(w=>w.length>2&&w!=='زوجه'),h=W.filter(w=>T.includes(w)).length;return{h,n:W.length,ok:h>=Math.min(2,W.length)&&T.includes(W[0]||'')}}
function wbRows(x,r){const L=[],add=(k,l,v,on,ty)=>{if(v==null||v==='')return;const cur=k==='dob'?mtDob(x):k==='ageAt'?mtAge(x)??'':x[k]||'';if(String(cur)===String(v))return;L.push({k,l,v:String(v),cur:String(cur),on,ty})};
  const dod=r.dod||r.dodQ;add('dod','تاريخ الوفاة',dod,!!r.dod,'date');
  const yob=r.yob||(!r.dob&&r.age&&!x.dob?+(dod||x.dod||r.yod||'').toString().slice(0,4)-r.age:'');
  if(r.dob)add('dob','تاريخ الميلاد',r.dob,true,'date');else if(yob>1800)add('dob',r.yob?'سنة الميلاد':'سنة الميلاد (محسوبة من العمر)',yob,true,'number');
  add('ageAt','العمر عند الوفاة',r.age,!!r.age,'number');add('cause','سبب الوفاة',r.cause,!x.cause,'text');add('pod','مكان الوفاة',r.pod,!x.pod,'text');add('burial','مكان الدفن',r.burial,true,'text');add('link','رابط الخبر',r.link||UI.wb.link,true,'url');return L}
A.mtWeb=id=>{const x=mtX(id);window.open('https://www.google.com/search?q='+encodeURIComponent('"'+x.name.replace(/\(.*?\)|-.*$/g,'').trim()+'" '+(x.pod||'')+' وفاة'),'_blank','noopener');A.mtFill(id)};
A.mtFill=id=>{const x=mtX(id);UI.wb={id,text:'',imgs:[],sel:-1,rows:[],miss:0,link:''};
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="217"><div role="dialog" aria-modal="true" data-lgs="max-width:720px"><div class="dhd"><h3>🌐 عبّي من خبر أو نعي: ${esc(x.name)}</h3><button type="button" class="x" data-lg-click="218" aria-label="إغلاق">✕</button></div>
   <ol class="wbst"><li>بصفحة الخبر: ظلّل النص وانسخه، وارجع الصقه هون.</li><li>للصورة: كبسة يمين عليها (أو كبسة مطوّلة بالجوال) ← <b>نسخ الصورة</b>، وارجع الصقها هون كمان.</li><li>راجع وعلّم الصح، واضغط حفظ.</li></ol>
   <div class="tool"><button class="btn" type="button" data-lg-click="219">📋 الصق المنسوخ</button><button class="btn sec" type="button" data-lg-click="220">🖼 صورة من الجهاز</button></div>
   <div id="wbp" class="wbp" contenteditable="true" role="textbox" aria-multiline="true" aria-label="الصق هون" data-ph="الصق هون النص أو الصورة (Ctrl + V)، أو اسحب الصورة لهون"></div>
   <div id="wbr"></div></div></div>`;UI.fd=false;
  const p=$('#wbp');p.addEventListener('paste',e=>{e.preventDefault();const d=e.clipboardData;wbTake([...d.items||[]].filter(i=>i.kind==='file'&&/^image/.test(i.type)).map(i=>i.getAsFile()),d.getData('text/plain'),d.getData('text/html'))});
  p.addEventListener('dragover',e=>e.preventDefault());p.addEventListener('drop',e=>{e.preventDefault();const d=e.dataTransfer;wbTake([...d.files].filter(f=>/^image/.test(f.type)),d.getData('text/plain'),d.getData('text/html'))});
  p.addEventListener('input',()=>{clearTimeout(UI.wbT);UI.wbT=setTimeout(()=>{if(UI.wb&&$('#wbp')){UI.wb.text=$('#wbp').innerText;wbRun()}},500)});setTimeout(()=>p.focus(),60)};
A.wbClip=async()=>{try{const its=await navigator.clipboard.read(),F=[];let tx='',ht='';for(const it of its){for(const ty of it.types){const b=await it.getType(ty);if(/^image\//.test(ty))F.push(b);else if(ty==='text/plain')tx=await b.text();else if(ty==='text/html')ht=await b.text()}}
  if(!F.length&&!tx&&!ht)return toast('ما في إشي منسوخ',null,1);wbTake(F,tx,ht)}catch(e){toast('المتصفح ما سمح. اضغط بالمربع واعمل لصق (Ctrl + V)',null,1);const p=$('#wbp');p&&p.focus()}};
const wbShrink=(src,cors)=>new Promise((res,rej)=>{const im=new Image(),to=setTimeout(()=>rej(new Error('timeout')),9000);if(cors){im.crossOrigin='anonymous';im.referrerPolicy='no-referrer'}im.onload=()=>{clearTimeout(to);try{if(im.width<60||im.height<60)return rej(new Error('small'));const k=Math.min(1,420/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.84))}catch(e){rej(e)}};im.onerror=()=>{clearTimeout(to);rej(new Error('load'))};im.src=src});
function wbImg(u){const w=UI.wb;if(!w||!$('#wbr')||w.imgs.includes(u))return;w.imgs.push(u);if(w.imgs.length>12)w.imgs.shift();w.sel=w.sel<0?w.imgs.length-1:w.sel;wbDraw()}
async function wbTake(files,text,html){const w=UI.wb;if(!w)return;
  for(const f of files){const u=URL.createObjectURL(f);try{wbImg(await wbShrink(u,false));w.sel=w.imgs.length-1}catch(e){toast(e.message==='small'?'الصورة صغيرة كثير':'ما قدرنا نقرأ الصورة',null,1)}URL.revokeObjectURL(u)}
  if(UI.wb!==w||!$('#wbp'))return;
  let doc=null;if(html)doc=new DOMParser().parseFromString(html,'text/html');
  if(text&&/^https?:\/\/\S+$/.test(text.trim())){if(/\.(jpe?g|png|webp)(\?|$)/i.test(text))try{wbImg(await wbShrink(text.trim(),true))}catch(e){w.miss++}else w.link=text.trim();text=''}
  if(text&&!files.length){w.text=(w.text?w.text+'\n':'')+text;const p=$('#wbp');if(p)p.textContent=w.text}
  wbRun();
  if(doc&&!files.length){const S_=[...doc.querySelectorAll('img')].map(i=>i.getAttribute('src')||'').filter(s=>/^(https?:|data:image)/.test(s)).slice(0,8);
    for(const s of S_){try{const u=await wbShrink(s,/^http/.test(s));if(UI.wb!==w)return;wbImg(u)}catch(e){if(e.message!=='small')w.miss++}}if(UI.wb===w)wbDraw()}}
function wbRun(){const w=UI.wb,x=w&&mtX(w.id);if(!x)return;w.rows=wbRows(x,wbParse(w.text));wbDraw()}
function wbDraw(){const w=UI.wb,x=w&&mtX(w.id),o=$('#wbr');if(!x||!o)return;const nm=w.text?wbName(x,w.text):null;
  o.innerHTML=`${nm&&!nm.ok?`<div class="note" data-lgs="background:var(--warn-bg);border-color:var(--warn-line)">⚠️ اسم «${esc(x.name)}» مش واضح بالنص (لقينا ${nm.h} من ${nm.n} كلمات). تأكد إنه نفس الشخص قبل الحفظ.</div>`:nm?`<div class="note">✓ الاسم مذكور بالنص.</div>`:''}
   ${w.rows.length?`<div class="wbt">${w.rows.map((r,i)=>`<label class="wbrw"><input type="checkbox" ${r.on?'checked':''} data-lg-change="221" data-x221_0="${i}"><span><b>${r.l}</b><small class="mut">عندك: ${esc(r.cur||'فاضي')}</small></span><input id="wb_${r.k}" type="${r.ty}" value="${esc(r.v)}" aria-label="${r.l}" data-lg-input="222" data-x222_0="${i}"></label>`).join('')}</div>`:w.text?'<div class="mut" data-lgs="margin:10px 0">ما لقينا بالنص تاريخ أو عمر جديد. ممكن الخبر صورة، فاكتبها من «✏️ تعديل».</div>':''}
   ${w.imgs.length?`<h4 data-lgs="margin:12px 0 6px">🖼 اختار الصورة</h4><div class="wbim">${w.imgs.map((u,i)=>`<button type="button" class="${w.sel===i?'on':''}" data-lg-click="223" data-x223_0="${i}" data-x223_1="${i}"><img src="${u}" alt="صورة ${i+1}"></button>`).join('')}</div>`:''}
   ${w.miss?`<div class="mut" data-lgs="font-size:12.5px">في ${w.miss} صورة الموقع ما بيسمح ناخذها لحالها. انسخ الصورة نفسها والصقها.</div>`:''}
   ${w.rows.length||w.imgs.length?`<div class="dft"><button class="btn" type="button" data-lg-click="224">✓ احفظ المعلّم${w.sel>=0?' والصورة':''}</button><button class="btn sec" type="button" data-lg-click="225">إلغاء</button></div>`:''}`}
A.wbSave=()=>{const w=UI.wb,x=mtX(w.id);if(!x)return;const old=JSON.stringify(x),n=w.rows.filter(r=>r.on&&r.v);
  for(const r of n){if(r.k==='link'&&!/^https?:\/\//.test(r.v))continue;if(r.k==='dob'){const full=/^\d{4}-\d\d-\d\d$/.test(r.v);if(!full&&!/^(18|19|20)\d\d$/.test(r.v))return toast('سنة الميلاد مش مضبوطة',null,1);x.dob=full?r.v:r.v+'-01-01';x.dobA=full?'':'1'}else if(r.k==='ageAt')x.ageAt=num(r.v)||'';else x[r.k]=r.v}
  /* ميلاد كامل = العمر بينحسب لحاله */
  if(x.dob&&!x.dobA&&n.some(r=>r.k==='dob'))x.ageAt='';
  if(!n.some(r=>r.k==='ageAt')&&n.some(r=>r.k==='dob'||r.k==='dod'))x.ageAt=x.dob?'':x.ageAt;
  if(x.dob&&x.dod&&x.dob>x.dod){Object.assign(x,JSON.parse(old));return toast('الميلاد بعد الوفاة، راجع التواريخ',null,1)}
  if(w.sel>=0)x.photo=w.imgs[w.sel];mtSeq(x);const id=x.id;UI.wb=null;save();render();A.mtCard(id);toast('✓ انحفظ: '+[...n.map(r=>r.l),...(w.sel>=0?['الصورة']:[])].join('، '),()=>{const i=MT().findIndex(o=>o.id===id);if(i>=0)MT()[i]=JSON.parse(old);save();render();closeM(true)})};
const MZ_NAT={JOR:['أردني','Jordan'],PSE:['فلسطيني','Palestine'],ARE:['إماراتي','UAE'],USA:['أمريكي','USA'],KWT:['كويتي','Kuwait'],SAU:['سعودي'],EGY:['مصري'],SYR:['سوري'],LBN:['لبناني'],IRQ:['عراقي'],QAT:['قطري'],BHR:['بحريني'],OMN:['عُماني'],YEM:['يمني'],SDN:['سوداني'],MAR:['مغربي'],TUN:['تونسي'],DZA:['جزائري'],LBY:['ليبي'],TUR:['تركي'],IND:['هندي'],PAK:['باكستاني'],BGD:['بنغلاديشي'],PHL:['فلبيني'],LKA:['سريلانكي'],NPL:['نيبالي'],GBR:['بريطاني'],CAN:['كندي'],FRA:['فرنسي']};
const mzDg=s=>s.replace(/[OQD]/g,'0').replace(/[IL]/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/B/g,'8').replace(/G/g,'6');
const mzCd=s=>String([...s].reduce((a,c,i)=>a+(c==='<'?0:/\d/.test(c)?+c:c.charCodeAt(0)-55)*[7,3,1][i%3],0)%10);
const mzDt=(s,exp)=>{if(!/^\d{6}$/.test(s))return '';const yy=+s.slice(0,2),y=exp?2000+yy:yy>+today().slice(2,4)?1900+yy:2000+yy,m=+s.slice(2,4),d=+s.slice(4);return m<1||m>12||d<1||d>new Date(y,m,0).getDate()?'':y+'-'+s.slice(2,4)+'-'+s.slice(4)};
function mzNum(n,cd){cd=mzDg(cd);if(mzCd(n)===cd)return[n.replace(/<+$/,''),1];const P={O:'0',0:'O',I:'1',1:'I',S:'5',5:'S',B:'8',8:'B',Z:'2',2:'Z',G:'6',6:'G'},ix=[...n].map((c,i)=>P[c]?i:-1).filter(i=>i>=0),hit=[];
  for(let b=1;b<1<<ix.length;b++){const a=[...n];let k=0;ix.forEach((x,j)=>{if(b>>j&1){a[x]=P[a[x]];k++}});const t=a.join('');if(k<3&&mzCd(t)===cd)hit.push([t,k])}
  hit.sort((a,b)=>a[1]-b[1]);return hit.length&&!(hit[1]&&hit[1][1]===hit[0][1])?[hit[0][0].replace(/<+$/,''),0]:[n.replace(/<+$/,''),0]}
const mzNames=s=>{const p=s.replace(/^<+/,'').replace(/([CK])+(?=<|$)/g,'<').replace(/(<[CK])+(?=<|$)/g,'').split('<<'),c=x=>(x||'').replace(/</g,' ').replace(/[^A-Z ]/g,'').replace(/([CK])+(?= |$)/g,'').replace(/\s+/g,' ').trim(),T=x=>x.toLowerCase().replace(/(^| )\w/g,m=>m.toUpperCase());return{sur:T(c(p[0])),giv:T(c(p[1]))}};
function mzParse(raw){const L=String(raw||'').toUpperCase().split('\n').map(l=>l.replace(/[«‹]/g,'<').replace(/[^A-Z0-9<]/g,'')).filter(l=>l.length>=24),D='[0-9OQDILZSBG]',iso3=s=>s.replace(/0/g,'O');
  const X3=new RegExp('([A-Z0-9<]{9})('+D+')([A-Z0-9<]{3})('+D+'{6})('+D+')([MFXN<])('+D+'{6})('+D+')(.*)$'),X1=new RegExp('^.{0,2}?('+D+'{6})('+D+')([MFX<])('+D+'{6})('+D+')([A-Z0]{3})');
  for(let i=0;i<L.length;i++){let m=L[i].match(X3);
    if(m){const b=mzDg(m[4]),e=mzDg(m[7]);if(mzCd(b)===mzDg(m[5])&&mzCd(e)===mzDg(m[8])&&mzDt(b)){
      const [num,ok]=mzNum(m[1],m[2]),up=L.slice(Math.max(0,i-2),i).reverse().map(l=>l.match(/([PIAC])[A-Z<]([A-Z0]{3})([A-Z]+<.*)$/)).find(Boolean),n=up?mzNames(up[3]):{sur:'',giv:''};
      return{kind:!up||up[1]==='P'?'P':'I',num,ok,iss:iso3(up?up[2]:m[3]),nat:iso3(m[3]),dob:mzDt(b),exp:mzDt(e,1),g:m[6]==='M'?'m':m[6]==='F'?'f':'',idNo:(m[9].slice(0,14).match(/^\d{8,14}(?=<|$)/)||[''])[0],...n}}}
    m=L[i].match(X1);
    if(m&&i>0){const b=mzDg(m[1]),e=mzDg(m[4]);if(mzCd(b)===mzDg(m[2])&&mzCd(e)===mzDg(m[5])&&mzDt(b)){
      const a=L[i-1].match(/[IAC][A-Z<0-9]([A-Z0]{3})([A-Z0-9<]{9})([0-9OQDILZSBG])(.*)$/),[num,ok]=a?mzNum(a[2],a[3]):['',0],n=L[i+1]&&L[i+1].includes('<<')?mzNames(L[i+1]):{sur:'',giv:''};
      return{kind:'I',num,ok,iss:iso3(a?a[1]:m[6]),nat:iso3(m[6]),dob:mzDt(b),exp:mzDt(e,1),g:m[3]==='M'?'m':m[3]==='F'?'f':'',idNo:a?(a[4].match(/\d{8,15}/)||[''])[0]:'',...n}}}}
  return null}
function idTxt(raw){const t=kbDig(String(raw||'')).replace(/[‎‏ـ]/g,''),r={kind:/PASSPORT|جواز/i.test(t)?'P':'I',low:1};let m;
  const ds=[...t.matchAll(/(?<!\d)(\d{1,4})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,4})(?!\d)/g)].map(x=>{const a=x[1].length===4?[x[1],x[2],x[3]]:x[3].length===4?[x[3],x[2],x[1]]:null;if(!a)return'';const[y,mo,d]=a.map(Number);return y<1900||y>2100||mo<1||mo>12||d<1||d>new Date(y,mo,0).getDate()?'':y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')}).filter(Boolean).sort();
  const past=ds.filter(d=>d<=today()),fut=ds.filter(d=>d>today());if(past.length)r.dob=past[0];if(fut.length)r.exp=fut[fut.length-1];if(past.length>1)r.issue=past[past.length-1];
  if((m=t.match(/784[- ]?\d{4}[- ]?\d{7}[- ]?\d/)))r.idNo=m[0].replace(/ /g,'-');else if((m=t.match(/(?<!\d)\d\s?\d{7}\s?\d(?!\d)|(?<!\d)\d{9,10}(?!\d)/)))r.idNo=m[0].replace(/\s/g,'');
  if((m=t.match(/(?<![A-Z0-9])[A-Z]{1,2}\d{6,8}(?!\d)/)))r.num=m[0];if(r.kind==='I'&&!r.num)r.num=r.idNo;
  if((m=t.match(/(?:الاسم|الإسم)(?: الكامل| الرباعي)?\s*[:：]?\s*([ء-ي]+(?: +[ء-ي]+){1,5})/)))r.full=m[1];if((m=t.match(/\bName\s*[:：]?\s*([A-Z][A-Za-z]+(?: +[A-Z][A-Za-z]+){1,5})/)))r.nameEn=m[1];
  if(/أنثى|انثى|\bFemale\b/i.test(t))r.g='f';else if(/ذكر|\bMale\b/i.test(t))r.g='m';
  if(/الأردن|JORDAN/i.test(t))r.nat='JOR';else if(/فلسطين|PALESTIN/i.test(t))r.nat='PSE';else if(/الإمارات|EMIRATES/i.test(t))r.nat='ARE';r.iss=r.nat;return r}
async function idCanvas(f){if(/pdf$/i.test(f.type||'')||/\.pdf$/i.test(f.name||'')){await loadJs('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pg=await(await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise).getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(4,2200/Math.max(v0.width,v0.height))}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;return c}
  const b=await createImageBitmap(f),k=Math.min(2.5,2200/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);return c}
function idTurn(c,deg,cut){const q=deg%180!==0,W=q?c.height:c.width,H=q?c.width:c.height,o=document.createElement('canvas'),y0=cut?Math.round(H*(1-cut)):0;o.width=W;o.height=H-y0;const g=o.getContext('2d');g.filter='grayscale(1) contrast(1.25)';g.translate(W/2,H/2-y0);g.rotate(deg*Math.PI/180);g.drawImage(c,-c.width/2,-c.height/2);return o}
const ID_CDN='https://cdn.jsdelivr.net/npm/';
async function idWorker(lang,log){await loadJs(ID_CDN+'tesseract.js@5.1.1/dist/tesseract.min.js');return Tesseract.createWorker(lang,1,{workerPath:ID_CDN+'tesseract.js@5.1.1/dist/worker.min.js',corePath:ID_CDN+'tesseract.js-core@5.1.1',logger:log,errorHandler:()=>{}})}
async function idOcr(c,say,live=()=>true){let w=null;const log=m=>say(/load|init/i.test(m.status)?'جاري تجهيز القارئ (أول مرة بس بياخد وقت)…':'جاري القراءة…');
  try{w=await idWorker('eng',log);await w.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<',tessedit_pageseg_mode:'6'});
    for(const [d,cut] of [[0,.36],[0,0],[90,.45],[270,.45],[180,.45]]){if(!live())return null;const r=mzParse((await w.recognize(idTurn(c,d,cut))).data.text);if(r)return r}
    await w.terminate();w=null;if(!live())return null;say('ما لقينا أسطر الجواز، عم نقرأ النص…');w=await idWorker('ara+eng',log);return idTxt((await w.recognize(idTurn(c,0,0))).data.text)}
  finally{if(w)w.terminate()}}
const idCard=p=>p&&S.regOn?RG().find(c=>c.pid===p.id):null;
const idCur=(p,k)=>{if(!p)return '';if(p[k])return p[k];const c=idCard(p);return c&&ST.regOpen===DEK?c[k]||'':''};
function idRows(p,r){const L=[],low=!!r.low,G={m:'ذكر',f:'أنثى'},add=(k,l,v,ty,on)=>{if(!v)return;let cur=/^d_/.test(k)?'':String(idCur(p,k)||'');if(k==='g')cur=G[cur]||'';if(cur===String(v))return;L.push({k,l,v:String(v),cur,ty:ty||'text',on:on!==undefined?on:!low&&!cur})};
  const en=r.nameEn||[r.giv,r.sur].filter(Boolean).join(' '),nt=MZ_NAT[r.nat];
  if(!p)add('name','اسم المتعامل',r.full||en,'text',true);add('full','الاسم الكامل بالعربي',r.full);add('nameEn','الاسم بالإنجليزي',en);add('g','الجنس',G[r.g]);
  add('nat','الجنسية',nt?nt[0]:r.nat);add('dob','تاريخ الميلاد',r.dob,'date');add('idNo','الرقم الوطني / الهوية',r.idNo);
  add('d_num',r.kind==='P'?'رقم الجواز':'رقم الوثيقة',r.num,'text',!low&&!!r.ok);add('d_issue','تاريخ الإصدار',r.issue,'date');add('d_exp','تاريخ الانتهاء',r.exp,'date');return L}
A.idRead=pid=>{const p=pid?person(pid):null;UI.idr={pid:pid||'',rows:[],file:null};const at=p?(S.atts||[]).filter(a=>/^image|pdf/.test(a.type||'')&&((a.t==='people'&&a.rid===pid)||(a.t==='docs'&&S.docs.some(d=>d.id===a.rid&&d.person===pid)))):[];
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="226"><div role="dialog" aria-modal="true" data-lgs="max-width:720px"><div class="dhd"><h3>🪪 قراءة جواز أو هوية${p?': '+esc(p.name):''}</h3><button type="button" class="x" data-lg-click="227" aria-label="إغلاق">✕</button></div>
   <div class="note">صوّر صفحة الجواز كاملة، وخلّي السطرين اللي تحت (<bdi>&lt;&lt;&lt;</bdi>) واضحين. للهوية: صوّر الجهة اللي عليها <bdi>&lt;&lt;&lt;</bdi> إذا موجودة. القراءة بتصير على جهازك.</div>
   <div class="tool">${isTouch()?`<button class="btn" type="button" data-lg-click="228">📷 تصوير</button>`:''}<button class="btn" type="button" data-lg-click="229">🖼 اختار صورة أو PDF</button></div>
   ${at.length?`<div class="mut" data-lgs="margin:8px 0 4px">أو من المرفقات الموجودة:</div><div class="tool">${at.map(a=>`<button class="btn sec sm" type="button" data-lg-click="230" data-x230_0="${a.id}">${a.thumb?`<img class="athumb" src="${a.thumb}" alt="">`:attIcon(a)} ${esc(a.name)}</button>`).join('')}</div>`:''}
   <div id="idr" aria-live="polite"></div></div></div>`;UI.fd=false};
A.idPick=cam=>{const i=document.createElement('input');i.type='file';i.accept=cam?'image/*':'image/*,application/pdf';if(cam)i.capture='environment';i.onchange=()=>i.files[0]&&idRun(i.files[0],true);i.click()};
A.idAtt=async id=>{const a=(S.atts||[]).find(x=>x.id===id),o=$('#idr'),u=UI.idr;if(!a||!o)return;o.textContent='جاري فتح المرفق…';try{const b=await dbxGetBin(a.path),pl=await LGPASS(b.slice(12));if(UI.idr===u)idRun(new File([pl],a.name,{type:a.type}),false)}catch(e){o.textContent='ما قدرنا نفتح المرفق. تأكد من الإنترنت.'}};
async function idRun(f,isNew){const u=UI.idr;if(!u||!$('#idr'))return;u.file=isNew?f:null;u.run=(u.run||0)+1;const run=u.run,live=()=>UI.idr===u&&u.run===run&&!!$('#idr'),say=t=>{if(live())$('#idr').innerHTML='<p class="mut">⏳ '+t+'</p>'};
  try{say('جاري فتح الصورة…');const c=await idCanvas(f),r=await idOcr(c,say,live);if(!live()||!r)return;u.run++;u.r=r;u.rows=idRows(person(u.pid),r);idDraw()}
  catch(e){console.warn(e);if(live())$('#idr').innerHTML='<p class="neg">ما قدرنا نقرأ. تأكد من الإنترنت (القارئ بيتحمّل أول مرة) ومن إن الملف صورة أو PDF مش مقفول.</p>'}}
function idDraw(){const u=UI.idr,r=u.r,o=$('#idr');if(!o)return;UI.fd=true;
  o.innerHTML=`<div class="note"${r.low||!r.ok?' data-lgs="background:var(--warn-bg);border-color:var(--warn-line)"':''}>${r.low?(u.rows.length?'⚠️ ما لقينا أسطر <bdi>&lt;&lt;&lt;</bdi>، فهذا تخمين من النص. علّم الصح بس.':'⚠️ ما قدرنا نقرأ معلومات. جرّب صورة أوضح ومستقيمة وبدون لمعة.'):r.ok?'✓ انقرأت أسطر الوثيقة وأرقام التحقق طابقت. راجع الأسماء.':'⚠️ التواريخ طابقت، بس رقم الوثيقة مش مؤكد. راجعه قبل ما تعلّمه.'}${r.exp&&r.exp<today()?'<br><b class="neg">الوثيقة منتهية.</b>':''}</div>
   ${u.rows.length?`<div class="wbt">${u.rows.map((x,i)=>`<label class="wbrw"><input type="checkbox" ${x.on?'checked':''} data-lg-change="231" data-x231_0="${i}"><span><b>${x.l}</b>${x.cur?`<small class="mut">عندك: ${esc(x.cur)}</small>`:''}</span><input id="id_${x.k}" type="${x.ty}" value="${esc(x.v)}" aria-label="${x.l}" data-lg-input="232" data-x232_0="${i}"></label>`).join('')}</div>
   <label data-lgs="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="id_doc" ${u.rows.some(x=>x.k==='d_num'&&x.on)?'checked':''} data-lgs="width:20px;min-height:0"> سجّلها بالوثائق: ${r.kind==='P'?'جواز سفر':'هوية'} (مع تنبيه الانتهاء)</label>
   ${u.file?`<label data-lgs="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="id_att" ${MODE==='dbx'?'checked':'disabled'} data-lgs="width:20px;min-height:0"> احفظ الصورة مشفّرة مع المرفقات</label>`:''}
   <div class="dft"><button class="btn" type="button" data-lg-click="233">✓ احفظ المعلّم</button><button class="btn sec" type="button" data-lg-click="234">إلغاء</button></div>`:''}`}
A.idSave=async()=>{const u=UI.idr;if(!u||u.done)return;const V=Object.fromEntries(u.rows.filter(x=>x.on&&String(x.v).trim()).map(x=>[x.k,String(x.v).trim()])),wd=$('#id_doc').checked,wa=!!$('#id_att')&&$('#id_att').checked,r=u.r;let p=u.pid?person(u.pid):null,px=null;
  if(!p&&!V.name)return toast('علّم «اسم المتعامل» أول',null,1);if(wd&&!V.d_num)return toast('علّم رقم الوثيقة، أو شيل علامة «سجّلها بالوثائق»',null,1);
  if(!p){const M=pxFind('p',{name:[V.name,V.full,V.nameEn],dob:V.dob,ids:[V.idNo,V.d_num]});if(M.length){const a=await pxAsk(M,V.name);if(!a||UI.idr!==u)return;const q=a.m&&a.m.g.find(x=>x.s==='p');if(q)p=person(q.id);else px=()=>pxDecide('p:'+p.id,M,a.m||null)}}
  u.done=1;const g=V.g&&(/أنث|انث/.test(V.g)?'f':'m');
  if(!p){p={id:uid(),name:norm(V.name),tag:'متعامل',rel:'',country:(MZ_NAT[r.nat]||[])[1]||'',cur:'AED',phone:'',note:'',created:today()};S.people.push(p);if(px)px()}
  ['full','nameEn','nat','dob','idNo'].forEach(k=>{if(V[k])p[k]=V[k]});if(g)p.g=g;
  if(S.regOn){pNos();regSync();const c=idCard(p);if(c)['full','nameEn','nat','dob','g'].forEach(k=>{const v=k==='g'?g:V[k];if(v&&(!c[k]||ST.regOpen===DEK))c[k]=v});regSync()}
  let d=null;if(wd){const ty=r.kind==='P'?'جواز سفر':'هوية';d=S.docs.find(x=>x.person===p.id&&(x.num||'').replace(/\W/g,'')===V.d_num.replace(/\W/g,''));if(!d){d={id:uid(),person:p.id,type:ty,country:(MZ_NAT[r.iss]||[])[1]||'Other',num:V.d_num,issue:'',exp:'',issuer:'',note:''};S.docs.push(d);if(!cfgS().docTypes.includes(ty))cfgS().docTypes.push(ty)}if(V.d_issue)d.issue=V.d_issue;if(V.d_exp)d.exp=V.d_exp}
  const f=u.file;UI.idr=null;closeM(true);save();ST.person=p.id;go('people');render();toast('✓ انحفظت معلومات '+p.name);if(wa&&f)attUpload([f],d?'docs':'people',d?d.id:p.id)};
const idLine=p=>{const I=[['الاسم الكامل',p.full],['بالإنجليزي',p.nameEn],['الجنسية',p.nat],['الميلاد',p.dob],['رقم الهوية',p.idNo]].filter(x=>x[1]);return I.length?`<section class="panel" data-lgs="margin:10px 0"><h3>🪪 المعلومات الشخصية</h3><div class="cinfo">${I.map(x=>`<div><small>${x[0]}</small><b><bdi>${esc(x[1])}</bdi></b></div>`).join('')}</div></section>`:''};

const PX_L={p:'👤 جهات التعامل',f:'🌳 إرث العائلة',t:'🌲 الشجرة',m:'🕊 الوفيات',h:'📜 الورثة',r:'🆔 سجل الأفراد',c:'🏗 عُهد الحبايل'};
const pxKey=r=>r.s+':'+r.id,pxPair=(a,b)=>[a,b].sort().join('|');
const pxNum=v=>{const x=arDig(String(v||'')).replace(/[^0-9a-z]/gi,'').toUpperCase();return x.length>=5&&/\d/.test(x)&&!/^0+$/.test(x)?x:''};
const pxW=s=>String(s||'').replace(/[ً-ْـ]/g,'').replace(/رحم(ه|ها)\s+الله|المرحوم(ة)?|[()«»"'،,.#-]/g,' ').replace(/(^|\s)(عبد|ابو|أبو|ام|أم)\s+/g,'$1$2').split(/\s+/).filter(w=>w&&!/^(بن|ابن|بنت|الحاج|الحاجة|حاج|حجة|السيد|السيدة)$/.test(w)).map(w=>{w=nz(w);return /^ال.{3,}/.test(w)&&w!=='الله'?w.slice(2):w}).filter(Boolean);
const pxEq=(u,v)=>!!u&&!!v&&(u===v||(u.length>3&&u.length===v.length&&lev(u,v)<=1));
function pxShare(a,b){if(a[0]!==b[0])return 0;const r=b.slice(1);let n=1;a.slice(1).forEach(w=>{const i=r.findIndex(v=>pxEq(w,v));if(i>=0){r.splice(i,1);n++}});return n}
function pxCmp(a,b){const x=a.join(''),y=b.join('');if(!x||!y)return 0;if(x===y)return x.length>1?2:0;if(a[0]!==b[0]||a.length<2||b.length<2)return 0;
  const [s,l]=a.length<=b.length?[a,b]:[b,a];if(s.length<l.length&&s[s.length-1]===l[l.length-1]){let i=0;l.forEach(w=>{if(w===s[i])i++});if(i===s.length)return 1}
  if(pxEq(a[1],b[1])||pxShare(a,b)>=3)return 1;
  return a.length===b.length&&x.length>=6&&y.length>=6&&lev(x,y)<=1?1:0}
function pxAll(){const o=[],add=(s,id,ns,dob,ids,raw,fa)=>{const dod=s==='h'||s==='c'?'':raw.dodA?'':raw.dod||'';const n=ns.filter(Boolean);if(id&&n.length)o.push({s,id,nm:n[0],ns:[...new Set(n)].map(pxW),dob:dob||'',dod,ids:[...new Set((ids||[]).map(pxNum).filter(Boolean))],raw,fa})},dn={};
  (S.docs||[]).forEach(d=>{if(d.person&&d.num)(dn[d.person]=dn[d.person]||[]).push(d.num)});const card={};(S.reg||[]).forEach(c=>{if(c.pid)card[c.pid]=c});
  S.people.filter(p=>p.kind!=='item').forEach(p=>{const c=card[p.id]||{};add('p',p.id,[p.name,p.full,p.nameEn],p.dob||c.dob,[p.idNo,...(dn[p.id]||[])],p)});
  ((S.her&&S.her.fam)||[]).forEach(f=>add('f',f.id,[f.name,f.nameP,f.nameEn,f.short],f.dob,[],f));
  ((S.tree&&S.tree.p)||[]).forEach(x=>add('t',x.id,[x.full||x.name,x.nameEn],x.dobA?'':x.dob,[],x,x.fa));
  (S.mort||[]).forEach(x=>add('m',x.id,[x.name],x.dobA?'':x.dob,[x.idNo],x));
  ((S.her&&S.her.estate&&S.her.estate.heirs)||[]).forEach(h=>add('h',h.id,[h.name],'',[],h));
  (S.reg||[]).filter(c=>!c.arch&&!c.pid&&!c.famId&&!c.trId&&!c.mId&&!c.hId).forEach(c=>add('r',c.id,[c.full,c.name,c.nameEn],c.dob,[c.idNo,c.pass],c));
  const cid={};(S.reg||[]).forEach(c=>{const i=[c.idNo,c.pass].map(pxNum).filter(Boolean);if(i.length)[c.pid&&'p:'+c.pid,c.famId&&'f:'+c.famId,c.trId&&'t:'+c.trId,c.mId&&'m:'+c.mId].forEach(k=>{if(k)cid[k]=i})});o.forEach(r=>{const i=cid[pxKey(r)];if(i)r.ids=[...new Set([...r.ids,...i])]});
  const lk=new Set(S.people.map(p=>hbCustOf(p)).filter(Boolean));hbCustList().forEach(c=>{if(!lk.has(c))add('c',c,[c],'',[],{})});return o}
let PX=null;function pxIdx(fresh){if(!fresh&&PX&&PX.S===S&&PX.e===UI.edN)return PX;const L=pxAll(),K=new Map(L.map(r=>[pxKey(r),r])),up={},find=k=>{while(up[k]&&up[k]!==k)k=up[k];return k},join=(a,b)=>{if(K.has(a)&&K.has(b)){a=find(a);b=find(b);if(a!==b)up[b]=a}};
  L.forEach(r=>{if((r.s==='f'||r.s==='t')&&r.raw.pid)join('p:'+r.raw.pid,pxKey(r));if(r.s==='t'&&r.raw.famId)join('f:'+r.raw.famId,pxKey(r));if(r.s==='h'){const F=L.filter(x=>x.s==='f'&&x.raw.short===r.raw.name);if(F.length===1)join(pxKey(F[0]),pxKey(r))}});
  (S.reg||[]).forEach(c=>{const k=[c.pid&&'p:'+c.pid,c.famId&&'f:'+c.famId,c.trId&&'t:'+c.trId,c.mId&&'m:'+c.mId,c.hId&&'h:'+c.hId].filter(Boolean);k.slice(1).forEach(x=>join(k[0],x))});
  (S.pxSame||[]).forEach(x=>{const [a,b]=x.split('|');join(a,b)});
  const N=new Map(),FW=new Map();L.forEach(r=>{r.g=find(pxKey(r));new Set(r.ns.filter(w=>w.length>1).map(w=>w[0])).forEach(n=>{if(!FW.has(n))FW.set(n,[]);FW.get(n).push(r)});new Set(r.ns.filter(w=>w.length>1).map(w=>w.join(''))).forEach(n=>{if(!N.has(n))N.set(n,[]);N.get(n).push(r)})});
  const G=new Map();L.forEach(r=>{if(!G.has(r.g))G.set(r.g,[]);G.get(r.g).push(r)});return PX={S,e:UI.edN,L,K,N,G,FW,C:new Map(),no:new Set(S.pxNo||[])}}
const pxFar=(a,b,loose)=>{if(!a||!b||a===b)return false;return loose||/-01-01$/.test(a)||/-01-01$/.test(b)?Math.abs(+a.slice(0,4)-+b.slice(0,4))>3:true};
const pxDiff=(a,b)=>pxFar(a.dob,b.dob,a.dod||b.dod||a.s==='m'||b.s==='m')||pxFar(a.dod,b.dod,1);
const pxDead=(a,b,x,y)=>!!((a.dod&&a.dod===b.dod)||(a.dob&&a.dob===b.dob&&!/-01-01$/.test(a.dob)))&&x.some(u=>y.some(v=>pxShare(u,v)>1));
const pxYear=(a,b,x,y)=>!!(a.dob&&b.dob&&a.dob.slice(0,4)===b.dob.slice(0,4))&&x.some(u=>y.some(v=>u.length>1&&v.length>1&&u[0]===v[0]&&pxEq(u[u.length-1],v[v.length-1])));
function pxFind(kind,inp,self){const X=pxIdx(true),me=self&&X.K.get(self),ns=[].concat(inp.name||[]).filter(Boolean).map(pxW).filter(w=>w.length),ids=(inp.ids||[]).map(pxNum).filter(Boolean),out=new Map();
  X.L.forEach(r=>{if(me&&(r.g===me.g||X.no.has(pxPair(self,pxKey(r)))))return;if(kind==='h'?r.s!=='h':r.s==='h')return;let lv=0;
    if(ids.some(i=>r.ids.includes(i)))lv=4;else{if(pxDiff(inp,r))return;let c=0;ns.forEach(a=>r.ns.forEach(b=>{let v=pxCmp(a,b);if(a.length===1&&b.length===1&&r.s!==kind)v=0;if(r.s==='t'&&b.length===1)v=inp.fa&&kind==='t'&&r.fa===inp.fa&&a[0]===b[0]?2:0;if(!v&&kind==='p'&&r.s==='p'&&a[0]===b[0]&&a[0].length>2&&(a.length===1||b.length===1))v=1;c=Math.max(c,v)}));
      const dd=pxDead(inp,r,ns,r.ns);if(!c&&!dd&&!pxYear(inp,r,ns,r.ns))return;lv=dd?3:c===2?(inp.dob&&inp.dob===r.dob?3:2):1}
    const e=out.get(r.g);if(!e||e.lv<lv)out.set(r.g,{lv,r,g:X.G.get(r.g)})});
  return [...out.values()].sort((a,b)=>b.lv-a.lv||(a.r.s===kind?-1:1)).slice(0,6)}
const PX_T={4:['🔴 نفس رقم الهوية أو الجواز: هذا نفس الشخص','neg'],3:['🔴 الاسم والتاريخ متطابقين: غالباً نفس الشخص','neg'],2:['🟠 نفس الاسم',''],1:['🟡 اسم قريب (أو نفس الأول والعائلة وسنة الميلاد)','']};
const pxSec=g=>[...new Set(g.map(r=>PX_L[r.s]))].join(' · ');
function pxAsk(M,name){return new Promise(res=>{UI.res=res;const pick=v=>{const r=UI.res;dlgClose();r&&r(v)};UI.pxPick=i=>pick(i<0?{go:1}:{m:M[i]});
  dlg(`<div class="dhd"><h3>⚠️ الاسم موجود عندك</h3><button type="button" class="x" data-lg-click="235" aria-label="إغلاق">✕</button></div><p class="dmsg">عم تسجّل «${esc(name)}». هل هو واحد من هدول؟</p><div class="pxl">${M.map((m,i)=>`<div class="pxr"><div><b>${esc(m.r.nm)}${m.r.raw.no&&m.r.s!=='m'?` <span class="pno">#${esc(m.r.raw.no)}</span>`:''}</b><small class="${PX_T[m.lv][1]}">${PX_T[m.lv][0]}</small><small class="mut">موجود بـ: ${pxSec(m.g)}${m.r.dob?' · ميلاد <bdi>'+esc(m.r.dob)+'</bdi>':''}</small></div><button type="button" class="btn sm" data-lg-click="236" data-x236_0="${i}">✓ هو نفسه</button></div>`).join('')}</div><div class="dft"><button type="button" class="btn sec" data-lg-click="237">إلغاء</button><button type="button" class="btn sec" data-lg-click="238">👤 شخص ثاني، كمّل التسجيل</button></div>`)})}
const pxAdd=(k,p)=>{S[k]=S[k]||[];if(!S[k].includes(p))S[k].push(p)};
function pxDecide(key,M,m){M.forEach(x=>x.g.forEach(r=>{const p=pxPair(key,pxKey(r));if(m&&x.g===m.g)pxAdd('pxSame',p);else if(!m)pxAdd('pxNo',p)}));
  if(m&&S.regOn){regSync();const c=rgByKey,a=c(key);let me=a;m.g.forEach(r=>{const b=c(pxKey(r));if(me&&b&&b!==me&&rgCanJoin(me,b)){const keep=b.pid||!me.pid&&b.no<me.no?b:me;rgJoin(keep,keep===b?me:b);if(ST.rg)ST.rg=keep.id;me=keep}});regSync()}PX=null;save()}
function pxOpen(r){closeM(true);({p:()=>{ST.person=r.id;go('people')},f:()=>{ST.herTab='fam';go('heritage')},t:()=>{go('tree');ST.tp=r.id},m:()=>{if(page!=='mort')go('mort');setTimeout(()=>A.mtCard(r.id),80)},h:()=>{ST.herTab='estate';go('heritage')},r:()=>{go('reg');ST.rg=r.id},c:()=>{location.href='./#custody'}})[r.s]();if(r.s!=='m'&&r.s!=='c')render()}
A.pxOpen=k=>{const r=pxIdx().K.get(k);if(r)pxOpen(r)};
const pxF=(k,F)=>{F.px=k;return F};
async function pxQuick(name){const M=pxFind('p',{name});if(!M.length)return{after:()=>{}};const a=await pxAsk(M,name);if(!a)return null;const q=a.m&&a.m.g.find(r=>r.s==='p');if(q)return{p:person(q.id)};return{after:p=>pxDecide('p:'+p.id,M,a.m||null)}}
function pxAlso(key){const X=pxIdx(),me=X.K.get(key);if(!me)return[];if(X.C.has(key))return X.C.get(key);const o=new Map();X.G.get(me.g).forEach(r=>{if(r!==me)o.set(pxKey(r),{r,sure:1})});
  me.ns.filter(w=>w.length>1).forEach(w=>(X.N.get(w.join(''))||[]).forEach(r=>{const k=pxKey(r);if(r===me||o.has(k)||pxDiff(me,r)||X.no.has(pxPair(key,k)))return;o.set(k,{r,sure:0})}));
  new Set(me.ns.filter(w=>w.length>1).map(w=>w[0])).forEach(n=>(X.FW.get(n)||[]).forEach(r=>{const k=pxKey(r);if(r===me||r.s===me.s||o.has(k)||pxDiff(me,r)||X.no.has(pxPair(key,k)))return;if(pxDead(me,r,me.ns,r.ns)||me.ns.some(u=>u.length>2&&r.ns.some(v=>v.length>2&&pxCmp(u,v)&&pxShare(u,v)>2)))o.set(k,{r,sure:0})}));
  const out=[...o.values()];X.C.set(key,out);return out}
function pxTag(key,links){const A_=pxAlso(key),own=A_.some(x=>x.r.s===key[0]),seen=new Set(),L=A_.filter(x=>x.r.s!==key[0]&&!seen.has(x.r.s)&&seen.add(x.r.s));if(!L.length&&!own)return'';
  return `<span class="pxt">${own?'<b class="neg" title="نفس الاسم مسجّل مرة ثانية بهالقسم">⚠️ مكرر هون</b>':''}${L.length?'<small>🔁 '+(links?'موجود كمان بـ':'كمان بـ')+':</small>'+L.map(x=>links?`<button type="button" class="pill" data-lg-click="239" data-x239_0="${esc(pxKey(x.r)).replace(/'/g,'')}" title="${x.sure?'مربوط':'بنفس الاسم'}">${PX_L[x.r.s]}${x.sure?'':' ؟'}</button>`:`<i title="${x.sure?'مربوط':'بنفس الاسم'}">${PX_L[x.r.s]}${x.sure?'':' ؟'}</i>`).join(''):''}</span>`}
const pxBox=key=>{const t=pxTag(key,1),c=S.regOn&&rgByKey(key),n=c?`<button type="button" class="pill pxn" data-lg-click="240" data-x240_0="${c.id}" title="افتح ملفه">🆔 ملف #${c.no}</button> `:'';return t||n?`<div class="pxb"><span class="pxt">${n}</span>${t}</div>`:''};
const rgHeirs=()=>((S.her&&S.her.estate&&S.her.estate.heirs)||[]);
function rgEnsureM(){let n=0;const R_=RG(),M=new Map((S.mort||[]).map(x=>[x.id,x])),H=new Map(rgHeirs().map(h=>[h.id,h]));
  const bare=c=>!c.pid&&!c.famId&&!c.trId&&!c.mId&&!c.hId;
  [['mId',M,'lm','m'],['hId',H,'lh','h']].forEach(([k,X,l,s])=>{const on=new Map(),old=new Map();R_.forEach(c=>{if(c[k]&&!X.has(c[k])){c[l]=c[k];c[k]='';if(c.b)delete c.b[s];if(bare(c)&&!c.arch){c.arch=true;c.auto=1}n++}if(c[k])on.set(c[k],c);else if(c[l])old.set(c[l],c)});
    X.forEach((x,id)=>{if(on.has(id)||!(x.name||'').trim())return;let c=old.get(id);if(c){if(c.auto){c.arch=false;delete c.auto}}
      else if(k==='hId'){const F=((S.her&&S.her.fam)||[]).filter(f=>f.short===x.name);if(F.length===1)c=R_.find(q=>q.famId===F[0].id&&!q.hId)}
      if(c)c[k]=id;else c=rgNew({[k]:id,...(k==='hId'?{name:x.name,g:x.sex==='f'?'f':'m'}:{})});on.set(id,c);n++})});
  /* «هو نفسه» من المرحلة الأولى */
  if((S.pxSame||[]).length&&S.pxSame.length!==S.pxJ){S.pxSame.forEach(p=>{const [a,b]=p.split('|').map(rgByKey);if(a&&b&&a!==b&&rgCanJoin(a,b)){const k=a.pid||(!b.pid&&a.no<b.no)?a:b;rgJoin(k,k===a?b:a)}});S.pxJ=S.pxSame.length;n++}
  return n}
const rgByKey=k=>{const i=k.indexOf(':'),s=k.slice(0,i),id=k.slice(i+1),f={p:'pid',f:'famId',t:'trId',m:'mId',h:'hId',r:'id'}[s];return f&&RG().find(c=>c[f]===id)};
function rgPull(c,DX){let n=0;const put=(k,v)=>{if(v&&!c[k]){c[k]=v;n++}},p=c.pid&&DX.P.get(c.pid),m=c.mId&&DX.M.get(c.mId);
  if(p){['full','nameEn','nat','dob','g','idNo'].forEach(k=>put(k,p[k]));(DX.D.get(p.id)||[]).forEach(d=>{if(/جواز/.test(d.type||''))put('pass',d.num);else if(/هوية/.test(d.type||'')&&!/إقامة/.test(d.type||''))put('idNo',d.num)})}
  if(p&&(c.docs||[]).length){S.docs.push(...c.docs.map(d=>({...d,person:p.id})));c.docs=[];n++}
  const t=rgRec(c,'t');if(t)put('pob',t.pob);if(m){put('idNo',m.idNo);put('pob',m.pob);put('name',c.full)}return n}
const rgDX=()=>{const D=new Map();(S.docs||[]).forEach(d=>{if(d.num){if(!D.has(d.person))D.set(d.person,[]);D.get(d.person).push(d)}});return{P:new Map(S.people.map(p=>[p.id,p])),M:new Map((S.mort||[]).map(x=>[x.id,x])),D}};
A.regGo=id=>{closeM(true);ST.rg=id;if(page==='reg')render();else go('reg')};
A.quickPerson=async(id,name)=>{const p=await A.addPerson('__none',name);if(!p)return;const b=$('#'+id);if(b){b.parentNode.outerHTML=partySel(id,p.id);entLeg(id)}};
const WL=()=>{const w=S.will=S.will||{};w.me=w.me||{};w.heirs=w.heirs||[];w.assets=w.assets||[];w.conds=w.conds||[];w.roles=w.roles||{};w.vers=w.vers||[];return w};
const wlOpen=()=>!!ST.wlOpen&&ST.wlOpen===DEK;
const WL_DOTS='............................';
const WL_REL=['ابن','ابنة','زوجة','زوج','أب','أم','أخ','أخت','أخرى'];
const WL_PARTS=['شائع','كامل','نص','ثلث','ربع'];
const WL_ROLES=[['exec','منفّذ الوصية'],['exec2','منفّذ بديل'],['nazir','ناظر الصدقة / الوقف'],['nazir2','ناظر بديل'],['special','الأبناء ذوو الحالة الخاصة'],['guard','القيّم على حصتهم'],['guard2','قيّم بديل'],['copies','عدد النسخ الأصلية']];
const wlH=id=>WL().heirs.find(h=>h.id===id),wlA=id=>WL().assets.find(a=>a.id===id);
const wlNm=h=>{if(!h)return '—';const p=h.pid&&person(h.pid);return (h.name||(p&&p.name)||'—').trim()};
const wlSum=()=>WL().heirs.reduce((s,h)=>s+(+h.shares||0),0);
const wlPct=h=>{const t=wlSum();return t?Math.round((+h.shares||0)/t*10000)/100:0};
const wlOwn=a=>Object.keys(a.own||{}).filter(wlH);
const wlArea=x=>{const m=String(x||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/,/g,'').match(/^\s*(\d+(?:\.\d+)?)\s*(م²|م2|م|متر)?\s*$/);return m?+m[1]:null};
const wlMine=h=>WL().assets.filter(a=>a.own&&h.id in a.own);
function wlLine(a,hid,partners=true){const p=String(a.own[hid]||'').trim(),nm=a.name+(a.loc?' – '+a.loc:''),ar=wlArea(p);
  let t=!p||p==='شائع'?'حصة شائعة في '+nm:p==='كامل'?nm+'، كاملاً':ar!==null?'مساحة ('+p.replace(/\s*(م²|م2|م|متر)\s*$/,'')+') م² من '+nm:p+' من '+nm;
  if(ar!==null&&wlArea(a.total)!==null)t+=' البالغة مساحتها الإجمالية ('+wlArea(a.total)+') م²';
  const o=wlOwn(a).filter(x=>x!==hid).map(x=>wlNm(wlH(x)));if(partners&&o.length&&p!=='كامل')t+='، مشاركةً مع: '+o.join('، ');return t+'.'}
function wlVal(a,hid){const pr=a.prop&&prop(a.prop);if(!pr||!(+pr.value))return null;const p=String(a.own[hid]||'').trim(),v=+pr.value,ar=wlArea(p),tot=wlArea(a.total),fr={'نص':1/2,'ثلث':1/3,'ربع':1/4}[p];
  let x=null;if(p==='كامل')x=v;else if(ar!==null&&tot)x=v*ar/tot;else if(fr)x=v*fr;else if(!p||p==='شائع'){const O=wlOwn(a).filter(k=>{const q=String(a.own[k]||'').trim();return !q||q==='شائع'}),t=O.reduce((s,k)=>s+(+wlH(k).shares||0),0);x=t?v*(+wlH(hid).shares||0)/t:null}
  return x===null?null:{v:Math.round(x),cur:pr.cur||'JOD'}}
function wlCheck(){const w=WL(),E=[],R=[];
  if(!w.me.name)E.push('اكتب اسمك ببيانات الموصي، لأنه بيطلع تحت بالتوقيع.');
  if(!w.heirs.length)E.push('ما في ورثة لسا.');
  w.heirs.forEach(h=>{if(!(+h.shares>0))E.push('«'+wlNm(h)+'» ما إله عدد حصص.')});
  const sons=w.heirs.filter(h=>h.rel==='ابن'),dau=w.heirs.filter(h=>h.rel==='ابنة');
  if(sons.length&&dau.length&&sons.some(s=>dau.some(d=>Math.abs((+s.shares||0)-2*(+d.shares||0))>0.001)))E.push('حصة الابن لازم تكون ضعف حصة البنت شرعاً، والأرقام هون مش هيك.');
  const wv=w.heirs.filter(h=>h.rel==='زوجة');if(wv.length>1&&new Set(wv.map(h=>+h.shares||0)).size>1)E.push('الزوجات بيتقاسموا نصيبهن بالتساوي، والحصص هون مختلفة.');
  w.assets.forEach(a=>{const O=wlOwn(a);if(!O.length)return E.push('«'+a.name+'» مش موزّع على حدا.');
    if(O.filter(k=>String(a.own[k]).trim()==='كامل').length>1)E.push('«'+a.name+'»: أكثر من واحد مكتوب إله «كامل».');
    const tot=wlArea(a.total),ar=O.map(k=>wlArea(a.own[k]));if(tot&&ar.every(x=>x!==null)){const s=ar.reduce((x,y)=>x+y,0);if(Math.abs(s-tot)>0.01)E.push('«'+a.name+'»: مجموع المساحات '+s+' م² والمساحة الكاملة '+tot+' م².')}});
  w.heirs.filter(h=>!wlMine(h).length).forEach(h=>R.push('«'+wlNm(h)+'» ما إله ولا ملك مخصص (بياخذ من الأموال النقدية بس).'));
  const miss=WL_ROLES.filter(([k])=>!(w.roles[k]||'').trim()).map(r=>r[1]);if(miss.length)R.push('لسا فاضي: '+miss.join('، ')+'. بيطلعوا بالوثيقة نقاط لتعبّيهم بعدين.');
  if(!w.me.idNo||!w.me.pass)R.push('رقم الهوية أو الجواز فاضي.');
  return {E,R}}

A.wlUnlock=async()=>{const pw=$('#wl_pw').value;if(!pw)return;$('#wl_err').textContent='جاري التحقق…';try{if(!await pinOK(pw))throw 0;ST.wlOpen=DEK;try{hidSet(true,true)}catch(e){};render()}catch(e){await new Promise(r=>setTimeout(r,800));if($('#wl_err')){$('#wl_err').textContent='الباسورد خطأ';$('#wl_pw').select()}}};
A.wlClose=()=>{ST.wlOpen=null;closeM(true);render();toast('🔒 انقفلت الوصية')};
R.will=()=>{if(!wlOpen())return `<section class="panel hlock"><div class="hli">📜🔒</div><h3>الوصية مقفولة</h3><div class="mut" data-lgs="font-size:13px;line-height:1.8">افتحها بالرمز السري (نفس رمز المحل) أو باسورد البرنامج أو بالبصمة / الوجه، وبتضل مفتوحة وانت متنقّل لحد ما تقفلها بزر «🔒 قفل» أو ينقفل البرنامج.</div><input type="password" id="wl_pw" data-lgs="margin-top:12px" placeholder="الرمز السري أو باسورد البرنامج" data-lg-keydown="241" aria-label="الباسورد" autocomplete="current-password"><div class="err" id="wl_err"></div><button class="btn full" data-lg-click="242">فتح</button></section>`;
  const w=WL(),C=wlCheck(),T=WL_TABS.some(x=>x[0]===ST.wlTab)?ST.wlTab:'sum',cnt={heirs:w.heirs.length,assets:w.assets.length,conds:w.conds.length,docs:w.vers.length};
  return `<section class="mmhd"><div><b>📜 وصيتي</b><span>${w.heirs.length} وارث · ${w.assets.length} ملك${w.date?' · بتاريخ '+esc(w.date):''}</span></div><button class="btn sec sm" data-lg-click="243">🔒 اقفل</button></section>
  <div class="tabs wltabs">${WL_TABS.map(([k,l])=>`<span class="tab ${k===T?'on':''}" data-a="tab" data-t="wlTab" data-v="${k}">${l}${cnt[k]?' ('+cnt[k]+')':''}${k==='sum'&&C.E.length?' ⚠️':''}</span>`).join('')}</div>`+WL_R[T](w,C)};
const WL_TABS=[['sum','🏠 الملخص'],['me','👤 الموصي'],['heirs','👨‍👩‍👧‍👦 الورثة'],['assets','🏘 الأملاك'],['roles','🧑‍⚖️ المنفّذ والقيّم'],['conds','📌 الشروط'],['docs','🖨 التقارير والنسخ']];
A.wlGo=(t,h)=>{ST.wlTab=t;ST.wlHv=h||null;render();window.scrollTo(0,0)};
const wlChecks=C=>(C.E.length?`<section class="panel wlerr"><h3>⚠️ لازم تنتبه (${C.E.length})</h3>${C.E.map(x=>`<div>• ${esc(x)}</div>`).join('')}</section>`:WL().heirs.length?`<div class="note">✓ الحصص والتوزيع متطابقين.</div>`:'')
  +(C.R.length?`<section class="panel wlrem"><h3>📝 لسا ناقص (مش ضروري هلق)</h3>${C.R.map(x=>`<div>• ${esc(x)}</div>`).join('')}</section>`:'');
const wlAssetCard=a=>{const O=wlOwn(a);return `<div class="wla"><div class="wlah"><b>${esc(a.name)}</b>${a.loc?`<span class="mut">📍 ${esc(a.loc)}</span>`:''}${a.total?`<span class="pill">${esc(a.total)}</span>`:''}${a.prop&&prop(a.prop)?`<span class="pill" title="مربوط بالأملاك">🏘 ${esc(prop(a.prop).name)}</span>`:''}<span class="sp"></span><button class="btn sec sm" data-lg-click="244" data-x244_0="${a.id}">✏️</button></div>
    <div class="wlo">${O.length?O.map(k=>`<span class="pill wlpk" data-lg-click="245" data-x245_0="${k}">${esc(wlNm(wlH(k)))}${String(a.own[k]||'').trim()?' · '+esc(a.own[k]):''}</span>`).join(''):'<span class="neg">مش موزّع على حدا</span>'}</div>${a.note?`<div class="mut wln">📌 ${esc(a.note)}</div>`:''}</div>`};
const wlHeirConds=h=>WL().conds.filter(c=>nz(c.text+c.title).includes(nz(wlNm(h)))||wlMine(h).some(a=>nz(c.text+c.title).includes(nz(a.name))));
const WL_R={
 sum:(w,C)=>{const rl=w.roles,fill=WL_ROLES.filter(([k])=>(rl[k]||'').trim()).length;
  return `<div class="wlst"><div data-lg-click="246"><b>${w.heirs.length}</b><span>وارث · ${fmt(wlSum(),2).replace(/\.00$/,'')} حصة</span></div><div data-lg-click="247"><b>${w.assets.length}</b><span>ملك</span></div><div data-lg-click="248"><b>${w.conds.length}</b><span>بند خاص</span></div><div data-lg-click="249"><b>${fill}/${WL_ROLES.length}</b><span>منفّذ وناظر وقيّم</span></div></div>`
  +wlChecks(C)
  +(w.heirs.length?`<section class="panel"><h3>👨‍👩‍👧‍👦 نصيب كل وارث <span class="mut" data-lgs="font-size:12px;font-weight:400">(اكبس على الاسم لتفتح شاشته)</span></h3><div class="wlhc">${w.heirs.map(h=>`<div class="wlh" data-lg-click="250" data-x250_0="${h.id}"><b>${esc(wlNm(h))}</b><span class="mut">${esc(h.rel||'')} · ${+h.shares||0} حصة</span><div class="wlbar"><i data-lgs="width:${Math.min(100,wlPct(h))}%"></i></div><span><b>${wlPct(h)}%</b> · ${wlMine(h).length} ملك</span></div>`).join('')}</div></section>`
   :`<section class="panel"><h3>📜 ابدأ وصيتك</h3><div class="mut" data-lgs="line-height:1.9">عبّي بياناتك، بعدين الورثة، بعدين الأملاك. أو استورد ملف جاهز من «التقارير والنسخ».</div><div class="dft" data-lgs="padding:10px 0 0"><button class="btn" data-lg-click="251">👤 بياناتي</button><button class="btn sec" data-lg-click="252">⬆ استيراد من ملف</button></div></section>`)},
 me:w=>{const me=w.me;return `<section class="panel"><h3>👤 بيانات الموصي <button class="btn sec sm" data-lg-click="253">✏️ تعديل</button></h3><div class="sumlist"><div><span>الاسم</span><b>${esc(me.name||'—')}</b></div><div><span>الأصل</span><b>${esc(me.origin||'—')}</b></div><div><span>الإقامة</span><b>${esc(me.res||'—')}</b></div><div><span>رقم الهوية</span><b>${esc(me.idNo||'—')}</b></div><div><span>رقم الجواز</span><b>${esc(me.pass||'—')}</b></div><div><span>تاريخ الوصية</span><b>${esc(w.date||'—')}</b></div><div><span>تاريخ جدول تفصيل القسمة</span><b>${esc(w.tableDate||'—')}</b></div></div></section>`},
 heirs:(w,C)=>{const h=ST.wlHv&&wlH(ST.wlHv);
  if(h){const M=wlMine(h),cs=wlHeirConds(h);return `<div class="dft wltop"><button class="btn sec sm" data-lg-click="254">→ كل الورثة</button></div>
   <section class="panel"><h3>${esc(h.rel||'')} ${esc(wlNm(h))}${h.pid?' <span class="mut" title="مربوط بملفه">🔗</span>':''} <button class="btn sec sm" data-lg-click="255" data-x255_0="${h.id}">✏️ تعديل</button><button class="btn sm" data-lg-click="256" data-x256_0="${h.id}">🖨 تقريره</button></h3>
   <div class="sumlist"><div><span>عدد الحصص</span><b>${+h.shares||0} من ${fmt(wlSum(),2).replace(/\.00$/,'')}</b></div><div><span>النسبة من التركة</span><b>${wlPct(h)}%</b></div><div><span>الأملاك المخصصة</span><b>${M.length}</b></div></div></section>
   <section class="panel"><h3>🏘 أملاكه</h3>${M.length?M.map(a=>{const v=wlVal(a,h.id);return `<div class="wla"><div class="wlah"><b>${esc(a.name)}</b>${a.own[h.id]?`<span class="pill">${esc(a.own[h.id])}</span>`:'<span class="pill">شائع</span>'}${v?`<span class="pill">≈ ${fmt(v.v)} ${esc(v.cur)}</span>`:''}<span class="sp"></span><button class="btn sec sm" data-lg-click="257" data-x257_0="${a.id}">✏️</button></div><div class="wln">${esc(wlLine(a,h.id))}</div>${a.note?`<div class="mut wln">📌 ${esc(a.note)}</div>`:''}</div>`}).join(''):'<div class="mut">ما إله أملاك مخصصة. نصيبه من الأموال النقدية.</div>'}</section>
   ${cs.length?`<section class="panel"><h3>📌 شروط بتخصّه</h3>${cs.map(c=>`<div class="wla"><b>${esc(c.title||'بند')}</b><div class="wln">${esc(c.text||'')}</div></div>`).join('')}</section>`:''}`}
  const t=wlSum();return `<section class="panel"><h3>👨‍👩‍👧‍👦 الورثة والحصص <button class="btn sm" data-lg-click="258">＋ وارث</button></h3>${w.heirs.length?`<div class="tblw"><table class="wlt"><thead><tr><th>الوارث</th><th>الصلة</th><th>الحصص</th><th>النسبة</th><th>أملاك</th><th></th></tr></thead><tbody>${w.heirs.map(h=>`<tr><td><a href="javascript:void 0" data-lg-click="259" data-x259_0="${h.id}"><b>${esc(wlNm(h))}</b></a>${h.pid?' <span class="mut" title="مربوط بملفه">🔗</span>':''}</td><td>${esc(h.rel||'')}</td><td class="num">${fmt(+h.shares||0,2).replace(/\.00$/,'')}</td><td class="num">${wlPct(h)}%</td><td class="num">${wlMine(h).length}</td><td class="wlb"><button class="btn sec sm" data-lg-click="260" data-x260_0="${h.id}">✏️</button><button class="btn sec sm" data-lg-click="261" data-x261_0="${h.id}">🖨 تقريره</button></td></tr>`).join('')}<tr class="wltot"><td>المجموع</td><td></td><td class="num">${fmt(t,2).replace(/\.00$/,'')}</td><td class="num">${t?'100%':'—'}</td><td></td><td></td></tr></tbody></table></div>`:'<div class="mut">ضيف الورثة وعدد حصص كل واحد، والنسبة بتنحسب لحالها.</div>'}</section>`},
 assets:w=>`<section class="panel"><h3>🏘 الأملاك ولمين بتروح <button class="btn sm" data-lg-click="262">＋ ملك</button></h3>${w.assets.map(wlAssetCard).join('')||'<div class="mut">لكل ملك بتكتب أصحابه ونصيب كل واحد. هيك ما بيصير ملك مكتوب عند واحد ومنسي عند شريكه.</div>'}</section>`,
 roles:w=>{const rl=w.roles;return `<section class="panel"><h3>🧑‍⚖️ المنفّذ والناظر والقيّم <button class="btn sec sm" data-lg-click="263">✏️ تعبئة</button></h3><div class="mut" data-lgs="font-size:12.5px;margin-bottom:6px">كلها اختيارية. اللي بتتركه فاضي بيطلع بالوثيقة نقاط (....) لتعبّيه بعدين.</div><div class="sumlist">${WL_ROLES.map(([k,l])=>`<div><span>${l}</span><b class="${(rl[k]||'').trim()?'':'mut'}">${esc((rl[k]||'').trim()||'لسا ما تحدد')}</b></div>`).join('')}</div></section>`},
 conds:w=>`<section class="panel"><h3>📌 شروط وبنود خاصة <button class="btn sm" data-lg-click="264">＋ بند</button></h3>${w.conds.length?w.conds.map(c=>`<div class="wla"><div class="wlah"><b>${esc(c.title||'بند')}</b><span class="sp"></span><button class="btn sec sm" data-lg-click="265" data-x265_0="${c.id}">✏️</button></div><div class="wln">${esc(c.text||'')}</div></div>`).join(''):'<div class="mut">مثل شرط سطح الروف، أو الصدقة الجارية من إيراد محل.</div>'}</section>`,
 docs:w=>`<section class="panel"><h3>🖨 التقارير</h3><div class="dft wltop"><button class="btn" data-lg-click="266">🖨 الوثيقة كاملة</button><button class="btn sec" data-lg-click="267">🖨 جدول الأملاك</button></div><div class="mut" data-lgs="font-size:12.5px">تقرير كل وارث لحاله من شاشته بتبويب «الورثة».</div></section>
  <section class="panel"><h3>🗂 النسخ <button class="btn sm" data-lg-click="268">💾 احفظ نسخة</button><button class="btn sec sm" data-lg-click="269">⬆ استيراد من ملف</button></h3>${w.vers.length?w.vers.slice().reverse().map(v=>`<div class="wla"><div class="wlah"><b>${esc(v.label||'نسخة')}</b><span class="mut">${esc((v.at||'').replace('T',' ').slice(0,16))}</span><span class="sp"></span><button class="btn sec sm" data-lg-click="270" data-x270_0="${v.id}">🖨</button><button class="btn sec sm" data-lg-click="271" data-x271_0="${v.id}">↩ رجّعها</button><button class="btn sec sm" data-lg-click="272" data-x272_0="${v.id}">🗑</button></div></div>`).join(''):'<div class="mut">احفظ نسخة قبل أي تعديل كبير، وبتقدر ترجعلها.</div>'}</section>`};

A.wlMe=()=>{const w=WL();openForm('👤 بيانات الموصي',[{k:'name',l:'الاسم الكامل (بيطلع تحت بالتوقيع)',t:'text',req:1,wide:1},{k:'origin',l:'الأصل',t:'text'},{k:'res',l:'الإقامة',t:'text'},{k:'idNo',l:'رقم الهوية',t:'text'},{k:'pass',l:'رقم الجواز',t:'text'},{k:'date',l:'تاريخ الوصية',t:'date'},{k:'tableDate',l:'تاريخ جدول تفصيل القسمة',t:'date'}],{...w.me,date:w.date,tableDate:w.tableDate},o=>{w.me={name:o.name,origin:o.origin,res:o.res,idNo:o.idNo,pass:o.pass};w.date=o.date;w.tableDate=o.tableDate})};
A.wlHeir=id=>{const w=WL(),h=id?wlH(id):null,others=[...S.people].filter(p=>p.kind!=='item').sort(byName);
  openForm(h?'✏️ '+esc(wlNm(h)):'＋ وارث',[{k:'pid',l:'ملفه (اختياري)',t:'select',o:()=>[{v:'',l:'—'},...others.map(p=>({v:p.id,l:p.name}))],addP:1,wide:1},{k:'name',l:'الاسم بالوصية (إذا فاضي بياخذ اسم ملفه)',t:'text',wide:1},{k:'rel',l:'الصلة',t:'select',o:()=>WL_REL},{k:'shares',l:'عدد الحصص',t:'number',req:1}],h||{rel:'ابن'},o=>{
    if(!o.name&&!o.pid)return;const x=h||{id:uid()};x.pid=o.pid||'';x.name=o.name||((person(o.pid)||{}).name)||'';x.rel=o.rel;x.shares=num(o.shares);if(!h)w.heirs.push(x)});
  if(h){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="273" data-x273_0="${h.id}">🗑 حذف</button>`)}};
A.wlHeirDel=async id=>{const h=wlH(id);if(!h||!(await ask('بدك تحذف «'+wlNm(h)+'» من الوصية؟ بينشال كمان من أصحاب كل الأملاك.',{danger:true,ok:'حذف'})))return;const w=WL();w.heirs=w.heirs.filter(x=>x.id!==id);w.assets.forEach(a=>{if(a.own)delete a.own[id]});closeM(true);save();render()};
A.wlAsset=id=>{const w=WL(),a=id?wlA(id):null;if(!w.heirs.length)return info('ضيف الورثة أول، بعدين الأملاك.');
  const F=[{k:'name',l:'الملك',t:'text',req:1,wide:1},{k:'loc',l:'الموقع',t:'text'},{k:'total',l:'المساحة الكاملة (اختياري، مثلاً 3000 م²)',t:'text'},{k:'prop',l:'مربوط بالأملاك (للقيمة، اختياري)',t:'select',o:()=>[{v:'',l:'—'},...S.props.map(p=>({v:p.id,l:p.name}))]},
    ...w.heirs.map(h=>({k:'o_'+h.id,l:'نصيب '+wlNm(h),t:'list',o:()=>WL_PARTS})),{k:'note',l:'شرط أو ملاحظة على هالملك',t:'textarea',wide:1}];
  const row=a?{...a,...Object.fromEntries(Object.entries(a.own||{}).map(([k,v])=>['o_'+k,v===''?'شائع':v]))}:{};
  openForm(a?'✏️ '+esc(a.name):'＋ ملك',F,row,o=>{const x=a||{id:uid()};x.name=o.name;x.loc=o.loc;x.total=o.total;x.prop=o.prop||'';x.note=(o.note||'').trim();x.own={};w.heirs.forEach(h=>{const v=(o['o_'+h.id]||'').trim();if(v)x.own[h.id]=v==='شائع'?'':v});if(!a)w.assets.push(x)});
  const g=$('#lgmodal .fgrid');if(g)g.insertAdjacentHTML('beforeend',`<div class="fw mut" data-lgs="font-size:12.5px;line-height:1.8">اترك نصيب الوارث فاضي إذا الملك مش إله. «شائع» يعني شريك بنسبة حصصه. أو اكتب «كامل»، أو المساحة مثل «790 م²»، أو «ربع».</div>`);
  if(a){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="274" data-x274_0="${a.id}">🗑 حذف</button>`)}};
A.wlAssetDel=async id=>{const a=wlA(id);if(!a||!(await ask('بدك تحذف «'+a.name+'» من الوصية؟',{danger:true,ok:'حذف'})))return;const w=WL();w.assets=w.assets.filter(x=>x.id!==id);closeM(true);save();render()};
A.wlRoles=()=>{const w=WL();openForm('🧑‍⚖️ المنفّذ والناظر والقيّم',WL_ROLES.map(([k,l])=>({k,l,t:'text'})),{...w.roles},o=>{WL_ROLES.forEach(([k])=>w.roles[k]=(o[k]||'').trim())});
  const g=$('#lgmodal .fgrid');if(g)g.insertAdjacentHTML('afterbegin',`<div class="fw mut" data-lgs="font-size:12.5px">كلها اختيارية. اللي بتتركه فاضي بيطلع بالوثيقة نقاط (....) لتعبّيه بعدين.</div>`)};
A.wlCond=id=>{const w=WL(),c=id?w.conds.find(x=>x.id===id):null;openForm(c?'✏️ بند':'＋ بند خاص',[{k:'title',l:'العنوان',t:'text',req:1,wide:1},{k:'text',l:'نص البند',t:'textarea',req:1,wide:1}],c||{},o=>{const x=c||{id:uid()};x.title=o.title;x.text=o.text;if(!c)w.conds.push(x)});
  if(c){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="275" data-x275_0="${c.id}">🗑 حذف</button>`)}};
A.wlCondDel=async id=>{if(!(await ask('بدك تحذف هالبند؟',{danger:true,ok:'حذف'})))return;const w=WL();w.conds=w.conds.filter(x=>x.id!==id);closeM(true);save();render()};

const wlSnap=()=>{const {vers,vals,...x}=WL();return JSON.parse(JSON.stringify(x))};
A.wlVer=()=>openForm('💾 احفظ نسخة من الوصية',[{k:'label',l:'اسم النسخة',t:'text',req:1,wide:1}],{label:'نسخة '+today()},o=>{WL().vers.push({id:uid(),at:new Date().toISOString(),label:o.label,snap:wlSnap()})});
A.wlVerBack=async id=>{const w=WL(),v=w.vers.find(x=>x.id===id);if(!v||!(await ask('بترجع الوصية لنسخة «'+v.label+'». الوضع الحالي بينحفظ نسخة قبلها، فما بيضيع شي.',{ok:'رجّعها'})))return;w.vers.push({id:uid(),at:new Date().toISOString(),label:'قبل الرجوع لـ «'+v.label+'»',snap:wlSnap()});const vs=w.vers;S.will={...JSON.parse(JSON.stringify(v.snap)),vers:vs,vals:w.vals||[]};save();render();toast('✓ رجعت للنسخة')};
A.wlVerDel=async id=>{if(!(await ask('بدك تحذف هالنسخة؟',{danger:true,ok:'حذف'})))return;const w=WL();w.vers=w.vers.filter(x=>x.id!==id);save();render()};
A.wlVerRep=id=>{const v=WL().vers.find(x=>x.id===id);if(!v)return;const cur=S.will;S.will={...JSON.parse(JSON.stringify(v.snap)),vers:[]};try{wlDocWin('الوصية – '+v.label)}finally{S.will=cur}};

A.wlImport=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;let d;try{d=JSON.parse(await f.text());d=d.will||d}catch(e){return info('الملف مش مقروء.')}return wlImportData(d)};i.click()};
async function wlImportData(d){
  if(!d||!Array.isArray(d.heirs)||!Array.isArray(d.assets))return info('الملف ما فيه ورثة وأملاك بالشكل المطلوب.');const w=WL();
  if((w.heirs.length||w.assets.length)&&!(await ask('عندك وصية مدخلة. الاستيراد بيحطّ مكانها، والحالية بتنحفظ نسخة قبلها.',{ok:'استورد'})))return;
  if(w.heirs.length||w.assets.length)w.vers.push({id:uid(),at:new Date().toISOString(),label:'قبل الاستيراد',snap:wlSnap()});
  const vs=w.vers,ids={};const H=d.heirs.map(h=>{const x={id:uid(),pid:'',name:String(h.name||'').trim(),rel:h.rel||'',shares:num(h.shares)};ids[h.id||h.name]=x.id;const p=S.people.find(p=>p.kind!=='item'&&nz(p.name)===nz(x.name));if(p)x.pid=p.id;return x});
  const As=d.assets.map(a=>{const own={};Object.entries(a.own||{}).forEach(([k,v])=>{if(ids[k])own[ids[k]]=v==='شائع'?'':String(v||'')});return {id:uid(),name:String(a.name||''),loc:a.loc||'',total:a.total||'',note:a.note||'',prop:'',own}});
  S.will={me:d.me||{},date:d.date||'',tableDate:d.tableDate||'',heirs:H,assets:As,conds:(d.conds||[]).map(c=>({id:uid(),title:c.title||'',text:c.text||''})),roles:d.roles||{},vers:vs,vals:w.vals||[]};
  ST.wlTab='sum';ST.wlHv=null;save();render();toast('✓ انستوردت: '+H.length+' وارث و'+As.length+' ملك')}

const wlB=x=>(x||'').trim()?esc(x.trim()):'<span class="wldots">'+WL_DOTS+'</span>';
function wlDocHtml(){const w=WL(),me=w.me,rl=w.roles,t=wlSum();let n=0;const cl=(h,b)=>`<h3>البند ${['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر'][n++]||n}: ${h}</h3>${b}`;
  const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,ol=a=>`<ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  const notes=w.assets.filter(a=>a.note).map(a=>'<b>'+esc(a.name)+':</b> '+esc(a.note));
  let h=`<div class="wldoc"><p class="c"><b>بسم الله الرحمن الرحيم</b></p><p class="c sm">﴿كُتِبَ عَلَيْكُمْ إِذَا حَضَرَ أَحَدَكُمُ الْمَوْتُ إِنْ تَرَكَ خَيْرًا الْوَصِيَّةُ لِلْوَالِدَيْنِ وَالْأَقْرَبِينَ بِالْمَعْرُوفِ﴾ سورة البقرة (180)</p><h2>وثيقة وصية شرعية</h2>
  <h3>بيانات الموصي</h3>${ul(['الاسم: '+wlB(me.name),'الأصل: '+wlB(me.origin),'الإقامة: '+wlB(me.res),'رقم الهوية: '+wlB(me.idNo),'رقم جواز السفر: '+wlB(me.pass)])}
  <h3>الإقرار</h3><p>أُقرّ أنا الموقّع أدناه، ${wlB(me.name)}، وأنا بكامل قواي العقلية وأهليتي المعتبرة شرعاً وقانوناً، مختاراً غير مُكره، بأن هذه وصيتي، يُعمل بها بعد وفاتي وفق أحكام الشريعة الإسلامية والقوانين النافذة وقت الوفاة.</p>`;
  h+=cl('إلغاء الوصايا السابقة','<p>أُلغي كل وصية أو تصرّف مضاف إلى ما بعد الموت صدر مني قبل تاريخ هذه الوصية، وتكون هذه الوصية وحدها المعتمدة.</p>');
  h+=cl('ترتيب الحقوق في التركة','<p>تُخرج من تركتي الحقوق التالية بالترتيب:</p>'+ol(['نفقات التجهيز والدفن بالمعروف.','الديون الثابتة عليّ، لله وللناس.','الوصية الخيرية المذكورة في هذه الوصية، بما لا يزيد على ثلث ما يبقى بعد الديون.','يُقسم ما بقي على الورثة وفق الأنصبة المبينة أدناه.']));
  h+=cl('الورثة وأنصبتهم',`<table class="wlt"><thead><tr><th>الوارث</th><th>الصلة</th><th>عدد الحصص</th><th>النسبة</th></tr></thead><tbody>${w.heirs.map(x=>`<tr><td>${esc(wlNm(x))}</td><td>${esc(x.rel||'')}</td><td>${+x.shares||0}</td><td>${wlPct(x)}%</td></tr>`).join('')}<tr class="wltot"><td>المجموع</td><td></td><td>${t}</td><td>100%</td></tr></tbody></table><p>هذه الأنصبة مطابقة للفريضة الشرعية على أساس الورثة الأحياء بتاريخ هذه الوصية. فإن تغيّر الورثة عند الوفاة، يُعاد حساب الأنصبة شرعاً، وتعود الأملاك المخصصة لمن توفي قبلي إلى التركة وتُقسم بين ورثتي الشرعيين.</p>`);
  h+=cl('تخصيص الأملاك والعقارات',`<p>أوصي بأن تُقسم أملاكي وعقاراتي بين الورثة على النحو المبين أدناه${w.tableDate?'، ووفقاً لجدول «تفصيل القسمة» المؤرخ في '+esc(w.tableDate)+' المرفق بهذه الوصية، والذي يُعدّ جزءاً لا يتجزأ منها':''}.</p>`+w.heirs.filter(x=>wlMine(x).length).map((x,i)=>`<h4>${i+1}) ${esc(x.rel||'')} ${esc(wlNm(x))} (${+x.shares||0} حصة – ${wlPct(x)}%)</h4>${ul(wlMine(x).map(a=>esc(wlLine(a,x.id))))}`).join('')
   +`<h4>أحكام عامة للتخصيص</h4>${ol([...notes,'ما لم يُذكر خلاف ذلك، تكون الأملاك المشتركة على الشيوع بين الشركاء المذكورين، كلٌّ بنسبة عدد حصصه المبينة أعلاه.','قصدتُ بهذا التخصيص تيسير القسمة ومنع النزاع. فإن زادت قيمة ما خُصص لوارث عن نصيبه الشرعي أو نقصت عنه، يُسوّى الفرق بالتراضي أو نقداً من الأموال النقدية. ولا تنفذ الزيادة لأي وارث إلا بإجازة باقي الورثة البالغين الراشدين بعد وفاتي.'])}`);
  h+=cl('الأموال النقدية والأسهم','<p>تُقسم جميع المبالغ النقدية والأسهم والسندات والأرصدة البنكية، الحالية والمستقبلية، بعد إخراج الحقوق المذكورة في ترتيب الحقوق، على جميع الورثة بنسبة عدد حصص كل منهم.</p>');
  w.conds.forEach(c=>h+=cl(esc(c.title||'بند خاص'),`<p>${esc(c.text||'')}</p>`));
  h+=cl('الصدقة الجارية والوقف',`<p>أُعيّن ${wlB(rl.nazir)} ناظراً على ما أوصيتُ به من صدقة جارية أو وقف، ومن بعده ${wlB(rl.nazir2)}، على ألا يتجاوز ذلك ثلث التركة.</p>`);
  h+=cl('راتب الضمان الاجتماعي','<p>راتب الضمان الاجتماعي لا يدخل في التركة، ويُصرف لمن يستحقه من الورثة وفق القانون النافذ وقت الوفاة.</p>');
  h+=cl('رعاية أبنائي ذوي الحالة الخاصة',`<p>مراعاةً للحالة الخاصة لأبنائي ${wlB(rl.special)}، أُعيّن ${wlB(rl.guard)} قيّماً على إدارة أنصبتهم ورعاية مصالحهم، ومن بعده ${wlB(rl.guard2)}، وذلك تحت إشراف المحكمة المختصة.</p>`);
  h+=cl('منفّذ الوصية',`<p>أُعيّن ${wlB(rl.exec)} منفّذاً لهذه الوصية، ومن بعده ${wlB(rl.exec2)}، وله أن يتخذ ما يلزم لتنفيذها أمام الجهات الرسمية.</p>`);
  h+=cl('أحكام ختامية',ol(['تخضع العقارات لقانون البلد الذي تقع فيه، ويُستكمل تسجيل ما يلزم منها لدى الجهات المختصة هناك.','يُحلّ أي خلاف بين الورثة بالتراضي أولاً، فإن تعذّر فالمرجع المحكمة الشرعية المختصة.','حُررت هذه الوصية من ('+((rl.copies||'').trim()?esc(rl.copies):'<span class="wldots">....</span>')+') نسخ أصلية'+(w.tableDate?'، ويُرفق بكل نسخة جدول «تفصيل القسمة»':'')+'.']));
  h+=`<h3>ملحق: جدول الأملاك ولمن تؤول</h3>${wlAnnexHtml()}
  <h3>التوقيع</h3><p><b>الموصي:</b> ${wlB(me.name)}</p><p><b>التوقيع:</b> <span class="wldots">..................................</span> &nbsp;&nbsp; <b>التاريخ:</b> ${w.date?esc(w.date):'<span class="wldots">....../....../..........</span>'}</p>
  <table class="wlt wlw"><thead><tr><th></th><th>الشاهد الأول</th><th>الشاهد الثاني</th></tr></thead><tbody><tr><td><b>الاسم</b></td><td></td><td></td></tr><tr><td><b>رقم الهوية</b></td><td></td><td></td></tr><tr><td><b>التوقيع</b></td><td></td><td></td></tr></tbody></table></div>`;
  return h}
const wlAnnexHtml=()=>`<table class="wlt"><thead><tr><th>الملك</th><th>الموقع</th><th>لمن يؤول</th></tr></thead><tbody>${WL().assets.map(a=>`<tr><td>${esc(a.name)}${a.total?' ('+esc(a.total)+')':''}</td><td>${esc(a.loc||'—')}</td><td>${wlOwn(a).map(k=>esc(wlNm(wlH(k)))+(String(a.own[k]||'').trim()?' '+esc(a.own[k]):'')).join('، ')||'—'}</td></tr>`).join('')}</tbody></table>`;
function wlDocWin(title){repWin(title||'الوصية',WL().me.name||'',wlDocHtml())}
A.wlDocRep=()=>{const C=wlCheck();if(C.E.length)toast('⚠️ في '+C.E.length+' ملاحظة بالفحص. الوثيقة طلعت، بس راجعها',null,true);wlDocWin('الوصية')};
A.wlAnnex=()=>repWin('جدول الأملاك ولمن تؤول',WL().me.name||'',`<div class="wldoc">${wlAnnexHtml()}</div>`);
A.wlHeirRep=id=>{const h=wlH(id);if(!h)return;dlg(`<div class="dhd"><h3>🖨 تقرير ${esc(wlNm(h))}</h3><button type="button" class="x" data-lg-click="276" aria-label="إغلاق">✕</button></div><div data-lgs="display:grid;gap:10px;padding:6px 2px 12px">
  <label><input type="checkbox" id="wlo_pct" checked> الحصص والنسبة</label><label><input type="checkbox" id="wlo_par" checked> أسماء الشركاء</label><label><input type="checkbox" id="wlo_val"> القيمة التقديرية (من الأملاك المربوطة)</label><label><input type="checkbox" id="wlo_all"> جدول حصص كل الورثة</label><label><input type="checkbox" id="wlo_sig" checked> اسمي والتوقيع تحت</label></div>
  <div class="dft"><button class="btn" type="button" data-lg-click="277" data-x277_0="${id}">🖨 اطلع التقرير</button><button class="btn sec" type="button" data-lg-click="278">إلغاء</button></div>`)};
A.wlHeirGo=id=>{const h=wlH(id),o=k=>!!($('#wlo_'+k)||{}).checked,op={pct:o('pct'),par:o('par'),val:o('val'),all:o('all'),sig:o('sig')};dlgClose();if(h)repWin('نصيب '+wlNm(h)+' من الوصية',WL().me.name||'',wlHeirHtml(h,op))};
function wlHeirHtml(h,op){const w=WL(),M=wlMine(h),V={};let r=`<div class="wldoc"><h2>نصيب ${esc(h.rel||'')} ${esc(wlNm(h))}</h2>`;
  if(op.pct)r+=`<div class="sumlist"><div><span>عدد الحصص</span><b>${+h.shares||0} من ${wlSum()}</b></div><div><span>النسبة من التركة</span><b>${wlPct(h)}%</b></div></div>`;
  r+=`<h3>الأملاك المخصصة (${M.length})</h3>`+(M.length?`<ul>${M.map(a=>{const v=op.val&&wlVal(a,h.id);if(v)V[v.cur]=(V[v.cur]||0)+v.v;return `<li>${esc(wlLine(a,h.id,op.par))}${v?` <b>≈ ${fmt(v.v)} ${esc(v.cur)}</b>`:''}${a.note?`<div class="sm">📌 ${esc(a.note)}</div>`:''}</li>`}).join('')}</ul>`:'<p>ما في أملاك مخصصة. النصيب من الأموال النقدية.</p>');
  if(op.val&&Object.keys(V).length)r+=`<p><b>القيمة التقديرية للأملاك:</b> ${Object.entries(V).map(([c,v])=>fmt(v)+' '+esc(c)).join(' + ')}</p>`;
  r+=`<p>وله ${op.pct?'بنسبة '+wlPct(h)+'% ':''}من جميع المبالغ النقدية والأسهم والسندات والأرصدة البنكية، بعد إخراج الحقوق المقدّمة.</p>`;
  const cs=w.conds.filter(c=>nz(c.text+c.title).includes(nz(wlNm(h)))||M.some(a=>nz(c.text+c.title).includes(nz(a.name))));if(cs.length)r+=`<h3>شروط تخصّه</h3><ul>${cs.map(c=>`<li><b>${esc(c.title)}:</b> ${esc(c.text)}</li>`).join('')}</ul>`;
  if(op.all)r+=`<h3>حصص الورثة</h3><table class="wlt"><thead><tr><th>الوارث</th><th>الصلة</th><th>الحصص</th><th>النسبة</th></tr></thead><tbody>${w.heirs.map(x=>`<tr><td>${esc(wlNm(x))}</td><td>${esc(x.rel||'')}</td><td>${+x.shares||0}</td><td>${wlPct(x)}%</td></tr>`).join('')}</tbody></table>`;
  if(op.sig)r+=`<p data-lgs="margin-top:28px"><b>الموصي:</b> ${wlB(w.me.name)}</p><p><b>التوقيع:</b> <span class="wldots">..................................</span></p>`;
  return r+'</div>'}
const CAT_DEF=[
 {k:'home',l:'🏠 البيت',dir:'out',subs:['بقالة وتموين','كهرباء ومياه','غاز','إنترنت وجوال','إيجار السكن','صيانة وتصليحات','أثاث وأدوات','تنظيف وعاملة','مصاريف بيت أخرى']},
 {k:'car',l:'🚗 السيارات',dir:'out',link:'car',subs:['بنزين','صيانة وقطع','تأمين سيارة','ترخيص وتسجيل','مخالفات','رسوم طرق ومواقف','غسيل','قسط سيارة']},
 {k:'kids',l:'👨‍👩‍👧 الأولاد والعائلة',dir:'out',link:'mem',subs:['أقساط مدرسة وجامعة','كتب وقرطاسية','مواصلات مدرسة','مصروف شخصي','ملابس','نشاطات ودورات','ألعاب وهدايا']},
 {k:'health',l:'🏥 الصحة',dir:'out',link:'mem',subs:['طبيب ومستشفى','أدوية','أسنان','تأمين صحي','نظارات']},
 {k:'food',l:'🍽 أكل وطلعات',dir:'out',subs:['مطاعم','قهوة وحلويات','توصيل']},
 {k:'travel',l:'✈️ السفر',dir:'out',link:'trip',subs:['تذاكر طيران','فنادق','مواصلات','أكل بالسفر','تأشيرات','مصاريف سفر أخرى']},
 {k:'prop',l:'🏘 العقارات',dir:'out',link:'prop',subs:['صيانة عقار','ضرائب ورسوم عقار','خدمات عقار','عمولات ووساطة','تأمين عقار']},
 {k:'social',l:'🎁 اجتماعي وواجبات',dir:'out',subs:['واجبات ومناسبات','هدايا','صدقات','زكاة','ديوان العائلة']},
 {k:'fin',l:'🏦 رسوم مالية',dir:'out',subs:['رسوم بنك','فوائد بطاقات','عمولات تحويل','أقساط قروض']},
 {k:'personal',l:'👤 شخصي',dir:'out',subs:['ملابس شخصية','حلاقة وعناية','رياضة','اشتراكات','تعليم شخصي']},
 {k:'gov',l:'🏛 حكومة ووثائق',dir:'out',subs:['إقامة','جوازات وهويات','رسوم حكومية','ضمان اجتماعي']},
 {k:'work',l:'💼 عمل وتجارة',dir:'out',subs:['مصاريف عمل','بضاعة']},
 {k:'other',l:'📦 أخرى',dir:'out',subs:['متفرقات']},
 {k:'sal',l:'💰 رواتب وأجور',dir:'in',subs:['راتب','مكافأة','عمل إضافي']},
 {k:'rent',l:'🏘 إيجارات',dir:'in',link:'prop',subs:['إيجار']},
 {k:'inv',l:'📈 أرباح واستثمار',dir:'in',subs:['أرباح','توزيعات أسهم','بيع أصول']},
 {k:'int',l:'🏦 فوائد وودائع',dir:'in',subs:['فوائد ودائع']},
 {k:'ref',l:'↩ مستردّات',dir:'in',subs:['استرداد','تعويض تأمين']},
 {k:'gift',l:'🎁 هدايا ومساعدات',dir:'in',subs:['هدايا مستلمة','مساعدة']},
 {k:'inoth',l:'📦 دخل آخر',dir:'in',subs:['دخل متفرق']}];
const CT=()=>{const c=cfgS();if(!Array.isArray(c.catTree)||!c.catTree.length)c.catTree=JSON.parse(JSON.stringify(CAT_DEF));return c.catTree};
const ctG=k=>CT().find(g=>g.k===k);
const catDir=k=>k==='inc'?'in':'out';
function catGroupOf(t){if(!t)return '';if(t.cg&&ctG(t.cg))return t.cg;const c=t.cat||'';if(!c)return '';const d=t.type?catDir(t.type):'';
  const g=CT().find(g=>(!d||g.dir===d)&&g.subs.includes(c))||CT().find(g=>g.subs.includes(c));return g?g.k:''}
function catOnSave(t,k){const sel=$('#e_cg'),g=sel&&ctG(sel.value);if(!['exp','inc','party_cr'].includes(k)){delete t.cg;return}
  if(g){t.cg=g.k;if(t.cat&&!g.subs.includes(t.cat))g.subs.push(t.cat)}else{const x=catGroupOf({cat:t.cat,type:k});if(x)t.cg=x;else delete t.cg}}
const LOGOS=()=>{const c=cfgS();if(!c.logos||typeof c.logos!=='object')c.logos={};return c.logos};
const lgKey=n=>nz(String(n||'').trim()).toLowerCase();
function logoSrc(n){if(!n)return '';const L=LOGOS(),k=lgKey(n);if(L[k])return L[k];const p=(S.people||[]).find(x=>x.photo&&lgKey(x.name)===k);return p?p.photo:''}
const HL_OPT=[['','📖','تلقائي من الملاحظات'],['ok','✅','على حاله'],['swap','🔄','تبديل'],['bought','🛒','انشرت لحد من العيلة'],['ceded','🤝','تنازل'],['sold','⛔','انباعت لبرّا'],['mort','🔒','مرهونة'],['use','🌿','انتفاع'],['waqf','🕌','صدقة جارية']];
const HL_TO={swap:'تبديل مع مين؟',bought:'مين اشتراها؟',ceded:'تنازل لمين؟',use:'المنتفع: مين بينتفع فيها؟'};
A.herLand=id=>{const L=HER().lands,l=id?L.find(x=>x.id===id):null;if(id&&!l)return;UI.hl={unl:0,id:l?l.id:null,v:l?{...l}:{no:Math.max(0,...L.map(x=>+x.no||0))+1}};herLandDlg()};
function herLandDlg(){const {id,v}=UI.hl,LK=herV()==='cur'&&!UI.hl.unl,fi=(k,lb,t,cls)=>`<label class="${cls||''}">${lb}<input type="${t}" data-k="${k}" value="${esc(v[k]??'')}" ${t==='number'?'':' placeholder="مثلاً: مارس الميدان" autocomplete="off"'}></label>`.replace('type="number"','type="text" inputmode="decimal" dir="ltr"');
  dlg(`<form id="hlf" class="hlf" novalidate><div class="dhd"><h3>${id?'✏️ '+esc(v.loc||'قطعة'):'🗺 قطعة أرض جديدة'} <small class="hlvw">${herV()==='cur'?'📍 الوضع الحالي':'📜 القسمة الأساسية'}</small></h3><button type="button" class="x" data-lg-click="279" aria-label="إغلاق">✕</button></div>
   <datalist id="hl_fam">${famList().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
   <section class="hlsec"><h4><i>1</i> بيانات القطعة</h4><div class="hlg5">${fi('loc','اسم القطعة / الموقع','text','wide')}${fi('no','الرقم','number','sm')}${fi('area','المساحة م²','number')}${fi('olive','الزيتون','number')}${fi('rows','الأسراب','number')}</div></section>
   <section class="hlsec ${LK?'hllock':''}" id="hl_base"><h4><i>2</i> القسمة الأصلية <small>زي ما انقسمت أول مرة</small>${LK?'<button type="button" class="btn sec sm hlunl" data-lg-click="280">🔓 تعديل الأساسي</button>':''}</h4>${LK?'<div class="hlhint hllk">🔒 انت فاتح على «📍 الوضع الحالي»، فالقسمة الأصلية مقفولة وما بتتغيّر. اللي بتغيّره بالخطوة 3 بيغيّر الحالي بس.</div>':''}<div class="hlg4">${[1,2,3,4,5].map(i=>`<label>الحصة ${i}<input list="hl_fam" data-k="s${i}" value="${esc(v['s'+i]||'')}" placeholder="—" ${LK?'readonly tabindex="-1"':''}></label>`).join('')}</div><div class="hlhint" id="hl_each"></div></section>
   <section class="hlsec"><h4><i>3</i> وضع كل حصة هلأ <small>اضغط على الحالة المناسبة</small></h4><div id="hl_st"></div><div class="hlprev" id="hl_prev"></div></section>
   <section class="hlsec"><h4><i>4</i> الحالة والتفاصيل</h4><textarea data-k="status" rows="3" placeholder="مثلاً: تم التبديل مع… / للانتفاع وبعدها صدقة جارية…">${esc(v.status||'')}</textarea><details ${v.note?'open':''}><summary>ملاحظات إضافية</summary><textarea data-k="note" rows="2">${esc(v.note||'')}</textarea></details></section>
   <div class="dft"><button class="btn" type="submit" id="hl_save">حفظ</button>${id?`<button class="btn sec" type="button" data-lg-click="281" data-x281_0="${id}" data-x281_1="${esc((v.loc||'').replace(/'/g,''))}">📎 مرفقات</button><button class="btn red" type="button" data-lg-click="282" data-x282_0="${id}">حذف</button>`:''}<button class="btn sec" type="button" data-lg-click="283">إلغاء</button></div></form>`);
  document.querySelectorAll('#hlf [data-k]').forEach(e=>e.addEventListener('input',()=>{UI.hl.v[e.dataset.k]=e.value;if(/^s\d$/.test(e.dataset.k))clearTimeout(UI.hlT),UI.hlT=setTimeout(herLandSt,350);else herLandPrev()}));
  $('#hlf').onsubmit=ev=>{ev.preventDefault();herLandSave()};herLandSt()}
function herLandSt(){const U=UI.hl,box=$('#hl_st');if(!U||!box)return;const v=U.v,sl=[1,2,3,4,5].filter(i=>(v['s'+i]||'').trim());
  box.innerHTML=sl.length?sl.map(i=>{const st=v['x'+i]||'',to=v['t'+i]||'',need=HL_TO[st],me=v['s'+i].trim();
    const others=st==='swap'&&to.trim()?HER().lands.filter(x=>x.id!==U.id&&[1,2,3,4,5].some(j=>hNz(x['s'+j])===hNz(to))).sort((a,b)=>(a.no||0)-(b.no||0)):[];
    return `<div class="hlrow ${st?'set':''}"><div class="hlwho"><i>${i}</i>${herPill(me)}</div><div class="hlch">${HL_OPT.map(o=>`<button type="button" data-x="${o[0]}" class="${st===o[0]?'on':''}" data-lg-click="284" data-x284_0="${i}" data-x284_1="${o[0]}" data-x284_2="${o[0]}" data-x284_3="${i}" data-x284_4="${i}">${o[1]} ${o[2]}</button>`).join('')}</div>
     ${need?`<div class="hlto"><label>${need}<input list="hl_fam" id="hl_t${i}" value="${esc(to)}" data-lg-input="285" data-x285_0="${i}" data-lg-change="286"></label>${st==='bought'||st==='ceded'?`<div class="hlmulti"><select data-lg-change="287" data-x287_0="${i}"><option value="">＋ ضيف شخص كمان (بتنقسم بالتساوي)</option>${famList().map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>${herSplitTo(to).length>1?`<b class="hlsm">👥 ${herSplitTo(to).length} أشخاص، كل واحد ${herQ(1/herSplitTo(to).length)} حصة</b>`:''}</div>`:''}
      ${st==='swap'?`<label>مقابل حصة ${esc(to||'…')} بأي قطعة؟<select id="hl_w${i}" data-lg-change="288" data-x288_0="${i}"><option value="">— مش محدد</option>${others.map(x=>`<option value="${x.id}" ${v['w'+i]===x.id?'selected':''}>${x.no?x.no+' · ':''}${esc(x.loc||'')}</option>`).join('')}</select></label><small class="hlsm">💡 إذا اخترت القطعة، التبديل بيتسجّل فيها كمان لحاله: حصة ${esc(to||'…')} هناك بتصير لـ${esc(me)}.</small>`:''}</div>`:''}</div>`}).join('')
   :'<div class="mut" data-lgs="font-size:13px">اكتب أصحاب الحصص بالخطوة 2 أول.</div>';herLandPrev()}
function herLandPrev(){const e=$('#hl_prev'),U=UI.hl;if(!e||!U)return;const v=U.v,S_=herSlots(v),N=herN(S_),ea=$('#hl_each');if(ea)ea.textContent=N?`كل حصة = ${fmt((hlNum(v.area))/N,0)} م²${hlNum(v.olive)?' · '+fmt(hlNum(v.olive)/N,1)+' زيتونة':''}`:'';
  if(!N){e.innerHTML='';return}const O={};S_.forEach(x=>{if(x.now)O[x.now]=(O[x.now]||0)+(x.f??1)});const us=S_.filter(x=>x.st==='use'),wq=S_.filter(x=>x.st==='waqf'),so=S_.filter(x=>x.st==='sold');
  e.innerHTML=`<b>👁 بالوضع الحالي:</b> ${Object.keys(O).map(n=>herPill(n,1)+' <b>'+(Math.abs(O[n]-N)<1e-9?'كاملة':herQ(O[n])+' من '+N)+'</b>').join(' · ')||'<span class="mut">ما ضل إشي للعيلة</span>'}${us.length?' · <span class="huse">🌿 انتفاع'+(us[0].to?' لـ '+esc(us[0].to):'')+'</span>':''}${wq.length?' · <span class="hwqf">🕌 صدقة جارية</span>':''}${so.length?' · ⛔ '+so.length+' انباعت لبرّا':''}`}
A.hlAddTo=(i,n)=>{if(!n)return;const v=UI.hl.v,L=herSplitTo(v['t'+i]);if(!L.some(x=>hNz(x)===hNz(n)))L.push(n);v['t'+i]=L.join('، ');herLandSt()};
A.hlUnlock=()=>{UI.hl.unl=1;herLandDlg();setTimeout(()=>{const e=$('#hlf [data-k="s1"]');if(e)e.focus()},50);toast('🔓 القسمة الأصلية مفتوحة للتعديل بهالشاشة بس')};
const hlNum=x=>{const s=String(x??'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/٫/g,'.').replace(/[,،٬\s]/g,'');const n=parseFloat(s);return isNaN(n)?0:n};
function herLandSave(){const U=UI.hl;if(!U)return;const v=U.v;if(!String(v.loc||'').trim())return toast('اكتب اسم القطعة');
  ['no','area','olive','rows'].forEach(k=>v[k]=hlNum(v[k]));
  [1,2,3,4,5].forEach(i=>{v['s'+i]=String(v['s'+i]||'').trim();if(!v['s'+i]){v['x'+i]='';v['t'+i]='';v['w'+i]='';return}v['t'+i]=String(v['t'+i]||'').trim();if(v['x'+i]!=='swap')v['w'+i]=''});
  const L=HER().lands,snap=JSON.stringify(L);let l=U.id&&L.find(x=>x.id===U.id);const l0=l?{...l}:{};
  [1,2,3,4,5].forEach(i=>{const x=v['x'+i]||'';if(!x||x==='ok'){v['d'+i]='';return}const ch=['x','t','w'].some(k=>String(l0[k+i]||'')!==String(v[k+i]||''));if(!v['d'+i]||(ch&&v['d'+i]===l0['d'+i]&&!$('#hl_d'+i)))v['d'+i]=today()});if(l)Object.assign(l,v);else{l={id:uid(),...v};L.push(l)}
  let mir=0;[1,2,3,4,5].forEach(i=>{if(l['x'+i]!=='swap'||!l['w'+i]||!l['t'+i])return;const o=L.find(x=>x.id===l['w'+i]);if(!o)return;
    const j=[1,2,3,4,5].find(j=>hNz(o['s'+j])===hNz(l['t'+i])&&(!o['x'+j]||o['x'+j]==='ok'||(o['x'+j]==='swap'&&o['w'+j]===l.id)));if(!j)return;o['x'+j]='swap';o['t'+j]=l['s'+i];o['w'+j]=l.id;o['d'+j]=l['d'+i]||today();mir++});
  UI.hl=null;dlgClose();save();render();toast('✓ انحفظت القطعة'+(mir?' وانسجّل التبديل بالقطعة المقابلة كمان':''),()=>{HER().lands=JSON.parse(snap);save();render()})}
const PT=[['main','👤 الأساسي','.s0'],['wed','💍 الزواج','.sw'],['dead','🕊 الوفاة','.pfs.sm'],['id','🪪 الهوية والجوازات','.s1,.sd'],['con','📍 التواصل','.s2'],['note','📝 ملاحظات','.sn']];
function selBar(){let b=$('#bulk');if(!b){b=document.createElement('div');b.id='bulk';b.setAttribute('role','region');b.setAttribute('aria-label','التحديد');document.body.appendChild(b)}
  const n=(UI.sel||new Set()).size;b.className=n?'on':'';
  b.innerHTML=n?`<b>☑ ${n} محدد</b><button type="button" class="btn sec sm" data-lg-click="289">تحديد كل الظاهر</button><button type="button" class="btn sec sm" data-lg-click="290">إلغاء التحديد</button><button type="button" class="btn red sm" data-lg-click="291">🗑 حذف المحدد (${n})</button>`:''}
A.selOne=el=>{UI.sel=UI.sel||new Set();const k=el.dataset.t+'|'+el.dataset.id;if(el.checked)UI.sel.add(k);else UI.sel.delete(k);const tr=el.closest('tr');if(tr)tr.classList.toggle('picked',el.checked);selBar()};
A.selAll=el=>{el.closest('table').querySelectorAll('input.sel').forEach(c=>{c.checked=el.checked;A.selOne(c)})};
A.selPage=()=>{document.querySelectorAll('#lgpage input.sel').forEach(c=>{c.checked=true;A.selOne(c)})};
A.selClear=()=>{(UI.sel||new Set()).clear();document.querySelectorAll('#lgpage input.sel').forEach(c=>{c.checked=false;const tr=c.closest('tr');if(tr)tr.classList.remove('picked')});document.querySelectorAll('#lgpage th.sc input').forEach(c=>c.checked=false);selBar()};
A.bulkDel=async()=>{const items=[...(UI.sel||[])].map(k=>{const i=k.indexOf('|');return{t:k.slice(0,i),id:k.slice(i+1)}});if(!items.length)return;
  if(!(await ask(`حذف ${items.length} سجل؟ بتقدر تتراجع مباشرة بعد الحذف من زر "تراجع".`,{title:'🗑 حذف جماعي',ok:'حذف',danger:true})))return;
  const snap=JSON.stringify(S),r=bulkRemove(items);UI.sel.clear();selBar();save();render();
  toast(`انحذف ${r.ok}${r.skip?` · ما انحذف ${r.skip} لأنه مربوط بحركات`:''}`,()=>{S=JSON.parse(snap);save();render()})};
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
const fName=n=>String(n||'ملف').replace(/[\\/:*?"<>|\n]/g,'-').trim();
const aClick=HTMLAnchorElement.prototype.click;
function dlAnchor(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);aClick.call(a);a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
async function saveFile(blob,name){name=fName(name);
  if(isIOS&&navigator.canShare){let f=new File([blob],name,{type:blob.type||'application/octet-stream'});if(!navigator.canShare({files:[f]}))f=new File([blob],name,{type:'text/plain'});
    if(navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});return true}
      catch(e){if(e&&e.name==='AbortError')return false;
        if(await ask('الملف جاهز: '+name,{title:'💾 حفظ الملف',ok:'احفظ / شارك'}))try{await navigator.share({files:[f]});return true}catch(x){if(x&&x.name==='AbortError')return false}
        else return false}}}
  dlAnchor(blob,name);return true}
const isTouch=()=>matchMedia('(pointer:coarse)').matches;
const bdiN=s=>String(s).replace(/(\d{4}-\d\d-\d\d|-?\d[\d,]*(?:\.\d+)?\s(?:AED|JOD|ILS|USD|SAR|EUR)\b|-\d[\d,]*(?:\.\d+)?)/g,'<bdi dir="ltr" class="nw">$1</bdi>');
const kbDig=s=>String(s).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const LGT={
0:(event,el)=>{if(event.target===el)dlgCancel()},
1:(event,el)=>{dlgCancel()},
2:(event,el)=>{dlgCancel()},
3:(event,el)=>{inlAdd(`${LGD(el,"x3_0")}`,`${LGD(el,"x3_1")}`)},
4:(event,el)=>{dlgCancel()},
5:(event,el)=>{dlgCancel()},
6:(event,el)=>{moneyCalc()},
7:(event,el)=>{curChg()},
8:(event,el)=>{moneyCalc()},
9:(event,el)=>{document.getElementById(`f_${LGD(el,"x9_0")}`).value=S.settings.rates[el.value]||1},
10:(event,el)=>{LGFN(LGV(el,"x10_0"))(`${LGD(el,"x10_1")}`)},
11:(event,el)=>{if(event.target===el)closeM()},
12:(event,el)=>{closeM()},
13:(event,el)=>{closeM()},
14:(event,el)=>{clearForm()},
15:(event,el)=>{closeM(true)},
16:(event,el)=>{el.closest('.unsaved').remove()},
17:(event,el)=>{A.selAll(el)},
18:(event,el)=>{A.selOne(el)},
19:(event,el)=>{A.attAdd(`${LGD(el,"x19_0")}`,`${LGD(el,"x19_1")}`,1)},
20:(event,el)=>{A.attAdd(`${LGD(el,"x20_0")}`,`${LGD(el,"x20_1")}`)},
21:(event,el)=>{A.attView(`${LGD(el,"x21_0")}`)},
22:(event,el)=>{A.attRen(`${LGD(el,"x22_0")}`)},
23:(event,el)=>{A.attDel(`${LGD(el,"x23_0")}`)},
24:(event,el)=>{dlgCancel()},
25:(event,el)=>{dlgCancel()},
26:(event,el)=>{A.attDel(`${LGD(el,"x26_0")}`)},
27:(event,el)=>{event.stopPropagation();A.attMenu(`${LGD(el,"x27_0")}`,`${LGD(el,"x27_1")}`)},
28:(event,el)=>{dlgCancel()},
29:(event,el)=>{LGRUN(LGD(el,"x29_0"));render()},
30:(event,el)=>{if(event.target===el)closeM(true)},
31:(event,el)=>{A.repPrint()},
32:(event,el)=>{A.repShare()},
33:(event,el)=>{A.repCsv()},
34:(event,el)=>{closeM(true)},
35:(event,el)=>{A.addAcctEnt(`${LGD(el,"x35_0")}`,`${LGD(el,"x35_1")}`)},
36:(event,el)=>{acasC(`${LGD(el,"x36_0")}`)},
37:(event,el)=>{acasB(`${LGD(el,"x37_0")}`)},
38:(event,el)=>{entLeg(`${LGD(el,"x38_0")}`)},
39:(event,el)=>{entLeg(`${LGD(el,"x39_0")}`)},
40:(event,el)=>{A.quickPerson(`${LGD(el,"x40_0")}`)},
41:(event,el)=>{entCalc('cur')},
42:(event,el)=>{if(event.target===el)closeM()},
43:(event,el)=>{closeM()},
44:(event,el)=>{entType(`${LGD(el,"x44_0")}`)},
45:(event,el)=>{entCalc('cur')},
46:(event,el)=>{entCalc('from')},
47:(event,el)=>{entCalc('to')},
48:(event,el)=>{entCalc('rate')},
49:(event,el)=>{entImpact()},
50:(event,el)=>{entSave()},
51:(event,el)=>{A.entCam()},
52:(event,el)=>{UI.again=1;entSave()},
53:(event,el)=>{closeM()},
54:(event,el)=>{closeM(true);A.del('tx',`${LGD(el,"x54_0")}`)},
55:(event,el)=>{entImpact()},
56:(event,el)=>{entHb();entImpact();entFund()},
57:(event,el)=>{A.newAmana('e_own')},
58:(event,el)=>{ST.ctry='';render()},
59:(event,el)=>{A.idRead('')},
60:(event,el)=>{A.idLink()},
61:(event,el)=>{A.photoBulk()},
62:(event,el)=>{ST.pq=el.value;render();const e=$('#pq');e.focus();e.setSelectionRange(99,99)},
63:(event,el)=>{ST.pc=el.value;render()},
64:(event,el)=>{ST.ptag=el.value;render()},
65:(event,el)=>{ST.prel=el.value;render()},
66:(event,el)=>{ST.pbal=el.value;render()},
67:(event,el)=>{Object.assign(ST,{pq:'',ptag:'',prel:'',pc:'',pbal:''});render()},
68:(event,el)=>{go('family')},
69:(event,el)=>{ST.mem=`${LGD(el,"x69_0")}`;ST.person=null;go('family');render()},
70:(event,el)=>{A.pPhoto(`${LGD(el,"x70_0")}`)},
71:(event,el)=>{A.pEntry('t_pay')},
72:(event,el)=>{A.pEntry('t_recv')},
73:(event,el)=>{A.pEntry('party_dr')},
74:(event,el)=>{A.pEntry('party_cr')},
75:(event,el)=>{A.idRead(`${LGD(el,"x75_0")}`)},
76:(event,el)=>{A.pText(`${LGD(el,"x76_0")}`)},
77:(event,el)=>{A.repPerson(`${LGD(el,"x77_0")}`)},
78:(event,el)=>{A.merge(`${LGD(el,"x78_0")}`)},
79:(event,el)=>{ST.dp=`${LGD(el,"x79_0")}`;C.docs.add()},
80:(event,el)=>{dlgCancel()},
81:(event,el)=>{navigator.clipboard&&navigator.clipboard.writeText($('#ptx').value).then(()=>toast('✓ انتسخ'))},
82:(event,el)=>{dlgCancel()},
83:(event,el)=>{event.stopPropagation();ST.rev[`${LGD(el,"x83_0")}`]=!ST.rev[`${LGD(el,"x83_1")}`];render()},
84:(event,el)=>{ST.dp=el.value;render()},
85:(event,el)=>{ST.dc='';ST.dp='';render()},
86:(event,el)=>{event.stopPropagation();A.legAtt(`${LGD(el,"x86_0")}`)},
87:(event,el)=>{dlgCancel()},
88:(event,el)=>{A.legView(`${LGD(el,"x88_0")}`,LGV(el,"x88_1"))},
89:(event,el)=>{A.legDl(`${LGD(el,"x89_0")}`,LGV(el,"x89_1"))},
90:(event,el)=>{dlgCancel()},
91:(event,el)=>{A.legAtt(`${LGD(el,"x91_0")}`)},
92:(event,el)=>{A.addPerson('o_person')},
93:(event,el)=>{if(event.target===el)closeM()},
94:(event,el)=>{closeM()},
95:(event,el)=>{UI.occ.mine=false;A.occRe()},
96:(event,el)=>{UI.occ.mine=true;A.occRe()},
97:(event,el)=>{UI.occ.person=el.value;A.occHint()},
98:(event,el)=>{A.occAddGift()},
99:(event,el)=>{A.occSave()},
100:(event,el)=>{closeM()},
101:(event,el)=>{closeM(true);A.del('occ',`${LGD(el,"x101_0")}`)},
102:(event,el)=>{A.occKeep();UI.occ.gifts.splice(LGV(el,"x102_0"),1);A.occGifts()},
103:(event,el)=>{A.occForm(null,{person:`${LGD(el,"x103_0")}`,country:`${LGD(el,"x103_1")}`})},
104:(event,el)=>{A.occForm(`${LGD(el,"x104_0")}`)},
105:(event,el)=>{dlgCancel();A.carItemDel(`${LGD(el,"x105_0")}`,`${LGD(el,"x105_1")}`)},
106:(event,el)=>{dlgCancel()},
107:(event,el)=>{dlgCancel()},
108:(event,el)=>{ST.car=`${LGD(el,"x108_0")}`;render()},
109:(event,el)=>{A.carEdit()},
110:(event,el)=>{A.carIcs()},
111:(event,el)=>{ST.car=null;render()},
112:(event,el)=>{A.carItem(`${LGD(el,"x112_0")}`)},
113:(event,el)=>{A.carTx(`${LGD(el,"x113_0")}`)},
114:(event,el)=>{A.carPhoto(`${LGD(el,"x114_0")}`)},
115:(event,el)=>{A.carIcs(`${LGD(el,"x115_0")}`)},
116:(event,el)=>{A.repCar(`${LGD(el,"x116_0")}`)},
117:(event,el)=>{A.carEdit(`${LGD(el,"x117_0")}`)},
118:(event,el)=>{A.carDel(`${LGD(el,"x118_0")}`)},
119:(event,el)=>{event.stopPropagation();A.carItem(`${LGD(el,"x119_0")}`,`${LGD(el,"x119_1")}`)},
120:(event,el)=>{event.stopPropagation();openEntry(S.tx.find(x=>x.id===`${LGD(el,"x120_0")}`))},
121:(event,el)=>{A.hbSend({tk:`cust:${LGD(el,"x121_0")}`})},
122:(event,el)=>{A.hbCustLink(`${LGD(el,"x122_0")}`)},
123:(event,el)=>{dlgCancel()},
124:(event,el)=>{dlgCancel()},
125:(event,el)=>{if(event.key==='Enter')A.herUnlock()},
126:(event,el)=>{A.herUnlock()},
127:(event,el)=>{ST.herTab=`${LGD(el,"x127_0")}`;ST.herP='';render()},
128:(event,el)=>{A.herLock()},
129:(event,el)=>{ST.herP='';render()},
130:(event,el)=>{ST.herP=`${LGD(el,"x130_0")}`;render()},
131:(event,el)=>{A.herLand(`${LGD(el,"x131_0")}`)},
132:(event,el)=>{A.herLand()},
133:(event,el)=>{ST.herQ=el.value;render();const e=$('#herq');e.focus();e.setSelectionRange(99,99)},
134:(event,el)=>{A.repHer('lands')},
135:(event,el)=>{A.herExtra()},
136:(event,el)=>{event.stopPropagation();A.herExtra(`${LGD(el,"x136_0")}`)},
137:(event,el)=>{ST.herH=ST.herH===`${LGD(el,"x137_0")}`?'':`${LGD(el,"x137_1")}`;render()},
138:(event,el)=>{A.herDeed()},
139:(event,el)=>{ST.herQ=el.value;render();const e=$('#herq');e.focus();e.setSelectionRange(99,99)},
140:(event,el)=>{ST.herH='';render()},
141:(event,el)=>{A.repHer('deeds')},
142:(event,el)=>{A.herDeed(`${LGD(el,"x142_0")}`)},
143:(event,el)=>{event.stopPropagation();A.herAtt('herDeed',`${LGD(el,"x143_0")}`,`${LGD(el,"x143_1")}`)},
144:(event,el)=>{A.herFam(`${LGD(el,"x144_0")}`)},
145:(event,el)=>{event.stopPropagation();A.herPhoto(`${LGD(el,"x145_0")}`)},
146:(event,el)=>{event.stopPropagation()},
147:(event,el)=>{ST.dp=`${LGD(el,"x147_0")}`;C.docs.add()},
148:(event,el)=>{A.herLink(`${LGD(el,"x148_0")}`)},
149:(event,el)=>{A.herFam()},
150:(event,el)=>{A.repHer('fam')},
151:(event,el)=>{A.herAtt('herDeed',`${LGD(el,"x151_0")}`,'حجة')},
152:(event,el)=>{A.herDel('deeds',`${LGD(el,"x152_0")}`)},
153:(event,el)=>{A.herAtt('herFam',`${LGD(el,"x153_0")}`,`${LGD(el,"x153_1")}`)},
154:(event,el)=>{A.herDel('fam',`${LGD(el,"x154_0")}`)},
155:(event,el)=>{dlgCancel();render()},
156:(event,el)=>{dlgCancel();render()},
157:(event,el)=>{ST.herV='base';render()},
158:(event,el)=>{ST.herV='cur';render()},
159:(event,el)=>{A.estAsset()},
160:(event,el)=>{A.estHeir()},
161:(event,el)=>{A.estSet()},
162:(event,el)=>{A.estAsset(`${LGD(el,"x162_0")}`)},
163:(event,el)=>{A.estDed(`${LGD(el,"x163_0")}`)},
164:(event,el)=>{A.estHeir(`${LGD(el,"x164_0")}`)},
165:(event,el)=>{A.estPay({type:'settle',from:`${LGD(el,"x165_0")}`,to:`${LGD(el,"x165_1")}`,amt:LGV(el,"x165_2")})},
166:(event,el)=>{A.estPay({type:'will',from:`${LGD(el,"x166_0")}`})},
167:(event,el)=>{A.estPay()},
168:(event,el)=>{A.estAsset()},
169:(event,el)=>{A.estHeir()},
170:(event,el)=>{A.estDed()},
171:(event,el)=>{A.estSet()},
172:(event,el)=>{A.repEstate()},
173:(event,el)=>{A.estPay({type:'will',from:`${LGD(el,"x173_0")}`})},
174:(event,el)=>{event.stopPropagation();A.estPay(null,`${LGD(el,"x174_0")}`)},
175:(event,el)=>{A.estDel(`${LGD(el,"x175_0")}`,`${LGD(el,"x175_1")}`)},
176:(event,el)=>{card(`${LGD(el,"x176_0")}`);return false},
177:(event,el)=>{el.closest('.dlg').remove()},
178:(event,el)=>{if(event.key==='Enter'&&event.target===el)A.mtCard(`${LGD(el,"x178_0")}`)},
179:(event,el)=>{A.mtCard(`${LGD(el,"x179_0")}`)},
180:(event,el)=>{event.stopPropagation();A.mtEdit(`${LGD(el,"x180_0")}`)},
181:(event,el)=>{event.stopPropagation();A.mtDel(`${LGD(el,"x181_0")}`)},
182:(event,el)=>{A.mtS(`${LGD(el,"x182_0")}`)},
183:(event,el)=>{A.mtCard(`${LGD(el,"x183_0")}`)},
184:(event,el)=>{A.mtCard(`${LGD(el,"x184_0")}`)},
185:(event,el)=>{A.mtV(`${LGD(el,"x185_0")}`)},
186:(event,el)=>{A.mtS(`${LGD(el,"x186_0")}`)},
187:(event,el)=>{A.mtF(`${LGD(el,"x187_0")}`,el.dataset.v)},
188:(event,el)=>{LGRUN(LGD(el,"x188_0"))},
189:(event,el)=>{A.mtEdit()},
190:(event,el)=>{A.mtIn()},
191:(event,el)=>{ST.mtQ=el.value;render();const e=$('#mtq');e.focus();e.setSelectionRange(e.value.length,e.value.length)},
192:(event,el)=>{ST.mtF={};ST.mtQ='';render()},
193:(event,el)=>{A.mtF('miss','1')},
194:(event,el)=>{A.mtRep()},
195:(event,el)=>{A.mtOut()},
196:(event,el)=>{A.mtPhPick()},
197:(event,el)=>{A.mtPhClip()},
198:(event,el)=>{UI.mtPh='';UI.fd=true;mtPhDraw()},
199:(event,el)=>{if(event.target===el)closeM(true)},
200:(event,el)=>{closeM(true)},
201:(event,el)=>{A.mtPhoto(`${LGD(el,"x201_0")}`)},
202:(event,el)=>{A.regGo(`${LGD(el,"x202_0")}`)},
203:(event,el)=>{A.mtPhoto(`${LGD(el,"x203_0")}`)},
204:(event,el)=>{A.mtEdit(`${LGD(el,"x204_0")}`)},
205:(event,el)=>{A.mtWeb(`${LGD(el,"x205_0")}`)},
206:(event,el)=>{A.mtFill(`${LGD(el,"x206_0")}`)},
207:(event,el)=>{A.mtRepP(`${LGD(el,"x207_0")}`)},
208:(event,el)=>{A.mtDel(`${LGD(el,"x208_0")}`)},
209:(event,el)=>{if(event.target===el)closeM()},
210:(event,el)=>{closeM(true)},
211:(event,el)=>{A.mtPrev(true)},
212:(event,el)=>{A.mtPrev(false)},
213:(event,el)=>{UI.mtP[LGV(el,"x213_0")].ok=el.checked},
214:(event,el)=>{UI.mtP[LGV(el,"x214_0")].g=el.value},
215:(event,el)=>{A.mtSaveIn()},
216:(event,el)=>{closeM(true)},
217:(event,el)=>{if(event.target===el)closeM()},
218:(event,el)=>{closeM(true)},
219:(event,el)=>{A.wbClip()},
220:(event,el)=>{pickPhoto(420,u=>wbImg(u))},
221:(event,el)=>{UI.wb.rows[LGV(el,"x221_0")].on=el.checked},
222:(event,el)=>{UI.wb.rows[LGV(el,"x222_0")].v=el.value},
223:(event,el)=>{UI.wb.sel=UI.wb.sel===LGV(el,"x223_0")?-1:LGV(el,"x223_1");wbDraw()},
224:(event,el)=>{A.wbSave()},
225:(event,el)=>{closeM(true)},
226:(event,el)=>{if(event.target===el)closeM()},
227:(event,el)=>{closeM(true)},
228:(event,el)=>{A.idPick(1)},
229:(event,el)=>{A.idPick()},
230:(event,el)=>{A.idAtt(`${LGD(el,"x230_0")}`)},
231:(event,el)=>{UI.idr.rows[LGV(el,"x231_0")].on=el.checked},
232:(event,el)=>{UI.idr.rows[LGV(el,"x232_0")].v=el.value},
233:(event,el)=>{A.idSave()},
234:(event,el)=>{closeM(true)},
235:(event,el)=>{dlgCancel()},
236:(event,el)=>{UI.pxPick(LGV(el,"x236_0"))},
237:(event,el)=>{dlgCancel()},
238:(event,el)=>{UI.pxPick(-1)},
239:(event,el)=>{event.stopPropagation();A.pxOpen(`${LGD(el,"x239_0")}`)},
240:(event,el)=>{A.regGo(`${LGD(el,"x240_0")}`)},
241:(event,el)=>{if(event.key==='Enter')A.wlUnlock()},
242:(event,el)=>{A.wlUnlock()},
243:(event,el)=>{A.wlClose()},
244:(event,el)=>{A.wlAsset(`${LGD(el,"x244_0")}`)},
245:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x245_0")}`)},
246:(event,el)=>{A.wlGo('heirs')},
247:(event,el)=>{A.wlGo('assets')},
248:(event,el)=>{A.wlGo('conds')},
249:(event,el)=>{A.wlGo('roles')},
250:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x250_0")}`)},
251:(event,el)=>{A.wlGo('me')},
252:(event,el)=>{A.wlImport()},
253:(event,el)=>{A.wlMe()},
254:(event,el)=>{A.wlGo('heirs')},
255:(event,el)=>{A.wlHeir(`${LGD(el,"x255_0")}`)},
256:(event,el)=>{A.wlHeirRep(`${LGD(el,"x256_0")}`)},
257:(event,el)=>{A.wlAsset(`${LGD(el,"x257_0")}`)},
258:(event,el)=>{A.wlHeir()},
259:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x259_0")}`)},
260:(event,el)=>{A.wlHeir(`${LGD(el,"x260_0")}`)},
261:(event,el)=>{A.wlHeirRep(`${LGD(el,"x261_0")}`)},
262:(event,el)=>{A.wlAsset()},
263:(event,el)=>{A.wlRoles()},
264:(event,el)=>{A.wlCond()},
265:(event,el)=>{A.wlCond(`${LGD(el,"x265_0")}`)},
266:(event,el)=>{A.wlDocRep()},
267:(event,el)=>{A.wlAnnex()},
268:(event,el)=>{A.wlVer()},
269:(event,el)=>{A.wlImport()},
270:(event,el)=>{A.wlVerRep(`${LGD(el,"x270_0")}`)},
271:(event,el)=>{A.wlVerBack(`${LGD(el,"x271_0")}`)},
272:(event,el)=>{A.wlVerDel(`${LGD(el,"x272_0")}`)},
273:(event,el)=>{A.wlHeirDel(`${LGD(el,"x273_0")}`)},
274:(event,el)=>{A.wlAssetDel(`${LGD(el,"x274_0")}`)},
275:(event,el)=>{A.wlCondDel(`${LGD(el,"x275_0")}`)},
276:(event,el)=>{dlgClose()},
277:(event,el)=>{A.wlHeirGo(`${LGD(el,"x277_0")}`)},
278:(event,el)=>{dlgClose()},
279:(event,el)=>{dlgCancel()},
280:(event,el)=>{A.hlUnlock()},
281:(event,el)=>{A.herAtt('herLand',`${LGD(el,"x281_0")}`,`${LGD(el,"x281_1")}`)},
282:(event,el)=>{A.herDel('lands',`${LGD(el,"x282_0")}`)},
283:(event,el)=>{dlgCancel()},
284:(event,el)=>{UI.hl.v['x'+LGV(el,"x284_0")]=`${LGD(el,"x284_1")}`;if(!HL_TO[`${LGD(el,"x284_2")}`]){UI.hl.v['t'+LGV(el,"x284_3")]='';UI.hl.v['w'+LGV(el,"x284_4")]=''}herLandSt()},
285:(event,el)=>{UI.hl.v['t'+LGV(el,"x285_0")]=el.value;herLandPrev()},
286:(event,el)=>{herLandSt()},
287:(event,el)=>{A.hlAddTo(LGV(el,"x287_0"),el.value)},
288:(event,el)=>{UI.hl.v['w'+LGV(el,"x288_0")]=el.value},
289:(event,el)=>{A.selPage()},
290:(event,el)=>{A.selClear()},
291:(event,el)=>{A.bulkDel()}};
export {LGT};
