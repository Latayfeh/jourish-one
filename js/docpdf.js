/* كل وثائق شخص بملف PDF واحد: الصور وصفحات ملفات الـPDF، كل وحدة بصفحة A4، وقبلهم صفحة فهرس.
   الملف بينعمل على الجهاز، وما بينبعت لحدا إلا إذا المستخدم كبس «شارك» */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,dn} from './fields.js';
import {loadPdf} from './matpdf.js';
import {pick,t} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,actions,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,W=1240,H=1754,A4=[595.28,841.89];
const type=v=>pick(fieldsOf('doc').type.o.find(o=>o[0]===v)?.[1]||['وثيقة','Document']);
export const docsOf=pid=>{const p=data.get('person',pid),L=data.list('doc').filter(d=>!d._del&&!d._arc&&d.person===pid&&d.files?.length).map(d=>({id:d.id,n:[type(d.type),d.country?dn('region',d.country):''].filter(Boolean).join(' · '),exp:d.exp||'',files:d.files}));
  if(p?.files?.length)L.push({id:'own',n:T('ملفات من صفحته','Files on their page'),exp:'',files:p.files});return L};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);return [c,x]};
const jpg=async c=>{const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!b)throw new Error('canvas');const o={w:c.width,h:c.height,b:new Uint8Array(await b.arrayBuffer())};c.width=c.height=0;return o};
async function image(b,r=0){const m=await createImageBitmap(b),k=Math.min(1,1800/Math.max(m.width,m.height)),w=Math.round(m.width*k),h=Math.round(m.height*k),[c,x]=cv(r%2?h:w,r%2?w:h);x.translate(c.width/2,c.height/2);x.rotate(r*Math.PI/2);x.drawImage(m,-w/2,-h/2,w,h);m.close();return jpg(c)}
async function pdfPages(b){const L=await loadPdf(),d=await L.getDocument({data:await b.arrayBuffer(),isEvalSupported:false}).promise,O=[];for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),v0=p.getViewport({scale:1}),v=p.getViewport({scale:Math.min(3,1700/Math.max(v0.width,v0.height))}),[c,x]=cv(Math.round(v.width),Math.round(v.height));await p.render({canvasContext:x,viewport:v}).promise;O.push(await jpg(c))}d.destroy?.();return O}
function cover(name,L){const [c,x]=cv(W,H),ar=prefs.lang!=='en',R=ar?W-110:110,E=ar?110:W-110;x.direction=ar?'rtl':'ltr';x.fillStyle='#6b1a2f';x.fillRect(0,0,W,18);const put=(s,X,y,f,al)=>{x.font=f;x.textAlign=al;x.fillText(s,X,y,W-240)},st=ar?'right':'left',en=ar?'left':'right';
  put(T('وثائق','Documents of'),R,150,'34px sans-serif',st);x.fillStyle='#111';put(name,R,215,'bold 54px sans-serif',st);x.fillStyle='#555';put(dateText(today()),R,270,'28px sans-serif',st);
  let y=370;for(const d of L.slice(0,24)){x.fillStyle='#111';x.font='bold 30px sans-serif';x.textAlign=st;x.fillText(d.n,R,y,W-420);x.fillStyle='#555';put(T('صفحة ','Page ')+d.at,E,y,'28px sans-serif',en);if(d.exp)put(T('بتنتهي ','Expires ')+dateText(d.exp),R,y+36,'24px sans-serif',st);x.fillStyle='#ddd';x.fillRect(110,y+(d.exp?52:20),W-220,2);y+=d.exp?100:62}return jpg(c)}
