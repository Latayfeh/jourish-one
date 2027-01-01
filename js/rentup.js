/* الزيادة أو الخصم عن العقد اللي قبله، والمؤجر كجهة تعامل، ورسم العقود.
   محفوظ على كل دفعات العقد: ud up/dn، up النسبة، um المبلغ الثابت، ub إيجار العقد اللي قبله، lp صفحة المؤجر */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {moneyText,parseMoney,titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms} from './ui.js';
import {ranks} from './rank.js';
import {F,years,put,PM,addM,show,err} from './pdc.js';
import {carPick} from './seccarry.js';
import {contracts,per,feePaint,groupOf} from './rentfee.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=(n,c)=>moneyText({n,c})+' '+c,live=()=>data.list('pdc').filter(r=>!r._del&&!r._arc&&r.due&&r.amount),nm=id=>id&&data.get('person',id)?titleOf('person',data.get('person',id)):'';
/* ---- العقد اللي قبله: لنفس العقار، وإذا العقار مش مكتوب فلنفس الشخص أو المؤجر ---- */
const same=(a,b)=>(a.dir||'out')===(b.dir||'out')&&(a.prop&&b.prop?a.prop===b.prop:!!a.person&&a.person===b.person||!!a.ll&&norm(a.ll)===norm(b.ll||''));
const before=(o,c,from,gr,C)=>C.filter(y=>y.gr!==gr&&(!c||y.c===c)&&per(y)[0]<from&&same(o,y.r)).sort((a,b)=>per(b)[0].localeCompare(per(a)[0]))[0];
/* فرق الإيجار {d، pct، from} أو null */
export function chg(x,C=contracts(live())){const p=before(x.r,x.c,per(x)[0],x.gr,C),b=p?.rent||x.r.ub?.n;if(!b)return null;const A=days(x),B=p&&days(p),yr=!!(A&&B&&Math.abs(A-B)>20),y=(n,d)=>yr?Math.round(n*365/d):n,v=y(x.rent,A),w=y(b,B);return {b,d:v-w,yr,pct:Math.round((v-w)/w*1000)/10}}
/* أيام العقد. عقدين مدتهم مختلفة (تسوية 6 شهور مثلاً) بينتقارنوا بإيجار السنة */
export const days=x=>x.r.cs&&x.r.ce>x.r.cs?Math.round((Date.parse(x.r.ce)-Date.parse(x.r.cs))/864e5)+1:0;
export const chgH=(x,C)=>{const g=chg(x,C);return !g?'—':!g.d?T('بلا تغيير','Same'):`<bdi dir="ltr">${g.d>0?'▲':'▼'} ${Math.abs(g.pct)}%</bdi><br><small><bdi dir="ltr">${esc(mt(Math.abs(g.d),x.c))}</bdi></small>${g.yr?`<br><small dir="auto">${T('على أساس سنوي','Yearly basis')}</small>`:''}`};
/* ---- الخانات ---- */
const val=m=>m?.n?esc(moneyText(m)):'',cur=()=>$('#pcC')?.value||'AED',money=(s,c=cur())=>{const v=$(s)?.value.trim();if(!v)return 0;try{const a=parseMoney(v,c);return a&&a.n>=0?a.n:NaN}catch{return NaN}};
export const upF=(r={})=>`${F('pfU',T('الإيجار عن السنة اللي قبلها','Compared with last year'),`<select id="pfU"><option value="">${T('بلا حساب، بكتبه بإيدي','Not calculated')}</option><option value="up" ${r.ud==='up'?'selected':''}>▲ ${T('زيادة','Increase')}</option><option value="dn" ${r.ud==='dn'?'selected':''}>▼ ${T('خصم','Discount')}</option></select>`)}
  <div class="f" id="pfBb" ${r.ud?'':'hidden'}><label for="pfB">${T('إيجار السنة اللي قبلها','Last year rent')}</label><input id="pfB" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${val(r.ub)}"></div>
  <div class="f" id="pfKb" ${r.ud?'':'hidden'}><label for="pfK">${T('كيف؟','How?')}</label><select id="pfK"><option value="pct">${T('نسبة %','Percent %')}</option><option value="fix" ${r.um?.n?'selected':''}>${T('مبلغ ثابت','Fixed amount')}</option></select></div>
  <div class="f" id="pfNb" ${r.ud?'':'hidden'}><label for="pfN">${T('كم؟','How much?')}</label><input id="pfN" inputmode="decimal" dir="ltr" autocomplete="off" data-show value="${r.um?.n?val(r.um):esc(r.up||'')}"></div>`;
