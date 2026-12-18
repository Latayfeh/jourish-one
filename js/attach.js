/* مرفقات أي سجل من غير ما تفتح التعديل: رفع، عرض، تسمية، حذف. نفس الأزرار جنب كل سطر بكل القوائم */
import {KINDS,fieldsOf} from './kinds.js';
import * as data from './data.js';
import {titleOf} from './fields.js';
import {tiles,openViewer,paintThumbs} from './viewer.js';
import {prefs} from './prefs.js';
import {$,esc,actions,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,FF={};
/* خانة الملفات للنوع: files، وإلا صور السيارة */
export const fileField=k=>k in FF?FF[k]:FF[k]=(()=>{const F=KINDS[k].sections?fieldsOf(k):{};return F.files?.t==='files'&&k!=='lgcy'?'files':k==='scar'||k==='scont'?'photo':''})();
const cut=v=>{const i=v.indexOf('/');return [v.slice(0,i),v.slice(i+1)]};
export function clip(k,r){
  const f=fileField(k);if(!f||r._arc)return '';const n=r[f]?.length||0,v=esc(k+'/'+r.id);
  return `${n?`<button class="ib att has" data-act="aSee" data-v="${v}" title="${esc(T('عرض المرفقات','View files'))}" aria-label="${esc(T('عرض المرفقات','View files'))} (${n})">👁<small>${n}</small></button>`:''}<button class="ib att" data-act="aMenu" data-v="${v}" title="${esc(T('المرفقات: ارفع، عدّل، احذف','Files: add, edit, delete'))}" aria-label="${esc(T('المرفقات','Files'))}">📎</button>`;
}
const cur=(k,id)=>data.get(k,id)?.[fileField(k)]||[];
let M=null;
actions.aSee=v=>{const [k,id]=cut(v),L=cur(k,id);if(L.length)openViewer(L,0)};
export function menu(){
  if(!M)return;const {k,id}=M,d=$('#dlg'),L=cur(k,id),r=data.get(k,id);d.className='edit attd';d.setAttribute('aria-label',T('المرفقات','Files'));
  d.innerHTML=`<div class="dh"><b>📎 ${esc(titleOf(k,r))}</b><button class="ib" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><div class="attb">
   <div class="row start"><label class="btn p">⬆ ${T('ارفع ملف أو صورة','Upload')}<input type="file" multiple class="vh" data-change="aUp"></label><label class="btn cam">📷 ${T('صوّر','Camera')}<input type="file" accept="image/*" capture="environment" class="vh" data-change="aUp"></label></div>
   <p class="fprog" id="attp" role="status"></p>${L.length?`<ul class="gal ed">${tiles(L)}</ul>`:`<p class="none">${T('ما في مرفقات لسا. ارفع صورة أو PDF.','No files yet.')}</p>`}</div>`;
  if(!d.open)d.showModal();paintThumbs();
}
actions.aMenu=v=>{const [k,id]=cut(v);M={k,id};menu()};
export async function addTo(k,id,list){
  const f=fileField(k),bad=[];let n=0;navigator.storage?.persist?.();
  for(const x of list){const p=$('#attp');if(p)p.textContent=T(`عم بجهّز ${n+1} من ${list.length}…`,`Preparing ${n+1} of ${list.length}…`);
    try{const it=await data.addFile(k,x);await data.save(k,id,{[f]:[...cur(k,id),it]});n++}catch(e){console.warn('att',e?.message);bad.push(x.name||'?')}}
  return {n,bad};
}
changes.aUp=async i=>{if(!M)return;const m=M,L=[...i.files];i.value='';if(!L.length)return;const {n,bad}=await addTo(m.k,m.id,L);if($('#dlg').open&&M===m)menu();toast(bad.length?T('ما زبط: ','Failed: ')+bad.join('، '):T(`✓ انرفع ${n}`,`✓ Added ${n}`))};
const upd=async L=>{const m=M;await data.save(m.k,m.id,{[fileField(m.k)]:L});if(M===m&&$('#dlg').open)menu()};
document.addEventListener('click',async e=>{
  const b=e.target.closest?.('#dlg.attd [data-fa]');if(!b||!M)return;const op=b.dataset.fa,{k,id}=M,L=[...cur(k,id)],i=L.findIndex(x=>x.i===b.closest('[data-fid]')?.dataset.fid);if(i<0)return;
  if(op==='view')return openViewer(L,i);
  if(op==='turn')L[i]={...L[i],r:((L[i].r||0)+1)%4};
  else if(op==='del'){const m=M,[x]=L.splice(i,1);await upd(L);return toast(T('انحذف المرفق','File removed'),{label:T('تراجع','Undo'),fn:async()=>{const N=[...cur(k,id)];N.splice(i,0,x);await data.save(k,id,{[fileField(k)]:N});if(M===m&&$('#dlg').open)menu()}})}
  else{const j=op==='next'?i+1:i-1;if(!L[j])return;[L[i],L[j]]=[L[j],L[i]]}
  await upd(L);
});
document.addEventListener('change',async e=>{const i=e.target;if(!i.matches?.('#dlg.attd [data-ft]')||!M)return;const L=[...cur(M.k,M.id)],x=L.findIndex(y=>y.i===i.closest('[data-fid]').dataset.fid);if(x<0)return;L[x]={...L[x],n:i.value.trim()};await upd(L)});
