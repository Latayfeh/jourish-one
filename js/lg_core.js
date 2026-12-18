/* مولَّد تلقائياً من الموقع القديم (Tools/legacy/build.py) — لا تعدّل هون، عدّل بالأداة */
import {S,ST,A,R,UI,render,save,go,hidSet,pinOK,dbxGetBin,dbxPutBin,dbxDel,kdf,aesEnc,aesDec,b64,lsGet,lsSet,LGPASS,LGCSS,LGRUN,LGD,LGV,LGFN,FILE,MODE,DBX,DBX_APP_KEY,apiArg,dbxKey,dbxToken} from './lg_shim.js';
import {SSPAYS,SSPAY,SSPARTY,SSPTAB} from './lgss.js';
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
const ym=d=>d?String(d).slice(0,7):'';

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
   ${L.length?L.map(a=>`<div class="attrw"><button type="button" class="attrow" data-lg-click="21" data-x21_0="${a.id}"><span>${a.thumb?`<img class="athumb" src="${a.thumb}" alt="">`:attIcon(a)}</span><span class="an">${esc(a.name)}</span><small>${fmtSize(a.size)} · ${esc(a.date)}</small></button><button type="button" class="attb" title="عرض" data-lg-click="22" data-x22_0="${a.id}">👁<i> عرض</i></button><button type="button" class="attb" title="تعديل الاسم" data-lg-click="23" data-x23_0="${a.id}">✏️<i> الاسم</i></button><button type="button" class="attb del" title="حذف المرفق" data-lg-click="24" data-x24_0="${a.id}">🗑<i> حذف</i></button></div>`).join(''):'<div class="mut" data-lgs="font-size:13px">ما فيه مرفقات. صوّر أو اختر ملف (صورة أو PDF).</div>'}</div>`;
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
    UI.res=null;dlg(`<div class="dhd"><h3>${attIcon(a)} ${esc(a.name)}</h3><button type="button" class="x" data-lg-click="25" aria-label="إغلاق">✕</button></div>${body}
      <div class="dft"><a class="btn" href="${url}" download="${esc(a.name)}">⬇ تنزيل</a><button class="btn sec" type="button" data-lg-click="26">إغلاق</button><span class="sp"></span><button class="btn red sm" type="button" data-lg-click="27" data-x27_0="${a.id}">حذف المرفق</button></div>`);
    $('#lgdlg .mod>div').style.maxWidth='820px';document.querySelector('.toast')?.remove()}
  catch(e){toast('ما قدرنا نفتح المرفق. تأكد من الإنترنت',null,1)}
};
async function attThumb(blob){try{const b=await createImageBitmap(blob),k=Math.min(1,96/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch(e){return ''}}
function attChip(t,rid){const L=attsOf(t,rid);if(!L.length)return '';const th=L.filter(a=>a.thumb).slice(0,3);
  return `<button type="button" class="attchip" title="المرفقات: عرض، تعديل، حذف" data-lg-click="28" data-x28_0="${t}" data-x28_1="${rid}">${th.length?th.map(a=>`<img class="athumb" src="${a.thumb}" alt="">`).join(''):attIcon(L[0])}<b>${L.length}</b></button><button type="button" class="attchip attsee" title="عرض مباشر" aria-label="عرض مباشر" data-lg-click="29" data-x29_0="${L[0].id}">👁</button>`}
A.attMenu=(t,rid,again)=>{UI.res=null;UI.reAtt={t,rid,fn:()=>A.attMenu(t,rid,1)};dlg(`<div class="dhd"><h3>📎 المرفقات</h3><button type="button" class="x" data-lg-click="30" aria-label="إغلاق">✕</button></div>${attBoxHTML(t,rid).replace(' id="attbox"','')}`);if(!again)attFill(t,rid)};
async function attFill(t,rid){const L=attsOf(t,rid).filter(a=>/^image\//.test(a.type)&&!a.thumb&&!a.noT2).slice(0,8);if(!L.length||MODE!=='dbx')return;let n=0;
  for(const a of L){try{const b=await dbxGetBin(a.path),pl=await LGPASS(b.slice(12)),th=await attThumb(new Blob([pl],{type:a.type}));if(!S)return;if(th){a.thumb=th;n++}else a.noT2=1}catch(e){}}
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
  return `<div class="sbrk"><span class="mut">${title}:</span>${pairs.map(([k,v])=>`<button type="button" class="sch" ${on?`data-lg-click="31" data-x31_0="${on(k)}" title="فلترة"`:'data-lgs="cursor:default"'}><span>${esc(k)}</span><b>${fmt(v)}${unit}</b>${tot?`<i>${Math.round(v/tot*100)}%</i>`:''}</button>`).join('')}</div>`}
const sortedPairs=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
function repWin(title,sub,body){
  const head=repHead,tag=phTag;
  $('#lgmodal').innerHTML=`<div class="mod repov" data-lg-click="32"><div role="dialog" aria-modal="true" aria-label="${esc(title)}">
   <div class="reptool"><b>${esc(title)}</b><button class="btn" type="button" data-lg-click="33">🖨 طباعة / PDF</button><button class="btn sec" type="button" data-lg-click="34">📤 مشاركة / حفظ</button><button class="btn sec" type="button" data-lg-click="35">⬇ Excel</button><button class="x" type="button" data-lg-click="36" aria-label="إغلاق">✕</button></div>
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
  const css=LGCSS();
  const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(pp.dataset.title||'تقرير')+'</title><style>'+css+'\nbody{display:block;background:#fff;margin:0;padding:10px;height:auto;overflow:auto}.paper{max-width:900px;margin:auto;overflow:visible}</style></head><body class="lgx">'+c.outerHTML+'</body></html>';
  await saveFile(new Blob([html],{type:'text/html'}),(pp.dataset.title||'تقرير')+'_'+today()+'.html')};
A.repCsv=()=>{
  const pp=$('#paper');if(!pp)return;const q=v=>'"'+String(v??'').replace(/"/g,'""').trim()+'"';const out=[];
  const nv=v=>{v=String(v).trim();return /^-?[\d,]+(\.\d+)?(\s*(₪|%|[A-Z]{3}|د\.أ))?$/.test(v)?v.replace(/[^\d.-]/g,''):q(v)};
  out.push(q((pp.querySelector('.lht')||pp.querySelector('.hd h1')).textContent));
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
const asc=a=>[...a].sort((x,y)=>(x.date||'').localeCompare(y.date||''));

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
function crud(name,arr,title,fields,px){fields.px=px||(name==='docs'?'d':'');C[name]={arr,pre:null,title,add:()=>openForm('إضافة – '+title,fields,C[name].pre?C[name].pre():null,r=>{r.id=uid();arr().push(r)}),edit:id=>openForm('تعديل – '+title,fields,arr().find(x=>x.id===id),r=>Object.assign(arr().find(x=>x.id===id),r))}}
crud('people',()=>S.people,'جهة تعامل',[
 {k:'name',l:'الاسم',t:'text',req:1},
 {k:'tag',l:'التصنيف',t:'select',addL:'tags',o:()=>cfgS().tags},
 {k:'rel',l:'صلة القرابة / العلاقة',t:'list',o:()=>cfgS().rels,learn:'rels'},
 {k:'country',l:'البلد',t:'select',addL:'countries',o:()=>[{v:'',l:'—'},...countryOpts()]},
 {k:'cur',l:'عملة التعامل الغالبة',t:'select',addL:'currencies',o:curOpts},
 {k:'phone',l:'رقم التواصل',t:'text',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}],'p');
crud('docs',()=>S.docs,'وثيقة',[
 {k:'person',l:'صاحب الوثيقة',t:'select',o:()=>[...S.people].filter(p=>p.kind!=='item').sort(byName).map(p=>({v:p.id,l:p.name})),req:1,addP:1},
 {k:'type',l:'نوع الوثيقة',t:'list',o:()=>cfgS().docTypes,learn:'docTypes',req:1},
 {k:'country',l:'الدولة',t:'select',addL:'countries',o:countryOpts},
 {k:'num',l:'الرقم',t:'text'},{k:'issue',l:'تاريخ الإصدار',t:'date'},{k:'exp',l:'تاريخ الانتهاء',t:'date'},
 {k:'issuer',l:'جهة الإصدار',t:'text',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}]);
C.people.pre=()=>({tag:ST.ptag||'متعامل',country:ST.pc||ST.ctry||'',cur:'AED',created:today()});
C.docs.pre=()=>({person:ST.dp||(S.people.find(p=>p.tag==='عائلة')||{}).id,country:ST.dc||ST.ctry||'UAE'});
C.tx={arr:()=>S.tx,title:'حركة',add:()=>openEntry(),edit:id=>{const t=S.tx.find(x=>x.id===id);if(t&&t.hb){closeM(true);return info('هذا تحويل مربوط بالحبايل ('+(t.hb.label||t.hb.cust||'')+'). لتعديله احذفه من صفحة "مشاريعي" وسجّله من جديد، حتى يضل البرنامجين متطابقين.','تحويل مربوط')}if(t&&t.occ&&occ(t.occ))return A.occForm(t.occ);if(t&&t.zk){closeM(true);return go('zakat')}openEntry(t)}};
A.del=async(t,id)=>{
  const used=(k,id)=>S.tx.some(x=>(x.to&&x.to.kind===k&&(x.to.id===id||x.to.via===id))||(x.frm&&x.frm.kind===k&&(x.frm.id===id||x.frm.via===id)));
  if(t==='accounts'&&used('acct',id))return info('على هذا الحساب حركات. احذفها أو انقلها لحساب ثاني أول.');
  if(t==='people'&&used('party',id))return info('على هذا الشخص حركات. استخدم "دمج مع شخص ثاني" بدل الحذف.');
  if(t==='people'&&S.docs.some(x=>x.person===id))return info('عنده وثائق. احذفها أو انقلها أول.');
  if(t==='people'&&S.leases.some(l=>l.tenant===id))return info('مستأجر بعقد إيجار. احذف العقد أول.');
  if(t==='leases'&&S.tx.some(x=>x.lease===id))return info('على العقد دفعات مسجّلة. احذفها أو خلّي العقد "منتهي".');
  if(t==='tx'){const x=S.tx.find(y=>y.id===id);if(x&&x.hb)return A.hbUndoTx(id)}
  if(t==='occ'){const snap=JSON.stringify(S);S.occ=S.occ.filter(o=>o.id!==id);S.tx=S.tx.filter(x=>x.occ!==id);save();render();return toast('انحذفت المناسبة',()=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,JSON.parse(snap));save();render()})}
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
  const pb=(lv,tt)=>`<button type="button" class="btn sec sm" title="${tt}" data-lg-click="37" data-x37_0="${id}" data-x37_1="${lv}">＋</button>`;
  return `<div class="acas" data-for="${id}"><div data-lgs="display:flex;gap:6px"><select data-l="c" aria-label="الدولة" data-lgs="flex:1" data-lg-change="38" data-x38_0="${id}">${cs.map(c=>`<option value="${esc(c)}" ${c===a0.country?'selected':''}>🌍 ${esc(ctry(c))}</option>`).join('')}</select>${pb('c','دولة جديدة')}</div>
   <div data-lgs="display:flex;gap:6px"><select data-l="b" aria-label="البنك" data-lgs="flex:1" data-lg-change="39" data-x39_0="${id}">${banksOf(a0.country).map(b=>`<option value="${esc(b)}" ${b===a0.bank?'selected':''}>${b==='نقداً'||/نقد|كاش/.test(b)?'💵':'🏦'} ${esc(b)}</option>`).join('')}</select>${pb('b','بنك جديد أو نقداً بهالدولة')}</div>
   <div data-lgs="display:flex;gap:6px"><select id="${id}" aria-label="الحساب" data-lgs="flex:1" data-lg-change="40" data-x40_0="${id}">${S.accounts.filter(a=>a.country===a0.country&&a.bank===a0.bank).map(a=>`<option value="${a.id}" ${a.id===a0.id?'selected':''}>${esc(accNm(a))} (${a.cur})</option>`).join('')}</select>${pb('a','حساب جديد بهالبنك')}</div></div>`}
A.addAcctEnt=async(id,lv)=>{const w0=acasW(id),c0=w0&&w0.querySelector('[data-l=c]').value,b0=w0&&w0.querySelector('[data-l=b]').value;
  const a=await A.addAcct(lv==='a'?{country:c0,bank:b0}:lv==='b'?{country:c0,newBank:1}:{country:''});if(!a)return;const w=acasW(id),c=w.querySelector('[data-l=c]');if(![...c.options].some(o=>o.value===a.country)){const o=document.createElement('option');o.value=a.country;o.textContent='🌍 '+ctry(a.country);c.appendChild(o)}acasSet(id,a.id)};
const acasW=id=>document.querySelector(`.acas[data-for="${id}"]`);
function acasC(id){const w=acasW(id),c=w.querySelector('[data-l=c]').value;w.querySelector('[data-l=b]').innerHTML=banksOf(c).map(b=>`<option value="${esc(b)}">🏦 ${esc(b)}</option>`).join('');acasB(id)}
function acasB(id){const w=acasW(id),c=w.querySelector('[data-l=c]').value,b=w.querySelector('[data-l=b]').value;$('#'+id).innerHTML=S.accounts.filter(a=>a.country===c&&a.bank===b).map(a=>`<option value="${a.id}">${esc(accNm(a))} (${a.cur})</option>`).join('');entLeg(id)}
function acasSet(id,aid){const a=acct(aid),w=acasW(id);if(!a||!w)return;w.querySelector('[data-l=c]').value=a.country;acasC(id);w.querySelector('[data-l=b]').value=a.bank;acasB(id);$('#'+id).value=a.id;entLeg(id)}
function partySel(id,sel){const g={};[...S.people].sort(byName).forEach(p=>{const k=p.kind==='item'?'بنود ومشاريع':p.tag==='أمانة / عهدة'?'💼 الأمانات والعهد':ctry(p.country)||'بدون بلد';(g[k]=g[k]||[]).push(p)});
  return `<div data-lgs="display:flex;gap:6px"><select id="${id}" data-lg-change="41" data-x41_0="${id}" data-lgs="flex:1">${Object.keys(g).map(c=>`<optgroup label="${esc(c)}">${g[c].map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="btn sec sm" title="شخص جديد" data-lg-click="42" data-x42_0="${id}">＋</button></div>`}
function openEntry(row,pre){
  if(!S.accounts.length)return info('أضف حساب بنكي واحد على الأقل أول (من صفحة الحسابات).');
  const v=row||Object.assign({type:'t_pay',date:UI.lastDate||today()},pre||{});
  const cs=cfgS().currencies,curSel=(id,sel)=>`<select id="${id}" data-lg-change="43">${cs.map(c=>`<option ${c===sel?'selected':''}>${c}</option>`).join('')}</select>`;
  UI.ent={car:v.car||'',trip:v.trip||'',fund:v.fund||'',row:row?row.id:null,fk:v.frm?(v.frm.via||v.frm.id):null,tk:v.to?(v.to.via||v.to.id):null,own:(v.frm&&v.frm.via?v.frm.id:v.to&&v.to.via?v.to.id:''),edit:!!row,mem:v.mem||'',recurId:v.recurId||null,lease:v.lease||'',prop:v.prop||'',fc:v.frm&&v.frm.cur,tc:v.to&&v.to.cur};
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="44"><div role="dialog" aria-modal="true" class="entd" data-lgs="max-width:780px"><div class="dhd"><h3>${row?'✏️ تعديل حركة':'⚡ حركة فلوس جديدة'}</h3><button type="button" class="x" data-lg-click="45" aria-label="إغلاق">✕</button></div>
   <div class="etypes" id="e_types">${Object.keys(TY).map(k=>`<span class="tab ${k===v.type?'on':''}" data-k="${k}" title="${esc(TY[k].d||'')}" data-lg-click="46" data-x46_0="${k}"><i>${TY[k].ic}</i><span>${TY[k].l}</span></span>`).join('')}</div><div class="etyd mut" id="e_tyd"></div>
   <input type="hidden" id="e_type" value="${v.type}">
   <div class="row2 erow"><div><label for="e_date">التاريخ</label><input type="date" id="e_date" value="${v.date||today()}" data-lg-change="47"></div><div><label for="e_desc">التفاصيل</label><input id="e_desc" value="${esc(v.desc||'')}" placeholder="شو هي الحركة؟"></div></div>
   <div class="eflow" id="e_flow"><div id="e_fromb" class="panel efrom"><div class="eh"><span class="edot"></span>من</div><div class="e_pick_from"></div>
    <div class="row2"><div><label for="e_amt_from">المبلغ</label><input type="number" step="any" id="e_amt_from" value="${v.frm?v.frm.amt:''}" data-lg-input="48"></div><div><label>العملة</label>${curSel('e_cur_from',v.frm?v.frm.cur:'AED')}</div></div></div>
   <div class="earw" id="e_arw" aria-hidden="true">←</div>
   <div id="e_tob" class="panel eto"><div class="eh"><span class="edot"></span>إلى</div><div class="e_pick_to"></div>
    <div class="row2"><div><label for="e_amt_to">المبلغ</label><input type="number" step="any" id="e_amt_to" value="${v.to?v.to.amt:''}" data-lg-input="49"></div><div><label>العملة</label>${curSel('e_cur_to',v.to?v.to.cur:'AED')}</div></div></div></div>
   <div id="e_rateb" class="erate"><div class="row2"><div><label for="e_rate">سعر التحويل (للوحدة)</label><input type="number" step="any" id="e_rate" value="${v.rate||''}" data-lg-input="50"></div><div id="e_feew"><label for="e_fee">عمولة (بعملة المرسل)</label><input type="number" step="any" id="e_fee" value="${v.fee||0}" data-lg-input="51"></div></div><div class="mut" id="e_hint" data-lgs="font-size:12px"></div></div>
   <div id="e_ownb"></div>
   <div id="e_imp" class="eimp"></div>
   <div class="ex2"><div id="e_catb"><label for="e_cat">التصنيف</label><input id="e_cat" list="dl_cats" value="${esc(v.cat||'')}"><datalist id="dl_cats">${cfgS().cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
   <div id="e_memb"></div><div id="e_tripb"></div><div id="e_carb"></div><div id="e_propb"></div><div id="e_hbb"></div>
   <div><label for="e_note">ملاحظات</label><input id="e_note" value="${esc(v.note||'')}"></div></div>
   ${row||v.recurId?(v.recurId?`<div class="note" data-lgs="margin-top:10px">🔁 هذي دفعة من حركة متكررة. بعد الحفظ بيتقدّم موعدها للمرة الجاية.</div>`:''):`<div data-lgs="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap"><label data-lgs="display:flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" id="e_rec" data-lgs="width:auto"> 🔁 كرّرها (راتب، قسط، فاتورة…)</label><select id="e_every" data-lgs="width:auto" aria-label="التكرار">${EVERY_R.map(e=>`<option ${e==='شهري'?'selected':''}>${e}</option>`).join('')}</select><label data-lgs="display:flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" id="e_rauto" data-lgs="width:auto"> سجّلها لحالها بموعدها</label><label data-lgs="display:flex;gap:6px;align-items:center;margin:0">لغاية <input type="date" id="e_rend" data-lgs="width:auto"></label></div>`}
   <div class="err" id="ferr"></div>
   <div class="dft" id="fft"><button class="btn" id="fsave" type="button" data-lg-click="52">حفظ</button><button class="btn sec" id="e_camb" type="button" data-lg-click="53" title="صوّر الفاتورة أو اختر صورة">📷 فاتورة</button>${row?'':`<button class="btn sec" type="button" data-lg-click="54">حفظ وإضافة غيرها</button>`}<button class="btn sec" type="button" data-lg-click="55">إلغاء</button>${row?`<span class="sp"></span><button class="btn red sm" type="button" data-lg-click="56" data-x56_0="${row.id}">حذف</button>`:''}</div></div></div>`;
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
  b.innerHTML=m?`<label class="note" data-lgs="display:flex;gap:8px;align-items:flex-start;cursor:pointer;margin-top:10px"><input type="checkbox" id="e_hb" value="${esc(m.v)}" checked data-lgs="width:auto;margin-top:4px" data-lg-change="57"><span>🏗 <b>${esc(person(to.value).name)}</b> موجود بالحبايل (${esc(m.l)}). <b>دفعة للبناية؟</b> بتنسجّل هناك كمان، وهون على «مشروع الحبايل» بدل ما تصير دين عليه.</span></label>`:''}
function entOwn(init){const b=$('#e_ownb');if(!b)return;const k=$('#e_type').value;if(k!=='t_pay'&&k!=='t_recv'){b.innerHTML='';return}
  const cur=init?(UI.ent.own||''):($('#e_own')?$('#e_own').value:''),pay=k==='t_pay';
  const L=S.people.filter(p=>p.kind!=='item').map(p=>({p,n:pNet(p)})).sort((a,b)=>pay?(a.n-b.n):(b.n-a.n)||byName(a.p,b.p));
  const lab=x=>{const bb=partyBals(x.p),ks=Object.keys(bb);return esc(x.p.name)+(ks.length?' — '+ks.map(c=>(bb[c]<0?'إله ':'عليه ')+fmt(Math.abs(bb[c]))+' '+c).join(' + '):'')};
  b.innerHTML=`<div class="esec eown"><label for="e_own">💼 ${pay?'هالفلوس من أمانة مين؟':'هالفلوس لأمانة مين؟ (اللي دفع فعلياً اختاره فوق)'}</label><div data-lgs="display:flex;gap:6px"><select id="e_own" data-lgs="flex:1" data-lg-change="58"><option value="">— ${pay?'دفعة عادية (بتصير عليه هو)':'استلام عادي (بتصير إله هو)'}</option><optgroup data-am="1" label="💼 الأمانات والعهد">${L.filter(x=>isAm(x.p)).map(x=>`<option value="${x.p.id}" ${x.p.id===cur?'selected':''}>${lab(x)}</option>`).join('')}</optgroup><optgroup label="👥 أشخاص">${L.filter(x=>!isAm(x.p)).map(x=>`<option value="${x.p.id}" ${x.p.id===cur?'selected':''}>${lab(x)}</option>`).join('')}</optgroup></select><button type="button" class="btn sec sm" title="أمانة جديدة" data-lg-click="59">＋ أمانة</button></div>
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

const ctryNote=()=>ST.ctry?`<div class="note">المعروض: <b>${esc(ctry(ST.ctry))}</b> فقط. <a class="lnk" data-lg-click="60">عرض كل البلدان</a></div>`:'';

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
  <div class="tool"><button class="btn" data-a="add" data-t="people">+ جهة تعامل</button><button class="btn sec" data-lg-click="61">🪪 متعامل من جواز / هوية</button><button class="btn sec" data-lg-click="62" title="اربط أسماء الإرث وعُهد الحبايل بالأشخاص">🆔 توحيد الأسماء</button><button class="btn sec" data-lg-click="63" title="اختار مجموعة صور ووزّعها على الأشخاص">📷 رفع صور</button><input id="pq" placeholder="بحث بالاسم أو الرقم أو الملاحظة…" value="${esc(ST.pq)}" data-lg-input="64">
   <select data-lg-change="65" aria-label="البلد">${opt(Object.keys(cs).map(c=>[c,'🌍 '+ctry(c),cs[c]]),ST.pc,'كل البلدان')}</select>
   <select data-lg-change="66" aria-label="التصنيف">${opt(Object.keys(tags).map(t=>[t,t,tags[t]]),ST.ptag,'كل التصنيفات')}</select>
   <select data-lg-change="67" aria-label="العلاقة">${opt(Object.keys(rels).map(t=>[t,t,rels[t]]),ST.prel,'كل العلاقات')}</select>
   <select data-lg-change="68" aria-label="الرصيد"><option value="">كل الأرصدة</option><option value="recv" ${ST.pbal==='recv'?'selected':''}>عليهم إلك</option><option value="pay" ${ST.pbal==='pay'?'selected':''}>إلهم عليك</option><option value="zero" ${ST.pbal==='zero'?'selected':''}>مسكّرين (صفر)</option></select>
   ${ST.pq||ST.ptag||ST.prel||ST.pc||ST.pbal?`<button class="btn sec" data-lg-click="69">🧹 مسح</button>`:''}
   ${members().length?`<button class="btn sec" data-lg-click="70">👨‍👩‍👧 أفراد العائلة (${members().length})</button>`:''}</div>`+
  table(cols,ps,{tab:'people',extra:p=>`<button class="btn sm" data-a="person" data-id="${p.id}">فتح</button> `})};

function personPage(p){
  if(!p){ST.person=null;return R.people()}
  const famNote=p.fam?`<div class="note">👨‍👩‍👧 ${esc(p.name)} من أفراد العائلة. <a class="lnk" data-lg-click="71" data-x71_0="${p.id}">صفحة مصاريفه ←</a></div>`:'';
  const b=partyBals(p),ks=Object.keys(b),rows=partyStmt(p).reverse(),docs=S.docs.filter(d=>d.person===p.id),n=pNet(p);
  return sumBox({l:n>0.5?'عليه إلك (تقريباً)':n<-0.5?'إله عليك (تقريباً)':'الحساب',v:fmt(Math.abs(n),0)+' د',s:esc([p.tag,p.rel,ctry(p.country)].filter(Boolean).join(' · ')),bad:n<-0.5},
    ks.map(c=>({l:'الرصيد بـ '+c,v:balTxt(b[c],c)})).concat([{l:'الحركات',v:rows.length},{l:'الوثائق',v:docs.length}]))+
  `<section class="panel" data-lgs="margin-top:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span data-lg-click="72" data-x72_0="${p.id}" title="📷 إضافة / تغيير الصورة" data-lgs="cursor:pointer;position:relative">${pAvatar(p).replace('width:34px;height:34px','width:64px;height:64px').replace('font-size:15px','font-size:26px')}<small data-lgs="position:absolute;bottom:-4px;left:-4px;background:var(--card);border-radius:50%;padding:1px 3px;box-shadow:var(--shadow);font-size:12px">📷</small></span><div data-lgs="flex:1;min-width:200px"><h3 data-lgs="margin:0">${esc(p.name)} <span class="pno">#${p.no||""}</span></h3><div class="mut" data-lgs="font-size:13px;margin-top:3px">${esc([p.tag,p.rel,ctry(p.country)].filter(Boolean).join(' · '))}</div>${pxBox('p:'+p.id)}</div><div class="sumlist" data-lgs="min-width:240px"><div><span>📅 تاريخ التسجيل</span><b>${esc(pCreated(p)||'—')}</b></div><div><span>🕒 آخر حركة</span><b>${esc(pLast(p)||'—')}</b></div>${p.phone?`<div><span>📞 التواصل</span><b dir="ltr">${esc(p.phone)}</b></div>`:''}${p.cur?`<div><span>💱 عملة التعامل</span><b>${esc(p.cur)}</b></div>`:''}</div></section>${famNote}${p.note?`<div class="note">${esc(p.note)}</div>`:''}
  <div class="tool"><button class="btn" data-lg-click="73">💸 دفعت له</button><button class="btn" data-lg-click="74">📥 استلمت منه</button><button class="btn sec" data-lg-click="75">📝 قيد عليه</button><button class="btn sec" data-lg-click="76">📝 قيد إله</button>
   <span data-lgs="flex:1"></span>${p.kind==='item'?'':`<button class="btn sec sm" data-lg-click="77" data-x77_0="${p.id}">🪪 اقرأ جواز / هوية</button>`}<button class="btn sec sm" data-lg-click="78" data-x78_0="${p.id}">💬 كشف كنص</button><button class="btn sec sm" data-lg-click="79" data-x79_0="${p.id}">🖨 كشف حساب</button><button class="btn sec sm" data-a="edit" data-t="people" data-id="${p.id}">تعديل</button><button class="btn sec sm" data-lg-click="80" data-x80_0="${p.id}">دمج مع آخر</button><button class="btn red sm" data-a="del" data-t="people" data-id="${p.id}">حذف</button></div>
  ${idLine(p)}<section class="panel"><h3>💰 كشف الحساب</h3>${(()=>{const k=totKp(rows);return k.length?`<div class="sumlist" data-lgs="margin-bottom:10px">${k.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`:''})()}${table(pCols(rows),rows,{tab:'tx'})}</section>
  <section class="panel" data-lgs="margin-top:12px"><h3>🪪 الوثائق <button class="btn sec sm" data-lg-click="81" data-x81_0="${p.id}">+ وثيقة</button></h3>${docs.length?table(docCols(),docs,{tab:'docs'}):'<span class="mut">ما فيه وثائق</span>'}</section>
  ${hbCustPanel(p)}${occSection(p)}${attBoxHTML('people',p.id)}`;
}
A.pEntry=type=>{const p=person(ST.person);if(!p)return;const leg={kind:'party',id:p.id,amt:'',cur:p.cur||'AED'};
  openEntry(null,{type,frm:['t_recv','party_cr','t_pp'].includes(type)?leg:null,to:['t_pay','party_dr'].includes(type)?leg:null})};
A.pText=id=>{const p=person(id),b=partyBals(p),rows=partyStmt(p).slice(-15);
  const txt=`كشف حساب: ${p.name}\nبتاريخ ${today()}\n\n`+rows.map(r=>r.via?`${r.date} | ${r.vn}`:`${r.date} | ${r.t.desc||tyL(r.t.type)}${r.t.to&&r.t.to.via&&r.t.to.id===id?' (سلّمتها لـ '+pName(r.t.to.via)+')':''}${r.t.frm&&r.t.frm.via&&r.t.frm.id===id?' (استلمتها من '+pName(r.t.frm.via)+')':''} | ${r.v>0?'عليك':'لك'} ${fmt(Math.abs(r.v))} ${r.cur}`).join('\n')+(()=>{const k=totKp(rows);return k.length?'\n\n'+k.map(x=>x[0]+': '+x[1]).join('\n'):''})()+`\n\nالرصيد: `+(Object.keys(b).map(c=>`${fmt(Math.abs(b[c]))} ${c} ${b[c]>0?'عليك':'لك'}`).join(' · ')||'صفر');
  UI.res=null;dlg(`<div class="dhd"><h3>💬 كشف حساب كنص</h3><button type="button" class="x" data-lg-click="82" aria-label="إغلاق">✕</button></div><div class="mut" data-lgs="font-size:12.5px">انسخه وابعته بنفسك (واتساب أو غيره). ما بينبعت شي تلقائياً.</div><textarea id="ptx" rows="12" data-lgs="width:100%;margin-top:8px">${esc(txt)}</textarea><div class="dft"><button class="btn" type="button" data-lg-click="83">📋 نسخ</button><button class="btn sec" type="button" data-lg-click="84">إغلاق</button></div>`)};
A.merge=async id=>{const p=person(id);const r=await askForm('دمج «'+p.name+'» مع شخص ثاني',[{k:'target',l:'انقل كل حركاته ووثائقه إلى',t:'select',o:S.people.filter(x=>x.id!==id).sort(byName).map(x=>({v:x.id,l:x.name+(x.country?' – '+ctry(x.country):'')})),req:1}],{ok:'دمج',note:'بعد الدمج بينحذف «'+esc(p.name)+'».'});if(!r)return;
  S.tx.forEach(t=>{[t.to,t.frm].forEach(l=>{if(l&&l.kind==='party'){if(l.id===id)l.id=r.target;if(l.via===id)l.via=r.target;if(l.via&&l.via===l.id)delete l.via}})});S.docs.forEach(d=>{if(d.person===id)d.person=r.target});
  S.people=S.people.filter(x=>x.id!==id);ST.person=r.target;save();render();toast('✓ اندمج')};

const docCols=()=>[{l:'الشخص',f:d=>`<a class="lnk" data-a="person" data-id="${d.person}">${esc((person(d.person)||{}).name||'؟')}</a>`},{l:'الوثيقة',k:'type'},{l:'الدولة',f:d=>esc(ctry(d.country))},
 {l:'الرقم',f:d=>{const n=String(d.num||'');if(!n)return '';return (ST.rev[d.id]?`<span dir="ltr" data-lgs="font-family:monospace">${esc(n)}</span>`:`<span dir="ltr" class="mut">${'•'.repeat(Math.max(n.length-4,3))}${esc(n.slice(-4))}</span>`)+` <a class="lnk" data-lg-click="85" data-x85_0="${d.id}" data-x85_1="${d.id}">${ST.rev[d.id]?'🙈':'👁'}</a>`}},
 {l:'الانتهاء',f:d=>{const n=daysTo(d.exp);return d.exp?`<span class="${n<0?'neg':n<=90?'neg':''}">${esc(d.exp)}${n<0?' (منتهية)':n<=90?' ('+n+' يوم)':''}</span>`:''}},{l:'📎',f:d=>{const n=(d.att||[]).length;return attChip('docs',d.id)+(n?' 📎'+n:'')}}];
R.docs=()=>{
  const cs=['',...Object.keys(cfgS().countries).filter(c=>S.docs.some(d=>d.country===c))];
  let rows=S.docs.filter(d=>(!ST.dc||d.country===ST.dc)&&inC(d.country)&&(!ST.dp||d.person===ST.dp));rows=[...rows].sort((a,b)=>(a.exp||'9999').localeCompare(b.exp||'9999'));
  const soon=rows.filter(d=>{const n=daysTo(d.exp);return n!==null&&n>=0&&n<=90}).length,exp=rows.filter(d=>{const n=daysTo(d.exp);return n!==null&&n<0}).length;
  const fam=S.people.filter(p=>p.tag==='عائلة'||S.docs.some(d=>d.person===p.id)).sort(byName);
  return `<div class="tabs">${cs.map(c=>`<span class="tab ${c===ST.dc?'on':''}" data-a="tab" data-t="dc" data-v="${c}">${c?ctryF(c):'كل الدول'}</span>`).join('')}</div>`+
  sumBox({l:'الوثائق',v:rows.length,s:ST.dp?esc((person(ST.dp)||{}).name||''):'كل الأشخاص'},[{l:'تنتهي خلال 90 يوم',v:soon,c:soon?'neg':''},{l:'منتهية',v:exp,c:exp?'neg':''}],[chipsRow('حسب النوع',sortedPairs(groupSum(rows,d=>d.type,()=>1)))])+
  `<div class="tool"><button class="btn" data-a="add" data-t="docs">+ وثيقة</button><select data-lg-change="86"><option value="">كل الأشخاص</option>${fam.map(p=>`<option value="${p.id}" ${p.id===ST.dp?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button class="btn sec" data-lg-click="87">🧹 مسح</button></div>`+
  table(docCols(),rows,{tab:'docs',extra:d=>(d.att||[]).length?`<button class="btn sec sm" data-lg-click="88" data-x88_0="${d.id}">📎 مرفقات (${d.att.length})</button> `:''})+
  `<div class="note">الأرقام مخفية (آخر 4 بس)، ومحفوظة مشفّرة. اضغط 👁 لعرض الرقم كامل.</div>`;
};
const dataBlob=a=>{const b=a.data.split(',')[1],bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:a.type})};
A.legAtt=id=>{const d=S.docs.find(x=>x.id===id);if(!d)return;UI.res=null;
  dlg(`<div class="dhd"><h3>📎 ${esc(d.type)} – ${esc((person(d.person)||{}).name||'')}</h3><button type="button" class="x" data-lg-click="89" aria-label="إغلاق">✕</button></div>${(d.att||[]).map((a,i)=>`<div data-lgs="display:flex;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)"><span data-lgs="flex:1">${a.type==='application/pdf'?'📄':'🖼'} ${esc(a.name)}</span><button class="btn sm" type="button" data-lg-click="90" data-x90_0="${id}" data-x90_1="${i}">عرض</button><button class="btn sec sm" type="button" data-lg-click="91" data-x91_0="${id}" data-x91_1="${i}">تنزيل</button></div>`).join('')}<div class="dft"><button class="btn sec" type="button" data-lg-click="92">إغلاق</button></div>`)};
A.legView=(id,i)=>{const a=S.docs.find(x=>x.id===id).att[i];const url=URL.createObjectURL(dataBlob(a));UI.res=null;
  dlg(`<div class="dhd"><h3>${esc(a.name)}</h3><button type="button" class="x" data-lg-click="93" data-x93_0="${id}" aria-label="رجوع">✕</button></div>${a.type==='application/pdf'?`<iframe src="${url}" data-lgs="width:100%;height:65vh;border:0"></iframe>`:`<img src="${url}" data-lgs="max-width:100%;border-radius:8px">`}`);$('#lgdlg .mod>div').style.maxWidth='820px'};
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
const rMain=r=>r.tpl.frm||r.tpl.to;
A.recurEdit=id=>{const r=recur(id);if(!r)return;const m=rMain(r);
  openForm('تعديل – حركة متكررة',[{k:'title',l:'الاسم',t:'text',req:1},{k:'amt',l:'المبلغ ('+m.cur+')',t:'number',req:1},...(m.kind==='acct'?[{k:'acc',l:'الحساب',t:'select',o:()=>accSorted().map(a=>({v:a.id,l:'🏦 '+accFull(a)}))}]:[]),{k:'every',l:'التكرار',t:'select',o:()=>EVERY_R},{k:'next',l:'الموعد الجاي',t:'date',req:1},{k:'end',l:'ينتهي بتاريخ (اختياري)',t:'date'},{k:'remind',l:'ذكّرني قبل (أيام)',t:'number',d:3},{k:'auto',l:'التسجيل',t:'select',o:()=>[{v:'0',l:'بذكّرني وأنا بسجّلها'},{v:'1',l:'تنسجّل لحالها بموعدها'}]},{k:'active',l:'الحالة',t:'select',o:()=>[{v:'1',l:'شغّالة'},{v:'0',l:'موقوفة'}]}],
  {id:r.id,acc:m.kind==='acct'?m.id:'',title:r.title,amt:m.amt,every:r.every,next:r.next,end:r.end||'',remind:r.remind??3,auto:r.auto?'1':'0',active:r.active===false?'0':'1'},o=>{const k=o.amt/(+m.amt||1);r.title=o.title;r.every=o.every;r.next=o.next;r.end=o.end;r.remind=num(o.remind);r.auto=o.auto==='1';r.active=o.active!=='0';
   if(r.tpl.frm)r.tpl.frm.amt=Math.round(r.tpl.frm.amt*k*100)/100;if(r.tpl.to)r.tpl.to.amt=Math.round(r.tpl.to.amt*k*100)/100;if(o.acc&&m.kind==='acct'&&o.acc!==m.id){const a=acct(o.acc);if(a){if(a.cur!==m.cur){m.amt=Math.round(conv(+m.amt||0,m.cur,a.cur,today())*100)/100;m.cur=a.cur}m.id=a.id}}})};
C.recur={arr:()=>S.recur,title:'حركة متكررة',add:()=>{info('اعمل الحركة مرة وحدة من "＋ إدخال"، وفعّل خيار «🔁 كرّرها» تحت النموذج قبل الحفظ.','حركة متكررة جديدة')},edit:id=>A.recurEdit(id)};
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
  const pSel=(sel,on)=>`<div data-lgs="display:flex;gap:6px"><select data-lgs="flex:1" ${on}><option value="">— اختر</option>${ppl.map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button type="button" class="btn sec sm" data-lg-click="94">＋ جديد</button></div>`;
  const g=o.gift||{};
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="95"><div role="dialog" aria-modal="true" data-lgs="max-width:640px"><div class="dhd"><h3>${id?'تعديل مناسبة':'🎉 مناسبة جديدة'}</h3><button type="button" class="x" data-lg-click="96" aria-label="إغلاق">✕</button></div>
   <div class="tabs" data-lgs="margin-bottom:8px"><span class="tab ${!o.mine?'on':''}" data-lg-click="97">🤝 مناسبة عند غيري</span><span class="tab ${o.mine?'on':''}" data-lg-click="98">🏡 مناسبتي أنا أو عائلتي</span></div>
   <div class="row2"><div><label for="o_type">نوع المناسبة</label><input id="o_type" list="dl_occT" value="${esc(o.type||'')}"><datalist id="dl_occT">${cfgS().occTypes.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div><label for="o_date">التاريخ</label><input type="date" id="o_date" value="${esc(o.date||today())}"></div></div>
   <div class="row2"><div><label>${o.mine?'صاحب المناسبة (من عائلتك)':'صاحب المناسبة'}</label>${pSel(o.person,'id="o_person" data-lg-change="99"')}</div><div><label for="o_title">الوصف</label><input id="o_title" value="${esc(o.title||'')}" placeholder="${o.mine?'مثلاً: زواج ابني':'مثلاً: زواج ابن فلان'}"></div></div>
   <div class="row2"><div><label for="o_country">البلد</label><select id="o_country"><option value="">—</option>${countryOpts().map(c=>`<option value="${c.v}" ${c.v===o.country?'selected':''}>${esc(c.l)}</option>`).join('')}</select></div><div><label for="o_place">المكان</label><input id="o_place" value="${esc(o.place||'')}"></div></div>
   <div id="o_hint" class="note" data-lgs="margin-top:10px"></div>
   ${o.mine?`<section class="panel" data-lgs="margin-top:10px;padding:10px 12px"><b>🎁 اللي قدّموا (الواجب اللي وصلك)</b><div id="o_gifts"></div><button type="button" class="btn sec sm" data-lgs="margin-top:6px" data-lg-click="100">+ إضافة شخص</button></section>`
   :`<section class="panel" data-lgs="margin-top:10px;padding:10px 12px"><b>🎁 واجبي</b><div class="row2"><div><label for="o_role">مشاركتي</label><input id="o_role" list="dl_occR" value="${esc(o.role||'')}"><datalist id="dl_occR">${cfgS().occRoles.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div><label for="o_gk">نوع الواجب</label><select id="o_gk">${['نقدي','هدية','ذهب','بدون'].map(x=>`<option ${x===g.kind?'selected':''}>${x}</option>`).join('')}</select></div></div>
     <div class="row3"><input type="number" step="any" id="o_ga" value="${g.amt??''}" placeholder="المبلغ / القيمة"><select id="o_gc">${cfgS().currencies.map(c=>`<option ${c===(g.cur||'JOD')?'selected':''}>${c}</option>`).join('')}</select><input id="o_gd" value="${esc(g.desc||'')}" placeholder="وصف الهدية (اختياري)"></div>
     <label for="o_gacct">انخصم من حساب؟</label><select id="o_gacct"><option value="">— لا (نقدي من جيبي / بدون تسجيل بالبنك)</option>${accSorted().map(a=>`<option value="${a.id}" ${a.id===g.acct?'selected':''}>${esc(accFull(a))}</option>`).join('')}</select>
     <div class="mut" data-lgs="font-size:12px;margin-top:4px">إذا اخترت حساب، بينسجّل مصروف "واجبات ومناسبات" وبينخصم من الحساب، ومربوط بالمناسبة.</div></section>`}
   <label for="o_note">ملاحظات</label><input id="o_note" value="${esc(o.note||'')}">
   <div class="err" id="ferr"></div>
   <div class="dft" id="fft"><button class="btn" id="fsave" type="button" data-lg-click="101">حفظ</button><button class="btn sec" type="button" data-lg-click="102">إلغاء</button>${id?`<span class="sp"></span><button class="btn red sm" type="button" data-lg-click="103" data-x103_0="${id}">حذف</button>`:''}</div></div></div>`;
  UI.fd=false;$('#lgmodal .mod>div').addEventListener('input',()=>{UI.fd=true});A.occHint();if(o.mine)A.occGifts();
};
A.occKeep=()=>{const o=UI.occ;if(!o||!$('#o_type'))return;o.type=$('#o_type').value;o.date=$('#o_date').value;o.person=$('#o_person').value;o.title=$('#o_title').value;o.country=$('#o_country').value;o.place=$('#o_place').value;o.note=$('#o_note').value;
  if(!o.mine&&$('#o_role')){o.role=$('#o_role').value;o.gift={kind:$('#o_gk').value,amt:$('#o_ga').value,cur:$('#o_gc').value,desc:$('#o_gd').value,acct:$('#o_gacct').value}}
  if(o.mine&&$('#o_gifts'))document.querySelectorAll('#o_gifts [data-gi]').forEach(r=>{const i=+r.dataset.gi,g=o.gifts[i];g.person=r.querySelector('select').value;g.amt=r.querySelector('[data-k=amt]').value;g.cur=r.querySelector('[data-k=cur]').value;g.desc=r.querySelector('[data-k=desc]').value})};
A.occRe=()=>{A.occKeep();A.occForm(UI.occId,null,UI.occ)};
A.occHint=()=>{const h=$('#o_hint');if(!h)return;const pid=$('#o_person')&&$('#o_person').value;if(!pid){h.innerHTML='اختر صاحب المناسبة وبيطلعلك سجل الواجب بينكم.';return}const p=person(pid),r=recip(pid);
  h.innerHTML=`📖 <b>سجل الواجب مع ${esc(p.name)}</b>${p.rel?' ('+esc(p.rel)+')':''}:<br>${recipTxt(r)}${r.given.length||r.got.length?`<br><span class="mut">المجموع: قدّمت ${fmt(r.gv,0)} د · وصلك ${fmt(r.rv,0)} د</span>`:''}`};
A.occGifts=()=>{const o=UI.occ,box=$('#o_gifts');if(!box)return;o.gifts=o.gifts||[];const ppl=[...S.people].filter(p=>p.kind!=='item').sort(byName);
  box.innerHTML=o.gifts.map((g,i)=>`<div data-gi="${i}" data-lgs="display:grid;grid-template-columns:1.4fr .8fr .7fr 1.2fr auto;gap:6px;margin-top:6px"><select aria-label="الشخص"><option value="">— الشخص</option>${ppl.map(p=>`<option value="${p.id}" ${p.id===g.person?'selected':''}>${esc(p.name)}</option>`).join('')}</select><input data-k="amt" type="number" step="any" value="${g.amt??''}" placeholder="المبلغ"><select data-k="cur">${cfgS().currencies.map(c=>`<option ${c===(g.cur||'JOD')?'selected':''}>${c}</option>`).join('')}</select><input data-k="desc" value="${esc(g.desc||'')}" placeholder="هدية / ملاحظة"><button type="button" class="btn red sm" data-lg-click="104" data-x104_0="${i}" aria-label="حذف">✕</button></div>`).join('')||'<div class="mut" data-lgs="font-size:12.5px;margin-top:6px">ما في حدا لسا</div>'};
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
  closeM(true);save();render();toast('✓ انحفظت المناسبة',()=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,JSON.parse(snap));save();render()})};
C.occ={arr:()=>S.occ,title:'مناسبة',add:()=>A.occForm(),edit:id=>A.occForm(id)};
function occSection(p){const r=recip(p.id),list=byDate(S.occ.filter(o=>o.person===p.id||(o.gifts||[]).some(g=>g.person===p.id)));
  return `<section class="panel" data-lgs="margin-top:12px"><h3>🎉 المناسبات والواجب <button class="btn sec sm" data-lg-click="105" data-x105_0="${p.id}" data-x105_1="${p.country||''}">+ مناسبة</button></h3>
  ${list.length?`<div class="sumlist"><div><span>قدّمتله</span><b>${fmt(r.gv,0)} د</b></div><div><span>قدّملك</span><b class="pos">${fmt(r.rv,0)} د</b></div></div><div class="feed" data-lgs="margin-top:6px">${list.map(o=>{const mine=o.mine,g=mine?(o.gifts||[]).find(x=>x.person===p.id):o.gift;return `<div class="fi" data-lgs="cursor:pointer" data-lg-click="106" data-x106_0="${o.id}"><i>${occIc(o.type)}</i><div>${esc(o.title||o.type)}<small>${esc(o.date)} · ${mine?'مناسبتي – هو قدّم':'مناسبته – أنا قدّمت'}</small></div><b class="${mine?'pos':''}">${g&&+g.amt?fmt(g.amt)+' '+esc(g.cur||''):g&&g.desc?esc(g.desc):'—'}</b></div>`}).join('')}</div>`:'<span class="mut">ما فيه مناسبات مسجّلة معه</span>'}</section>`}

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
const SSL=()=>(S.ss=S.ss||[]);
const ssGet=id=>SSL().find(r=>r.id===id);
function ssParty(r){return SSPARTY(r)}
const ssPays=r=>SSPAYS(r);
const ssYears=r=>Object.keys(r.wages||{}).map(Number).sort((a,b)=>a-b);
let ssWageOf=(r,y)=>{const ys=ssYears(r).filter(x=>x<=y);return ys.length?+r.wages[ys[ys.length-1]]:+r.wage0||0};
const monthsBetween=(a,b)=>{if(!a||!b)return 0;const x=new Date(a+'T00:00:00'),y=new Date(b+'T00:00:00');return Math.max(0,(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth())};
function ssStats(r){const P=ssPays(r),paid=sum(P,t=>+t.to.amt||0),y=+today().slice(0,4),w=ssWageOf(r,y),rate=+r.rate||0,mo=w*rate/100;
  const months=(+r.months||0)+(r.monthsAt?monthsBetween(r.monthsAt,today()):0);
  const byY={};P.forEach(t=>{const k=+t.date.slice(0,4);byY[k]=(byY[k]||0)+(+t.to.amt||0)});
  const thisY=byY[y]||0,dueY=mo*(+today().slice(5,7));
  return{P,paid,w,mo,months,byY,thisY,dueY,last:P.length?P[P.length-1]:null,yrs:r.start?(monthsBetween(r.start,today())/12):0}}
R.ss=()=>{const L=SSL();
  const card=r=>{const s=ssStats(r),cur=r.cur||'JOD',ys=ssYears(r);
    const rows=ys.map((y,i)=>{const w=+r.wages[y],pw=i?+r.wages[ys[i-1]]:0,exp=w*(+r.rate||0)/100*12;return{y,w,g:pw?(w/pw-1)*100:null,exp,paid:s.byY[y]||0}}).reverse();
    return `<section class="panel"><div data-lgs="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><div data-lgs="flex:1;min-width:220px"><h3 data-lgs="margin:0 0 4px">🏛 ${esc(r.name)}</h3><div class="mut" data-lgs="font-size:13px">${esc([r.kind,ctry(r.country),r.start?'من '+r.start:'',r.no?'رقم: '+r.no:''].filter(Boolean).join(' · '))}</div></div>
      <div class="tool" data-lgs="margin:0"><button class="btn sm" data-lg-click="107" data-x107_0="${r.id}">💸 دفعة جديدة</button><button class="btn sec sm" data-lg-click="108" data-x108_0="${r.id}">📈 أجر سنة</button><button class="btn sec sm" data-lg-click="109" data-x109_0="${r.id}">✏️ البيانات</button><button class="btn sec sm" data-lg-click="110" data-x110_0="${r.id}">🖨 تقرير</button></div></div>
     <div class="kpis" data-lgs="margin-top:12px">
      <div class="kpi"><small>مجموع المدفوع</small><b>${fmt(s.paid)} ${cur}</b><span>${s.P.length} دفعة</span></div>
      <div class="kpi"><small>الاشتراكات (أشهر)</small><b>${fmt(s.months,0)}</b><span>${r.monthsAt?'حسب كشف '+esc(r.monthsAt)+' + اللي بعده':'من الكشف'}</span></div>
      <div class="kpi"><small>الأجر الخاضع ${today().slice(0,4)}</small><b>${fmt(s.w)} ${cur}</b><span>الاشتراك الشهري ≈ ${fmt(s.mo)} (${+r.rate||0}%)</span></div>
      <div class="kpi"><small>مدفوع هالسنة</small><b>${fmt(s.thisY)} ${cur}</b><span>${s.dueY?(s.thisY+0.5>=s.dueY?'<span class="pos">ماشي ✓</span>':'<span class="neg">ناقص ≈ '+fmt(s.dueY-s.thisY)+'</span>')+' لغاية هالشهر':''}</span></div>
     </div>
     ${ssPanel(r)}<div class="sumlist" data-lgs="margin-top:10px"><div><span>📅 مدة الاشتراك</span><b>${s.yrs?fmt(s.yrs,1)+' سنة':'—'}</b></div><div><span>🧾 آخر دفعة</span><b>${s.last?esc(s.last.date)+' · '+fmt(s.last.to.amt):'—'}</b></div><div><span>🎯 التقاعد المتوقع</span><b>${esc(r.retire||'—')}</b></div><div><span>💰 الراتب التقاعدي المتوقع</span><b>${r.pension?fmt(r.pension)+' '+cur:'—'}</b></div></div>
     ${r.note?`<div class="note">${esc(r.note)}</div>`:''}
     ${rows.length?`<details class="more" data-lgs="margin-top:10px" open><summary>📈 الأجر الخاضع والمدفوع لكل سنة</summary>${table([{l:'السنة',f:x=>x.y},{l:'الأجر الخاضع',n:1,f:x=>fmt(x.w)},{l:'الزيادة',n:1,f:x=>x.g==null?'':fmt(x.g,1)+'%'},{l:'المستحق الشهري',n:1,f:x=>fmt(x.w*(+r.rate||0)/100)},{l:'المطلوب بالسنة ≈',n:1,f:x=>fmt(x.exp)},{l:'المدفوع فعلاً',n:1,f:x=>x.paid?fmt(x.paid):'<span class="mut">—</span>'}],rows)}</details>`:''}
     <details class="more" data-lgs="margin-top:10px"><summary>🧾 الدفعات (${s.P.length})</summary>${SSPTAB(s.P.slice().reverse())}</details>
     ${attBoxHTML('ss',r.id)}</section>`};
  return sumBox({l:'الضمان والتقاعد',v:L.length,s:'اشتراكاتك بالضمان وصناديق التقاعد والتأمين'},L.map(r=>({l:r.name,v:fmt(ssStats(r).paid,0)+' '+(r.cur||'JOD')})))+
   `<div class="note">💡 الدفعات بتنقرا من حركاتك لحالها. الجديدة سجّلها من «💸 دفعة جديدة» وبتنخصم من البنك. المبالغ هون <b>مدّخرات مش سيولة</b>، فما بتدخل بالسيولة ولا بـ «إلك عند الناس».</div>
   <div class="tool"><button class="btn" data-lg-click="111">＋ اشتراك جديد</button></div>`+(L.map(card).join('')||'<section class="panel mut">ما فيه اشتراكات بعد.</section>')};
const SS_FIELDS=[{k:'name',l:'الاسم',t:'text',req:1},{k:'country',l:'الدولة',t:'select',addL:'countries',o:countryOpts},{k:'cur',l:'العملة',t:'select',addL:'currencies',o:curOpts},{k:'kind',l:'نوع الاشتراك',t:'select',o:()=>['اختياري','إلزامي (عن طريق شغل)','صندوق تقاعد','تأمين']},
  {k:'no',l:'رقم الاشتراك / التأمين',t:'text'},{k:'start',l:'تاريخ بداية الاشتراك',t:'date'},{k:'rate',l:'نسبة الاشتراك من الأجر %',t:'number',d:17.5},{k:'wage0',l:'الأجر بالبداية',t:'number'},
  {k:'months',l:'عدد الاشتراكات (أشهر) حسب آخر كشف',t:'number'},{k:'monthsAt',l:'تاريخ هالكشف',t:'date'},{k:'retire',l:'تاريخ التقاعد المتوقع',t:'date',more:1},{k:'pension',l:'الراتب التقاعدي المتوقع',t:'number',more:1},{k:'note',l:'ملاحظات',t:'textarea',more:1}];
A.ssNew=()=>openForm('🏛 اشتراك جديد',SS_FIELDS,{name:'الضمان الاجتماعي – الأردن',country:'Jordan',cur:'JOD',kind:'اختياري',rate:17.5},o=>{const r={id:uid(),wages:{},...o};['rate','wage0','months','pension','bal0','inc','ded'].forEach(k=>r[k]=num(r[k]));SSL().push(r);ssParty(r)});
A.ssEdit=id=>{const r=ssGet(id);openForm('✏️ '+r.name,SS_FIELDS,r,o=>{Object.assign(r,o);['rate','wage0','months','pension','bal0','inc','ded'].forEach(k=>r[k]=num(r[k]));const p=ssParty(r);p.name='🏛 '+r.name;p.cur=r.cur;p.country=r.country})};
A.ssWage=async id=>{const r=ssGet(id),y=+today().slice(0,4);const v=await askForm('📈 الأجر الخاضع لسنة',[{k:'y',l:'السنة',t:'number',v:y,req:1},{k:'w',l:'الأجر الشهري الخاضع',t:'number',v:(r.wages||{})[y]||'',req:1}],{ok:'حفظ',note:'من كشف الضمان (جدول «الرواتب المالية»). لحذف سنة اكتب الأجر 0.'});if(!v)return;
  r.wages=r.wages||{};if(num(v.w)>0)r.wages[+v.y]=num(v.w);else delete r.wages[+v.y];save();render();toast('✓ انحفظ أجر '+v.y)};
A.ssPay=id=>SSPAY(ssGet(id),save);
A.repSS=id=>{const r=ssGet(id),s=ssStats(r),cur=r.cur||'JOD',ys=ssYears(r);
  repWin('كشف اشتراك – '+r.name,[r.kind,ctry(r.country),r.start?'من '+r.start:''].filter(Boolean).join(' | '),
   kp([['مجموع المدفوع',fmt(s.paid)+' '+cur],['عدد الدفعات',s.P.length],['الاشتراكات (أشهر)',fmt(s.months,0)],['الأجر الخاضع الحالي',fmt(s.w)],['الاشتراك الشهري ≈',fmt(s.mo)]])+
   (ys.length?'<h3>📈 الأجر الخاضع لكل سنة</h3>'+rt([{l:'السنة',k:'y'},{l:'الأجر',n:1,f:x=>fmt(x.w)},{l:'المطلوب ≈',n:1,f:x=>fmt(x.w*(+r.rate||0)/100*12)},{l:'المدفوع',n:1,f:x=>fmt(s.byY[x.y]||0)}],ys.map(y=>({y,w:+r.wages[y]}))):'')+
   '<h3>🧾 الدفعات</h3>'+rt([{l:'التاريخ',k:'date'},{l:'البيان',f:t=>esc(t.desc||'')},{l:'من',f:t=>esc(t.fn||'قيد تاريخي')},{l:'ملاحظة',f:t=>esc(t.note||'')},{l:'المبلغ',n:1,f:t=>fmt(t.to.amt)}],s.P))};
A.attRefreshSS=A.attRefresh;A.attRefresh=(t,rid)=>{A.attRefreshSS(t,rid);if(t==='ss')render()};

const ssInc=r=>r.inc==null||r.inc===''?10:+r.inc;
ssWageOf=(r,y)=>{const ya=ssYears(r),ys=ya.filter(x=>x<=y);if(!ys.length){if(+r.wage0>0||!ya.length)return +r.wage0||0;return +r.wages[ya[0]]/Math.pow(1+ssInc(r)/100,ya[0]-y)}const ly=ys[ys.length-1];return +r.wages[ly]*Math.pow(1+ssInc(r)/100,y-ly)};
const ssMoDed=(r,y)=>{const ys=ssYears(r).filter(x=>x<=y);if(!ys.length&&+r.ded>0){const by=+(r.balAt||today()).slice(0,4);return +r.ded*Math.pow(1+ssInc(r)/100,Math.max(0,y-by))}return ssWageOf(r,y)*(+r.rate||0)/100};
const ssME=(y,m)=>{const d=new Date(y,m+1,0);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function ssLedger(r,upto){upto=upto||today();const est=!r.balAt;if(est&&!r.start)return null;const base=r.balAt||r.start,L=[];let b=est?0:(+r.bal0||0);
  const P=ssPays(r).filter(t=>est?t.date>=base:t.date>base);const bd=new Date(base+'T00:00:00');let y=bd.getFullYear(),m=bd.getMonth();if(!est||ssME(y,m)===base)m++;if(est&&ssME(y,m-1)===base)m--;
  if(est){y=bd.getFullYear();m=bd.getMonth()}else{m=bd.getMonth()+1}
  const ev=[];P.forEach(t=>ev.push({d:t.date,k:'p',a:+t.to.amt||0,s:t.desc||'دفعة'}));
  for(let i=0;i<1200;i++){const dd=new Date(y,m,1),s=ssME(dd.getFullYear(),dd.getMonth());if(s>upto)break;ev.push({d:s,k:'m',a:ssMoDed(r,dd.getFullYear()),s:'تسوية '+s.slice(0,7)});m++}
  ev.sort((a,b)=>a.d.localeCompare(b.d)||(a.k==='p'?-1:1));ev.forEach(e=>{b+=e.k==='p'?e.a:-e.a;L.push({...e,b})});return{L,bal:b,est}}
function ssRunOut(r){const g=ssLedger(r);if(!g)return null;let b=g.bal;if(b<=0.005)return {m:today().slice(0,7),now:1};const t=new Date(today()+'T00:00:00');
  for(let i=0;i<600;i++){const d=new Date(t.getFullYear(),t.getMonth()+i,1);b-=ssMoDed(r,d.getFullYear());if(b<-0.005)return {m:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),soon:i===0,end:b}}return null}
const ssEOM=r=>{const g=ssLedger(r);if(!g)return null;const t=today(),e=ssME(+t.slice(0,4),+t.slice(5,7)-1);return e===t?g.bal:g.bal-ssMoDed(r,+t.slice(0,4))};
SS_FIELDS.push({k:'ded',l:'الاقتطاع الشهري حسب الكشف (إذا ما دخّلت الأجر)',t:'number'},{k:'bal0',l:'رصيد الحساب حسب آخر كشف (بالسالب إذا عليك)',t:'number'},{k:'balAt',l:'تاريخ تسوية هالرصيد',t:'date'},{k:'inc',l:'الزيادة السنوية على الأجر %',t:'number',d:10});
function ssPanel(r){const cur=r.cur||'JOD',y=+today().slice(0,4),w=ssWageOf(r,y),mo=ssMoDed(r,y),g=ssLedger(r),ro=ssRunOut(r),s=ssStats(r);
  const box=(t,v,u,ic)=>`<div class="sskp"><div class="mut">${t}</div><div data-lgs="font-size:26px">${ic}</div><b>${v}</b><small class="mut">${u}</small></div>`;
  return `<section class="panel ssacc"><h3>🧾 كشف حساب ${esc(r.name)}</h3>
   ${g&&!(mo>0)?`<div class="note" data-lgs="border-color:#e05a5a">⚠ <b>الاقتطاع الشهري صفر</b> لأنه ما في أجر مدخّل، فما رح ينخصم شي. دخّل أجر ${y} من «📈 أجر سنة» (أو اكتب «الاقتطاع الشهري حسب الكشف» بالبيانات).<div class="tool" data-lgs="margin:6px 0 0"><button class="btn sm" data-lg-click="112" data-x112_0="${r.id}">📈 أجر ${y}</button></div></div>`:''}
   ${g&&!g.est?'':`<div class="note">${g?'الرصيد محسوب تقديرياً من بداية الاشتراك والدفعات. للدقة ':''}دخّل رصيد آخر كشف وتاريخه عشان يشتغل الكشف. <button class="btn sm" type="button" data-lg-click="113" data-x113_0="${r.id}">✏️ رصيد الكشف</button></div>`}
   <div class="ssg">${box('الأجر '+y,fmt(w),cur,'💵')}${box('اقتطاع شهري',fmt(mo),cur+' · '+(+r.rate||0)+'%','🥧')}${box('الرصيد اليوم',g?`<span class="${g.bal<0?'neg':'pos'}">${fmt(g.bal)}</span>`:'—',g?(g.bal<0?'عليك':'إلك'):'',  '💰')}${box('عدد الاشتراكات',fmt(s.months,0),'شهر','🔢')}</div>
   ${ro?`<div class="note" data-lgs="border-color:${ro.now?'#e05a5a':'#e6a23c'}">${ro.now?'⚠ <b>الرصيد خلص</b> — لازم تحوّل للضمان.':'⏳ الرصيد بيكفي لغاية <b>'+esc(ro.m)+'</b> تقريباً، بعدها بيصير بالسالب.'}</div>`:''}
   ${g?`<details class="more" open><summary>📅 الحركات الشهرية (آخر 12)</summary>${table([{l:'التاريخ',f:x=>esc(x.d)},{l:'البيان',f:x=>esc(x.s)},{l:'تحويل',n:1,f:x=>x.k==='p'?fmt(x.a):''},{l:'المستحق الشهري',n:1,f:x=>x.k==='m'?fmt(x.a):''},{l:'الرصيد',n:1,f:x=>`<span class="${x.b<0?'neg':''}">${fmt(x.b)}</span>`}],g.L.slice(-12).reverse())}</details>`:''}
   ${ssProjBox(r)}${ssCkLine(r)}<div class="tool"><button class="btn sec sm" type="button" data-lg-click="114" data-x114_0="${r.id}">🔍 طابق مع كشف</button><button class="btn sm" data-lg-click="115" data-x115_0="${r.id}">💸 حوّلت للضمان</button><button class="btn sec sm" data-lg-click="116" data-x116_0="${r.id}">🖨 كشف الحساب</button></div></section>`}
A.repSSacc=id=>{const r=ssGet(id),g=ssLedger(r);if(!g)return info('حط رصيد الكشف وتاريخه أول.');const cur=r.cur||'JOD';
  repWin('كشف حساب – '+r.name,'من '+r.balAt+' لغاية '+today()+' · '+cur,`<div data-lgs="margin:6px 0"><b>الرصيد الافتتاحي:</b> ${fmt(+r.bal0||0)}</div>`+rt([{l:'التاريخ',k:'d'},{l:'البيان',f:x=>esc(x.s)},{l:'تحويل',f:x=>x.k==='p'?fmt(x.a):''},{l:'اقتطاع',f:x=>x.k==='m'?fmt(x.a):''},{l:'الرصيد',f:x=>fmt(x.b)}],g.L)+`<h3 data-lgs="margin:12px 0 0">الرصيد اليوم: ${fmt(g.bal)} ${cur} ${g.bal<0?'(عليك)':''}</h3>`)};
function ssProj(r){const end=r.endM||'2028-11',t=today().slice(0,7),y0=+t.slice(0,4),ye=+end.slice(0,4),L=[];
  for(let y=y0;y<=ye;y++){const m1=y===y0?+t.slice(5,7):1,m2=y===ye?+end.slice(5,7):12;if(m2<m1)continue;const mo=ssMoDed(r,y),n=m2-m1+1;L.push({y,w:ssWageOf(r,y),mo,n,tot:mo*n,from:y+'-'+String(m1).padStart(2,'0'),to:y+'-'+String(m2).padStart(2,'0')})}return L}
SS_FIELDS.push({k:'endM',l:'آخر شهر اشتراك متوقع (سنة-شهر)',t:'text',d:'2028-11'});
function ssProjBox(r){const P=ssProj(r),cur=r.cur||'JOD';if(!P.length)return '';
  const tb=`<details class="more ssproj" open><summary>📆 المتوقع دفعه لغاية ${esc(r.endM||'2028-11')}</summary>${table([{l:'السنة',f:x=>x.y},{l:'الأشهر',f:x=>esc(x.from.slice(5))+' ← '+esc(x.to.slice(5))+' ('+x.n+')'},{l:'الأجر',n:1,f:x=>fmt(x.w)},{l:'المستحق الشهري',n:1,f:x=>fmt(x.mo)},{l:'المتوقع بالسنة',n:1,f:x=>fmt(x.tot)}],P)}<div class="sumlist"><div><span>المجموع المتوقع لغاية ${esc(r.endM||'2028-11')}</span><b>${fmt(sum(P,x=>x.tot))} ${cur}</b></div>${(()=>{const g=ssLedger(r);return g?`<div><span>بعد خصم رصيدك الحالي</span><b>${fmt(Math.max(0,sum(P,x=>x.tot)-Math.max(0,g.bal)))} ${cur}</b></div>`:''})()}</div><div class="mut" data-lgs="font-size:12px">الأجر بيزيد ${ssInc(r)}% كل سنة ما إلها أجر مدخّل. السنة الحالية من هالشهر.</div></details>`;
  return tb}
{const o=A.repSSacc;A.repSSacc=id=>{o(id);const r=ssGet(id),P=ssProj(r),p=$('#paper');if(!p||!P.length)return;p.insertAdjacentHTML('beforeend','<h3 data-lgs="margin:14px 0 6px">📆 المتوقع لغاية '+esc(r.endM||'2028-11')+'</h3>'+rt([{l:'السنة',k:'y'},{l:'الأشهر',f:x=>x.n},{l:'المستحق الشهري',f:x=>fmt(x.mo)},{l:'المتوقع بالسنة',f:x=>fmt(x.tot)}],P)+'<div><b>المجموع: '+fmt(sum(P,x=>x.tot))+'</b></div>')}}
function ssBalLine(r){const g=ssLedger(r),cur=r.cur||'JOD',mo=ssMoDed(r,+today().slice(0,4));
  if(!g)return `<div class="note ssbl" data-lgs="border-color:#e6a23c">🏛 <b>${esc(r.name)}</b>: ما بنقدر نحسب الرصيد — ناقص <b>${!r.balAt?'تاريخ تسوية الرصيد':''}${!r.balAt&&r.bal0==null?' و':''}${r.bal0==null||r.bal0===''?'رصيد آخر كشف':''}</b>. <button class="btn sm" type="button" data-lg-click="117" data-x117_0="${r.id}">✏️ دخّله</button></div>`;
  return `<div class="note ssbl" data-lgs="border-color:${g.bal<0?'#e05a5a':'#22a565'};font-size:15px">🏛 <b>${esc(r.name)}</b> · الرصيد اليوم${g.est?' <small>(تقديري من بداية الاشتراك والدفعات)</small>':''}: <b class="${g.bal<0?'neg':'pos'}" data-lgs="font-size:18px">${fmt(g.bal)} ${cur}</b> — ${g.bal<0?'<b class="neg">عليك (سالب)</b>':'<b class="pos">إلك (موجب)</b>'}${mo>0?` · الاقتطاع الشهري ${fmt(mo)}`:' · <b class="neg">الاقتطاع صفر: دخّل الأجر</b>'}${(()=>{const e=ssEOM(r);return e==null?'':`<div data-lgs="margin-top:4px">📅 بعد تسوية آخر هالشهر: <b class="${e<0?'neg':'pos'}">${fmt(e)} ${cur}</b> — ${e<0?'<b class="neg">الضمان بيطلب منك '+fmt(-e)+'</b>':'متوفر'}</div><div class="mut" data-lgs="font-size:12px">بشاشة الضمان الإشارة معكوسة: المتوفر إلك بيطلع بالسالب.</div>`})()}</div>`}
{const o=R.ss;R.ss=(...a)=>{const h=o(...a);const L=SSL().map(ssBalLine).join('');const i=h.indexOf('<div class="note">💡');return i<0?L+h:h.slice(0,i)+L+h.slice(i)}}
A.ssBal=async id=>{const r=ssGet(id);const v=await askForm('🧾 رصيد آخر كشف ضمان',[{k:'b',l:'الرصيد (موجب = إلك، سالب = عليك)',t:'number',v:r.bal0??'',req:1},{k:'d',l:'تاريخ تسوية الشهر',t:'date',v:r.balAt||'',req:1},{k:'m',l:'الاقتطاع الشهري حسب الكشف (اختياري)',t:'number',v:r.ded??''}],{ok:'حفظ',note:'من «كشف حساب» بالضمان: أول سطر (تسوية الشهر والرصيد). إذا الرصيد بالكشف بإشارة سالب وهو إلك، اكتبه موجب.'});if(!v)return;
  r.bal0=num(v.b);r.balAt=v.d;if(v.m!==''&&v.m!=null)r.ded=num(v.m);save();render();toast('✓ انحفظ الرصيد')};
A.ssCheck=async id=>{const r=ssGet(id),cur=r.cur||'JOD';const v=await askForm('🔍 مطابقة مع كشف الضمان',[{k:'d',l:'تاريخ تسوية الشهر (من الكشف)',t:'date',v:'',req:1},{k:'b',l:'الرصيد بالكشف',t:'number',req:1},{k:'sg',l:'الإشارة',t:'select',o:[{v:'ss',l:'متل شاشة الضمان (السالب = إلك)'},{v:'us',l:'متل الموقع (الموجب = إلك)'}],v:'ss'}],{ok:'قارن',note:'من «كشف حساب» بالضمان: أول سطر، «تسوية الشهر» و«الرصيد».'});if(!v)return;
  const st=v.sg==='ss'?-num(v.b):num(v.b),g=ssLedger(r,v.d);if(!g)return info('دخّل رصيد كشف سابق أول (✏️ رصيد الكشف)، عشان يكون في شي نقارن معه.');const ap=g.bal,df=st-ap,ok=Math.abs(df)<0.01;
  r.checks=r.checks||[];r.checks.push({at:today(),d:v.d,st,ap,df});save();
  const msg=`حسب الكشف بتاريخ ${v.d}: ${fmt(st)} ${cur}\nحسب حسابنا: ${fmt(ap)} ${cur}\n`+(ok?'✓ مطابق تماماً.':`الفرق: ${fmt(df)} ${cur} ${df>0?'(الكشف أحسن إلك)':'(الكشف أقل من حسابنا)'}\nأسباب محتملة: الاقتطاع الفعلي غير المحسوب، دفعة مش مسجّلة، أو فايدة/غرامة.`);
  if(ok){toast('✓ مطابق');render();return info(msg)}
  if(await ask(msg+'\n\nبدك تعتمد رصيد الكشف كبداية جديدة؟',{title:'نتيجة المطابقة',ok:'اعتمد الكشف'})){const o={b:r.bal0,d:r.balAt};r.bal0=st;r.balAt=v.d;save();render();toast('✓ صار الكشف هو البداية',()=>{r.bal0=o.b;r.balAt=o.d;save();render()})}else render()};
function ssCkLine(r){const c=(r.checks||[]).slice(-1)[0],cur=r.cur||'JOD';
  const line=c?`<div class="note" data-lgs="border-color:${Math.abs(c.df)<0.01?'#22a565':'#e6a23c'}">🔍 آخر مطابقة (${esc(c.d)}): ${Math.abs(c.df)<0.01?'<b class="pos">مطابق ✓</b>':`فرق <b>${fmt(c.df)} ${cur}</b> — الكشف ${fmt(c.st)} وحسابنا ${fmt(c.ap)}`}</div>`:'';
  return line}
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
    {ok:it?'حفظ':'إضافة',note:it?`<button type="button" class="btn red sm" data-lg-click="118" data-x118_0="${cid}" data-x118_1="${iid}">حذف</button>`:'قيد <b>ما بيأثر على البنوك</b>. للدفع من البنك استعمل «＋ مصروف من حساب».',check:v=>num(v.amt)>0?null:'اكتب المبلغ'});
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
function photoAsk(title,chg,del){UI.res=null;dlg(`<div class="dhd"><h3>${esc(title)}</h3><button type="button" class="x" data-lg-click="119" aria-label="إغلاق">✕</button></div><div class="dft"><button type="button" class="btn" id="phc">📷 تغيير الصورة</button><button type="button" class="btn red" id="phd">🗑 شيل الصورة</button><button type="button" class="btn sec" data-lg-click="120">إلغاء</button></div>`);$('#phc').onclick=()=>{dlgClose();chg()};$('#phd').onclick=()=>{dlgClose();del()}}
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
  const card=c=>{const s=carSum(c),R=carRen(c);return `<article class="ccard ${carSold(c)?'sold':''}" data-lg-click="121" data-x121_0="${c.id}">${carPic(c)}<div class="cbody"><div class="tt"><b>${esc(c.name)}</b>${carStatB(c)}</div>
     <div class="mut" data-lgs="font-size:12.5px">${esc([c.cls,c.model,c.year,c.color].filter(Boolean).join(' · '))}</div>${c.plate?`<div class="cplate">${esc(c.plate)}${c.plateSrc?' <small>'+esc(c.plateSrc)+'</small>':''}</div>`:''}
     ${!carSold(c)&&R.length?`<div class="rens">${R.map(renChip).join('')}</div>`:''}
     <div class="mut" data-lgs="font-size:12px;margin-top:6px">${carSold(c)?'صافي التكلفة <b>'+fmt(s.net,0)+' د</b>':'المصاريف '+fmt(s.exp,0)+' د'+(s.yrs?' · '+fmt(s.perYear,0)+' د/سنة':'')}</div></div></article>`};
  return sumBox({l:'السيارات',v:L.length,s:mine.length+' عندي · '+(L.length-mine.length)+' انباعت'},[{l:'تجديدات خلال 30 يوم',v:soon.length,c:soon.length?'neg':''},{l:'مصاريف السيارات اللي عندي',v:fmt(sum(mine,c=>carSum(c).exp),0)+' د'},{l:'صافي تكلفة كل السيارات',v:fmt(sum(L,c=>carSum(c).net),0)+' د'}])+
   (soon.length?`<div class="note">⏰ ${soon.map(x=>esc(x.c.name)+': '+x.r.l.replace(/^\S+\s/,'')+' '+(x.r.n<0?'منتهي':'بعد '+x.r.n+' يوم')).join(' · ')}</div>`:'')+
   `<div class="tool"><button class="btn" data-lg-click="122">＋ سيارة</button><span data-lgs="flex:1"></span>${mine.some(c=>carRen(c).length)?'<button class="btn sec sm" data-lg-click="123">📅 كل التذكيرات للتقويم</button>':''}</div>
   ${mine.length?`<h4 class="hsec">🚗 السيارات اللي عندي</h4><div class="cgrid">${L.filter(c=>!carSold(c)).map(card).join('')}</div>`:''}
   ${L.some(carSold)?`<h4 class="hsec">⚪ انباعت</h4><div class="cgrid">${L.filter(carSold).map(card).join('')}</div>`:''}${L.length?'':'<section class="panel mut">ما فيه سيارات بعد.</section>'}`};
function carPage(c){const s=carSum(c),cats=Object.keys(s.byCat).sort((a,b)=>s.byCat[b]-s.byCat[a]),mx=cats.length?s.byCat[cats[0]]:1,R=carRen(c);
  const info=[['الفئة',c.cls],['الموديل / النوع',c.model],['سنة الصنع',c.year],['اللون',c.color],['رقم اللوحة',c.plate&&(c.plate+(c.plateSrc?' – '+c.plateSrc:''))],['رقم الشاصي (VIN)',c.vin],['رقم المحرك',c.engineNo],['رقم الملكية / الرخصة',c.regNo],['شركة التأمين',c.insCo],['رقم البوليصة',c.insPolicy],['نوع التأمين',c.insType],['العداد',c.km&&fmt(c.km,0)+' كم'],['البلد',c.country&&ctry(c.country)]].filter(x=>x[1]);
  return `<div class="tool"><button class="btn sec sm" data-lg-click="124">↩ كل السيارات</button><span data-lgs="flex:1"></span><button class="btn sm" data-lg-click="125" data-x125_0="${c.id}">＋ مصروف (بدون حساب)</button><button class="btn sec sm" data-lg-click="126" data-x126_0="${c.id}">＋ مصروف من حساب</button><button class="btn sec sm" data-lg-click="127" data-x127_0="${c.id}">📷 الصورة</button>${R.length&&!carSold(c)?`<button class="btn sec sm" data-lg-click="128" data-x128_0="${c.id}">📅 تذكير بالتقويم</button>`:''}<button class="btn sec sm" data-lg-click="129" data-x129_0="${c.id}">🖨 تقرير</button><button class="btn sec sm" data-lg-click="130" data-x130_0="${c.id}">✏️ تعديل</button><button class="btn red sm" data-lg-click="131" data-x131_0="${c.id}">حذف</button></div>
  <section class="panel chead">${carPic(c,1)}<div data-lgs="flex:1;min-width:240px"><h3 data-lgs="margin:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap">🚗 ${esc(c.name)} ${carStatB(c)}</h3>${c.plate?`<div class="cplate" data-lgs="margin-top:6px">${esc(c.plate)}${c.plateSrc?' <small>'+esc(c.plateSrc)+'</small>':''}</div>`:''}
    <div class="cinfo">${info.map(x=>`<div><small>${x[0]}</small><b>${esc(String(x[1]))}</b></div>`).join('')||'<span class="mut">عبّي معلومات الملكية من «✏️ تعديل».</span>'}</div></div></section>
  ${R.length?`<section class="panel"><h3>⏰ التجديدات</h3><div class="rens big">${R.map(renChip).join('')}</div><div class="mut" data-lgs="font-size:12.5px;margin-top:8px">البرنامج بينبّهك هون وبالرئيسية قبل شهر. وللتذكير على الجوال حتى لو البرنامج مسكّر: «📅 تذكير بالتقويم» بيعمل مواعيد بتقويم جوالك بتنبيه قبل أسبوع وقبل يوم.</div></section>`:''}
  <section class="panel"><div class="sumlist"><div><span>🛒 سعر الشراء</span><b>${fmt(s.buy,0)} د</b></div><div><span>🔧 المصاريف</span><b>${fmt(s.exp,0)} د</b></div><div><span>💰 التكلفة الكاملة</span><b>${fmt(s.tot,0)} د</b></div>${s.sold?`<div><span>🤝 سعر البيع</span><b class="pos">${fmt(s.sale,0)} د</b></div><div><span>📉 صافي التكلفة</span><b class="neg">${fmt(s.net,0)} د</b></div>`:''}${s.yrs?`<div><span>📅 مدة الملكية</span><b>${fmt(s.yrs,1)} سنة · ${fmt(s.perYear,0)} د/سنة</b></div>`:''}<div><span>🛒 الشراء</span><b>${esc(c.buyDate||'—')}${c.seller?' من '+esc(c.seller):''}</b></div>${s.sold?`<div><span>🤝 البيع</span><b>${esc(c.saleDate||'—')}${c.buyer?' لـ '+esc(c.buyer):''}</b></div>`:''}</div>${c.note?`<div class="note">${esc(c.note)}</div>`:''}</section>
  <section class="panel"><h3>📊 المصاريف حسب البند</h3>${cats.map(k=>`<div data-lgs="display:grid;grid-template-columns:minmax(90px,140px) 1fr 90px;gap:8px;align-items:center;margin:6px 0"><span>${esc(k)}</span><div class="bar"><i data-lgs="width:${s.byCat[k]/mx*100}%"></i></div><span class="n" data-lgs="text-align:left">${fmt(s.byCat[k],0)} د</span></div>`).join('')||'<span class="mut">ما فيه مصاريف</span>'}</section>
  <section class="panel"><h3>🧾 المصاريف (${s.R.length})</h3>${s.R.length?table([{l:'التاريخ',f:r=>esc(r.date||'')},{l:'البند',f:r=>esc(r.cat||'')},{l:'البيان',f:r=>esc(r.desc||'')},{l:'المبلغ',n:1,f:r=>fmt(r.amt)+' '+esc(r.cur)},{l:'الدفع',f:r=>`<span class="mut">${esc(r.src)}</span>`},{l:'',f:r=>r.k==='item'?`<button class="btn sec sm" data-lg-click="132" data-x132_0="${c.id}" data-x132_1="${r.id}">تعديل</button>`:`<button class="btn sec sm" data-lg-click="133" data-x133_0="${r.id}">تعديل</button>`}],s.R.slice().reverse()):'<span class="mut">—</span>'}</section>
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
   <div class="dft" data-lgs="padding:0;margin-top:8px"><button class="btn sm" data-lg-click="134" data-x134_0="${esc(c).replace(/'/g,'')}">💸 عهدة جديدة له</button><a class="btn sec sm" href="./#custody">🏗 عُهدته بالحبايل</a><button class="btn sec sm" data-lg-click="135" data-x135_0="${p.id}">🔗 تغيير الربط</button></div></section>`}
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
  UI.pb=U;UI.res=null;dlg(`<div class="dhd"><h3>📷 توزيع ${U.length} صورة</h3><button type="button" class="x" data-lg-click="136" aria-label="إغلاق">✕</button></div>
   <div class="mut" data-lgs="font-size:12.5px;margin-bottom:8px">اختار لكل صورة صاحبها. إذا اسم الملف فيه اسم الشخص بنختاره لحاله.${treeOn?'':' (لتوزّع على أفراد الشجرة افتح الشجرة أول.)'}</div>
   <div class="pbgrid">${U.map((x,j)=>`<div class="pbrow"><img src="${x.u}" alt=""><div data-lgs="min-width:0;flex:1"><small class="mut" data-lgs="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.f.name)}</small><select id="pb_${j}">${opts.map(o=>`<option value="${o.v}" ${o.v&&o.v===guess(x.f.name)?'selected':''}>${esc(o.l)}</option>`).join('')}</select></div></div>`).join('')}</div>
   <div class="dft"><button type="button" class="btn" id="pbok">حفظ الصور</button><button type="button" class="btn sec" data-lg-click="137">إلغاء</button></div>`);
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
    <input type="password" id="her_pw" data-lgs="margin-top:12px" placeholder="الرمز السري أو باسورد البرنامج" data-lg-keydown="138" aria-label="الباسورد" autocomplete="current-password"><div class="err" id="her_err"></div><button class="btn full" data-lg-click="139">فتح</button></section>`;
  const h=HER(),T=ST.herTab||'lands';
  const tabs=`<div class="htabs">${[['lands','🗺','الأراضي والقسمة',h.lands.length],['deeds','📜','الحجج',h.deeds.length],['fam','👨‍👩‍👧‍👦','العائلة',h.fam.length],['estate','⚖️','التركة والوصية',(h.estate&&h.estate.heirs||[]).length]].map(t=>`<button type="button" class="${t[0]===T?'on':''}" data-lg-click="140" data-x140_0="${t[0]}"><i>${t[1]}</i><span>${t[2]}</span><b>${t[3]}</b></button>`).join('')}</div>`;
  return tabs.replace('</div>','<button type="button" class="hlockb" data-lg-click="141" title="قفل">🔒 قفل</button></div>')+(T==='deeds'?herDeeds():T==='fam'?herFam():T==='estate'?herEstate():herLands())};
function herLands(){const h=HER(),P=ST.herP||'',q=(ST.herQ||'').trim(),PT=herPT();
  let L=h.lands.slice().sort((a,b)=>(a.no||0)-(b.no||0));if(P)L=L.filter(l=>herInv(l,P));if(q)L=L.filter(l=>[l.loc,l.status,l.note,...herShares(l)].join(' ').includes(q));
  const all=h.lands,live=all.filter(l=>!herStatus(l).some(s=>s.k==='sold')),area=sum(live,l=>+l.area||0),ol=sum(live,l=>+l.olive||0);
  const cnt=k=>all.filter(l=>herStatus(l).some(s=>s.k===k)).length;
  const kpis=`<div class="hkpi"><div><small>🗺 القطع</small><b>${all.length}</b><span>${live.length} قائمة · ${all.length-live.length} مباعة</span></div><div><small>📐 المساحة القائمة</small><b>${fmt(area,0)} م²</b><span>${dunum(area)}</span></div><div><small>🌳 الزيتون</small><b>${fmt(ol,0)}</b><span>شجرة بالقطع القائمة</span></div><div><small>🔒 حصص مرهونة</small><b>${cnt('mort')}</b><span>🔄 تبديل ${cnt('swap')} · 🤝 تنازل ${cnt('ceded')}</span></div></div>`;
  const people=`<div class="hpeople"><button type="button" class="${!P?'on':''}" data-lg-click="142"><span class="hav" data-lgs="--hc:#495057">الكل</span><small>${all.length} قطعة</small></button>${PT.map(x=>`<button type="button" class="${P===x.n?'on':''}" data-lg-click="143" data-x143_0="${esc(x.n)}"><span class="hav" data-lgs="--hc:${herColor(x.n)}">${miniPic(x.n,24)}${esc(x.n)}</span><small>${fmt(x.area,0)} م² · ${fmt(x.olive,1)} 🌳${x.sold?' · '+x.sold+(herV()==='cur'?' طلعت':' مباعة'):''}${x.got?' · +'+x.got+' جديدة':''}${x.mort?' · 🔒'+x.mort:''}</small></button>`).join('')}</div>`;
  const card=l=>{const st=herStatus(l),sh=herShares(l),main=st[0],wm=herWM(l,P);
    return `<article class="hland${wm?' hwm '+wm.k:''}" ${wm?`data-wm="${esc(wm.t)}"`:''} data-lgs="--sc:${main.c}" data-lg-click="144" data-x144_0="${l.id}"><header><span class="hno">${l.no||''}</span><h4>${esc(l.loc||'')}</h4>${st.map(s=>`<span class="hst" data-lgs="--sc:${s.c}">${s.i} ${s.l}</span>`).join('')}</header>
     <div class="hmet"><div><b>${fmt(+l.area||0,0)}</b><small>م²</small></div><div><b>${+l.olive||0}</b><small>🌳 زيتون</small></div><div><b>${+l.rows||0}</b><small>أسراب</small></div><div><b>${sh.length||'—'}</b><small>حصص</small></div></div>
     ${herV()==='cur'&&sh.length?herOwnH(l):`<div class="hsh">${sh.length?herSlots(l).map(herSlotH).join(''):'<span class="mut">ما فيه تقسيم</span>'}</div>`}
     ${l.status?`<p class="hnote">${esc(l.status)}</p>`:''}${attsOf('herLand',l.id).length?`<span class="hatt">📎 ${attsOf('herLand',l.id).length}</span>`:''}</article>`};
  const X=h.extra.filter(x=>!P||x.owner===P);
  return herVBar(P)+kpis+people+`<div class="tool"><button class="btn" data-lg-click="145">＋ قطعة أرض</button><input id="herq" placeholder="بحث بالموقع أو الاسم أو الحالة…" value="${esc(ST.herQ||'')}" data-lg-input="146" data-lgs="max-width:280px"><span data-lgs="flex:1"></span><!--hchip--><button class="btn sec sm" data-lg-click="147">🖨 حسب القطعة · ${herV()==='base'?'القسمة الأساسية':'الوضع الحالي'}${P?' – '+esc(P):''}</button></div>
   <div class="hgrid">${L.map(card).join('')||'<section class="panel mut">ما فيه قطع.</section>'}</div>
   ${X.length||P?`<section class="panel" data-lgs="margin-top:14px"><h3 data-lgs="display:flex;gap:8px;align-items:center">📋 تفصيل حصص إضافية ${P?herPill(P):''}<span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="148">＋ سطر</button></h3>${X.length?table([{l:'صاحب الحصة',f:x=>herPill(x.owner)},{l:'الموقع',f:x=>esc(x.loc||'')},{l:'المساحة',n:1,f:x=>x.area?fmt(x.area,0)+' م²':''},{l:'الزيتون',n:1,f:x=>x.olive||''},{l:'الشركاء',f:x=>(x.partners||[]).map(n=>herPill(n,1)).join(' ')},{l:'',f:x=>`<button class="btn sec sm" data-lg-click="149" data-x149_0="${x.id}">تعديل</button>`}],X):'<span class="mut">ما فيه تفاصيل إضافية.</span>'}</section>`:''}`}
function herDeeds(){const h=HER(),H=ST.herH||'',q=(ST.herQ||'').trim();let D=h.deeds.slice().sort((a,b)=>(a.no||0)-(b.no||0));
  const holders=[...new Set(h.deeds.map(d=>d.holder||'— مش محدد'))];if(H)D=D.filter(d=>(d.holder||'— مش محدد')===H);if(q)D=D.filter(d=>[d.title,d.loc,d.rel,d.holder,d.note].join(' ').includes(q));
  const hc=n=>h.deeds.filter(d=>(d.holder||'— مش محدد')===n).length;
  return `<div class="hkpi"><div><small>📜 الحجج والأوراق</small><b>${h.deeds.length}</b><span>${h.deeds.filter(d=>attsOf('herDeed',d.id).length).length} مصوّرة</span></div>${holders.map(n=>`<div class="hhold ${H===n?'on':''}" data-lg-click="150" data-x150_0="${esc(n)}" data-x150_1="${esc(n)}" data-lgs="cursor:pointer"><small>📍 موجودة لدى</small><b>${esc(n)}</b><span>${hc(n)} حجة</span></div>`).join('')}</div>
   <div class="tool"><button class="btn" data-lg-click="151">＋ حجة</button><input id="herq" placeholder="بحث بالحجة أو الموقع أو صاحب العلاقة…" value="${esc(ST.herQ||'')}" data-lg-input="152" data-lgs="max-width:300px">${H?`<button class="btn sec sm" data-lg-click="153">✕ ${esc(H)}</button>`:''}<span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="154">🖨 قائمة الحجج</button></div>
   <div class="hdeeds">${D.map(d=>`<article class="hdeed" data-lg-click="155" data-x155_0="${d.id}"><span class="hno">${d.no||''}</span><div class="hdm"><b>${esc(d.title||'')}</b><small>📍 ${esc(d.loc||'—')}${d.dateTxt?' · 📅 '+esc(d.dateTxt):''}</small></div>
     <div class="hdr"><small>صاحب العلاقة</small><div>${(d.rel||'').split('/').map(x=>x.trim()).filter(Boolean).map(n=>herPill(n,1)).join(' ')||'<span class="mut">—</span>'}</div></div>
     <div class="hdr"><small>موجودة لدى</small><span class="hholder">${esc(d.holder||'—')}</span></div>
     <button type="button" class="btn sec sm" data-lg-click="156" data-x156_0="${d.id}" data-x156_1="${esc((d.title||'').replace(/'/g,''))}">📎 ${attsOf('herDeed',d.id).length?attsOf('herDeed',d.id).length+' ملف':'إرفاق'}</button></article>`).join('')||'<section class="panel mut">ما فيه حجج.</section>'}</div>`}
function herAge(a,b){if(!a)return null;const d1=new Date(a+'T00:00:00'),d2=new Date((b||today())+'T00:00:00');let y=d2.getFullYear()-d1.getFullYear(),m=d2.getMonth()-d1.getMonth(),d=d2.getDate()-d1.getDate();if(d<0){m--;d+=new Date(d2.getFullYear(),d2.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,d}}
const ageTxt=g=>g?(g.y||g.m?`${g.y?g.y+' سنة':''}${g.y&&g.m?' و':''}${g.m?g.m+' شهر':''}`:'أقل من شهر'):'—';
const herFem=f=>/^(أم|ام)$|أخت|اخت|بنت|ابنة|زوجة|جدة|عمة|خالة|الوالدة|والدة/.test(String(f.role||'').trim());
const herNextAnn=d=>{if(!d)return 999;const t=new Date(today()+'T00:00:00'),x=new Date(t.getFullYear()+d.slice(4)+'T00:00:00');if(x<t)x.setFullYear(x.getFullYear()+1);return Math.round((x-t)/864e5)};
function herFam(){const h=HER(),F=h.fam.slice().sort((a,b)=>(a.order||0)-(b.order||0)),par=F.filter(f=>/أب|أم/.test(f.role||'')),kids=F.filter(f=>!/أب|أم/.test(f.role||'')),alive=F.filter(f=>!f.dod).length;
  const nat=n=>n?`<span class="hnat">${flag(n)||'🌍'} ${esc(n)}</span>`:'';
  const card=f=>{const g=herAge(f.dob,f.dod),p=f.pid&&person(f.pid),docs=f.pid?S.docs.filter(d=>d.person===f.pid):[],exp=docs.filter(d=>{const x=daysTo(d.exp);return x!==null&&x<=90});
    return `<article class="hfam ${f.dod?'dead':''}" data-lgs="--hc:${herColor(f.short)}" data-lg-click="157" data-x157_0="${f.id}"><span data-lg-click="158" data-x158_0="${f.id}" title="📷 إضافة / تغيير الصورة" data-lgs="cursor:pointer;position:relative;flex:none">${(p&&p.photo)||f.photo?`<img class="hfa" src="${(p&&p.photo)||f.photo}" alt="" data-lgs="object-fit:cover;padding:0">`:`<div class="hfa">${esc((f.short||f.name||'?').slice(0,1))}</div>`}<small class="hcam">📷</small></span>
     <div class="hfm"><b>${esc(f.name||'')}</b>${f.role?`<small class="hrole">${esc(f.role)}</small>`:''}<div class="hen" dir="ltr">${esc(f.nameEn||'')}</div>
      <div class="hfi">${nat(f.nat)}${f.dob?`<span>🎂 ${esc(f.dob)}</span>`:''}${f.dod?`<span>🕊 ${esc(f.dod)}</span>`:''}</div>
      <div class="hage">${f.dod?(herFem(f)?'رحمها الله':'رحمه الله')+' · '+(herFem(f)?'عمرها ':'عمره ')+ageTxt(g):'العمر '+ageTxt(g)}</div>${f.dod?`<div class="hago">🕊 ${herFem(f)?'توفّيت':'توفّي'} من ${ageTxt(herAge(f.dod))}${(()=>{const n=herNextAnn(f.dod);return n<=30?` · <b>الذكرى ${n===0?'اليوم':'بعد '+n+' يوم'}</b>`:''})()}</div>`:''}
      ${pxBox('f:'+f.id)}<div class="hfd" data-lg-click="159">${p?`<a class="lnk" data-a="person" data-id="${p.id}">👤 صفحته</a> · <span>🪪 ${docs.length} وثيقة${exp.length?' <b class="neg">⚠ '+exp.length+'</b>':''}</span> <button class="btn sec sm" data-lg-click="160" data-x160_0="${p.id}">＋ وثيقة</button>`:`<button class="btn sec sm" data-lg-click="161" data-x161_0="${f.id}">🔗 اربطه بجهة تعامل</button>`}</div></div></article>`};
  return `<div class="hkpi"><div><small>👨‍👩‍👧‍👦 أفراد العائلة</small><b>${F.length}</b><span>${alive} أحياء · ${F.length-alive} رحمهم الله</span></div><div><small>🇯🇴 أردني</small><b>${F.filter(f=>/أردن/.test(f.nat||'')).length}</b><span>حسب الجواز</span></div><div><small>🇵🇸 فلسطيني</small><b>${F.filter(f=>/فلسط/.test(f.nat||'')).length}</b><span>حسب الجواز</span></div><div><small>🪪 الوثائق</small><b>${sum(F.filter(f=>f.pid),f=>S.docs.filter(d=>d.person===f.pid).length)}</b><span>من قسم الوثائق</span></div></div>
   <div class="tool"><button class="btn" data-lg-click="162">＋ فرد</button><span class="mut" data-lgs="font-size:12.5px">الأوراق الشخصية (جواز، هوية…) بتنضاف لكل واحد من «＋ وثيقة»، والبرنامج بينبّهك قبل ما تنتهي.</span><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="163">🖨 بيانات العائلة</button></div>
   ${par.length?`<h4 class="hsec">🌳 الوالدين</h4><div class="hfams par">${par.map(card).join('')}</div>`:''}<h4 class="hsec">👨‍👩‍👧‍👦 الإخوة والأخوات (حسب العمر)</h4><div class="hfams">${kids.map(card).join('')}</div>`}
const famList=()=>famShorts();
A.herDeed=id=>{const d=id?HER().deeds.find(x=>x.id===id):null,holders=[...new Set([...famShorts().filter(n=>n!=='الوالدة'),...HER().deeds.map(x=>x.holder).filter(Boolean)])];
  openForm(d?'✏️ حجة':'📜 حجة جديدة',[{k:'no',l:'الرقم',t:'number'},{k:'title',l:'تفاصيل الحجة',t:'text',req:1,wide:1},{k:'loc',l:'الموقع',t:'list',o:()=>[...new Set(HER().lands.map(x=>x.loc).concat(HER().deeds.map(x=>x.loc)).filter(Boolean))]},{k:'dateTxt',l:'التاريخ',t:'text'},
   {k:'rel',l:'صاحب العلاقة (افصل بـ /)',t:'text'},{k:'holder',l:'موجودة لدى',t:'list',o:()=>holders},{k:'note',l:'ملاحظات',t:'textarea',more:1}],
   d||{no:(Math.max(0,...HER().deeds.map(x=>+x.no||0))+1)},o=>{o.no=num(o.no);if(d)Object.assign(d,o);else HER().deeds.push({id:uid(),...o})});
  if(d)setTimeout(()=>{const f=$('#fft');if(f)f.insertAdjacentHTML('beforeend',`<button class="btn sec sm" type="button" data-lg-click="164" data-x164_0="${d.id}">📎 صورة الحجة</button><button class="btn red sm" type="button" data-lg-click="165" data-x165_0="${d.id}">حذف</button>`)},30)};
A.herFam=id=>{const f=id?HER().fam.find(x=>x.id===id):null;
  openForm(f?'✏️ '+(f.short||f.name):'👤 فرد من العائلة',pxF('f',[{k:'short',l:'الاسم المختصر (بيظهر بالقسمة)',t:'text',req:1},{k:'role',l:'الصفة',t:'select',o:()=>['أب','أم','أخ','أخت','أنا','زوج / زوجة','ابن / بنت','آخر']},{k:'name',l:'الاسم بالعربي حسب الجواز',t:'text',wide:1},{k:'nameEn',l:'الاسم بالإنجليزي حسب الجواز',t:'text',wide:1},
   {k:'nameP',l:'الاسم حسب الهوية الفلسطينية',t:'text',more:1},{k:'nat',l:'جنسية الجواز',t:'select',o:()=>['أردني','فلسطيني','إماراتي','أمريكي','آخر']},{k:'dob',l:'تاريخ الميلاد',t:'date'},{k:'dod',l:'تاريخ الوفاة (إذا متوفى)',t:'date'},{k:'order',l:'الترتيب',t:'number',more:1},
   {k:'pid',l:'مربوط بجهة التعامل',t:'select',o:()=>[{v:'',l:'—'},...S.people.filter(p=>p.kind!=='item').sort(byName).map(p=>({v:p.id,l:p.name}))]},{k:'note',l:'ملاحظات',t:'textarea',more:1}]),
   f||{order:HER().fam.length+1,nat:'أردني'},o=>{o.order=num(o.order);if(f)Object.assign(f,o);else HER().fam.push({id:uid(),...o})});
  if(f)setTimeout(()=>{const x=$('#fft');if(x)x.insertAdjacentHTML('beforeend',`<button class="btn sec sm" type="button" data-lg-click="166" data-x166_0="${f.id}" data-x166_1="${esc(f.short||'')}">📎 مرفقات</button><button class="btn red sm" type="button" data-lg-click="167" data-x167_0="${f.id}">حذف</button>`)},30)};
A.herExtra=id=>{const x=id?HER().extra.find(e=>e.id===id):null;
  openForm(x?'✏️ تفصيل حصة':'📋 تفصيل حصة',[{k:'owner',l:'صاحب الحصة',t:'list',o:famList,req:1},{k:'loc',l:'الموقع',t:'text',req:1},{k:'area',l:'المساحة (م²)',t:'number'},{k:'olive',l:'الزيتون',t:'number'},{k:'partnersTxt',l:'الشركاء (افصل بـ ،)',t:'text'}],
   x?{...x,partnersTxt:(x.partners||[]).join('، ')}:{owner:ST.herP||''},o=>{const r={owner:o.owner,loc:o.loc,area:num(o.area),olive:num(o.olive),partners:(o.partnersTxt||'').split(/[،,]/).map(s=>s.trim()).filter(Boolean)};if(x)Object.assign(x,r);else HER().extra.push({id:uid(),...r})})};
A.herDel=async(k,id)=>{const L=HER()[k],i=L.findIndex(x=>x.id===id);if(i<0)return;if(!(await ask('حذف هالسطر؟',{title:'حذف',ok:'حذف',danger:true})))return;closeM(true);const [row]=L.splice(i,1);save();render();toast('انحذف',()=>{L.splice(i,0,row);save();render()})};
A.herAtt=(t,id,title)=>{UI.res=null;UI.reAtt={t,rid:id,fn:()=>A.herAtt(t,id,title)};dlg(`<div class="dhd"><h3>📎 ${esc(title||'مرفقات')}</h3><button type="button" class="x" data-lg-click="168" aria-label="إغلاق">✕</button></div>${attBoxHTML(t,id)}<div class="dft"><button class="btn sec" type="button" data-lg-click="169">تم</button></div>`)};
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
  return `<div class="hvbar"><div class="hvseg"><button type="button" class="${v==='base'?'on':''}" data-lg-click="170">📜 القسمة الأساسية</button><button type="button" class="${v==='cur'?'on':''}" data-lg-click="171">📍 الوضع الحالي</button></div>
   <span class="mut hvtx">${v==='base'?'زي ما انقسمت أول مرة، قبل أي بيع أو تبديل'+(P?' · حصص '+esc(P)+' الأصلية':''):'صافي اللي بيملكه '+(P?esc(P):'كل واحد')+' هلأ. المباع والمبدّل والمتنازل عنه ظاهر بعلامة مائية'}</span>
   ${v==='cur'&&nd?`<span class="hvwarn">⚠️ ${nd} قطعة حالتها فيها تبديل أو تنازل أو رهن بس ما انحدد لأي حصة. افتح القطعة وحدد «وضعها هلأ» لكل حصة عشان الحالي يطلع دقيق.</span>`:''}</div>`}
{const o=A.repHer;A.repHer=k=>{if(k!=='lands')return o(k);const P=ST.herP||'',cur=herV()==='cur',PT=herPT().filter(x=>!P||x.n===P);
  const L=HER().lands.slice().sort((a,b)=>(a.no||0)-(b.no||0)).filter(l=>!P||herInv(l,P));
  const shC=i=>({l:String(i),f:l=>{const x=herSlots(l).find(y=>y.i===i);if(!x)return '';if(!cur||x.st==='ok')return esc(x.n);
    if(x.st==='sold')return `<s>${esc(x.n)}</s> <b data-lgs="color:#c92a2a">مباعة</b>`;if(x.st==='mort')return `${esc(x.n)} <b data-lgs="color:#d9480f">مرهونة</b>`;if(x.st==='use')return `${esc(x.n)} <b data-lgs="color:#2b8a3e">🌿 انتفاع لـ ${esc(x.to||'؟')}</b>`;if(x.st==='waqf')return `<s>${esc(x.n)}</s> <b data-lgs="color:#5f3dc4">🕌 صدقة جارية</b>`;
    return `<s>${esc(x.n)}</s> ← <b>${esc(x.to||'؟')}</b> <small>(${HER_X[x.st][0].replace(/ (مع|لـ)$/,'')})</small>`}});
  const stC={l:P&&cur?'وضعها عند '+esc(P):'الحالة',f:l=>{if(P&&cur){const w=herWM(l,P);if(!w)return '<b data-lgs="color:#2b8a3e">✓ بيملكها</b>';return `<b data-lgs="color:${{wsold:'#c92a2a',wswap:'#1864ab',wced:'#862e9c',wmort:'#d9480f',wuse:'#2b8a3e',wwaqf:'#5f3dc4'}[w.k]}">${esc(w.t)}</b>`}return esc(l.status||'')}};
  const ttl=(cur?'قسمة الأرض – الوضع الحالي':'قسمة الأرض – القسمة الأساسية')+(P?' – '+P:'');
  const own=P&&cur?L.filter(l=>herSlots(l).some(x=>x.now===P)):L;
  return repWin(ttl,today(),`<p data-lgs="margin:0 0 8px;color:#555">${cur?'صافي الملكية هلأ بعد البيع والتبديل والتنازل. الحصص اللي تغيّرت: الاسم الأصلي مشطوب وجنبه لمين صارت.':'القسمة زي ما انقسمت أول مرة، قبل أي بيع أو تبديل.'}</p>`+
    kp([['عدد القطع',L.length]].concat(P&&cur?[['بيملك منها هلأ',own.length]]:[]).concat([['المساحة الكلية',fmt(sum(L,l=>+l.area||0),0)+' م²'],['الزيتون',fmt(sum(L,l=>+l.olive||0),0)]]).concat(P?[['حصة '+P+' '+(cur?'هلأ':'الأصلية'),fmt((PT[0]||{}).area||0,0)+' م²']]:[]))+
    rt([{l:'م',k:'no'},{l:'الموقع',k:'loc'},{l:'المساحة م²',n:1,f:l=>fmt(+l.area||0,0)},{l:'زيتون',n:1,f:l=>+l.olive||0},{l:'أسراب',n:1,f:l=>+l.rows||0},shC(1),shC(2),shC(3),shC(4),stC],L)+
    '<h3>👥 لكل شخص '+(cur?'(الوضع الحالي)':'(القسمة الأساسية)')+'</h3>'+rt([{l:'الاسم',k:'n'},{l:'الحصص',n:1,k:'cnt'},{l:'المساحة م²',n:1,f:x=>fmt(x.area,0)},{l:'الزيتون',n:1,f:x=>fmt(x.olive,1)}].concat(cur?[{l:'طلعت من إيده',n:1,k:'sold'},{l:'صارت إله',n:1,k:'got'},{l:'مرهونة',n:1,k:'mort'}]:[]),PT))}}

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
  if(!e.assets.length&&!e.heirs.length)return `<section class="panel"><h3>⚖️ التركة والوصية</h3><p class="mut">سجّل الأصول (مين ماسك شو)، ونسبة الوصية، والورثة، وبيتحسب التوزيع والتسويات لحالهم.</p><div class="tool"><button class="btn" data-lg-click="172">＋ أصل</button><button class="btn sec" data-lg-click="173">＋ وارث</button><button class="btn sec" data-lg-click="174">⚙️ الوصية</button></div></section>`;
  const kpi=`<div class="hkpi"><div><small>💰 إجمالي التركة</small><b>${fmt(c.total)} ${C}</b><span>${e.assets.length} أصل</span></div><div><small>📜 الوصية ${+e.willPct||0}%</small><b>${fmt(c.will)}</b><span>لدى ${esc(e.willHolder||'—')} · باقي ${fmt(c.willLeft)}</span></div><div><small>➖ خصومات</small><b>${fmt(c.ded)}</b><span>${e.deductions.map(d=>esc(d.desc)).join('، ')||'—'}</span></div><div><small>⚖️ الباقي للتوزيع</small><b>${fmt(c.dist)}</b><span>${c.units} حصة · الحصة ${fmt(c.unit)}</span></div><div class="hsx"><small>👨 نصيب الذكر</small><b>${fmt(c.unit*2)}</b><span>👩 نصيب الأنثى ${fmt(c.unit)}</span></div></div>`;
  const holders=`<div class="eholders">${c.H.map(x=>{const st=x.now>0.01?`<span class="ebal pos">💼 باقي عنده ${fmt(x.now)}</span>`:x.now<-0.01?`<span class="ebal neg">⬅ إله ${fmt(-x.now)}</span>`:`<span class="ebal ok">✓ مسكّر${Math.abs(x.bal)>0.01?' (بعد التسوية)':''}</span>`;
    return `<article class="eh" data-lgs="--hc:${herColor(x.n)}"><header><span class="hav" data-lgs="--hc:${herColor(x.n)}">${miniPic(x.n,24)}${esc(x.n)}</span>${st}</header>
     <div class="erows">${e.assets.filter(a=>a.holder===x.n).map(a=>`<div class="er" data-lg-click="175" data-x175_0="${a.id}"><span>📥 ${esc(a.desc)}${+a.usd?` <small class="mut">(${fmt(a.usd)} $)</small>`:''}</span><b>${fmt(a.amt)}</b></div>`).join('')}
      ${x.will?`<div class="er neg"><span>📜 الوصية ${+e.willPct}% (بتضل عنده)</span><b>−${fmt(x.will)}</b></div>`:''}${e.deductions.filter(d=>d.by===x.n).map(d=>`<div class="er neg" data-lg-click="176" data-x176_0="${d.id}"><span>➖ ${esc(d.desc)}</span><b>−${fmt(d.amt)}</b></div>`).join('')}
      <div class="er tot"><span>للتوزيع من عنده</span><b>${fmt(x.net)}</b></div></div>
     <div class="epays">${x.pays.map(h=>{const sh=c.share(h),pd=c.paidTo(h.name),rm=r2(sh-pd);return `<div class="ep" data-lg-click="177" data-x177_0="${h.id}">${herPill(h.name,1)}<small>${h.sex==='m'?'👨':'👩'}</small><b>${fmt(sh)}</b>${pd?`<span class="est ${rm<=0.01?'pos':'ewarn'}">${rm<=0.01?'✓ وصلها':'وصل '+fmt(pd)+' · باقي '+fmt(rm)}</span>`:''}</div>`}).join('')||'<span class="mut">ما عليه ورثة</span>'}</div>
     <footer><span>بيدفع للورثة</span><b>${fmt(x.out)}</b></footer></article>`}).join('')}</div>`;
  const trs=c.tr.length?`<section class="panel"><h3>🔄 التسويات بين الماسكين</h3><div class="etr">${c.tr.map(t=>{const d=c.settled(t.from,t.to),rm=r2(t.v-d);return `<div class="et">${herPill(t.from)}<span class="ea">← بيدفع ←</span>${herPill(t.to)}<b>${fmt(t.v)} ${C}</b>${d?`<span class="${rm<=0.01?'pos':'ewarn'}">${rm<=0.01?'✓ انسدّت':'انسدّ '+fmt(d)}</span>`:`<button class="btn sec sm" data-lg-click="178" data-x178_0="${esc(t.from)}" data-x178_1="${esc(t.to)}" data-x178_2="${t.v}">سجّل إنها انسدّت</button>`}</div>`}).join('')}</div></section>`:'';
  const heirs=e.heirs.map(h=>({h,sh:c.share(h),pd:c.paidTo(h.name)}));
  const allPaid=e.heirs.length&&e.heirs.every(h=>c.share(h)-c.paidTo(h.name)<=0.01),allSet=c.tr.every(t=>t.v-c.settled(t.from,t.to)<=0.01);
  const wb=c.will>0.005?`<section class="ewill ${c.willLeft<=0.01?'done':''}"><div class="ewi">📜</div><div class="ewm"><small>الوصية ${+e.willPct||0}% ${c.willLeft<=0.01?'– انصرفت كاملة':'– لسا ما انصرفت'}</small><b>${fmt(c.willLeft)} ${C}</b><span>${c.willLeft>0.01?'موجودة لدى <strong>'+esc(e.willHolder||'—')+'</strong> حتى إنفاذ الوصية':'✓ انصرفت'}${c.willSpent?' · انصرف منها '+fmt(c.willSpent):''}</span></div>
    <div class="ews">${allPaid?'<span class="pos">✅ كل الحصص وصلت أصحابها</span>':'<span class="ewarn">⏳ فيه حصص لسا ما وصلت</span>'}${c.tr.length?(allSet?'<span class="pos">✅ التسويات انسدّت</span>':'<span class="ewarn">⏳ فيه تسويات</span>'):''}</div>
    ${c.willLeft>0.01?`<button class="btn sm" data-lg-click="179" data-x179_0="${esc(e.willHolder||'')}">＋ صرف من الوصية</button>`:''}</section>`:'';
  return kpi+wb+`<div class="tool"><button class="btn" data-lg-click="180">＋ دفعة / تحويل</button><button class="btn sec" data-lg-click="181">＋ أصل</button><button class="btn sec" data-lg-click="182">＋ وارث</button><button class="btn sec" data-lg-click="183">＋ خصم</button><button class="btn sec" data-lg-click="184">⚙️ الوصية والعنوان</button><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="185">🖨 تقرير التوزيع</button></div>
   ${e.title?`<h3 class="hsec">⚖️ ${esc(e.title)}</h3>`:''}${e.willNote?`<div class="note">📜 ${esc(e.willNote)}</div>`:''}
   ${holders}${trs}
   <div class="grid2"><section class="panel"><h3>👥 الورثة (${heirs.length})</h3>${table([{l:'الوارث',f:x=>herPill(x.h.name)+' '+pxTag('h:'+x.h.id)},{l:'',f:x=>x.h.sex==='m'?'👨 ذكر':'👩 أنثى'},{l:'الحصة',n:1,f:x=>fmt(x.sh)},{l:'بيدفعله',f:x=>esc(x.h.payer||'')},{l:'وصله',n:1,f:x=>x.pd?fmt(x.pd):''},{l:'الباقي',n:1,f:x=>{const r=r2(x.sh-x.pd);return `<b class="${r<=0.01?'pos':''}">${r<=0.01?'✓':fmt(r)}</b>`}}],heirs)}</section>
   <section class="panel"><h3>📜 الوصية (${+e.willPct||0}%)</h3><div class="sumlist"><div><span>المبلغ</span><b>${fmt(c.will)} ${C}</b></div><div><span>موجودة لدى</span><b>${esc(e.willHolder||'—')}</b></div><div><span>انصرف منها</span><b>${fmt(c.willSpent)}</b></div><div><span>الباقي لإنفاذ الوصية</span><b class="pos">${fmt(c.willLeft)}</b></div></div>
    <div class="tool" data-lgs="margin:10px 0 0"><button class="btn sec sm" data-lg-click="186" data-x186_0="${esc(e.willHolder||'')}">＋ صرف من الوصية</button></div></section></div>
   <section class="panel"><h3>🧾 سجل الدفعات والتحويلات (${e.payments.length})</h3>${e.payments.length?table([{l:'التاريخ',f:p=>esc(p.date||'')},{l:'النوع',f:p=>({share:'💸 حصة وارث',settle:'🔄 تسوية',will:'📜 من الوصية',other:'📝 أخرى'})[p.type]||''},{l:'من',f:p=>herPill(p.from,1)},{l:'إلى',f:p=>herPill(p.to,1)},{l:'المبلغ',n:1,f:p=>fmt(p.amt)+' '+esc(p.cur||C)},{l:'ملاحظة',f:p=>`<span class="mut">${esc(p.note||'')}</span>`},{l:'',f:p=>`<button class="btn sec sm" data-lg-click="187" data-x187_0="${p.id}">تعديل</button>`}],e.payments.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))):'<span class="mut">ما فيه دفعات مسجّلة.</span>'}</section>
   <section class="panel"><h3>📎 ملفات الوصية</h3><div class="mut" data-lgs="font-size:12.5px">الفتوى، تسجيلات صوتية، صور الأوراق، أي ملف يخص الوصية. كلها مشفّرة.</div>${attBoxHTML('herEstate','estate')}</section>
   ${e.notes?`<section class="panel"><h3>📝 ملاحظات</h3><div data-lgs="white-space:pre-line;line-height:1.9">${esc(e.notes)}</div></section>`:''}`}
const estHolders=()=>[...new Set(EST().assets.map(a=>a.holder).concat(EST().heirs.map(h=>h.payer)).concat(famShorts()).filter(Boolean))];
A.estSet=()=>{const e=EST();openForm('⚙️ التركة والوصية',[{k:'title',l:'العنوان',t:'text',wide:1},{k:'willPct',l:'نسبة الوصية %',t:'number'},{k:'willHolder',l:'الوصية موجودة لدى',t:'list',o:estHolders},{k:'willNote',l:'تفاصيل الوصية / الفتوى',t:'textarea',wide:1},{k:'notes',l:'ملاحظات',t:'textarea',wide:1}],{...e},o=>{e.title=o.title;e.willPct=num(o.willPct);e.willHolder=o.willHolder;e.willNote=o.willNote;e.notes=o.notes})};
A.estAsset=id=>{const e=EST(),a=id?e.assets.find(x=>x.id===id):null;openForm(a?'✏️ أصل':'💰 أصل من التركة',[{k:'holder',l:'موجود لدى / مين ماسكه',t:'list',o:estHolders,req:1},{k:'desc',l:'البيان',t:'text',req:1,wide:1},{k:'amt',l:'المبلغ (دينار)',t:'number',req:1},{k:'usd',l:'بالدولار (إذا كان)',t:'number'}],a||{},o=>{o.amt=num(o.amt);o.usd=num(o.usd);if(a)Object.assign(a,o);else e.assets.push({id:uid(),...o})});if(a)estDelBtn('assets',a.id)};
A.estDed=id=>{const e=EST(),d=id?e.deductions.find(x=>x.id===id):null;openForm(d?'✏️ خصم':'➖ خصم من التركة',[{k:'desc',l:'البيان',t:'text',req:1,wide:1},{k:'amt',l:'المبلغ',t:'number',req:1},{k:'by',l:'دفعه مين',t:'list',o:estHolders}],d||{},o=>{o.amt=num(o.amt);if(d)Object.assign(d,o);else e.deductions.push({id:uid(),...o})});if(d)estDelBtn('deductions',d.id)};
A.estHeir=id=>{const e=EST(),h=id?e.heirs.find(x=>x.id===id):null;openForm(h?'✏️ وارث':'👤 وارث',pxF('h',[{k:'name',l:'الاسم',t:'list',o:famShorts,req:1},{k:'sex',l:'',t:'select',o:()=>[{v:'m',l:'👨 ذكر (حصتين)'},{v:'f',l:'👩 أنثى (حصة)'}]},{k:'payer',l:'بيدفعله مين',t:'list',o:estHolders}]),h||{sex:'m'},o=>{if(h)Object.assign(h,o);else e.heirs.push({id:uid(),...o})});if(h)estDelBtn('heirs',h.id)};
A.estPay=async(pre,id)=>{const e=EST(),p=id?e.payments.find(x=>x.id===id):null,v=p||Object.assign({date:today(),type:'share',cur:'JOD'},pre||{});
  openForm(p?'✏️ دفعة':'💸 دفعة / تحويل',[{k:'type',l:'النوع',t:'select',o:()=>[{v:'share',l:'💸 حصة لوارث'},{v:'settle',l:'🔄 تسوية بين الماسكين'},{v:'will',l:'📜 صرف من الوصية'},{v:'other',l:'📝 أخرى'}]},{k:'date',l:'التاريخ',t:'date'},{k:'from',l:'من',t:'list',o:estHolders},{k:'to',l:'إلى',t:'list',o:()=>[...new Set(estHolders().concat(e.heirs.map(h=>h.name)))]},{k:'amt',l:'المبلغ',t:'number',req:1},{k:'cur',l:'العملة',t:'select',o:()=>cfgS().currencies},{k:'note',l:'ملاحظة',t:'text',wide:1}],v,o=>{o.amt=num(o.amt);if(p)Object.assign(p,o);else e.payments.push({id:uid(),...o})});if(p)estDelBtn('payments',p.id)};
function estDelBtn(k,id){setTimeout(()=>{const f=$('#fft');if(f)f.insertAdjacentHTML('beforeend',`<button class="btn red sm" type="button" data-lg-click="188" data-x188_0="${k}" data-x188_1="${id}">حذف</button>`)},30)}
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
function node(x,seen){if(seen.has(x.id))return'';seen.add(x.id);const S=sps(x).filter(s=>!seen.has(s.id));S.forEach(s=>seen.add(s.id));const K=[];kids(x).forEach(k=>K.includes(k)||K.push(k));S.forEach(s=>kids(s).forEach(k=>K.includes(k)||K.push(k)));
 const b=p=>'<button class="b '+(p.g==='f'?'f':'')+' '+(p.dod?'d':'')+'" data-lg-click="189" data-x189_0="'+p.id+'">'+av(p,44)+'<b>'+(p.dod?'🕊 ':'')+es(p.name)+'</b><small>'+es(yrs(p))+'</small></button>';
 return '<li><div class="cp">'+b(x)+S.map(s=>'💍'+b(s)).join('')+'</div>'+(K.length?'<ul>'+K.map(k=>node(k,seen)).join('')+'</ul>':'')+'</li>'}
const cc=x=>'<div class="c '+(x.g==='f'?'f':'')+' '+(x.dod?'d':'')+'" data-lg-click="190" data-x190_0="'+x.id+'">'+av(x,48)+'<div><b>'+(x.dod?'🕊 ':'')+es(x.full||x.name)+'</b><small>'+es(yrs(x))+'</small></div></div>';
function draw(){const r=P(D.root)||D.p[0],L=D.p.filter(x=>!q||(x.name+' '+x.full).includes(q));
 $('#app').innerHTML='<h1>🌳 شجرة عائلة '+es(D.fam)+'</h1><div class="mut">'+D.p.length+' فرد · '+D.p.filter(x=>!x.dod).length+' أحياء · تحديث '+es(D.at)+'</div><div class="tabs"><button class="'+(tab==='tree'?'on':'')+'" data-lg-click="191">🌲 الشجرة</button><button class="'+(tab==='ppl'?'on':'')+'" data-lg-click="192">👥 الأفراد</button></div>'+
 (tab==='tree'?'<div class="tw"><div class="t"><ul>'+node(r,new Set())+'</ul></div></div>':'<input placeholder="🔍 بحث بالاسم" value="'+es(q)+'" data-lg-input="193"><div class="grid">'+L.map(cc).join('')+'</div>')}
function card(id){const x=P(id),n=a=>a.map(o=>'<a href="#" data-lg-click="194" data-x194_0="'+o.id+'">'+es(o.name)+'</a>').join('، ')||'—';const d=document.createElement('div');d.className='dlg';d.onclick=e=>{if(e.target===d)d.remove()};
 d.innerHTML='<div><div data-lgs="text-align:center">'+av(x,96).replace('class="av"','class="av" data-lgs="margin:auto;width:96px;height:96px"')+'<h2 data-lgs="margin:6px 0 0">'+(x.dod?'🕊 ':'')+es(x.full||x.name)+'</h2><div class="mut">'+es(yrs(x))+(x.burial?' · '+es(x.burial):'')+'</div></div><p><b>الأب والأم:</b> '+n([P(x.fa),P(x.mo)].filter(Boolean))+'<br><b>الزوج/ة:</b> '+n(sps(x))+'<br><b>الأبناء:</b> '+n(kids(x))+'</p>'+(x.note?'<p>'+es(x.note)+'</p>':'')+'<button class="btn" data-lg-click="195" data-lgs="width:100%">إغلاق</button></div>';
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
const mtCardH=x=>{const a=mtAge(x);return `<article class="mtc ${x.g}" tabindex="0" data-lg-keydown="196" data-x196_0="${x.id}" data-lg-click="197" data-x197_0="${x.id}">${mtAv(x,54)}<div class="mtb"><b>${esc(x.name)}</b><div class="mtm">${x.kin?`<span class="pill">${esc(x.kin)}</span>`:''}${x.fam?`<span>👨‍👩‍👧 ${esc(x.fam)}</span>`:''}${x.cause?`<span>${esc(x.cause)}</span>`:''}</div><div class="mtm"><span>👶 <bdi>${esc(mtDob(x)||'؟')}</bdi></span><span>🕊 <bdi>${esc(x.dod||'؟')}</bdi></span>${x.pod?`<span>📍 ${esc(x.pod)}</span>`:''}</div><small class="mut"><bdi>${mtNo(x)}</bdi></small> ${pxTag('m:'+x.id)}</div><div class="mta"><b>${a==null?'؟':a}</b><small>سنة</small></div>${mtBtns(x)}</article>`};
const mtBtns=x=>`<div class="mtx"><button class="btn sec sm" aria-label="تعديل" data-lg-click="198" data-x198_0="${x.id}">✏️</button><button class="btn red sm" aria-label="حذف" data-lg-click="199" data-x199_0="${x.id}">🗑</button></div>`;
function mtTable(L){const u=mtUI(),C=[['','م',(x,i)=>i+1],['','الرقم',x=>`<bdi>${mtNo(x)}</bdi>`],['name','الاسم',x=>`<span class="mtnm">${mtAv(x,44)}<b>${esc(x.name)}${(t=>t&&'<br>'+t)(pxTag('m:'+x.id))}</b></span>`],['','الجنس',x=>x.g==='f'?'أنثى':'ذكر'],['kin','الصلة',x=>esc(x.kin||'')],['fam','العائلة',x=>esc(x.fam||'')],['dob','👶 الميلاد',x=>`<bdi>${esc(mtDob(x))}</bdi>`],['dod','🕊 الوفاة',x=>`<bdi>${esc(x.dod||'')}</bdi>`],['age','⏳ العمر',x=>mtAge(x)??'؟'],['pod','مكان الوفاة',x=>esc(x.pod||'')],['cause','السبب',x=>esc(x.cause||'')]];
  return `<div class="tw mttb"><table><thead><tr>${C.map(([k,l])=>k?`<th><button type="button" data-lg-click="200" data-x200_0="${k}">${l}${u.s===k?(u.d>0?' ▲':' ▼'):''}</button></th>`:`<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>${L.map((x,i)=>`<tr data-lg-click="201" data-x201_0="${x.id}" data-lgs="cursor:pointer">${C.map(([k,l,f])=>`<td data-l="${l}">${f(x,i)}</td>`).join('')}<td data-l="">${mtBtns(x)}</td></tr>`).join('')}</tbody></table></div>`}
function mtBody(L){const v=mtUI().v;
  if(v==='table')return mtTable(L);
  if(v==='photo')return `<div class="mtalb">${L.map(x=>`<button type="button" class="${x.g}" data-lg-click="202" data-x202_0="${x.id}">${mtAv(x,104)}<b>${esc(x.name)}</b><small>${esc(x.dod?x.dod.slice(0,4):'')}${mtAge(x)!=null?' · '+mtAge(x)+' سنة':''}</small></button>`).join('')}</div>`;
  const cards=a=>`<div class="mtlist">${a.map(mtCardH).join('')}</div>`;
  if(v==='cards')return cards(L);
  const key=x=>v==='year'?(x.dod||'').slice(0,4):v==='fam'?(x.fam||''):(()=>{const a=mtAge(x);return a==null?'':String(MT_BANDS.findIndex(b=>a>=b[1]&&a<=b[2]))})(),G=new Map();
  L.forEach(x=>{const k=key(x);if(!G.has(k))G.set(k,[]);G.get(k).push(x)});
  const ks=[...G.keys()].sort((a,b)=>!a-!b||(v==='year'?b.localeCompare(a):v==='age'?b-a:G.get(b).length-G.get(a).length||a.localeCompare(b,'ar')));
  return ks.map(k=>{const a=G.get(k),s=mtStat(a);return `<details class="mtg" open><summary><b>${esc(!k?'غير معروف':v==='age'?MT_BANDS[+k][0]+' سنة':k)}</b><span>${a.length} · ذكور ${s.m} · إناث ${s.f}${s.avg!=null&&v!=='age'?' · متوسط العمر '+s.avg:''}</span></summary>${cards(a)}</details>`}).join('')}
function mtBar(){const u=mtUI();return `<div class="mtbar" role="toolbar"><div class="mtseg" role="group" aria-label="طريقة العرض">${MT_VIEW.map(([k,ic,l])=>`<button type="button" class="${u.v===k?'on':''}" aria-pressed="${u.v===k}" data-lg-click="203" data-x203_0="${k}">${ic} ${l}</button>`).join('')}</div>
  <div class="mtseg srt" role="group" aria-label="الفرز"><span>الفرز:</span>${MT_SORT.map(([k,l])=>`<button type="button" class="${u.s===k?'on':''}" aria-pressed="${u.s===k}" data-lg-click="204" data-x204_0="${k}">${l}${u.s===k?(u.d>0?' ▲':' ▼'):''}</button>`).join('')}</div></div>`}
function mtList(){const q=mtN(ST.mtQ),f=ST.mtF||{};return MT().filter(x=>(!q||mtN([x.name,x.fam,x.nick,x.kin,x.cause,x.pob,x.pod,mtNo(x)].join(' ')).includes(q))&&(!f.g||x.g===f.g)&&(!f.y||(x.dod||'').slice(0,4)===f.y)&&(!f.fam||x.fam===f.fam)&&(!f.cause||x.cause===f.cause)&&(!f.b||(()=>{const a=mtAge(x);return f.b==='?'?a==null:a!=null&&a>=MT_BANDS[+f.b][1]&&a<=MT_BANDS[+f.b][2]})())&&(!f.miss||mtMiss(x).length)).sort(mtCmp())}
function mtStat(L){const ag=L.map(mtAge).filter(a=>a!=null),grp=k=>{const o={};L.forEach(x=>{const v=k(x);if(v)o[v]=(o[v]||0)+1});return o};
  return{n:L.length,m:L.filter(x=>x.g!=='f').length,f:L.filter(x=>x.g==='f').length,avg:ag.length?Math.round(sum(ag,a=>a)/ag.length):null,max:ag.length?Math.max(...ag):null,min:ag.length?Math.min(...ag):null,agn:ag.length,
   bands:MT_BANDS.map(b=>ag.filter(a=>a>=b[1]&&a<=b[2]).length),yrs:grp(x=>(x.dod||'').slice(0,4)),fam:grp(x=>x.fam),cause:grp(x=>x.cause)}}
A.mtF=(k,v)=>{const f=ST.mtF=ST.mtF||{};f[k]=f[k]===v?'':v;render()};
R.mort=()=>{const L=mtList(),s=mtStat(L),f=ST.mtF||{},all=MT(),act=Object.keys(f).some(k=>f[k])||ST.mtQ,ty=today().slice(0,4);
  const bars=(k,rows)=>{const mx=Math.max(1,...rows.map(r=>r[2]));return `<div class="mtbars">${rows.map(([v,l,n])=>`<button type="button" class="${f[k]===v?'on':''}" data-lg-click="205" data-x205_0="${k}" data-v="${esc(v)}"><span>${esc(l)}</span><i><em data-lgs="width:${n/mx*100}%"></em></i><b>${n}</b></button>`).join('')||'<span class="mut">—</span>'}</div>`};
  const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>[k,k,v]);
  const yr=Object.entries(s.yrs).sort((a,b)=>b[0]-a[0]).map(([k,v])=>[k,k,v]),unk=s.n-s.agn;
  const kpi=(l,v,sub,on)=>`<button type="button" class="mtk ${on?'on':''}" ${l[1]?`data-lg-click="206" data-x206_0="${l[1]}"`:''}><small>${l[0]}</small><b>${v}</b><span>${sub||''}</span></button>`;
  const head=`<section class="mthd"><div class="mtt"><b>🕊 رحمهم الله</b><span>إنّا لله وإنّا إليه راجعون</span></div><div class="mtks">
   ${kpi(['عدد الوفيات'],s.n,act?'حسب الفلتر':'الكل')}${kpi(['ذكور',"A.mtF('g','m')"],s.m,s.n?Math.round(s.m/s.n*100)+'%':'',f.g==='m')}${kpi(['إناث',"A.mtF('g','f')"],s.f,s.n?Math.round(s.f/s.n*100)+'%':'',f.g==='f')}
   ${kpi(['متوسط العمر'],s.avg==null?'—':s.avg,s.agn?'من '+s.agn+' عمرهم معروف':'')}${kpi(['الأكبر / الأصغر'],s.max==null?'—':s.max+' / '+s.min,'سنة')}${kpi(['هالسنة',`A.mtF('y','${ty}')`],all.filter(x=>(x.dod||'').slice(0,4)===ty).length,ty,f.y===ty)}</div></section>`;
  const st=all.length?`<details class="panel mtst" ${ST.mtSt===0?'':'open'} data-lg-toggle="207"><summary><b>📊 الإحصائية</b> <span class="mut">اضغط على أي سطر ليصير فلتر</span></summary><div class="mtgr">
   <div><h4>الأعمار</h4>${bars('b',[...MT_BANDS.map((b,i)=>[String(i),b[0],s.bands[i]]),...(unk?[['?','غير معروف',unk]]:[])])}</div><div><h4>السنوات</h4>${bars('y',yr)}</div><div><h4>العائلات</h4>${bars('fam',top(s.fam,8))}</div><div><h4>سبب الوفاة</h4>${bars('cause',top(s.cause,8))}</div></div></details>`:'';
  const tool=`<div class="tool"><button class="btn" data-lg-click="208">＋ إضافة وفاة</button><button class="btn sec" data-lg-click="209">＋ عدة وفيات</button><button class="btn sec" data-lg-click="210">⬆ استيراد إكسل</button><input id="mtq" placeholder="🔍 بحث بالاسم، العائلة، الرقم…" value="${esc(ST.mtQ||'')}" data-lg-input="211" data-lgs="max-width:260px">
   ${act?`<button class="btn sec sm" data-lg-click="212">✕ إلغاء الفلتر</button>`:''}<button class="btn sec sm" data-lg-click="213">${f.miss?'✓ ':''}⚠️ ناقص (${all.filter(x=>mtMiss(x).length).length})</button><span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="214">🖨 تقرير</button><button class="btn sec sm" data-lg-click="215">⬇ إكسل</button></div>`;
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
{const of=openForm;openForm=function(t,F,row,fn){of(t,F,row,fn);if(F.after)F.after(row||{})}}
function mtPhBox(row){UI.mtPh=row.photo||'';const g=$('#lgmodal .fgrid');if(!g)return;const w=document.createElement('div');w.className='fw mtpb';w.id='mtpb';g.prepend(w);mtPhDraw();const m=$('#lgmodal .mod>div');
  m.addEventListener('paste',e=>{const f=[...((e.clipboardData||{}).items||[])].filter(i=>i.kind==='file'&&/^image\//.test(i.type)).map(i=>i.getAsFile())[0];if(f){e.preventDefault();mtPhFile(f)}});
  m.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});m.addEventListener('drop',e=>{const f=[...e.dataTransfer.files].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();mtPhFile(f)}})}
function mtPhDraw(){const w=$('#mtpb');if(!w)return;const n=$('#f_g');w.innerHTML=`${UI.mtPh?`<img class="mtav" src="${UI.mtPh}" alt="الصورة" data-lgs="width:84px;height:84px">`:`<span class="mtav no" data-lgs="width:84px;height:84px;font-size:16px">${n&&n.value==='f'?'رحمها':'رحمه'}<br>الله</span>`}<div><label>📷 الصورة</label><div class="mtpbb"><button type="button" class="btn sec sm" data-lg-click="216">🖼 من الجهاز</button><button type="button" class="btn sec sm" data-lg-click="217">📋 لصق</button>${UI.mtPh?`<button type="button" class="btn sec sm" data-lg-click="218">🗑 شيل الصورة</button>`:''}</div><small class="mut">أو انسخ الصورة واضغط Ctrl + V، أو اسحبها لهون.</small></div>`}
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
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="219"><div role="dialog" aria-modal="true" data-lgs="max-width:620px"><div class="dhd"><h3>🕊 ${mtTitle(x)}</h3><button type="button" class="x" data-lg-click="220" aria-label="إغلاق">✕</button></div>
   <div class="mtph"><span data-lg-click="221" data-x221_0="${id}" data-lgs="cursor:pointer" title="تغيير الصورة">${mtAv(x,92)}</span><div><h2>${esc(x.name)}</h2><div class="mut">${ago}</div>${pxBox('m:'+x.id)}${(c=>c?`<div data-lgs="margin-top:6px"><a class="lnk" data-lg-click="222" data-x222_0="${c.id}">🆔 ملفه بالسجل #${c.no} ←</a></div>`:'')(S.regOn&&rgByKey('m:'+x.id))}<button class="btn sec sm" data-lg-click="223" data-x223_0="${id}">📷 صورة</button></div></div>
   <div class="cinfo">${I.map(i=>`<div><small>${i[0]}</small><b>${i[2]?'<bdi>'+esc(i[1])+'</bdi>':esc(i[1])}</b></div>`).join('')}</div>${x.note?`<div class="note">${esc(x.note)}</div>`:''}${/^https?:/.test(x.link||'')?`<p><a href="${esc(x.link)}" target="_blank" rel="noopener">🔗 الخبر / النعي</a></p>`:''}
   ${attBoxHTML('mort',id)}<div class="dft"><button class="btn" data-lg-click="224" data-x224_0="${id}">✏️ تعديل</button><button class="btn sec" data-lg-click="225" data-x225_0="${id}">🔎 دوّر بجوجل</button><button class="btn sec" data-lg-click="226" data-x226_0="${id}">🌐 عبّي من خبر</button><button class="btn sec" data-lg-click="227" data-x227_0="${id}">🖨 بطاقة</button><span class="sp"></span><button class="btn red" data-lg-click="228" data-x228_0="${id}">حذف</button></div></div></div>`;UI.fd=false};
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
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="229"><div role="dialog" aria-modal="true" data-lgs="max-width:1000px"><div class="dhd"><h3>⬆ مراجعة قبل الحفظ (${p.L.length} اسم)</h3><button type="button" class="x" data-lg-click="230" aria-label="إغلاق">✕</button></div>
   ${p.k>=0?`<div class="note">⚠️ <b>بملفك البيانات نازلة سطر عن الأسماء</b> عند ${p.shiftN} اسم، فصلّحناها: كل اسم أخذ بيانات السطر اللي تحته. <button class="btn sec sm" data-lg-click="231">اعرضها زي ما هي بالملف</button></div>`:ns?`<div class="note">زي ما هي بالملف بدون تصليح. <button class="btn sec sm" data-lg-click="232">رجّع التصليح</button></div>`:''}
   ${p.dup.length?`<div class="note">اسم مكرر بنفس تاريخ الوفاة، اندمج مرة وحدة: ${p.dup.map(esc).join('، ')}</div>`:''}
   <div class="tw" data-lgs="max-height:52vh;overflow:auto"><table><thead><tr>${['✓','الاسم','الجنس','العائلة','الميلاد','الوفاة','العمر','مكان الوفاة','السبب'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${UI.mtP.map((x,j)=>`<tr><td data-l="استيراد"><input type="checkbox" data-lgs="width:auto" ${x.ok?'checked':''} data-lg-change="233" data-x233_0="${j}"></td><td data-l="الاسم"><b>${esc(x.name)}</b>${x.was?' <span class="pill">موجود</span>':''}</td><td data-l="الجنس"><select data-lg-change="234" data-x234_0="${j}" data-lgs="min-width:80px"><option value="m" ${x.g==='m'?'selected':''}>ذكر</option><option value="f" ${x.g==='f'?'selected':''}>أنثى</option></select></td><td data-l="العائلة">${esc(x.fam)}</td><td data-l="الميلاد">${esc(mtDob(x))}</td><td data-l="الوفاة">${esc(x.dod)}</td><td data-l="العمر">${mtAge(x)??'؟'}</td><td data-l="مكان الوفاة">${esc(x.pod)}</td><td data-l="السبب">${esc(x.cause)}</td></tr>`).join('')}</tbody></table></div>
   <div class="dft"><button class="btn" data-lg-click="235">✓ استورد المعلّم</button><button class="btn sec" data-lg-click="236">إلغاء</button></div></div></div>`;UI.fd=false};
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
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="237"><div role="dialog" aria-modal="true" data-lgs="max-width:720px"><div class="dhd"><h3>🌐 عبّي من خبر أو نعي: ${esc(x.name)}</h3><button type="button" class="x" data-lg-click="238" aria-label="إغلاق">✕</button></div>
   <ol class="wbst"><li>بصفحة الخبر: ظلّل النص وانسخه، وارجع الصقه هون.</li><li>للصورة: كبسة يمين عليها (أو كبسة مطوّلة بالجوال) ← <b>نسخ الصورة</b>، وارجع الصقها هون كمان.</li><li>راجع وعلّم الصح، واضغط حفظ.</li></ol>
   <div class="tool"><button class="btn" type="button" data-lg-click="239">📋 الصق المنسوخ</button><button class="btn sec" type="button" data-lg-click="240">🖼 صورة من الجهاز</button></div>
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
   ${w.rows.length?`<div class="wbt">${w.rows.map((r,i)=>`<label class="wbrw"><input type="checkbox" ${r.on?'checked':''} data-lg-change="241" data-x241_0="${i}"><span><b>${r.l}</b><small class="mut">عندك: ${esc(r.cur||'فاضي')}</small></span><input id="wb_${r.k}" type="${r.ty}" value="${esc(r.v)}" aria-label="${r.l}" data-lg-input="242" data-x242_0="${i}"></label>`).join('')}</div>`:w.text?'<div class="mut" data-lgs="margin:10px 0">ما لقينا بالنص تاريخ أو عمر جديد. ممكن الخبر صورة، فاكتبها من «✏️ تعديل».</div>':''}
   ${w.imgs.length?`<h4 data-lgs="margin:12px 0 6px">🖼 اختار الصورة</h4><div class="wbim">${w.imgs.map((u,i)=>`<button type="button" class="${w.sel===i?'on':''}" data-lg-click="243" data-x243_0="${i}" data-x243_1="${i}"><img src="${u}" alt="صورة ${i+1}"></button>`).join('')}</div>`:''}
   ${w.miss?`<div class="mut" data-lgs="font-size:12.5px">في ${w.miss} صورة الموقع ما بيسمح ناخذها لحالها. انسخ الصورة نفسها والصقها.</div>`:''}
   ${w.rows.length||w.imgs.length?`<div class="dft"><button class="btn" type="button" data-lg-click="244">✓ احفظ المعلّم${w.sel>=0?' والصورة':''}</button><button class="btn sec" type="button" data-lg-click="245">إلغاء</button></div>`:''}`}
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
  $('#lgmodal').innerHTML=`<div class="mod" data-lg-click="246"><div role="dialog" aria-modal="true" data-lgs="max-width:720px"><div class="dhd"><h3>🪪 قراءة جواز أو هوية${p?': '+esc(p.name):''}</h3><button type="button" class="x" data-lg-click="247" aria-label="إغلاق">✕</button></div>
   <div class="note">صوّر صفحة الجواز كاملة، وخلّي السطرين اللي تحت (<bdi>&lt;&lt;&lt;</bdi>) واضحين. للهوية: صوّر الجهة اللي عليها <bdi>&lt;&lt;&lt;</bdi> إذا موجودة. القراءة بتصير على جهازك.</div>
   <div class="tool">${isTouch()?`<button class="btn" type="button" data-lg-click="248">📷 تصوير</button>`:''}<button class="btn" type="button" data-lg-click="249">🖼 اختار صورة أو PDF</button></div>
   ${at.length?`<div class="mut" data-lgs="margin:8px 0 4px">أو من المرفقات الموجودة:</div><div class="tool">${at.map(a=>`<button class="btn sec sm" type="button" data-lg-click="250" data-x250_0="${a.id}">${a.thumb?`<img class="athumb" src="${a.thumb}" alt="">`:attIcon(a)} ${esc(a.name)}</button>`).join('')}</div>`:''}
   <div id="idr" aria-live="polite"></div></div></div>`;UI.fd=false};
A.idPick=cam=>{const i=document.createElement('input');i.type='file';i.accept=cam?'image/*':'image/*,application/pdf';if(cam)i.capture='environment';i.onchange=()=>i.files[0]&&idRun(i.files[0],true);i.click()};
A.idAtt=async id=>{const a=(S.atts||[]).find(x=>x.id===id),o=$('#idr'),u=UI.idr;if(!a||!o)return;o.textContent='جاري فتح المرفق…';try{const b=await dbxGetBin(a.path),pl=await LGPASS(b.slice(12));if(UI.idr===u)idRun(new File([pl],a.name,{type:a.type}),false)}catch(e){o.textContent='ما قدرنا نفتح المرفق. تأكد من الإنترنت.'}};
async function idRun(f,isNew){const u=UI.idr;if(!u||!$('#idr'))return;u.file=isNew?f:null;u.run=(u.run||0)+1;const run=u.run,live=()=>UI.idr===u&&u.run===run&&!!$('#idr'),say=t=>{if(live())$('#idr').innerHTML='<p class="mut">⏳ '+t+'</p>'};
  try{say('جاري فتح الصورة…');const c=await idCanvas(f),r=await idOcr(c,say,live);if(!live()||!r)return;u.run++;u.r=r;u.rows=idRows(person(u.pid),r);idDraw()}
  catch(e){console.warn(e);if(live())$('#idr').innerHTML='<p class="neg">ما قدرنا نقرأ. تأكد من الإنترنت (القارئ بيتحمّل أول مرة) ومن إن الملف صورة أو PDF مش مقفول.</p>'}}
function idDraw(){const u=UI.idr,r=u.r,o=$('#idr');if(!o)return;UI.fd=true;
  o.innerHTML=`<div class="note"${r.low||!r.ok?' data-lgs="background:var(--warn-bg);border-color:var(--warn-line)"':''}>${r.low?(u.rows.length?'⚠️ ما لقينا أسطر <bdi>&lt;&lt;&lt;</bdi>، فهذا تخمين من النص. علّم الصح بس.':'⚠️ ما قدرنا نقرأ معلومات. جرّب صورة أوضح ومستقيمة وبدون لمعة.'):r.ok?'✓ انقرأت أسطر الوثيقة وأرقام التحقق طابقت. راجع الأسماء.':'⚠️ التواريخ طابقت، بس رقم الوثيقة مش مؤكد. راجعه قبل ما تعلّمه.'}${r.exp&&r.exp<today()?'<br><b class="neg">الوثيقة منتهية.</b>':''}</div>
   ${u.rows.length?`<div class="wbt">${u.rows.map((x,i)=>`<label class="wbrw"><input type="checkbox" ${x.on?'checked':''} data-lg-change="251" data-x251_0="${i}"><span><b>${x.l}</b>${x.cur?`<small class="mut">عندك: ${esc(x.cur)}</small>`:''}</span><input id="id_${x.k}" type="${x.ty}" value="${esc(x.v)}" aria-label="${x.l}" data-lg-input="252" data-x252_0="${i}"></label>`).join('')}</div>
   <label data-lgs="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="id_doc" ${u.rows.some(x=>x.k==='d_num'&&x.on)?'checked':''} data-lgs="width:20px;min-height:0"> سجّلها بالوثائق: ${r.kind==='P'?'جواز سفر':'هوية'} (مع تنبيه الانتهاء)</label>
   ${u.file?`<label data-lgs="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="id_att" ${MODE==='dbx'?'checked':'disabled'} data-lgs="width:20px;min-height:0"> احفظ الصورة مشفّرة مع المرفقات</label>`:''}
   <div class="dft"><button class="btn" type="button" data-lg-click="253">✓ احفظ المعلّم</button><button class="btn sec" type="button" data-lg-click="254">إلغاء</button></div>`:''}`}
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
  dlg(`<div class="dhd"><h3>⚠️ الاسم موجود عندك</h3><button type="button" class="x" data-lg-click="255" aria-label="إغلاق">✕</button></div><p class="dmsg">عم تسجّل «${esc(name)}». هل هو واحد من هدول؟</p><div class="pxl">${M.map((m,i)=>`<div class="pxr"><div><b>${esc(m.r.nm)}${m.r.raw.no&&m.r.s!=='m'?` <span class="pno">#${esc(m.r.raw.no)}</span>`:''}</b><small class="${PX_T[m.lv][1]}">${PX_T[m.lv][0]}</small><small class="mut">موجود بـ: ${pxSec(m.g)}${m.r.dob?' · ميلاد <bdi>'+esc(m.r.dob)+'</bdi>':''}</small></div><button type="button" class="btn sm" data-lg-click="256" data-x256_0="${i}">✓ هو نفسه</button></div>`).join('')}</div><div class="dft"><button type="button" class="btn sec" data-lg-click="257">إلغاء</button><button type="button" class="btn sec" data-lg-click="258">👤 شخص ثاني، كمّل التسجيل</button></div>`)})}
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
  return `<span class="pxt">${own?'<b class="neg" title="نفس الاسم مسجّل مرة ثانية بهالقسم">⚠️ مكرر هون</b>':''}${L.length?'<small>🔁 '+(links?'موجود كمان بـ':'كمان بـ')+':</small>'+L.map(x=>links?`<button type="button" class="pill" data-lg-click="259" data-x259_0="${esc(pxKey(x.r)).replace(/'/g,'')}" title="${x.sure?'مربوط':'بنفس الاسم'}">${PX_L[x.r.s]}${x.sure?'':' ؟'}</button>`:`<i title="${x.sure?'مربوط':'بنفس الاسم'}">${PX_L[x.r.s]}${x.sure?'':' ؟'}</i>`).join(''):''}</span>`}
const pxBox=key=>{const t=pxTag(key,1),c=S.regOn&&rgByKey(key),n=c?`<button type="button" class="pill pxn" data-lg-click="260" data-x260_0="${c.id}" title="افتح ملفه">🆔 ملف #${c.no}</button> `:'';return t||n?`<div class="pxb"><span class="pxt">${n}</span>${t}</div>`:''};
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
R.will=()=>{if(!wlOpen())return `<section class="panel hlock"><div class="hli">📜🔒</div><h3>الوصية مقفولة</h3><div class="mut" data-lgs="font-size:13px;line-height:1.8">افتحها بالرمز السري (نفس رمز المحل) أو باسورد البرنامج أو بالبصمة / الوجه، وبتضل مفتوحة وانت متنقّل لحد ما تقفلها بزر «🔒 قفل» أو ينقفل البرنامج.</div><input type="password" id="wl_pw" data-lgs="margin-top:12px" placeholder="الرمز السري أو باسورد البرنامج" data-lg-keydown="261" aria-label="الباسورد" autocomplete="current-password"><div class="err" id="wl_err"></div><button class="btn full" data-lg-click="262">فتح</button></section>`;
  const w=WL(),C=wlCheck(),T=WL_TABS.some(x=>x[0]===ST.wlTab)?ST.wlTab:'sum',cnt={heirs:w.heirs.length,assets:w.assets.length,conds:w.conds.length,docs:w.vers.length};
  return `<section class="mmhd"><div><b>📜 وصيتي</b><span>${w.heirs.length} وارث · ${w.assets.length} ملك${w.date?' · بتاريخ '+esc(w.date):''}</span></div><button class="btn sec sm" data-lg-click="263">🔒 اقفل</button></section>
  <div class="tabs wltabs">${WL_TABS.map(([k,l])=>`<span class="tab ${k===T?'on':''}" data-a="tab" data-t="wlTab" data-v="${k}">${l}${cnt[k]?' ('+cnt[k]+')':''}${k==='sum'&&C.E.length?' ⚠️':''}</span>`).join('')}</div>`+WL_R[T](w,C)};
const WL_TABS=[['sum','🏠 الملخص'],['me','👤 الموصي'],['heirs','👨‍👩‍👧‍👦 الورثة'],['assets','🏘 الأملاك'],['roles','🧑‍⚖️ المنفّذ والقيّم'],['conds','📌 الشروط'],['docs','🖨 التقارير والنسخ']];
A.wlGo=(t,h)=>{ST.wlTab=t;ST.wlHv=h||null;render();window.scrollTo(0,0)};
const wlChecks=C=>(C.E.length?`<section class="panel wlerr"><h3>⚠️ لازم تنتبه (${C.E.length})</h3>${C.E.map(x=>`<div>• ${esc(x)}</div>`).join('')}</section>`:WL().heirs.length?`<div class="note">✓ الحصص والتوزيع متطابقين.</div>`:'')
  +(C.R.length?`<section class="panel wlrem"><h3>📝 لسا ناقص (مش ضروري هلق)</h3>${C.R.map(x=>`<div>• ${esc(x)}</div>`).join('')}</section>`:'');
const wlAssetCard=a=>{const O=wlOwn(a);return `<div class="wla"><div class="wlah"><b>${esc(a.name)}</b>${a.loc?`<span class="mut">📍 ${esc(a.loc)}</span>`:''}${a.total?`<span class="pill">${esc(a.total)}</span>`:''}${a.prop&&prop(a.prop)?`<span class="pill" title="مربوط بالأملاك">🏘 ${esc(prop(a.prop).name)}</span>`:''}<span class="sp"></span><button class="btn sec sm" data-lg-click="264" data-x264_0="${a.id}">✏️</button></div>
    <div class="wlo">${O.length?O.map(k=>`<span class="pill wlpk" data-lg-click="265" data-x265_0="${k}">${esc(wlNm(wlH(k)))}${String(a.own[k]||'').trim()?' · '+esc(a.own[k]):''}</span>`).join(''):'<span class="neg">مش موزّع على حدا</span>'}</div>${a.note?`<div class="mut wln">📌 ${esc(a.note)}</div>`:''}</div>`};
const wlHeirConds=h=>WL().conds.filter(c=>nz(c.text+c.title).includes(nz(wlNm(h)))||wlMine(h).some(a=>nz(c.text+c.title).includes(nz(a.name))));
const WL_R={
 sum:(w,C)=>{const rl=w.roles,fill=WL_ROLES.filter(([k])=>(rl[k]||'').trim()).length;
  return `<div class="wlst"><div data-lg-click="266"><b>${w.heirs.length}</b><span>وارث · ${fmt(wlSum(),2).replace(/\.00$/,'')} حصة</span></div><div data-lg-click="267"><b>${w.assets.length}</b><span>ملك</span></div><div data-lg-click="268"><b>${w.conds.length}</b><span>بند خاص</span></div><div data-lg-click="269"><b>${fill}/${WL_ROLES.length}</b><span>منفّذ وناظر وقيّم</span></div></div>`
  +wlChecks(C)
  +(w.heirs.length?`<section class="panel"><h3>👨‍👩‍👧‍👦 نصيب كل وارث <span class="mut" data-lgs="font-size:12px;font-weight:400">(اكبس على الاسم لتفتح شاشته)</span></h3><div class="wlhc">${w.heirs.map(h=>`<div class="wlh" data-lg-click="270" data-x270_0="${h.id}"><b>${esc(wlNm(h))}</b><span class="mut">${esc(h.rel||'')} · ${+h.shares||0} حصة</span><div class="wlbar"><i data-lgs="width:${Math.min(100,wlPct(h))}%"></i></div><span><b>${wlPct(h)}%</b> · ${wlMine(h).length} ملك</span></div>`).join('')}</div></section>`
   :`<section class="panel"><h3>📜 ابدأ وصيتك</h3><div class="mut" data-lgs="line-height:1.9">عبّي بياناتك، بعدين الورثة، بعدين الأملاك. أو استورد ملف جاهز من «التقارير والنسخ».</div><div class="dft" data-lgs="padding:10px 0 0"><button class="btn" data-lg-click="271">👤 بياناتي</button><button class="btn sec" data-lg-click="272">⬆ استيراد من ملف</button></div></section>`)},
 me:w=>{const me=w.me;return `<section class="panel"><h3>👤 بيانات الموصي <button class="btn sec sm" data-lg-click="273">✏️ تعديل</button></h3><div class="sumlist"><div><span>الاسم</span><b>${esc(me.name||'—')}</b></div><div><span>الأصل</span><b>${esc(me.origin||'—')}</b></div><div><span>الإقامة</span><b>${esc(me.res||'—')}</b></div><div><span>رقم الهوية</span><b>${esc(me.idNo||'—')}</b></div><div><span>رقم الجواز</span><b>${esc(me.pass||'—')}</b></div><div><span>تاريخ الوصية</span><b>${esc(w.date||'—')}</b></div><div><span>تاريخ جدول تفصيل القسمة</span><b>${esc(w.tableDate||'—')}</b></div></div></section>`},
 heirs:(w,C)=>{const h=ST.wlHv&&wlH(ST.wlHv);
  if(h){const M=wlMine(h),cs=wlHeirConds(h);return `<div class="dft wltop"><button class="btn sec sm" data-lg-click="274">→ كل الورثة</button></div>
   <section class="panel"><h3>${esc(h.rel||'')} ${esc(wlNm(h))}${h.pid?' <span class="mut" title="مربوط بملفه">🔗</span>':''} <button class="btn sec sm" data-lg-click="275" data-x275_0="${h.id}">✏️ تعديل</button><button class="btn sm" data-lg-click="276" data-x276_0="${h.id}">🖨 تقريره</button></h3>
   <div class="sumlist"><div><span>عدد الحصص</span><b>${+h.shares||0} من ${fmt(wlSum(),2).replace(/\.00$/,'')}</b></div><div><span>النسبة من التركة</span><b>${wlPct(h)}%</b></div><div><span>الأملاك المخصصة</span><b>${M.length}</b></div></div></section>
   <section class="panel"><h3>🏘 أملاكه</h3>${M.length?M.map(a=>{const v=wlVal(a,h.id);return `<div class="wla"><div class="wlah"><b>${esc(a.name)}</b>${a.own[h.id]?`<span class="pill">${esc(a.own[h.id])}</span>`:'<span class="pill">شائع</span>'}${v?`<span class="pill">≈ ${fmt(v.v)} ${esc(v.cur)}</span>`:''}<span class="sp"></span><button class="btn sec sm" data-lg-click="277" data-x277_0="${a.id}">✏️</button></div><div class="wln">${esc(wlLine(a,h.id))}</div>${a.note?`<div class="mut wln">📌 ${esc(a.note)}</div>`:''}</div>`}).join(''):'<div class="mut">ما إله أملاك مخصصة. نصيبه من الأموال النقدية.</div>'}</section>
   ${cs.length?`<section class="panel"><h3>📌 شروط بتخصّه</h3>${cs.map(c=>`<div class="wla"><b>${esc(c.title||'بند')}</b><div class="wln">${esc(c.text||'')}</div></div>`).join('')}</section>`:''}`}
  const t=wlSum();return `<section class="panel"><h3>👨‍👩‍👧‍👦 الورثة والحصص <button class="btn sm" data-lg-click="278">＋ وارث</button></h3>${w.heirs.length?`<div class="tblw"><table class="wlt"><thead><tr><th>الوارث</th><th>الصلة</th><th>الحصص</th><th>النسبة</th><th>أملاك</th><th></th></tr></thead><tbody>${w.heirs.map(h=>`<tr><td><a href="javascript:void 0" data-lg-click="279" data-x279_0="${h.id}"><b>${esc(wlNm(h))}</b></a>${h.pid?' <span class="mut" title="مربوط بملفه">🔗</span>':''}</td><td>${esc(h.rel||'')}</td><td class="num">${fmt(+h.shares||0,2).replace(/\.00$/,'')}</td><td class="num">${wlPct(h)}%</td><td class="num">${wlMine(h).length}</td><td class="wlb"><button class="btn sec sm" data-lg-click="280" data-x280_0="${h.id}">✏️</button><button class="btn sec sm" data-lg-click="281" data-x281_0="${h.id}">🖨 تقريره</button></td></tr>`).join('')}<tr class="wltot"><td>المجموع</td><td></td><td class="num">${fmt(t,2).replace(/\.00$/,'')}</td><td class="num">${t?'100%':'—'}</td><td></td><td></td></tr></tbody></table></div>`:'<div class="mut">ضيف الورثة وعدد حصص كل واحد، والنسبة بتنحسب لحالها.</div>'}</section>`},
 assets:w=>`<section class="panel"><h3>🏘 الأملاك ولمين بتروح <button class="btn sm" data-lg-click="282">＋ ملك</button></h3>${w.assets.map(wlAssetCard).join('')||'<div class="mut">لكل ملك بتكتب أصحابه ونصيب كل واحد. هيك ما بيصير ملك مكتوب عند واحد ومنسي عند شريكه.</div>'}</section>`,
 roles:w=>{const rl=w.roles;return `<section class="panel"><h3>🧑‍⚖️ المنفّذ والناظر والقيّم <button class="btn sec sm" data-lg-click="283">✏️ تعبئة</button></h3><div class="mut" data-lgs="font-size:12.5px;margin-bottom:6px">كلها اختيارية. اللي بتتركه فاضي بيطلع بالوثيقة نقاط (....) لتعبّيه بعدين.</div><div class="sumlist">${WL_ROLES.map(([k,l])=>`<div><span>${l}</span><b class="${(rl[k]||'').trim()?'':'mut'}">${esc((rl[k]||'').trim()||'لسا ما تحدد')}</b></div>`).join('')}</div></section>`},
 conds:w=>`<section class="panel"><h3>📌 شروط وبنود خاصة <button class="btn sm" data-lg-click="284">＋ بند</button></h3>${w.conds.length?w.conds.map(c=>`<div class="wla"><div class="wlah"><b>${esc(c.title||'بند')}</b><span class="sp"></span><button class="btn sec sm" data-lg-click="285" data-x285_0="${c.id}">✏️</button></div><div class="wln">${esc(c.text||'')}</div></div>`).join(''):'<div class="mut">مثل شرط سطح الروف، أو الصدقة الجارية من إيراد محل.</div>'}</section>`,
 docs:w=>`<section class="panel"><h3>🖨 التقارير</h3><div class="dft wltop"><button class="btn" data-lg-click="286">🖨 الوثيقة كاملة</button><button class="btn sec" data-lg-click="287">🖨 جدول الأملاك</button></div><div class="mut" data-lgs="font-size:12.5px">تقرير كل وارث لحاله من شاشته بتبويب «الورثة».</div></section>
  <section class="panel"><h3>🗂 النسخ <button class="btn sm" data-lg-click="288">💾 احفظ نسخة</button><button class="btn sec sm" data-lg-click="289">⬆ استيراد من ملف</button></h3>${w.vers.length?w.vers.slice().reverse().map(v=>`<div class="wla"><div class="wlah"><b>${esc(v.label||'نسخة')}</b><span class="mut">${esc((v.at||'').replace('T',' ').slice(0,16))}</span><span class="sp"></span><button class="btn sec sm" data-lg-click="290" data-x290_0="${v.id}">🖨</button><button class="btn sec sm" data-lg-click="291" data-x291_0="${v.id}">↩ رجّعها</button><button class="btn sec sm" data-lg-click="292" data-x292_0="${v.id}">🗑</button></div></div>`).join(''):'<div class="mut">احفظ نسخة قبل أي تعديل كبير، وبتقدر ترجعلها.</div>'}</section>`};

A.wlMe=()=>{const w=WL();openForm('👤 بيانات الموصي',[{k:'name',l:'الاسم الكامل (بيطلع تحت بالتوقيع)',t:'text',req:1,wide:1},{k:'origin',l:'الأصل',t:'text'},{k:'res',l:'الإقامة',t:'text'},{k:'idNo',l:'رقم الهوية',t:'text'},{k:'pass',l:'رقم الجواز',t:'text'},{k:'date',l:'تاريخ الوصية',t:'date'},{k:'tableDate',l:'تاريخ جدول تفصيل القسمة',t:'date'}],{...w.me,date:w.date,tableDate:w.tableDate},o=>{w.me={name:o.name,origin:o.origin,res:o.res,idNo:o.idNo,pass:o.pass};w.date=o.date;w.tableDate=o.tableDate})};
A.wlHeir=id=>{const w=WL(),h=id?wlH(id):null,others=[...S.people].filter(p=>p.kind!=='item').sort(byName);
  openForm(h?'✏️ '+esc(wlNm(h)):'＋ وارث',[{k:'pid',l:'ملفه (اختياري)',t:'select',o:()=>[{v:'',l:'—'},...others.map(p=>({v:p.id,l:p.name}))],addP:1,wide:1},{k:'name',l:'الاسم بالوصية (إذا فاضي بياخذ اسم ملفه)',t:'text',wide:1},{k:'rel',l:'الصلة',t:'select',o:()=>WL_REL},{k:'shares',l:'عدد الحصص',t:'number',req:1}],h||{rel:'ابن'},o=>{
    if(!o.name&&!o.pid)return;const x=h||{id:uid()};x.pid=o.pid||'';x.name=o.name||((person(o.pid)||{}).name)||'';x.rel=o.rel;x.shares=num(o.shares);if(!h)w.heirs.push(x)});
  if(h){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="293" data-x293_0="${h.id}">🗑 حذف</button>`)}};
A.wlHeirDel=async id=>{const h=wlH(id);if(!h||!(await ask('بدك تحذف «'+wlNm(h)+'» من الوصية؟ بينشال كمان من أصحاب كل الأملاك.',{danger:true,ok:'حذف'})))return;const w=WL();w.heirs=w.heirs.filter(x=>x.id!==id);w.assets.forEach(a=>{if(a.own)delete a.own[id]});closeM(true);save();render()};
A.wlAsset=id=>{const w=WL(),a=id?wlA(id):null;if(!w.heirs.length)return info('ضيف الورثة أول، بعدين الأملاك.');
  const F=[{k:'name',l:'الملك',t:'text',req:1,wide:1},{k:'loc',l:'الموقع',t:'text'},{k:'total',l:'المساحة الكاملة (اختياري، مثلاً 3000 م²)',t:'text'},{k:'prop',l:'مربوط بالأملاك (للقيمة، اختياري)',t:'select',o:()=>[{v:'',l:'—'},...S.props.map(p=>({v:p.id,l:p.name}))]},
    ...w.heirs.map(h=>({k:'o_'+h.id,l:'نصيب '+wlNm(h),t:'list',o:()=>WL_PARTS})),{k:'note',l:'شرط أو ملاحظة على هالملك',t:'textarea',wide:1}];
  const row=a?{...a,...Object.fromEntries(Object.entries(a.own||{}).map(([k,v])=>['o_'+k,v===''?'شائع':v]))}:{};
  openForm(a?'✏️ '+esc(a.name):'＋ ملك',F,row,o=>{const x=a||{id:uid()};x.name=o.name;x.loc=o.loc;x.total=o.total;x.prop=o.prop||'';x.note=(o.note||'').trim();x.own={};w.heirs.forEach(h=>{const v=(o['o_'+h.id]||'').trim();if(v)x.own[h.id]=v==='شائع'?'':v});if(!a)w.assets.push(x)});
  const g=$('#lgmodal .fgrid');if(g)g.insertAdjacentHTML('beforeend',`<div class="fw mut" data-lgs="font-size:12.5px;line-height:1.8">اترك نصيب الوارث فاضي إذا الملك مش إله. «شائع» يعني شريك بنسبة حصصه. أو اكتب «كامل»، أو المساحة مثل «790 م²»، أو «ربع».</div>`);
  if(a){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="294" data-x294_0="${a.id}">🗑 حذف</button>`)}};
A.wlAssetDel=async id=>{const a=wlA(id);if(!a||!(await ask('بدك تحذف «'+a.name+'» من الوصية؟',{danger:true,ok:'حذف'})))return;const w=WL();w.assets=w.assets.filter(x=>x.id!==id);closeM(true);save();render()};
A.wlRoles=()=>{const w=WL();openForm('🧑‍⚖️ المنفّذ والناظر والقيّم',WL_ROLES.map(([k,l])=>({k,l,t:'text'})),{...w.roles},o=>{WL_ROLES.forEach(([k])=>w.roles[k]=(o[k]||'').trim())});
  const g=$('#lgmodal .fgrid');if(g)g.insertAdjacentHTML('afterbegin',`<div class="fw mut" data-lgs="font-size:12.5px">كلها اختيارية. اللي بتتركه فاضي بيطلع بالوثيقة نقاط (....) لتعبّيه بعدين.</div>`)};
A.wlCond=id=>{const w=WL(),c=id?w.conds.find(x=>x.id===id):null;openForm(c?'✏️ بند':'＋ بند خاص',[{k:'title',l:'العنوان',t:'text',req:1,wide:1},{k:'text',l:'نص البند',t:'textarea',req:1,wide:1}],c||{},o=>{const x=c||{id:uid()};x.title=o.title;x.text=o.text;if(!c)w.conds.push(x)});
  if(c){$('#fagain')&&$('#fagain').remove();$('#fft .sp').insertAdjacentHTML('afterend',`<button type="button" class="btn red sm" data-lg-click="295" data-x295_0="${c.id}">🗑 حذف</button>`)}};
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
A.wlHeirRep=id=>{const h=wlH(id);if(!h)return;dlg(`<div class="dhd"><h3>🖨 تقرير ${esc(wlNm(h))}</h3><button type="button" class="x" data-lg-click="296" aria-label="إغلاق">✕</button></div><div data-lgs="display:grid;gap:10px;padding:6px 2px 12px">
  <label><input type="checkbox" id="wlo_pct" checked> الحصص والنسبة</label><label><input type="checkbox" id="wlo_par" checked> أسماء الشركاء</label><label><input type="checkbox" id="wlo_val"> القيمة التقديرية (من الأملاك المربوطة)</label><label><input type="checkbox" id="wlo_all"> جدول حصص كل الورثة</label><label><input type="checkbox" id="wlo_sig" checked> اسمي والتوقيع تحت</label></div>
  <div class="dft"><button class="btn" type="button" data-lg-click="297" data-x297_0="${id}">🖨 اطلع التقرير</button><button class="btn sec" type="button" data-lg-click="298">إلغاء</button></div>`)};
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
const WLV=()=>{const w=WL();w.vals=w.vals||[];return w.vals};
const wlV=()=>{const L=WLV();return L.find(x=>x.id===ST.wlVal)||L[L.length-1]||null};
const WL_FR={'نص':1/2,'ثلث':1/3,'ربع':1/4};
function wlSplit(a,val){const O=wlOwn(a),R={};if(!(val>0)||!O.length)return R;const tot=wlArea(a.total),sh=[];let used=0;
  O.forEach(k=>{const p=String(a.own[k]||'').trim(),ar=wlArea(p),fr=WL_FR[p];
    if(p==='كامل')R[k]=val;else if(ar!==null&&tot)R[k]=val*ar/tot;else if(fr)R[k]=val*fr;else return sh.push(k);used+=R[k]});
  if(sh.length){const rest=Math.max(0,val-used),t=sh.reduce((s,k)=>s+(+wlH(k).shares||0),0);sh.forEach(k=>R[k]=t?rest*(+wlH(k).shares||0)/t:rest/sh.length)}
  return R}
function wlFair(V){const w=WL(),G={},D={};w.heirs.forEach(h=>{G[h.id]=0;D[h.id]=[]});let T=0;const miss=[],out=[];
  w.assets.forEach(a=>{const v=+V.v[a.id]||0;if(V.ex[a.id])return out.push(a);if(!v)return miss.push(a);T+=v;Object.entries(wlSplit(a,v)).forEach(([k,x])=>{if(k in G){G[k]+=x;D[k].push({a,x})}})});
  const S=wlSum(),cash=+V.cash||0,all=T+cash;
  const rows=w.heirs.map(h=>{const p=S?(+h.shares||0)/S:0,due=T*p,got=G[h.id],diff=got-due,fix=all*p-got;return {h,p,due,got,diff,pc:due?diff/due*100:(got?100:0),fix,items:D[h.id]}});
  return {T,cash,all,rows,miss,out}}
const wlSt=r=>Math.abs(r.pc)<=5?['ok','✓ قريب من حقه']:r.diff>0?['up','⬆ أخذ زيادة']:['dn','⬇ أخذ أقل'];
const wlM=(v,c,sg='')=>`<span dir="ltr" class="wlnum">${sg}${fmt(Math.round(Math.abs(v)),0)} ${esc(c||'')}</span>`;

{const i=WL_TABS.findIndex(x=>x[0]==='docs');WL_TABS.splice(i,0,['val','⚖️ التقييم والإنصاف'])}
WL_R.val=w=>{const L=WLV(),V=wlV();
  if(!w.assets.length)return `<section class="panel"><div class="mut">ضيف الأملاك أول من تبويب «الأملاك»، بعدين قيّمها هون.</div></section>`;
  if(!V)return `<section class="panel"><h3>⚖️ هل القسمة منصفة؟</h3><div class="mut" data-lgs="line-height:1.9">بتكتب قيمة تقديرية لكل ملك بتاريخ معيّن، حسب ما بتشوف السعر اليوم. البرنامج بيوزّع القيمة على أصحاب كل ملك، وبيقارن اللي أخذه كل وارث مع حقه بنسبة حصصه.</div><div class="dft" data-lgs="padding:10px 0 0"><button class="btn" data-lg-click="299">＋ تقييم جديد</button></div></section>`;
  return `<section class="panel"><h3>⚖️ التقييم بتاريخ ${esc(V.date||'—')} <span class="pill">${esc(V.cur||'')}</span></h3>
   <div class="dft wltop">${L.length>1?`<select aria-label="التقييمات" data-lg-change="300">${L.map(x=>`<option value="${x.id}" ${x.id===V.id?'selected':''}>${esc(x.date||'—')} · ${esc(x.cur||'')}</option>`).join('')}</select>`:''}
   <button class="btn" data-lg-click="301">🖨 تقرير الإنصاف</button><button class="btn sec" data-lg-click="302">＋ تقييم بتاريخ جديد</button><button class="btn sec" data-lg-click="303">✏️ التاريخ والعملة</button><button class="btn sec" data-lg-click="304">🗑</button></div>
   <div class="mut" data-lgs="font-size:12.5px;line-height:1.8">اكتب قيمة كل ملك كامل (مش نصيب حدا) بعملة التقييم. علّم «خارج القسمة» للملك اللي هو وقف أو صدقة من الثلث، مثل محل الوقف.</div></section>
  <section class="panel"><h3>🏘 قيمة كل ملك</h3><div class="wlvl">${w.assets.map(a=>{const pr=a.prop&&prop(a.prop),hint=pr&&+pr.value?'بالأملاك: '+fmt(+pr.value,0)+' '+(pr.cur||''):'';
    return `<div class="wlvr"><div class="wlvn"><b>${esc(a.name)}</b><span class="mut">${esc(wlOwn(a).map(k=>wlNm(wlH(k)).split(' ')[0]+(String(a.own[k]||'').trim()?' '+a.own[k]:'')).join('، ')||'مش موزّع')}</span></div>
     <input type="number" inputmode="decimal" step="any" min="0" id="wv_${a.id}" value="${V.v[a.id]??''}" placeholder="${esc(hint||'القيمة')}" aria-label="قيمة ${esc(a.name)}" data-lg-change="305" data-x305_0="${a.id}">
     <label class="wlvx"><input type="checkbox" ${V.ex[a.id]?'checked':''} data-lg-change="306" data-x306_0="${a.id}"> خارج القسمة</label></div>`}).join('')}
   <div class="wlvr wlvc"><div class="wlvn"><b>💵 النقد والأسهم والأرصدة (تقديري، اختياري)</b><span class="mut">بيتوزع بنسبة الحصص، وبنستعمله لتعويض اللي أخذ أقل</span></div><input type="number" inputmode="decimal" step="any" min="0" id="wv_cash" value="${V.cash||''}" placeholder="المبلغ" aria-label="النقد" data-lg-change="307"><span></span></div></div></section>
  <div id="wlfair">${wlFairHtml(V)}</div>`};

function wlFairHtml(V,rep){const F=wlFair(V),c=V.cur||'';
  if(!F.T)return `<section class="panel"><div class="mut">اكتب قيمة ملك واحد على الأقل، وبيطلع الحساب هون.</div></section>`;
  const mx=Math.max(...F.rows.map(r=>Math.max(r.got,r.due)),1);
  let h=`<section class="panel"><h3>📊 هل القسمة منصفة؟</h3><div class="sumlist"><div><span>قيمة الأملاك المقيّمة</span><b>${wlM(F.T,c)}</b></div>${F.cash?`<div><span>النقد والأرصدة</span><b>${wlM(F.cash,c)}</b></div><div><span>المجموع</span><b>${wlM(F.all,c)}</b></div>`:''}</div>
  ${F.miss.length?`<div class="note" data-lgs="margin-top:8px">⚠️ في ${F.miss.length} ملك بدون قيمة، فالحساب مش كامل: ${F.miss.map(a=>esc(a.name)).join('، ')}</div>`:''}
  ${F.out.length?`<div class="mut" data-lgs="font-size:12.5px;margin-top:6px">خارج القسمة: ${F.out.map(a=>esc(a.name)).join('، ')}</div>`:''}
  <div class="tblw"><table class="wlt wlft"><thead><tr><th>الوارث</th><th>النسبة</th><th>حقه من الأملاك</th><th>اللي أخذه</th><th>الفرق</th><th>الحالة</th>${F.cash?'<th>من النقد للتسوية</th>':''}</tr></thead><tbody>
  ${F.rows.map(r=>{const s=wlSt(r);return `<tr class="wl${s[0]}"><td><b>${esc(wlNm(r.h))}</b>${rep?'':`<div class="wlfb"><i class="g" data-lgs="width:${r.got/mx*100}%"></i><i class="d" data-lgs="width:${r.due/mx*100}%"></i></div>`}</td><td class="num">${wlPct(r.h)}%</td><td class="num">${wlM(r.due,c)}</td><td class="num">${wlM(r.got,c)}</td><td class="num">${wlM(r.diff,c,r.diff>=0?'+':'−')}<div class="mut sm" dir="ltr">${r.pc>=0?'+':'−'}${fmt(Math.abs(r.pc),1)}%</div></td><td>${s[1]}</td>${F.cash?`<td class="num">${r.fix>=0?wlM(r.fix,c):'<span class="neg">بيرجّع '+wlM(-r.fix,c)+'</span>'}</td>`:''}</tr>`}).join('')}
  </tbody></table></div>${rep?'':'<div class="mut" data-lgs="font-size:12px;margin-top:6px">الخط الغامق = اللي أخذه، والفاتح = حقه. «قريب من حقه» يعني الفرق أقل من 5%.</div>'}
  ${F.cash?`<div class="mut" data-lgs="font-size:12.5px;line-height:1.8;margin-top:6px">عمود «من النقد للتسوية»: قديش بياخذ كل وارث من النقد حتى يصير مجموع نصيبه (أملاك + نقد) مساوي لحقه بالضبط. إذا طلع «بيرجّع»، يعني أخذ أملاك أكثر من حقه حتى مع النقد.</div>`:''}</section>`;
  return h}

const wlValSave=()=>{save();const f=$('#wlfair'),V=wlV();if(f&&V)f.innerHTML=wlFairHtml(V)};
A.wlValSet=(id,x)=>{const V=wlV();if(!V)return;const n=num(x);if(id==='cash')V.cash=n>0?n:0;else if(n>0)V.v[id]=n;else delete V.v[id];wlValSave()};
A.wlValEx=(id,on)=>{const V=wlV();if(!V)return;if(on)V.ex[id]=true;else delete V.ex[id];wlValSave()};
A.wlValNew=()=>{const L=WLV(),P=wlV();openForm('＋ تقييم بتاريخ جديد',[{k:'date',l:'تاريخ التقييم',t:'date',req:1},{k:'cur',l:'العملة',t:'select',o:()=>Object.keys(CURS).map(c=>({v:c,l:CURS[c]}))},...(P?[{k:'copy',l:'ابدأ من قيم التقييم السابق ('+(P.date||'')+')؟',t:'select',o:()=>[{v:'1',l:'نعم، انسخ القيم'},{v:'',l:'لا، ابدأ فاضي'}]}]:[])],{date:today(),cur:(P&&P.cur)||'JOD',copy:'1'},o=>{
  const ex={};if(!P)WL().assets.forEach(a=>{if(/وقف/.test((a.note||'')+a.name))ex[a.id]=true});
  const x={id:uid(),date:o.date,cur:o.cur,cash:P&&o.copy?P.cash||0:0,v:P&&o.copy?{...P.v}:{},ex:P?{...P.ex}:ex};L.push(x);ST.wlVal=x.id});$('#fagain')&&$('#fagain').remove()};
A.wlValEd=()=>{const V=wlV();if(!V)return;openForm('✏️ التقييم',[{k:'date',l:'تاريخ التقييم',t:'date',req:1},{k:'cur',l:'العملة',t:'select',o:()=>Object.keys(CURS).map(c=>({v:c,l:CURS[c]}))}],V,o=>{V.date=o.date;V.cur=o.cur})};
A.wlValDel=async()=>{const V=wlV();if(!V||!(await ask('بدك تحذف تقييم '+(V.date||'')+'؟',{danger:true,ok:'حذف'})))return;const w=WL();w.vals=w.vals.filter(x=>x.id!==V.id);ST.wlVal=null;save();render()};
A.wlValRep=()=>{const V=wlV();if(!V)return;const w=WL(),c=V.cur||'',F=wlFair(V);
  const tbl=`<table class="wlt"><thead><tr><th>الملك</th><th>القيمة</th><th>لمن يؤول</th></tr></thead><tbody>${w.assets.map(a=>{const v=+V.v[a.id]||0,s=wlSplit(a,v);return `<tr><td>${esc(a.name)}</td><td class="num">${V.ex[a.id]?'خارج القسمة':v?wlM(v,c):'—'}</td><td>${wlOwn(a).map(k=>esc(wlNm(wlH(k)))+(v&&!V.ex[a.id]&&s[k]?' ('+wlM(s[k],c)+')':'')).join('، ')}</td></tr>`}).join('')}</tbody></table>`;
  const det=F.rows.map(r=>`<h4>${esc(wlNm(r.h))}: أخذ ${wlM(r.got,c)} من حق ${wlM(r.due,c)}</h4>${r.items.length?`<ul>${r.items.map(i=>`<li>${esc(i.a.name)}: ${wlM(i.x,c)}</li>`).join('')}</ul>`:'<p>ما إله أملاك مقيّمة.</p>'}`).join('');
  repWin('تقرير الإنصاف – تقييم '+(V.date||''),w.me.name||'',`<div class="wldoc"><p>القيم في هذا التقرير تقديرية بتاريخ ${esc(V.date||'')}، بعملة ${esc(CURS[c]||c)}، وهي لغرض المقارنة فقط ولا تُعدّ جزءاً من الوصية.</p>${wlFairHtml(V,1)}<h3>قيمة الأملاك وتوزيعها</h3>${tbl}<h3>تفصيل كل وارث</h3>${det}<p data-lgs="margin-top:24px"><b>الموصي:</b> ${wlB(w.me.name)}</p></div>`)};
const wlNorm=o=>JSON.stringify(Object.keys(o||{}).sort().map(k=>[k,String(o[k]||'').trim()]));
function wlAddNote(s,V,c){const up=s.rows.filter(r=>r.pc>2),dn=s.rows.filter(r=>r.pc<-2);let t=[];
  if(!s.free&&!(+V.cash))t.push('كل الأملاك محددة وما في نقد مكتوب بالتقييم، فما في شي ينزاد منه. اكتب مبلغ النقد والأرصدة فوق، أو ضيف ملك مش موزّع.');
  if(s.cash>0.5)t.push(`من النقد: ${wlM(s.cash,c)} من أصل ${wlM(+V.cash||0,c)} بيتوزع على الناقصين حسب عمود «➕ من النقد»، والباقي بيتوزع على الكل بنسبة الحصص.`);
  if(up.length)t.push(`${up.map(r=>esc(wlNm(r.h))).join('، ')} أخذ أكثر من حقه بالأملاك المحددة. ما شِلنا منه شي، فالزيادة بتنفذ بإجازة باقي الورثة متل ما مكتوب بالوصية.`);
  if(dn.length)t.push(`${dn.map(r=>esc(wlNm(r.h))).join('، ')} لسا ناقص عن حقه لأنه ما في شي كافي ينزاد. بتقدر تكمّل له بزيادة النقد أو بتخصيص ملك ثاني إله.`);
  if(!t.length)t.push('كل واحد صار على حقه تقريباً بدون ما ينشال شي من حدا.');return t.join('<br>')}
const wlSugSig=V=>JSON.stringify([V.id,V.v,V.ex,V.cash||0,V.lk||{},WL().heirs.map(h=>[h.id,h.shares]),WL().assets.map(a=>[a.id,a.total,a.own])]);
const wlOwnTxt=o=>Object.keys(o).filter(wlH).map(k=>esc(wlNm(wlH(k)))+(String(o[k]).trim()&&o[k]!=='كامل'?' <span class="mut">('+esc(o[k])+')</span>':'')).join('، ')||'—';

function wlSugHtml(V){const w=WL(),c=V.cur||'',lk=V.lk||{},S=UI.wlSug&&UI.wlSug.sig===wlSugSig(V)?UI.wlSug:null,nl=Object.keys(lk).filter(k=>wlA(k)&&wlH(lk[k])).length;
  const its=w.assets.filter(a=>!V.ex[a.id]&&+V.v[a.id]>0);
  let h=`<section class="panel"><h3>💡 اقتراح قسمة منصفة</h3><div class="mut" data-lgs="font-size:12.5px;line-height:1.8">البرنامج بيجرّب توزيعات كثيرة للأملاك المقيّمة، وبيطلعلك أقربها للعدل حسب الحصص. ما بيتغيّر شي بالوصية لحد ما تضغط «طبّق».</div>
   ${its.length?`<details class="wlsl" ${UI.wlLkO?'open':''} data-lg-toggle="308"><summary>🔒 أملاك بدك ياها لشخص معيّن${nl?' ('+nl+')':''}</summary><div class="wlvl">${its.map(a=>`<div class="wlsr"><b>${esc(a.name)}</b><select aria-label="تثبيت ${esc(a.name)}" data-lg-change="309" data-x309_0="${a.id}"><option value="">حر، البرنامج بيقرر</option>${w.heirs.filter(x=>+x.shares>0).map(x=>`<option value="${x.id}" ${lk[a.id]===x.id?'selected':''}>🔒 ${esc(wlNm(x))}</option>`).join('')}</select></div>`).join('')}</div></details>`:''}
   <div class="dft" data-lgs="padding:8px 0 0"><button class="btn" data-lg-click="310" ${its.length?'':'disabled'}>💡 ${S?'اقترح من جديد':'اقترح قسمة'}</button></div>`;
  if(S){if(!S.L.length)h+=`<div class="mut" data-lgs="margin-top:8px">ما في ورثة إلهم حصص أو أملاك مقيّمة.</div>`;
    else h+=`<div class="wlsc">${S.L.map((s,i)=>`<div class="wlsk ${UI.wlSugO===i?'on':''}" data-lg-click="311" data-x311_0="${i}"><b>${s.lab}</b><span class="mut">${esc(s.note)}</span>
      <div class="wlsb"><span class="pill ${s.mx<=5?'ok':''}">أكبر فرق ${fmt(s.mx,1)}%</span><span class="pill">${s.cp?'من النقد '+wlM(s.cash,c):'تسوية '+wlM(s.cash,c)}</span><span class="pill">${s.sh?s.sh+' ملك مشترك':'بلا شراكة'}</span><span class="pill">${s.ch?'بيغيّر '+s.ch+' ملك':'نفس توزيعك'}</span></div></div>`).join('')}</div>`;
    const s=S.L[UI.wlSugO];if(s)h+=`<div class="wlsd"><h4>${s.lab}</h4><div class="tblw"><table class="wlt"><thead><tr><th>الملك</th><th>القيمة</th><th>لمين</th></tr></thead><tbody>${S.B.it.map(x=>{const o=s.own[x.a.id]||{},chg=wlNorm(o)!==wlNorm(x.a.own);return `<tr${chg?' class="wlchg"':''}><td>${esc(x.a.name)}${x.lock?' 🔒':''}</td><td class="num">${wlM(x.v,c)}</td><td>${wlOwnTxt(o)}${chg?`<div class="mut sm">كان: ${wlOwnTxt(x.a.own||{})}</div>`:''}</td></tr>`}).join('')}</tbody></table></div>
     <div class="tblw"><table class="wlt wlft"><thead><tr><th>الوارث</th><th>حقه</th><th>${s.cp?'أملاكه':'بياخذ'}</th>${s.cp?'<th>➕ من النقد</th>':''}<th>الفرق</th></tr></thead><tbody>${s.rows.map(r=>`<tr class="wl${wlSt(r)[0]}"><td><b>${esc(wlNm(r.h))}</b></td><td class="num">${wlM(r.due,c)}</td><td class="num">${wlM(r.got,c)}</td>${s.cp?`<td class="num">${r.ca>0.5?wlM(r.ca,c):'—'}</td>`:''}<td class="num">${wlM(r.diff,c,r.diff>=0?'+':'−')} <span class="mut sm" dir="ltr">${Math.abs(r.pc)<0.05?'0':(r.pc>=0?'+':'−')+fmt(Math.abs(r.pc),1)}%</span></td></tr>`).join('')}</tbody></table></div>
     <div class="mut" data-lgs="font-size:12.5px;line-height:1.8">${s.cp?wlAddNote(s,V,c):s.cash>0.5?`حتى يصير كل واحد على حقه بالضبط لازم تسوية نقدية حوالي ${wlM(s.cash,c)}${V.cash?(V.cash>=s.cash?'، والنقد المكتوب بالتقييم بيكفي.':'، والنقد المكتوب بالتقييم ما بيكفي، فالزايد بيدفع للناقص.'):'، من النقد أو من الزايد للناقص.'}`:'كل واحد على حقه تقريباً بدون تسوية نقدية.'}</div>
     <div class="dft" data-lgs="padding:8px 0 0"><button class="btn" data-lg-click="312" data-x312_0="${UI.wlSugO}">✅ طبّق هالاقتراح على الوصية</button><button class="btn sec" data-lg-click="313">إخفاء</button></div></div>`}
  return h+'</section>'}

const wlSugDraw=()=>{const f=$('#wlsug'),V=wlV();if(f&&V)f.innerHTML=wlSugHtml(V)};
A.wlSug=()=>{const V=wlV();if(!V)return;UI.wlSug={sig:wlSugSig(V),...wlSuggest(V)};UI.wlSugO=UI.wlSug.L.length?0:-1;wlSugDraw()};
A.wlSugOpen=i=>{UI.wlSugO=UI.wlSugO===i?-1:i;wlSugDraw()};
A.wlLock=(id,hid)=>{const V=wlV();if(!V)return;V.lk=V.lk||{};if(hid)V.lk[id]=hid;else delete V.lk[id];save();if(UI.wlSug)A.wlSug();else wlSugDraw()};
A.wlSugApply=async i=>{const V=wlV(),S=UI.wlSug,s=S&&S.L[i];if(!V||!s||S.sig!==wlSugSig(V))return wlSugDraw();
  const w=WL(),chg=S.B.it.filter(x=>s.own[x.a.id]&&wlNorm(s.own[x.a.id])!==wlNorm(x.a.own)),cp=s.cp&&Object.values(s.cp).some(v=>v>0.5);if(!chg.length&&!cp)return toast('هاد نفس توزيعك الحالي، وما في شي ينزاد');
  if(!(await ask(`${chg.length?`بيتغيّر توزيع ${chg.length} ملك بالوصية`:'ما في ملك بيتغيّر'}${cp?'، وبتنحفظ خطة توزيع النقد للتسوية بالتقييم':''} حسب «${s.lab.replace(/^\S+\s/,'')}». الوضع الحالي بينحفظ نسخة «قبل اقتراح القسمة»، وبتقدر ترجعله من تبويب «التقارير والنسخ».`,{title:'تطبيق الاقتراح',ok:'طبّق'})))return;
  w.vers.push({id:uid(),at:new Date().toISOString(),label:'قبل اقتراح القسمة '+today(),snap:wlSnap()});
  chg.forEach(x=>{x.a.own={...s.own[x.a.id]}});if(s.cp)V.cp={date:today(),c:Object.fromEntries(Object.entries(s.cp).filter(([k,v])=>v>0.5).map(([k,v])=>[k,Math.round(v)]))};UI.wlSug=null;UI.wlSugO=-1;save();render();toast('✓ انطبق الاقتراح'+(chg.length?' على '+chg.length+' ملك':''))};
{const r0=A.wlValRep;A.wlValRep=()=>{r0();const V=wlV(),P=$('#paper .wldoc');if(!V||!V.cp||!P)return;const E=Object.entries(V.cp.c||{}).filter(([k])=>wlH(k));if(!E.length)return;
  const f=P.querySelector('p:last-of-type');(f||P).insertAdjacentHTML(f?'beforebegin':'beforeend',`<h3>توزيع النقد للتسوية (اقتراح ${esc(V.cp.date||'')})</h3><table class="wlt"><thead><tr><th>الوارث</th><th>من النقد</th></tr></thead><tbody>${E.map(([k,v])=>`<tr><td>${esc(wlNm(wlH(k)))}</td><td class="num">${wlM(v,V.cur)}</td></tr>`).join('')}</tbody></table><p>وباقي النقد بعد ذلك يُوزَّع على جميع الورثة بنسبة حصصهم.</p>`)}}
{const o=WL_R.val;WL_R.val=(w,C)=>{const h=o(w,C),V=wlV();return V&&w.assets.length?h+`<div id="wlsug">${wlSugHtml(V)}</div>`:h}}
{const s=A.wlValSet,e=A.wlValEx;A.wlValSet=(...a)=>{s(...a);wlSugDraw()};A.wlValEx=(...a)=>{e(...a);wlSugDraw()}}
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
const dcAtts=id=>{const d=S.docs.find(x=>x.id===id)||{};return[...attsOf('docs',id).map(a=>({k:'a',id:a.id,name:a.name,thumb:a.thumb})),...(d.att||[]).map((a,i)=>({k:'l',i,name:a.name}))]};
function dcPrevBtn(d){const L=dcAtts(d.id),th=L.find(a=>a.thumb);
  if(L.length)return `<button type="button" class="dcpv" data-lg-click="314" data-x314_0="${d.id}" title="معاينة المرفق">${th?`<img src="${th.thumb}" alt="">`:'<span aria-hidden="true">📄</span>'}<span>👁 معاينة${L.length>1?' ('+L.length+')':''}</span></button>`;
  return MODE==='dbx'?`<button type="button" class="dcpv add" data-lg-click="315" data-x315_0="${d.id}" title="أرفق صورة الوثيقة">📎 أرفق</button>`:'<span></span>'}
A.dcView=async(id,i)=>{const L=dcAtts(id),n=L.length;if(!n)return;i=((i%n)+n)%n;const a=L[i];
  if(a.k==='l')A.legView(id,a.i);else await A.attView(a.id);
  const h=$('#lgdlg .dhd');if(!h)return;const d=S.docs.find(x=>x.id===id)||{};const t=h.querySelector('h3');if(t)t.textContent='🪪 '+(d.type||'')+' – '+pName(d.person);
  if(n>1)h.insertAdjacentHTML('afterend',`<div class="dcnav"><button type="button" class="btn sec sm" data-lg-click="316" data-x316_0="${id}" data-x316_1="${i-1}" aria-label="السابق">→</button><span class="mut">${i+1} من ${n} · ${esc(a.name||'')}</span><button type="button" class="btn sec sm" data-lg-click="317" data-x317_0="${id}" data-x317_1="${i+1}" aria-label="التالي">←</button></div>`)};

A.dcType=i=>{const k=i<0?'':UI.dtK&&UI.dtK[i];ST.dt=!k||ST.dt===k?'':k;render()};
function dcPersonView(rows){const cols=docCols(),numF=cols[3].f,expF=cols[4].f,M=members(),ord=id=>{const i=M.findIndex(p=>p.id===id);return i<0?999:i};
  const by={};rows.forEach(d=>(by[d.person]=by[d.person]||[]).push(d));
  const ids=Object.keys(by).sort((a,b)=>ord(a)-ord(b)||pName(a).localeCompare(pName(b),'ar'));
  if(!ids.length)return '<section class="panel"><div class="mut">ما فيه وثائق بهالاختيار.</div></section>';
  return `<div class="dcps">${ids.map(pid=>{const L=by[pid],warn=L.filter(d=>{const n=daysTo(d.exp);return n!==null&&n<=90}).length,cs={};L.forEach(d=>(cs[d.country||'']=cs[d.country||'']||[]).push(d));
    return `<section class="panel dcp"><div class="dcph"><h3><a class="lnk" data-a="person" data-id="${pid}">${esc(pName(pid))}</a> <span class="mut" data-lgs="font-weight:400">(${L.length})</span>${warn?` <span class="neg" data-lgs="font-size:12.5px">⚠️ ${warn} بدها تجديد</span>`:''}</h3><button type="button" class="btn sec sm" data-lg-click="318" data-x318_0="${pid}">+ وثيقة</button></div>
     ${Object.keys(cs).sort((a,b)=>(a==='')-(b==='')||ctry(a).localeCompare(ctry(b),'ar')).map(c=>`<div class="dcc"><div class="dcch">${c?ctryF(c):'بدون دولة'} <span class="mut">(${cs[c].length})</span></div>${cs[c].sort((a,b)=>(a.type||'').localeCompare(b.type||'','ar')).map(d=>`<div class="dcr" data-lg-click="319" data-x319_0="${d.id}" role="button" tabindex="0"><b>${esc(d.type||'')}</b><span>${numF(d)}</span><span>${expF(d)||'<span class="mut">بدون انتهاء</span>'}</span>${dcPrevBtn(d)}</div>`).join('')}</div>`).join('')}</section>`}).join('')}</div>`}
{const o=R.docs,ADD='<button class="btn" data-a="add" data-t="docs">+ وثيقة</button>';
  R.docs=(...a)=>{const all=S.docs,T=d=>d.type||'—',base=all.filter(d=>(!ST.dc||d.country===ST.dc)&&inC(d.country)&&(!ST.dp||d.person===ST.dp));
    if(ST.dt&&!base.some(d=>T(d)===ST.dt))ST.dt='';let h;
    if(ST.dt){S.docs=all.filter(d=>T(d)===ST.dt);try{h=o(...a)}finally{S.docs=all}}else h=o(...a);
    {const rf=base.filter(d=>!ST.dt||T(d)===ST.dt).sort((a,b)=>(a.exp||'9999').localeCompare(b.exp||'9999')),oc=chipsRow('حسب النوع',sortedPairs(groupSum(rf,d=>d.type,()=>1)));
     const P=sortedPairs(groupSum(base,T,()=>1));UI.dtK=P.map(x=>x[0]);
     const nc=P.length?`<div class="sbrk dctp"><span class="mut">حسب النوع:</span>${P.map(([k,v],i)=>`<button type="button" class="sch ${k===ST.dt?'on':''}" data-lg-click="320" data-x320_0="${i}" title="اعرض هالنوع بس" aria-pressed="${k===ST.dt}"><span>${esc(k)}</span><b>${v}</b></button>`).join('')}${ST.dt?'<button type="button" class="sch" data-lg-click="321"><span>✕ كل الأنواع</span></button>':''}</div>`:'';
     if(oc&&h.includes(oc))h=h.replace(oc,nc)}
    h=h.replace("ST.dc='';ST.dp='';render()","ST.dc='';ST.dp='';ST.dt='';render()");
    h=h.replace(ADD,ADD);
    const vt=`<div class="tabs dcvt"><span class="tab ${ST.dv!=='t'?'on':''}" data-a="tab" data-t="dv" data-v="">👤 حسب الشخص والدولة</span><span class="tab ${ST.dv==='t'?'on':''}" data-a="tab" data-t="dv" data-v="t">📋 جدول</span></div>`;
    const i=h.indexOf('<div class="tool">'),j=i<0?-1:h.indexOf('</div>',i)+6,k=h.lastIndexOf('<div class="note">');
    if(ST.dv==='t'||j<6||k<j)return h.slice(0,Math.max(0,j))+vt+h.slice(Math.max(0,j));
    const rows=base.filter(d=>!ST.dt||T(d)===ST.dt);
    return h.slice(0,j)+vt+dcPersonView(rows)+h.slice(k)}}
UI.dcOpen=UI.dcOpen||new Set();
A.dcTg=(k,el)=>{el.open?UI.dcOpen.add(k):UI.dcOpen.delete(k)};
dcPersonView=function(rows){const cols=docCols(),numF=cols[3].f,expF=cols[4].f,M=members(),ord=id=>{const i=M.findIndex(p=>p.id===id);return i<0?999:i};
  const by={};rows.forEach(d=>(by[d.person]=by[d.person]||[]).push(d));
  const ids=Object.keys(by).sort((a,b)=>ord(a)-ord(b)||pName(a).localeCompare(pName(b),'ar'));
  if(!ids.length)return '<section class="panel"><div class="mut">ما فيه وثائق بهالاختيار.</div></section>';
  const w=L=>L.filter(d=>{const n=daysTo(d.exp);return n!==null&&n<=90}).length,one=ids.length===1;
  const op=k=>one||UI.dcOpen.has(k)?'open':'';
  return `<div class="dctree">${ids.map(pid=>{const L=by[pid],wn=w(L),cs={};L.forEach(d=>(cs[d.country||'']=cs[d.country||'']||[]).push(d));const pk='p:'+pid,CK=Object.keys(cs).sort((a,b)=>(a==='')-(b==='')||ctry(a).localeCompare(ctry(b),'ar'));
    return `<details class="dct1" ${op(pk)} data-lg-toggle="322" data-x322_0="${pk}"><summary><span class="dcar">▸</span><b>${esc(pName(pid))}</b><span class="mut">${L.length} وثيقة · ${CK.length} ${CK.length>1?'دول':'دولة'}</span>${wn?`<span class="neg dcw">⚠️ ${wn} بدها تجديد</span>`:''}<span data-lgs="flex:1"></span><button type="button" class="btn sec sm" data-lg-click="323" data-x323_0="${pid}">+ وثيقة</button></summary>
     <div class="dct1b">${CK.map(c=>{const ck='c:'+pid+':'+c,cw=w(cs[c]);return `<details class="dct2" ${op(ck)} data-lg-toggle="324" data-x324_0="${ck}"><summary><span class="dcar">▸</span>${c?esc(ctry(c)):'بدون دولة'}<span class="mut">(${cs[c].length})</span>${cw?`<span class="neg dcw">⚠️ ${cw}</span>`:''}</summary>
       <div class="dct2b">${cs[c].sort((a,b)=>(a.type||'').localeCompare(b.type||'','ar')).map(d=>`<div class="dcr" data-lg-click="325" data-x325_0="${d.id}" role="button" tabindex="0"><b>${esc(d.type||'')}</b><span>${numF(d)}</span><span>${expF(d)||'<span class="mut">بدون انتهاء</span>'}</span>${dcPrevBtn(d)}</div>`).join('')}</div></details>`}).join('')}
     <a class="lnk dcpl" data-a="person" data-id="${pid}">صفحة ${esc(pName(pid))} ←</a></div></details>`}).join('')}</div>
   <div class="row" data-lgs="gap:6px;margin-top:8px"><button class="btn sec sm" data-lg-click="326">▾ افتح الكل</button><button class="btn sec sm" data-lg-click="327">▸ سكّر الكل</button></div>`};
A.dcAll=on=>{UI.dcOpen.clear();if(on)S.docs.forEach(d=>{UI.dcOpen.add('p:'+d.person);UI.dcOpen.add('c:'+d.person+':'+(d.country||''))});render()};
let SH_IT=100000;
const SHP=()=>S.shop;
const shOpen=()=>!!S.shop&&!!ST.shOpen&&ST.shOpen===DEK;
const shEn=()=>!!(S.shop&&S.shop.lang==='en');
const SL=(ar,en)=>shEn()?en:ar;
const SN=(v,d=2)=>ST.shShow?fmt(v,d):'•••';
const shAcc=k=>(SHP().acc||[]).find(a=>a.k===k)||{};
const shAN=id=>{const a=(SHP().acc||[]).find(x=>x.id===id);return a?(shEn()&&a.en?a.en:a.ar):(id||'')};
const shPN=id=>{const p=(SHP().pt||[]).find(x=>x.id===id);return p?(shEn()&&p.en?p.en:p.ar):(id||'')};
const shEN=id=>{const e=(SHP().emp||[]).find(x=>x.id===id);return e?e.nm:''};
const shCar=id=>(SHP().cars||[]).find(c=>c.id===id);
const shCarL=c=>c?(c.nm||'')+(c.lot?' #'+c.lot:''):'';
const SH_CAT={out:{buy:['مشتريات (مزادات وسوق محلي)','Purchases (auctions & local)'],bfee:['مصاريف المشتريات (نقل وعمولات)','Purchase costs (transport, fees)'],fix:['تصليح وصيانة سيارات','Vehicle repairs'],cexp:['مصاريف الحاويات (تخليص وتنزيل)','Container costs'],sell:['مصاريف بيع وتسويق','Selling & marketing'],sal:['رواتب','Salaries'],staff:['إقامات وتأشيرات وتذاكر','Residency, visas & tickets'],rent:['إيجار المحل','Shop rent'],rtax:['ضريبة عقد الإيجار (البلدية)','Rent contract tax'],lic:['رسوم ترخيص ومعاملات حكومية','Licenses & government fees'],agent:['وكيل خدمات','Service agent'],util:['كهرباء وماء','Electricity & water'],tel:['اتصالات وإنترنت','Telecom & internet'],shop:['صيانة المحل','Shop maintenance'],equip:['عدة وتجهيزات','Tools & fit-out'],mach:['سيارة المحل والآليات','Shop vehicle & machinery'],bank:['رسوم بنك','Bank charges'],gen:['مصاريف عامة ونثرية','General & misc'],dep:['تأمينات مستردة (مش مصروف)','Refundable deposits (asset)'],jrep:['سداد لشريك / مبالغ مارّة','Partner repayment / pass-through'],wo:['شطب عهد وديون (خسارة)','Write-offs (loss)']},
  in:{local:['مبيعات محلية','Local sales'],cars:['بيع سيارات','Car sales'],svc:['صيانة','Service'],cont:['مبيعات حاويات','Container sales'],liq:['تصفية البضاعة','Stock liquidation'],rent:['إيجار من المستأجرين','Rent from tenants'],licin:['رسوم ترخيص من المستأجر','License fees from tenant'],other:['إيرادات أخرى','Other income'],ret:['مردودات (بالسالب)','Returns (negative)']}};
const SH_NOPL=['dep','jrep'];
const shCN=(k,c)=>{const x=(SH_CAT[k]||{})[c];return x?SL(x[0],x[1]):(c||'—')};
const shCatOpts=k=>Object.keys(SH_CAT[k]).filter(c=>!/^u[a-z]/.test(c)).map(c=>({v:c,l:shCN(k,c)}));
const shKN=k=>({in:SL('إيراد','Income'),out:SL('مصروف','Expense'),tr:SL('تحويل','Transfer'),cap:SL('رأس مال','Capital'),draw:SL('سحب شريك','Partner draw'),set:SL('رصيد مثبّت','Fixed balance')})[k]||k;
const shSave=()=>{save();render()};

function shCalc(){const s=SHP(),txm=new Map(s.tx.map(t=>[t.id,t])),cash=shAcc('cash').id,bank=shAcc('bank').id,ev=[];
  s.tx.forEach(t=>ev.push({d:t.d||'',o:t.k==='set'?1:0,t}));s.bank.forEach(b=>{if(!(b.x&&txm.has(b.x)))ev.push({d:b.d,o:0,b})});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o);
  const bal={},Y={},mb={},sets=[];(s.acc||[]).forEach(a=>bal[a.id]=0);const yr=y=>Y[y]||(Y[y]={in:{},out:{},inT:0,outT:0,np:0});
  for(const e of ev){if(e.b){bal[bank]=(bal[bank]||0)+e.b.v;bal[cash]=(bal[cash]||0)-e.b.v;mb[e.d.slice(0,7)]=bal[bank];continue}
    const t=e.t,a=+t.a||0;if(t.us&&(t.k==='in'||t.k==='out')){bal[t.acc]=(bal[t.acc]||0)+(t.k==='in'?a:-a);continue}const y=yr(t.d.slice(0,4));
    if(t.k==='in'){bal[t.acc]=(bal[t.acc]||0)+a;y.in[t.c]=(y.in[t.c]||0)+a;y.inT+=a}
    else if(t.k==='out'){bal[t.acc]=(bal[t.acc]||0)-a;y.out[t.c]=(y.out[t.c]||0)+a;if(SH_NOPL.includes(t.c))y.np+=a;else y.outT+=a}
    else if(t.k==='tr'){bal[t.acc]=(bal[t.acc]||0)-a;bal[t.to]=(bal[t.to]||0)+a}
    else if(t.k==='cap')bal[t.acc]=(bal[t.acc]||0)+a;
    else if(t.k==='draw')bal[t.acc]=(bal[t.acc]||0)-a;
    else if(t.k==='set'){const b0=bal[t.acc]||0;sets.push({t,b0,df:a-b0});bal[t.acc]=a}
    if(t.acc===bank||t.to===bank)mb[t.d.slice(0,7)]=bal[bank]}
  const lastB=s.bank.filter(b=>!b.g).slice(-1)[0]||null,pend=s.tx.filter(t=>(t.acc===bank||t.to===bank)&&!(t.bk&&t.bk.length)&&t.k!=='set');
  const inT=Object.values(Y).reduce((x,y)=>x+y.inT,0),outT=Object.values(Y).reduce((x,y)=>x+y.outT,0);
  return {bal,Y,mb,sets,lastB,pend,inT,outT,net:inT-outT}}

const shB64=u=>btoa(String.fromCharCode(...u));
async function shHash(pin,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return shB64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},k,256)))}
async function shSetPin(pin){const s=crypto.getRandomValues(new Uint8Array(16));SHP().pin={s:shB64(s),i:SH_IT,h:await shHash(pin,s,SH_IT)};save()}
async function shCheckPin(pin){const p=SHP().pin;if(!p)return false;return (await shHash(pin,ub64(p.s),p.i))===p.h}
A.shUnlock=async()=>{const i=$('#sh_pin'),pin=i?i.value:'';if(!pin)return;$('#sh_err').textContent=SL('جاري التحقق…','Checking…');
  if(await shCheckPin(pin)){ST.shOpen=DEK;ST.shShow=false;try{hidSet(true,true)}catch(e){}render()}else{await new Promise(r=>setTimeout(r,700));if($('#sh_err')){$('#sh_err').textContent=SL('الرمز غلط','Wrong PIN');$('#sh_pin').select()}}};
A.shPinNew=async(first)=>{const r=await askForm(first?'🔐 '+SL('اختار رمز سري للمحل','Choose a PIN for the shop'):'🔐 '+SL('تغيير الرمز السري','Change PIN'),[{k:'p1',l:SL('الرمز (4 أرقام أو أكثر)','PIN (4+ digits)'),t:'password',req:1},{k:'p2',l:SL('أعده مرة ثانية','Repeat it'),t:'password',req:1}],
  {ok:SL('حفظ الرمز','Save PIN'),note:SL('هالرمز بيفتح المحل وكل الشاشات المحمية (الوصية، سجل الأفراد، المذكرات، الشجرة، الطوارئ، الإرث). إذا نسيته بتقدر تفتح بباسورد البرنامج وتغيّره.','This PIN is only for the shop section. If you forget it, open with the app password and change it.'),check:v=>v.p1.length<4?SL('الرمز لازم 4 خانات على الأقل','At least 4 characters'):v.p1!==v.p2?SL('الرمزين مش متطابقين','PINs do not match'):null});
  if(!r)return false;await shSetPin(r.p1);ST.shOpen=DEK;render();toast('🔐 '+SL('انحفظ الرمز','PIN saved'));return true};
A.shForgot=async()=>{const r=await askForm('🔑 '+SL('افتح بباسورد البرنامج','Open with the app password'),[{k:'pw',l:SL('باسورد البرنامج','App password'),t:'password',req:1}],{ok:SL('فتح','Open'),check:async v=>{try{if(!await pinOK(v.pw))throw 0;return null}catch(e){return SL('الباسورد خطأ','Wrong password')}}});
  if(!r)return;ST.shOpen=DEK;ST.shShow=false;render();A.shPinNew()};
A.shLock=()=>{ST.shOpen=null;ST.shShow=false;closeM(true);render();toast('🔒 '+SL('انقفل المحل','Shop locked'))};
A.shEye=()=>{ST.shShow=!ST.shShow;try{hidSet(!ST.shShow,true)}catch(e){}render()};
A.shLang=()=>{SHP().lang=shEn()?'ar':'en';shSave()};
function shValid(d){return d&&d.kind==='jourish-shop'&&Array.isArray(d.tx)&&Array.isArray(d.bank)&&Array.isArray(d.acc)}
async function shImportData(d){if(d&&d.kind==='jourish-shop-daily')return shDayImport(d);d=d&&d.shop||d;if(!shValid(d))return info('هاد مش ملف محل صالح.');
  const old=SHP();if(old&&!(await ask('في بيانات محل موجودة. الاستيراد بيستبدلها كلها (الرمز السري بيضل نفسه). متأكد؟',{title:'استبدال بيانات المحل',ok:'استبدل',danger:true})))return;
  d.pin=old&&old.pin||null;if(old&&old.day&&!d.day)d.day=old.day;d.lang=d.lang||'ar';['emp','cont','cars','pt'].forEach(k=>d[k]=d[k]||[]);S.shop=d;save();
  if(!d.pin){if(!(await A.shPinNew(true))){render();return}}else{ST.shOpen=DEK;render()}
  info(`انستورد: ${d.tx.length} حركة، ${d.bank.length} سطر كشف، ${d.cars.length} سيارة. احذف ملف الاستيراد من جهازك هلأ، البيانات صارت مشفّرة جوّا ملفك.`,'✓ تم الاستيراد')}
A.shImport=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(e){return info('الملف مش مقروء.')}shImportData(d)};i.click()};
A.shNew=async()=>{const r=await askForm('🏪 قسم محل جديد',[{k:'nm',l:'اسم المحل',req:1},{k:'en',l:'الاسم بالإنجليزي'},{k:'bank',l:'اسم البنك',v:'البنك'},{k:'cash',l:'مين ماسك الكاش؟',v:'الصندوق'}]);if(!r)return;
  S.shop={v:1,kind:'jourish-shop',nm:r.nm,en:r.en,cur:'AED',lang:'ar',acc:[{id:'bank',ar:r.bank,en:'Bank',k:'bank'},{id:'p1',ar:r.cash,en:'Cash',k:'cash'},{id:'rcv',ar:'ديون على العملاء',en:'Customer debts',k:'rcv'}],pt:[],emp:[],cont:[],cars:[],tx:[],bank:[]};save();A.shPinNew(true)};

const SH_TABS=[['sum','🏠','الملخص','Summary'],['bank','🏦','البنك','Bank'],['out','💸','المصاريف','Expenses'],['in','💰','الإيرادات والمبيعات','Income & sales'],['cont','🚢','الحاويات','Containers'],['cars','🚗','السيارات','Cars'],['emp','👷','الموظفين','Staff'],['pt','🤝','الشركاء','Partners'],['usa','🌎','أمريكا والتصفية','USA & settlement'],['rep','📑','التقارير والميزانية','Reports'],['set','⚙️','الإعدادات','Settings']];
R.shop=()=>{const s=SHP();
  if(!s)return `<section class="panel hlock"><div class="hli">🏪</div><h3>المحل التجاري</h3><div class="mut" data-lgs="font-size:13px;line-height:1.8">قسم منفصل لحسابات محل: البنك، المصاريف، الإيرادات، الحاويات، السيارات والموظفين، وعليه رمز سري خاص فيه.</div><button class="btn full" data-lgs="margin-top:12px" data-lg-click="328">⬆ استيراد ملف المحل (JSON)</button><button class="btn sec full" data-lgs="margin-top:8px" data-lg-click="329">＋ ابدأ قسم فاضي</button></section>`;
  if(!s.pin&&!shOpen())return `<section class="panel hlock"><div class="hli">🏪🔐</div><h3>${esc(s.nm)}</h3><div class="mut">لازم تختار رمز سري للمحل قبل ما تفتحه.</div><button class="btn full" data-lgs="margin-top:12px" data-lg-click="330">اختار الرمز</button></section>`;
  if(!shOpen())return `<section class="panel hlock"><div class="hli">${s.logo?`<img class="shlogo big" src="${s.logo}" alt="">`:'🏪🔒'}</div><h3>${esc(s.nm)}</h3><div class="mut" data-lgs="font-size:13px;line-height:1.8">${SL('اكتب الرمز السري للمحل. بيضل مفتوح وانت متنقّل لحد ما تقفله بزر «🔒 قفل» أو ينقفل البرنامج، والأرقام بتطلع مخفية.','Enter the shop PIN. It locks when you leave and numbers start hidden.')}</div><input type="password" inputmode="numeric" id="sh_pin" data-lgs="margin-top:12px" data-lg-keydown="331" aria-label="الرمز" autocomplete="off"><div class="err" id="sh_err"></div><button class="btn full" data-lg-click="332">${SL('فتح','Open')}</button><button type="button" class="lnk" data-lgs="margin-top:8px" data-lg-click="333">${SL('نسيت الرمز؟ افتح بباسورد البرنامج','Forgot? Use the app password')}</button></section>`;
  const T=SH_TABS.some(x=>x[0]===ST.shTab)?ST.shTab:'sum',C=shCalc();
  return `<div class="shp" dir="${shEn()?'ltr':'rtl'}"><div class="shtop"><section class="mmhd"><div><b>${s.logo?`<img class="shlogo" src="${s.logo}" alt="">`:'🏪 '}${esc(shEn()&&s.en?s.en:s.nm)}</b><span>${s.tx.length} ${SL('حركة','entries')} · ${s.bank.length} ${SL('سطر كشف','statement lines')}</span></div>
   <div class="shtools"><button class="btn sec sm" data-lg-click="334" title="${SL('إظهار / إخفاء الأرقام','Show / hide numbers')}">${ST.shShow?'🙈 '+SL('أخفِ الأرقام','Hide'):'👁 '+SL('أظهر الأرقام','Show numbers')}</button><button class="btn sec sm" data-lg-click="335">${shEn()?'عربي':'English'}</button><button class="btn sm" data-lg-click="336" title="${SL('بيطبع الشاشة اللي قدامك بالفلاتر والفرز','Prints what you see, with filters and sorting')}">🖨 ${SL('اطبع هالشاشة','Print this screen')}</button><button class="btn sec sm" data-lg-click="337">🔒 ${SL('اقفل','Lock')}</button></div></section>
   <div class="shadd"><button class="btn sm" data-lg-click="338">＋ ${SL('مصروف','Expense')}</button><button class="btn sm" data-lg-click="339">＋ ${SL('إيراد / بيع','Income / sale')}</button><button class="btn sec sm" data-lg-click="340">＋ ${SL('راتب','Salary')}</button><button class="btn sec sm" data-lg-click="341">⇄ ${SL('تحويل','Transfer')}</button><button class="btn sec sm" data-lg-click="342">🤝 ${SL('رأس مال / سحب','Capital / draw')}</button></div>
   <div class="tabs shtabs">${SH_TABS.map(([k,i,a,e])=>`<span class="tab ${k===T?'on':''}" data-a="tab" data-t="shTab" data-v="${k}">${i} ${SL(a,e)}</span>`).join('')}</div>${shKpi(s,C)}</div><div id="shbody">${SH_R[T](s,C)}</div></div>`};
const SH_R={};
const shYears=s=>[...new Set(s.tx.map(t=>(t.d||'').slice(0,4)).filter(Boolean))].sort();
const shYSel=(s,key,all)=>{const ys=shYears(s),cur=ST[key]||(all?'all':ys[ys.length-1]);return `<select data-lg-change="343" data-x343_0="${key}" class="shy">${all?`<option value="all" ${cur==='all'?'selected':''}>${SL('كل السنين','All years')}</option>`:''}${ys.map(y=>`<option ${y===cur?'selected':''}>${y}</option>`).join('')}</select>`};
const shCurY=(s,key,all)=>{const ys=shYears(s);return ST[key]||(all?'all':ys[ys.length-1])};

SH_R.sum=(s,C)=>{const cash=shAcc('cash'),bank=shAcc('bank'),usa=shAcc('usa'),rcv=shAcc('rcv'),b=C.bal,uae=(b[cash.id]||0)+(b[bank.id]||0),ys=Object.keys(C.Y).sort(),cl=C.sets[0];
  const al=shAlerts(s,C);
  return (al.length?`<section class="panel shal">${al.map(a=>`<div class="${a.lvl||''}">${a.msg}</div>`).join('')}</section>`:'')+
  (cl?`<section class="panel"><h3>📌 ${SL('عند إنهاء العمل','At closing')} (${esc(cl.t.d)})</h3><div class="shkv"><div><small>${SL('الرصيد المثبّت حسب الملخص','Balance fixed per summary')}</small><b>${SN(cl.t.a)}</b></div><div><small>${SL('اللي طلع من القيود قبلها','Computed before it')}</small><b>${SN(cl.b0)}</b></div><div><small>${SL('فرق الإغلاق (مبالغ ما انسجلت)','Closing difference (unrecorded)')}</small><b class="${cl.df<0?'neg':''}">${SN(cl.df)}</b></div></div><div class="mut" data-lgs="font-size:12.5px;margin-top:6px">${esc(cl.t.ds||'')}</div>${shSetNow(s,C)}</section>`:'')+
  `<section class="panel"><h3>📊 ${SL('الإيرادات والمصاريف سنة بسنة','Income & expenses by year')}</h3>${ys.length?`<div class="tw"><table><thead><tr><th>${SL('السنة','Year')}</th><th class="n">${SL('الإيرادات','Income')}</th><th class="n">${SL('المصاريف','Expenses')}</th><th class="n">${SL('الفرق','Difference')}</th><th class="n">${SL('بنود مش مصاريف','Non-P&L items')}</th></tr></thead><tbody>${ys.map(y=>{const x=C.Y[y];return `<tr><td>${y}${cl&&y>cl.t.d.slice(0,4)?' <span class="pill">'+SL('بعد الإغلاق','after closing')+'</span>':''}</td><td class="n shlk" data-lg-click="344" data-x344_0="${y}">${SN(x.inT,0)}</td><td class="n shlk" data-lg-click="345" data-x345_0="${y}">${SN(x.outT,0)}</td><td class="n ${x.inT-x.outT<0?'neg':''}">${SN(x.inT-x.outT,0)}</td><td class="n mut">${x.np?SN(x.np,0):''}</td></tr>`}).join('')}</tbody><tfoot><tr><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${SN(C.inT,0)}</b></td><td class="n"><b>${SN(C.outT,0)}</b></td><td class="n"><b>${SN(C.net,0)}</b></td><td></td></tr></tfoot></table></div>`:`<span class="mut">${SL('ما في حركات بعد.','No entries yet.')}</span>`}
   <div class="mut" data-lgs="font-size:12px;margin-top:6px">${SL('مش ربح: الربح ما بينحسب إلا بعد تصفية موجودات أمريكا ومصاريفها (المرسل لأمريكا لسا ما تصفّى).','Not profit: profit is only known after the USA assets and costs are settled.')}</div></section>
  <div class="tool"><button class="btn sec sm" data-lg-click="346">🖨 ${SL('تقرير','Report')}</button></div>`};
function shAlerts(s,C){const A2=[];(s.emp||[]).filter(e=>!e.to).forEach(e=>{[['iq',SL('الإقامة','Residency')],['pp',SL('الجواز','Passport')]].forEach(([k,l])=>{const n=daysTo(e[k]);if(n!==null&&n<=30)A2.push({lvl:n<0?'bad':'warn',msg:`👷 ${l} ${esc(e.nm)}: ${n<0?SL('منتهية من ','expired ')+(-n)+SL(' يوم',' days ago'):SL('بتخلص بعد ','expires in ')+n+SL(' يوم',' days')+' ('+e[k]+')'}`})})});
  if(C.lastB){const n=-daysTo(C.lastB.d);if(n>45)A2.push({lvl:'warn',msg:'🏦 '+SL('آخر كشف بنك محمّل بتاريخ ','Last bank statement is from ')+C.lastB.d+SL('. حمّل الكشوف الجديدة من صفحة البنك.','. Upload new statements in the Bank tab.')})}
  if(C.pend.length)A2.push({lvl:'',msg:'⏳ '+C.pend.length+SL(' حركة بنك لسا مش ظاهرة بالكشف.',' bank entries not yet in a statement.')});return A2}

SH_R.bank=(s,C)=>{const bank=shAcc('bank'),cash=shAcc('cash'),txm=new Map(s.tx.map(t=>[t.id,t])),y=shCurY(s,'shYb',false),view=ST.shBv||'lines';
  const months={};s.bank.forEach(b=>{const m=b.d.slice(0,7),o=months[m]||(months[m]={n:0,lk:0,g:0,end:null});o.n++;if(b.x&&txm.has(b.x))o.lk++;if(b.g)o.g++;o.end=b.b});
  const L2=s.bank.filter(b=>b.d.slice(0,4)===y);
  return sumBox({l:'🏦 '+esc(shAN(bank.id)),v:SN(C.bal[bank.id]||0)+' '+s.cur,s:C.lastB?SL('رصيد آخر كشف ','Last statement balance ')+SN(C.lastB.b)+' · '+C.lastB.d:''},[{l:SL('أسطر الكشف','Statement lines'),v:s.bank.filter(b=>!b.g).length},{l:SL('مربوطة بقيود','Linked to entries'),v:s.bank.filter(b=>b.x&&txm.has(b.x)).length},{l:SL('معلّقة (مش بالكشف)','Pending (not in statement)'),v:C.pend.length,c:C.pend.length?'neg':''}])+
  `<div class="tool"><button class="btn" data-lg-click="347">⬆ ${SL('حمّل كشف بنك (PDF أو Excel)','Upload bank statement (PDF or Excel)')}</button><button class="btn sec sm" data-lg-click="348">🔗 ${SL('اربط تلقائياً','Auto-link')}</button><span data-lgs="flex:1"></span>
   <span class="tab ${view==='lines'?'on':''}" data-a="tab" data-t="shBv" data-v="lines">${SL('الحركات','Lines')}</span><span class="tab ${view==='rec'?'on':''}" data-a="tab" data-t="shBv" data-v="rec">${SL('المطابقة الشهرية','Monthly reconciliation')}</span></div>`+
  (C.pend.length?`<section class="panel"><h3>⏳ ${SL('حركات بنك مش ظاهرة بالكشف بعد','Bank entries not yet in a statement')}</h3>${shTxTable(C.pend)}</section>`:'')+
  (view==='rec'?shRec(s,C):
  `<section class="panel"><h3>🧾 ${SL('حركات الكشف','Statement lines')} ${shYSel(s,'shYb',false)}</h3>${L2.length?`<div class="tw"><table><thead><tr><th>${SL('التاريخ','Date')}</th><th>${SL('الحركة','Type')}</th><th class="n">${SL('المبلغ','Amount')}</th><th class="n">${SL('الرصيد','Balance')}</th><th>${SL('مربوطة بـ','Linked to')}</th><th></th></tr></thead><tbody>${L2.slice().reverse().map(b=>{const t=b.x&&txm.get(b.x);
    return `<tr class="${b.g?'shgap':''}"><td>${b.d}</td><td><b>${esc(b.t)}</b><div class="mut shdet">${esc(b.ds||'')}</div></td><td class="n ${b.v<0?'neg':'pos'}">${SN(b.v)}</td><td class="n">${SN(b.b)}</td><td>${b.g?'⚠️ '+SL('كشف ناقص (فرق رصيد)','missing statement (balance gap)'):t?`<a class="lnk" data-lg-click="349" data-x349_0="${t.id}">${esc(shTxL(t))}</a>`:`<span class="mut">⇄ ${b.v>0?SL('إيداع من ','deposit from '):SL('سحب لـ ','withdrawal to ')}${esc(shAN(cash.id))}</span>`}</td><td>${b.g?'':`<button class="btn sec sm" data-lg-click="350" data-x350_0="${b.id}">${t?SL('تعديل الربط','Relink'):SL('ربط','Link')}</button>`}</td></tr>`}).join('')}</tbody></table></div>`:`<span class="mut">${SL('ما في حركات بهالسنة.','No lines this year.')}</span>`}</section>`)};
const shTxL=t=>(t.k==='in'||t.k==='out'?shCN(t.k,t.c):shKN(t.k))+(t.ds?' · '+t.ds:'');
function shTxTable(rows,opt={}){const s=SHP();return `<div class="tw"><table><thead><tr><th>${SL('التاريخ','Date')}</th><th>${SL('البيان','Description')}</th><th>${SL('التصنيف','Category')}</th><th class="n">${SL('المبلغ','Amount')}</th><th>${SL('الحساب','Account')}</th><th>${SL('مربوط بـ','Linked')}</th></tr></thead><tbody>${rows.map(t=>`<tr data-lg-click="351" data-x351_0="${t.id}" data-lgs="cursor:pointer"><td>${esc(t.d||'')}</td><td>${esc(t.ds||'')}${t.nod?' <span class="pill" title="'+SL('التاريخ مش مكتوب بالملف','date missing in the file')+'">❔</span>':''}</td><td>${t.k==='in'||t.k==='out'?esc(shCN(t.k,t.c)):esc(shKN(t.k))}</td><td class="n ${t.k==='out'||(t.k==='in'&&t.a<0)?'neg':''}">${SN(t.a)}</td><td>${esc(shAN(t.acc))}${t.k==='tr'?' → '+esc(shAN(t.to)):''}${t.bk&&t.bk.length?' 🔗':''}</td><td class="mut">${[t.em&&'👷 '+esc(shEN(t.em)),t.ct&&'🚢 '+esc(t.ct),t.car&&'🚗 '+esc(shCarL(shCar(t.car))),t.pa&&'👤 '+esc(t.pa),t.pt&&'🤝 '+esc(shPN(t.pt)),t.by&&'✋ '+esc(t.by)].filter(Boolean).join(' · ')}</td></tr>`).join('')}</tbody></table></div>`}
A.shLn=async id=>{const s=SHP(),b=s.bank.find(x=>x.id===id);if(!b)return;const bank=shAcc('bank').id,cash=shAcc('cash').id,dd=(x,y)=>Math.abs((new Date(x)-new Date(y))/864e5);
  const sv=t=>t.k==='in'||t.k==='cap'?t.a:t.k==='tr'?(t.to===bank?t.a:-t.a):-t.a;
  const cand=s.tx.filter(t=>t.k!=='set'&&Math.abs(sv(t)-b.v)<0.01&&dd(t.d,b.d)<=30&&(t.id===b.x||!(t.bk&&t.bk.length))).slice(0,30);
  const o=[{v:'',l:'⇄ '+SL('إيداع/سحب نقدي (بدون قيد)','Cash deposit/withdrawal (no entry)')},...cand.map(t=>({v:t.id,l:`${t.d} · ${shTxL(t)} · ${fmt(t.a)}`})),{v:'_new',l:'＋ '+SL('سجّل قيد جديد لهالحركة','Record a new entry for this line')}];
  const r=await askForm('🔗 '+SL('ربط حركة الكشف','Link statement line'),[{k:'x',l:`${b.d} · ${b.t} · ${fmt(b.v)}`,t:'select',o,v:b.x||''}],{ok:SL('حفظ','Save')});if(!r)return;
  if(r.x==='_new')return A.shAdd(b.v<0?'out':'in',{d:b.d,a:Math.abs(b.v),acc:bank,ds:b.t,_line:b.id});
  shUnlinkLine(b);if(r.x){const t=s.tx.find(x=>x.id===r.x);shLinkTx(t,[b])}shSave()};
function shUnlinkLine(b){const s=SHP();if(b.x){const t=s.tx.find(x=>x.id===b.x);if(t&&t.bk){t.bk=t.bk.filter(i=>i!==b.id);if(!t.bk.length){delete t.bk;if(t.acc===shAcc('bank').id&&t.k!=='tr')t.acc=shAcc('cash').id}}}delete b.x}
function shLinkTx(t,lines){const bank=shAcc('bank').id;if(!t)return;if(t.k==='tr'){if(t.to!==bank&&t.acc!==bank){if(lines[0].v>0)t.to=bank;else t.acc=bank}}else t.acc=bank;t.bk=[...new Set([...(t.bk||[]),...lines.map(b=>b.id)])];lines.forEach(b=>b.x=t.id)}
function shAutoLinkRun(){const s=SHP(),bank=shAcc('bank').id,txm=new Map(s.tx.map(t=>[t.id,t]));let n=0;
  const pend=s.tx.filter(t=>(t.acc===bank||t.to===bank)&&!(t.bk&&t.bk.length)&&t.k!=='set'),sv=t=>t.k==='in'||t.k==='cap'?t.a:t.k==='tr'?(t.to===bank?t.a:-t.a):-t.a;
  for(const t of pend){let best=null;for(const b of s.bank){if(b.g||(b.x&&txm.has(b.x))||Math.abs(b.v-sv(t))>0.01)continue;const x=Math.abs((new Date(b.d)-new Date(t.d))/864e5);if(x<=10&&(!best||x<best[0]))best=[x,b]}
    if(best){shLinkTx(t,[best[1]]);n++}}return n}
A.shAutoLink=()=>{const n=shAutoLinkRun();if(n)shSave();toast(n?'🔗 '+n+SL(' حركة انربطت',' linked'):SL('ما في شي جديد ينربط','Nothing new to link'))};
function shStParse(R){let hi=R.findIndex(r=>r&&r.some(c=>/تاريخ|date/i.test(String(c||'')))&&r.some(c=>/رصيد|balance/i.test(String(c||''))));if(hi<0)return null;
  const H=R[hi].map(h=>String(h||'').trim()),f=re=>H.findIndex(h=>re.test(h));
  const cd=H.findIndex(h=>/تاريخ|date/i.test(h)&&!/القيمة|value/i.test(h)),ct=f(/نوع|type|description/i),cs=f(/التفاصيل|details|narrat|reference|remark/i),cdr=f(/مدين|سحب|debit|withdraw/i),ccr=f(/دائن|إيداع|ايداع|credit|deposit/i),cb=f(/رصيد|balance/i);
  if(cd<0||cb<0||(cdr<0&&ccr<0))return null;const pn=v=>typeof v==='number'?v:+(String(v||'').replace(/[^\d.\-]/g,''))||0;
  return R.slice(hi+1).map(r=>({d:xDate(r[cd]),t:String(r[ct]??'').trim(),ds:String(r[cs]??'').trim(),v:Math.round((pn(r[ccr])-pn(r[cdr]))*100)/100,b:Math.round(pn(r[cb])*100)/100})).filter(x=>x.d&&(x.v||x.b))}
function shStMerge(rows){const s=SHP(),key=b=>b.d+'|'+b.v.toFixed(2)+'|'+b.b.toFixed(2),have=new Set(s.bank.filter(b=>!b.g).map(key));let add=0;
  rows.forEach(r=>{if(have.has(key(r)))return;have.add(key(r));s.bank.push({id:uid(),...r});add++});
  const L0=s.bank.filter(b=>!b.g).map((b,i)=>[b,i]).sort((x,y)=>x[0].d<y[0].d?-1:x[0].d>y[0].d?1:x[1]-y[1]).map(x=>x[0]),out=[];let prev=null;
  for(const b of L0){const p=prev===null?0:prev;if(Math.abs(p+b.v-b.b)>0.01)out.push({id:uid(),d:b.d,t:'GAP',ds:'فرق رصيد (كشف ناقص قبل هالحركة)',v:Math.round((b.b-b.v-p)*100)/100,b:Math.round((b.b-b.v)*100)/100,g:1});out.push(b);prev=b.b}
  s.bank=out;return add}
A.shStUp=()=>{const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv';i.onchange=async()=>{const f=i.files[0];if(!f)return;
  try{await loadJs('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js')}catch(e){return info(SL('ما قدرنا نحمّل أداة الإكسل. تأكد من الإنترنت.','Could not load the Excel tool.'))}
  const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});let rows=null;for(const n of wb.SheetNames){rows=shStParse(XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true}));if(rows&&rows.length)break}
  if(!rows||!rows.length)return info(SL('ما لقينا أعمدة الكشف (التاريخ، مدين، دائن، الرصيد).','Statement columns not found (date, debit, credit, balance).'));
  const n=shStMerge(rows),k=shAutoLinkRun();shSave();info(`${n} ${SL('سطر جديد انضاف','new lines added')} (${rows.length-n} ${SL('موجودين من قبل','already there')}). ${k?k+SL(' حركة انربطت تلقائياً.',' auto-linked.'):''}`,'🏦 '+SL('كشف البنك','Bank statement'))};i.click()};

const SH_DIMS=[['em','👷','الموظف','Employee'],['ct','🚢','الحاوية','Container'],['pa','👤','الطرف','Party'],['by','✋','مين دفع','Paid by'],['y','📅','السنة','Year'],['m','🗓','الشهر','Month']];
const SH_DPREF={sal:'em',staff:'em',cont:'ct',cexp:'ct',buy:'ct',rent:'pa'};
function shDk(t,d){const v=d==='em'?(t.em?shEN(t.em):''):d==='ct'?(t.ct||''):d==='pa'?(t.pa||''):d==='by'?(t.by||''):d==='y'?(t.d||'').slice(0,4):(t.d||'').slice(0,7);return v||'—'}
function shDimsFor(rows,y){return SH_DIMS.filter(([d])=>{if(d==='y')return y==='all';const ks=new Set(rows.map(t=>shDk(t,d)));if(d==='m')return y!=='all'&&ks.size>1;ks.delete('—');return ks.size>=1&&rows.some(t=>shDk(t,d)!=='—')&&(ks.size>1||rows.some(t=>shDk(t,d)==='—'))})}
const shListTab=k=>(s,C)=>{const P=k==='out'?'o':'i',yk='shY'+P,ck='shC'+P,dk='shD'+P,vk='shV'+P,qk='shQ'+P,y=shCurY(s,yk,true),fc=ST[ck]||'',q=(ST[qk]||'').trim().toLowerCase();
  const rows=s.tx.filter(t=>t.k===k&&!t.us&&(y==='all'||(t.d||'').startsWith(y))),byC={},nC={};rows.forEach(t=>{byC[t.c]=(byC[t.c]||0)+t.a;nC[t.c]=(nC[t.c]||0)+1});
  const plT=rows.filter(t=>!SH_NOPL.includes(t.c)).reduce((x,t)=>x+t.a,0),cats=Object.entries(byC).sort((a,b)=>b[1]-a[1]),mx=Math.max(1,...cats.map(x=>Math.abs(x[1])));
  let L1=rows.filter(t=>!fc||t.c===fc);const dims=fc?shDimsFor(L1,y):[];
  let dim=dims.some(x=>x[0]===ST[dk])?ST[dk]:(dims.find(x=>x[0]===SH_DPREF[fc])||dims[0]||[''])[0];
  const grp={};if(dim)L1.forEach(t=>{const g=shDk(t,dim),o=grp[g]||(grp[g]={v:0,n:0});o.v+=t.a;o.n++});
  const gv=dim&&ST[vk]!=null&&grp[ST[vk]]?ST[vk]:'';
  const sel=L1.filter(t=>(!gv||shDk(t,dim)===gv)&&(!q||((t.ds||'')+' '+(t.pa||'')+' '+(t.by||'')+' '+(t.em?shEN(t.em):'')+' '+(t.ct||'')).toLowerCase().includes(q))).sort((a,b)=>(b.d||'').localeCompare(a.d||'')),tot=sel.reduce((x,t)=>x+t.a,0);
  const ds=sel.map(t=>t.d).filter(Boolean).sort(),base=gv?L1.reduce((x,t)=>x+t.a,0):fc?rows.reduce((x,t)=>x+t.a,0):0;
  const ttl=[fc&&esc(shCN(k,fc)),gv&&esc(gv)].filter(Boolean).join(' › ')||SL('كل الحركات','All entries');
  return `<section class="panel shflt"><div class="shfh"><h3>${k==='out'?'💸 '+SL('المصاريف','Expenses'):'💰 '+SL('الإيرادات والمبيعات','Income & sales')}</h3>${shYSel(s,yk,true)}<input class="shsq" placeholder="🔍 ${SL('بحث بالبيان أو الاسم','Search description or name')}" value="${esc(ST[qk]||'')}" data-lg-keydown="352" data-x352_0="${qk}" data-lg-change="353" data-x353_0="${qk}">${ST[ck]||ST[qk]||(ST[yk]&&ST[yk]!=='all')?`<button type="button" class="btn sec sm shclr" data-lg-click="354" data-x354_0="${ck}" data-x354_1="${vk}" data-x354_2="${dk}" data-x354_3="${qk}" data-x354_4="${yk}">✕ ${SL('مسح الفرز','Clear filters')}</button>`:''}<span class="mut shtot">${SL('المجموع','Total')} <b>${SN(plT,0)}</b> · ${rows.length} ${SL('حركة','entries')}</span></div>
   <div class="shcat"><button class="shc ${!fc?'on':''}" data-lg-click="355" data-x355_0="${ck}" data-x355_1="${vk}"><span>${SL('الكل','All')}</span><b>${SN(rows.reduce((x,t)=>x+t.a,0),0)}</b><small>${rows.length}</small></button>${cats.map(([c,v])=>`<button class="shc ${fc===c?'on':''} ${SH_NOPL.includes(c)?'np':''}" data-lg-click="356" data-x356_0="${ck}" data-x356_1="${ck}" data-x356_2="${c}" data-x356_3="${c}" data-x356_4="${vk}" data-x356_5="${dk}"><span>${esc(shCN(k,c))}</span><b>${SN(v,0)}</b><small>${nC[c]} ${SL('حركة','')}${SH_NOPL.includes(c)?' · '+SL('مش مصروف','not P&L'):''}</small><i data-lgs="width:${Math.round(Math.abs(v)/mx*100)}%"></i></button>`).join('')}</div>
   ${fc&&dims.length?`<div class="shsub"><div class="shdt">${SL('فرز','Split by')}: ${dims.map(([d,i,a2,e])=>`<span class="tab ${d===dim?'on':''}" data-lg-click="357" data-x357_0="${dk}" data-x357_1="${d}" data-x357_2="${vk}">${i} ${SL(a2,e)}</span>`).join('')}</div>
    <div class="shchips"><button class="sch ${!gv?'on':''}" data-lg-click="358" data-x358_0="${vk}"><span>${SL('الكل','All')}</span><b>${SN(L1.reduce((x,t)=>x+t.a,0),0)}</b></button>${Object.entries(grp).sort((a,b)=>dim==='y'||dim==='m'?b[0].localeCompare(a[0]):b[1].v-a[1].v).map(([g,o])=>`<button class="sch ${gv===g?'on':''}" data-lg-click="359" data-x359_0="${vk}" data-x359_1="${JSON.stringify(g).replace(/'/g,"\\u0027")}"><span>${esc(g)}</span><b>${SN(o.v,0)}</b><i>${o.n}</i></button>`).join('')}</div></div>`:''}</section>
  <section class="shres">${sumBox({l:'🧾 '+ttl,v:SN(tot)+' '+s.cur,s:sel.length+' '+SL('حركة','entries')+(ds.length?' · '+ds[0]+' → '+ds[ds.length-1]:'')},[{l:SL('متوسط الحركة','Average'),v:sel.length?SN(tot/sel.length,0):'—'},base?{l:SL('من المجموع','Share'),v:Math.round(tot/base*100)+'%'}:null,{l:SL('أكبر حركة','Largest'),v:sel.length?SN(Math.max(...sel.map(t=>t.a)),0):'—'}])}
   <section class="panel">${sel.length?shTxTable(sel.slice(0,ST.shMore||300))+(sel.length>(ST.shMore||300)?`<button class="btn sec sm" data-lg-click="360">${SL('عرض المزيد','Show more')} (${sel.length-(ST.shMore||300)})</button>`:''):`<span class="mut">${SL('ما في حركات.','No entries.')}</span>`}</section></section>`};
SH_R.out=shListTab('out');SH_R.in=shListTab('in');

const shAccOpts=(ex)=>(SHP().acc||[]).filter(a=>a.k!=='rcv'||ex).map(a=>({v:a.id,l:shAN(a.id)}));
const shDash=[{v:'',l:'—'}];
A.shAdd=async(k,pre={},edit)=>{const s=SHP(),t=edit||pre,cash=shAcc('cash').id,emps=(s.emp||[]).filter(e=>!e.to||(edit&&edit.em===e.id)),conts=s.cont||[],carDl=(s.cars||[]).slice(-400).map(shCarL);
  const F=[{k:'d',l:SL('التاريخ','Date'),t:'date',v:t.d||today(),req:1},{k:'a',l:SL('المبلغ','Amount')+' ('+s.cur+')',t:'number',v:t.a??'',req:1}];
  if(k==='out'||k==='in'){F.push({k:'c',l:SL('التصنيف','Category'),t:'select',o:shCatOpts(k),v:t.c||(k==='out'?'gen':'local')},{k:'acc',l:k==='out'?SL('مدفوع من','Paid from'):SL('انقبض لـ','Received into'),t:'select',o:shAccOpts(),v:t.acc||cash},{k:'ds',l:SL('البيان','Description'),v:t.ds||'',wide:1},
    {k:'ct',l:'🚢 '+SL('حاوية (اختياري)','Container (optional)'),t:'select',o:shDash.concat(conts.map(c=>({v:c.id,l:c.id+(c.nm?' · '+c.nm:'')}))),v:t.ct||''},{k:'car',l:'🚗 '+SL('سيارة (اختياري)','Car (optional)'),dl:carDl,v:shCarL(shCar(t.car))},
    {k:'pa',l:'👤 '+(k==='out'?SL('الجهة / المورد','Payee'):SL('الزبون / المستأجر','Customer / tenant')),v:t.pa||'',dl:[...new Set(s.tx.map(x=>x.pa).filter(Boolean))].slice(-100)});
    if(k==='out')F.push({k:'em',l:'👷 '+SL('موظف (اختياري)','Employee (optional)'),t:'select',o:shDash.concat(emps.map(e=>({v:e.id,l:e.nm}))),v:t.em||''});
    if(k==='out'&&!edit)F.push({k:'nc',l:SL('سجّلها سيارة جديدة بالسجل؟','Add as a new car record?'),t:'select',o:[{v:'',l:SL('لا','No')},{v:'1',l:SL('نعم (للمشتريات)','Yes (purchases)')}],v:''})}
  else if(k==='sal'){F.push({k:'em',l:'👷 '+SL('الموظف','Employee'),t:'select',o:emps.map(e=>({v:e.id,l:e.nm})),v:t.em||(emps[0]||{}).id||'',req:1},{k:'mo',l:SL('عن شهر','For month'),v:t.mo||today().slice(0,7)},{k:'acc',l:SL('مدفوع من','Paid from'),t:'select',o:shAccOpts(),v:t.acc||cash})}
  else if(k==='tr'){F.push({k:'acc',l:SL('من','From'),t:'select',o:shAccOpts(1),v:t.acc||cash},{k:'to',l:SL('إلى','To'),t:'select',o:shAccOpts(1),v:t.to||shAcc('bank').id},{k:'ds',l:SL('البيان','Description'),v:t.ds||'',wide:1},{k:'usd',l:SL('بالدولار (اختياري)','In USD (optional)'),t:'number',v:t.usd||''})}
  else if(k==='cap'||k==='draw'){F.push({k:'kk',l:SL('النوع','Type'),t:'select',o:[{v:'cap',l:shKN('cap')},{v:'draw',l:shKN('draw')}],v:k},{k:'pt',l:'🤝 '+SL('الشريك','Partner'),t:'select',o:(s.pt||[]).map(p=>({v:p.id,l:shPN(p.id)})),v:t.pt||((s.pt||[])[0]||{}).id||''},{k:'acc',l:SL('الحساب','Account'),t:'select',o:shAccOpts(),v:t.acc||cash},{k:'ds',l:SL('البيان','Description'),v:t.ds||'',wide:1})}
  else if(k==='set'){F.push({k:'acc',l:SL('الحساب','Account'),t:'select',o:shAccOpts(1),v:t.acc||cash},{k:'ds',l:SL('البيان','Description'),v:t.ds||'',wide:1})}
  if(emps.length===0&&k==='sal')return info(SL('ضيف الموظفين أول من تبويب «الموظفين».','Add staff first in the Staff tab.'));
  const title=(edit?'✏️ ':'＋ ')+({out:SL('مصروف','Expense'),in:SL('إيراد / بيع','Income / sale'),sal:SL('راتب','Salary'),tr:SL('تحويل بين الحسابات','Transfer'),cap:SL('رأس مال / سحب شريك','Capital / partner draw'),draw:SL('رأس مال / سحب شريك','Capital / partner draw'),set:SL('رصيد مثبّت','Fixed balance')})[k];
  const note=(edit?`<button type="button" class="btn red sm" data-lg-click="361" data-x361_0="${edit.id}">${SL('حذف','Delete')}</button> `:'')+(t.src?`<span class="mut">${SL('المصدر: ','Source: ')}${esc(t.src)}</span>`:'')+(k==='set'?' '+SL('الرصيد بهالتاريخ بيتثبّت على هالمبلغ، والفرق عن القيود بينعرض بالملخص.','The account balance is fixed to this amount on this date; the difference shows on the summary.'):'');
  const r=await askForm(title,F,{ok:edit?SL('حفظ','Save'):SL('إضافة','Add'),note,check:v=>num(v.a)||k==='set'?(k==='tr'&&v.acc===v.to?SL('اختار حسابين مختلفين','Pick two different accounts'):null):SL('اكتب المبلغ','Enter the amount')});if(!r)return;
  const o={d:r.d,a:num(r.a)};let kk=k;
  if(k==='out'||k==='in'){Object.assign(o,{c:r.c,acc:r.acc,ds:r.ds,ct:r.ct,pa:r.pa,em:r.em});const car=(s.cars||[]).find(c=>shCarL(c)===r.car);o.car=car?car.id:'';
    if(k==='out'&&r.nc==='1'){const nc={id:uid(),nm:r.ds||SL('سيارة','Car'),pd:r.d,aed:o.a,ct:r.ct,st:SL('جديدة','New')};s.cars.push(nc);o.car=nc.id}
    if(k==='in'&&car&&(r.c==='cars'||r.c==='cont'||r.c==='local')){car.st='Sold';car.sold={p:o.a,d:r.d,b:r.pa||''}}}
  else if(k==='sal'){kk='out';Object.assign(o,{c:'sal',em:r.em,acc:r.acc,ds:SL('راتب ','Salary ')+shEN(r.em)+' '+r.mo,mo:r.mo})}
  else if(k==='tr')Object.assign(o,{acc:r.acc,to:r.to,ds:r.ds,usd:num(r.usd)||''});
  else if(k==='cap'||k==='draw'){kk=r.kk;Object.assign(o,{pt:r.pt,acc:r.acc,ds:r.ds})}
  else if(k==='set')Object.assign(o,{acc:r.acc,ds:r.ds});
  Object.keys(o).forEach(x=>{if(o[x]===''||o[x]==null)delete o[x]});
  let tx;if(edit){['c','acc','to','ds','ct','pa','em','car','pt','usd','mo'].forEach(x=>delete edit[x]);Object.assign(edit,o,{k:kk});tx=edit;
    const bank=shAcc('bank').id;if(tx.bk&&tx.bk.length&&tx.acc!==bank&&tx.to!==bank){s.bank.forEach(b=>{if(tx.bk.includes(b.id))delete b.x});delete tx.bk}}
  else{tx={id:uid(),k:kk,...o};s.tx.push(tx)}
  if(pre._line){const b=s.bank.find(x=>x.id===pre._line);if(b){shUnlinkLine(b);shLinkTx(tx,[b])}}else shAutoLinkRun();
  shSave();toast(edit?'✓ '+SL('تعدّل','Saved'):'✓ '+SL('انضاف','Added'))};
A.shEd=id=>{const t=SHP().tx.find(x=>x.id===id);if(!t)return;A.shAdd(t.k==='out'&&t.c==='sal'&&t.mo?'sal':t.k==='draw'?'cap':t.k,{},t)};
A.shDel=async id=>{const s=SHP(),i=s.tx.findIndex(x=>x.id===id);if(i<0)return;const t=s.tx[i],lines=s.bank.filter(b=>b.x===id);
  if(!(await ask(SL('تحذف هالحركة؟','Delete this entry?')+(lines.length?' '+SL('وبتنفك عن سطر الكشف.','It will be unlinked from the statement line.'):''),{danger:true,ok:SL('حذف','Delete')})))return;
  s.tx.splice(i,1);lines.forEach(b=>delete b.x);shSave();toast(SL('انحذفت','Deleted'),()=>{s.tx.splice(i,0,t);lines.forEach(b=>b.x=id);shSave()})};

SH_R.cont=(s,C)=>{const R2=(s.cont||[]).map(c=>{const cars=(s.cars||[]).filter(x=>x.ct===c.id),sales=s.tx.filter(t=>t.k==='in'&&t.ct===c.id).reduce((x,t)=>x+t.a,0),cexp=s.tx.filter(t=>t.k==='out'&&t.ct===c.id).reduce((x,t)=>x+t.a,0);
    return {c,n:cars.length,sold:cars.filter(x=>/sold/i.test(x.st||'')).length,usd:cars.reduce((x,v)=>x+(+v.usd||0),0),aed:cars.reduce((x,v)=>x+(+v.aed||0)+(+v.cost||0),0),sales,cexp}});
  const op=ST.shCt&&R2.find(x=>x.c.id===ST.shCt);
  return `<section class="panel"><h3>🚢 ${SL('الحاويات','Containers')} (${R2.length})</h3><div class="mut" data-lgs="font-size:12.5px;margin-bottom:6px">${SL('للاطلاع: الشراء من سجل السيارات، والمبيعات من الإيرادات المربوطة بالحاوية.','For reference: purchases come from car records, sales from income linked to the container.')}</div>${R2.length?`<div class="tw"><table><thead><tr><th>${SL('الحاوية','Container')}</th><th>${SL('التاريخ','Date')}</th><th class="n">${SL('سيارات','Cars')}</th><th class="n">${SL('الشراء $','Purchase $')}</th><th class="n">${SL('الكلفة درهم','Cost AED')}</th><th class="n">${SL('المبيعات','Sales')}</th><th class="n">${SL('الفرق','Margin')}</th></tr></thead><tbody>${R2.map(x=>`<tr data-lg-click="362" data-x362_0="${x.c.id}" data-x362_1="${x.c.id}" data-lgs="cursor:pointer" class="${op&&op.c.id===x.c.id?'picked':''}"><td><b>${esc(x.c.id)}</b> ${esc(x.c.nm||'')}${x.c.no?' <span class="mut">'+esc(x.c.no)+'</span>':''}</td><td>${esc(x.c.d||'')}</td><td class="n">${x.n} <span class="mut">(${x.sold} ${SL('مباعة','sold')})</span></td><td class="n">${SN(x.usd,0)}</td><td class="n">${SN(x.aed,0)}</td><td class="n">${SN(x.sales,0)}</td><td class="n ${x.sales-x.aed-x.cexp<0?'neg':'pos'}">${SN(x.sales-x.aed-x.cexp,0)}</td></tr>`).join('')}</tbody></table></div>`:`<span class="mut">${SL('ما في حاويات.','No containers.')}</span>`}<div class="tool"><button class="btn sec sm" data-lg-click="363">＋ ${SL('حاوية','Container')}</button>${op?`<button class="btn sec sm" data-lg-click="364" data-x364_0="${op.c.id}">✏️ ${esc(op.c.id)}</button>`:''}</div></section>`+
  (op?`<section class="panel"><h3>🚗 ${SL('سيارات','Cars in')} ${esc(op.c.id)}</h3>${shCarTable((s.cars||[]).filter(x=>x.ct===op.c.id))}</section><section class="panel"><h3>💰 ${SL('مبيعات','Sales of')} ${esc(op.c.id)}</h3>${shTxTable(s.tx.filter(t=>t.ct===op.c.id).sort((a,b)=>(b.d||'').localeCompare(a.d||'')))}</section>`:'')};
A.shCont=id=>{const s=SHP(),c=id?s.cont.find(x=>x.id===id):null;openForm(c?'✏️ '+c.id:'＋ '+SL('حاوية','Container'),[{k:'id',l:SL('الرمز (مثلاً C11)','Code (e.g. C11)'),t:'text',req:1},{k:'nm',l:SL('الاسم','Name'),t:'text'},{k:'no',l:SL('رقم الحاوية','Container no.'),t:'text'},{k:'d',l:SL('تاريخ الشحن','Ship date'),t:'date'},{k:'st',l:SL('الحالة','Status'),t:'text'}],c||{},o=>{if(c)Object.assign(c,o);else{if(s.cont.some(x=>x.id===o.id))return toast(SL('الرمز موجود','Code exists'),null,true);s.cont.push(o)}})};
function shCarTable(rows){return `<div class="tw"><table><thead><tr><th>📷</th><th>#</th><th>Lot</th><th>${SL('السيارة','Car')}</th><th>${SL('الحاوية','Cont.')}</th><th class="n">$</th><th class="n">${SL('الكلفة','Cost')}</th><th>${SL('الحالة','Status')}</th><th>${SL('البيع','Sale')}</th></tr></thead><tbody>${rows.map(c=>`<tr data-lg-click="365" data-x365_0="${c.id}" data-lgs="cursor:pointer"><td class="shph" data-lg-click="366" data-x366_0="${c.id}">${shCarTh(c)}</td><td>${esc(c.ser??'')}</td><td>${esc(c.lot||'')}</td><td>${esc(c.nm||'')} ${c.yr&&!String(c.nm||'').includes(c.yr)?esc(c.yr):''}</td><td>${esc(c.ct||'')}</td><td class="n">${c.usd?SN(c.usd,0):''}</td><td class="n">${c.aed?SN((+c.aed||0)+(+c.cost||0),0):''}</td><td><span class="pill">${esc(c.st||'')}</span></td><td class="mut">${c.sold?SN(c.sold.p,0)+' · '+esc(c.sold.d||'')+' '+esc(c.sold.b||''):esc(String(c.note||'').replace(/^No-USA:\s*\d+\s*\|\s*/,'').slice(0,40))}</td></tr>`).join('')}</tbody></table></div>`}
SH_R.cars=(s,C)=>{const q=(ST.shQ||'').trim().toLowerCase(),fs=ST.shCs||'',sts=[...new Set((s.cars||[]).map(c=>c.st||''))].filter(Boolean);
  const rows=(s.cars||[]).filter(c=>(!fs||c.st===fs)&&(!q||[c.nm,c.lot,c.vin,c.ct,c.note,c.ser].join(' ').toLowerCase().includes(q))),lim=ST.shMore||200;
  return `<section class="panel"><h3>🚗 ${SL('سجل السيارات','Car records')} (${rows.length}/${(s.cars||[]).length})</h3><div class="tool"><input id="shq" placeholder="${SL('بحث: اسم، Lot، VIN، حاوية','Search: name, lot, VIN, container')}" value="${esc(ST.shQ||'')}" data-lg-keydown="367" data-lg-change="368" data-lgs="flex:1;min-width:180px"><select data-lg-change="369"><option value="">${SL('كل الحالات','All statuses')}</option>${sts.map(x=>`<option ${x===fs?'selected':''}>${esc(x)}</option>`).join('')}</select>${fs||q?`<button type="button" class="btn sec sm shclr" data-lg-click="370">✕ ${SL('مسح الفرز','Clear filters')}</button>`:''}<button class="btn sec sm" data-lg-click="371">＋ ${SL('سيارة','Car')}</button></div>
  ${rows.length?shCarTable(rows.slice(0,lim))+(rows.length>lim?`<button class="btn sec sm" data-lg-click="372" data-x372_0="${lim+200}">${SL('عرض المزيد','Show more')}</button>`:''):`<span class="mut">${SL('ما في نتائج.','No results.')}</span>`}</section>`};
A.shCarEd=async id=>{const s=SHP(),c=id?shCar(id):null;
  const r=await askForm(c?'🚗 '+esc(shCarL(c)):'＋ '+SL('سيارة','Car'),[{k:'nm',l:SL('السيارة','Car'),v:c?c.nm:'',req:1},{k:'yr',l:SL('سنة الصنع','Year'),v:c?c.yr:''},{k:'lot',l:'Lot',v:c?c.lot:''},{k:'vin',l:'VIN',v:c?c.vin:''},{k:'ct',l:SL('الحاوية','Container'),t:'select',o:shDash.concat((s.cont||[]).map(x=>({v:x.id,l:x.id}))),v:c?c.ct||'':''},{k:'pd',l:SL('تاريخ الشراء','Purchase date'),t:'date',v:c?c.pd:''},{k:'usd',l:SL('السعر $','Price $'),t:'number',v:c?c.usd:''},{k:'aed',l:SL('السعر درهم','Price AED'),t:'number',v:c?c.aed:''},{k:'cost',l:SL('تكاليف (نقل، عمولة…)','Costs (transport, fees…)'),t:'number',v:c?c.cost:''},{k:'st',l:SL('الحالة','Status'),v:c?c.st:'',dl:[...new Set(s.cars.map(x=>x.st).filter(Boolean))]},{k:'sp',l:SL('سعر البيع','Sale price'),t:'number',v:c&&c.sold?c.sold.p:''},{k:'sd',l:SL('تاريخ البيع','Sale date'),t:'date',v:c&&c.sold?c.sold.d:''},{k:'sb',l:SL('المشتري','Buyer'),v:c&&c.sold?c.sold.b:''},{k:'note',l:SL('ملاحظات','Notes'),v:c?c.note:'',wide:1}],
    {ok:SL('حفظ','Save'),note:(c&&shCarTh(c,1)?shCarTh(c,1):'')+(c&&c.parts&&c.parts.length?`<b>${SL('القطع','Parts')}:</b> `+c.parts.map(p=>esc(p[0])+(p[4]?' ('+fmt(p[4],0)+')':'')).join('، '):'')});if(!r)return;
  const o={nm:r.nm,yr:r.yr,lot:r.lot,vin:r.vin,ct:r.ct,pd:r.pd,usd:num(r.usd),aed:num(r.aed),cost:num(r.cost),st:r.st,note:r.note};if(num(r.sp)||r.sd)o.sold={p:num(r.sp),d:r.sd,b:r.sb};
  if(c)Object.assign(c,o);else s.cars.push({id:uid(),...o});shSave()};

SH_R.emp=(s,C)=>{const paid=e=>s.tx.filter(t=>t.k==='out'&&t.em===e.id).reduce((x,t)=>x+t.a,0),cls=d=>{const n=daysTo(d);return n===null?'':n<0?'neg':n<=30?'warnc':''};
  return `<section class="panel"><h3>👷 ${SL('الموظفين','Staff')} (${(s.emp||[]).length})</h3>${(s.emp||[]).length?`<div class="tw"><table><thead><tr><th>${SL('الاسم','Name')}</th><th>${SL('الوظيفة','Job')}</th><th>${SL('الجنسية','Nationality')}</th><th class="n">${SL('الراتب','Salary')}</th><th>${SL('من – إلى','From – to')}</th><th>${SL('انتهاء الإقامة','Residency expiry')}</th><th>${SL('انتهاء الجواز','Passport expiry')}</th><th class="n">${SL('المدفوع له','Paid to date')}</th></tr></thead><tbody>${s.emp.map(e=>`<tr data-lg-click="373" data-x373_0="${e.id}" data-lgs="cursor:pointer" class="${e.to?'mut':''}"><td><b>${esc(e.nm)}</b></td><td>${esc(e.job||'')}</td><td>${esc(e.nat||'')}</td><td class="n">${e.sal?SN(e.sal,0):''}</td><td>${esc(e.from||'')} – ${e.to?esc(e.to):SL('على رأس العمل','current')}</td><td class="${e.to?'':cls(e.iq)}">${esc(e.iq||(e.to?'':'❔ '+SL('حدد التاريخ','set date')))}</td><td class="${e.to?'':cls(e.pp)}">${esc(e.pp||'')}</td><td class="n">${SN(paid(e),0)}</td></tr>`).join('')}</tbody></table></div>`:`<span class="mut">${SL('ما في موظفين بعد.','No staff yet.')}</span>`}
  <div class="tool"><button class="btn sm" data-lg-click="374">＋ ${SL('موظف','Employee')}</button><button class="btn sec sm" data-lg-click="375">＋ ${SL('راتب','Salary')}</button></div><div class="mut" data-lgs="font-size:12.5px">${SL('تذكير انتهاء الإقامة والجواز بيطلع بالتنبيهات والتقويم قبل 30 يوم.','Residency and passport expiry reminders show in alerts and the calendar 30 days ahead.')}</div></section>`};
A.shEmp=id=>{const s=SHP(),e=id?s.emp.find(x=>x.id===id):null;openForm(e?'✏️ '+e.nm:'＋ '+SL('موظف','Employee'),[{k:'nm',l:SL('الاسم','Name'),t:'text',req:1},{k:'job',l:SL('الوظيفة','Job'),t:'text'},{k:'nat',l:SL('الجنسية','Nationality'),t:'text'},{k:'sal',l:SL('الراتب الشهري','Monthly salary'),t:'number'},{k:'from',l:SL('تاريخ البداية','Start date'),t:'date'},{k:'to',l:SL('تاريخ الانتهاء (إذا ترك)','End date (if left)'),t:'date'},{k:'iq',l:SL('انتهاء الإقامة','Residency expiry'),t:'date'},{k:'pp',l:SL('انتهاء الجواز','Passport expiry'),t:'date'},{k:'note',l:SL('ملاحظات','Notes'),t:'text'}],e||{},o=>{o.sal=num(o.sal);if(e)Object.assign(e,o);else s.emp.push({id:uid(),...o})})};
SH_R.pt=(s,C)=>{const P=s.pt||[],cap=id=>s.tx.filter(t=>t.k==='cap'&&t.pt===id).reduce((x,t)=>x+t.a,0),drw=id=>s.tx.filter(t=>t.k==='draw'&&t.pt===id).reduce((x,t)=>x+t.a,0),debtT=P.reduce((x,p)=>x+(+p.debt||0),0);
  const shOth=p=>{const o=P.filter(x=>x.id!==p.id&&!x.debt),t=o.reduce((x,q)=>x+(+q.sh||0),0);return t?o.map(q=>[q,(+q.sh||0)/t]):[]};
  const owed=id=>P.filter(p=>p.debt).reduce((x,p)=>x+shOth(p).filter(([q])=>q.id===id).reduce((y,[,f])=>y+p.debt*f,0),0);
  const shareSum=P.reduce((x,p)=>x+(+p.sh||0),0);
  return `<section class="panel"><h3>🤝 ${SL('الشركاء','Partners')}</h3>${P.length?`<div class="tw"><table><thead><tr><th>${SL('الشريك','Partner')}</th><th>${SL('المكان','Where')}</th><th class="n">${SL('النسبة','Share')}</th><th class="n">${SL('رأس المال المدفوع','Capital paid')}</th><th class="n">${SL('سحوبات','Draws')}</th><th class="n">${SL('دين عليه / له','Debt owed / due')}</th><th class="n">${SL('اللي ماسكه','Holding')}</th></tr></thead><tbody>${P.map(p=>{const ps=C.net*(+p.sh||0)/100,dbt=(+p.debt||0)?-p.debt:owed(p.id);
    return `<tr data-lg-click="376" data-x376_0="${p.id}" data-lgs="cursor:pointer"><td><b>${esc(shPN(p.id))}</b>${p.note?'<div class="mut shdet">'+esc(p.note)+'</div>':''}</td><td>${esc(p.loc||'')}</td><td class="n">${+p.sh||0}%</td><td class="n">${SN(cap(p.id),0)}</td><td class="n">${drw(p.id)?SN(drw(p.id),0):''}</td><td class="n ${dbt<0?'neg':dbt>0?'pos':''}">${dbt?SN(dbt,0):''}</td><td class="n">${p.cap?SN(C.bal[p.cap]||0,0)+' <span class="mut">'+esc(shAN(p.cap))+'</span>':''}</td></tr>`}).join('')}</tbody></table></div>`:`<span class="mut">${SL('ما في شركاء معرّفين.','No partners defined.')}</span>`}
  ${Math.abs(shareSum-100)>0.01&&P.length?`<div class="note">⚠️ ${SL('مجموع النسب ','Shares add up to ')}${shareSum}%</div>`:''}
  <div class="mut" data-lgs="font-size:12.5px;line-height:1.8;margin-top:8px">${SL('ما في توزيع أرباح هون: الربح ما بينحسب إلا بعد تصفية موجودات أمريكا ومصاريفها. الدين على الشريك بينخصم من حصته وبيتوزع على باقي الشركاء حسب نسبهم.','No profit split here until the USA side is settled. A partner debt is deducted from his share and split among the others by their shares.')}</div>
  <div class="tool"><button class="btn sec sm" data-lg-click="377">＋ ${SL('شريك','Partner')}</button></div></section>`};
A.shPt=id=>{const s=SHP(),p=id?s.pt.find(x=>x.id===id):null;openForm(p?'✏️ '+shPN(p.id):'＋ '+SL('شريك','Partner'),[{k:'ar',l:SL('الاسم','Name'),t:'text',req:1},{k:'en',l:SL('الاسم بالإنجليزي','Name in English'),t:'text'},{k:'sh',l:SL('النسبة %','Share %'),t:'number'},{k:'loc',l:SL('المكان','Location'),t:'text'},{k:'debt',l:SL('دين عليه للشركاء','Debt owed to partners'),t:'number'},{k:'cap',l:SL('الحساب اللي ماسكه','Account he holds'),t:'select',o:()=>shDash.concat(shAccOpts(1))},{k:'note',l:SL('ملاحظة','Note'),t:'text'}],p||{},o=>{o.sh=num(o.sh);o.debt=num(o.debt)||'';if(p)Object.assign(p,o);else s.pt.push({id:uid(),...o})})};

SH_R.set=(s,C)=>`<section class="panel"><h3>⚙️ ${SL('الإعدادات','Settings')}</h3><div class="shset">
  <button class="btn sec" data-lg-click="378">🏪 ${SL('اسم المحل','Shop name')}</button><button class="btn sec" data-lg-click="379">🔐 ${SL('تغيير الرمز السري','Change PIN')}</button><button class="btn sec" data-lg-click="380">⬆ ${SL('استيراد ملف محل (يستبدل الكل) أو ملف يومية','Import shop file (replaces all) or daily file')}</button><button class="btn sec" data-lg-click="381">🖼 ${SL('شعار المحل','Shop logo')}</button>${s.logo?`<button class="btn sec" data-lg-click="382">✕ ${SL('شيل الشعار','Remove logo')}</button>`:''}<button class="btn sec" data-lg-click="383">📷 ${SL('استيراد صور السيارات','Import car photos')}</button><button class="btn sec" data-lg-click="384">⬇ ${SL('تنزيل نسخة (JSON)','Download a copy (JSON)')}</button></div>
  <h3 data-lgs="margin-top:14px">🏦 ${SL('الحسابات','Accounts')} <button class="btn sec sm" data-lg-click="385">＋ ${SL('حساب عهدة','Held account')}</button></h3><div class="tw"><table><thead><tr><th>${SL('الحساب','Account')}</th><th>${SL('النوع','Kind')}</th><th class="n">${SL('الرصيد','Balance')}</th></tr></thead><tbody>${s.acc.map(a=>`<tr data-lg-click="386" data-x386_0="${a.id}" data-lgs="cursor:pointer"><td>${esc(shAN(a.id))}</td><td>${({bank:SL('بنك','Bank'),cash:SL('كاش (الافتراضي لغير البنك)','Cash (default)'),usa:SL('أمريكا','USA'),rcv:SL('ديون عملاء','Receivables'),held:SL('عهدة عند شخص','Held by someone'),loan:SL('قرض للمحل','Loan to the shop'),pass:SL('مبالغ مارّة (برّا الحسابات)','Pass-through (outside the books)')})[a.k]||a.k}</td><td class="n">${SN(C.bal[a.id]||0)}</td></tr>`).join('')}</tbody></table></div>
  <h3 data-lgs="margin-top:14px">📌 ${SL('أرصدة مثبّتة','Fixed balances')}</h3>${shTxTable(s.tx.filter(t=>t.k==='set'))}${shSetNow(s,C)}<div class="tool"><button class="btn sec sm" data-lg-click="387">＋ ${SL('رصيد مثبّت','Fixed balance')}</button></div>
  <div class="note" data-lgs="margin-top:10px">⚠️ <button class="btn red sm" data-lg-click="388">${SL('احذف قسم المحل كامل','Delete the whole shop section')}</button></div></section>`;
A.shInfo=()=>{const s=SHP();openForm('🏪 '+SL('اسم المحل','Shop name'),[{k:'nm',l:SL('الاسم','Name'),t:'text',req:1},{k:'en',l:SL('بالإنجليزي','English'),t:'text'},{k:'cur',l:SL('العملة','Currency'),t:'text'}],s,o=>Object.assign(s,o))};
A.shHeldNew=()=>openForm('👜 '+SL('حساب عهدة','Held account'),[{k:'ar',l:SL('اسم الحساب (مثلاً: عهدة عند فلان)','Account name'),t:'text',req:1},{k:'en',l:SL('بالإنجليزي','English'),t:'text'}],{},o=>{SHP().acc.push({id:uid(),ar:o.ar,en:o.en||'',k:'held'})});
A.shAccEd=id=>{const a=SHP().acc.find(x=>x.id===id);if(a)openForm('🏦 '+shAN(id),[{k:'ar',l:SL('الاسم','Name'),t:'text',req:1},{k:'en',l:SL('بالإنجليزي','English'),t:'text'}],a,o=>Object.assign(a,o))};
A.shExport=()=>{const d=JSON.parse(JSON.stringify(SHP()));delete d.pin;saveFile(new Blob([JSON.stringify({shop:d})],{type:'application/json'}),'shop-'+today()+'.json');info(SL('الملف اللي نزل غير مشفّر. خليه بمكان آمن أو احذفه بعد ما تخلص.','The downloaded file is not encrypted. Keep it safe or delete it.'))};
A.shWipe=async()=>{if(!(await ask(SL('بتنحذف كل بيانات المحل من ملفك. نزّل نسخة قبل إذا بدك. متأكد؟','All shop data will be removed from your file. Download a copy first if needed. Sure?'),{danger:true,ok:SL('احذف','Delete'),title:SL('حذف قسم المحل','Delete shop section')})))return;
  const old=S.shop;delete S.shop;ST.shOpen=null;save();render();toast(SL('انحذف قسم المحل','Shop section deleted'),()=>{S.shop=old;save();render()})};
function shKpi(s,C){const b=C.bal,cash=shAcc('cash'),bank=shAcc('bank'),usa=shAcc('usa'),rcv=shAcc('rcv'),uae=(b[cash.id]||0)+(b[bank.id]||0);
  const it=[{l:'📍 '+SL('بالإمارات','In UAE'),v:uae,main:1,id:''},bank.id&&{l:'🏦 '+SL('البنك','Bank'),v:b[bank.id]||0,id:bank.id},cash.id&&{l:'💵 '+esc(shAN(cash.id)),v:b[cash.id]||0,id:cash.id},
    ...(s.acc||[]).filter(a=>a.k==='held'&&Math.abs(b[a.id]||0)>0.005).map(a=>({l:'👜 '+esc(shAN(a.id)),v:b[a.id],id:a.id,w:1})),
    rcv.id&&Math.abs(b[rcv.id]||0)>0.005&&{l:'🧾 '+esc(shAN(rcv.id)),v:b[rcv.id],id:rcv.id},usa.id&&{l:'🌎 '+SL('حساب أمريكا','USA account'),v:b[usa.id]||0,id:usa.id}].filter(Boolean);
  return `<div class="shkpi">${it.map(x=>`<button type="button" class="${x.main?'m':''} ${x.w?'w':''}" data-lg-click="389" data-x389_0="${x.id}" title="${SL('اضغط لتشوف الحركات','Click for details')}"><small>${x.l}</small><b>${SN(x.v)}</b></button>`).join('')}</div>`}
const SH_CASHRE=/ATM Cash|Deposit Cash|Cash Withdrawal|Cash Deposit|ONUS Counter/i;
function shLedger(id){const s=SHP(),txm=new Map(s.tx.map(t=>[t.id,t])),cash=shAcc('cash').id,bank=shAcc('bank').id,ids=id?[id]:[cash,bank],ev=[];
  s.tx.forEach(t=>{if(ids.includes(t.acc)||ids.includes(t.to))ev.push({d:t.d||'',o:t.k==='set'?1:0,t})});
  s.bank.forEach(b=>{if(!(b.x&&txm.has(b.x))&&(ids.includes(bank)||ids.includes(cash)))ev.push({d:b.d,o:0,b})});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o);let bal=0;const L=[];
  for(const e of ev){let v=0,ds='',k='';
    if(e.b){v=(ids.includes(bank)?e.b.v:0)-(ids.includes(cash)?e.b.v:0);if(!v)continue;const cs=SH_CASHRE.test(e.b.t||'');ds=(cs?(e.b.v>0?SL('إيداع نقدي بالبنك','Cash deposit'):SL('سحب نقدي من البنك','Cash withdrawal')):SL('حركة بنك بدون قيد (انحسبت على الكاش)','Unlinked bank line (counted against cash)'))+' · '+e.b.t;k=cs?'⇄':'⚠️'}
    else{const t=e.t,a=+t.a||0;if(t.k==='set'){if(!ids.includes(t.acc))continue;v=a-bal;ds=SL('تثبيت الرصيد','Balance fixed')+' · '+(t.ds||'');k='📌'}
      else{if(ids.includes(t.acc))v+=t.k==='in'||t.k==='cap'?a:-a;if(t.k==='tr'&&ids.includes(t.to))v+=a;if(!v&&t.k!=='tr')continue;ds=shTxL(t);k=t.k==='in'?'💰':t.k==='out'?'💸':t.k==='tr'?'⇄':'🤝'}}
    bal+=v;L.push({d:e.d,v,bal,ds,k,id:e.t&&e.t.id})}
  return L}
A.shAccView=id=>{const s=SHP(),L=shLedger(id),ttl=id?shAN(id):SL('الموجود بالإمارات (بنك + كاش)','In the UAE (bank + cash)'),ys=[...new Set(L.map(x=>x.d.slice(0,4)))].sort().reverse();
  const y=UI.shAy&&ys.includes(UI.shAy)?UI.shAy:'all',R2=L.filter(x=>y==='all'||x.d.startsWith(y)).reverse(),inn=R2.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0),out=R2.filter(x=>x.v<0).reduce((a,x)=>a+x.v,0);
  $('#lgmodal').innerHTML=`<div class="scrim" data-lg-click="390"><div class="drawer shdr" role="dialog" aria-modal="true" dir="${shEn()?'ltr':'rtl'}"><div class="dhd"><h3>📒 ${esc(ttl)}</h3><button type="button" class="x" data-lg-click="391" aria-label="إغلاق">✕</button></div>
   <div class="shkv"><div><small>${SL('الرصيد الحالي','Current balance')}</small><b>${SN(L.length?L[L.length-1].bal:0)}</b></div><div><small>${SL('داخل','In')}</small><b class="pos">${SN(inn)}</b></div><div><small>${SL('طالع','Out')}</small><b class="neg">${SN(-out)}</b></div></div>
   <div class="tool"><select data-lg-change="392" data-x392_0="${id}"><option value="all">${SL('كل السنين','All years')}</option>${ys.map(x=>`<option ${x===y?'selected':''}>${x}</option>`).join('')}</select><span class="mut">${R2.length} ${SL('حركة','entries')}</span><span data-lgs="flex:1"></span><button type="button" class="btn sm" data-lg-click="393" data-x393_0="${id}">🖨 ${SL('طباعة','Print')}</button></div>
   <div class="tw"><table><thead><tr><th>${SL('التاريخ','Date')}</th><th>${SL('البيان','Description')}</th><th class="n">${SL('المبلغ','Amount')}</th><th class="n">${SL('الرصيد','Balance')}</th></tr></thead><tbody>${R2.slice(0,600).map(x=>`<tr ${x.id?`data-lg-click="394" data-x394_0="${x.id}" data-lgs="cursor:pointer"`:''}><td>${x.d}</td><td>${x.k} ${esc(x.ds)}</td><td class="n ${x.v<0?'neg':'pos'}">${SN(x.v)}</td><td class="n">${SN(x.bal)}</td></tr>`).join('')}</tbody></table></div></div></div>`};
function shCarTh(c,big){const a=attsOf('shcar',c.id).find(x=>x.thumb);
  if(a)return `<img class="${big?'shcbig':'shcth'}" src="${a.thumb}" alt="">`;
  return big?'':c.pic?`<span class="mut" title="${SL('في صورة بمجلد الصور، لسا ما انرفعت','Photo exists in the folder, not uploaded yet')}">⏳</span>`:''}
A.shCarPh=id=>A.attMenu('shcar',id);
function shPicMatch(files){const by={};(SHP().cars||[]).forEach(c=>{if(c.pic){const k=String(c.pic).toLowerCase();(by[k]=by[k]||[]).push(c)}});const out=[];
  for(const f of files){const n=String(f.name||'').toLowerCase(),L=by[n];if(L)L.forEach(c=>{if(!attsOf('shcar',c.id).some(a=>String(a.name).toLowerCase()===n))out.push([f,c])})}
  return out}
A.shPics=()=>{if(!(SHP().cars||[]).some(c=>c.pic))return info(SL('السيارات اللي عندك بالتطبيق لسا ما فيها أسماء صورها. استورد ملف المحل الجديد أول (الإعدادات ← استيراد ملف محل)، وبعدين ارجع لهالزر.','Your cars have no photo names yet. Import the new shop file first, then come back.'),'📷 '+SL('خطوة ناقصة','A step is missing'));
  if(MODE!=='dbx')return info(SL('الصور بتنحفظ مشفّرة على Dropbox. افتح التطبيق من الرابط وهو مربوط مع Dropbox.','Photos are stored encrypted in Dropbox. Open the app linked to Dropbox.'),SL('الصور تحتاج Dropbox','Photos need Dropbox'));
  const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='image/*,.jfif';i.onchange=()=>A.shPicsDo([...i.files]);i.click()};
A.shPicsDo=async fs=>{const P=shPicMatch(fs);
  if(!P.length)return info(SL(`اخترت ${fs.length} ملف، وما لقيت فيهم صورة اسمها بيطابق سيارة (P + الرقم)`+((SHP().cars||[]).some(c=>c.pic&&attsOf('shcar',c.id).length)?'، أو كل الصور انرفعت من قبل':'')+'. افتح مجلد hajj_system\\IMAGES نفسه، اضغط Ctrl+A واختار الكل.','No photo names match a car. Open the IMAGES folder, press Ctrl+A and pick all.'));
  const nc=new Set(P.map(x=>x[1].id)).size;
  if(!(await ask(SL(`لقيت ${P.length} صورة لـ ${nc} سيارة. بتنصغّر وبتنرفع مشفّرة على Dropbox، وبتاخذ كم دقيقة. خلّي الصفحة مفتوحة. نبلّش؟`,`Found ${P.length} photos for ${nc} cars. Upload encrypted now?`),{title:'📷 '+SL('استيراد صور السيارات','Import car photos'),ok:SL('ابدأ','Start')})))return;
  let ok=0,bad=0,k=0;
  for(const [f,c] of P){k++;if(k%5===1)toast(`📷 ${k}/${P.length}…`);
    try{const {bytes,type}=await shrinkImg(f),tp=/^image\//.test(type||'')?type:'image/jpeg';
      const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await LGPASS(bytes));
      const blob=new Uint8Array(12+ct.length);blob.set(iv);blob.set(ct,12);const id='a'+uid(),path=await dbxPutBin('/patt/'+id+'.bin',blob);
      (S.atts=S.atts||[]).push({id,t:'shcar',rid:c.id,name:f.name,type:tp,size:bytes.length,date:today(),path,thumb:await attThumb(new Blob([bytes],{type:tp}))});ok++;
      if(ok%25===0)save()}
    catch(e){bad++}}
  save();render();info(SL(`انرفعت ${ok} صورة مشفّرة`+(bad?`، و${bad} ما زبطت (جرّب مرة ثانية، الموجود بيتخطّاه)`:'')+'.',`Uploaded ${ok} photos`+(bad?`, ${bad} failed`:'')+'.'),'✓ '+SL('صور السيارات','Car photos'))};
function shSetNow(s,C){return C.sets.length?`<div class="shnow">${C.sets.map(x=>`<button type="button" class="btn sec sm" data-lg-click="395" data-x395_0="${x.t.acc}" title="${SL('افتح الكشف من نقطة البداية لليوم','Open the ledger from the start point')}">📒 ${esc(shAN(x.t.acc))}: ${SL('بلّش','started')} ${SN(x.t.a)} ${shEn()?'→':'←'} ${SL('هلأ','now')} <b>${SN(C.bal[x.t.acc]||0)}</b></button>`).join('')}</div>`:''}
A.shLogo=()=>{const s=SHP(),i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;
  try{const b=await createImageBitmap(f),k=Math.min(1,320/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);s.logo=c.toDataURL('image/jpeg',.88);shSave();toast('🖼 '+SL('انحفظ الشعار (مشفّر جوّا ملفك)','Logo saved'))}
  catch(e){toast(SL('ما قدرنا نقرأ الصورة','Could not read the image'),null,1)}};i.click()};
A.shLogoDel=async()=>{if(await ask(SL('نشيل شعار المحل؟','Remove the shop logo?'),{ok:SL('شيل','Remove')})){delete SHP().logo;shSave()}};
A.shRep=()=>{ST.shTab='rep';render();scrollTo(0,0)};
function shPer(s,C){const cl=C.sets[0],L=[['all',SL('من البداية لليوم','From the start to today')]];
  if(cl)L.push(['pre',SL('لحد إيقاف العمل','Until closing')+' ('+cl.t.d+')'],['post',SL('بعد إيقاف العمل لليوم','After closing to today')]);
  shYears(s).forEach(y=>L.push([y,SL('سنة ','Year ')+y]));return L}
function shPerR(p,C){const cl=C.sets[0],cd=cl?cl.t.d:'';if(p==='pre'&&cd)return['',cd];
  if(p==='post'&&cd){const d=new Date(cd+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return[d.toISOString().slice(0,10),'']}
  if(/^\d{4}$/.test(p))return[p+'-01-01',p+'-12-31'];return['','']}
function shBS(d1,d2){const s=SHP(),txm=new Map(s.tx.map(t=>[t.id,t])),cash=shAcc('cash').id,bank=shAcc('bank').id,U=[cash,bank].filter(Boolean),ev=[];
  s.tx.forEach(t=>ev.push({d:t.d||'',o:t.k==='set'?1:0,t}));s.bank.forEach(b=>{if(!(b.x&&txm.has(b.x)))ev.push({d:b.d,o:0,b})});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o);
  const bal={};(s.acc||[]).forEach(a=>bal[a.id]=0);let open=null;const R={inc:{},exp:{},np:{},incU:{},expU:{},npU:{},incUS:{},expUS:{},mv:{},adj:[]},add=(o,k,v)=>o[k]=(o[k]||0)+v,B=k=>bal[k]=bal[k]||0;
  for(const e of ev){if(d1&&!open&&e.d>=d1)open={...bal};if(d2&&e.d>d2)break;const inP=!d1||e.d>=d1;
    if(e.b){B(bank);B(cash);bal[bank]+=e.b.v;bal[cash]-=e.b.v;continue}
    const t=e.t,a=+t.a||0,u=U.includes(t.acc);B(t.acc);
    if(t.us&&(t.k==='in'||t.k==='out')){bal[t.acc]+=t.k==='in'?a:-a;if(inP)add(t.k==='in'?R.incUS:R.expUS,t.c,a)}
    else if(t.k==='in'){bal[t.acc]+=a;if(inP){add(R.inc,t.c,a);if(u)add(R.incU,t.c,a)}}
    else if(t.k==='out'){bal[t.acc]-=a;if(inP){const np=SH_NOPL.includes(t.c);add(np?R.np:R.exp,t.c,a);if(u)add(np?R.npU:R.expU,t.c,a)}}
    else if(t.k==='tr'){B(t.to);bal[t.acc]-=a;bal[t.to]+=a;if(inP){const tu=U.includes(t.to);if(u&&!tu)add(R.mv,'to|'+t.to,a);else if(!u&&tu)add(R.mv,'from|'+t.acc,a)}}
    else if(t.k==='cap'){bal[t.acc]+=a;if(inP&&u)add(R.mv,'cap',a)}
    else if(t.k==='draw'){bal[t.acc]-=a;if(inP&&u)add(R.mv,'draw',a)}
    else if(t.k==='set'){const df=a-bal[t.acc];bal[t.acc]=a;if(inP)R.adj.push({t,df})}}
  if(!open)open=d1?{...bal}:{};return {open,close:{...bal},R,U,cash,bank}}
function shMvL(ty,a){if(ty==='cap')return{l:'🤝 '+SL('رأس مال دخل','Capital paid in'),sg:1,h:''};if(ty==='draw')return{l:'🤝 '+SL('سحوبات شركاء','Partner draws'),sg:-1,h:''};
  const k=((SHP().acc||[]).find(x=>x.id===a)||{}).k,out=ty==='to';
  const T={usa:[SL('حوالات لأمريكا','Transfers to the USA'),SL('رجع من أمريكا','Back from the USA'),SL('مش مصروف: فلوس الشركة انتقلت لحساب أمريكا (شراء سيارات وشحن)','Not an expense: moved to the USA account (cars & shipping)')],
    loan:[SL('سداد قرض','Loan repaid'),SL('قرض دخل للمحل','Loan received'),SL('مش ربح ولا مصروف: دين على المحل وسداده','Not P&L: a loan to the shop and its repayment')],
    rcv:[SL('ديون وسلف طلعت','Loans / advances given'),SL('تحصيل ديون','Debts collected'),SL('مش مصروف: فلوس حق المحل عند الناس','Not an expense: money owed to the shop')],
    pass:[SL('انحوّل (مبلغ مارّ)','Forwarded (pass-through)'),SL('انستلم (مبلغ مارّ)','Received (pass-through)'),SL('فلوس انستلمت وتحوّلت كما هي: مش إيراد ولا تحويل من الشركة. الفرق بين المستلم والمحوَّل عمولات بنك.','Received and forwarded as is: not income and not a company transfer. The gap is bank fees.')],
    held:[SL('تسليم عهدة','Handed over as custody'),SL('استلام من العهدة','Received from custody'),SL('مبالغ عند شخص لحساب المحل','Money held by someone for the shop')]}[k]||[SL('تحويل لـ','Transfer to'),SL('تحويل من','Transfer from'),''];
  return{l:(out?'⬅ ':'➡ ')+(out?T[0]:T[1])+' · '+esc(shAN(a)),sg:out?-1:1,h:T[2],acc:a}}
const shSum=o=>Object.values(o).reduce((a,v)=>a+v,0);
function shRow(l,v,o={}){return `<tr ${o.on||''} class="${o.on?'shlk2':''}"><td>${l}${o.h?`<div class="mut shh">${o.h}</div>`:''}</td><td class="n ${v<0?'neg':''}">${o.sign&&v>0?'+':''}${SN(v)}</td></tr>`}
const shGo=(k,y,c)=>`data-lg-click="396" data-x396_0="${k}" data-x396_1="${k==='in'?'shYi':'shYo'}" data-x396_2="${y}" data-x396_3="${k==='in'?'shCi':'shCo'}" data-x396_4="${c}"`;
function shRepBS(p,s,C){const [d1,d2]=shPerR(p,C),X=shBS(d1,d2),R=X.R,y=/^\d{4}$/.test(p)?p:'all',U=X.U;
  const incT=shSum(R.inc),expT=shSum(R.exp),net=incT-expT,srt=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  const pl=`<section class="panel"><h3>📈 ${SL('إيرادات ومصاريف الإمارات','UAE income & expenses')}</h3><div class="shbs2"><div><h4>💰 ${SL('الإيرادات','Income')}</h4><table class="shbt"><tbody>${srt(R.inc).map(([c,v])=>shRow(esc(shCN('in',c)),v,{on:shGo('in',y,c)})).join('')||'<tr><td class="mut">—</td><td></td></tr>'}</tbody><tfoot>${shRow(SL('مجموع الإيرادات','Total income'),incT)}</tfoot></table></div>
    <div><h4>💸 ${SL('المصاريف','Expenses')}</h4><table class="shbt"><tbody>${srt(R.exp).map(([c,v])=>shRow(esc(shCN('out',c)),v,{on:shGo('out',y,c)})).join('')||'<tr><td class="mut">—</td><td></td></tr>'}</tbody><tfoot>${shRow(SL('مجموع المصاريف','Total expenses'),expT)}</tfoot></table></div></div>
    ${shUsBlock(R,net)}<div class="shkv" data-lgs="margin-top:10px"><div><small>${SL('فرق الإيرادات والمصاريف (مش ربح)','Income − expenses (not profit)')}</small><b class="${net<0?'neg':''}">${SN(net)}</b></div>${shAcc('usa').id?`<div><small>🌎 ${SL('مرسل لأمريكا لسا ما تصفّى (لنهاية الفترة)','Sent to the USA, not settled yet')}</small><b>${SN(X.close[shAcc('usa').id]||0)}</b></div>`:''}</div>
    <div class="mut shh" data-lgs="margin-top:6px">${SL('هاد الفرق مش ربح: الربح ما بينحسب إلا بعد تصفية موجودات أمريكا (سيارات وقطع لسا ما انباعت) ومصاريفها (شراء وشحن). البنود اللي مش مصاريف (تأمينات، مبالغ مارّة) مش داخلة.','This is not profit: profit is only known after the USA assets and costs are settled. Non-P&L items are excluded.')}</div></section>`;
  const oU=U.reduce((a,k)=>a+(X.open[k]||0),0),cU=U.reduce((a,k)=>a+(X.close[k]||0),0),L=[];let tot=oU;const push=(h,v)=>{L.push(h);tot+=v};
  const iU=shSum(R.incU),eU=shSum(R.expU);
  push(shRow('💰 '+SL('إيرادات انقبضت بالإمارات','Income received in the UAE'),iU,{sign:1,h:SL('تفصيلها بالربح والخسارة فوق','Detailed in P&L above')}),iU);
  push(shRow('💸 '+SL('مصاريف انصرفت من الإمارات','Expenses paid from the UAE'),-eU,{h:SL('تفصيلها بالربح والخسارة فوق','Detailed in P&L above')}),-eU);
  srt(R.npU).forEach(([c,v])=>push(shRow('↪ '+esc(shCN('out',c)),-v,{on:shGo('out',y,c),h:SL('مش مصروف: طلعت وما بتنحسب خسارة','Not an expense')}),-v));
  Object.entries(R.mv).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{const [ty,a]=k.split('|'),m=shMvL(ty,a);push(shRow(m.l,m.sg*v,{sign:1,h:m.h,on:m.acc?`data-lg-click="397" data-x397_0="${m.acc}"`:''}),m.sg*v)});
  R.adj.filter(x=>U.includes(x.t.acc)).forEach(x=>push(shRow('📌 '+SL('تثبيت رصيد','Balance fixed')+' · '+esc(shAN(x.t.acc))+' ('+esc(x.t.d)+')',x.df,{sign:1,on:`data-lg-click="398" data-x398_0="${x.t.acc}"`,h:SL('الفرق بين المبلغ المسلَّم فعلاً واللي طلع من القيود قبله. ','Difference between the amount actually handed over and the books. ')+esc(x.t.ds||'')}),x.df));
  const bk=o=>`${esc(shAN(X.bank))}: ${SN(o[X.bank]||0)} · ${esc(shAN(X.cash))}: ${SN(o[X.cash]||0)}`;
  const cf=`<section class="panel"><h3>💵 ${SL('حركة الفلوس بالإمارات (بنك + كاش)','Cash movement in the UAE (bank + cash)')}</h3><table class="shbt"><tbody>${shRow('<b>'+SL('رصيد البداية','Opening balance')+'</b>',oU,{h:d1?bk(X.open):SL('بداية المحل من صفر','The shop started from zero'),on:`data-lg-click="399"`})}${L.join('')}</tbody><tfoot>${shRow(SL('رصيد النهاية','Closing balance'),cU,{h:bk(X.close),on:`data-lg-click="400"`})}</tfoot></table>
    ${Math.abs(tot-cU)<0.01?`<div class="pos shh">✓ ${SL('الحسبة متوازنة: البداية + الداخل − الطالع = النهاية بالزبط.','Balanced: opening + in − out = closing.')}</div>`:`<div class="neg shh">⚠️ ${SL('في فرق','Gap')}: ${SN(cU-tot)}</div>`}</section>`;
  const H={usa:SL('اللي ضايل بحساب أمريكا بعد مصاريفها وإيراداتها المسجّلة بتبويب أمريكا. قبل ما تتسجّل مصاريف أمريكا هو مجموع اللي انبعت.','What remains in the USA account after the costs and income recorded in the USA tab.'),rcv:SL('ديون لصالح المحل لسا ما انحصّلت.','Debts still owed to the shop.'),held:SL('مبالغ قبضها شخص لحساب المحل وما سلّمها.','Collected by someone and not handed over yet.'),loan:SL('بالسالب يعني المحل مديون، صفر يعني انسدّ.','Negative = the shop owes; zero = repaid.'),pass:SL('مبالغ مارّة: لازم يرجع صفر بعد ما ينحوّل كل اللي انستلم.','Pass-through: should return to zero once everything is forwarded.')};
  const oth=(s.acc||[]).filter(a=>!U.includes(a.id)).map(a=>({a,o:X.open[a.id]||0,c:X.close[a.id]||0})).filter(x=>Math.abs(x.o)>.005||Math.abs(x.c)>.005);
  const ot=oth.length?`<section class="panel"><h3>🗂 ${SL('الحسابات الثانية (برّا بنك وكاش الإمارات)','Other accounts')}</h3><div class="tw"><table><thead><tr><th>${SL('الحساب','Account')}</th><th class="n">${SL('البداية','Opening')}</th><th class="n">${SL('النهاية','Closing')}</th><th class="n">${SL('التغيير','Change')}</th><th>${SL('شو يعني','What it means')}</th></tr></thead><tbody>${oth.map(x=>`<tr class="shlk2" data-lg-click="401" data-x401_0="${x.a.id}"><td><b>${esc(shAN(x.a.id))}</b></td><td class="n">${SN(x.o)}</td><td class="n ${x.a.k==='held'&&x.c?'warnc':''}">${SN(x.c)}</td><td class="n">${SN(x.c-x.o)}</td><td class="mut shh">${H[x.a.k]||''}</td></tr>`).join('')}</tbody></table></div></section>`:'';
  const N=[];R.adj.forEach(x=>N.push(`📌 <b>${esc(x.t.d)}</b> · ${esc(shAN(x.t.acc))}: ${SL('انثبّت الرصيد على','balance fixed at')} ${SN(x.t.a)}، ${SL('والقيود قبله كانت بتعطي','the books gave')} ${SN(x.t.a-x.df)} (${SL('فرق','difference')} ${SN(x.df)}). ${esc(x.t.ds||'')}`));
  if(shSum(R.expUS)||shSum(R.incUS))N.push(`🌎 ${SL('أمريكا بالفترة: مصاريف','USA in the period: costs')} ${SN(shSum(R.expUS))}، ${SL('إيرادات','income')} ${SN(shSum(R.incUS))}. ${SL('تفصيلها بتبويب «أمريكا والتصفية»، ومش داخلة بأرقام الإمارات فوق.','Details in the USA tab; not part of the UAE figures above.')}`);
  if(ST.shMemo){const m=shCarMemo(s);N.push(`🚗 ${SL('ثمن شراء السيارات (للاطلاع، مش داخل بالحسابات)','Car purchase prices (memo, not in the books)')}: $ ${SN(m.usd,0)} = ${SN(m.aed)} ${SL('درهم','AED')} · ${m.np} ${SL('سيارة','cars')}.`)}
  if(R.exp.wo)N.push(`✂️ ${SL('شطب','Write-offs')}: ${SN(R.exp.wo)}. ${SL('مبالغ انشطبت عن أصحابها ودخلت مصروف (خسارة)، فنزّلت الربح.','Amounts written off as a loss.')}`);
  srt(R.np).forEach(([c,v])=>N.push(`↪ ${esc(shCN('out',c))}: ${SN(v)}. ${SL('طلعت من الفلوس بس مش مصروف، فما نزّلت الربح.','Cash out, but not an expense.')}`));
  N.push(SL('كل المبالغ بالدرهم. الضغط على أي سطر بيفتح الحركات اللي وراه.','All amounts in AED. Click any line to see its entries.'));
  return pl+cf+ot+`<section class="panel"><h3>📝 ${SL('ملاحظات وتفسيرات','Notes')}</h3><ul class="shnotes">${N.map(x=>`<li>${x}</li>`).join('')}</ul></section>`}
function shRepYM(s,C){const ys=Object.keys(C.Y).sort();
  const tb=(k,title)=>{const cs=[...new Set(ys.flatMap(y=>Object.keys(C.Y[y][k])))].filter(c=>k==='in'||!SH_NOPL.includes(c));
    return `<section class="panel"><h3>${title}</h3><div class="tw"><table><thead><tr><th>${SL('التصنيف','Category')}</th>${ys.map(y=>`<th class="n">${y}</th>`).join('')}<th class="n">${SL('المجموع','Total')}</th></tr></thead><tbody>${cs.map(c=>{const vs=ys.map(y=>C.Y[y][k][c]||0);
      return `<tr><td>${esc(shCN(k,c))}</td>${vs.map((v,i)=>`<td class="n ${v?'shlk':''}" ${v?shGo(k,ys[i],c):''}>${v?SN(v,0):''}</td>`).join('')}<td class="n"><b>${SN(vs.reduce((a,b)=>a+b,0),0)}</b></td></tr>`}).join('')}</tbody>
      <tfoot><tr><td><b>${SL('المجموع','Total')}</b></td>${ys.map(y=>`<td class="n"><b>${SN(k==='in'?C.Y[y].inT:C.Y[y].outT,0)}</b></td>`).join('')}<td class="n"><b>${SN(k==='in'?C.inT:C.outT,0)}</b></td></tr></tfoot></table></div></section>`};
  return tb('in','💰 '+SL('الإيرادات حسب التصنيف والسنة','Income by category & year'))+tb('out','💸 '+SL('المصاريف حسب التصنيف والسنة','Expenses by category & year'))}
function shRepEmp(s,C){const T=s.tx.filter(t=>t.k==='out'&&(t.c==='sal'||t.c==='staff')),ys=[...new Set(T.map(t=>(t.d||'').slice(0,4)))].sort(),ids=[...new Set(T.map(t=>t.em||''))].sort((a,b)=>!a-!b);
  const v=(id,y)=>T.filter(t=>(t.em||'')===id&&(!y||t.d.startsWith(y))).reduce((a,t)=>a+t.a,0);
  return `<section class="panel"><h3>👷 ${SL('الرواتب ومصاريف الموظفين لكل موظف','Salaries & staff costs per employee')}</h3><div class="tw"><table><thead><tr><th>${SL('الموظف','Employee')}</th>${ys.map(y=>`<th class="n">${y}</th>`).join('')}<th class="n">${SL('المجموع','Total')}</th></tr></thead><tbody>${ids.map(id=>`<tr><td>${id?esc(shEN(id)):'<span class="mut">'+SL('بدون موظف محدد','Unassigned')+'</span>'}</td>${ys.map(y=>{const x=v(id,y);return `<td class="n ${x?'shlk':''}" ${x?shGo('out',y,'sal'):''}>${x?SN(x,0):''}</td>`}).join('')}<td class="n"><b>${SN(v(id),0)}</b></td></tr>`).join('')}</tbody>
    <tfoot><tr><td><b>${SL('المجموع','Total')}</b></td>${ys.map(y=>`<td class="n"><b>${SN(T.filter(t=>t.d.startsWith(y)).reduce((a,t)=>a+t.a,0),0)}</b></td>`).join('')}<td class="n"><b>${SN(T.reduce((a,t)=>a+t.a,0),0)}</b></td></tr></tfoot></table></div></section>`}
const SH_RV=[['bs','🧾','الميزانية المفسّرة','Explained balance sheet'],['ym','📅','سنة بسنة لكل تصنيف','By year & category'],['emp','👷','الرواتب لكل موظف','Salaries per employee'],['cont','🚢','الحاويات','Containers']];
function shRepBody(v,p,s,C){return v==='gbs'?shRepGBS(p,s,C):v==='acc'?shAccRep(ST.shRa||'',p).html:v==='unl'?shRepUnl(s):v==='usa'?SH_R.usa(s,C):v==='ym'?shRepYM(s,C):v==='emp'?shRepEmp(s,C):v==='cont'?SH_R.cont(s,C):shRepBS(p,s,C)}
SH_RV.unshift(['gbs','🏛','الميزانية العامة','Balance sheet']);SH_RV.push(['acc','📒','كشف حساب','Account statement'],['unl','⚠️','حركات بنك بدون قيد (للتبرير)','Unlinked bank lines'],['usa','🌎','تصفية أمريكا','USA settlement']);
const SH_RD={gbs:['شو موجود وين (بنك، كاش، أمريكا، عهد، ديون) ومن وين إجت الفلوس، بالكل أو آخر كل سنة','Assets and where the money came from, overall or per year'],bs:['حركة الفلوس بالإمارات خطوة بخطوة لأي فترة','UAE cash movement step by step'],
  ym:['المصاريف والإيرادات لكل تصنيف وكل سنة','Income & expenses per category per year'],emp:['الرواتب ومصاريف الموظفين لكل موظف','Salaries per employee'],cont:['كل حاوية وسياراتها','Each container and its cars'],
  acc:['كل حركات حساب واحد مع الرصيد، بالكل أو بسنة','All entries of one account with running balance'],unl:['دفعات البنك اللي ما إلها قيد، عشان تبرّرها','Bank lines with no entry, to justify'],usa:['المرسل لأمريكا ومصاريفها وإيراداتها والتصفية','USA account and settlement']};
function shPerOpt(v,s,C){if(v==='bs')return{st:'shRp',L:shPer(s,C)};if(v==='gbs'||v==='acc')return{st:v==='gbs'?'shRg':'shRy',L:[['all',v==='gbs'?SL('لليوم (الكل)','As of today (all)'):SL('كل السنين','All years')],...shYears(s).slice().reverse().map(y=>[y,(v==='gbs'?SL('آخر سنة ','End of '):SL('سنة ','Year '))+y])]};return null}
function shPerV(v,s,C){const o=shPerOpt(v,s,C);if(!o)return'all';return o.L.some(x=>x[0]===ST[o.st])?ST[o.st]:'all'}
SH_R.rep=(s,C)=>{const v=SH_RV.some(x=>x[0]===ST.shRv)?ST.shRv:'gbs',o=shPerOpt(v,s,C),p=shPerV(v,s,C),rv=SH_RV.find(x=>x[0]===v);
  const acc=v==='acc'?`<label class="mut">${SL('الحساب','Account')}</label><select data-lg-change="402"><option value="">${SL('الموجود بالإمارات (بنك + كاش)','UAE (bank + cash)')}</option>${(s.acc||[]).map(a=>`<option value="${a.id}" ${a.id===ST.shRa?'selected':''}>${esc(shAN(a.id))}</option>`).join('')}</select>`:'';
  const per=o?`<label class="mut">${SL('الفترة','Period')}</label><select data-lg-change="403" data-x403_0="${o.st}">${o.L.map(([k,l])=>`<option value="${k}" ${k===p?'selected':''}>${esc(l)}</option>`).join('')}</select>`:'';
  const memo=v==='usa'?`<label class="mut"><input type="checkbox" ${ST.shMemo?'checked':''} data-lg-change="404"> ${SL('مع ثمن شراء السيارات (للاطلاع)','With car purchase prices (memo)')}</label>`:'';
  return `<section class="panel shrep"><h3>📑 ${SL('اختار التقرير','Choose a report')}</h3><div class="shrc">${SH_RV.map(([k,i,a,e])=>`<button type="button" class="${k===v?'on':''}" data-lg-click="405" data-x405_0="${k}"><span class="i">${i}</span><b>${SL(a,e)}</b><small>${SH_RD[k]?SL(SH_RD[k][0],SH_RD[k][1]):''}</small></button>`).join('')}</div>
   <div class="tool shrop"><b>${rv[1]} ${SL(rv[2],rv[3])}</b>${acc}${per}${memo}<span data-lgs="flex:1"></span><button class="btn" data-lg-click="406">🖨 ${SL('اطبع هالتقرير / PDF','Print this report / PDF')}</button></div></section>${shRepBody(v,p,s,C)}`};
function shPrintWin(title,sub,h){const s=SHP(),oh=repHead;repHead=shEn()&&s.en?s.en:s.nm;try{repWin(title,sub,h)}finally{repHead=oh}
  if(s.logo){const hd=document.querySelector('#paper .hd');if(hd)hd.insertAdjacentHTML('beforeend',`<img class="shplogo" src="${s.logo}" alt="">`)}}
const shPrintClean=h=>h.replace(/<button[\s\S]*?<\/button>/g,'').replace(/\sonclick="[^"]*"/g,'').replace(/<div class="tool[^"]*">\s*(<span[^>]*><\/span>\s*)*<\/div>/g,'').replace(/<section class="panel[^"]*">/g,'<div class="shps">').replace(/<\/section>/g,'</div>');
A.shRepPrint=()=>{if(!ST.shShow)return info(SL('أظهر الأرقام أول (👁) عشان تنطبع.','Show numbers first (👁) to print them.'));
  const s=SHP(),C=shCalc(),v=SH_RV.some(x=>x[0]===ST.shRv)?ST.shRv:'gbs';if(v==='usa')return A.shUsPrint(!!ST.shMemo);if(v==='acc')return A.shAccPrint(ST.shRa||'',shPerV('acc',s,C));
  const rv=SH_RV.find(x=>x[0]===v),p=shPerV(v,s,C),o=shPerOpt(v,s,C),per=o?((o.L.find(x=>x[0]===p)||['',''])[1]):'';
  shPrintWin(SL(rv[2],rv[3]),per,shPrintClean(shRepBody(v,p,s,C)))};
function shAccRep(id,y){const L=shLedger(id),ttl=id?shAN(id):SL('الموجود بالإمارات (بنك + كاش)','In the UAE (bank + cash)'),R2=L.filter(x=>y==='all'||!y||x.d.startsWith(y)),pre=y&&y!=='all'?L.filter(x=>x.d<y+'-01-01'):[],ob=pre.length?pre[pre.length-1].bal:0;
  const inn=R2.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0),out=R2.filter(x=>x.v<0).reduce((a,x)=>a+x.v,0),cb=R2.length?R2[R2.length-1].bal:ob,w=R2.filter(x=>x.k==='⚠️').length;
  const html=`<section class="panel"><h3>📒 ${esc(ttl)}${y&&y!=='all'?' · '+SL('سنة ','Year ')+y:''}</h3><div class="shkv"><div><small>${SL('رصيد البداية','Opening')}</small><b>${SN(ob)}</b></div><div><small>${SL('داخل','In')}</small><b class="pos">${SN(inn)}</b></div><div><small>${SL('طالع','Out')}</small><b class="neg">${SN(-out)}</b></div><div><small>${SL('رصيد النهاية','Closing')}</small><b>${SN(cb)}</b></div></div>
   <div class="tw"><table class="shled"><thead><tr><th>#</th><th>${SL('التاريخ','Date')}</th><th>${SL('البيان','Description')}</th><th class="n">${SL('داخل','In')}</th><th class="n">${SL('طالع','Out')}</th><th class="n">${SL('الرصيد','Balance')}</th></tr></thead><tbody>
   ${y&&y!=='all'?`<tr class="sho"><td></td><td>${y}-01-01</td><td><b>${SL('رصيد أول السنة','Opening balance')}</b></td><td></td><td></td><td class="n"><b>${SN(ob)}</b></td></tr>`:''}
   ${R2.map((x,i)=>`<tr class="${x.k==='⚠️'?'shw':''}" ${x.id?`data-lg-click="407" data-x407_0="${x.id}"`:''}><td class="mut">${i+1}</td><td>${x.d}</td><td>${x.k} ${esc(x.ds)}</td><td class="n pos">${x.v>0?SN(x.v):''}</td><td class="n neg">${x.v<0?SN(-x.v):''}</td><td class="n">${SN(x.bal)}</td></tr>`).join('')}</tbody>
   <tfoot><tr><td></td><td></td><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${SN(inn)}</b></td><td class="n"><b>${SN(-out)}</b></td><td class="n"><b>${SN(cb)}</b></td></tr></tfoot></table></div>
   ${w?`<p class="mut shh">⚠️ ${w} ${SL('سطر بنك ما إله قيد: انحسب كأنه فلوس طلعت من البنك للكاش (أو العكس). شوف تقرير «حركات بنك بدون قيد».','bank lines have no entry; they were treated as cash moves.')}</p>`:''}</section>`;
  return{ttl,html,sub:y&&y!=='all'?SL('سنة ','Year ')+y:SL('كل السنين','All years')}}
A.shAccPrint=(id,y)=>{if(!ST.shShow)return info(SL('أظهر الأرقام أول (👁) عشان تنطبع.','Show numbers first (👁) to print them.'));const r=shAccRep(id,y||UI.shAy||'all');shPrintWin(SL('كشف حساب','Account statement')+' · '+r.ttl,r.sub,shPrintClean(r.html))};
function shRepUnl(s){const txm=new Map(s.tx.map(t=>[t.id,t])),L=s.bank.filter(b=>!(b.x&&txm.has(b.x))&&!b.g&&!SH_CASHRE.test(b.t||'')).sort((a,b)=>a.d<b.d?-1:1),big=L.filter(b=>Math.abs(b.v)>=100),sm=L.filter(b=>Math.abs(b.v)<100);
  const dd=d=>new Date(d+'T12:00:00Z').getTime(),hint=b=>{const m=s.tx.find(t=>t.d&&Math.abs((+t.a||0)-Math.abs(b.v))<.01&&Math.abs(dd(t.d)-dd(b.d))<=45*864e5&&(b.v<0?['out','tr','draw']:['in','cap','tr']).includes(t.k));return m?`<span class="mut">${m.d} · ${esc(shAN(m.acc))} · ${esc((m.ds||'').slice(0,50))}</span>`:'<span class="warnc">—</span>'};
  const T=a=>a.reduce((x,b)=>x+b.v,0);
  return `<section class="panel"><h3>⚠️ ${SL('حركات بنك بدون قيد (للتبرير)','Unlinked bank lines')}</h3><p class="mut shh">${SL('هاي أسطر بكشف البنك ما انربطت بأي قيد. الحسبة بتعتبرها فلوس طلعت من البنك لإيد جمال كاش (أو العكس). إذا كانت دفعة لمصروف مسجّل بالكاش، تمام. إذا ما إلها قيد أبداً، الكاش المحسوب أكبر من الحقيقي بقيمتها.','These statement lines have no entry; they are treated as moves between the bank and cash.')}</p>
   <div class="tw"><table class="shled"><thead><tr><th>#</th><th>${SL('التاريخ','Date')}</th><th class="n">${SL('المبلغ','Amount')}</th><th>${SL('بيان البنك','Bank text')}</th><th>${SL('قيد بنفس المبلغ (±45 يوم)','Entry with the same amount')}</th><th>${SL('التبرير','Justification')}</th></tr></thead><tbody>${big.map((b,i)=>`<tr><td class="mut">${i+1}</td><td>${b.d}</td><td class="n ${b.v<0?'neg':'pos'}">${SN(b.v)}</td><td>${esc(b.t||'')}</td><td>${hint(b)}</td><td data-lgs="min-width:120px"></td></tr>`).join('')}</tbody>
   <tfoot><tr><td></td><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${SN(T(big))}</b></td><td colspan="3"></td></tr></tfoot></table></div>
   ${sm.length?`<p class="mut shh">${SL('ورسوم وضرائب بنك صغيرة','Plus small bank fees')}: ${sm.length} ${SL('سطر بمجموع','lines totalling')} ${SN(T(sm))}</p>`:''}</section>`}
function shGB(d2){const s=SHP(),X=shBS('',d2),R=X.R,cl=X.close;let cap=0,draw=0;s.tx.forEach(t=>{if(d2&&t.d>d2)return;if(t.k==='cap')cap+=+t.a||0;else if(t.k==='draw')draw+=+t.a||0});
  return{cl,cap,draw,inc:shSum(R.inc),exp:shSum(R.exp),np:shSum(R.np),us:shSum(R.incUS)-shSum(R.expUS),adj:R.adj.reduce((a,x)=>a+x.df,0)}}
function shRepGBS(p,s,C){const ys=shYears(s),y=/^\d{4}$/.test(p)?p:'',cols=y?[[ys[0]&&ys[0]<y?(+y-1)+'-12-31':'0000-01-01',SL('آخر ','End ')+(+y-1)],[y+'-12-31',SL('آخر ','End ')+y]]:[['',SL('لليوم','Today')]];
  const G=cols.map(c=>shGB(c[0])),two=G.length>1,KL={bank:SL('بالبنك','In the bank'),cash:SL('كاش','Cash'),usa:SL('مرسل لأمريكا لسا ما تصفّى','Sent to the USA, not settled'),rcv:SL('ديون للمحل عند الناس','Owed to the shop'),held:SL('عهدة عند شخص','Held in custody'),pass:SL('مبالغ مارّة','Pass-through'),loan:SL('قرض على المحل','Loan to the shop')};
  const row=(l,vs,o={})=>`<tr ${o.on||''} class="${o.on?'shlk2':''} ${o.b?'shbt2':''}"><td>${o.b?'<b>'+l+'</b>':l}${o.h?`<div class="mut shh">${o.h}</div>`:''}</td>${vs.map(v=>`<td class="n ${v<0?'neg':''}">${o.b?'<b>'+SN(v)+'</b>':SN(v)}</td>`).join('')}${two?`<td class="n mut">${SN(vs[1]-vs[0])}</td>`:''}</tr>`;
  const hd=`<thead><tr><th></th>${cols.map(c=>`<th class="n">${esc(c[1])}</th>`).join('')}${two?`<th class="n">${SL('التغيير','Change')}</th>`:''}</tr></thead>`;
  const A2=(s.acc||[]).filter(a=>G.some(g=>Math.abs(g.cl[a.id]||0)>.005)),pos=A2.filter(a=>G.some(g=>(g.cl[a.id]||0)>.005)),neg=A2.filter(a=>!pos.includes(a));
  const sum=f=>G.map(f),tA=sum(g=>pos.reduce((x,a)=>x+Math.max(0,g.cl[a.id]||0),0)),tL=sum(g=>neg.reduce((x,a)=>x-(g.cl[a.id]||0),0)),
    xneg=sum(g=>pos.reduce((x,a)=>x+Math.min(0,g.cl[a.id]||0),0)),net=sum(g=>Object.values(g.cl).reduce((x,v)=>x+v,0));
  const src=[[SL('رأس مال دخل','Capital paid in'),sum(g=>g.cap)],[SL('سحوبات شركاء','Partner draws'),sum(g=>-g.draw)],[SL('إيرادات الإمارات','UAE income'),sum(g=>g.inc)],[SL('مصاريف الإمارات','UAE expenses'),sum(g=>-g.exp)],
    [SL('مصاريف مش تشغيلية (تأمينات وغيرها)','Non-operating items'),sum(g=>-g.np)],[SL('أمريكا: إيرادات − مصاريف (من صفحة أمريكا)','USA: income − costs'),sum(g=>g.us)],[SL('فروقات تثبيت الأرصدة','Balance-fix differences'),sum(g=>g.adj)]].filter(r=>r[1].some(v=>Math.abs(v)>.005));
  const eq=sum((g,i)=>src.reduce((x,r)=>x+r[1][i],0)),okB=net.every((v,i)=>Math.abs(v-eq[i])<.02);
  return `<section class="panel"><h3>🏛 ${SL('الميزانية العامة','Balance sheet')}${y?' · '+y:''}</h3><div class="tw"><table class="shbt shgb">${hd}<tbody>
   <tr class="shsec"><td colspan="${cols.length+1+(two?1:0)}">💼 ${SL('الموجودات: وين الفلوس','Assets: where the money is')}</td></tr>
   ${pos.map(a=>row(esc(shAN(a.id)),G.map(g=>g.cl[a.id]||0),{h:KL[a.k]||'',on:`data-lg-click="408" data-x408_0="${a.id}"`})).join('')}${row(SL('مجموع الموجودات','Total assets'),tA.map((v,i)=>v+xneg[i]),{b:1})}
   ${neg.length?`<tr class="shsec"><td colspan="${cols.length+1+(two?1:0)}">📕 ${SL('المطلوبات: ديون على المحل','Liabilities')}</td></tr>${neg.map(a=>row(esc(shAN(a.id)),G.map(g=>-(g.cl[a.id]||0)),{h:KL[a.k]||'',on:`data-lg-click="409" data-x409_0="${a.id}"`})).join('')}${row(SL('مجموع المطلوبات','Total liabilities'),tL,{b:1})}`:''}
   ${row(SL('الصافي (الموجودات − المطلوبات)','Net (assets − liabilities)'),net,{b:1})}
   <tr class="shsec"><td colspan="${cols.length+1+(two?1:0)}">🤝 ${SL('من وين إجت الفلوس (حقوق الشركاء)','Where the money came from (partners)')}</td></tr>
   ${src.map(r=>row(r[0],r[1])).join('')}${row(SL('المجموع','Total'),eq,{b:1})}</tbody></table></div>
   <p class="${okB?'pos':'neg'}" data-lgs="margin:8px 0 0"><b>${okB?'✓ '+SL('الميزانية متوازنة: الصافي = من وين إجت الفلوس','Balanced: net = sources'):'✗ '+SL('في فرق','Not balanced')+': '+SN(net[net.length-1]-eq[eq.length-1])}</b></p>
   <ul class="shnotes mut"><li>${SL('الفرق بين الإيرادات والمصاريف مش ربح: الربح ما بينحسب إلا بعد تصفية موجودات أمريكا ومصاريفها.','Income − expenses is not profit until the USA side is settled.')}</li><li>${SL('ثمن شراء السيارات المسجّل بالدولار للاطلاع بس، مش داخل هون.','Car purchase prices (USD memo) are not included.')}</li>${y?`<li>${SL('الأرقام لآخر يوم بالسنة، والعمود الأول آخر السنة اللي قبلها للمقارنة.','Figures as of 31 December, compared with the previous year end.')}</li>`:''}</ul></section>`}
const SH_ZC={};let shZt=0,shZa='';
function shZin(el,aid){let z=$('#shzoom');if(!z){document.body.insertAdjacentHTML('beforeend','<div id="shzoom" aria-hidden="true"><img alt=""></div>');z=$('#shzoom')}
  const im=z.querySelector('img');im.src=SH_ZC[aid]||el.src;shZa=aid;z.style.display='block';
  const r=el.getBoundingClientRect(),W=280,H=Math.min(230,innerHeight-16),x=r.right+10+W<innerWidth?r.right+10:Math.max(8,r.left-W-10);
  z.style.left=x+'px';z.style.top=Math.max(8,Math.min(innerHeight-H-8,r.top+r.height/2-H/2))+'px';
  clearTimeout(shZt);if(!SH_ZC[aid]&&MODE==='dbx')shZt=setTimeout(async()=>{const a=(S.atts||[]).find(x=>x.id===aid);if(!a)return;
    try{const b=await dbxGetBin(a.path),pl=await LGPASS(b.slice(12));SH_ZC[aid]=URL.createObjectURL(new Blob([pl],{type:a.type}));if(shZa===aid&&$('#shzoom'))$('#shzoom img').src=SH_ZC[aid]}catch(e){}},350)}
function shZout(){clearTimeout(shZt);shZa='';const z=$('#shzoom');if(z)z.style.display='none'}
{const o=shCarTh;shCarTh=function(c,big){const h=o(c,big),a=!big&&attsOf('shcar',c.id).find(x=>x.thumb);return a?h.replace('<img class="shcth"',`<img class="shcth" data-lg-mouseenter="410" data-x410_0="${a.id}" data-lg-mouseleave="411"`):h}}
Object.assign(SH_CAT.out,{ubuy:['أمريكا: شراء سيارات وبضاعة','USA: buying cars & goods'],ucost:['أمريكا: تكاليف السيارات (من السجل)','USA: car costs (from records)'],utow:['أمريكا: سحب ونقل','USA: towing & transport'],uship:['أمريكا: شحن للإمارات','USA: shipping to the UAE'],ustore:['أمريكا: تخزين وساحة','USA: storage & yard'],ufee:['أمريكا: رسوم مزادات وعمولات','USA: auction fees & commissions'],urep:['أمريكا: تصليح','USA: repairs'],ugen:['أمريكا: مصاريف عامة','USA: general costs']});
Object.assign(SH_CAT.in,{usale:['أمريكا: بيع سيارات وقطع','USA: car & parts sales'],uoth:['أمريكا: إيرادات أخرى','USA: other income']});
const shUsCats=k=>Object.keys(SH_CAT[k]).filter(c=>/^u[a-z]/.test(c)).map(c=>({v:c,l:shCN(k,c)}));
const shRate=()=>+SHP().usdRate||3.6725;
{const o=A.shEd;A.shEd=id=>{const t=SHP().tx.find(x=>x.id===id);if(t&&t.us)return A.shUs(t.k,t);return o(id)}}
A.shUs=async(k,edit)=>{const s=SHP(),usa=shAcc('usa').id;if(!usa)return info(SL('ما في حساب أمريكا بالإعدادات.','No USA account.'));const t=edit||{},rt=t.rate||shRate();
  const r=await askForm((edit?'✏️ ':'＋ ')+(k==='out'?SL('مصروف أمريكا','USA cost'):SL('إيراد أمريكا','USA income')),[{k:'d',l:SL('التاريخ','Date'),t:'date',v:t.d||today(),req:1},
    {k:'c',l:SL('التصنيف','Category'),t:'select',o:shUsCats(k),v:t.c||(k==='out'?'ubuy':'usale')},{k:'usd',l:SL('المبلغ بالدولار $','Amount in USD'),t:'number',v:t.usd??''},{k:'rate',l:SL('سعر الدولار','USD rate'),t:'number',v:rt},
    {k:'aed',l:SL('أو المبلغ بالدرهم مباشرة','Or the AED amount'),t:'number',v:t.usd?'':(t.a??'')},{k:'ds',l:SL('البيان','Description'),v:t.ds||'',wide:1},
    {k:'ct',l:'🚢 '+SL('حاوية (اختياري)','Container (optional)'),t:'select',o:shDash.concat((s.cont||[]).map(c=>({v:c.id,l:c.id+(c.nm?' · '+c.nm:'')}))),v:t.ct||''},{k:'pa',l:'👤 '+SL('الجهة','Party'),v:t.pa||''}],
    {ok:edit?SL('حفظ','Save'):SL('إضافة','Add'),note:(edit?`<button type="button" class="btn red sm" data-lg-click="412" data-x412_0="${edit.id}">${SL('حذف','Delete')}</button> `:'')+SL('بينخصم/بينضاف على حساب أمريكا، وما بيدخل بأرقام الإمارات.','Posted to the USA account only.'),check:v=>num(v.usd)||num(v.aed)?null:SL('اكتب المبلغ بالدولار أو بالدرهم','Enter the amount')});if(!r)return;
  const usd=num(r.usd),rate=num(r.rate)||shRate(),o={d:r.d,k,us:1,acc:usa,c:r.c,a:usd?Math.round(usd*rate*100)/100:num(r.aed),ds:r.ds,ct:r.ct,pa:r.pa};if(usd){o.usd=usd;o.rate=rate}
  Object.keys(o).forEach(x=>{if(o[x]===''||o[x]==null)delete o[x]});
  if(edit){['usd','rate','ct','pa','ds'].forEach(x=>delete edit[x]);Object.assign(edit,o)}else s.tx.push({id:uid(),...o});shSave();toast('✓ '+SL('انحفظ','Saved'))};
A.shRateEd=async()=>{const r=await askForm('💲 '+SL('سعر الدولار الافتراضي','Default USD rate'),[{k:'r',l:SL('درهم لكل دولار','AED per USD'),t:'number',v:shRate(),req:1}]);if(r&&num(r.r)){SHP().usdRate=num(r.r);shSave()}};
A.shAs=async id=>{const s=SHP(),L=s.usAs=s.usAs||[],x=id?L.find(a=>a.id===id):null;
  const r=await askForm(x?'✏️ '+esc(x.nm):'＋ '+SL('موجود بأمريكا (لسا ما انباع)','USA asset (unsold)'),[{k:'nm',l:SL('شو هو (سيارة، قطع، بضاعة بالمخزن…)','What (car, parts, stock…)'),v:x?x.nm:'',req:1},{k:'qty',l:SL('العدد','Qty'),t:'number',v:x?x.qty:1},{k:'usd',l:SL('القيمة التقديرية بالدولار','Estimated value USD'),t:'number',v:x?x.usd:''},{k:'d',l:SL('تاريخ التقدير','As of'),t:'date',v:x?x.d:today()},{k:'note',l:SL('ملاحظات','Notes'),v:x?x.note:'',wide:1}],
    {ok:SL('حفظ','Save'),note:x?`<button type="button" class="btn red sm" data-lg-click="413" data-x413_0="${x.id}">${SL('حذف','Delete')}</button>`:''});if(!r)return;
  const o={nm:r.nm,qty:num(r.qty)||1,usd:num(r.usd),d:r.d,note:r.note};if(x)Object.assign(x,o);else L.push({id:uid(),...o});shSave()};
A.shAsDel=async id=>{const s=SHP();if(await ask(SL('نحذف هالموجود؟','Delete this asset?'),{ok:SL('حذف','Delete'),danger:true})){s.usAs=(s.usAs||[]).filter(a=>a.id!==id);shSave()}};
A.shAsSold=async id=>{const s=SHP(),x=(s.usAs||[]).find(a=>a.id===id),usa=shAcc('usa').id;if(!x||!usa)return;
  const r=await askForm('💰 '+SL('انباع: ','Sold: ')+esc(x.nm),[{k:'d',l:SL('تاريخ البيع','Sale date'),t:'date',v:today(),req:1},{k:'usd',l:SL('سعر البيع بالدولار','Sale price USD'),t:'number',v:x.usd||'',req:1},{k:'rate',l:SL('سعر الدولار','USD rate'),t:'number',v:shRate()}],{ok:SL('سجّل البيع','Record sale')});if(!r)return;
  const usd=num(r.usd),rate=num(r.rate)||shRate(),tx={id:uid(),d:r.d,k:'in',us:1,acc:usa,c:'usale',a:Math.round(usd*rate*100)/100,usd,rate,ds:SL('بيع ','Sale of ')+x.nm};s.tx.push(tx);x.sold={d:r.d,usd,tx:tx.id};shSave();toast('✓ '+SL('انسجل البيع على حساب أمريكا','Sale recorded'))};
function shUsSet(s,C){const usa=shAcc('usa').id,T=s.tx,sm=f=>T.filter(f).reduce((a,t)=>a+(+t.a||0),0);
  const sent=sm(t=>t.k==='tr'&&t.to===usa)+sm(t=>t.k==='cap'&&t.acc===usa),back=sm(t=>t.k==='tr'&&t.acc===usa)+sm(t=>t.k==='draw'&&t.acc===usa);
  const exp=sm(t=>t.us&&t.k==='out'),inc=sm(t=>t.us&&t.k==='in'),rate=shRate(),open=(s.usAs||[]).filter(a=>!a.sold),assets=open.reduce((a,x)=>a+(+x.usd||0)*rate,0);
  const worth=Object.values(C.bal).reduce((a,v)=>a+v,0)+assets,capT=sm(t=>t.k==='cap')-sm(t=>t.k==='draw'),profit=worth-capT;
  const why=[];if(!exp)why.push(SL('لسا ما تسجّلت ولا مصاريف لأمريكا (شراء، شحن…)','No USA costs recorded yet'));if(open.length)why.push(SL(`في ${open.length} موجود بأمريكا لسا ما انباع (قيمته تقديرية)`,`${open.length} USA assets still unsold`));if(Math.abs(C.bal[usa]||0)>1)why.push(SL('حساب أمريكا لسا فيه رصيد ما تسكّر','The USA account still has a balance'));
  return {usa,sent,back,exp,inc,assets,open,worth,capT,profit,why,withUs:C.bal[usa]||0}}
function shUsSettle(s,C,U){const P=s.pt||[],sm=f=>s.tx.filter(f).reduce((a,t)=>a+(+t.a||0),0),hold=p=>(s.acc||[]).filter(a=>a.id===p.cap||a.pt===p.id).reduce((x,a)=>x+(C.bal[a.id]||0),0);
  const oth=p=>{const o=P.filter(x=>x.id!==p.id&&!x.debt),t=o.reduce((x,q)=>x+(+q.sh||0),0);return t?o.map(q=>[q,(+q.sh||0)/t]):[]};
  const dAdj=p=>(+p.debt||0)?-p.debt:P.filter(x=>x.debt).reduce((x,q)=>x+oth(q).filter(([z])=>z.id===p.id).reduce((y,[,f])=>y+q.debt*f,0),0);
  return P.map(p=>{const cap=sm(t=>t.k==='cap'&&t.pt===p.id)-sm(t=>t.k==='draw'&&t.pt===p.id),sh=U.profit*(+p.sh||0)/100,dj=dAdj(p),due=cap+sh+dj,h=hold(p);return {p,cap,sh,dj,due,h,diff:due-h}})}
SH_R.usa=(s,C0)=>{const memo=shCarMemo(s),ua=shAcc('usa').id,C=ST.shMemo&&ua?{...C0,bal:{...C0.bal,[ua]:(C0.bal[ua]||0)-memo.aed}}:C0;const U=shUsSet(s,C);if(!U.usa)return `<section class="panel"><span class="mut">${SL('ما في حساب أمريكا (نوعه usa) بالإعدادات.','No USA account.')}</span></section>`;
  const prov=U.why.length,S2=shUsSettle(s,C,U),ust=s.tx.filter(t=>t.us).sort((a,b)=>(b.d||'').localeCompare(a.d||'')),cat={};ust.forEach(t=>{const k=t.k+'|'+t.c;cat[k]=(cat[k]||0)+t.a});
  const pool=U.worth-U.assets-S2.reduce((a,x)=>a+x.h,0);
  return `<section class="panel"><h3>🧮 ${SL('التصفية النهائية','Final settlement')} <span class="pill ${prov?'warnc':'pos'}">${prov?SL('مؤقتة، قبل التصفية','Provisional'):SL('نهائية','Final')}</span></h3>
   <div class="tool shrt"><button type="button" class="btn ${ST.shMemo?'':'sec'} sm" data-lg-click="414">${ST.shMemo?'☑':'☐'} ${SL('احسب معها ثمن شراء السيارات','Include car purchase prices')} ($ ${SN(memo.usd,0)})</button><span data-lgs="flex:1"></span><button class="btn sm" data-lg-click="415">🖨 ${SL('طباعة مع ثمن السيارات','Print with car prices')}</button><button class="btn sec sm" data-lg-click="416">🖨 ${SL('طباعة بدون','Print without')}</button></div>
   ${prov?`<div class="note shh">⚠️ ${U.why.join(' · ')}${ST.shMemo?' · '+SL('ثمن السيارات محسوب للاطلاع، مش مسجّل مصروف','car prices included as a memo only'):''}</div>`:''}
   <div class="shbs2"><div><h4>🌎 ${SL('حساب أمريكا','USA account')}</h4><table class="shbt"><tbody>${shRow(SL('المرسل لأمريكا (تحويلات + رأس مال انحط هناك)','Sent to the USA (transfers + capital paid there)'),U.sent,{on:`data-lg-click="417" data-x417_0="${U.usa}"`})}${U.back?shRow(SL('رجع للإمارات','Returned to the UAE'),-U.back):''}${shRow(SL('مصاريف أمريكا','USA costs'),-U.exp)}${ST.shMemo?shRow('🚗 '+SL('ثمن شراء السيارات (للاطلاع، من سجل السيارات)','Car purchase prices (memo, from car records)'),-memo.aed,{h:'$ '+SN(memo.usd,0)+' · '+memo.np+SL(' سيارة',' cars')}):''}${shRow(SL('إيرادات أمريكا','USA income'),U.inc,{sign:1})}</tbody><tfoot>${shRow(SL('المفروض ضايل مع أمريكا','Should remain in the USA'),U.withUs)}</tfoot></table></div>
    <div><h4>🏢 ${SL('الشركة كلها','The whole company')}</h4><table class="shbt"><tbody>${shRow(SL('كل الحسابات (إمارات + أمريكا + عهد وديون)','All accounts (UAE + USA + custody & debts)'),U.worth-U.assets,{h:SL('القروض على المحل بالسالب','Loans owed are negative')})}${shRow(SL('موجودات أمريكا لسا ما انباعت (تقديري)','Unsold USA assets (estimate)'),U.assets,{sign:1})}${shRow(SL('ناقص رأس المال المدفوع','Less capital paid in'),-U.capT)}</tbody><tfoot>${shRow(prov?SL('الربح (مؤقت)','Profit (provisional)'):SL('الربح النهائي','Final profit'),U.profit)}</tfoot></table></div></div>
   ${S2.length?`<h4 data-lgs="margin-top:12px">🤝 ${SL('حساب الشركاء','Partners')}</h4><div class="tw"><table><thead><tr><th>${SL('الشريك','Partner')}</th><th class="n">${SL('رأس ماله','Capital')}</th><th class="n">${SL('حصته من الربح','Profit share')}</th><th class="n">${SL('دين / تسوية دين','Debt adj.')}</th><th class="n">${SL('مستحقه','Due')}</th><th class="n">${SL('ماسك','Holding')}</th><th class="n">${SL('الفرق','Balance')}</th></tr></thead><tbody>${S2.map(x=>`<tr><td><b>${esc(shPN(x.p.id))}</b> <span class="mut">${+x.p.sh||0}%</span></td><td class="n">${SN(x.cap,0)}</td><td class="n ${x.sh<0?'neg':''}">${SN(x.sh,0)}</td><td class="n">${x.dj?SN(x.dj,0):''}</td><td class="n"><b>${SN(x.due,0)}</b></td><td class="n">${SN(x.h,0)}</td><td class="n ${x.diff<0?'neg':'pos'}">${SN(x.diff,0)} <span class="mut">${x.diff<-0.5?SL('عليه يسلّم','owes'):x.diff>0.5?SL('إله','is owed'):''}</span></td></tr>`).join('')}</tbody></table></div>
   <div class="mut shh" data-lgs="margin-top:6px">${SL('«ماسك» = رصيد الحساب المربوط بالشريك. ضايل بالمحل برّا الشركاء (بنك، عهد، ديون، قروض):','Holding = balance of accounts linked to the partner. Left in the shop outside partners:')} <b>${SN(pool,0)}</b>${U.assets?' + '+SL('موجودات أمريكا','USA assets')+' '+SN(U.assets,0):''}. ${SL('الفروقات بتتسكّر منها بعد ما تنحصّل وتنباع.','Balances are settled from these once collected and sold.')}</div>`:''}</section>
  <section class="panel"><h3>📒 ${SL('مصاريف وإيرادات أمريكا','USA costs & income')}</h3><div class="tool shrt"><button class="btn sm" data-lg-click="418">＋ ${SL('مشتريات / مصروف أمريكا','USA purchase / cost')}</button><button class="btn sm" data-lg-click="419">＋ ${SL('إيراد أمريكا','USA income')}</button><button class="btn sec sm" data-lg-click="420" data-x420_0="${U.usa}" data-x420_1="${shAcc('bank').id||''}">⇄ ${SL('فلوس رجعت للإمارات','Money back to the UAE')}</button><button class="btn sec sm" data-lg-click="421">💲 ${SL('سعر الدولار','USD rate')} ${shRate()}</button></div>
   ${Object.keys(cat).length?`<div class="shchips" data-lgs="margin:6px 0">${Object.entries(cat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{const [kk,c]=k.split('|');return `<span class="sch"><span>${kk==='in'?'💰':'💸'} ${esc(shCN(kk,c))}</span><b>${SN(v,0)}</b></span>`}).join('')}</div>`:''}
   ${ust.length?shTxTable(ust.slice(0,ST.shMore||300)):`<div class="mut">${SL('لسا ما في حركات. لما تسافر وتخلص معهم، سجّل هون كل مصروف وإيراد هناك (بالدولار)، وكل إشي بينعكس على التصفية فوق وعلى شريط الأرقام.','No entries yet. Record each USA cost and income here (in USD); everything reflects on the settlement above.')}</div>`}</section>
  <section class="panel"><h3>📦 ${SL('موجودات أمريكا (لسا ما انباعت)','USA assets (unsold)')}</h3><div class="tool"><button class="btn sec sm" data-lg-click="422">＋ ${SL('موجود','Asset')}</button></div>
   ${(s.usAs||[]).length?`<div class="tw"><table><thead><tr><th>${SL('شو','What')}</th><th class="n">${SL('العدد','Qty')}</th><th class="n">$</th><th class="n">${SL('بالدرهم','AED')}</th><th>${SL('الحالة','Status')}</th><th></th></tr></thead><tbody>${s.usAs.map(a=>`<tr data-lg-click="423" data-x423_0="${a.id}" data-lgs="cursor:pointer"><td>${esc(a.nm)}${a.note?'<div class="mut shdet">'+esc(a.note)+'</div>':''}</td><td class="n">${a.qty||1}</td><td class="n">${SN(a.usd||0,0)}</td><td class="n">${SN((a.usd||0)*shRate(),0)}</td><td>${a.sold?'<span class="pill pos">'+SL('انباع ','Sold ')+esc(a.sold.d)+' · $'+SN(a.sold.usd,0)+'</span>':'<span class="pill">'+SL('موجود','Unsold')+'</span>'}</td><td>${a.sold?'':`<button class="btn sm" data-lg-click="424" data-x424_0="${a.id}">💰 ${SL('انباع','Sold')}</button>`}</td></tr>`).join('')}</tbody></table></div>`:`<div class="mut">${SL('سجّل هون السيارات والقطع والبضاعة اللي لسا بأمريكا، بقيمة تقديرية. لما ينباع إشي اضغط «انباع» وبيتسجّل إيراد على حساب أمريكا.','List the cars, parts and stock still in the USA with an estimated value.')}</div>`}</section>`};

function shCarMemo(s){const G={},rate=shRate();let usd=0,aed=0,np=0;
  (s.cars||[]).filter(c=>c.ct||+c.usd).forEach(c=>{const k=c.ct||'',g=G[k]||(G[k]={n:0,np:0,usd:0,aed:0}),u=+c.usd||0,a=+c.aed||(u*rate);g.n++;if(u||a){g.np++;np++}g.usd+=u;g.aed+=a;usd+=u;aed+=a});
  return {G,usd,aed,np,n:(s.cars||[]).filter(c=>c.ct||+c.usd).length,loc:(s.cars||[]).filter(c=>!c.ct&&!+c.usd).length}}
function shCarMemoHTML(s){const m=shCarMemo(s);if(!m.n)return '';const cn=id=>{const c=(s.cont||[]).find(x=>x.id===id);return c?esc(c.id+(c.nm?' · '+c.nm:'')):SL('بدون كونتينر','No container')};
  const ks=Object.keys(m.G).sort((a,b)=>{const da=((s.cont||[]).find(x=>x.id===a)||{}).d||'9',db=((s.cont||[]).find(x=>x.id===b)||{}).d||'9';return da.localeCompare(db)});
  return `<section class="panel"><h3>🚗 ${SL('ثمن شراء السيارات حسب الكونتينر','Car purchase prices by container')} <span class="pill">${SL('للاطلاع، مش داخل بالحسابات','Memo, not in the books')}</span></h3>
   <div class="tw"><table><thead><tr><th>${SL('الكونتينر','Container')}</th><th class="n">${SL('سيارات','Cars')}</th><th class="n">${SL('إلها سعر','Priced')}</th><th class="n">${SL('الثمن $','Price $')}</th><th class="n">${SL('بالدرهم','AED')}</th></tr></thead><tbody>${ks.map(k=>{const g=m.G[k];return `<tr class="shlk2" data-lg-click="425" data-x425_0="${k}"><td><b>${cn(k)}</b></td><td class="n">${g.n}</td><td class="n ${g.np<g.n?'warnc':''}">${g.np}</td><td class="n">${SN(g.usd,0)}</td><td class="n">${SN(g.aed,0)}</td></tr>`}).join('')}</tbody>
   <tfoot><tr><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${m.n}</b></td><td class="n"><b>${m.np}</b></td><td class="n"><b>${SN(m.usd,0)}</b></td><td class="n"><b>${SN(m.aed,0)}</b></td></tr></tfoot></table></div>
   <div class="mut shh" data-lgs="margin-top:6px">${(m.loc?SL(`${m.loc} سيارة محلية (بدون كونتينر) مش محسوبة لأنها انشرت بالإمارات وداخلة بمصاريفها. `,`${m.loc} local cars excluded. `):'')+SL('من سجل السيارات زي ما هي مسجّلة. مش مصروف ولا بيأثر على الأرصدة. لما تفعّل «احسب معها» فوق بيظهر بالتصفية وبالجمع، وبتقدر تطبع مع أو بدون. لتعديل سعر سيارة: تبويب السيارات.','From the car records as entered. Not an expense; turn on “include” above to show it in the settlement.')}</div></section>`}
{const o=SH_R.usa;SH_R.usa=(s,C)=>o(s,C)+shCarMemoHTML(s)}
A.shUsPrint=w=>{if(!ST.shShow)return info(SL('أظهر الأرقام أول (👁) عشان تنطبع.','Show numbers first (👁) to print them.'));const s=SHP(),old=ST.shMemo;ST.shMemo=!!w;
  try{let h=SH_R.usa(s,shCalc());if(!w)h=h.replace(/<section class="panel"><h3>🚗[\s\S]*?<\/section>/,'');
    h=h.replace(/<button[\s\S]*?<\/button>/g,'').replace(/\sonclick="[^"]*"/g,'').replace(/<div class="tool[^"]*">\s*(<span[^>]*><\/span>)?\s*<\/div>/g,'').replace(/<section class="panel[^"]*">/g,'<div class="shps">').replace(/<\/section>/g,'</div>');
    const oh=repHead;repHead=shEn()&&s.en?s.en:s.nm;try{repWin(SL('أمريكا والتصفية','USA & settlement'),w?SL('مع ثمن شراء السيارات (للاطلاع)','With car purchase prices (memo)'):SL('بدون ثمن شراء السيارات','Without car purchase prices'),h)}finally{repHead=oh}
    if(s.logo){const hd=document.querySelector('#paper .hd');if(hd)hd.insertAdjacentHTML('beforeend',`<img class="shplogo" src="${s.logo}" alt="">`)}}
  finally{ST.shMemo=old}};
function shUsBlock(R,net){const i=shSum(R.incUS),e=shSum(R.expUS);if(!i&&!e)return '';const srt=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]),go=`data-lg-click="426"`;
  return `<div class="shbs2" data-lgs="margin-top:10px"><div><h4>🌎 ${SL('إيرادات أمريكا','USA income')}</h4><table class="shbt"><tbody>${srt(R.incUS).map(([c,v])=>shRow(esc(shCN('in',c)),v,{on:go})).join('')||'<tr><td class="mut">—</td><td></td></tr>'}</tbody><tfoot>${shRow(SL('مجموع إيرادات أمريكا','Total USA income'),i)}</tfoot></table></div>
   <div><h4>🌎 ${SL('مصاريف أمريكا','USA costs')}</h4><table class="shbt"><tbody>${srt(R.expUS).map(([c,v])=>shRow(esc(shCN('out',c)),v,{on:go})).join('')||'<tr><td class="mut">—</td><td></td></tr>'}</tbody><tfoot>${shRow(SL('مجموع مصاريف أمريكا','Total USA costs'),e)}</tfoot></table></div></div>
   <div class="shkv" data-lgs="margin-top:8px"><div><small>${SL('الفرق مع أمريكا (إمارات + أمريكا)','Difference incl. the USA')}</small><b class="${net+i-e<0?'neg':''}">${SN(net+i-e)}</b></div></div>`}
{const o=SH_R.sum;SH_R.sum=(s,C)=>{const T=s.tx.filter(t=>t.us),i=T.filter(t=>t.k==='in').reduce((a,t)=>a+t.a,0),e=T.filter(t=>t.k==='out').reduce((a,t)=>a+t.a,0);
  return o(s,C)+(T.length?`<section class="panel shlk2" data-lg-click="427"><h3>🌎 ${SL('أمريكا (من صفحة أمريكا)','USA (from the USA tab)')}</h3><div class="shkv"><div><small>${SL('مصاريف ومشتريات','Costs & purchases')}</small><b>${SN(e)}</b></div><div><small>${SL('إيرادات','Income')}</small><b>${SN(i)}</b></div><div><small>${SL('الفرق الكلي مع الإمارات','Total incl. the UAE')}</small><b class="${C.net+i-e<0?'neg':''}">${SN(C.net+i-e)}</b></div></div></section>`:'')}}

const SH_TN=k=>{const x=SH_TABS.find(t=>t[0]===k);return x?SL(x[2],x[3]):k};
A.shScrPrint=()=>{if(!ST.shShow)return info(SL('أظهر الأرقام أول (👁) عشان تنطبع.','Show numbers first (👁) to print them.'));const T=ST.shTab||'sum';
  if(T==='rep')return A.shRepPrint();if(T==='usa')return A.shUsPrint(!!ST.shMemo);if(T==='set')return info(SL('صفحة الإعدادات ما بتنطبع. اختار تبويب ثاني.','Settings cannot be printed.'));
  const om=ST.shMore;ST.shMore=1e9;render();const body=$('#shbody');if(!body){ST.shMore=om;return}
  const f=[];body.querySelectorAll('select').forEach(x=>{const o=x.options[x.selectedIndex];if(o&&o.text)f.push(o.text.trim())});body.querySelectorAll('input.shsq,input[type=search]').forEach(x=>{if(x.value.trim())f.push('🔍 '+x.value.trim())});
  body.querySelectorAll('.shc.on span:first-child,.sch.on span:first-child,.shtabs2 .on,.tool .tab.on').forEach(x=>{const t=x.textContent.trim();if(t&&!f.includes(t))f.push(t)});
  const c=body.cloneNode(true);ST.shMore=om;render();
  c.querySelectorAll('.shcat,.shsub,.shfh input,select,input,button,.tool,.shzoom,.shtot').forEach(x=>x.remove());
  c.querySelectorAll('[onclick]').forEach(x=>x.removeAttribute('onclick'));c.querySelectorAll('[style*="cursor"]').forEach(x=>x.style.cursor='');
  c.querySelectorAll('th[data-so]').forEach(x=>{if(x.dataset.so)x.textContent+=' '+x.dataset.so});
  let h=c.innerHTML.replace(/<section class="panel[^"]*">/g,'<div class="shps">').replace(/<section class="shres">/g,'<div>').replace(/<\/section>/g,'</div>');
  shPrintWin(SH_TN(T),f.filter(x=>!/^(الكل|All)$/.test(x)).join(' · ')||SL('الكل','All'),h)};
function shRecData(s){const bank=shAcc('bank').id,B=new Map(s.bank.map(b=>[b.id,b])),txm=new Map(s.tx.map(t=>[t.id,t])),mo=d=>(d||'').slice(0,7);
  const L=s.bank.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),M={};
  L.forEach(b=>{const m=mo(b.d),o=M[m]||(M[m]={m,open:+b.b-b.v,inn:0,out:0,close:0,n:0,g:0,lk:0});if(b.g){o.g++;}else{o.n++;b.v>0?o.inn+=b.v:o.out-=b.v}if(b.x&&txm.has(b.x))o.lk++;o.close=+b.b});
  /* أثر كل قيد على البنك: بالدفتر بتاريخه، وبالكشف بتاريخ أسطره */
  const it=[];s.tx.forEach(t=>{if(t.k==='set')return;const a=+t.a||0;let te=0;if(t.acc===bank)te+=t.k==='in'||t.k==='cap'?a:-a;if(t.k==='tr'&&t.to===bank)te+=a;if(!te)return;
    const ls=(t.bk||[]).map(i=>B.get(i)).filter(b=>b&&b.x===t.id),lv=ls.reduce((x,b)=>x+b.v,0),lm=ls.map(b=>mo(b.d));
    if(ls.length&&lm.every(x=>x===mo(t.d))&&Math.abs(lv-te)<.005)return;it.push({t,te,ls,lv,tm:mo(t.d)})});
  const ms=Object.keys(M).sort();ms.forEach(m=>{const o=M[m];o.items=[];let df=0;
    it.forEach(x=>{const v=(x.tm<=m?x.te:0)-x.ls.filter(b=>mo(b.d)<=m).reduce((a,b)=>a+b.v,0);if(Math.abs(v)>.005){df+=v;o.items.push({...x,v})}});
    o.df=df;o.kind=Math.abs(df)<.01&&!o.g?'ok':o.g?'gap':o.items.every(x=>x.ls.length&&Math.abs(x.lv-x.te)<.005)?'time':'bad'});
  return{M,ms,it}}
function shRec(s,C){const {M,ms,it}=shRecData(s),ys=[...new Set(ms.map(m=>m.slice(0,4)))].sort().reverse(),cnt=k=>ms.filter(m=>M[m].kind===k).length,fix=it.filter(x=>x.ls.length&&Math.abs(x.lv-x.te)<.005&&new Set(x.ls.map(b=>b.d.slice(0,7))).size===1&&x.tm!==x.ls[0].d.slice(0,7));
  const st={ok:['✓',SL('مطابق','Matched'),''],time:['⏱',SL('فرق تواريخ','Date difference'),'warnc'],bad:['⚠️',SL('فرق لازم يتراجع','Needs review'),'neg'],gap:['⚠️',SL('كشف ناقص','Missing statement'),'neg']};
  const row=m=>{const o=M[m],x=st[o.kind];return `<tr class="${o.kind!=='ok'?'shrw':''}"><td>${m}</td><td class="n">${SN(o.open)}</td><td class="n pos">${SN(o.inn)}</td><td class="n neg">${SN(o.out)}</td><td class="n"><b>${SN(o.close)}</b></td><td class="n">${SN(o.close+o.df)}</td><td class="n ${x[2]}">${o.kind==='ok'?'':SN(o.df)}</td><td class="${x[2]}">${x[0]} ${x[1]}</td><td class="n mut">${o.lk}/${o.n}</td></tr>`+
    (o.items.length?`<tr class="shrd"><td></td><td colspan="8">${o.items.map(i=>`<div>• <a class="lnk" data-lg-click="428" data-x428_0="${i.t.id}">${esc(i.t.d)} · ${esc(shTxL(i.t))}</a> <b class="${i.v<0?'neg':''}">${SN(i.v)}</b> <span class="mut">${!i.ls.length?SL('مش مربوط بسطر كشف','not linked to a statement line'):Math.abs(i.lv-i.te)>.005?SL('مبلغه غير مبلغ الكشف','amount differs from statement')+' ('+SN(i.lv)+')':SL('بالكشف بتاريخ ','in the statement on ')+i.ls.map(b=>b.d).filter((v,k,a)=>a.indexOf(v)===k).join('، ')}</span></div>`).join('')}</td></tr>`:'')};
  return `<section class="panel"><h3>📅 ${SL('المطابقة الشهرية: كشف البنك هو المرجع','Monthly reconciliation: the bank statement is the reference')}</h3>
   <div class="shkv"><div><small>✓ ${SL('شهور مطابقة','Matched months')}</small><b class="pos">${cnt('ok')}</b></div><div><small>⏱ ${SL('فرق تواريخ بس','Date differences only')}</small><b class="${cnt('time')?'warnc':''}">${cnt('time')}</b></div><div><small>⚠️ ${SL('لازم تتراجع','Need review')}</small><b class="${cnt('bad')+cnt('gap')?'neg':''}">${cnt('bad')+cnt('gap')}</b></div></div>
   ${fix.length?`<div class="tool"><button class="btn sm" data-lg-click="429">📌 ${SL('اعتمد تاريخ الكشف','Use the statement date')} (${fix.length} ${SL('قيد','entries')})</button><span class="mut shh">${SL('بيغيّر تاريخ القيد لتاريخ سطره بالكشف، فبيختفي فرق التواريخ.','Moves each entry to its statement date.')}</span></div>`:''}
   <div class="tw"><table class="shrec"><thead><tr><th>${SL('الشهر','Month')}</th><th class="n">${SL('رصيد أول الشهر','Opening')}</th><th class="n">${SL('داخل','In')}</th><th class="n">${SL('طالع','Out')}</th><th class="n">${SL('رصيد آخر الشهر (الكشف)','Closing (statement)')}</th><th class="n">${SL('الدفتر','Ledger')}</th><th class="n">${SL('الفرق','Diff')}</th><th>${SL('الحالة','Status')}</th><th class="n">${SL('مربوطة','Linked')}</th></tr></thead>
   ${ys.map(y=>{const yy=ms.filter(m=>m.startsWith(y)),a=M[yy[0]],z=M[yy[yy.length-1]],bad=yy.filter(m=>M[m].kind!=='ok').length;
     return `<tbody><tr class="shry"><td colspan="2"><b>${y}</b> ${bad?`<span class="warnc">· ${bad} ${SL('شهر فيه فرق','months with a difference')}</span>`:'<span class="pos">· ✓</span>'}</td><td class="n pos">${SN(yy.reduce((x,m)=>x+M[m].inn,0))}</td><td class="n neg">${SN(yy.reduce((x,m)=>x+M[m].out,0))}</td><td class="n"><b>${SN(z.close)}</b></td><td colspan="4" class="mut">${SL('من','from')} ${SN(a.open)}</td></tr>${yy.map(row).join('')}</tbody>`}).join('')}</table></div>
   <p class="mut shh">${SL('رصيد أول وآخر الشهر والداخل والطالع من الكشف نفسه. «الدفتر» هو رصيد البنك حسب القيود. ⏱ يعني قيد مسجّل بشهر وحركته بالكشف بشهر ثاني (بينحل لحاله). ⚠️ يعني قيد مش مربوط أو مبلغه مختلف.','Opening, closing, in and out come from the statement itself. ⏱ = an entry dated in another month than its line. ⚠️ = unlinked or different amount.')}</p></section>`}
A.shRecFix=async()=>{const s=SHP(),{it}=shRecData(s),fx=it.filter(x=>x.ls.length&&Math.abs(x.lv-x.te)<.005&&new Set(x.ls.map(b=>b.d.slice(0,7))).size===1&&x.tm!==x.ls[0].d.slice(0,7));if(!fx.length)return;
  const L=fx.map(x=>x.t.d+' ← '+x.ls[0].d+' · '+shTxL(x.t)).join('\n');
  if(!await ask(SL('نغيّر تاريخ هالقيود لتاريخها بكشف البنك؟','Move these entries to their statement dates?')+'\n\n'+L,{ok:SL('اعتمد تاريخ الكشف','Use statement dates')}))return;
  fx.forEach(x=>{const d=x.ls.map(b=>b.d).sort().pop();x.t.dfix=x.t.dfix||x.t.d;x.t.d=d});shSave();toast('📌 '+fx.length+' '+SL('قيد صار بتاريخ الكشف','entries moved'))};
SH_TABS.splice(SH_TABS.findIndex(x=>x[0]==='in')+1,0,['day','📓','اليومية','Daily book']);
const shDayRaw=s=>(s&&s.day)||[];const shDay=s=>shDayAll(s);
const shDayMs=s=>[...new Set(shDay(s).map(r=>r.d.slice(0,7)))].sort();
const shDaySrc=x=>x.ct==='L'?'L':x.ct?x.ct:(/محل[يى]/.test(x.ds||'')?'L':'');
const shDaySrcL=k=>k==='L'?'🏠 '+SL('بضاعة محلية','Local goods'):k?'🚢 '+SL('كونتينر ','Container ')+k:SL('غير محدد','Not specified');
const shDayCts=s=>[...new Set(shDay(s).map(r=>r.ct).filter(x=>x&&x!=='L'))].sort((a,b)=>(+a||0)-(+b||0));
const shDayAgg=L=>{const g={a:0,r:0,f:0,bx:0,bk:0,ns:0,ne:0};L.forEach(x=>{g.a+=x.a;g.r+=x.r;g.f+=x.f;g.bx+=x.bx;g.bk+=x.bk+x.o;x.s==='s'?g.ns++:g.ne++});return g};
const shBooksM=(s,m)=>{let i=0,o=0;s.tx.forEach(t=>{if(t.us||!(t.d||'').startsWith(m))return;if(t.k==='in')i+=+t.a||0;else if(t.k==='out'&&!SH_NOPL.includes(t.c))o+=+t.a||0});return{i,o}};
async function shDayImport(d){const s=SHP();if(!s||!shOpen())return info(SL('افتح قسم المحل أول، بعدين استورد ملف اليومية.','Open the shop first.'));
  const L=(d.rows||[]).filter(r=>r&&/^\d{4}-\d\d-\d\d$/.test(r.d||'')&&(r.s==='s'||r.s==='e'));if(!L.length)return info(SL('ما في أسطر يومية بالملف.','No daily lines in the file.'));
  if(shDayRaw(s).length&&!(await ask(SL(`في يومية موجودة (${shDayRaw(s).length} سطر). بدك تستبدلها بالملف الجديد (${L.length} سطر)؟ باقي حسابات المحل ما بتتغيّر.`,'Replace the existing daily book? The rest of the shop stays as is.'),{title:SL('استبدال اليومية','Replace daily book'),ok:SL('استبدل','Replace')})))return;
  s.day=L.map(r=>({d:r.d,s:r.s,ds:String(r.ds||'').slice(0,200),a:+r.a||0,r:+r.r||0,db:+r.db||0,f:+r.f||0,bx:+r.bx||0,bk:+r.bk||0,o:+r.o||0,ct:r.ct?String(r.ct):''}));
  ST.shTab='day';ST.shDm='all';shSave();const ms=shDayMs(s);
  info(SL(`انستوردت اليومية: ${L.length} سطر من ${ms[0]} لـ ${ms[ms.length-1]}. باقي الحسابات ما تغيّرت. احذف ملف الاستيراد من جهازك هلأ.`,`Daily book imported: ${L.length} lines.`),'✓ '+SL('تم','Done'))}
const SH_DAYH=()=>`<thead><tr><th>${SL('التاريخ','Date')}</th><th></th><th>${SL('التفاصيل','Details')}</th><th>${SL('ك','Ct')}</th><th class="n">${SL('مبيع','Sale')}</th><th class="n">${SL('إيداع / مردود','Deposit / return')}</th><th class="n">${SL('عهدة للصندوق','Float in')}</th><th class="n">${SL('من الصندوق','From till')}</th><th class="n">${SL('من البنك وغيره','Bank & other')}</th></tr></thead>`;
const shDayTr=x=>`<tr><td>${x.d}</td><td>${x.s==='s'?'💰':'💸'}</td><td>${esc(x.ds)}${x.db?` <span class="mut">(${SL('دين','debt')} ${SN(x.db,0)})</span>`:''}</td><td>${x.ct?esc(x.ct):''}</td><td class="n">${x.a?SN(x.a):''}</td><td class="n">${x.r?SN(x.r):''}</td><td class="n">${x.f?SN(x.f):''}</td><td class="n">${x.bx?SN(x.bx):''}</td><td class="n">${x.bk+x.o?SN(x.bk+x.o):''}</td></tr>`;
const shDayFt=(g,l)=>`<tfoot><tr><td colspan="4"><b>${l||SL('المجموع','Total')}</b></td><td class="n"><b>${SN(g.a)}</b></td><td class="n"><b>${SN(g.r)}</b></td><td class="n"><b>${SN(g.f)}</b></td><td class="n"><b>${SN(g.bx)}</b></td><td class="n"><b>${SN(g.bk)}</b></td></tr></tfoot>`;
function shDayLines(L,asc,daySub){const R2=L.slice().sort((a,b)=>asc?(a.d<b.d?-1:a.d>b.d?1:0):(a.d<b.d?1:a.d>b.d?-1:0));let h='',cur=null,buf=[];
  const flush=()=>{if(daySub&&buf.length>1){const g=shDayAgg(buf);h+=`<tr class="sho"><td colspan="4"><small>${SL('مجموع يوم ','Day total ')}${cur}</small></td><td class="n"><small>${g.a?SN(g.a):''}</small></td><td class="n"><small>${g.r?SN(g.r):''}</small></td><td class="n"><small>${g.f?SN(g.f):''}</small></td><td class="n"><small>${g.bx?SN(g.bx):''}</small></td><td class="n"><small>${g.bk?SN(g.bk):''}</small></td></tr>`}buf=[]};
  R2.forEach(x=>{if(x.d!==cur){flush();cur=x.d}buf.push(x);h+=shDayTr(x)});flush();
  return `<div class="tw"><table class="shled">${SH_DAYH()}<tbody>${h}</tbody>${shDayFt(shDayAgg(L))}</table></div>`}
function shDayMonths(s,click,y){const D=shDay(s),ms=shDayMs(s).filter(m=>!y||m.startsWith(y));let T={a:0,r:0,f:0,bx:0,bk:0,bi:0,bo:0};
  const rows=ms.map(m=>{const g=shDayAgg(D.filter(x=>x.d.startsWith(m))),b=shBooksM(s,m);T.a+=g.a;T.r+=g.r;T.f+=g.f;T.bx+=g.bx;T.bk+=g.bk;T.bi+=b.i;T.bo+=b.o;
    return `<tr${click?` data-lg-click="430" data-x430_0="${m}" data-lgs="cursor:pointer"`:''}><td>${m}</td><td class="n">${SN(g.a,0)}</td><td class="n">${SN(g.r,0)}</td><td class="n">${SN(g.f,0)}</td><td class="n">${SN(g.bx,0)}</td><td class="n">${SN(g.bk,0)}</td><td class="n">${SN(b.i,0)}</td><td class="n">${SN(g.a-b.i,0)}</td><td class="n">${SN(g.bx+g.bk,0)}</td><td class="n">${SN(b.o,0)}</td></tr>`}).join('');
  return `<div class="tw"><table class="shled"><thead><tr><th>${SL('الشهر','Month')}</th><th class="n">${SL('مبيعات اليومية','Daily sales')}</th><th class="n">${SL('إيداعات / مردود','Deposits / returns')}</th><th class="n">${SL('عهدة للصندوق','Float in')}</th><th class="n">${SL('مصاريف من الصندوق','Till expenses')}</th><th class="n">${SL('من البنك وغيره','Bank & other')}</th><th class="n">${SL('إيرادات الدفاتر','Books income')}</th><th class="n">${SL('فرق الإيراد','Income diff')}</th><th class="n">${SL('مصاريف اليومية','Daily expenses')}</th><th class="n">${SL('مصاريف الدفاتر','Books expenses')}</th></tr></thead><tbody>${rows}</tbody>
   <tfoot><tr><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${SN(T.a,0)}</b></td><td class="n"><b>${SN(T.r,0)}</b></td><td class="n"><b>${SN(T.f,0)}</b></td><td class="n"><b>${SN(T.bx,0)}</b></td><td class="n"><b>${SN(T.bk,0)}</b></td><td class="n"><b>${SN(T.bi,0)}</b></td><td class="n"><b>${SN(T.a-T.bi,0)}</b></td><td class="n"><b>${SN(T.bx+T.bk,0)}</b></td><td class="n"><b>${SN(T.bo,0)}</b></td></tr></tfoot></table></div>
   <p class="mut shh">${SL('«إيرادات الدفاتر» و«مصاريف الدفاتر» من قيود البرنامج بنفس الشهر. الفرق طبيعي إذا الحاوية أو السيارة انسجّلت بالدفاتر بشهر ثاني أو كمجموع واحد.','Books columns come from the entries of the same month.')}</p>`}
const shDayEmpty=()=>`<section class="panel"><h3>📓 ${SL('يومية المحل','Daily book')}</h3><p class="mut shh">${SL('هون بتنعرض ملفات المبيعات والمصاريف اليومية سطر بسطر: شو انباع كل يوم ومن أي كونتينر، وشو انصرف ومن وين (العهدة، الصندوق، البنك). للاطلاع والتقارير بس، ما بتأثر على الأرصدة.','Daily sales and expense sheets, line by line. For reference and reports only; balances are not affected.')}</p><button class="btn" data-lg-click="431">⬆ ${SL('استيراد ملف اليومية (JSON)','Import daily file (JSON)')}</button></section>`;
function shDayPerOpt(s){return{st:'shRdm',L:[['all',SL('كل الأشهر (ملخص شهري)','All months (monthly summary)')],...shDayMs(s).slice().reverse().map(m=>[m,SL('شهر ','Month ')+m+SL(' (يوم بيوم)',' (day by day)')])]}}
function shRepDay(p,s){if(!shDay(s).length)return shDayEmpty();
  if(p==='all')return `<section class="panel"><h3>📓 ${SL('اليومية: ملخص كل شهر','Daily book: per month')}</h3>${shDayMonths(s,false)}</section>`;
  const L=shDay(s).filter(x=>x.d.startsWith(p)),S2=L.filter(x=>x.s==='s'),E=L.filter(x=>x.s==='e'),b=shBooksM(s,p),g=shDayAgg(L);
  return `<section class="panel"><h3>📓 ${SL('يومية شهر ','Daily book ')}${p}</h3><div class="shkv"><div><small>${SL('المبيعات','Sales')}</small><b>${SN(g.a)}</b></div><div><small>${SL('إيداعات / مردود','Deposits / returns')}</small><b>${SN(g.r)}</b></div><div><small>${SL('مصاريف من الصندوق','Till expenses')}</small><b>${SN(g.bx)}</b></div><div><small>${SL('من البنك وغيره','Bank & other')}</small><b>${SN(g.bk)}</b></div><div><small>${SL('إيرادات الدفاتر','Books income')}</small><b>${SN(b.i)}</b></div><div><small>${SL('مصاريف الدفاتر','Books expenses')}</small><b>${SN(b.o)}</b></div></div>
   <h3 data-lgs="margin-top:12px">💰 ${SL('المبيعات يوم بيوم','Sales day by day')} (${S2.length})</h3>${S2.length?shDayLines(S2,true,true):'—'}
   <h3 data-lgs="margin-top:12px">💸 ${SL('المصاريف يوم بيوم','Expenses day by day')} (${E.length})</h3>${E.length?shDayLines(E,true,true):'—'}</section>`}
function shRepDct(s){const D=shDay(s).filter(x=>x.s==='s');if(!shDay(s).length)return shDayEmpty();const G={};
  D.forEach(x=>{const k=shDaySrc(x),o=G[k]||(G[k]={n:0,a:0,d1:x.d,d2:x.d});o.n++;o.a+=x.a;if(x.d<o.d1)o.d1=x.d;if(x.d>o.d2)o.d2=x.d});
  const rk=k=>k===''?1e9:k==='L'?1e8:(+k||0),ks=Object.keys(G).sort((a,b)=>rk(a)-rk(b)),tot=D.reduce((x,r)=>x+r.a,0);
  return `<section class="panel"><h3>🚢 ${SL('مبيعات اليومية حسب المصدر (كونتينر أو محلي)','Daily sales by source (container or local)')}</h3><p class="mut shh">${SL('المصدر مأخوذ من كتابة الموظف بالتفاصيل: «ك 10» أو «كونتينر 7» يعني كونتينر، و«محلي» يعني بضاعة محلية. اللي ما انكتب فيه إشي تحت «غير محدد»، وبتقدر تحدده بالضغط على السطر باليومية.','Source taken from the written details.')}</p>
   <div class="tw"><table class="shled"><thead><tr><th>${SL('الكونتينر','Container')}</th><th class="n">${SL('عدد المبيعات','Sales count')}</th><th class="n">${SL('المبلغ','Amount')}</th><th class="n">%</th><th>${SL('من','From')}</th><th>${SL('لـ','To')}</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${esc(shDaySrcL(k))}</td><td class="n">${G[k].n}</td><td class="n">${SN(G[k].a)}</td><td class="n">${tot?(G[k].a/tot*100).toFixed(1):0}</td><td>${G[k].d1}</td><td>${G[k].d2}</td></tr>`).join('')}</tbody>
   <tfoot><tr><td><b>${SL('المجموع','Total')}</b></td><td class="n"><b>${D.length}</b></td><td class="n"><b>${SN(tot)}</b></td><td class="n">100</td><td></td><td></td></tr></tfoot></table></div></section>`}
SH_RV.push(['day','📓','اليومية الشهرية','Daily book by month'],['dct','🚢','مبيعات اليومية حسب المصدر','Daily sales by source']);
SH_RD.day=['مبيعات ومصاريف اليومية لكل شهر مع مقارنة بالدفاتر، أو شهر واحد يوم بيوم','Daily sales and expenses per month vs the books, or one month day by day'];
SH_RD.dct=['شو انباع من كل كونتينر ومن البضاعة المحلية حسب اليومية','What each container and local goods sold per the daily book'];
{const o=shRepBody;shRepBody=function(v,p,s,C){return v==='day'?shRepDay(p,s):v==='dct'?shRepDct(s):o.apply(this,arguments)}}
{const o=shPerOpt;shPerOpt=function(v,s,C){return v==='day'?shDayPerOpt(s):o.apply(this,arguments)}}

const SH_MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],SH_MNE=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SH_WD=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],SH_WDE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const shMName=m=>SL(SH_MN[+m.slice(5,7)-1],SH_MNE[+m.slice(5,7)-1])+' '+m.slice(0,4);
const shWDay=d=>{const i=new Date(d+'T12:00:00').getDay();return SL(SH_WD[i],SH_WDE[i])};
const shDayCut=s=>{const R2=shDayRaw(s);return R2.length?R2.reduce((m,x)=>x.d>m?x.d:m,''):''};
function shDayAll(s){const R2=shDayRaw(s).map((x,i)=>Object.assign({},x,{src:'i',ri:i})),cut=shDayCut(s),A2=s.acc||[],K=id=>(A2.find(a=>a.id===id)||{}).k,out=[];
  (s.tx||[]).forEach(t=>{if(t.us||!t.d||(cut&&t.d<=cut))return;const a=+t.a||0;if(!a)return;const ct=t.ct?((String(t.ct).match(/\d+/)||[t.ct])[0]):'',b={d:t.d,ds:t.ds||'',ct,a:0,r:0,db:0,f:0,bx:0,bk:0,o:0,src:'b',tid:t.id};
    if(t.k==='in'){b.s='s';b.a=a;b.ds=b.ds||shCN('in',t.c);if(K(t.acc)!=='cash'&&K(t.acc)!=='bank')b.ds+=' ('+shAN(t.acc)+')'}
    else if(t.k==='out'){b.s='e';b.ds=b.ds||shCN('out',t.c);const k=K(t.acc);if(k==='cash')b.bx=a;else if(k==='bank')b.bk=a;else{b.o=a;b.ds+=' ('+shAN(t.acc)+')'}}
    else if(t.k==='tr'){const f=K(t.acc),to=K(t.to);if(f==='cash'&&to==='bank'){b.s='s';b.r=a;b.ds=b.ds||SL('إيداع بالبنك','Bank deposit')}else if(f==='bank'&&to==='cash'){b.s='e';b.f=a;b.ds=b.ds||SL('سحب من البنك للصندوق','Bank to cash')}else return}
    else return;out.push(b)});
  return R2.concat(out)}
function shDayPer(s){const ms=shDayMs(s),ys=[...new Set(ms.map(m=>m.slice(0,4)))];let d=/^\d{4}-\d\d-\d\d$/.test(ST.shDd||'')?ST.shDd:'',m=ms.includes(ST.shDm)?ST.shDm:'',y=ys.includes(ST.shDy)?ST.shDy:'';
  if(d){m=d.slice(0,7);y=d.slice(0,4)}else if(m)y=m.slice(0,4);return{d,m,y,ms,ys,key:d||m||y||'all'}}
A.shDayY=y=>{ST.shDy=y;ST.shDm='';ST.shDd='';ST.shMore=0;render()};
A.shDayM=m=>{ST.shDm=m;ST.shDy=m.slice(0,4);ST.shDd='';ST.shMore=0;render()};
A.shDayGo=d=>{if(!/^\d{4}-\d\d-\d\d$/.test(d||'')){ST.shDd='';render();return}ST.shDd=d;ST.shDm=d.slice(0,7);ST.shDy=d.slice(0,4);ST.shMore=0;render()};
A.shDayStep=n=>{const s=SHP(),P=shDayPer(s);if(P.d){const t=new Date(P.d+'T12:00:00');t.setDate(t.getDate()+n);return A.shDayGo(t.toISOString().slice(0,10))}
  if(P.m){const i=P.ms.indexOf(P.m)+n;if(i>=0&&i<P.ms.length)A.shDayM(P.ms[i]);return}if(P.y){const i=P.ys.indexOf(P.y)+n;if(i>=0&&i<P.ys.length)A.shDayY(P.ys[i])}};
const shDayAmt=x=>{const L=[];if(x.a)L.push([x.a,SL('مبيع','Sale'),'pos']);if(x.r)L.push([x.r,SL('إيداع / مردود','Deposit'),'blu']);if(x.f)L.push([x.f,SL('عهدة للصندوق','Float'),'amb']);if(x.bx)L.push([x.bx,SL('من الصندوق','Till'),'neg']);if(x.bk)L.push([x.bk,SL('من البنك','Bank'),'neg']);if(x.o)L.push([x.o,SL('أخرى','Other'),'neg']);return L};
const shDayRow=x=>`<tr class="dyr" data-lg-click="432" data-x432_0="${x.src==='b'?`A.shEd('${x.tid}')`:`A.shDayEd(${x.ri})`}" title="${SL('اضغط للتعديل','Click to edit')}"><td class="dyi">${x.s==='s'?'💰':'💸'}</td><td>${esc(x.ds)||'—'}${shDaySrc(x)==='L'?` <span class="dyb loc">🏠 ${SL('محلي','Local')}</span>`:x.ct?` <span class="dyb">${SL('ك ','Ct ')}${esc(x.ct)}</span>`:''}${x.db?` <span class="dyb amb">${SL('دين','Debt')} ${SN(x.db,0)}</span>`:''}${x.src==='b'?` <span class="dyb src">📒 ${SL('دفاتر','Books')}</span>`:''}</td><td class="n">${shDayAmt(x).map(([v,l,c])=>`<span class="dya ${c}"><small>${l}</small>${SN(v)}</span>`).join('')}</td></tr>`;
function shDayCards(L,desc){const by={};L.forEach(x=>(by[x.d]=by[x.d]||[]).push(x));const ks=Object.keys(by).sort();if(desc)ks.reverse();
  return ks.map(d=>{const g=shDayAgg(by[d]),sale=by[d].filter(x=>x.s==='s').sort((a,b)=>b.a-a.a),exp=by[d].filter(x=>x.s==='e');
    return `<div class="dyc"><div class="dyh"><span class="dyd"><b>${d.slice(8)}</b><small>${shWDay(d)}</small></span><span class="dyt">${shMName(d.slice(0,7))}</span><span data-lgs="flex:1"></span>${g.a?`<span class="dyp pos">💰 ${SN(g.a)}</span>`:''}${g.r?`<span class="dyp blu">🏦 ${SN(g.r)}</span>`:''}${g.bx+g.bk?`<span class="dyp neg">💸 ${SN(g.bx+g.bk)}</span>`:''}</div><table class="dytb"><tbody>${sale.concat(exp).map(shDayRow).join('')}</tbody></table></div>`}).join('')}
function shDayMGrid(s,P){const D=shDay(s);if(!P.y)return '';
  return `<div class="dymg">${SH_MN.map((n,i)=>{const m=P.y+'-'+String(i+1).padStart(2,'0'),has=P.ms.includes(m),g=has?shDayAgg(D.filter(x=>x.d.startsWith(m))):null;
    return `<button type="button" class="dym ${m===P.m?'on':''}" ${has?`data-lg-click="433" data-x433_0="${m}"`:'disabled'}><b>${SL(n,SH_MNE[i])}</b><small>${g?SN(g.a,0):'—'}</small></button>`}).join('')}</div>`}
SH_R.day=(s,C)=>{const D=shDay(s),P=shDayPer(s),cut=shDayCut(s),k=ST.shDk2||'',ct=ST.shDc||'',q=(ST.shDq||'').trim().toLowerCase();
  if(!D.length)return shDayEmpty();
  const L=D.filter(x=>(P.key==='all'||x.d.startsWith(P.key))&&(!k||x.s===k)&&(!ct||shDaySrc(x)===(ct==='-'?'':ct))&&(!q||(x.ds||'').toLowerCase().includes(q))),g=shDayAgg(L),lim=ST.shMore||250,plain=!k&&!ct&&!q;
  const lbl=P.d?shWDay(P.d)+' '+P.d:P.m?shMName(P.m):P.y?SL('سنة ','Year ')+P.y:SL('كل الفترة','All time')+` (${P.ms[0]} → ${P.ms[P.ms.length-1]})`;
  const b=P.m&&!P.d&&plain?shBooksM(s,P.m):null,lo=D.reduce((m,x)=>!m||x.d<m?x.d:m,''),hi=D.reduce((m,x)=>x.d>m?x.d:m,'');
  const Ls=L.slice().sort((a,b2)=>a.d<b2.d?1:a.d>b2.d?-1:0),showL=P.d||P.m?L:Ls.slice(0,lim);
  return `<section class="panel dyw"><div class="dyhd"><h3>📓 ${SL('يومية المحل','Daily book')}</h3><span data-lgs="flex:1"></span><button class="btn sm" data-lg-click="434">＋ 💰 ${SL('مبيع','Sale')}</button><button class="btn sm dyx" data-lg-click="435">＋ 💸 ${SL('مصروف','Expense')}</button></div>
   <div class="dyys"><button type="button" class="dyy ${P.key==='all'?'on':''}" data-lg-click="436">${SL('الكل','All')}</button>${P.ys.map(y=>`<button type="button" class="dyy ${y===P.y?'on':''}" data-lg-click="437" data-x437_0="${y}">${y}</button>`).join('')}</div>
   ${shDayMGrid(s,P)}
   <div class="dynav"><button type="button" class="dyar" data-lg-click="438" ${P.key==='all'?'disabled':''} aria-label="${SL('التالي','Next')}">›</button><div class="dylbl"><b>${esc(lbl)}</b>${P.d?`<button type="button" class="dyclr" data-lg-click="439">✕ ${SL('الشهر كامل','Whole month')}</button>`:''}</div><button type="button" class="dyar" data-lg-click="440" ${P.key==='all'?'disabled':''} aria-label="${SL('السابق','Previous')}">‹</button>
    <label class="dydate"><span>📅 ${SL('روح ليوم','Go to day')}</span><input type="date" class="shdt" value="${P.d||''}" min="${lo}" max="${hi}" data-lg-change="441"></label></div>
   <div class="dyf"><div class="dyseg">${[['',SL('الكل','All')],['s','💰 '+SL('المبيعات','Sales')],['e','💸 '+SL('المصاريف','Expenses')]].map(([v,l])=>`<button type="button" class="${k===v?'on':''}" data-lg-click="442" data-x442_0="${v}">${l}</button>`).join('')}</div>
    <select class="dysel" data-lg-change="443"><option value="">${SL('كل المصادر (كونتينر ومحلي)','All sources')}</option><option value="L" ${ct==='L'?'selected':''}>🏠 ${SL('بضاعة محلية','Local goods')}</option>${shDayCts(s).map(x=>`<option value="${x}" ${x===ct?'selected':''}>🚢 ${SL('كونتينر ','Container ')+esc(x)}</option>`).join('')}<option value="-" ${ct==='-'?'selected':''}>${SL('غير محدد','Not specified')}</option></select>
    <input class="shsq dysq" placeholder="🔍 ${SL('بحث: قطعة، سيارة، مصروف','Search: part, car, expense')}" value="${esc(ST.shDq||'')}" data-lg-keydown="444" data-lg-change="445">${k||ct||q?`<button type="button" class="btn sec sm shclr" data-lg-click="446">✕ ${SL('مسح الفرز','Clear filters')}</button>`:''}</div>
   <div class="dyk"><div class="pos"><small>💰 ${SL('المبيعات','Sales')} · ${g.ns}</small><b>${SN(g.a)}</b></div><div class="blu"><small>🏦 ${SL('إيداعات / مردود','Deposits / returns')}</small><b>${SN(g.r)}</b></div><div class="amb"><small>👜 ${SL('عهدة للصندوق','Float in')}</small><b>${SN(g.f)}</b></div><div class="neg"><small>💸 ${SL('من الصندوق / الكاش','Till / cash')}</small><b>${SN(g.bx)}</b></div><div class="neg"><small>🏦 ${SL('من البنك وغيره','Bank & other')}</small><b>${SN(g.bk)}</b></div></div>
   ${b?`<div class="dycmp">${SL('بالدفاتر لنفس الشهر: إيرادات ','Books for this month: income ')}<b>${SN(b.i)}</b> · ${SL('مصاريف ','expenses ')}<b>${SN(b.o)}</b>${Math.abs(g.a-b.i)>.5?` · <span class="warnc">${SL('فرق الإيراد ','Income diff ')}${SN(g.a-b.i)}</span>`:' ✓'}</div>`:''}
   <p class="mut shh">${cut?SL(`لحد ${cut} الأسطر من ملفات اليومية، وبعده بتنسحب لحالها من الدفاتر (📒) فبتضل محدّثة لليوم. اضغط على أي سطر لتعديله.`,`Up to ${cut} from the daily files, after that from the books (📒). Click a line to edit.`):SL('الأسطر من الدفاتر (📒). اضغط على أي سطر لتعديله.','Lines come from the books. Click to edit.')+` <button class="btn sec sm" data-lg-click="447">⬆ ${SL('استيراد ملف اليومية (JSON)','Import daily file (JSON)')}</button>`} ${SL('اليومية للاطلاع والتقارير، والأرصدة من الدفاتر.','Balances come from the books.')}</p></section>
   ${!P.m&&plain?`<section class="panel"><h3>📅 ${SL('ملخص كل شهر (اضغط على الشهر لتفاصيله)','Per month (click for details)')}</h3>${shDayMonths(s,true,P.y)}</section>`:''}
   <section class="panel"><h3>${P.d||P.m?SL('يوم بيوم','Day by day'):SL('آخر الأسطر','Latest lines')} (${L.length})</h3>${L.length?shDayCards(showL,!(P.d||P.m))+(!(P.d||P.m)&&L.length>lim?`<button class="btn sec sm" data-lg-click="448" data-x448_0="${lim+250}">${SL('عرض المزيد','Show more')}</button>`:''):`<span class="mut">${SL('ما في نتائج.','No results.')}</span>`}</section>`};
A.shDayAdd=k=>{const s=SHP(),P=shDayPer(s),cut=shDayCut(s),d=P.d||(P.m?(P.m===today().slice(0,7)?today():P.m+'-01'):today());
  if(cut&&d<=cut)return A.shDayEd(null,k,d);A.shAdd(k==='s'?'in':'out',{d})};
A.shDayEd=async(i,k,d)=>{const s=SHP(),x=i!=null?shDayRaw(s)[i]:{d,s:k||'s'};if(!x)return;const nw=i==null;
  const r=await askForm(nw?'＋ '+SL('سطر يومية','Daily line'):'✏️ '+SL('سطر يومية','Daily line'),[{k:'d',l:SL('التاريخ','Date'),t:'date',v:x.d,req:1},{k:'s',l:SL('النوع','Kind'),t:'select',o:[{v:'s',l:'💰 '+SL('مبيع / وارد','Sale / in')},{v:'e',l:'💸 '+SL('مصروف / صادر','Expense / out')}],v:x.s},{k:'ds',l:SL('التفاصيل','Details'),v:x.ds||'',wide:1,req:1},{k:'ct',l:'🚢 '+SL('رقم الكونتينر، أو اكتب «محلي»','Container no., or «local»'),v:x.ct==='L'?'محلي':x.ct||''},
    {k:'a',l:SL('مبيع','Sale'),t:'number',v:x.a||''},{k:'r',l:SL('إيداع / مردود','Deposit / return'),t:'number',v:x.r||''},{k:'f',l:SL('عهدة للصندوق','Float in'),t:'number',v:x.f||''},{k:'bx',l:SL('مصروف من الصندوق','From till'),t:'number',v:x.bx||''},{k:'bk',l:SL('مصروف من البنك','From bank'),t:'number',v:x.bk||''}],
    {ok:SL('حفظ','Save'),note:(SL('سطر تفصيل باليومية بس، ما بيغيّر الأرصدة.','Detail line only; balances do not change.'))+(nw?'':` <button type="button" class="btn sec sm" data-lg-click="449" data-x449_0="${i}">🗑 ${SL('احذف هالسطر','Delete this line')}</button>`)});if(!r)return;
  const o={d:r.d,s:r.s,ds:r.ds,ct:/محل|local/i.test(r.ct||'')?'L':(r.ct||'').trim(),a:num(r.a),r:num(r.r),db:x.db||0,f:num(r.f),bx:num(r.bx),bk:num(r.bk),o:x.o||0};
  if(!s.day)s.day=[];if(nw)s.day.push(o);else s.day[i]=o;s.day.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);ST.shDd=o.d;ST.shDm=o.d.slice(0,7);ST.shDy=o.d.slice(0,4);shSave()};
A.shDayDel=async i=>{dlgCancel();const s=SHP(),x=shDayRaw(s)[i];if(!x)return;if(!(await ask(SL('تحذف سطر اليومية «','Delete daily line «')+esc(x.ds||'')+'»؟',{danger:true,ok:SL('حذف','Delete')})))return;s.day.splice(i,1);shSave()};
const LOGOS=()=>{const c=cfgS();if(!c.logos||typeof c.logos!=='object')c.logos={};return c.logos};
const LG_COL=[[/العربي|arab/i,'#0b4f9c'],[/فلسطين|palestine/i,'#0a7a3e'],[/القاهره|القاهرة|cairo/i,'#b0122b'],[/الاسكان|الإسكان|housing/i,'#d4161c'],[/الاسلامي|الإسلامي|islamic/i,'#1b7f4b'],[/الاتحاد|union/i,'#5b2a86'],[/الاردن|الأردن|jordan/i,'#0b5aa8'],[/الامارات|الإمارات|emirates/i,'#0a2a5c'],[/ابوظبي|أبوظبي|abu ?dhabi|adcb/i,'#c41230'],[/المشرق|mashreq/i,'#e04a1f'],[/الكويت|kuwait/i,'#00467f'],[/نقد|كاش|cash/i,'#6b7280']];
const lgKey=n=>nz(String(n||'').trim()).toLowerCase();
const lgCol=n=>{const s=String(n||'');for(const [r,c] of LG_COL)if(r.test(s))return c;let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return `hsl(${h%360} 45% 38%)`};
const lgIni=n=>{const w=String(n||'?').replace(/[()«»"'.]/g,' ').split(/\s+/).filter(x=>x&&!/^(بنك|البنك|مصرف|المصرف|شركة|شركه|bank|of|the)$/i.test(x));const f=x=>x.replace(/^ال(?=..)/,'').slice(0,1);return (w.length>1?f(w[0])+f(w[1]):f(w[0]||String(n||'?'))).toUpperCase()};
function logoSrc(n){if(!n)return '';const L=LOGOS(),k=lgKey(n);if(L[k])return L[k];const p=(S.people||[]).find(x=>x.photo&&lgKey(x.name)===k);return p?p.photo:''}
function logo(n,sz){sz=sz||22;if(!n)return '';const u=logoSrc(n),st=`width:${sz}px;height:${sz}px`;
  return u?`<img class="lgo" src="${u}" alt="" data-lgs="${st}">`:/نقد|كاش/.test(n)?`<span class="lgo lgm" data-lgs="${st};background:#6b7280;font-size:${Math.round(sz*.55)}px">💵</span>`:`<span class="lgo lgm" data-lgs="${st};background:${lgCol(n)};font-size:${Math.round(sz*.42)}px">${esc(lgIni(n))}</span>`}
const HREF_F=[['loc','الموقع'],['area','المساحة'],['olive','الزيتون'],['rows','الأسراب']];
const herBy=()=>ST.herBy==='person'?'person':'land';
const hSh=o=>[1,2,3,4,5].map(i=>(o['s'+i]||'').trim()).filter(Boolean);
function herRefNorm(d){const L=(d&&Array.isArray(d.lands)?d.lands:Array.isArray(d)?d:[]).map(r=>{const s=Array.isArray(r.s)?r.s:[r.s1,r.s2,r.s3,r.s4,r.s5];
  return{no:+r.no||0,loc:String(r.loc||'').trim(),area:num(r.area),olive:num(r.olive),rows:num(r.rows),s:s.map(x=>String(x||'').trim()).filter(Boolean).slice(0,4),note:String(r.note||''),cur:(Array.isArray(r.cur)?r.cur:[]).map(c=>({n:String(c.n||'').trim(),x:String(c.x||''),t:String(c.t||'').trim(),w:+c.w||0})).filter(c=>c.n&&HER_X[c.x])}}).filter(r=>r.no||r.loc);
  if(!L.length)throw new Error('empty');return{v:+(d&&d.v)||1,at:today(),title:(d&&d.title)||'القسمة الأصلية',lands:L}}
function herCmp(ref){const A_=HER().lands,used=new Set(),rows=[];
  ref.lands.forEach(r=>{const l=(r.no&&A_.find(x=>!used.has(x.id)&&+x.no===r.no&&hNz(x.loc).slice(0,4)===hNz(r.loc).slice(0,4)))||A_.find(x=>!used.has(x.id)&&hNz(x.loc)===hNz(r.loc))||(r.no&&A_.find(x=>!used.has(x.id)&&+x.no===r.no));
    if(!l){rows.push({r,l:null,miss:1,on:true,d:[]});return}used.add(l.id);const d=[];
    if(r.no&&+l.no!==r.no)d.push({k:'no',lb:'الرقم',app:l.no||'—',ref:r.no,on:true});
    HREF_F.forEach(([k,lb])=>{const a=k==='loc'?hNz(l.loc):(+l[k]||0),b=k==='loc'?hNz(r.loc):(+r[k]||0);if(a!==b)d.push({k,lb,app:k==='loc'?(l.loc||'—'):fmt(+l[k]||0,0),ref:k==='loc'?r.loc:fmt(r[k],0),on:k!=='loc'})});
    const sa=hSh(l),sr=r.s,same=sa.length===sr.length&&sa.every((v,i)=>hNz(v)===hNz(sr[i]));
    if(!same){const k1=sa.map(hNz).sort().join('|'),k2=sr.map(hNz).sort().join('|');d.push({k:k1===k2?'order':'s',lb:k1===k2?'ترتيب الحصص':'الحصص',app:sa.join('، ')||'—',ref:sr.join('، ')||'—',on:true})}
    (r.cur||[]).forEach(c=>{const m=hcCurM(l,c);if(m)d.push({k:'cur',c,lb:'الحالي · حصة '+c.n,app:m.app,ref:m.ref,on:true})});
    rows.push({r,l,d})});
  return{rows,extra:A_.filter(l=>!used.has(l.id)),bad:rows.filter(x=>x.miss||x.d.length)}}
const hcSlot=(l,n)=>[1,2,3,4,5].find(i=>(l['s'+i]||'').trim()&&hNz(l['s'+i])===hNz(n));
const hcXT=(x,t)=>x?(HER_X[x]||['',''])[1]+' '+(HER_X[x]||[x])[0]+(t?' '+t:''):'✅ على حاله';
function hcCurM(l,c){const i=hcSlot(l,c.n),ax=i?(l['x'+i]||''):'',at=i?(l['t'+i]||''):'',wl=i&&l['w'+i]?HER().lands.find(y=>y.id===l['w'+i]):null;
  const ok=i&&ax===c.x&&(c.x==='use'?!!at:hNz(at)===hNz(c.t))&&(!c.w||(wl&&+wl.no===c.w));
  return ok?null:{app:hcXT(ax,at)+(wl?' (مقابل '+(wl.no||'')+')':''),ref:hcXT(c.x,c.t)+(c.w?' (مقابل القطعة '+c.w+')':'')}}
function hcCurDo(l,c,C){const i=hcSlot(l,c.n);if(!i)return 0;l['x'+i]=c.x;if(!l['d'+i])l['d'+i]=today();if(!(c.x==='use'&&l['t'+i]))l['t'+i]=c.t||'';
  if(c.x==='swap'&&c.w){const y=C.rows.find(y=>y.r.no===c.w&&y.l);l['w'+i]=y?y.l.id:''}else if(c.x!=='swap')l['w'+i]='';return 1}
function herCmpApply(C){let n=0;C.rows.forEach(x=>{
  if(x.miss){if(!x.on)return;const o={id:uid(),no:x.r.no,loc:x.r.loc,area:x.r.area,olive:x.r.olive,rows:x.r.rows,note:x.r.note||''};x.r.s.forEach((v,i)=>o['s'+(i+1)]=v);HER().lands.push(o);x.l=o;x.made=1;n++;return}
  x.d.filter(d=>d.on).forEach(d=>{const l=x.l;
    if(d.k==='order'){const old=[1,2,3,4,5].map(i=>({s:l['s'+i]||'',x:l['x'+i]||'',t:l['t'+i]||''})),take=new Set();[1,2,3,4,5].forEach(i=>{l['s'+i]='';l['x'+i]='';l['t'+i]=''});
      x.r.s.forEach((v,j)=>{const k=old.findIndex((o,i)=>!take.has(i)&&o.s&&hNz(o.s)===hNz(v));if(k<0)return;take.add(k);l['s'+(j+1)]=old[k].s;l['x'+(j+1)]=old[k].x;l['t'+(j+1)]=old[k].t})}
    else if(d.k==='s')[1,2,3,4,5].forEach(i=>l['s'+i]=x.r.s[i-1]||'');
    else if(d.k==='cur')return;
    else l[d.k]=x.r[d.k];n++})});
  C.rows.forEach(x=>{if(!x.l)return;(x.made?(x.r.cur||[]):x.d.filter(d=>d.on&&d.k==='cur').map(d=>d.c)).forEach(c=>n+=hcCurDo(x.l,c,C))});return n}
A.herCmpGo=()=>HER().ref?herCmpUI(HER().ref):A.herRefLoad();
A.herRefLoad=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;
  let ref;try{ref=herRefNorm(JSON.parse(await f.text()))}catch(e){return info('الملف مش ملف قسمة صالح. اختار ملف «قسمة_الأرض_الأصلية.json».')}
  HER().ref=ref;save();toast('✓ انحفظت الورقة الأصلية ('+ref.lands.length+' قطعة)');herCmpUI(ref)};i.click()};
function herCmpUI(ref){const C=herCmp(ref);UI.hcmp={ref,C};const miss=C.bad.filter(x=>x.miss).length,dif=C.bad.length-miss,okN=C.rows.length-C.bad.length,on=()=>C.rows.reduce((s,x)=>s+(x.miss?(x.on?1:0):x.d.filter(d=>d.on).length),0);
  const rowH=(x,i)=>x.miss?`<tr class="hcmiss"><td><input type="checkbox" checked data-lg-change="450" data-x450_0="${i}"></td><td><span class="hcno">${x.r.no}</span></td><td><b>${esc(x.r.loc)}</b></td><td colspan="3">➕ مش موجودة بالبرنامج · ${fmt(x.r.area,0)} م² · ${x.r.olive} 🌳 · ${x.r.s.map(n=>herPill(n,1)).join(' ')}</td></tr>`
   :x.d.map((d,j)=>`<tr><td><input type="checkbox" ${d.on?'checked':''} data-lg-change="451" data-x451_0="${i}" data-x451_1="${j}"></td><td>${j?'':`<span class="hcno">${x.r.no||''}</span>`}</td><td>${j?'':'<b>'+esc(x.r.loc)+'</b>'+(x.r.note?`<small class="hcnote">${esc(x.r.note)}</small>`:'')}</td><td>${esc(d.lb)}</td><td class="hcA">${esc(String(d.app))}</td><td class="hcR">${esc(String(d.ref))}</td></tr>`).join('');
  dlg(`<div class="dhd"><h3>📋 مطابقة القسمة مع الورقة الأصلية</h3><button type="button" class="x" data-lg-click="452" aria-label="إغلاق">✕</button></div>
   <div class="hcsum"><div class="ok"><b>${okN}</b><small>✓ مطابقة</small></div><div class="df"><b>${dif}</b><small>⚠️ فيها فرق</small></div><div class="ms"><b>${miss}</b><small>➕ ناقصة بالبرنامج</small></div><div class="ex"><b>${C.extra.length}</b><small>❔ مش بالورقة</small></div></div>
   ${C.bad.length?`<div class="mut" data-lgs="font-size:12.5px;margin:8px 0">علّم اللي بدك تصلّحه حسب الورقة. اسم الموقع مش معلّم لحاله لأنه ممكن تكون كاتبه بطريقتك. «ترتيب الحصص» بينقل كل حصة مع وضعها الحالي (بيع، تبديل…) لمكانها الصحيح. بنود «الحالي» بتصلّح الوضع الحالي بس (تبديل، انتفاع…) وما بتلمس القسمة الأساسية.</div>
   <div class="xt" data-lgs="overflow:auto;max-height:46vh;border:1px solid var(--line);border-radius:12px"><table class="hcmpT" data-lgs="min-width:100%"><thead><tr><th></th><th>م</th><th>القطعة</th><th>البند</th><th>بالبرنامج</th><th>بالورقة</th></tr></thead><tbody>${C.rows.map((x,i)=>x.miss||x.d.length?rowH(x,i):'').join('')}</tbody></table></div>`
   :'<div class="alert ok" data-lgs="margin:10px 0">✓ القسمة بالبرنامج مطابقة للورقة الأصلية تماماً.</div>'}
   ${C.extra.length?`<div class="mut" data-lgs="font-size:12.5px;margin-top:8px">❔ موجودة بالبرنامج ومش بالورقة: ${C.extra.map(l=>esc((l.no?l.no+' · ':'')+(l.loc||''))).join('، ')}</div>`:''}
   <div class="dft">${C.bad.length?`<button class="btn" data-lg-click="453">✓ صلّح المعلّم (<span id="hcmpn">${on()}</span>)</button>`:''}<button class="btn sec" data-lg-click="454">🖨 تقرير المطابقة</button><button class="btn sec" data-lg-click="455">📂 ورقة ثانية</button><button class="btn sec" data-lg-click="456">إغلاق</button></div>`)}
const hcmpN=()=>{const e=$('#hcmpn');if(e)e.textContent=UI.hcmp.C.rows.reduce((s,x)=>s+(x.miss?(x.on?1:0):x.d.filter(d=>d.on).length),0)};
A.herCmpDo=()=>{const U=UI.hcmp;if(!U)return;const snap=JSON.stringify(HER().lands),hasC=U.C.rows.some(x=>x.d.some(d=>d.on&&d.k==='cur')),n=herCmpApply(U.C);UI.hcmp=null;dlgClose();ST.herV=hasC?'cur':'base';save();render();
  toast(`✓ انصلّح ${n} بند حسب الورقة الأصلية`,()=>{HER().lands=JSON.parse(snap);save();render()})};
function herPRows(n,L,cur){const own=[],lost=[];L.forEach(l=>{const S_=herSlots(l),N=herN(S_);if(!N)return;const m=S_.filter(y=>cur?y.now===n:y.n===n&&!y.sub);
  if(m.length)own.push({l,k:cur?herN(m):m.length,N,from:cur?m.filter(y=>y.n!==n):[],mort:cur&&m.some(y=>y.st==='mort'),use:cur?m.filter(y=>y.st==='use'):[]});
  if(cur){const g=S_.filter(y=>y.n===n&&y.now!==n);if(g.length)lost.push({l,k:herN(g),N,g})}});return{own,lost}}
const herFr=(k,N)=>Math.abs(k-N)<1e-9?'كاملة':k===1&&N===2?'نص القطعة':herQ(k)+' من '+N+' حصص';
const herXL=y=>{const X=HER_X[y.st]||['',''];return X[1]+' '+X[0]};
function herPeopleGrid(P){const cur=herV()==='cur',L=HER().lands.slice().sort((a,b)=>(a.no||0)-(b.no||0)),PT=herPT().filter(x=>!P||x.n===P);
  const card=x=>{const {own,lost}=herPRows(x.n,L,cur);
    const row=o=>`<div class="hpr2" data-lg-click="457" data-x457_0="${o.l.id}"><span class="hpn">${o.l.no||''}</span><span class="hpl"><b>${esc(o.l.loc||'')}</b><small>${herFr(o.k,o.N)}${o.from.length?' · '+o.from.map(y=>herXL(y)+' '+esc(y.n)).join('، '):''}${o.mort?' · 🔒 مرهونة':''}${o.use&&o.use.length?' · <span class="huse">🌿 انتفاع لـ '+esc(o.use[0].to||'؟')+'</span>':''}</small></span><span class="hpv"><b>${fmt((+o.l.area||0)*o.k/o.N,0)}</b><small>م²</small></span><span class="hpv"><b>${fmt((+o.l.olive||0)*o.k/o.N,1)}</b><small>🌳</small></span></div>`;
    const lrow=o=>`<div class="hpr2 hpx" data-lg-click="458" data-x458_0="${o.l.id}"><span class="hpn">${o.l.no||''}</span><span class="hpl"><b><s>${esc(o.l.loc||'')}</s></b><small>${o.g.map(y=>herXL(y)+(y.to?' '+esc(y.to):'')).join('، ')}</small></span><span class="hpv"><b><s>${fmt((+o.l.area||0)*o.k/o.N,0)}</s></b><small>م²</small></span><span class="hpv"></span></div>`;
    const pic=miniPic(x.n,46);
    return `<article class="hpc" data-lgs="--hc:${herColor(x.n)}"><header><span class="hpa">${pic||esc((x.n||'?').slice(0,1))}</span><div><h4>${esc(x.n)}</h4><small>${cur?'📍 بيملك هلأ':'📜 حسب القسمة الأصلية'}</small></div><button type="button" class="btn sec sm" data-lg-click="459" data-x459_0="${esc(x.n)}" title="اعرض قطعه ككروت">🗺</button><button type="button" class="btn sec sm" data-lg-click="460" data-x460_0="${esc(x.n)}" title="تقرير">🖨</button></header>
     <div class="hpk"><div><b>${own.length}</b><small>قطعة</small></div><div><b>${fmt(x.area,0)}</b><small>م² · ${dunum(x.area)}</small></div><div><b>${fmt(x.olive,1)}</b><small>🌳 زيتون</small></div>${cur?`<div><b><span class="pos">+${x.got||0}</span> / <span class="neg">−${x.sold||0}</span></b><small>دخل / طلع</small></div>`:''}</div>
     <div class="hpl2">${own.map(row).join('')||'<div class="mut" data-lgs="padding:6px">ما بيملك شي هلأ</div>'}</div>${lost.length?`<details class="hplost"><summary>طلع من إيده (${lost.length})</summary>${lost.map(lrow).join('')}</details>`:''}</article>`};
  return `<div class="hpcg">${PT.map(card).join('')||'<section class="panel mut">ما فيه حصص.</section>'}</div>`}
{const o=herVBar;herVBar=P=>o(P).replace('<span class="mut hvtx">',`<div class="hvseg hby"><button type="button" class="${herBy()==='land'?'on':''}" data-lg-click="461">🗺 حسب القطعة</button><button type="button" class="${herBy()==='person'?'on':''}" data-lg-click="462">👥 حسب الأشخاص</button></div><span class="mut hvtx">`)}
{const o=herLands;herLands=()=>{let h=o();const P=ST.herP||'',ref=HER().ref;let chip;
  if(ref){const n=herCmp(ref).bad.length;chip=`<button class="btn sec sm hrefc ${n?'bad':'ok'}" data-lg-click="463">📋 الورقة الأصلية: ${n?'⚠️ '+n+' قطعة فيها فرق':'✓ مطابقة'}</button>`+((ref.v||1)<2?`<button class="btn sec sm hrefc bad" data-lg-click="464" title="الملف الجديد فيه الوضع الحالي كمان (التبديل والانتفاع)">📂 حمّل ملف الورقة المحدّث</button>`:'')}else chip=`<button class="btn sec sm" data-lg-click="465">📋 مطابقة مع الورقة الأصلية</button>`;
  h=h.replace('<!--hchip-->',`${chip}<button class="btn sec sm" data-lg-click="466">🖨 حسب الأشخاص</button>`);
  if(herBy()==='person'){const i=h.indexOf('<div class="hgrid">');if(i>0)h=h.slice(0,i)+herPeopleGrid(P)}
  return h}}
function herCmpRep(){const ref=HER().ref;if(!ref)return toast('حمّل الورقة الأصلية أول');const C=herCmp(ref);
  return repWin('مطابقة القسمة مع الورقة الأصلية',today(),kp([['قطع الورقة',ref.lands.length],['مطابقة',C.rows.length-C.bad.length],['فيها فرق',C.bad.filter(x=>!x.miss).length],['ناقصة بالبرنامج',C.bad.filter(x=>x.miss).length],['مش بالورقة',C.extra.length]])+
   (C.bad.length?rt([{l:'م',f:x=>x.r.no||''},{l:'القطعة',f:x=>esc(x.r.loc)},{l:'الفروقات',f:x=>x.miss?'مش موجودة بالبرنامج':x.d.map(d=>`<b>${esc(d.lb)}</b>: بالبرنامج ${esc(String(d.app))} ← بالورقة <b>${esc(String(d.ref))}</b>`).join('<br>')}],C.bad):'<p>✓ كل القطع مطابقة للورقة.</p>')+
   '<h3>📜 الورقة الأصلية</h3>'+rt([{l:'م',k:'no'},{l:'الموقع',k:'loc'},{l:'المساحة م²',n:1,f:r=>fmt(r.area,0)},{l:'زيتون',n:1,f:r=>r.olive||0},{l:'أسراب',n:1,f:r=>r.rows||0},{l:'1',f:r=>esc(r.s[0]||'')},{l:'2',f:r=>esc(r.s[1]||'')},{l:'3',f:r=>esc(r.s[2]||'')},{l:'4',f:r=>esc(r.s[3]||'')},{l:'ملاحظة',k:'note'}],ref.lands,`<td></td><td><b>المجموع</b></td><td class="n"><b>${fmt(sum(ref.lands,r=>r.area),0)}</b></td><td class="n"><b>${sum(ref.lands,r=>r.olive)}</b></td><td class="n"><b>${sum(ref.lands,r=>r.rows)}</b></td><td colspan="5"></td>`))}
{const o=A.repHer;A.repHer=k=>{if(k==='cmp')return herCmpRep();if(k!=='people')return o(k);const P=ST.herP||'',cur=herV()==='cur',L=HER().lands.slice().sort((a,b)=>(a.no||0)-(b.no||0)),PT=herPT().filter(x=>!P||x.n===P);
  const sec=x=>{const {own,lost}=herPRows(x.n,L,cur),rows=own.map(o=>({...o,how:o.from.map(y=>herXL(y)+' '+y.n).join('، ')+(o.mort?' (مرهونة)':'')+(o.use&&o.use.length?' 🌿 انتفاع لـ '+(o.use[0].to||'؟'):'')})).concat(lost.map(o=>({...o,lost:1,how:o.g.map(y=>HER_X[y.st][0]+(y.to?' '+y.to:'')).join('، ')})));
    return `<h3 data-lgs="margin-top:16px;border-bottom:2px solid ${herColor(x.n)};padding-bottom:4px">👤 ${esc(x.n)}</h3>`+kp([['القطع',own.length],['المساحة',fmt(x.area,0)+' م²'],['بالدونم',dunum(x.area)],['الزيتون',fmt(x.olive,1)]].concat(cur?[['صار إله',x.got||0],['طلع من إيده',x.sold||0]]:[]))+
     rt([{l:'م',f:r=>r.l.no||''},{l:'الموقع',f:r=>r.lost?`<s>${esc(r.l.loc||'')}</s>`:esc(r.l.loc||'')},{l:'الحصة',f:r=>herFr(r.k,r.N)},{l:'المساحة م²',n:1,f:r=>r.lost?`<s>${fmt((+r.l.area||0)*r.k/r.N,0)}</s>`:fmt((+r.l.area||0)*r.k/r.N,0)},{l:'الزيتون',n:1,f:r=>fmt((+r.l.olive||0)*r.k/r.N,1)}].concat(cur?[{l:'ملاحظة',f:r=>r.lost?'<b data-lgs="color:#c92a2a">'+esc(r.how)+'</b>':esc(r.how||'')}]:[]),rows)};
  return repWin('قسمة الأرض حسب الأشخاص – '+(cur?'الوضع الحالي':'القسمة الأساسية')+(P?' – '+P:''),today(),`<p data-lgs="margin:0 0 8px;color:#555">${cur?'صافي اللي بيملكه كل واحد هلأ بعد البيع والتبديل والتنازل.':'الحصص زي ما انقسمت أول مرة.'} المساحة والزيتون محسوبة حسب عدد الحصص بكل قطعة.</p>`+
   (P?'':rt([{l:'الاسم',k:'n'},{l:'الحصص',n:1,k:'cnt'},{l:'المساحة م²',n:1,f:x=>fmt(x.area,0)},{l:'بالدونم',n:1,f:x=>dunum(x.area)},{l:'الزيتون',n:1,f:x=>fmt(x.olive,1)}],PT))+PT.map(sec).join(''))}}
HER_X.use=['انتفاع لـ','🌿'];HER_X.waqf=['صدقة جارية','🕌'];
HER_XO.push({v:'use',l:'🌿 انتفاع لـ (الملكية بتضل لصاحبها)'},{v:'waqf',l:'🕌 صدقة جارية / وقف'});
HER_ST.push(['use',/انتفاع/,'انتفاع','#2b8a3e','🌿']);
{const o=herSlots;herSlots=l=>o(l).map(x=>x.st==='waqf'?{...x,to:'',now:''}:x.st==='use'?{...x,now:x.n}:x)}
{const o=herSlotH;herSlotH=x=>{const b=`<i>${x.i}</i>`;if(herV()==='cur'&&x.st==='use')return `<span class="hsi" title="انتفاع">${b}${herPill(x.n)} <span class="huse">🌿 انتفاع${x.to?' لـ '+esc(x.to):''}</span></span>`;
  if(herV()==='cur'&&x.st==='waqf')return `<span class="hsi hsx" title="صدقة جارية">${b}<s>${herPill(x.n)}</s> <span class="hwqf">🕌 صدقة جارية</span></span>`;return o(x)}}
{const o=herWM;herWM=(l,P)=>{const r=o(l,P);if(r||herV()!=='cur')return r;const S_=herSlots(l);if(!S_.length)return null;
  if(P){const x=S_.find(y=>y.n===P);if(x&&x.st==='waqf')return{k:'wwaqf',t:'صدقة جارية'};if(x&&x.st==='use')return{k:'wuse',t:'انتفاع'+(x.to?' لـ '+x.to:'')};return null}
  if(S_.every(y=>y.st==='waqf'))return{k:'wwaqf',t:'صدقة جارية'};
  if(S_.every(y=>y.st==='use')){const t=[...new Set(S_.map(y=>y.to).filter(Boolean))];return{k:'wuse',t:'انتفاع'+(t.length===1?' لـ '+t[0]:'')}}return null}}
const HL_OPT=[['','📖','تلقائي من الملاحظات'],['ok','✅','على حاله'],['swap','🔄','تبديل'],['bought','🛒','انشرت لحد من العيلة'],['ceded','🤝','تنازل'],['sold','⛔','انباعت لبرّا'],['mort','🔒','مرهونة'],['use','🌿','انتفاع'],['waqf','🕌','صدقة جارية']];
const HL_TO={swap:'تبديل مع مين؟',bought:'مين اشتراها؟',ceded:'تنازل لمين؟',use:'المنتفع: مين بينتفع فيها؟'};
A.herLand=id=>{const L=HER().lands,l=id?L.find(x=>x.id===id):null;if(id&&!l)return;UI.hl={unl:0,id:l?l.id:null,v:l?{...l}:{no:Math.max(0,...L.map(x=>+x.no||0))+1}};herLandDlg()};
function herLandDlg(){const {id,v}=UI.hl,LK=herV()==='cur'&&!UI.hl.unl,fi=(k,lb,t,cls)=>`<label class="${cls||''}">${lb}<input type="${t}" data-k="${k}" value="${esc(v[k]??'')}" ${t==='number'?'':' placeholder="مثلاً: مارس الميدان" autocomplete="off"'}></label>`.replace('type="number"','type="text" inputmode="decimal" dir="ltr"');
  dlg(`<form id="hlf" class="hlf" novalidate><div class="dhd"><h3>${id?'✏️ '+esc(v.loc||'قطعة'):'🗺 قطعة أرض جديدة'} <small class="hlvw">${herV()==='cur'?'📍 الوضع الحالي':'📜 القسمة الأساسية'}</small></h3><button type="button" class="x" data-lg-click="467" aria-label="إغلاق">✕</button></div>
   <datalist id="hl_fam">${famList().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
   <section class="hlsec"><h4><i>1</i> بيانات القطعة</h4><div class="hlg5">${fi('loc','اسم القطعة / الموقع','text','wide')}${fi('no','الرقم','number','sm')}${fi('area','المساحة م²','number')}${fi('olive','الزيتون','number')}${fi('rows','الأسراب','number')}</div></section>
   <section class="hlsec ${LK?'hllock':''}" id="hl_base"><h4><i>2</i> القسمة الأصلية <small>زي ما انقسمت أول مرة</small>${LK?'<button type="button" class="btn sec sm hlunl" data-lg-click="468">🔓 تعديل الأساسي</button>':''}</h4>${LK?'<div class="hlhint hllk">🔒 انت فاتح على «📍 الوضع الحالي»، فالقسمة الأصلية مقفولة وما بتتغيّر. اللي بتغيّره بالخطوة 3 بيغيّر الحالي بس.</div>':''}<div class="hlg4">${[1,2,3,4,5].map(i=>`<label>الحصة ${i}<input list="hl_fam" data-k="s${i}" value="${esc(v['s'+i]||'')}" placeholder="—" ${LK?'readonly tabindex="-1"':''}></label>`).join('')}</div><div class="hlhint" id="hl_each"></div></section>
   <section class="hlsec"><h4><i>3</i> وضع كل حصة هلأ <small>اضغط على الحالة المناسبة</small></h4><div id="hl_st"></div><div class="hlprev" id="hl_prev"></div></section>
   <section class="hlsec"><h4><i>4</i> الحالة والتفاصيل</h4><textarea data-k="status" rows="3" placeholder="مثلاً: تم التبديل مع… / للانتفاع وبعدها صدقة جارية…">${esc(v.status||'')}</textarea><details ${v.note?'open':''}><summary>ملاحظات إضافية</summary><textarea data-k="note" rows="2">${esc(v.note||'')}</textarea></details></section>
   <div class="dft"><button class="btn" type="submit" id="hl_save">حفظ</button>${id?`<button class="btn sec" type="button" data-lg-click="469" data-x469_0="${id}" data-x469_1="${esc((v.loc||'').replace(/'/g,''))}">📎 مرفقات</button><button class="btn red" type="button" data-lg-click="470" data-x470_0="${id}">حذف</button>`:''}<button class="btn sec" type="button" data-lg-click="471">إلغاء</button></div></form>`);
  document.querySelectorAll('#hlf [data-k]').forEach(e=>e.addEventListener('input',()=>{UI.hl.v[e.dataset.k]=e.value;if(/^s\d$/.test(e.dataset.k))clearTimeout(UI.hlT),UI.hlT=setTimeout(herLandSt,350);else herLandPrev()}));
  $('#hlf').onsubmit=ev=>{ev.preventDefault();herLandSave()};herLandSt()}
function herLandSt(){const U=UI.hl,box=$('#hl_st');if(!U||!box)return;const v=U.v,sl=[1,2,3,4,5].filter(i=>(v['s'+i]||'').trim());
  box.innerHTML=sl.length?sl.map(i=>{const st=v['x'+i]||'',to=v['t'+i]||'',need=HL_TO[st],me=v['s'+i].trim();
    const others=st==='swap'&&to.trim()?HER().lands.filter(x=>x.id!==U.id&&[1,2,3,4,5].some(j=>hNz(x['s'+j])===hNz(to))).sort((a,b)=>(a.no||0)-(b.no||0)):[];
    return `<div class="hlrow ${st?'set':''}"><div class="hlwho"><i>${i}</i>${herPill(me)}</div><div class="hlch">${HL_OPT.map(o=>`<button type="button" data-x="${o[0]}" class="${st===o[0]?'on':''}" data-lg-click="472" data-x472_0="${i}" data-x472_1="${o[0]}" data-x472_2="${o[0]}" data-x472_3="${i}" data-x472_4="${i}">${o[1]} ${o[2]}</button>`).join('')}</div>
     ${need?`<div class="hlto"><label>${need}<input list="hl_fam" id="hl_t${i}" value="${esc(to)}" data-lg-input="473" data-x473_0="${i}" data-lg-change="474"></label>${st==='bought'||st==='ceded'?`<div class="hlmulti"><select data-lg-change="475" data-x475_0="${i}"><option value="">＋ ضيف شخص كمان (بتنقسم بالتساوي)</option>${famList().map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>${herSplitTo(to).length>1?`<b class="hlsm">👥 ${herSplitTo(to).length} أشخاص، كل واحد ${herQ(1/herSplitTo(to).length)} حصة</b>`:''}</div>`:''}
      ${st==='swap'?`<label>مقابل حصة ${esc(to||'…')} بأي قطعة؟<select id="hl_w${i}" data-lg-change="476" data-x476_0="${i}"><option value="">— مش محدد</option>${others.map(x=>`<option value="${x.id}" ${v['w'+i]===x.id?'selected':''}>${x.no?x.no+' · ':''}${esc(x.loc||'')}</option>`).join('')}</select></label><small class="hlsm">💡 إذا اخترت القطعة، التبديل بيتسجّل فيها كمان لحاله: حصة ${esc(to||'…')} هناك بتصير لـ${esc(me)}.</small>`:''}</div>`:''}</div>`}).join('')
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
function herSwapPeer(l,x){let w=l['w'+x.i]?HER().lands.find(y=>y.id===l['w'+x.i]):null;
  if(!w&&x.to)w=HER().lands.find(y=>y.id!==l.id&&herSlots(y).some(z=>z.st==='swap'&&hNz(z.n)===hNz(x.to)&&hNz(z.to)===hNz(x.n)))||null;return w}
{const o=herLandSt;herLandSt=function(){o();const U=UI.hl,box=$('#hl_st');if(!U||!box)return;const v=U.v,sl=[1,2,3,4,5].filter(i=>(v['s'+i]||'').trim());
  box.querySelectorAll('.hlrow').forEach((r,k)=>{const i=sl[k],st=v['x'+i]||'';if(!i||!st||st==='ok')return;
    r.insertAdjacentHTML('beforeend',`<label class="hldt">📅 تاريخ التحديث<input type="date" id="hl_d${i}" value="${esc(v['d'+i]||'')}" data-lg-input="477" data-x477_0="${i}"><small class="hlsm">إذا تركته فاضي بيتسجّل تاريخ اليوم</small></label>`)})}}
{const o=herStatus,M={swap:['تبديل','#1971c2','🔄'],bought:['انشرت حصة','#0ca678','🛒'],ceded:['تنازل','#9c36b5','🤝'],mort:['حصة مرهونة','#f08c00','🔒'],sold:['حصة انباعت','#e03131','⛔'],use:['انتفاع','#2b8a3e','🌿'],waqf:['صدقة جارية','#5f3dc4','🕌']};
 herStatus=function(l){const r=o(l);if(herV()!=='cur'||r[0].k!=='ok')return r;const ks=[...new Set([1,2,3,4,5].map(i=>(l['s'+i]||'').trim()&&l['x'+i]).filter(k=>M[k]))];
  return ks.length?ks.map(k=>({k:k==='sold'?'soldp':k,l:M[k][0],c:M[k][1],i:M[k][2]})):r}}

const herFrW=(k,N)=>{if(k===N)return'كامل';const r=k/N;return Math.abs(r-.5)<1e-9?'نص':Math.abs(r-1/3)<1e-9?'ثلث':Math.abs(r-2/3)<1e-9?'ثلثين':Math.abs(r-.25)<1e-9?'ربع':Math.abs(r-.75)<1e-9?'ثلاث أرباع':herQ(k)+' من '+N+' حصص'};
function herOrder(){const h=HER(),o=(h.pOrder||[]).filter(Boolean),seen=new Set(o.map(hNz)),all=[...herPT().map(x=>x.n),...(h.extra||[]).map(x=>x.owner)].filter(Boolean);
  all.forEach(n=>{if(!seen.has(hNz(n))){seen.add(hNz(n));o.push(n)}});return o}
function herTblRows(n,cur){const L=HER().lands.slice().sort((a,b)=>(a.no||0)-(b.no||0)),R_=[];
  herPRows(n,L,cur).own.forEach(o=>{const S_=herSlots(o.l),oth=[...new Set(S_.map(y=>cur?y.now:y.n).filter(m=>m&&hNz(m)!==hNz(n)))],nt=[];
    if(cur){o.from.forEach(y=>{if(y.st==='swap'){const w=herSwapPeer(o.l,y);nt.push(`🔄 تبديل مع ${esc(y.n)}${w?' مقابل '+esc(w.loc||'')+(w.no?' ('+w.no+')':''):''}`)}else if(y.st==='bought')nt.push('🛒 شراء من '+esc(y.n));else if(y.st==='ceded')nt.push('🤝 تنازل من '+esc(y.n))});
      if(o.mort)nt.push('🔒 مرهونة');(o.use||[]).forEach(y=>nt.push('🌿 انتفاع لـ '+esc(y.to||'؟')))}
    R_.push({land:o.l,loc:herFrW(o.k,o.N)+' '+(o.l.loc||''),no:o.l.no,area:(+o.l.area||0)*o.k/o.N,olive:(+o.l.olive||0)*o.k/o.N,oth,nt})});
  (HER().extra||[]).filter(x=>hNz(x.owner)===hNz(n)).forEach(x=>R_.push({ex:x,loc:x.loc||'',area:+x.area||0,olive:+x.olive||0,oth:x.partners||[],nt:[]}));return R_}
function herShareTbl(P,pr){const cur=herV()==='cur',ord=herOrder().filter(n=>!P||hNz(n)===hNz(P)),pin=new Set((HER().pOrder||[]).map(hNz));let GA=0,GO=0;
  const body=ord.map(n=>{const R_=herTblRows(n,cur);if(!R_.length&&!pin.has(hNz(n)))return'';const A_=sum(R_,r=>r.area),O_=sum(R_,r=>r.olive);GA+=A_;GO+=O_;
    const tr=r=>`<tr class="${r.ex?'hxe':''}" ${pr?'':r.ex?`data-lg-click="478" data-x478_0="${r.ex.id}"`:`data-lg-click="479" data-x479_0="${r.land.id}"`}><td>${r.no?`<span class="hxno">${r.no}</span>`:''}${esc(r.loc)}${r.ex?' <span class="hxm" title="سطر مضاف يدوي">✍️</span>':''}</td><td class="n">${r.area?fmt(r.area,0)+' م²':''}</td><td class="n">${r.olive?fmt(r.olive,r.olive%1?1:0):''}</td><td>${r.oth.map(m=>herPill(m,1)).join(' ')}${r.nt.map(t=>`<span class="hxn">${t}</span>`).join('')}</td></tr>`;
    return `<tbody class="hxgrp" data-lgs="--hc:${herColor(n)}"><tr class="hxg"><td colspan="4"><div class="hxgh"><span class="hxav">${miniPic(n,46)||esc((n||'?').slice(0,1))}</span><span class="hxnm"><b>${esc(((famOf(n)||{}).name||'').trim()||n)}</b>${((famOf(n)||{}).name||'').trim()&&((famOf(n)||{}).name||'').trim()!==n?`<small>${esc(n)}</small>`:''}</span><span><b>${R_.length}</b> ${R_.length===1?'سطر':'أسطر'}</span><span><b>${fmt(A_,0)}</b> م² · ${dunum(A_)}</span><span><b>${fmt(O_,O_%1?1:0)}</b> 🌳</span>${pr?'':`<span data-lgs="flex:1"></span><button type="button" class="btn sec sm" data-lg-click="480" data-x480_0="${esc(n).replace(/'/g,'')}">＋ إضافة لـ${esc(n)}</button>`}</div></td></tr>${R_.map(tr).join('')||'<tr><td colspan="4" class="mut">ما فيه حصص</td></tr>'}</tbody>`}).join('');
  return `<table class="hxt"><thead><tr><th>الموقع</th><th class="n">المساحة</th><th class="n">الزيتون</th><th>الشركاء / ملاحظات</th></tr></thead>${body}<tfoot><tr><td>المجموع</td><td class="n">${fmt(GA,0)} م²</td><td class="n">${fmt(GO,0)}</td><td></td></tr></tfoot></table>`}
A.herExtraFor=n=>{const p=ST.herP;ST.herP=n;A.herExtra();ST.herP=p};
A.herOrder=()=>openForm('↕️ ترتيب الأشخاص بالجدول',[{k:'ord',l:'اكتب الأسماء بالترتيب، وافصل بينهم بـ /',t:'textarea'}],{ord:herOrder().join(' / ')},o=>{HER().pOrder=String(o.ord||'').split(/[\/,،\n]/).map(s=>s.trim()).filter(Boolean)});
A.herTblPrint=()=>{const cur=herV()==='cur',P=ST.herP||'';repWin('تفصيل الحصص حسب الأشخاص'+(P?' – '+P:''),(cur?'📍 الوضع الحالي':'📜 القسمة الأساسية')+' · '+today(),herShareTbl(P,1))};
{const o=herLands;herLands=()=>{let h=o();const P=ST.herP||'',cur=herV()==='cur',k=h.indexOf('<section class="panel" data-lgs="margin-top:14px"><h3 data-lgs="display:flex;gap:8px;align-items:center">📋 تفصيل حصص إضافية');if(k>0)h=h.slice(0,k);
  return h+`<section class="panel hxsec"><h3>📋 تفصيل الحصص حسب الأشخاص <small class="hlvw">${cur?'📍 الوضع الحالي':'📜 القسمة الأساسية'}</small>${P?herPill(P):''}<span data-lgs="flex:1"></span><button class="btn sec sm" data-lg-click="481">↕️ ترتيب الأشخاص</button><button class="btn sec sm" data-lg-click="482">✏️ تغيير اسم</button><button class="btn sec sm" data-lg-click="483">＋ سطر</button><button class="btn sec sm" data-lg-click="484">🖨 طباعة</button></h3>
   <div class="mut" data-lgs="font-size:12px;margin:-4px 0 8px">الأسطر بتطلع لحالها من القطع ${cur?'حسب الوضع الحالي (بعد التبديل والبيع…)':'حسب القسمة الأصلية'}. الأسطر المعلّمة ✍️ مضافة يدوي، اضغط عليها لتعدّلها أو تحذفها.</div><div class="xt" data-lgs="overflow:auto">${herShareTbl(P)}</div></section>`}}
{const o=A.herExtra;A.herExtra=id=>{o(id);if(!id)return;const b=$('#fsave');if(!b||$('#hx_del'))return;
  b.insertAdjacentHTML('afterend',`<button class="btn red" type="button" id="hx_del" data-lg-click="485" data-x485_0="${id}">🗑 حذف السطر</button>`)}}

const herRenRe=n=>new RegExp('(^|[\\s،,.؛:()\\-+/«»"])'+String(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[\\s،,.؛:()\\-+/«»"])','g');
function herRenPlan(a,b,txt){const h=HER(),eq=x=>hNz(x||'')===hNz(a),C={s:0,t:0,ex:0,ord:0,ref:0,txt:0};
  h.lands.forEach(l=>{[1,2,3,4,5].forEach(i=>{if(eq(l['s'+i]))C.s++;if(eq(l['t'+i]))C.t++});if(txt)['status','note'].forEach(k=>{if(l[k]&&herRenRe(a).test(l[k]))C.txt++})});
  (h.extra||[]).forEach(x=>{if(eq(x.owner))C.ex++;(x.partners||[]).forEach(p=>{if(eq(p))C.ex++})});
  (h.pOrder||[]).forEach(p=>{if(eq(p))C.ord++});
  if(h.ref)h.ref.lands.forEach(r=>{(r.s||[]).forEach(p=>{if(eq(p))C.ref++});(r.cur||[]).forEach(c=>{if(eq(c.n))C.ref++;if(eq(c.t))C.ref++})});
  return C}
function herRenDo(a,b,txt){const h=HER(),eq=x=>hNz(x||'')===hNz(a),rx=herRenRe(a);let n=0;const S_=v=>{n++;return b};
  h.lands.forEach(l=>{[1,2,3,4,5].forEach(i=>{if(eq(l['s'+i]))l['s'+i]=S_();if(eq(l['t'+i]))l['t'+i]=S_()});if(txt)['status','note'].forEach(k=>{if(l[k]&&herRenRe(a).test(l[k])){l[k]=l[k].replace(rx,(m,p)=>p+b);n++}})});
  (h.extra||[]).forEach(x=>{if(eq(x.owner))x.owner=S_();if(x.partners)x.partners=x.partners.map(p=>eq(p)?S_():p)});
  if(h.pOrder)h.pOrder=h.pOrder.map(p=>eq(p)?S_():p);
  if(h.ref)h.ref.lands.forEach(r=>{r.s=(r.s||[]).map(p=>eq(p)?S_():p);(r.cur||[]).forEach(c=>{if(eq(c.n))c.n=S_();if(eq(c.t))c.t=S_()})});
  if(ST.herP&&eq(ST.herP))ST.herP=b;return n}
A.herRename=async(from)=>{const names=herOrder();if(!names.length)return info('ما في أسماء بالإرث لسا.');
  const r=await askForm('✏️ تغيير اسم شخص بالإرث',[{k:'a',l:'الاسم الحالي',t:'select',o:names,v:from||names[0]},{k:'b',l:'الاسم الجديد (زي ما هو بملفه بالعائلة عشان تطلع صورته)',dl:famShorts().concat((HER().fam||[]).map(f=>(f.name||'').split(' ')[0]).filter(Boolean)),ph:'مثلاً: الاسم من ملفه'},{k:'txt',l:'غيّره كمان جوّا نصوص الحالة والملاحظات',t:'select',o:[{v:'1',l:'أيوه'},{v:'',l:'لا، بس بالحصص'}],v:'1'}],{ok:'التالي'});
  if(!r)return;const a=r.a,b=String(r.b||'').trim();if(!b||hNz(a)===hNz(b))return toast('اكتب اسم جديد مختلف');
  const C=herRenPlan(a,b,!!r.txt),tot=C.s+C.t+C.ex+C.ord+C.ref+C.txt;if(!tot)return info('ما لقينا «'+a+'» بأي مكان.');
  const ex=herOrder().some(n=>hNz(n)===hNz(b));
  if(!(await ask(`رح نغيّر «${a}» لـ«${b}» بـ: ${C.s} حصة بالقسمة الأصلية${C.t?'، '+C.t+' حصة بالوضع الحالي (لمين صارت)':''}${C.ex?'، '+C.ex+' بالأسطر اليدوية':''}${C.ord?'، ترتيب الأشخاص':''}${C.ref?'، '+C.ref+' بالورقة الأصلية المحفوظة':''}${C.txt?'، '+C.txt+' نص حالة/ملاحظة':''}${ex?` — ⚠️ «${b}» موجود أصلاً، فحصصهم رح تنجمع تحت اسم واحد.`:''}`,{title:'✏️ تأكيد تغيير الاسم',ok:'غيّر'})))return;
  const snap=JSON.stringify(S.her),n=herRenDo(a,b,!!r.txt);save();render();
  toast(`✓ «${a}» صار «${b}» (${n} مكان)`,()=>{S.her=JSON.parse(snap);save();render()})};
const dmRowH=()=>`<div class="dmr"><input class="dm_t" list="dm_types" placeholder="نوع الوثيقة" aria-label="نوع الوثيقة"><input class="dm_n" placeholder="الرقم" aria-label="الرقم" dir="ltr">
  <label class="dml"><small>الإصدار</small><input type="date" class="dm_i"></label><label class="dml"><small>الانتهاء</small><input type="date" class="dm_e"></label>
  <input class="dm_o" placeholder="ملاحظات" aria-label="ملاحظات"><label class="dmf" title="ارفع صورة أو PDF للوثيقة"><input type="file" accept="image/*,application/pdf" class="dm_f" hidden data-lg-change="486"><span>📎 ارفع</span></label>
  <button type="button" class="dmx" data-lg-click="487" aria-label="شيل السطر">✕</button></div>`;
A.dmOpen=pid=>{const P=[...S.people].filter(p=>p.kind!=='item').sort(byName),pid0=pid||ST.dp||'',c0=ST.dc||ST.ctry||'UAE';UI.res=null;
  dlg(`<div class="dhd"><h3>📑 وثائق شخص</h3><button type="button" class="x" data-lg-click="488" aria-label="إغلاق">✕</button></div>
   <div class="dmtop"><label class="fld"><span>صاحب الوثائق</span><select id="dm_p" data-lg-change="489"><option value="">— اختار —</option>${P.map(p=>`<option value="${p.id}"${p.id===pid0?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
   <label class="fld"><span>الدولة</span><select id="dm_c">${countryOpts().map(o=>`<option value="${o.v}"${o.v===c0?' selected':''}>${esc(o.l)}</option>`).join('')}</select></label></div>
   <div id="dm_have" class="mut" data-lgs="font-size:12.5px;margin:2px 0 8px"></div>
   <datalist id="dm_types">${(cfgS().docTypes||[]).map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
   <div class="dmhd"><span>نوع الوثيقة</span><span>الرقم</span><span>الإصدار</span><span>الانتهاء</span><span>ملاحظات</span><span>الملف</span><span></span></div>
   <div id="dm_rows">${dmRowH()}${dmRowH()}</div>
   <button type="button" class="btn sec sm" data-lg-click="490" data-lgs="margin-top:8px">＋ وثيقة ثانية</button>
   ${MODE==='dbx'?'':'<div class="note" data-lgs="margin-top:8px">📎 رفع الملفات بيشتغل لما تكون داخل على Dropbox. الوثائق رح تنحفظ بدون ملفات.</div>'}
   <div class="dft"><button class="btn" type="button" id="dm_save" data-lg-click="491">💾 احفظ الكل</button><button class="btn sec" type="button" data-lg-click="492">إلغاء</button></div>`);
  $('#lgdlg .mod>div').style.maxWidth='980px';A.dmHave()};
A.dmHave=()=>{const p=$('#dm_p'),b=$('#dm_have');if(!p||!b)return;const L=S.docs.filter(d=>d.person===p.value);b.textContent=L.length?'موجود عنده: '+L.map(d=>d.type||'—').join('، '):''};
A.dmAddRow=()=>{const r=$('#dm_rows');r.insertAdjacentHTML('beforeend',dmRowH());r.lastElementChild.querySelector('.dm_t').focus()};
A.dmDel=b=>{const r=b.closest('.dmr');if(document.querySelectorAll('#dm_rows .dmr').length>1)r.remove();else r.querySelectorAll('input').forEach(i=>{i.value='';if(i.type==='file')A.dmFile(i)})};
A.dmFile=i=>{const s=i.parentElement.querySelector('span'),f=i.files&&i.files[0];s.textContent=f?'✓ '+(f.name.length>14?f.name.slice(0,12)+'…':f.name):'📎 ارفع';i.parentElement.classList.toggle('on',!!f)};
function dmRead(){return[...document.querySelectorAll('#dm_rows .dmr')].map(r=>{const v=c=>(r.querySelector(c).value||'').trim(),fi=r.querySelector('.dm_f');
  return{type:v('.dm_t'),num:v('.dm_n'),issue:v('.dm_i'),exp:v('.dm_e'),note:v('.dm_o'),f:fi.files&&fi.files[0]||null}}).filter(x=>x.type||x.num||x.exp||x.f)}
A.dmSave=async()=>{const pid=$('#dm_p').value,country=$('#dm_c').value,R_=dmRead();
  if(!pid)return toast('اختار صاحب الوثائق');if(!R_.length)return toast('عبّي وثيقة وحدة على الأقل');
  const up=[];R_.forEach(x=>{const ty=norm(x.type)||'وثيقة',d={id:uid(),person:pid,type:ty,country,num:x.num,issue:x.issue,exp:x.exp,issuer:'',note:x.note};S.docs.push(d);learn('docTypes',ty);if(x.f)up.push([x.f,d.id])});
  dlgClose();save();render();const nf=up.length;
  toast('✓ انحفظت '+R_.length+' وثيقة لـ'+pName(pid)+(nf?(MODE==='dbx'?'، وجاري رفع '+nf+' ملف…':' (الملفات ما انرفعت: لازم Dropbox)'):''));
  if(MODE==='dbx')for(const [f,id] of up)await attUpload([f],'docs',id)};
A.dcAddFor=pid=>A.dmOpen(pid);
{const o=R.docs,ADD='<button class="btn" data-a="add" data-t="docs">+ وثيقة</button>';R.docs=(...a)=>{const h=o(...a);return h.includes(ADD)?h.replace(ADD,ADD+'<button class="btn" data-lg-click="493">📑 عدة وثائق لشخص</button>'):h}}

const SG_=()=>cfgS().sig||{};
const repRef=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return 'R-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())};
function sigFoot(){const s=SG_();if(!s.on)return '';
  return `<div class="sigft"><div class="sgme">${s.img?`<img src="${s.img}" alt="التوقيع">`:'<div class="sgln"></div>'}<b>${esc(s.name||'')}</b>${s.role?`<small>${esc(s.role)}</small>`:''}<small>التاريخ: ${today()}</small></div>
   ${s.two?`<div class="sgme"><div class="sgln"></div><b>الطرف الثاني</b><small>الاسم والتوقيع</small></div>`:''}<div class="sgref">رقم مرجعي: ${repRef()}</div></div>`}
{const o=repWin;repWin=function(){const r=o.apply(this,arguments);try{const pp=$('#paper');if(pp)pp.insertAdjacentHTML('beforeend',sigFoot());
  const t=document.querySelector('#lgmodal .reptool .x');if(t)t.insertAdjacentHTML('beforebegin',`<button class="btn sec" type="button" data-lg-click="494">🟢 واتساب</button><button class="btn sec" type="button" data-lg-click="495">✉️ إيميل</button>`)}catch(e){}return r}}
function repFile(){const pp=$('#paper');if(!pp)return null;const css=LGCSS(),t=pp.dataset.title||'تقرير';
  const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(t)+'</title><style>'+css+'\nbody{display:block;background:#fff;margin:0;padding:10px;height:auto;overflow:auto}.paper{max-width:900px;margin:auto;overflow:visible}</style></head><body class="lgx">'+pp.cloneNode(true).outerHTML+'</body></html>';
  return {t,f:new File([html],t.replace(/[\\/:*?"<>|]/g,'-')+'_'+today()+'.html',{type:'text/html'})}}
async function repSend(kind){const x=repFile();if(!x)return;
  try{if(navigator.canShare&&navigator.canShare({files:[x.f]})){await navigator.share({files:[x.f],title:x.t});return}}catch(e){if(e&&e.name==='AbortError')return}
  await saveFile(x.f,x.f.name);
  info(kind==='wa'?'نزل التقرير كملف. هلأ رح ينفتح واتساب: اختار الشخص وأرفق الملف اللي نزل، وإنت اللي بتضغط إرسال.':'نزل التقرير كملف. هلأ رح ينفتح الإيميل: أرفق الملف اللي نزل، وإنت اللي بتضغط إرسال.');
  setTimeout(()=>{if(kind==='wa')window.open('https://wa.me/?text='+encodeURIComponent(x.t),'_blank','noopener');else location.href='mailto:?subject='+encodeURIComponent(x.t)},600)}
async function rpToDataURL(src){try{if(/^data:/.test(src))return src;const r=await fetch(src);const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}catch(e){return src}}
async function repCanvas(scale){const pp=$('#paper');if(!pp)return null;scale=scale||2;const W=Math.max(700,Math.min(1000,pp.scrollWidth||pp.offsetWidth||800));
  const cl=pp.cloneNode(true);cl.querySelectorAll('button,.noprint,script').forEach(e=>e.remove());cl.style.cssText+=';width:'+W+'px;max-width:none;margin:0;background:#fff;color:#111;box-shadow:none';
  for(const im of cl.querySelectorAll('img')){const s=im.getAttribute('src');if(s)im.setAttribute('src',await rpToDataURL(s))}
  const host=document.createElement('div');host.className='lgx';host.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px';host.appendChild(cl);document.body.appendChild(host);const H=Math.ceil(cl.scrollHeight)+4;host.remove();
  const css=LGCSS().replace(/@font-face\s*{[^}]*}/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const xh=new XMLSerializer().serializeToString(cl);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" lang="ar" class="lgx" style="width:${W}px;background:#fff;color:#111;font-family:Tahoma,Arial,sans-serif"><style>${css}</style>${xh}</div></foreignObject></svg>`;
  const img=new Image();img.decoding='sync';await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  const c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(scale,scale);g.drawImage(img,0,0);
  c.toDataURL('image/png');/* بيرمي خطأ إذا المتصفح منع */return c}
const rpB64=s=>{const b=atob(s.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function repPdfFrom(c){const PW=595.28,PH=841.89,M=18,iw=PW-2*M,pxPerPt=c.width/iw,sliceH=Math.floor((PH-2*M)*pxPerPt),pages=[];
  for(let y=0;y<c.height;y+=sliceH){const h=Math.min(sliceH,c.height-y),p=document.createElement('canvas');p.width=c.width;p.height=h;const g=p.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,p.width,h);g.drawImage(c,0,y,c.width,h,0,0,c.width,h);pages.push({j:rpB64(p.toDataURL('image/jpeg',0.9)),w:p.width,h,ih:h/pxPerPt})}
  const enc=new TextEncoder(),parts=[],off=[];let len=0;const put=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);len+=u.length};const obj=(n,body)=>{off[n]=len;put(n+' 0 obj\n');body();put('\nendobj\n')};
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[\xE2\xE3\xCF\xD3]/g,'a'));const N=pages.length,kids=pages.map((_,i)=>(3+i*3)+' 0 R').join(' ');
  obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>put(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>`));
  pages.forEach((p,i)=>{const pn=3+i*3,cn=pn+1,im=pn+2,cs=`q ${iw.toFixed(2)} 0 0 ${p.ih.toFixed(2)} ${M} ${(PH-M-p.ih).toFixed(2)} cm /Im0 Do Q`;
    obj(pn,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`));
    obj(cn,()=>{put(`<< /Length ${cs.length} >>\nstream\n`);put(cs);put('\nendstream')});
    obj(im,()=>{put(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.j.length} >>\nstream\n`);put(p.j);put('\nendstream')})});
  const n=3+N*3,xo=len;put(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
async function repMake(fmt){const pp=$('#paper');if(!pp)return null;const t=pp.dataset.title||'تقرير',nm=t.replace(/[\\/:*?"<>|]/g,'-')+'_'+today();
  let c;try{c=await repCanvas(2)}catch(e){return null}
  if(fmt==='img'){const b=await new Promise(ok=>c.toBlob(ok,'image/png'));return {t,f:new File([b],nm+'.png',{type:'image/png'})}}
  return {t,f:new File([repPdfFrom(c)],nm+'.pdf',{type:'application/pdf'})}}
async function repSend2(fmt,kind){toast('⏳ عم نجهّز '+(fmt==='img'?'الصورة':'الـPDF')+'…');const x=await repMake(fmt);
  if(!x)return info('هالمتصفح ما سمح نحوّل التقرير لـ'+(fmt==='img'?'صورة':'PDF')+'. جرّب Chrome، أو استعمل «🖨 طباعة / PDF» واختار «حفظ كـ PDF».');
  if(kind==='save'){await saveFile(x.f,x.f.name);return toast('✓ نزل '+x.f.name)}
  try{if(navigator.canShare&&navigator.canShare({files:[x.f]})){await navigator.share({files:[x.f],title:x.t});return}}catch(e){if(e&&e.name==='AbortError')return}
  await saveFile(x.f,x.f.name);
  info((kind==='mail'?'نزل الملف. هلأ رح ينفتح الإيميل: أرفق «':'نزل الملف. هلأ رح ينفتح واتساب: اختار الشخص وأرفق «')+x.f.name+'»، وإنت اللي بتضغط إرسال.');
  setTimeout(()=>{if(kind==='mail')location.href='mailto:?subject='+encodeURIComponent(x.t);else window.open('https://wa.me/?text='+encodeURIComponent(x.t),'_blank','noopener')},600)}
A.repWa=async()=>{const r=await askForm('🟢 إرسال بواتساب',[{k:'f',l:'بأي شكل؟',t:'select',o:[{v:'pdf',l:'📄 PDF'},{v:'img',l:'🖼 صورة'}],v:'pdf'}],{ok:'جهّز'});if(r)repSend2(r.f,'wa')};
A.repMail=async()=>{const r=await askForm('✉️ إرسال بالإيميل',[{k:'f',l:'بأي شكل؟',t:'select',o:[{v:'pdf',l:'📄 PDF'},{v:'img',l:'🖼 صورة'}],v:'pdf'}],{ok:'جهّز'});if(r)repSend2(r.f,'mail')};
const CXL=()=>(S.custx=S.custx||[]);
const cxGet=id=>CXL().find(x=>x.id===id);
function cxSum(c){const R=c.rows||[],inn=sum(R.filter(r=>r.t==='in'),r=>r.a),out=sum(R.filter(r=>r.t==='out'),r=>r.a);
  const who=[...new Set(R.filter(r=>r.t==='in'&&r.who).map(r=>r.who))],P={};who.forEach(w=>P[w]={paid:0,share:0});
  R.filter(r=>r.t==='in'&&r.who).forEach(r=>P[r.who].paid+=r.a);
  const sh=c.shares||{},tsh=sum(who,w=>+sh[w]||0);
  R.filter(r=>r.t==='out').forEach(r=>{const eq=!c.splitUntil||r.d<=c.splitUntil||!tsh;who.forEach(w=>P[w].share+=eq?r.a/who.length:r.a*(+sh[w]||0)/tsh)});
  return{inn,out,bal:inn-out,P,who}}
function cxCard(c){const s=cxSum(c),cur=c.cur||'ILS';return `<section class="panel amc cxc"><div data-lgs="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><div data-lgs="flex:1;min-width:200px"><h3 data-lgs="margin:0 0 4px">🤝 ${esc(c.name)} <small class="mut" data-lgs="font-weight:400">· عهدة خارجية</small></h3><div class="mut" data-lgs="font-size:12.5px">${esc(c.for||'')}${c.src?' · المصدر: '+esc(c.src):''}</div></div>
  <div data-lgs="text-align:left"><b class="${s.bal<0?'neg':''}">${fmt(s.bal)}</b> ${cur} <span class="mut">${s.bal<0?'دافعة من جيبها':'باقي عندها'}</span><br><small class="mut">≈ ${fmt(s.bal*rateAED(cur,today()))} د</small></div></div>
  <div class="sumlist" data-lgs="margin-top:8px"><div><span>📥 استلمت</span><b>${fmt(s.inn)}</b></div><div><span>📤 صرفت</span><b>${fmt(s.out)}</b></div></div>
  ${s.who.length?`<details class="more" open data-lgs="margin-top:8px"><summary>👥 حصة كل واحد</summary>${table([{l:'الاسم',f:x=>esc(x.w)},{l:'دفع',n:1,f:x=>fmt(x.paid)},{l:'حصته من المصروف',n:1,f:x=>fmt(x.share)},{l:'إله من الباقي',n:1,f:x=>`<span class="${x.paid-x.share<0?'neg':''}">${fmt(x.paid-x.share)}</span>`}],s.who.map(w=>({w,...s.P[w]})))}<div class="mut" data-lgs="font-size:12px">لغاية ${esc(c.splitUntil||'—')} بالتساوي، وبعدها حسب الحصص${Object.keys(c.shares||{}).length?'':' (لسا ما انحطت، فبالتساوي)'}. الدفعات القديمة سجل بس، ما بتلمس حساباتك.</div></details>`:''}
  <details class="more" open data-lgs="margin-top:8px"><summary>🧾 الحركات (${(c.rows||[]).length})</summary>${table([{l:'التاريخ',f:r=>esc(r.d)},{l:'البيان',f:r=>esc(r.s)+(r.hist?' <small class="mut">· سجل</small>':'')},{l:'استلام',n:1,f:r=>r.t==='in'?fmt(r.a):''},{l:'صرف',n:1,f:r=>r.t==='out'?fmt(r.a):''},{l:'',f:r=>`<button class="btn sec sm" type="button" data-lg-click="496" data-x496_0="${c.id}" data-x496_1="${r.id}" aria-label="تعديل">✏️</button><button class="btn sec sm" type="button" data-lg-click="497" data-x497_0="${c.id}" data-x497_1="${r.id}" aria-label="حذف">✕</button>`}],(c.rows||[]).slice().reverse())}</details>
  <div class="tool" data-lgs="margin:10px 0 0"><button class="btn sm" type="button" data-lg-click="498" data-x498_0="${c.id}">＋ حركة</button><button class="btn sec sm" type="button" data-lg-click="499" data-x499_0="${c.id}">⚖️ الحصص</button><button class="btn sec sm" type="button" data-lg-click="500" data-x500_0="${c.id}">📄 كشف</button><button class="btn sec sm" type="button" data-lg-click="501" data-x501_0="${c.id}">🗑</button></div></section>`}
A.cxAdd=async id=>{const c=cxGet(id);const r=await askForm('＋ حركة على عهدة '+c.name,[{k:'t',l:'النوع',t:'select',o:[{v:'out',l:'صرف'},{v:'in',l:'استلام (تحويل فعلي)'}]},{k:'d',l:'التاريخ',t:'date',v:today(),req:1},{k:'s',l:'البيان',t:'text',req:1},{k:'a',l:'المبلغ ('+(c.cur||'ILS')+')',t:'number',req:1},{k:'who',l:'من مين (للاستلام)',t:'text'}],{ok:'حفظ'});if(!r)return;
  c.rows.push({id:uid(),d:r.d,s:r.s,t:r.t,a:+r.a,who:r.t==='in'?(r.who||''):''});c.rows.sort((a,b)=>a.d.localeCompare(b.d));save();render();toast('✓ انضافت')};
A.cxDelRow=async(id,rid)=>{const c=cxGet(id),i=c.rows.findIndex(r=>r.id===rid);if(i<0)return;if(!(await ask('حذف هالحركة؟',{title:'حذف',ok:'حذف'})))return;const x=c.rows.splice(i,1)[0];save();render();toast('انحذفت',()=>{c.rows.splice(i,0,x);save();render()})};
A.cxDel=async id=>{const i=CXL().findIndex(x=>x.id===id);if(i<0)return;if(!(await ask('حذف العهدة كلها مع حركاتها؟',{title:'حذف عهدة',ok:'حذف'})))return;const x=CXL().splice(i,1)[0];save();render();toast('انحذفت',()=>{CXL().splice(i,0,x);save();render()})};
A.cxShares=async id=>{const c=cxGet(id),s=cxSum(c);if(!s.who.length)return info('ما في أسماء دافعين بالعهدة.');const r=await askForm('⚖️ تقسيم المصروف',[{k:'u',l:'بالتساوي لغاية تاريخ',t:'date',v:c.splitUntil||''},...s.who.map((w,i)=>({k:'s'+i,l:'حصة '+w+' (بعدها)',t:'number',v:(c.shares||{})[w]??''}))],{ok:'حفظ',note:'حصة كل واحد بالأرض (أي أرقام، مثلاً 4/3/3/2). المصروف قبل '+(c.splitUntil||'')+' بيضل بالتساوي.'});if(!r)return;
  c.splitUntil=r.u||'';c.shares={};s.who.forEach((w,i)=>{if(+r['s'+i]>0)c.shares[w]=+r['s'+i]});save();render();toast('✓ انحفظت الحصص')};
A.repCx=id=>{const c=cxGet(id),s=cxSum(c);let b=0;repWin('كشف عهدة: '+c.name,(c.for||'')+' · '+(c.cur||'ILS'),rt([{l:'التاريخ',k:'d'},{l:'البيان',f:r=>esc(r.s)+(r.hist?' (سجل)':'')},{l:'استلام',f:r=>r.t==='in'?fmt(r.a):''},{l:'صرف',f:r=>r.t==='out'?fmt(r.a):''},{l:'الرصيد',f:r=>fmt(r.b)}],(c.rows||[]).map(r=>({...r,b:b+=r.t==='in'?r.a:-r.a})))
  +`<h3 data-lgs="margin:12px 0 6px">الباقي: ${fmt(s.bal)} ${c.cur||'ILS'}</h3>`+(s.who.length?rt([{l:'الاسم',f:x=>esc(x.w)},{l:'دفع',f:x=>fmt(x.paid)},{l:'حصته',f:x=>fmt(x.share)},{l:'إله',f:x=>fmt(x.paid-x.share)}],s.who.map(w=>({w,...s.P[w]}))):''))};
A.cxImport=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;let o;try{o=JSON.parse(await f.text())}catch(e){return info('الملف مش مقروء.')}
  if(!o||o.kind!=='custx'||!Array.isArray(o.rows))return info('هالملف مش ملف عهدة.');const R=o.rows.filter(r=>r&&r.d&&(r.t==='in'||r.t==='out')&&+r.a>0),inn=sum(R.filter(r=>r.t==='in'),r=>+r.a),out=sum(R.filter(r=>r.t==='out'),r=>+r.a);
  const ex=CXL().find(x=>x.name===o.name&&x.for===o.for);
  if(!(await ask(`${ex?'⚠ في عهدة بنفس الاسم، رح تتبدّل حركاتها.\n':''}عهدة: ${o.name}\n${o.for||''}\n${R.length} حركة · استلام ${fmt(inn)} · صرف ${fmt(out)} · الباقي ${fmt(inn-out)} ${o.cur||'ILS'}\nالدفعات القديمة بتنسجل سجل بس، وما بتلمس حساباتك.`,{title:'📥 استيراد عهدة',ok:'استورد'})))return;
  const c=ex||{id:uid()};Object.assign(c,{name:o.name,for:o.for||'',country:o.country||'',cur:o.cur||'ILS',src:o.src||'',splitUntil:o.splitUntil||'',shares:(o.shares&&Object.keys(o.shares).length)?o.shares:(c.shares||{}),rows:R.map(r=>({id:uid(),d:r.d,s:r.s||'',t:r.t,a:+r.a,who:r.who||'',hist:r.hist?1:0})).sort((a,b)=>a.d.localeCompare(b.d))});
  if(!ex)CXL().push(c);save();render();toast('✓ انضافت عهدة '+c.name)};i.click()};
A.cxEditRow=async(id,rid)=>{const c=cxGet(id),x=(c.rows||[]).find(r=>r.id===rid);if(!x)return;const r=await askForm('✏️ تعديل حركة',[{k:'t',l:'النوع',t:'select',o:[{v:'out',l:'صرف'},{v:'in',l:'استلام'}],v:x.t},{k:'d',l:'التاريخ',t:'date',v:x.d,req:1},{k:'s',l:'البيان',t:'text',v:x.s,req:1},{k:'a',l:'المبلغ',t:'number',v:x.a,req:1},{k:'who',l:'من مين (للاستلام)',t:'text',v:x.who||''}],{ok:'حفظ'});if(!r)return;
  const old={...x};Object.assign(x,{t:r.t,d:r.d,s:r.s,a:+r.a,who:r.t==='in'?(r.who||''):''});c.rows.sort((a,b)=>a.d.localeCompare(b.d));save();render();toast('✓ انعدّلت',()=>{Object.assign(x,old);save();render()})};
const sgShow=()=>{const v=localStorage.getItem('jhSigShow');return v===null?!!SG_().on:v==='1'};
function sgFt2(){const s=SG_();return `<div class="sigft sgft2"><div class="sgbox"><div class="sgnm2">${s.name?`<b>${esc(s.name)}</b>`:''}${s.img?`<img src="${s.img}" alt="التوقيع">`:''}</div><div class="sgcap">الاسم والتوقيع${s.role?' · '+esc(s.role):''} · التاريخ: ${today()}</div></div>${s.two?`<div class="sgbox"><div class="sgnm2"></div><div class="sgcap">الطرف الثاني: الاسم والتوقيع</div></div>`:''}<div class="sgref">رقم مرجعي: ${repRef()}</div></div>`}
function sgSlot(pp,on){const d=pp.querySelector('.sig>div');if(!d)return 0;if(d.dataset.o==null)d.dataset.o=d.innerHTML;const s=SG_(),lb=d.dataset.o.replace(/[.…]{3,}/g,'').trim(),nm=s.name?`<b class="sgnmt">${esc(s.name)}</b>`:'';
  if(on){d.className='sgon';d.innerHTML=`<div class="sgnm">${nm}${s.img?`<img src="${s.img}" alt="التوقيع">`:''}</div>${lb}`}
  else{d.className='';d.innerHTML=nm?`${lb} ${nm} ................`:d.dataset.o}return 1}
function sgApply(){const pp=$('#paper'),b=$('#sgTgl');if(!pp)return;const on=sgShow(),has=sgSlot(pp,on);pp.classList.toggle('hassig',!!has);
  pp.querySelectorAll('.sigft:not(.sgft2)').forEach(x=>x.remove());if(on&&!has&&!pp.querySelector('.sgft2'))pp.insertAdjacentHTML('beforeend',sgFt2());pp.classList.toggle('nosig',!on);
  if(b){b.textContent=on?'✍️ مع التوقيع':'✍️ بدون توقيع';b.classList.toggle('sec',!on)}}
A.sgTgl=()=>{localStorage.setItem('jhSigShow',sgShow()?'0':'1');sgApply()};
{const o=repWin;repWin=function(){const r=o.apply(this,arguments);try{const t=document.querySelector('#lgmodal .reptool .x');
  if(t&&!$('#sgTgl'))t.insertAdjacentHTML('beforebegin',`<button class="btn" id="sgTgl" type="button" data-lg-click="502" title="حط الاسم والتوقيع تحت التقرير أو شيلهم">✍️</button>`);sgApply()}catch(e){}return r}}
{const of=openForm;openForm=function(t,F,row,fn){if(F&&F.px==='m'&&!F.some(f=>f.k==='mom')){const i=F.findIndex(f=>f.k==='fam');F.splice(i+1,0,{k:'mom',l:'👩 اسم الأم',t:'text'},{k:'fno',l:'🔢 ترتيبه بين الإخوة',t:'number'})}const r=of.apply(this,arguments);if(F&&F.px==='m')mtFnoT();return r}}
function mtFnoT(){const k=$('#f_kin'),n=$('#f_fno');if(!k||!n)return;const box=n.closest('.fgrid>*')||n.parentElement,t=()=>{const on=/^(أخ|أخت|اخ|اخت)$/.test(norm(k.value||''))||!!n.value;box.hidden=!on;box.style.display=on?'':'none'};k.addEventListener('input',t);k.addEventListener('change',t);t()}
{const o=mtList;mtList=function(){const L=o.apply(this,arguments),q=mtN(ST.mtQ);if(!q)return L;const ids=new Set(L.map(x=>x.id));
  MT().forEach(x=>{if(!ids.has(x.id)&&mtN([x.mom,x.fno].join(' ')).includes(q))L.push(x)});return L}}
{const o=A.mtCard;A.mtCard=id=>{o(id);const x=mtX(id),h=$('#lgmodal h2');if(!x||!h||(!x.mom&&!x.fno))return;h.insertAdjacentHTML('afterend',`<div class="mut">${x.fno?'🔢 ترتيبه بين الإخوة: <b>'+esc(x.fno)+'</b>':''}${x.fno&&x.mom?' · ':''}${x.mom?'👩 الأم: <b>'+esc(x.mom)+'</b>':''}</div>`)}}
const MTB_C=[['name','الاسم الكامل *','text'],['g','الجنس','g'],['mom','اسم الأم','text'],['fno','ترتيبه بين الإخوة','number'],['fam','العائلة','fam'],['dod','تاريخ الوفاة','date'],['ageAt','العمر','number'],['pod','مكان الوفاة','text']];
function mtbRow(r){r=r||{g:'m'};return `<tr>${MTB_C.map(([k,,t])=>`<td>${t==='g'?`<select data-k="g"><option value="m" ${r.g!=='f'?'selected':''}>ذكر</option><option value="f" ${r.g==='f'?'selected':''}>أنثى</option></select>`:`<input data-k="${k}" type="${t==='fam'?'text':t}" ${t==='fam'?'list="mtbfam"':''} ${t==='number'?'inputmode="numeric"':''} value="${esc(r[k]||'')}">`}</td>`).join('')}<td><button type="button" class="btn sec sm" data-lg-click="503" title="شيل السطر">✕</button></td></tr>`}
A.mtBulk=()=>{const fams=[...new Set(MT().map(x=>x.fam).filter(Boolean))];
  dlg(`<div class="dhd"><h3>🕊 إدخال عدة وفيات</h3><button type="button" class="x" data-lg-click="504" aria-label="إغلاق">✕</button></div>
   <div class="note">كل سطر شخص. اللي بيضل اسمه فاضي ما بينحفظ. التفاصيل الزيادة (الصورة، السبب، الدفن…) بتكمّلها بعدين من بطاقته.</div>
   <datalist id="mtbfam">${fams.map(f=>`<option value="${esc(f)}">`).join('')}</datalist>
   <div class="mtbw"><table class="mtbt"><thead><tr>${MTB_C.map(c=>`<th>${c[1]}</th>`).join('')}<th></th></tr></thead><tbody id="mtbb">${mtbRow()+mtbRow()+mtbRow()}</tbody></table></div>
   <div class="rkrow" data-lgs="margin-top:8px"><button type="button" class="btn sec sm" data-lg-click="505">＋ سطر</button><button type="button" class="btn sec sm" data-lg-click="506">⧉ كرّر آخر عائلة وأم</button></div>
   <div class="dft"><button class="btn" type="button" data-lg-click="507">💾 حفظ الكل</button><button class="btn sec" type="button" data-lg-click="508">إلغاء</button></div>`);
  setTimeout(()=>{const e=$('#mtbb input');e&&e.focus()},50)};
A.mtbDup=()=>{const T=[...document.querySelectorAll('#mtbb tr')],l=T[T.length-1],v=k=>l?(l.querySelector(`[data-k="${k}"]`)||{}).value||'':'';$('#mtbb').insertAdjacentHTML('beforeend',mtbRow({g:'m',fam:v('fam'),mom:v('mom')}))};
A.mtbSave=()=>{const R_=[...document.querySelectorAll('#mtbb tr')].map(tr=>{const o={};tr.querySelectorAll('[data-k]').forEach(e=>o[e.dataset.k]=norm(e.value||''));return o}).filter(o=>o.name);
  if(!R_.length)return toast('اكتب اسم واحد على الأقل',null,1);
  R_.forEach(o=>{o.ageAt=num(o.ageAt)||'';const t={id:uid(),dob:'',dobA:'',photo:'',...o};MT().push(t);mtSeq(t)});save();dlgCancel();render();toast('✓ انحفظ '+R_.length+' شخص')};
function attZoomOn(root){const im=(root||$('#lgdlg')).querySelector('img:not(.athumb)');if(!im||im.closest('.azw'))return;const w=document.createElement('div');w.className='azw';im.before(w);w.append(im);im.style.maxWidth='none';im.draggable=false;
  w.insertAdjacentHTML('beforebegin','<div class="azb"><button type="button" class="attb" data-z="-1" title="تصغير">➖</button><b>100%</b><button type="button" class="attb" data-z="1" title="تكبير">➕</button><button type="button" class="attb" data-z="0" title="الحجم الأصلي للشاشة">↺</button><span class="mut">دبل كليك أو دولاب الماوس للتكبير، واسحب الصورة لتتنقل</span></div>');
  const bar=w.previousElementSibling;let z=1;
  const set=(n,cx,cy)=>{const r=w.getBoundingClientRect(),x=cx==null?r.width/2:cx-r.left,y=cy==null?r.height/2:cy-r.top,k=Math.min(6,Math.max(1,n))/z;const l=(w.scrollLeft+x)*k-x,t=(w.scrollTop+y)*k-y;z*=k;im.style.width=z*100+'%';w.scrollLeft=l;w.scrollTop=t;bar.querySelector('b').textContent=Math.round(z*100)+'%';w.classList.toggle('on',z>1.01)};
  im.style.width='100%';bar.onclick=e=>{const b=e.target.closest('[data-z]');if(b)set(b.dataset.z==='0'?1:z*(b.dataset.z==='1'?1.4:1/1.4))};
  im.ondblclick=e=>set(z>1.01?1:2.5,e.clientX,e.clientY);w.addEventListener('wheel',e=>{e.preventDefault();set(z*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY)},{passive:false});
  let d=null;w.onpointerdown=e=>{if(e.pointerType==='mouse'&&z>1.01){d=[e.clientX+w.scrollLeft,e.clientY+w.scrollTop];w.setPointerCapture(e.pointerId)}};w.onpointermove=e=>{if(d){w.scrollLeft=d[0]-e.clientX;w.scrollTop=d[1]-e.clientY}};w.onpointerup=w.onpointercancel=()=>{d=null}}
{const o=A.attView;A.attView=async id=>{await o(id);const a=(S&&S.atts||[]).find(x=>x.id===id),f=$('#lgdlg .dft');if(!a||!f||!f.querySelector('a[download]'))return;attZoomOn();
  const L=attsOf(a.t,a.rid),i=L.findIndex(x=>x.id===id);if(L.length>1)f.querySelector('.sp').insertAdjacentHTML('beforebegin',`<button class="btn sec sm" type="button" ${i?'':'disabled'} data-lg-click="509" data-x509_0="${(L[i-1]||a).id}">→ السابق</button><span class="mut">${i+1} من ${L.length}</span><button class="btn sec sm" type="button" ${i<L.length-1?'':'disabled'} data-lg-click="510" data-x510_0="${(L[i+1]||a).id}">التالي ←</button>`)}}
const PT=[['main','👤 الأساسي','.s0'],['wed','💍 الزواج','.sw'],['dead','🕊 الوفاة','.pfs.sm'],['id','🪪 الهوية والجوازات','.s1,.sd'],['con','📍 التواصل','.s2'],['note','📝 ملاحظات','.sn']];
function selBar(){let b=$('#bulk');if(!b){b=document.createElement('div');b.id='bulk';b.setAttribute('role','region');b.setAttribute('aria-label','التحديد');document.body.appendChild(b)}
  const n=(UI.sel||new Set()).size;b.className=n?'on':'';
  b.innerHTML=n?`<b>☑ ${n} محدد</b><button type="button" class="btn sec sm" data-lg-click="511">تحديد كل الظاهر</button><button type="button" class="btn sec sm" data-lg-click="512">إلغاء التحديد</button><button type="button" class="btn red sm" data-lg-click="513">🗑 حذف المحدد (${n})</button>`:''}
A.selOne=el=>{UI.sel=UI.sel||new Set();const k=el.dataset.t+'|'+el.dataset.id;if(el.checked)UI.sel.add(k);else UI.sel.delete(k);const tr=el.closest('tr');if(tr)tr.classList.toggle('picked',el.checked);selBar()};
A.selAll=el=>{el.closest('table').querySelectorAll('input.sel').forEach(c=>{c.checked=el.checked;A.selOne(c)})};
A.selPage=()=>{document.querySelectorAll('#lgpage input.sel').forEach(c=>{c.checked=true;A.selOne(c)})};
A.selClear=()=>{(UI.sel||new Set()).clear();document.querySelectorAll('#lgpage input.sel').forEach(c=>{c.checked=false;const tr=c.closest('tr');if(tr)tr.classList.remove('picked')});document.querySelectorAll('#lgpage th.sc input').forEach(c=>c.checked=false);selBar()};
A.bulkDel=async()=>{const items=[...(UI.sel||[])].map(k=>{const i=k.indexOf('|');return{t:k.slice(0,i),id:k.slice(i+1)}});if(!items.length)return;
  if(!(await ask(`حذف ${items.length} سجل؟ بتقدر تتراجع مباشرة بعد الحذف من زر "تراجع".`,{title:'🗑 حذف جماعي',ok:'حذف',danger:true})))return;
  const snap=JSON.stringify(S),r=bulkRemove(items);UI.sel.clear();selBar();save();render();
  toast(`انحذف ${r.ok}${r.skip?` · ما انحذف ${r.skip} لأنه مربوط بحركات`:''}`,()=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,JSON.parse(snap));save();render()})};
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
R.cx=()=>'<div class="tool"><button class="btn" type="button" data-lg-click="514">＋ عهدة خارجية جديدة</button><button class="btn sec" type="button" data-lg-click="515">📥 استيراد عهدة من ملف</button></div><div class="note">💡 عهدة مع أمين غيرك بيصرف عن العيلة. سجل بس: ما بتلمس حساباتك ولا مجاميعك.</div>'+(CXL().map(cxCard).join('')||'<section class="panel mut">ما في عُهد خارجية.</section>');
A.cxNew=async()=>{const r=await askForm('📁 عهدة خارجية جديدة',[{k:'name',l:'مين أمين العهدة',req:1},{k:'for',l:'لشو هالعهدة؟ (اختياري)'},{k:'country',l:'الدولة',t:'select',o:[{v:'',l:'— اختار الدولة'},...Object.keys(cfgS().countries||{}).map(v=>({v,l:ctry(v)}))],v:''},{k:'cur',l:'العملة',t:'select',o:['ILS','JOD','AED','USD'],v:'ILS'}],{ok:'إضافة'});if(!r)return;CXL().push({id:uid(),name:r.name,for:r.for||'',country:r.country||'',cur:r.cur||'ILS',src:'',splitUntil:'',shares:{},rows:[]});save();render();toast('✓ انضافت العهدة')};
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
22:(event,el)=>{A.attView(`${LGD(el,"x22_0")}`)},
23:(event,el)=>{A.attRen(`${LGD(el,"x23_0")}`)},
24:(event,el)=>{A.attDel(`${LGD(el,"x24_0")}`)},
25:(event,el)=>{dlgCancel()},
26:(event,el)=>{dlgCancel()},
27:(event,el)=>{A.attDel(`${LGD(el,"x27_0")}`)},
28:(event,el)=>{event.stopPropagation();A.attMenu(`${LGD(el,"x28_0")}`,`${LGD(el,"x28_1")}`)},
29:(event,el)=>{A.attView(`${LGD(el,"x29_0")}`)},
30:(event,el)=>{dlgCancel()},
31:(event,el)=>{LGRUN(LGD(el,"x31_0"));render()},
32:(event,el)=>{if(event.target===el)closeM(true)},
33:(event,el)=>{A.repPrint()},
34:(event,el)=>{A.repShare()},
35:(event,el)=>{A.repCsv()},
36:(event,el)=>{closeM(true)},
37:(event,el)=>{A.addAcctEnt(`${LGD(el,"x37_0")}`,`${LGD(el,"x37_1")}`)},
38:(event,el)=>{acasC(`${LGD(el,"x38_0")}`)},
39:(event,el)=>{acasB(`${LGD(el,"x39_0")}`)},
40:(event,el)=>{entLeg(`${LGD(el,"x40_0")}`)},
41:(event,el)=>{entLeg(`${LGD(el,"x41_0")}`)},
42:(event,el)=>{A.quickPerson(`${LGD(el,"x42_0")}`)},
43:(event,el)=>{entCalc('cur')},
44:(event,el)=>{if(event.target===el)closeM()},
45:(event,el)=>{closeM()},
46:(event,el)=>{entType(`${LGD(el,"x46_0")}`)},
47:(event,el)=>{entCalc('cur')},
48:(event,el)=>{entCalc('from')},
49:(event,el)=>{entCalc('to')},
50:(event,el)=>{entCalc('rate')},
51:(event,el)=>{entImpact()},
52:(event,el)=>{entSave()},
53:(event,el)=>{A.entCam()},
54:(event,el)=>{UI.again=1;entSave()},
55:(event,el)=>{closeM()},
56:(event,el)=>{closeM(true);A.del('tx',`${LGD(el,"x56_0")}`)},
57:(event,el)=>{entImpact()},
58:(event,el)=>{entHb();entImpact();entFund()},
59:(event,el)=>{A.newAmana('e_own')},
60:(event,el)=>{ST.ctry='';render()},
61:(event,el)=>{A.idRead('')},
62:(event,el)=>{A.idLink()},
63:(event,el)=>{A.photoBulk()},
64:(event,el)=>{ST.pq=el.value;render();const e=$('#pq');e.focus();e.setSelectionRange(99,99)},
65:(event,el)=>{ST.pc=el.value;render()},
66:(event,el)=>{ST.ptag=el.value;render()},
67:(event,el)=>{ST.prel=el.value;render()},
68:(event,el)=>{ST.pbal=el.value;render()},
69:(event,el)=>{Object.assign(ST,{pq:'',ptag:'',prel:'',pc:'',pbal:''});render()},
70:(event,el)=>{go('family')},
71:(event,el)=>{ST.mem=`${LGD(el,"x71_0")}`;ST.person=null;go('family');render()},
72:(event,el)=>{A.pPhoto(`${LGD(el,"x72_0")}`)},
73:(event,el)=>{A.pEntry('t_pay')},
74:(event,el)=>{A.pEntry('t_recv')},
75:(event,el)=>{A.pEntry('party_dr')},
76:(event,el)=>{A.pEntry('party_cr')},
77:(event,el)=>{A.idRead(`${LGD(el,"x77_0")}`)},
78:(event,el)=>{A.pText(`${LGD(el,"x78_0")}`)},
79:(event,el)=>{A.repPerson(`${LGD(el,"x79_0")}`)},
80:(event,el)=>{A.merge(`${LGD(el,"x80_0")}`)},
81:(event,el)=>{ST.dp=`${LGD(el,"x81_0")}`;C.docs.add()},
82:(event,el)=>{dlgCancel()},
83:(event,el)=>{navigator.clipboard&&navigator.clipboard.writeText($('#ptx').value).then(()=>toast('✓ انتسخ'))},
84:(event,el)=>{dlgCancel()},
85:(event,el)=>{event.stopPropagation();ST.rev[`${LGD(el,"x85_0")}`]=!ST.rev[`${LGD(el,"x85_1")}`];render()},
86:(event,el)=>{ST.dp=el.value;render()},
87:(event,el)=>{ST.dc='';ST.dp='';ST.dt='';render()},
88:(event,el)=>{event.stopPropagation();A.legAtt(`${LGD(el,"x88_0")}`)},
89:(event,el)=>{dlgCancel()},
90:(event,el)=>{A.legView(`${LGD(el,"x90_0")}`,LGV(el,"x90_1"))},
91:(event,el)=>{A.legDl(`${LGD(el,"x91_0")}`,LGV(el,"x91_1"))},
92:(event,el)=>{dlgCancel()},
93:(event,el)=>{A.legAtt(`${LGD(el,"x93_0")}`)},
94:(event,el)=>{A.addPerson('o_person')},
95:(event,el)=>{if(event.target===el)closeM()},
96:(event,el)=>{closeM()},
97:(event,el)=>{UI.occ.mine=false;A.occRe()},
98:(event,el)=>{UI.occ.mine=true;A.occRe()},
99:(event,el)=>{UI.occ.person=el.value;A.occHint()},
100:(event,el)=>{A.occAddGift()},
101:(event,el)=>{A.occSave()},
102:(event,el)=>{closeM()},
103:(event,el)=>{closeM(true);A.del('occ',`${LGD(el,"x103_0")}`)},
104:(event,el)=>{A.occKeep();UI.occ.gifts.splice(LGV(el,"x104_0"),1);A.occGifts()},
105:(event,el)=>{A.occForm(null,{person:`${LGD(el,"x105_0")}`,country:`${LGD(el,"x105_1")}`})},
106:(event,el)=>{A.occForm(`${LGD(el,"x106_0")}`)},
107:(event,el)=>{A.ssPay(`${LGD(el,"x107_0")}`)},
108:(event,el)=>{A.ssWage(`${LGD(el,"x108_0")}`)},
109:(event,el)=>{A.ssEdit(`${LGD(el,"x109_0")}`)},
110:(event,el)=>{A.repSS(`${LGD(el,"x110_0")}`)},
111:(event,el)=>{A.ssNew()},
112:(event,el)=>{A.ssWage(`${LGD(el,"x112_0")}`)},
113:(event,el)=>{A.ssBal(`${LGD(el,"x113_0")}`)},
114:(event,el)=>{A.ssCheck(`${LGD(el,"x114_0")}`)},
115:(event,el)=>{A.ssPay(`${LGD(el,"x115_0")}`)},
116:(event,el)=>{A.repSSacc(`${LGD(el,"x116_0")}`)},
117:(event,el)=>{A.ssBal(`${LGD(el,"x117_0")}`)},
118:(event,el)=>{dlgCancel();A.carItemDel(`${LGD(el,"x118_0")}`,`${LGD(el,"x118_1")}`)},
119:(event,el)=>{dlgCancel()},
120:(event,el)=>{dlgCancel()},
121:(event,el)=>{ST.car=`${LGD(el,"x121_0")}`;render()},
122:(event,el)=>{A.carEdit()},
123:(event,el)=>{A.carIcs()},
124:(event,el)=>{ST.car=null;render()},
125:(event,el)=>{A.carItem(`${LGD(el,"x125_0")}`)},
126:(event,el)=>{A.carTx(`${LGD(el,"x126_0")}`)},
127:(event,el)=>{A.carPhoto(`${LGD(el,"x127_0")}`)},
128:(event,el)=>{A.carIcs(`${LGD(el,"x128_0")}`)},
129:(event,el)=>{A.repCar(`${LGD(el,"x129_0")}`)},
130:(event,el)=>{A.carEdit(`${LGD(el,"x130_0")}`)},
131:(event,el)=>{A.carDel(`${LGD(el,"x131_0")}`)},
132:(event,el)=>{event.stopPropagation();A.carItem(`${LGD(el,"x132_0")}`,`${LGD(el,"x132_1")}`)},
133:(event,el)=>{event.stopPropagation();openEntry(S.tx.find(x=>x.id===`${LGD(el,"x133_0")}`))},
134:(event,el)=>{A.hbSend({tk:`cust:${LGD(el,"x134_0")}`})},
135:(event,el)=>{A.hbCustLink(`${LGD(el,"x135_0")}`)},
136:(event,el)=>{dlgCancel()},
137:(event,el)=>{dlgCancel()},
138:(event,el)=>{if(event.key==='Enter')A.herUnlock()},
139:(event,el)=>{A.herUnlock()},
140:(event,el)=>{ST.herTab=`${LGD(el,"x140_0")}`;ST.herP='';render()},
141:(event,el)=>{A.herLock()},
142:(event,el)=>{ST.herP='';render()},
143:(event,el)=>{ST.herP=`${LGD(el,"x143_0")}`;render()},
144:(event,el)=>{A.herLand(`${LGD(el,"x144_0")}`)},
145:(event,el)=>{A.herLand()},
146:(event,el)=>{ST.herQ=el.value;render();const e=$('#herq');e.focus();e.setSelectionRange(99,99)},
147:(event,el)=>{A.repHer('lands')},
148:(event,el)=>{A.herExtra()},
149:(event,el)=>{event.stopPropagation();A.herExtra(`${LGD(el,"x149_0")}`)},
150:(event,el)=>{ST.herH=ST.herH===`${LGD(el,"x150_0")}`?'':`${LGD(el,"x150_1")}`;render()},
151:(event,el)=>{A.herDeed()},
152:(event,el)=>{ST.herQ=el.value;render();const e=$('#herq');e.focus();e.setSelectionRange(99,99)},
153:(event,el)=>{ST.herH='';render()},
154:(event,el)=>{A.repHer('deeds')},
155:(event,el)=>{A.herDeed(`${LGD(el,"x155_0")}`)},
156:(event,el)=>{event.stopPropagation();A.herAtt('herDeed',`${LGD(el,"x156_0")}`,`${LGD(el,"x156_1")}`)},
157:(event,el)=>{A.herFam(`${LGD(el,"x157_0")}`)},
158:(event,el)=>{event.stopPropagation();A.herPhoto(`${LGD(el,"x158_0")}`)},
159:(event,el)=>{event.stopPropagation()},
160:(event,el)=>{ST.dp=`${LGD(el,"x160_0")}`;C.docs.add()},
161:(event,el)=>{A.herLink(`${LGD(el,"x161_0")}`)},
162:(event,el)=>{A.herFam()},
163:(event,el)=>{A.repHer('fam')},
164:(event,el)=>{A.herAtt('herDeed',`${LGD(el,"x164_0")}`,'حجة')},
165:(event,el)=>{A.herDel('deeds',`${LGD(el,"x165_0")}`)},
166:(event,el)=>{A.herAtt('herFam',`${LGD(el,"x166_0")}`,`${LGD(el,"x166_1")}`)},
167:(event,el)=>{A.herDel('fam',`${LGD(el,"x167_0")}`)},
168:(event,el)=>{dlgCancel();render()},
169:(event,el)=>{dlgCancel();render()},
170:(event,el)=>{ST.herV='base';render()},
171:(event,el)=>{ST.herV='cur';render()},
172:(event,el)=>{A.estAsset()},
173:(event,el)=>{A.estHeir()},
174:(event,el)=>{A.estSet()},
175:(event,el)=>{A.estAsset(`${LGD(el,"x175_0")}`)},
176:(event,el)=>{A.estDed(`${LGD(el,"x176_0")}`)},
177:(event,el)=>{A.estHeir(`${LGD(el,"x177_0")}`)},
178:(event,el)=>{A.estPay({type:'settle',from:`${LGD(el,"x178_0")}`,to:`${LGD(el,"x178_1")}`,amt:LGV(el,"x178_2")})},
179:(event,el)=>{A.estPay({type:'will',from:`${LGD(el,"x179_0")}`})},
180:(event,el)=>{A.estPay()},
181:(event,el)=>{A.estAsset()},
182:(event,el)=>{A.estHeir()},
183:(event,el)=>{A.estDed()},
184:(event,el)=>{A.estSet()},
185:(event,el)=>{A.repEstate()},
186:(event,el)=>{A.estPay({type:'will',from:`${LGD(el,"x186_0")}`})},
187:(event,el)=>{event.stopPropagation();A.estPay(null,`${LGD(el,"x187_0")}`)},
188:(event,el)=>{A.estDel(`${LGD(el,"x188_0")}`,`${LGD(el,"x188_1")}`)},
189:(event,el)=>{card(`${LGD(el,"x189_0")}`)},
190:(event,el)=>{card(`${LGD(el,"x190_0")}`)},
191:(event,el)=>{tab='tree';draw()},
192:(event,el)=>{tab='ppl';draw()},
193:(event,el)=>{q=el.value;draw();const i=document.querySelector('input');i.focus();i.setSelectionRange(i.value.length,i.value.length)},
194:(event,el)=>{card(`${LGD(el,"x194_0")}`);return false},
195:(event,el)=>{el.closest('.dlg').remove()},
196:(event,el)=>{if(event.key==='Enter'&&event.target===el)A.mtCard(`${LGD(el,"x196_0")}`)},
197:(event,el)=>{A.mtCard(`${LGD(el,"x197_0")}`)},
198:(event,el)=>{event.stopPropagation();A.mtEdit(`${LGD(el,"x198_0")}`)},
199:(event,el)=>{event.stopPropagation();A.mtDel(`${LGD(el,"x199_0")}`)},
200:(event,el)=>{A.mtS(`${LGD(el,"x200_0")}`)},
201:(event,el)=>{A.mtCard(`${LGD(el,"x201_0")}`)},
202:(event,el)=>{A.mtCard(`${LGD(el,"x202_0")}`)},
203:(event,el)=>{A.mtV(`${LGD(el,"x203_0")}`)},
204:(event,el)=>{A.mtS(`${LGD(el,"x204_0")}`)},
205:(event,el)=>{A.mtF(`${LGD(el,"x205_0")}`,el.dataset.v)},
206:(event,el)=>{LGRUN(LGD(el,"x206_0"))},
207:(event,el)=>{ST.mtSt=el.open?1:0},
208:(event,el)=>{A.mtEdit()},
209:(event,el)=>{A.mtBulk()},
210:(event,el)=>{A.mtIn()},
211:(event,el)=>{ST.mtQ=el.value;render();const e=$('#mtq');e.focus();e.setSelectionRange(e.value.length,e.value.length)},
212:(event,el)=>{ST.mtF={};ST.mtQ='';render()},
213:(event,el)=>{A.mtF('miss','1')},
214:(event,el)=>{A.mtRep()},
215:(event,el)=>{A.mtOut()},
216:(event,el)=>{A.mtPhPick()},
217:(event,el)=>{A.mtPhClip()},
218:(event,el)=>{UI.mtPh='';UI.fd=true;mtPhDraw()},
219:(event,el)=>{if(event.target===el)closeM(true)},
220:(event,el)=>{closeM(true)},
221:(event,el)=>{A.mtPhoto(`${LGD(el,"x221_0")}`)},
222:(event,el)=>{A.regGo(`${LGD(el,"x222_0")}`)},
223:(event,el)=>{A.mtPhoto(`${LGD(el,"x223_0")}`)},
224:(event,el)=>{A.mtEdit(`${LGD(el,"x224_0")}`)},
225:(event,el)=>{A.mtWeb(`${LGD(el,"x225_0")}`)},
226:(event,el)=>{A.mtFill(`${LGD(el,"x226_0")}`)},
227:(event,el)=>{A.mtRepP(`${LGD(el,"x227_0")}`)},
228:(event,el)=>{A.mtDel(`${LGD(el,"x228_0")}`)},
229:(event,el)=>{if(event.target===el)closeM()},
230:(event,el)=>{closeM(true)},
231:(event,el)=>{A.mtPrev(true)},
232:(event,el)=>{A.mtPrev(false)},
233:(event,el)=>{UI.mtP[LGV(el,"x233_0")].ok=el.checked},
234:(event,el)=>{UI.mtP[LGV(el,"x234_0")].g=el.value},
235:(event,el)=>{A.mtSaveIn()},
236:(event,el)=>{closeM(true)},
237:(event,el)=>{if(event.target===el)closeM()},
238:(event,el)=>{closeM(true)},
239:(event,el)=>{A.wbClip()},
240:(event,el)=>{pickPhoto(420,u=>wbImg(u))},
241:(event,el)=>{UI.wb.rows[LGV(el,"x241_0")].on=el.checked},
242:(event,el)=>{UI.wb.rows[LGV(el,"x242_0")].v=el.value},
243:(event,el)=>{UI.wb.sel=UI.wb.sel===LGV(el,"x243_0")?-1:LGV(el,"x243_1");wbDraw()},
244:(event,el)=>{A.wbSave()},
245:(event,el)=>{closeM(true)},
246:(event,el)=>{if(event.target===el)closeM()},
247:(event,el)=>{closeM(true)},
248:(event,el)=>{A.idPick(1)},
249:(event,el)=>{A.idPick()},
250:(event,el)=>{A.idAtt(`${LGD(el,"x250_0")}`)},
251:(event,el)=>{UI.idr.rows[LGV(el,"x251_0")].on=el.checked},
252:(event,el)=>{UI.idr.rows[LGV(el,"x252_0")].v=el.value},
253:(event,el)=>{A.idSave()},
254:(event,el)=>{closeM(true)},
255:(event,el)=>{dlgCancel()},
256:(event,el)=>{UI.pxPick(LGV(el,"x256_0"))},
257:(event,el)=>{dlgCancel()},
258:(event,el)=>{UI.pxPick(-1)},
259:(event,el)=>{event.stopPropagation();A.pxOpen(`${LGD(el,"x259_0")}`)},
260:(event,el)=>{A.regGo(`${LGD(el,"x260_0")}`)},
261:(event,el)=>{if(event.key==='Enter')A.wlUnlock()},
262:(event,el)=>{A.wlUnlock()},
263:(event,el)=>{A.wlClose()},
264:(event,el)=>{A.wlAsset(`${LGD(el,"x264_0")}`)},
265:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x265_0")}`)},
266:(event,el)=>{A.wlGo('heirs')},
267:(event,el)=>{A.wlGo('assets')},
268:(event,el)=>{A.wlGo('conds')},
269:(event,el)=>{A.wlGo('roles')},
270:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x270_0")}`)},
271:(event,el)=>{A.wlGo('me')},
272:(event,el)=>{A.wlImport()},
273:(event,el)=>{A.wlMe()},
274:(event,el)=>{A.wlGo('heirs')},
275:(event,el)=>{A.wlHeir(`${LGD(el,"x275_0")}`)},
276:(event,el)=>{A.wlHeirRep(`${LGD(el,"x276_0")}`)},
277:(event,el)=>{A.wlAsset(`${LGD(el,"x277_0")}`)},
278:(event,el)=>{A.wlHeir()},
279:(event,el)=>{A.wlGo('heirs',`${LGD(el,"x279_0")}`)},
280:(event,el)=>{A.wlHeir(`${LGD(el,"x280_0")}`)},
281:(event,el)=>{A.wlHeirRep(`${LGD(el,"x281_0")}`)},
282:(event,el)=>{A.wlAsset()},
283:(event,el)=>{A.wlRoles()},
284:(event,el)=>{A.wlCond()},
285:(event,el)=>{A.wlCond(`${LGD(el,"x285_0")}`)},
286:(event,el)=>{A.wlDocRep()},
287:(event,el)=>{A.wlAnnex()},
288:(event,el)=>{A.wlVer()},
289:(event,el)=>{A.wlImport()},
290:(event,el)=>{A.wlVerRep(`${LGD(el,"x290_0")}`)},
291:(event,el)=>{A.wlVerBack(`${LGD(el,"x291_0")}`)},
292:(event,el)=>{A.wlVerDel(`${LGD(el,"x292_0")}`)},
293:(event,el)=>{A.wlHeirDel(`${LGD(el,"x293_0")}`)},
294:(event,el)=>{A.wlAssetDel(`${LGD(el,"x294_0")}`)},
295:(event,el)=>{A.wlCondDel(`${LGD(el,"x295_0")}`)},
296:(event,el)=>{dlgClose()},
297:(event,el)=>{A.wlHeirGo(`${LGD(el,"x297_0")}`)},
298:(event,el)=>{dlgClose()},
299:(event,el)=>{A.wlValNew()},
300:(event,el)=>{ST.wlVal=el.value;render()},
301:(event,el)=>{A.wlValRep()},
302:(event,el)=>{A.wlValNew()},
303:(event,el)=>{A.wlValEd()},
304:(event,el)=>{A.wlValDel()},
305:(event,el)=>{A.wlValSet(`${LGD(el,"x305_0")}`,el.value)},
306:(event,el)=>{A.wlValEx(`${LGD(el,"x306_0")}`,el.checked)},
307:(event,el)=>{A.wlValSet('cash',el.value)},
308:(event,el)=>{UI.wlLkO=el.open},
309:(event,el)=>{A.wlLock(`${LGD(el,"x309_0")}`,el.value)},
310:(event,el)=>{A.wlSug()},
311:(event,el)=>{A.wlSugOpen(LGV(el,"x311_0"))},
312:(event,el)=>{A.wlSugApply(LGV(el,"x312_0"))},
313:(event,el)=>{A.wlSugOpen(-1)},
314:(event,el)=>{event.stopPropagation();A.dcView(`${LGD(el,"x314_0")}`,0)},
315:(event,el)=>{event.stopPropagation();A.attAdd('docs',`${LGD(el,"x315_0")}`)},
316:(event,el)=>{A.dcView(`${LGD(el,"x316_0")}`,LGV(el,"x316_1"))},
317:(event,el)=>{A.dcView(`${LGD(el,"x317_0")}`,LGV(el,"x317_1"))},
318:(event,el)=>{A.dcAddFor(`${LGD(el,"x318_0")}`)},
319:(event,el)=>{C.docs.edit(`${LGD(el,"x319_0")}`)},
320:(event,el)=>{A.dcType(LGV(el,"x320_0"))},
321:(event,el)=>{A.dcType(-1)},
322:(event,el)=>{A.dcTg(`${LGD(el,"x322_0")}`,el)},
323:(event,el)=>{event.preventDefault();event.stopPropagation();A.dcAddFor(`${LGD(el,"x323_0")}`)},
324:(event,el)=>{A.dcTg(`${LGD(el,"x324_0")}`,el)},
325:(event,el)=>{C.docs.edit(`${LGD(el,"x325_0")}`)},
326:(event,el)=>{A.dcAll(1)},
327:(event,el)=>{A.dcAll(0)},
328:(event,el)=>{A.shImport()},
329:(event,el)=>{A.shNew()},
330:(event,el)=>{A.shPinNew(true)},
331:(event,el)=>{if(event.key==='Enter')A.shUnlock()},
332:(event,el)=>{A.shUnlock()},
333:(event,el)=>{A.shForgot()},
334:(event,el)=>{A.shEye()},
335:(event,el)=>{A.shLang()},
336:(event,el)=>{A.shScrPrint()},
337:(event,el)=>{A.shLock()},
338:(event,el)=>{A.shAdd('out')},
339:(event,el)=>{A.shAdd('in')},
340:(event,el)=>{A.shAdd('sal')},
341:(event,el)=>{A.shAdd('tr')},
342:(event,el)=>{A.shAdd('cap')},
343:(event,el)=>{ST[LGV(el,"x343_0")]=el.value;render()},
344:(event,el)=>{ST.shTab='in';ST.shYi=`${LGD(el,"x344_0")}`;ST.shCi='';render()},
345:(event,el)=>{ST.shTab='out';ST.shYo=`${LGD(el,"x345_0")}`;ST.shCo='';render()},
346:(event,el)=>{A.shRep()},
347:(event,el)=>{A.shStUp()},
348:(event,el)=>{A.shAutoLink()},
349:(event,el)=>{A.shEd(`${LGD(el,"x349_0")}`)},
350:(event,el)=>{A.shLn(`${LGD(el,"x350_0")}`)},
351:(event,el)=>{A.shEd(`${LGD(el,"x351_0")}`)},
352:(event,el)=>{if(event.key==='Enter'){ST[LGV(el,"x352_0")]=el.value;render()}},
353:(event,el)=>{ST[LGV(el,"x353_0")]=el.value;render()},
354:(event,el)=>{ST[LGV(el,"x354_0")]='';ST[LGV(el,"x354_1")]=null;ST[LGV(el,"x354_2")]='';ST[LGV(el,"x354_3")]='';ST[LGV(el,"x354_4")]='all';ST.shMore=0;render()},
355:(event,el)=>{ST[LGV(el,"x355_0")]='';ST[LGV(el,"x355_1")]=null;ST.shMore=0;render()},
356:(event,el)=>{ST[LGV(el,"x356_0")]=ST[LGV(el,"x356_1")]===`${LGD(el,"x356_2")}`?'':`${LGD(el,"x356_3")}`;ST[LGV(el,"x356_4")]=null;ST[LGV(el,"x356_5")]='';ST.shMore=0;render()},
357:(event,el)=>{ST[LGV(el,"x357_0")]=`${LGD(el,"x357_1")}`;ST[LGV(el,"x357_2")]=null;render()},
358:(event,el)=>{ST[LGV(el,"x358_0")]=null;render()},
359:(event,el)=>{ST[LGV(el,"x359_0")]=LGV(el,"x359_1");ST.shMore=0;render()},
360:(event,el)=>{ST.shMore=(ST.shMore||300)+300;render()},
361:(event,el)=>{dlgCancel();A.shDel(`${LGD(el,"x361_0")}`)},
362:(event,el)=>{ST.shCt=ST.shCt===`${LGD(el,"x362_0")}`?'':`${LGD(el,"x362_1")}`;render()},
363:(event,el)=>{A.shCont()},
364:(event,el)=>{A.shCont(`${LGD(el,"x364_0")}`)},
365:(event,el)=>{A.shCarEd(`${LGD(el,"x365_0")}`)},
366:(event,el)=>{event.stopPropagation();A.shCarPh(`${LGD(el,"x366_0")}`)},
367:(event,el)=>{if(event.key==='Enter'){ST.shQ=el.value;render()}},
368:(event,el)=>{ST.shQ=el.value;render()},
369:(event,el)=>{ST.shCs=el.value;render()},
370:(event,el)=>{ST.shQ='';ST.shCs='';ST.shMore=0;render()},
371:(event,el)=>{A.shCarEd()},
372:(event,el)=>{ST.shMore=LGV(el,"x372_0");render()},
373:(event,el)=>{A.shEmp(`${LGD(el,"x373_0")}`)},
374:(event,el)=>{A.shEmp()},
375:(event,el)=>{A.shAdd('sal')},
376:(event,el)=>{A.shPt(`${LGD(el,"x376_0")}`)},
377:(event,el)=>{A.shPt()},
378:(event,el)=>{A.shInfo()},
379:(event,el)=>{A.shPinNew()},
380:(event,el)=>{A.shImport()},
381:(event,el)=>{A.shLogo()},
382:(event,el)=>{A.shLogoDel()},
383:(event,el)=>{A.shPics()},
384:(event,el)=>{A.shExport()},
385:(event,el)=>{A.shHeldNew()},
386:(event,el)=>{A.shAccEd(`${LGD(el,"x386_0")}`)},
387:(event,el)=>{A.shAdd('set')},
388:(event,el)=>{A.shWipe()},
389:(event,el)=>{A.shAccView(`${LGD(el,"x389_0")}`)},
390:(event,el)=>{if(event.target===el)closeM(true)},
391:(event,el)=>{closeM(true)},
392:(event,el)=>{UI.shAy=el.value;A.shAccView(`${LGD(el,"x392_0")}`)},
393:(event,el)=>{A.shAccPrint(`${LGD(el,"x393_0")}`)},
394:(event,el)=>{closeM(true);A.shEd(`${LGD(el,"x394_0")}`)},
395:(event,el)=>{A.shAccView(`${LGD(el,"x395_0")}`)},
396:(event,el)=>{ST.shTab=`${LGD(el,"x396_0")}`;ST[LGV(el,"x396_1")]=`${LGD(el,"x396_2")}`;ST[LGV(el,"x396_3")]=`${LGD(el,"x396_4")}`;render();scrollTo(0,0)},
397:(event,el)=>{A.shAccView(`${LGD(el,"x397_0")}`)},
398:(event,el)=>{A.shAccView(`${LGD(el,"x398_0")}`)},
399:(event,el)=>{A.shAccView('')},
400:(event,el)=>{A.shAccView('')},
401:(event,el)=>{A.shAccView(`${LGD(el,"x401_0")}`)},
402:(event,el)=>{ST.shRa=el.value;render()},
403:(event,el)=>{ST[LGV(el,"x403_0")]=el.value;render()},
404:(event,el)=>{ST.shMemo=el.checked;render()},
405:(event,el)=>{ST.shRv=`${LGD(el,"x405_0")}`;render()},
406:(event,el)=>{A.shRepPrint()},
407:(event,el)=>{closeM(true);A.shEd(`${LGD(el,"x407_0")}`)},
408:(event,el)=>{A.shAccView(`${LGD(el,"x408_0")}`)},
409:(event,el)=>{A.shAccView(`${LGD(el,"x409_0")}`)},
410:(event,el)=>{shZin(el,`${LGD(el,"x410_0")}`)},
411:(event,el)=>{shZout()},
412:(event,el)=>{dlgCancel();A.shDel(`${LGD(el,"x412_0")}`)},
413:(event,el)=>{dlgCancel();A.shAsDel(`${LGD(el,"x413_0")}`)},
414:(event,el)=>{ST.shMemo=!ST.shMemo;render()},
415:(event,el)=>{A.shUsPrint(1)},
416:(event,el)=>{A.shUsPrint(0)},
417:(event,el)=>{A.shAccView(`${LGD(el,"x417_0")}`)},
418:(event,el)=>{A.shUs('out')},
419:(event,el)=>{A.shUs('in')},
420:(event,el)=>{A.shAdd('tr',{acc:`${LGD(el,"x420_0")}`,to:`${LGD(el,"x420_1")}`})},
421:(event,el)=>{A.shRateEd()},
422:(event,el)=>{A.shAs()},
423:(event,el)=>{A.shAs(`${LGD(el,"x423_0")}`)},
424:(event,el)=>{event.stopPropagation();A.shAsSold(`${LGD(el,"x424_0")}`)},
425:(event,el)=>{ST.shTab='cont';ST.shCt=`${LGD(el,"x425_0")}`;render();scrollTo(0,0)},
426:(event,el)=>{ST.shTab='usa';render();scrollTo(0,0)},
427:(event,el)=>{ST.shTab='usa';render();scrollTo(0,0)},
428:(event,el)=>{A.shEd(`${LGD(el,"x428_0")}`)},
429:(event,el)=>{A.shRecFix()},
430:(event,el)=>{ST.shDm=`${LGD(el,"x430_0")}`;ST.shMore=0;render()},
431:(event,el)=>{A.shImport()},
432:(event,el)=>{LGRUN(LGD(el,"x432_0"))},
433:(event,el)=>{A.shDayM(`${LGD(el,"x433_0")}`)},
434:(event,el)=>{A.shDayAdd('s')},
435:(event,el)=>{A.shDayAdd('e')},
436:(event,el)=>{A.shDayY('')},
437:(event,el)=>{A.shDayY(`${LGD(el,"x437_0")}`)},
438:(event,el)=>{A.shDayStep(1)},
439:(event,el)=>{A.shDayGo('')},
440:(event,el)=>{A.shDayStep(-1)},
441:(event,el)=>{A.shDayGo(el.value)},
442:(event,el)=>{ST.shDk2=`${LGD(el,"x442_0")}`;render()},
443:(event,el)=>{ST.shDc=el.value;render()},
444:(event,el)=>{if(event.key==='Enter'){ST.shDq=el.value;render()}},
445:(event,el)=>{ST.shDq=el.value;render()},
446:(event,el)=>{ST.shDk2='';ST.shDc='';ST.shDq='';ST.shMore=0;render()},
447:(event,el)=>{A.shImport()},
448:(event,el)=>{ST.shMore=LGV(el,"x448_0");render()},
449:(event,el)=>{A.shDayDel(LGV(el,"x449_0"))},
450:(event,el)=>{UI.hcmp.C.rows[LGV(el,"x450_0")].on=el.checked;hcmpN()},
451:(event,el)=>{UI.hcmp.C.rows[LGV(el,"x451_0")].d[LGV(el,"x451_1")].on=el.checked;hcmpN()},
452:(event,el)=>{dlgCancel()},
453:(event,el)=>{A.herCmpDo()},
454:(event,el)=>{dlgClose();A.repHer('cmp')},
455:(event,el)=>{A.herRefLoad()},
456:(event,el)=>{dlgCancel()},
457:(event,el)=>{A.herLand(`${LGD(el,"x457_0")}`)},
458:(event,el)=>{A.herLand(`${LGD(el,"x458_0")}`)},
459:(event,el)=>{ST.herP=`${LGD(el,"x459_0")}`;ST.herBy='land';render()},
460:(event,el)=>{ST.herP=`${LGD(el,"x460_0")}`;A.repHer('people')},
461:(event,el)=>{ST.herBy='land';render()},
462:(event,el)=>{ST.herBy='person';render()},
463:(event,el)=>{A.herCmpGo()},
464:(event,el)=>{A.herRefLoad()},
465:(event,el)=>{A.herCmpGo()},
466:(event,el)=>{A.repHer('people')},
467:(event,el)=>{dlgCancel()},
468:(event,el)=>{A.hlUnlock()},
469:(event,el)=>{A.herAtt('herLand',`${LGD(el,"x469_0")}`,`${LGD(el,"x469_1")}`)},
470:(event,el)=>{A.herDel('lands',`${LGD(el,"x470_0")}`)},
471:(event,el)=>{dlgCancel()},
472:(event,el)=>{UI.hl.v['x'+LGV(el,"x472_0")]=`${LGD(el,"x472_1")}`;if(!HL_TO[`${LGD(el,"x472_2")}`]){UI.hl.v['t'+LGV(el,"x472_3")]='';UI.hl.v['w'+LGV(el,"x472_4")]=''}herLandSt()},
473:(event,el)=>{UI.hl.v['t'+LGV(el,"x473_0")]=el.value;herLandPrev()},
474:(event,el)=>{herLandSt()},
475:(event,el)=>{A.hlAddTo(LGV(el,"x475_0"),el.value)},
476:(event,el)=>{UI.hl.v['w'+LGV(el,"x476_0")]=el.value},
477:(event,el)=>{UI.hl.v['d'+LGV(el,"x477_0")]=el.value},
478:(event,el)=>{A.herExtra(`${LGD(el,"x478_0")}`)},
479:(event,el)=>{A.herLand(`${LGD(el,"x479_0")}`)},
480:(event,el)=>{event.stopPropagation();A.herExtraFor(`${LGD(el,"x480_0")}`)},
481:(event,el)=>{A.herOrder()},
482:(event,el)=>{A.herRename()},
483:(event,el)=>{A.herExtra()},
484:(event,el)=>{A.herTblPrint()},
485:(event,el)=>{A.herDel('extra',`${LGD(el,"x485_0")}`)},
486:(event,el)=>{A.dmFile(el)},
487:(event,el)=>{A.dmDel(el)},
488:(event,el)=>{dlgCancel()},
489:(event,el)=>{A.dmHave()},
490:(event,el)=>{A.dmAddRow()},
491:(event,el)=>{A.dmSave()},
492:(event,el)=>{dlgCancel()},
493:(event,el)=>{A.dmOpen()},
494:(event,el)=>{A.repWa()},
495:(event,el)=>{A.repMail()},
496:(event,el)=>{A.cxEditRow(`${LGD(el,"x496_0")}`,`${LGD(el,"x496_1")}`)},
497:(event,el)=>{A.cxDelRow(`${LGD(el,"x497_0")}`,`${LGD(el,"x497_1")}`)},
498:(event,el)=>{A.cxAdd(`${LGD(el,"x498_0")}`)},
499:(event,el)=>{A.cxShares(`${LGD(el,"x499_0")}`)},
500:(event,el)=>{A.repCx(`${LGD(el,"x500_0")}`)},
501:(event,el)=>{A.cxDel(`${LGD(el,"x501_0")}`)},
502:(event,el)=>{A.sgTgl()},
503:(event,el)=>{el.closest('tr').remove()},
504:(event,el)=>{dlgCancel()},
505:(event,el)=>{$('#mtbb').insertAdjacentHTML('beforeend',mtbRow())},
506:(event,el)=>{A.mtbDup()},
507:(event,el)=>{A.mtbSave()},
508:(event,el)=>{dlgCancel()},
509:(event,el)=>{A.attView(`${LGD(el,"x509_0")}`)},
510:(event,el)=>{A.attView(`${LGD(el,"x510_0")}`)},
511:(event,el)=>{A.selPage()},
512:(event,el)=>{A.selClear()},
513:(event,el)=>{A.bulkDel()},
514:(event,el)=>{A.cxNew()},
515:(event,el)=>{A.cxImport()}};
/* أزرار إضافة وتعديل وحذف واسم الشخص (data-a) */
A.dact=(a,t,id,b)=>{if((a==='edit'||a==='del')&&b.closest('.drawer'))closeM(true);
  if(a==='person'){closeM(true);dlgCancel();ST.person=id;if(location.hash!=='#/people/all/old')location.hash='#/people/all/old';else render();return}
  if(a==='del')return A.del(t,id);if(!C[t]||!C[t][a])return toast('هاي بتتعدّل من «☰ القائمة» فوق.');a==='edit'?C[t].edit(id):C[t].add()};
/* حصص شخص من القسمة، بيانات بس (myland.js) */
const herNames=()=>herOrder();
const herMine=n=>{const L=HER().lands.slice().sort((a,b)=>(a.no||0)-(b.no||0));
  const T_=herTblRows(n,true),O=herPRows(n,L,true).own;
  return T_.map(r=>{const o=r.ex?null:O.find(x=>x.l===r.land);return {id:r.ex?'x-'+r.ex.id:r.land.id,no:r.no||'',loc:r.ex?r.loc:r.land.loc||'',fr:o?herFrW(o.k,o.N):'',k:o?o.k:1,N:o?o.N:1,area:r.area||0,olive:r.olive||0,tot:o?+r.land.area||0:0,buy:o?o.from.filter(y=>y.st==='bought').reduce((a,y)=>a+(y.f??1),0):0,oth:r.oth.filter(Boolean),notes:o?[...o.from.map(y=>({swap:'🔄 تبديل مع ',bought:'🛒 شراء من ',ceded:'🤝 تنازل من '}[y.st]||'')+(y.n||'')),...(o.mort?['🔒 مرهونة']:[]),...o.use.map(y=>'🌿 انتفاع لـ '+(y.to||'؟'))]:[]}})};
export {LGT,herMine,herNames};