/* بلا حساب مختار بعد: عملة العقد اللي قبله هي الأقرب */
const formPrev=()=>{const free=$('#pcD')&&!$('#pcA').value&&!$('#pcC')._own;const n=norm($('#pcP').value.trim()||$('#pcK').value.trim()),P=data.list('person').find(p=>!p._del&&n&&(norm(titleOf('person',p))===n||norm(p.name||'')===n)),dir=$('#pcR').value,from=$('#pcB').value||$('#dlg .pct [type=date]')?.value;return from&&before({dir,person:P?.id,prop:dir==='out'?$('#pcH').value:'',ll:$('#pcK').value.trim()},free?'':cur(),from,$('#dlg')._gr,contracts(live()))};
const reckon=()=>{const u=$('#pfU').value,b=money('#pfB'),p=$('#pfK').value==='pct',k=p?money('#pfN','AED')/100:money('#pfN');if(!u||!b||!k||isNaN(b+k))return;const d=p?Math.round(b*k/100):k,n=u==='up'?b+d:b-d;if(n>0)$('#pfR').value=moneyText({n,c:cur()})};
document.addEventListener('input',e=>{const i=e.target.id;if(!$('#pfU')||!e.target.closest?.('#dlg'))return;
  if(i==='pcC')e.target._own=1;
  if(i==='pfR'){if($('#pfU').value){$('#pfU').value='';for(const q of ['#pfBb','#pfKb','#pfNb'])$(q).hidden=true}return}
  const nw=!!$('#pcD')&&['pcB','pcP','pcK','pcH','pcR','pcC'].includes(i);if(!['pfU','pfB','pfK','pfN'].includes(i)&&!nw)return;
  const u=$('#pfU').value;for(const q of ['#pfBb','#pfKb','#pfNb'])$(q).hidden=!u;if(!u)return;if(i==='pfB')$('#pfB')._own=1;
  if((i==='pfU'&&!$('#pfB').value)||nw&&!$('#pfB')._own){const p=formPrev();if(p&&p.c!==cur()){if(![...$('#pcC').options].some(o=>o.value===p.c))$('#pcC').add(new Option(p.c));$('#pcC').value=p.c}$('#pfB').value=p?moneyText({n:p.rent,c:p.c}):''}
  reckon();if($('#dlg')._rn&&$('#pfR').value)actions.pfSpl();feePaint()});
/* للحفظ: {e} خطأ، وإلا الخانات */
export function upV(){if(!$('#pfU'))return {};const O={ud:'',up:'',um:'',ub:''},u=$('#pfU').value,c=cur();if(!u)return O;const b=money('#pfB'),p=$('#pfK').value==='pct',k=p?money('#pfN','AED')/100:money('#pfN');
  if(!b||!k||isNaN(b+k))return {e:T('اكتب إيجار السنة اللي قبلها وقيمة الزيادة أو الخصم، أو اختار «بلا حساب»','Enter last year rent and the change, or choose not calculated')};if(u==='dn'&&(p?k>=100:k>=b))return {e:T('الخصم أكبر من الإيجار','The discount exceeds the rent')};
  O.ud=u;O.ub={n:b,c};if(p)O.up=k;else O.um={n:k,c};return O}
/* وزّع الإيجار على الدفعات بالتساوي، والخدمات اللي معها على أول دفعة. اللي إلها حركة 🔒 بتضل */
actions.pfSpl=()=>{const R=[...document.querySelectorAll('#dlg .pct tbody tr')],L=R.filter(r=>!r._lock),c=cur(),u=c==='JOD'?1000:100,rent=money('#pfR'),fee=$('#pfM').value==='sep'?0:['#pf1','#pf2','#pf3'].reduce((a,s)=>a+money(s),0),lk=R.filter(r=>r._lock).reduce((a,r)=>a+(r._r.amount?.n||0),0),t=rent+(lk?fee:0)-lk;if(!L.length||!(t>0)||isNaN(fee))return;
  const q=Math.floor(t/L.length/u)*u;if(!q)return;L.forEach((r,i)=>r.querySelector('.pcv').value=moneyText({n:q+(i===L.length-1?t-q*L.length:0)+(!i&&!lk?fee:0),c}));if($('#pcV'))$('#pcV').value=moneyText({n:q,c});feePaint()};
