/* مكوّن المرفقات الوحيد لكل الشاشات: المصغّرات + شاشة التكبير */
import * as data from './data.js';
import {turned} from './files.js';
import {t} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,toast,actions} from './ui.js';
export const sizeText=n=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB';
const name=x=>x.n||t(x.t==='image'?'photo':'file1'),icon=x=>x.t==='pdf'?'📕':'📄';
const pic=x=>x.t==='image'?`<img alt="" data-th="${esc(x.i)}" data-g="${esc(x.g)}" class="r${x.r||0}" ${data.files()?.urls.get(x.i+'.t')?.now?`src="${data.files().urls.get(x.i+'.t').now}"`:''}>`:`<span class="fi" data-pv="${esc([x.i,x.g,x.t,x.e].join('|'))}">${icon(x)}<small>${esc(x.e.toUpperCase())}</small></span>`;
/* للعرض: v = نوع/رقم/حقل */
export const gallery=(L,v)=>`<ul class="gal">${L.map((x,i)=>`<li><button class="pic" data-act="fileView" data-v="${v}/${i}" aria-label="${esc(t('openX',{x:name(x)}))}">${pic(x)}</button>${x.n?`<span class="cap" dir="auto">${esc(x.n)}</span>`:''}</li>`).join('')}</ul>`;
/* للإدخال */
export const tiles=(L,f)=>L.map((x,i)=>`<li data-fid="${esc(x.i)}" draggable="true"><button type="button" class="pic" data-fa="view" aria-label="${esc(t('openX',{x:name(x)}))}">${pic(x)}</button><input data-ft value="${esc(x.n)}" placeholder="${esc(t('fileTitle'))}" aria-label="${esc(t('fileTitle'))}" dir="auto" maxlength="120" autocomplete="off"><div class="fops"><button type="button" data-fa="prev" aria-label="${esc(t('moveBefore'))}" title="${esc(t('moveBefore'))}" ${i?'':'disabled'}><span class="bk" aria-hidden="true"></span></button>${x.t==='image'?`<button type="button" data-fa="turn" aria-label="${esc(t('turn'))}" title="${esc(t('turn'))}">⟳</button>`:''}<button type="button" data-fa="del" aria-label="${esc(t('del'))}" title="${esc(t('del'))}">🗑</button><button type="button" data-fa="next" aria-label="${esc(t('moveAfter'))}" title="${esc(t('moveAfter'))}" ${i<L.length-1?'':'disabled'}><span class="go" aria-hidden="true"></span></button></div></li>`).join('');
export const filesField=(id,f,v)=>`<div class="files ${f.one?'one':''}" id="${id}" role="group" aria-labelledby="${id}_n"><ul class="gal ed" id="${id}_g">${tiles(v)}</ul><p class="fprog" id="${id}_p" role="status"></p><div class="row start"><label class="btn">📎 ${t('fromDevice')}<input type="file" ${f.one?'accept="image/*"':'multiple'} class="vh" data-pick></label><label class="btn cam">📷 ${t('camera')}<input type="file" accept="image/*" capture="environment" class="vh" data-pick></label><button type="button" class="btn" data-fa="paste">📋 ${t('paste')}</button>${f.one||/photo|logo|pic/.test(id)?`<button type="button" class="btn" data-fa="net" title="${esc(t('netHint'))}">🌐 ${t('fromNet')}</button>`:''}</div>${f.one||/photo|logo|pic/.test(id)?`<p class="note">🌐 ${t('netHint')}</p>`:''}${f.one?'':`<p class="note dropnote">${t('dropHint')}</p>`}</div>`;
export function paintThumbs(){
  for(const i of document.querySelectorAll('img[data-th]:not([src])')){const X=data.files();if(!X)return;X.url({i:i.dataset.th,g:i.dataset.g,t:'image'},true).then(u=>{i.src=u},e=>{if(!i.isConnected)return;const s=document.createElement('span');s.className='fi';s.textContent='🖼';s.title=t(why(e));i.replaceWith(s)})}
}
const why=e=>e?.kind==='missing'?'fileMissing':e?.kind==='offline'?'needNet':e?.kind==='auth'?'fileNotHere':'fileFail';
export function paintUp(){const X=data.files(),n=X?.left||0;for(const e of document.querySelectorAll('[data-fup]'))e.innerHTML=!n?'':X.busy?`<progress max="${X.total}" value="${X.total-n}"></progress> ${t('uploading',{a:X.total-n+1,n:X.total})}`:t('filesWait',{n})}

