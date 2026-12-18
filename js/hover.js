/* مرّر الماوس على أي صورة أو وثيقة بأي شاشة: بتطلع كبيرة جنبها. الصغيرة بتطلع فوراً، وبعدها الأصلية الواضحة.
   ما بيطلب كتابة ولا بيطلّع رسائل: إذا الملف الأصلي مش موجود بيضل على المصغّرة */
import * as data from './data.js';
import {fileField} from './attach.js';
let Z=null,on=null,tm=0,no=0;
const hide=()=>{clearTimeout(tm);no++;on=null;if(Z){if(Z.matches(':popover-open'))Z.hidePopover();Z.hidden=true;Z.innerHTML=''}};
function place(b,pdf){
  const W=Math.min(pdf?560:440,innerWidth*.6),H=Math.min(pdf?640:440,innerHeight-16),rt=innerWidth-b.right,x=rt>=W+16?b.right+8:b.left>=W+16?b.left-W-8:rt>b.left?innerWidth-W-8:8;
  Object.assign(Z.style,{width:W+'px',height:H+'px',left:x+'px',top:Math.max(8,Math.min(innerHeight-H-8,b.top+b.height/2-H/2))+'px'});
}
function put(el,tag,src,cls){
  if(!Z){Z=document.createElement('div');Z.id='zoom';Z.popover='manual';Z.setAttribute('aria-hidden','true');document.body.append(Z)}
  const n=document.createElement(tag);if(tag==='img'){n.alt='';n.className=cls||''}else n.tabIndex=-1;n.src=src;Z.replaceChildren(n);Z.hidden=false;if(!Z.matches(':popover-open'))Z.showPopover();place(el.getBoundingClientRect(),tag==='iframe');
}
/* شو تحت الماوس: العنصر، المصغّرة إذا في، والملف الأصلي */
const PICK='img,[data-pv],[data-act=aSee],.attchip,.attrow,[data-act=fileView],[data-fa=view]';
async function what(e){
  if(!e||e.closest('#viewer,#zoom,[data-lg-mouseenter]'))return null;
  if(e.matches('[data-act=aSee]')){const v=e.dataset.v,i=v.indexOf('/'),k=v.slice(0,i);return {el:e,file:data.get(k,v.slice(i+1))?.[fileField(k)]?.[0]}}
  const box=e.closest('.attchip,.attrow');
  if(box){const {S}=await import('./lg_shim.js'),im=e.matches('img')?e:box.querySelector('img'),src=im?.getAttribute('src'),D=Object.values(box.dataset),a=(S.atts||[]).find(a=>src&&a.thumb===src&&D.some(d=>d===a.id||d===a.rid))||(S.atts||[]).find(a=>D.includes(a.id)||(D.includes(a.rid)&&D.includes(a.t)));
    return {el:im||box,src,file:a&&S.lgf?.[a.path],type:a?.type}}
  const p=e.matches('img,[data-pv]')?e:e.querySelector('img,[data-pv]');if(!p)return null;
  if(p.dataset.pv){const [i,g,t,x]=p.dataset.pv.split('|');return {el:p,file:{i,g,t,e:x}}}
  const b=p.getBoundingClientRect();if(Math.max(b.width,b.height)>=300||!p.getAttribute('src')&&!p.dataset.th)return null;
  return {el:p,src:p.getAttribute('src'),cls:p.className,file:p.dataset.th?{i:p.dataset.th,g:p.dataset.g,t:'image'}:null};
}
document.addEventListener('mouseover',async ev=>{
  if(!matchMedia('(hover:hover)').matches)return;const e=ev.target.closest?.(PICK);if(e&&e===on)return;if(!e){if(on)hide();return}
  hide();on=e;const my=no;let w;try{w=await what(e)}catch{}if(my!==no||!w)return;
  const r=/\br[1-3]\b/.exec(w.cls||'')?.[0]||(w.file?.r?'r'+w.file.r:'');if(w.src)put(w.el,'img',w.src,r);
  const f=w.file,X=data.files();if(!f||!X)return;
  tm=setTimeout(async()=>{try{
    let u,pdf=f.t==='pdf'||/pdf/.test(w.type||'');const img=f.t==='image'||/^image\//.test(w.type||'');if(!img&&!pdf||pdf&&!navigator.pdfViewerEnabled)return;
    u=pdf&&f.t!=='pdf'?URL.createObjectURL(new Blob([await X.blob(f)],{type:'application/pdf'})):await X.url(f);
    if(my===no&&e.isConnected)put(w.el,pdf?'iframe':'img',pdf?u+'#toolbar=0&navpanes=0':u,r);
  }catch{}},w.src?200:350);
});
for(const n of ['scroll','pointerdown','keydown','hashchange','blur'])addEventListener(n,hide,{passive:true,capture:n==='scroll'});
document.addEventListener('mouseleave',hide);
