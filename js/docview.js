/* الوثائق حسب الشخص ثم الدولة، وإخفاء الرقم (آخر 4)، وإدخال عدة وثائق لشخص مرة وحدة. ميزات الشاشة القديمة على القائمة الجديدة */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText,options,dn} from './fields.js';
import {face} from './people.js';
import {flag} from './money.js';
import {maskNum} from './papers.js';
import {lgHas} from './lg.js';
import {box} from './cmp.js';
import {dpBtn} from './docpdf.js';
import {pick} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms,pDate,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,D=KINDS.doc,days=d=>d?Math.round((Date.parse(d)-Date.parse(today()))/864e5):null;
const type=v=>pick(fieldsOf('doc').type.o.find(o=>o[0]===v)?.[1]||['?','?']);
/* الرقم مخفي لحد ما تكبس 👁، وبيرجع يتخبّى لما يتسكّر الموقع */
const SHOWN=new Set();
D.mask='num';
D.cover=(r,v)=>{if(!v)return '';const on=SHOWN.has(r.id),l=on?T('خبّي الرقم','Hide number'):T('اعرض الرقم','Show number');return `<span class="dvn"><bdi class="num" dir="ltr">${esc(on?v:maskNum(v))}</bdi><button type="button" class="ib" data-act="dvEye" data-v="${esc(r.id)}" aria-pressed="${on}" aria-label="${esc(l)}" title="${esc(l)}">${on?'🙈':'👁'}</button></span>`};
actions.dvEye=id=>{SHOWN.has(id)?SHOWN.delete(id):SHOWN.add(id);data.redraw()};
const expBox=d=>{const n=days(d.exp);return n==null?`<span class="mut">${T('بدون انتهاء','No expiry')}</span>`:`<span class="${n<=90?'late':''}">${esc(dateText(d.exp))} · ${n<0?T('منتهية','Expired'):n<=90?T(`باقي ${n} يوم`,`${n} days left`):T('سارية','Valid')}</span>`};
D.gview={n:()=>T('حسب الشخص','By person'),html(R,ui){
  const G=new Map();for(const d of R){const k=d.person?'p:'+d.person:d.prop?'r:'+d.prop:'-';(G.get(k)||G.set(k,[]).get(k)).push(d)}
  const L=[...G].map(([k,A])=>{const p=k[0]==='p'&&data.get('person',k.slice(2)),r=k[0]==='r'&&data.get('prop',k.slice(2));return {k,A,p,n:p?titleOf('person',p):r?'🏢 '+titleOf('prop',r):T('بلا صاحب','No holder'),w:A.filter(d=>{const n=days(d.exp);return n!=null&&n<=90}).length}})
    .sort((a,b)=>!!b.p-!!a.p||!!b.p?.roles?.includes('fam')-!!a.p?.roles?.includes('fam')||a.n.localeCompare(b.n,prefs.lang));
  const bar=`<div class="row start np"><button class="btn sm" data-act="dvAll" data-v="1">▾ ${T('افتح الكل','Open all')}</button><button class="btn sm" data-act="dvAll" data-v="">▸ ${T('سكّر الكل','Close all')}</button><button class="btn sm" data-act="dvMany" data-v="">📑 ${T('عدة وثائق لشخص','Several documents')}</button></div>`;
  return bar+L.map(({k,A,p,n,w})=>{const C=new Map();for(const d of A)(C.get(d.country||'')||C.set(d.country||'',[]).get(d.country||'')).push(d);
    const inner=[...C].sort((a,b)=>!a[0]-!b[0]||dn('region',a[0]||'XX').localeCompare(dn('region',b[0]||'XX'))).map(([c,Q])=>`<h3 class="dvc">${c?flag(c)+esc(dn('region',c)):T('بلا دولة','No country')} <small class="mut">(${Q.length})</small></h3><ul class="plain cl">${Q.sort((a,b)=>type(a.type).localeCompare(type(b.type))).map(d=>`<li class="dvr">${ui.ck(d)}<a href="${D.home}/${esc(d.id)}"><b>${esc(type(d.type))}</b></a>${D.cover(d,d.num)||`<span class="mut">${T('بلا رقم','No number')}</span>`}${expBox(d)}<span class="ra np">${ui.btns(d)}</span></li>`).join('')}</ul>`).join('');
    return box('dv-'+k,p?face(p):'',esc(n),A.length,'',`${w?`<p class="late">⚠️ ${T(`${w} بدها تجديد`,`${w} to renew`)}</p>`:''}${p?`<div class="row start np"><a class="btn sm" href="${D.home}/new/person:${esc(p.id)}">＋ ${T('وثيقة','Document')}</a><button class="btn sm" data-act="dvMany" data-v="${esc(p.id)}">📑 ${T('عدة وثائق','Several')}</button><a class="btn sm" href="${KINDS.person.home}/${esc(p.id)}">👤 ${T('ملفه','Profile')}</a>${dpBtn(p.id)}</div>`:''}${inner}`,L.length<=4||w)}).join('')}};