/* ---- شاشة التكبير ---- */
let O=null;
const D=()=>$('#viewer'),pts=new Map();
export const isViewing=()=>!!D()?.open;
export function closeViewer(){if(D().open)D().close()}
export function openViewer(L,i=0){
  const d=D();O={L,i,z:1,x:0,y:0};d.setAttribute('aria-label',t('viewer'));
  d.innerHTML=`<div class="vtop"><b id="vname" dir="auto"></b><span id="vnum" dir="ltr"></span><button class="ib" data-act="vClose" aria-label="${esc(t('close'))}">✕</button></div><div id="stage"></div><div class="vbar">${L.length>1?`<button class="ib" data-act="vPrev" aria-label="${esc(t('prevFile'))}"><span class="bk"></span></button>`:''}<button class="ib zm" data-act="vOut" aria-label="${esc(t('zoomOut'))}">－</button><button class="ib zm" data-act="vIn" aria-label="${esc(t('zoomIn'))}">＋</button><button class="ib zm" data-act="vTurn" aria-label="${esc(t('turn'))}">⟳</button><a class="ib" id="vtab" target="_blank" rel="noopener" hidden aria-label="${esc(t('openTab'))}" title="${esc(t('openTab'))}">↗</a><button class="ib" data-act="vSave" aria-label="${esc(t('download'))}" title="${esc(t('download'))}">⬇</button>${L.length>1?`<button class="ib" data-act="vNext" aria-label="${esc(t('nextFile'))}"><span class="go"></span></button>`:''}</div>`;
  d.showModal();show();
}
const cur=()=>O.L[O.i];
async function show(){
  const o=O,x=cur(),st=$('#stage');Object.assign(O,{z:1,x:0,y:0,r:x.r||0});$('#vname').textContent=name(x);$('#vnum').textContent=`${O.i+1} / ${O.L.length} · ${sizeText(x.s)}`;
  st.innerHTML=`<p>${t('wait')}</p>`;const tab=$('#vtab'),zm=v=>{for(const b of D().querySelectorAll('.zm'))b.hidden=!v};zm(x.t==='image');tab.hidden=true;
  let u;try{u=await data.files().url(x)}catch(e){if(O===o&&cur()===x)st.innerHTML=`<p>${t(why(e))}</p>`;return}
  if(O!==o||cur()!==x||!D().open)return;
  const mime=data.files().kinds.get(x.i)?.mime||'',pdf=x.t==='pdf'||mime==='application/pdf',img=x.t==='image'||/^image\/(?!hei)/.test(mime);zm(img);
  if(pdf||img){tab.href=u;tab.hidden=false}
  const plain=()=>{zm(false);st.innerHTML=`<div class="vfile"><span>${icon(x)}</span><p>${t(/^hei[cf]$/.test(x.e)?'heicNote':'noPreview')}</p><button class="btn p" data-act="vSave">⬇ ${t('download')}</button></div>`};
  if(pdf){
    if(navigator.pdfViewerEnabled&&matchMedia('(pointer:fine)').matches){st.innerHTML='';const f=document.createElement('iframe');f.title=name(x);f.src=u;st.append(f)}
    else st.innerHTML=`<div class="vfile"><span>📕</span><a class="btn p" href="${u}" target="_blank" rel="noopener">${t('openPdf')}</a><button class="btn" data-act="vSave">⬇ ${t('download')}</button></div>`;
  }else if(/^(audio|video)\//.test(mime)){st.innerHTML='';const p=document.createElement(mime.startsWith('audio')?'audio':'video');p.controls=true;p.src=u;p.onerror=()=>{if(O===o&&cur()===x)plain()};st.append(p)}
  else if(img||/^hei[cf]$/.test(x.e)){const i=new Image();i.alt=name(x);i.draggable=false;i.onload=apply;i.onerror=()=>{if(O===o&&cur()===x)plain()};st.innerHTML='';st.append(i);i.src=u}
  else plain();
}
function apply(){
  const i=$('#stage img'),s=$('#stage');if(!i||!O)return;const W=s.clientWidth,H=s.clientHeight,odd=O.r%2;
  i.style.maxWidth=(odd?H:W)+'px';i.style.maxHeight=(odd?W:H)+'px';
  const w=(odd?i.offsetHeight:i.offsetWidth)*O.z,h=(odd?i.offsetWidth:i.offsetHeight)*O.z,mx=Math.max(0,(w-W)/2),my=Math.max(0,(h-H)/2);
  O.x=Math.max(-mx,Math.min(mx,O.x));O.y=Math.max(-my,Math.min(my,O.y));
  i.style.transform=`translate(${O.x}px,${O.y}px) scale(${O.z}) rotate(${O.r*90}deg)`;s.classList.toggle('big',O.z>1);
}
/* التكبير حوالين نقطة الماوس أو الأصابع */
function zoom(z,cx,cy){
  const b=$('#stage')?.getBoundingClientRect();if(!b||!$('#stage img'))return;z=Math.max(1,Math.min(8,z));
  const px=(cx??b.left+b.width/2)-b.left-b.width/2,py=(cy??b.top+b.height/2)-b.top-b.height/2,k=z/O.z;O.x=px-(px-O.x)*k;O.y=py-(py-O.y)*k;O.z=z;apply();
}
const step=d=>{if(O.L.length<2)return;O.i=(O.i+d+O.L.length)%O.L.length;show()};
actions.vClose=closeViewer;actions.vNext=()=>step(1);actions.vPrev=()=>step(-1);actions.vIn=()=>zoom(O.z*1.5);actions.vOut=()=>zoom(O.z/1.5);actions.vTurn=()=>{O.r=(O.r+1)%4;O.x=O.y=0;apply()};
actions.vSave=async()=>{
  const x=cur(),r=O.r;try{
    let u=await data.files().url(x),own=false;if(x.t==='image'&&r){u=URL.createObjectURL(await turned(await data.files().blob(x),r));own=true}
    const a=document.createElement('a');a.href=u;a.download=(name(x).replace(/[\\/:*?"<>|]/g,' ').trim()||'file')+'.'+(x.e==='bin'?data.files().kinds.get(x.i)?.ext||x.e:x.e);a.click();if(own)setTimeout(()=>URL.revokeObjectURL(u),20000);
  }catch(e){console.warn('files:',e?.message);toast(t(why(e)))}
};
actions.fileView=v=>{const [k,id,f,i]=v.split('/'),L=data.get(k,id)?.[f];if(L?.[i])openViewer(L,+i)};
/* تضارب المرفقات: بينضمّوا بدل ما يضيع واحد */
export const join=heads=>{const M=new Map();for(const h of heads)for(const x of h.v||[])if(!M.has(x.i))M.set(x.i,x);return [...M.values()]};
export function startViewer(){
  const d=D();let g=null;
  d.addEventListener('close',()=>{O=null;pts.clear();d.innerHTML=''});
  addEventListener('resize',()=>{if(O)apply()});
  d.addEventListener('wheel',e=>{if(!e.target.closest('#stage')||!$('#stage img'))return;e.preventDefault();zoom(O.z*Math.exp(-e.deltaY*(e.deltaMode?.05:.0018)),e.clientX,e.clientY)},{passive:false});
  d.addEventListener('dblclick',e=>{if(e.target.closest('#stage'))zoom(O.z>1?1:2.5,e.clientX,e.clientY)});
  d.addEventListener('keydown',e=>{
    const on=prefs.lang==='ar'?'ArrowLeft':'ArrowRight',back=prefs.lang==='ar'?'ArrowRight':'ArrowLeft';
    if(e.key===on)step(1);else if(e.key===back)step(-1);else if(e.key==='+'||e.key==='=')zoom(O.z*1.5);else if(e.key==='-')zoom(O.z/1.5);else return;e.preventDefault();
  });
  const two=()=>{const [a,b]=[...pts.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  d.addEventListener('pointerdown',e=>{if(!e.target.closest('#stage')||!$('#stage img'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});e.target.closest('#stage').setPointerCapture(e.pointerId);g=pts.size===2?{...two(),z:O.z,pinch:true}:{sx:e.clientX,sy:e.clientY,pinch:g?.pinch&&pts.size>1}});
  d.addEventListener('pointermove',e=>{
    const p=pts.get(e.pointerId);if(!p||!O)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&g?.pinch){const n=two();O.x+=n.x-g.x;O.y+=n.y-g.y;g.x=n.x;g.y=n.y;zoom(g.z*n.d/g.d,n.x,n.y)}else if(O.z>1){O.x+=dx;O.y+=dy;apply()}
  });
  const up=e=>{if(!pts.delete(e.pointerId)||!O)return;if(!pts.size){if(!g?.pinch&&O.z===1&&e.type==='pointerup'){const dx=e.clientX-g.sx,dy=e.clientY-g.sy;if(Math.abs(dx)>60&&Math.abs(dx)>1.5*Math.abs(dy))step((dx<0)===(prefs.lang!=='ar')?1:-1)}g=null}};
  d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
}