/* كاتب PDF صغير: كل صفحة صورة JPEG */
export function build(P){const te=new TextEncoder(),out=[],at=[];let n=0;const w=b=>{const u=typeof b==='string'?te.encode(b):b;out.push(u);n+=u.length},ob=(i,f)=>{at[i]=n;w(i+' 0 obj\n');f();w('\nendobj\n')};
  w('%PDF-1.4\n');ob(1,()=>w('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>w(`<</Type/Pages/Count ${P.length}/Kids[${P.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
  P.forEach((p,i)=>{const k=3+i*3,[pw,ph]=p.w>p.h?[A4[1],A4[0]]:A4,m=p.full?0:24,s=Math.min((pw-2*m)/p.w,(ph-2*m)/p.h),iw=p.w*s,ih=p.h*s,c=`q ${iw.toFixed(2)} 0 0 ${ih.toFixed(2)} ${((pw-iw)/2).toFixed(2)} ${((ph-ih)/2).toFixed(2)} cm /I Do Q`;
    ob(k,()=>w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${k+2} 0 R>>>>/Contents ${k+1} 0 R>>`));ob(k+1,()=>w(`<</Length ${c.length}>>stream\n${c}\nendstream`));
    ob(k+2,()=>{w(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.b.length}>>stream\n`);w(p.b);w('\nendstream')})});
  const x=n,N=3+P.length*3;w(`xref\n0 ${N}\n0000000000 65535 f \n`);for(let i=1;i<N;i++)w(String(at[i]).padStart(10,'0')+' 00000 n \n');w(`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
/* ← {blob, pages, bad:[اسم الملف]} */
export async function merge(name,L,say=()=>{}){const P=[],bad=[],X=[],N=L.reduce((n,d)=>n+d.files.length,0);let k=0;
  for(const d of L){const at=P.length+2;for(const f of d.files){say(++k,N);try{const b=await data.files().blob(f);if(b.type==='application/pdf')P.push(...await pdfPages(b));else if(/^image\//.test(b.type))P.push(await image(b,f.r||0));else throw new Error('type')}catch(e){console.warn('docpdf',e?.name);bad.push(d.n+(f.n?' – '+f.n:''))}}if(P.length+2>at)X.push({...d,at})}
  if(!P.length)return {blob:null,pages:0,bad};const c=await cover(name,X);c.full=1;return {blob:build([c,...P]),pages:P.length+1,bad}}
let D=null;
actions.dpOpen=pid=>{const p=data.get('person',pid),L=docsOf(pid);if(!p)return;if(!L.length)return toast(T('ما في وثائق عليها ملفات لهالشخص.','No documents with files for this person.'));D={pid,name:titleOf('person',p),L};const d=$('#dlg'),h=T('ملف واحد لوثائق ','One file: documents of ')+D.name,now=today();d.className='edit';d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>📄 ${esc(h)}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><form data-form="dpMake" novalidate><p class="mut">${T('علّم اللي بدك ياه بالملف. المنتهية مش معلّمة.','Tick what goes in the file. Expired ones are not ticked.')}</p>${L.map((x,i)=>`<label class="pfr"><input type="checkbox" name="dp" value="${i}" ${x.exp&&x.exp<now?'':'checked'}><span><b>${esc(x.n)}</b><small class="${x.exp&&x.exp<now?'late':'mut'}">${[x.exp?(x.exp<now?T('منتهية ','Expired '):T('بتنتهي ','Expires '))+dateText(x.exp):'',T(`${x.files.length} ملف`,`${x.files.length} files`)].filter(Boolean).map(esc).join(' · ')}</small></span></label>`).join('')}<p id="dps" role="status"></p><div class="row" id="dpb"><button class="btn p">📄 ${T('اعمل الملف','Make the file')}</button></div></form>`;if(!d.open)d.showModal()};
forms.dpMake=async f=>{if(!D||D.busy)return;const me=D,L=[...f.querySelectorAll('[name=dp]:checked')].map(i=>me.L[+i.value]),say=s=>{if(D===me&&$('#dps'))$('#dps').textContent=s};if(!L.length)return say(T('علّم وثيقة وحدة على الأقل','Tick at least one document'));
  me.busy=true;try{const r=await merge(me.name,L,(k,n)=>say(T(`عم بجهّز ${k} من ${n}…`,`Preparing ${k} of ${n}…`)));if(D!==me||!$('#dpb'))return;
    const w=r.bad.length?T(`ما قدرت أضيف: ${r.bad.join('، ')}`,`Could not add: ${r.bad.join(', ')}`):'';if(!r.blob)return say(w);me.f=new File([r.blob],me.name.replace(/[\\/:*?"<>|]/g,' ')+' - '+T('وثائق','documents')+'.pdf',{type:'application/pdf'});
    say([T(`✓ الملف جاهز: ${r.pages} صفحات. هالملف بلا كلمة سر، انتبه لمين تبعته.`,`✓ Ready: ${r.pages} pages. The file has no password; mind who gets it.`),w].filter(Boolean).join(' '));
    $('#dpb').innerHTML=`<button type="button" class="btn p" data-act="dpDown">⬇ ${T('نزّله','Download')}</button>${navigator.canShare?.({files:[me.f]})?`<button type="button" class="btn" data-act="dpShare">📤 ${T('شارك','Share')}</button>`:''}`}
  catch(e){console.error(e);say(T('ما زبط. جرّب مرة ثانية.','It did not work. Try again.'))}finally{me.busy=false}};
actions.dpDown=()=>{if(!D?.f)return;const u=URL.createObjectURL(D.f),a=document.createElement('a');a.href=u;a.download=D.f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
actions.dpShare=()=>D?.f&&navigator.share({files:[D.f],title:D.f.name}).catch(()=>{});
export const dpBtn=pid=>docsOf(pid).length?`<button class="btn sm np" data-act="dpOpen" data-v="${esc(pid)}">📄 ${T('ملف واحد للوثائق','One documents file')}</button>`:'';
{const o=KINDS.person.top;KINDS.person.top=r=>{const b=dpBtn(r.id);return (o?o(r):'')+(b?`<p class="np">${b}</p>`:'')}}