actions.dvAll=v=>document.querySelectorAll('#main [data-bx^="dv-"]').forEach(d=>{d.open=!!v});
/* ---- عدة وثائق مرة وحدة ---- */
let busy=false;
const row=()=>`<fieldset class="dvm"><legend class="vh">${T('وثيقة','Document')}</legend><label>${T('النوع','Type')}<select class="dv_t">${fieldsOf('doc').type.o.filter(o=>!o[2]).map(([v,n])=>`<option value="${v}">${esc(pick(n))}</option>`).join('')}</select></label><label>${T('الرقم','Number')}<input class="dv_n" dir="ltr" autocomplete="off"></label><label>${T('الإصدار','Issued')}<input class="dv_i dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy"></label><label>${T('الانتهاء','Expires')}<input class="dv_e dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy"></label><label>${T('ملاحظة','Note')}<input class="dv_m"></label><label>${T('الملف','File')}<input type="file" class="dv_f" multiple accept="image/*,application/pdf"></label></fieldset>`;
actions.dvMany=pid=>{const P=pid&&data.get('person',pid),L=options({t:'person'}),d=$('#dlg'),h=T('عدة وثائق لشخص','Several documents for one person');d.className='edit';d.setAttribute('aria-label',h);
  d.innerHTML=`<div class="dh"><b>📑 ${h}</b><button class="ib" type="button" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><form data-form="dvSave"><label>${T('صاحب الوثائق','Holder')}<input id="dvp" list="dvpl" autocomplete="off" value="${esc(P?titleOf('person',P):'')}" data-id="${esc(P?.id||'')}"></label><datalist id="dvpl">${L.map(o=>`<option value="${esc(o.l)}"></option>`).join('')}</datalist><label>${T('الدولة','Country')}<select id="dvc"><option value="">—</option>${options({t:'country'}).map(o=>`<option value="${o.v}">${esc((o.i||'')+' '+o.l)}</option>`).join('')}</select></label><div id="dvr">${row()+row()}</div><p class="err" id="dve" role="alert"></p><div class="row"><button class="btn p">💾 ${T('احفظ الكل','Save all')}</button><button type="button" class="btn" data-act="dvRow">＋ ${T('سطر','Row')}</button></div></form>`;if(!d.open)d.showModal()};
actions.dvRow=()=>$('#dvr').insertAdjacentHTML('beforeend',row());
forms.dvSave=async()=>{if(busy)return;const err=x=>{$('#dve').textContent=x},i=$('#dvp'),n=norm(i.value),known=i.dataset.id&&data.get('person',i.dataset.id),M=known&&norm(titleOf('person',known))===n?[{v:known.id}]:options({t:'person'}).filter(o=>norm(o.l)===n);
  if(!n||!M.length)return err(T('اختار صاحب الوثائق من القائمة','Pick the holder from the list'));if(M.length>1)return err(T('في أكثر من شخص بنفس الاسم. افتح وثائقه واكبس «عدة وثائق» من عنده.','Several people share this name. Start from their own box.'));
  const pid=M[0].v,cc=$('#dvc').value,L=[];
  for(const f of document.querySelectorAll('#dvr .dvm')){const v=c=>f.querySelector(c).value.trim(),F=[...f.querySelector('.dv_f').files],issue=pDate(v('.dv_i')),exp=pDate(v('.dv_e')),num=v('.dv_n');if(!num&&!v('.dv_i')&&!v('.dv_e')&&!v('.dv_m')&&!F.length)continue;
    if(issue===null||exp===null)return err(T('في تاريخ مش مزبوط. اكتبه يوم/شهر/سنة.','A date is not valid. Use dd/mm/yyyy.'));if(issue&&exp&&exp<issue)return err(T('تاريخ الانتهاء قبل الإصدار','Expiry is before the issue date'));
    const ty=v('.dv_t');if(num&&(L.some(x=>x.r.num===num&&x.r.type===ty)||data.list('doc').some(d=>d.person===pid&&d.type===ty&&norm(d.num||'')===norm(num))))return err(T(`${type(ty)}: نفس الرقم مسجّل لهالشخص من قبل`,`${type(ty)}: this number is already saved`));
    L.push({F,r:{person:pid,type:ty,...(cc?{country:cc}:{}),...(num?{num}:{}),...(issue?{issue}:{}),...(exp?{exp}:{}),...(v('.dv_m')?{memo:v('.dv_m')}:{})}})}
  if(!L.length)return err(T('عبّي وثيقة وحدة على الأقل','Fill at least one document'));
  busy=true;try{const {newId}=await import('./crypto.js'),W=[];for(const {F,r} of L){const files=[];for(const f of F)files.push(await data.addFile('doc',f));W.push(['doc',newId(),{...r,...(files.length?{files}:{})}])}
    await data.saveAll(W);$('#dlg').close();toast(T(`✓ انحفظت ${W.length} وثيقة`,`✓ ${W.length} documents saved`));data.redraw()}catch(e){console.error(e);err(T('ما انحفظ. جرّب مرة ثانية.','Not saved. Try again.'))}finally{busy=false}};
/* نسخ ما عادت تنعرض لحالها (الأصل بالشاشة القديمة): ما بتطلع بالبحث، والوصية بيضل منها الطوارئ بس */
for(const k of ['hland','hdeed','heir'])KINDS[k].hid=()=>lgHas('her');
KINDS.will.hid=r=>r.part!=='emerg'&&lgHas('will');KINDS.will.only=r=>!KINDS.will.hid(r);
Object.defineProperty(KINDS.will,'noTags',{get:()=>lgHas('will')});