/* ---- جدّد العقد: عقد جديد معبّى من آخر عقد. الشيكات بلا أرقام، والخدمات ما بتنتقل. التأمين اللي لسا ما رجع بينختار لحاله ---- */
export const isLast=(x,C)=>!C.some(y=>y!==x&&y.c===x.c&&per(y)[0]>per(x)[0]&&same(x.r,y.r));
actions.pcRn=id=>{const r=data.get('pdc',id),x=r&&contracts(groupOf(r))[0];if(!x)return;const o=x.r,G=x.G,mo=d=>+d.slice(0,4)*12+ +d.slice(5,7),st=o.ce?new Date(Date.parse(o.ce)+864e5).toISOString().slice(0,10):addM(per(x)[0],12),gap=G.length>1?mo(G[1].due)-mo(G[0].due):12;
  actions.pcNew();const set=(s,v)=>{const e=$(s);if(!e||v===undefined||v==='')return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  set('#pcR',o.dir||'out');set('#pcB',st);set('#pcK',o.ll);set('#pcP',nm(o.person));set('#pcA',G.find(q=>q.acct)?.acct);if(![...$('#pcC').options].some(q=>q.value===x.c))$('#pcC').add(new Option(x.c));set('#pcC',x.c);set('#pcI',o.item);set('#pcH',o.prop);set('#pcL',o.lease);
  const E=[...$('#pcE').options].map(q=>+q.value);set('#pcE',String(E.includes(gap)?gap:E.reduce((a,b)=>Math.abs(b-gap)<Math.abs(a-gap)?b:a)));set('#pcQ',String(G.length));
  /* أول دفعة بنفس بعدها عن بداية العقد القديم */
  const off=o.cs?mo(G[0].due)-mo(o.cs):0,fd=addM(G[0].due,12);set('#pcD',o.cs&&off>=0&&fd>=st?fd:st);
  [...document.querySelectorAll('#dlg .pcm')].forEach((s,i)=>s.value=G[i]?.pm||'');$('#pfR').value=moneyText({n:x.rent,c:x.c});$('#dlg')._rn=1;actions.pfSpl();carPick(x.gr);$('#pcW').scrollIntoView({block:'center'});$('#pfU').focus()};
/* ---- المؤجر جهة تعامل ---- */
const find=n=>data.list('person').filter(p=>!p._del&&!p._arc&&(norm(titleOf('person',p))===norm(n)||norm(p.name||'')===norm(n)));
/* {id، W كتابة، U تراجع}. اسمين زي بعض: ما بنربط عالتخمين */
export function lord(n){const M=find(n);if(M.length>1)return {id:'',W:[],U:[]};if(!M.length){const id=newId();return {id,W:[['person',id,{name:n,roles:['party']}]],U:[['person',id,{_del:true}]]}}const p=M[0],r=p.roles||[];return r.length?{id:p.id,W:[],U:[]}:{id:p.id,W:[['person',p.id,{roles:['party']}]],U:[['person',p.id,{roles:r}]]}}
const loose=()=>{const M=new Map();for(const r of live())if(r.ll&&(r.dir||'out')==='out'&&!nm(r.lp)&&find(r.ll).length<2){const k=norm(r.ll);(M.get(k)||M.set(k,[]).get(k)).push(r)}return M};
export const lordNote=()=>{const n=loose().size;return n?`<p class="info np">📇 ${n===1?T('في مؤجر مكتوب بالعقود ومش مربوط بجهات التعامل.','One landlord is not linked to your contacts.'):T(`في ${n} مؤجرين مكتوبين بالعقود ومش مربوطين بجهات التعامل.`,`${n} landlords are not linked to your contacts.`)} <button type="button" class="btn sm" data-act="pcLord">${T('ضيفهم','Add them')}</button></p>`:''};
actions.pcLord=()=>{const W=[],U=[],M=loose();for(const G of M.values()){const l=lord(G[0].ll);W.push(...l.W);U.push(...l.U);for(const r of G){W.push(['pdc',r.id,{lp:l.id}]);U.push(['pdc',r.id,{lp:r.lp||''}])}}if(W.length)return put(W,U,T('✓ المؤجرين صاروا بجهات التعامل','✓ Landlords are in your contacts'))};
export const lordH=x=>{const id=nm(x.r.lp)?x.r.lp:x.r.ll?'':x.r.person,n=x.r.ll||nm(x.r.person);return id?`<a href="${KINDS.person.home}/${esc(id)}">${esc(n)}</a>`:esc(n)};
/* ---- الرسم: كل عملة لحالها ---- */
const HH=130;
export function rentChart(L,on='',live2=1){const C=[...new Set(L.map(r=>r.amount.c))];return C.map(c=>{const Y=years(L.filter(r=>r.amount.c===c)).map(x=>({y:x.y,n:x.n,s:x.Q.reduce((a,q)=>a+q.amount.n,0),d:x.d,pct:x.pct}));if(Y.length<2)return '';
  const mx=Math.max(1,...Y.map(x=>x.n+x.s))*1.04,hi=Y.reduce((a,b)=>b.n>a.n?b:a),lo=Y.reduce((a,b)=>b.n<a.n?b:a),a=Y[0],z=Y.at(-1),k=n=>moneyText({n:Math.round(n/(c==='JOD'?1000:100))*(c==='JOD'?1000:100),c}).replace(/\.0+$/,''),all=a.n?Math.round((z.n-a.n)/a.n*1000)/10:0,ups=Y.filter(x=>x.d>0).length,dns=Y.filter(x=>x.d<0).length,B=(l,v,s)=>`<div><small>${l}</small><b>${v}</b><small>${s}</small></div>`,m=n=>`<bdi dir="ltr">${esc(mt(n,c))}</bdi>`;
  return `<div class="rcx"><h3>📈 ${T('الإيجار سنة بسنة','Rent by year')} <small>(${esc(c)})</small></h3><p class="smsel"><span><i class="k1"></i>${T('الإيجار','Rent')}</span>${Y.some(x=>x.s)?`<span><i class="k2"></i>${T('الخدمات','Services')}</span>`:''}</p>
  <div class="rcols">${Y.map(x=>{const h=Math.max(2,x.n/mx*HH),s=x.s/mx*HH,tg=live2?'button':'div',l=`${x.y}: ${T('الإيجار','Rent')} ${mt(x.n,c)}${x.s?` · ${T('الخدمات','Services')} ${mt(x.s,c)}`:''}`;return `<${tg} ${live2?`type="button" data-act="pcYr" data-v="${x.y}" aria-pressed="${on===x.y}"`:''} title="${esc(l)}" aria-label="${esc(l)}"><span class="rcv" dir="ltr">${esc(k(x.n))}</span><svg width="100%" height="${HH}" aria-hidden="true">${x.s?`<rect class="r2" x="18%" width="64%" y="${(HH-h-Math.max(5,s)).toFixed(1)}" height="${Math.max(3,s-2).toFixed(1)}"/>`:''}<rect class="r1" x="18%" width="64%" y="${(HH-h).toFixed(1)}" height="${h.toFixed(1)}"/></svg><b>${x.y}</b><small dir="ltr">${x.pct===null||x.d===null?'&nbsp;':!x.d?'=':(x.d>0?'▲ ':'▼ ')+Math.abs(x.pct)+'%'}</small></${tg}>`}).join('')}</div>
  <div class="rcs">${B(T('أعلى إيجار','Highest rent'),m(hi.n),hi.y)}${B(T('أقل إيجار','Lowest rent'),m(lo.n),lo.y)}${B(T('من أول سنة لآخر سنة','First to last year'),`<bdi dir="ltr">${all>0?'▲ ':all<0?'▼ ':''}${Math.abs(all)}%</bdi>`,`<bdi dir="ltr">${a.y} – ${z.y}</bdi>`)}${B(T('سنين زاد / سنين نزل','Years up / down'),`▲ ${ups} &nbsp; ▼ ${dns}`,'')}</div></div>`}).join('')}
/* حسب المؤجر وحسب طريقة الدفع */
export function rentSplit(L){const C=[...new Set(L.map(r=>r.amount.c))];return C.map(c=>{const G=L.filter(r=>r.amount.c===c),sum=G.reduce((a,r)=>a+r.amount.n,0),by=f=>{const M=new Map();for(const r of G){const k=f(r);M.set(k,(M.get(k)||0)+r.amount.n)}return [...M].sort((a,b)=>b[1]-a[1])},row=(l,n)=>({l,n,v:mt(n,c),x:Math.round(n/sum*100)+'%'}),A=by(r=>r.ll||nm(r.person)||'—').slice(0,10),P=by(r=>r.pm||''),N=new Map(PM());return A.length<2&&P.length<2?'':`<div class="rc2">${A.length>1?`<div><h3>👤 ${T('كم اندفع لكل مؤجر','By landlord')} <small>(${esc(c)})</small></h3>${ranks(A.map(([l,n])=>row(l,n)))}</div>`:''}${P.length>1?`<div><h3>💳 ${T('حسب طريقة الدفع','By method')} <small>(${esc(c)})</small></h3>${ranks(P.map(([k,n])=>row(N.get(k)||k,n)))}</div>`:''}</div>`}).join('')}
/* ---- فضّي الصفحة: كل العقود والدفعات، إلا العقد اللي إله حركة على الحسابات (بيضل كامل) ---- */
function wipeL(){const A=data.list('pdc').filter(r=>!r._del),hot=i=>{const x=i&&data.get('tx',i);return !!x&&!x._del},key=r=>r.gr||r.id,H=new Set(A.filter(r=>[r.tx,r.tx2,r.ft,r.et].some(hot)).map(key)),L=A.filter(r=>!H.has(key(r))),g=new Set(L.map(r=>r.gr).filter(Boolean)),D=data.list('secd').filter(r=>!r._del&&r.gr&&g.has(r.gr)&&![r.tx,...String(r.bk||'').split(','),...(r.mv||[]).flatMap(m=>String(m.t||'').split(','))].some(hot)),S=data.list('secd').filter(r=>!r._del&&r.gr&&g.has(r.gr)&&!D.includes(r)).length;return {L,D,S,n:new Set(L.map(key)).size,keep:H.size}}
export const wipeBtn=()=>data.list('pdc').some(r=>!r._del)?`<p class="row start np"><button type="button" class="btn sm" data-act="pcWipe">🗑 ${T('فضّي الصفحة وابدأ من جديد','Clear this page and start over')}</button></p>`:'';
actions.pcWipe=()=>{const w=wipeL();show('',T('تفريغ صفحة العقود والشيكات','Clear contracts and cheques'),`<form data-form="pcWipe" novalidate>${w.L.length?`<p><b>${T(`رح ينحذف ${w.n} عقد أو شيك، فيهم ${w.L.length} دفعة.`,`${w.n} contracts or cheques with ${w.L.length} payments will be deleted.`)}</b></p><p>${T('بينحذف معهم صورهم ونسخ العقود المحفوظة عليهم. الأرصدة والحركات والأشخاص والعقارات ما بيتغيّروا.','Their pictures and contract copies go too. Balances, entries, people and properties do not change.')}</p>`:`<p>${T('ما في شي بينحذف.','Nothing can be deleted.')}</p>`}
  ${w.keep?`<p class="info">🔒 ${T(`${w.keep} عقد أو شيك بيضلوا لأن إلهم حركة على الحسابات. لحذفهم افتح الدفعة واكبس «ما انصرف» أول.`,`${w.keep} stay because they have entries on the accounts. Undo those first.`)}</p>`:''}
  ${w.L.length&&w.D.length?`<p><label><input type="checkbox" id="pwD"> ${T(`احذف كمان ${w.D.length} تأمين انكتب مع هالعقود`,`Also delete ${w.D.length} deposits recorded with them`)}</label></p>`:''}
  ${w.S?`<p class="info">🛡 ${T(`${w.S} تأمين بيضلوا مسجّلين لأن إلهم حركة أو دين. لا تكتبهم من جديد، اختارهم من خانة التأمين بالعقد الجديد.`,`${w.S} deposits stay recorded. Do not re-enter them, choose them in the new contract.`)}</p>`:''}
  ${w.L.length?`<p><label><input type="checkbox" id="pwY"> ${T('فهمت، احذفهم كلهم','I understand, delete them all')}</label></p>`:''}<p class="err" id="pce" role="alert"></p><div class="row start">${w.L.length?`<button class="btn p">🗑 ${T('احذف','Delete')}</button>`:''}<button type="button" class="btn" data-act="closeDlg">${T('لا، خلّيهم','No, keep them')}</button></div></form>`)};
forms.pcWipe=async()=>{if(!$('#pwY')?.checked)return err(T('علّم على «فهمت» أول','Tick the box first'));const w=wipeL(),X=[...w.L.map(r=>['pdc',r.id]),...($('#pwD')?.checked?w.D.map(r=>['secd',r.id]):[])];$('#dlg').close();if(X.length)await put(X.map(([k,i])=>[k,i,{_del:true}]),X.map(([k,i])=>[k,i,{_del:false}]),T(`✓ انحذفت ${w.L.length} دفعة، الصفحة جاهزة`,`✓ ${w.L.length} payments deleted`))};
