/* التتبع: كل شي مربوط بشخص بمكان واحد، وكشوف الجهات (كل اللي بتتعامل معهم)، والأسماء المكتوبة نص بدون مرجع */
import {KINDS,fieldsOf,tpOf,isOrg,TP} from './kinds.js';
import * as data from './data.js';
import {titleOf,moneyText,dateText,labelOf} from './fields.js';
import {columns,sums} from './repwin.js';
import {privBal} from './money.js';
import {face,tyBox} from './people.js';
import {supBals} from './supbal.js';
import {heldKind,user,saveU} from './seclock.js';
import {prefs} from './prefs.js';
import {esc,norm,actions,changes,toast,ask,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),P=id=>id?data.get('person',id):null,u=(k,id)=>KINDS[k].home+'/'+esc(id),m=(n,c)=>moneyText({n,c})+' '+c;
const OFF=new Set(['person','heir','lgcy','mtot','semp']),PF={};
const pf=k=>PF[k]||=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='person').map(x=>x[0]);
/* دفعات عقوده وحركات قبضها بدون اسمه */
export function rentsOf(pid){const L=new Set(live('lease').filter(l=>l.tenant===pid).map(l=>l.id));return L.size?{L,pay:live('rentp').filter(r=>L.has(r.lease)),tx:live('tx').filter(x=>L.has(x.lease)&&![x.person,x.who,x.via,x.mem].includes(pid))}:{L,pay:[],tx:[]}}
export const leaseName=l=>[l.prop&&data.get('prop',l.prop)?titleOf('prop',data.get('prop',l.prop)):'',l.unit].filter(Boolean).join(' · ')||titleOf('lease',l);
/* [النوع، السجلات]: كل الأقسام اللي فيها خانة شخص */
export function linksOf(pid){const out=[],R=rentsOf(pid);
  for(const k in KINDS){const K=KINDS[k];if(!K.sections||OFF.has(k))continue;const F=pf(k);if(!F.length&&k!=='rentp')continue;
    if(K.locked?.()||heldKind(k)){if(F.length&&live(k).some(r=>F.some(f=>r[f]===pid)))out.push([k,null]);continue}
    let L=F.length?live(k).filter(r=>F.some(f=>r[f]===pid)):[];if(k==='tx')L=[...L,...R.tx];if(k==='rentp')L=[...new Set([...L,...R.pay])];
    if(L.length)out.push([k,K.dates?L.sort((a,b)=>String(b[K.dates]||'').localeCompare(String(a[K.dates]||''))):L])}
  return out}
const NM={tx:['الحركات','Transactions'],acct:['حسابات وصناديق معه أو إله','Accounts & boxes'],lease:['عقود الإيجار','Leases'],rentp:['دفعات الإيجار','Rent payments'],doc:['الوثائق','Documents'],cost:['مصاريف البناء','Building costs'],deal:['الاتفاقيات','Agreements'],vbill:['كشف المعلم أو المورّد','Contractor statement'],mat:['فواتير المواد','Material invoices'],recur:['الدفعات المتكررة','Recurring'],event:['المناسبات','Occasions'],edu:['التعليم','Education'],note:['المذكرات','Notes'],will:['الوصية','Will'],val:['المقتنيات','Valuables'],gua:['الضمانات والشيكات','Guarantees & cheques'],remit:['الحوالات','Remittances'],jd:['اليومية المؤقتة','Journal'],marriage:['الزواج','Marriages']};
const nameK=k=>{const n=NM[k];return n?T(...n):KINDS[k].one[prefs.lang==='en'?1:0]};
const S={open:new Set(),all:new Set()};
viewObj(S);
function mini(k,L){const n=S.all.has(k)?L.length:6,C=columns(k,L).filter(c=>!c.b).slice(0,k==='tx'?7:5),t1=r=>k==='lease'?leaseName(r):KINDS[k].lead?.v(r)||titleOf(k,r);
  return `<div class="tw"><table class="stmt"><thead><tr><th>${esc(nameK(k))}</th>${C.map(c=>`<th class="${c.n?'num':''}">${esc(c.l)}</th>`).join('')}</tr></thead><tbody>${L.slice(0,n).map(r=>`<tr><td><a href="${u(k,r.id)}">${esc(t1(r))}</a></td>${C.map(c=>{const v=c.m?c.m(r):0;return c.h?`<td class="${c.c||''}">${c.h(r)}</td>`:`<td class="${c.n?'num':''} ${c.c||''}">${esc(c.m?v?.c?m(v.n,v.c):'':String(c.v(r)||'').slice(0,90))}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>${L.length>n?`<p><button class="btn sm" data-act="tcAll" data-v="${k}">${T(`كلهم (${L.length})`,`All (${L.length})`)}</button></p>`:''}`}
actions.tcAll=k=>{S.all.add(k);data.redraw()};
document.addEventListener('toggle',e=>{const k=e.target?.dataset?.tc;if(k&&e.target.isConnected&&S.open.has(k)!==e.target.open){e.target.open?S.open.add(k):S.open.delete(k);data.redraw()}},true);
export function traceBox(r){const A=linksOf(r.id);if(!A.length)return '';
  return `<section class="panel np" id="trace"><h2>🔗 ${T('كل شي بيخصه بالموقع','Everything linked to them')} <small>${A.reduce((n,x)=>n+(x[1]?.length||0),0)}</small></h2><div class="tcg">${A.map(([k,L])=>{if(!L)return `<details data-tc="${k}"><summary>🔒 <b>${esc(nameK(k))}</b></summary><p class="mut">${T('هالقسم مقفول. افتحه أول.','This section is locked.')} <a href="${KINDS[k].home}">${T('افتحه','Open it')}</a></p></details>`;
    const c=columns(k,L).find(c=>c.m&&!c.no),s=c&&k!=='tx'&&k!=='acct'?sums(L,c).map(([x,n])=>m(Math.round(n),x)).join(' · '):'',op=S.open.has(k);
    const sub=k==='lease'?L.map(leaseName).slice(0,2).join('، '):k==='acct'?L.map(a=>titleOf('acct',a)).slice(0,2).join('، '):'';
    return `<details data-tc="${k}" ${op?'open':''}><summary>${KINDS[k].icon} <b>${esc(nameK(k))}</b> <span class="badge">${L.length}</span>${sub?`<small class="mut">${esc(sub)}</small>`:''}${s?`<span class="num" dir="ltr">${esc(s)}</span>`:''}</summary>${op?`<div>${mini(k,L)}</div>`:''}</details>`}).join('')}</div></section>`}
{const o=KINDS.person.top;KINDS.person.top=r=>traceBox(r)+(o?o(r):'')}
/* ---- كشوف الجهات: كل اللي بتتعامل معهم ---- */
const G=()=>[['','👥',T('الكل','All')],['ten','🔑',T('مستأجرين','Tenants')],['worker','👷',T('معلمين','Contractors')],['sup','📦',T('مورّدين','Suppliers')],['cus','💼',T('عُهد وصناديق','Custody & boxes')],['oth','🤝',T('غيرهم','Others')]];
const Q={g:'',q:'',bal:false,t:''},okT=x=>!Q.t||tpOf(x.p)===Q.t;viewObj(Q);
export function partyRows(){
  const M=new Map(),at=id=>{const p=P(id);if(!p||p._del||p._arc)return null;return M.get(id)||M.set(id,{p,g:new Set(),w:[],last:'',B:[]}).get(id)};
  for(const l of live('lease')){const x=at(l.tenant);if(x){x.g.add('ten');x.w.push([l.status==='off'?1:0,'📜 '+leaseName(l),u('lease',l.id)])}}
  for(const a of live('acct'))for(const f of ['holder','keep','owner']){const x=a[f]&&at(a[f]);if(x){x.g.add('cus');x.w.push([0,'💼 '+titleOf('acct',a),u('acct',a.id)])}}
  for(const p of live('person')){const R=p.roles||[];if(R.includes('worker'))at(p.id)?.g.add('worker');if(R.includes('sup'))at(p.id)?.g.add('sup');if(R.includes('party'))at(p.id)?.g.add('oth')}
  for(const s of supBals()){const x=at(s.w);if(!x)continue;if(!x.g.has('sup')&&!x.g.has('worker'))x.g.add('worker');if(s.l)x.B.push([-s.l,'ILS',T('البناء','Building')]);x.w.push([0,'🧱 '+(x.p.trade?labelOf(fieldsOf('person').trade,x.p.trade):T('حساب البناء','Building account')),u('person',s.w)])}
  const rl=new Map(live('lease').map(l=>[l.id,l.tenant])),see=(id,d)=>{const x=id&&M.get(id);if(x&&(d||'')>x.last)x.last=d};
  for(const x of live('tx'))for(const id of [x.person,x.who,x.via])if(id&&!M.has(id)&&x.type==='ppl'){const y=at(id);if(y)y.g.add('oth')}
  for(const x of live('tx'))for(const id of new Set([x.person,x.who,x.via,rl.get(x.lease)]))see(id,x.date);
  for(const r of live('rentp'))see(rl.get(r.lease),r.date);for(const k of ['vbill','cost'])for(const r of live(k))see(r.who,r.date);
  for(const x of M.values()){for(const [c,n] of privBal(x.p.id))if(n)x.B.push([n,c,'']);if(!x.g.size)x.g.add('oth')}
  return [...M.values()].sort((a,b)=>titleOf('person',a.p).localeCompare(titleOf('person',b.p),'ar'))}
const tag=g=>{const x=G().find(y=>y[0]===g);return `<span class="badge">${x[1]} ${esc(x[2])}</span>`};
function rowsHtml(R){const w=norm(Q.q),L=R.filter(x=>okT(x)&&(!Q.g||x.g.has(Q.g))&&(!Q.bal||x.B.length)&&(!w||norm([titleOf('person',x.p),x.p.nick,x.p.aka,x.p.code,x.p.phone,...x.w.map(y=>y[1])].join(' ')).includes(w)));
  return L.length?`<p class="mut">${T('العدد','Count')}: ${L.length}</p><div class="tw"><table class="stmt" id="ptt"><thead><tr><th>${T('الاسم','Name')}</th><th>${T('شو علاقته؟','Relation')}</th><th>${T('مربوط بـ','Linked to')}</th><th>${T('آخر حركة','Last entry')}</th><th class="num">${T('الرصيد','Balance')}</th><th class="np"></th></tr></thead><tbody>${L.map(x=>{const W=[...new Map(x.w.sort((a,b)=>a[0]-b[0]).map(y=>[y[1],y])).values()];return `<tr class="ty-${tpOf(x.p)}"><td><a href="${u('person',x.p.id)}">${esc(titleOf('person',x.p))}</a> ${tyBox(x.p)}${x.p.nick||x.p.aka?`<br><small class="mut">${esc([x.p.nick,x.p.aka].filter(Boolean).join('، '))}</small>`:''}</td><td>${[...x.g].map(tag).join(' ')}</td><td>${W.slice(0,3).map(y=>`<a href="${y[2]}">${esc(y[1])}</a>${y[0]?` <small class="mut">${T('منتهي','ended')}</small>`:''}`).join('<br>')}${W.length>3?`<br><small class="mut">+${W.length-3}</small>`:''}</td><td>${x.last?esc(dateText(x.last)):''}</td><td class="num">${x.B.map(([n,c,l])=>`<span class="${n>0?'pos':'neg'}">${esc(m(Math.abs(n),c))}</span> <small class="mut">${n>0?T('إلي عنده','owes me'):T('إله عندي','I owe')}${l?' · '+l:''}</small>`).join('<br>')}</td><td class="np ptl"><button class="btn sm" data-act="openRep" data-v="full:${esc(x.p.id)}">📋 ${T('كشفه','Report')}</button></td></tr>`}).join('')}</tbody></table></div>`:`<p class="none">${T('ما في حدا بهالفلتر.','Nobody matches.')}</p>`}
export function parties(){const A=partyRows(),R=A.filter(okT),B={},TT=Object.keys(TP).filter(k=>k===Q.t||A.some(x=>tpOf(x.p)===k));for(const x of R)for(const [n,c] of x.B)if(!Q.g||x.g.has(Q.g)){const k=(n>0?'1':'0')+c;B[k]=(B[k]||0)+Math.abs(n)}
  return `${noRefBox()}<section class="panel"><div class="stb np"><span class="seg" role="group" aria-label="${T('النوع','Type')}"><button data-act="ptT" data-v="" aria-pressed="${!Q.t}">👥 ${T('أشخاص وجهات','Everyone')} <small>${A.length}</small></button>${TT.map(k=>`<button data-act="ptT" data-v="${k}" aria-pressed="${Q.t===k}">${TP[k][0]} ${esc(T(...TP[k][2]))} <small>${A.filter(x=>tpOf(x.p)===k).length}</small></button>`).join('')}</span><span class="seg" role="group" aria-label="${T('العلاقة','Relation')}">${G().map(([g,i,n])=>`<button data-act="ptG" data-v="${g}" aria-pressed="${Q.g===g}">${i} ${esc(n)} <small>${g?R.filter(x=>x.g.has(g)).length:R.length}</small></button>`).join('')}</span></div>
   ${Object.keys(B).length?`<div class="k kpis">${Object.entries(B).sort((a,b)=>b[0].localeCompare(a[0])).map(([k,n])=>`<div><small>${k[0]==='1'?T('إلي عند الناس','They owe me'):T('للناس عندي','I owe')} ${k.slice(1)}</small><b dir="ltr" class="${k[0]==='1'?'pos':'neg'}">${esc(m(n,k.slice(1)))}</b></div>`).join('')}</div>`:''}
   <div class="ptq np"><input type="search" id="ptq" value="${esc(Q.q)}" placeholder="${T('ابحث باسم أو لقب أو كود أو شقة…','Name, alias, code or unit…')}" aria-label="${T('بحث بالجهات','Search parties')}"><label class="chk"><input type="checkbox" data-change="ptB" ${Q.bal?'checked':''}> ${T('اللي إلهم رصيد بس','With a balance only')}</label></div><div id="ptr">${rowsHtml(R)}</div></section>`}
actions.ptT=v=>{Q.t=v;data.redraw()};actions.ptG=v=>{Q.g=v;data.redraw()};changes.ptB=i=>{Q.bal=i.checked;data.redraw()};
document.addEventListener('input',e=>{if(e.target.id!=='ptq')return;Q.q=e.target.value;document.getElementById('ptr').innerHTML=rowsHtml(partyRows())});
/* ---- أسماء بلا مرجع: نص مكتوب بخانة، وجنبها خانة شخص فاضية ---- */
const SRC=[['remit','toWho','toP',r=>!r.toAcc],['val','owner','own'],['rentp','by','byP'],['acct','name','keep',r=>r.type==='cash'],['gua','title','person']];
const words=s=>norm(s).split(/[^\p{L}\d]+/u).filter(Boolean),has=(A,B)=>{if(!B.length)return false;for(let i=0;i+B.length<=A.length;i++)if(B.every((w,j)=>A[i+j]===w))return true;return false};
const glue=s=>norm(s).replace(/(^|\s)(ابو|ام|عبد)\s+/g,'$1$2');
export function guess(txt,L=live('person')){const a=words(glue(txt)),k=a.join(' ');if(!k)return null;let best=null;
  for(const p of L)for(const n of [p.name,p.nick,...String(p.aka||'').split(/[,،]/),p.full,p.en]){const b=words(glue(n||''));if(!b.length)continue;const s=b.join(' ')===k?3:b.length>1&&has(a,b)?2:b.length===1&&b[0].length>4&&/^(ابو|ام|abu|um)/.test(b[0])&&has(a,b)?2:a.length>1&&has(b,a)?1:0;if(s&&(!best||s>best.s))best={p,s,two:false};else if(s&&best&&s===best.s&&best.p.id!==p.id)best.two=true}
  return best}
export function noRef(){const skip=new Set(user().noref||[]),M=new Map(),L=live('person');
  for(const [k,f,to,ok] of SRC){if(KINDS[k].locked?.()||heldKind(k))continue;for(const r of live(k)){const x=String(r[f]||'').trim();if(!x||r[to]||(ok&&!ok(r)))continue;const key=k+'|'+norm(x);if(skip.has(key))continue;const g=M.get(key)||M.set(key,{key,k,f,to,x,ids:[]}).get(key);g.ids.push(r.id)}}
  const A=[...M.values()].map(g=>({...g,b:guess(g.x,L)}));
  /* عناوين الضمانات وأسماء الصناديق مش دايماً ناس: بتطلع بس إذا لقينا اسم */
  return A.filter(g=>g.b||g.k!=='gua'&&g.k!=='acct').sort((a,b)=>(b.b?.s||0)-(a.b?.s||0)||a.x.localeCompare(b.x,'ar'))}
const sure=g=>g.b?.s===3&&!g.b.two,PICK=new Map();
function noRefBox(){const L=noRef();if(!L.length)return '';const n=L.filter(sure).length,O=live('person').sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b),'ar'));
  return `<details class="panel spl np" data-sp="noref:0" ${localStorage.getItem('j1.split.noref:0')==='1'?'open':''}><summary><b>🔎 ${T('أسماء بلا مرجع','Names without a person')}</b> <span class="badge">${L.length}</span></summary><p class="mut">${T('هدول مكتوبين نص وما إلهم ملف، فما بيطلعوا بكشف حدا. اختار الشخص واكبس اربط. النص الأصلي بيضل زي ما هو.','Typed as plain text, so they show in nobody’s file. Pick the person and link; the original text stays.')}</p>
   ${n?`<p><button class="btn p" data-act="nrAll">🔗 ${T(`اربط المؤكدين (${n})`,`Link the certain ones (${n})`)}</button></p>`:''}
   <div class="tw"><table class="stmt nrt"><thead><tr><th>${T('المكتوب','Text')}</th><th>${T('وين','Where')}</th><th>${T('مين هو؟','Who is it?')}</th><th></th></tr></thead><tbody>${L.slice(0,40).map((g,i)=>{const v=PICK.get(g.key)??g.b?.p.id??'';return `<tr><td><b>${esc(g.x.slice(0,70))}</b>${g.b?`<br><small class="mut">${sure(g)?T('✓ نفس الاسم','✓ Same name'):T('؟ اقتراح، تأكد منه','? Suggestion, check it')}</small>`:''}</td><td><a href="${g.ids.length===1?u(g.k,g.ids[0]):KINDS[g.k].home}">${KINDS[g.k].icon} ${esc(nameK(g.k))}</a>${g.ids.length>1?` ×${g.ids.length}`:''}</td><td><select data-change="nrP" data-k="${esc(g.key)}" aria-label="${esc(T('مين هو','Who is')+' '+g.x)}"><option value="">—</option>${O.map(p=>`<option value="${esc(p.id)}" ${p.id===v?'selected':''}>${esc(titleOf('person',p))}</option>`).join('')}</select></td><td class="ptl"><button class="btn sm p" data-act="nrLink" data-v="${esc(g.key)}">🔗 ${T('اربط','Link')}</button> <button class="btn sm" data-act="nrSkip" data-v="${esc(g.key)}">${T('مش شخص','Not a person')}</button></td></tr>`}).join('')}</tbody></table></div>${L.length>40?`<p class="mut">+${L.length-40}</p>`:''}</details>`}
changes.nrP=i=>{PICK.set(i.dataset.k,i.value)};
/* اللقب المكتوب بينضاف لـ «معروف كمان بـ» عشان ينعرف المرة الجاي */
async function link(A){const W=[],U=[],AK=new Map();for(const [g,pid] of A){for(const id of g.ids){W.push([g.k,id,{[g.to]:pid}]);U.push([g.k,id,{[g.to]:''}])}
    const p=P(pid),x=g.x.trim(),old=AK.get(pid)??p.aka??'';if(['remit','val','rentp'].includes(g.k)&&words(x).length<=3&&!/\d/.test(x)&&!norm([p.name,p.nick,old,p.en].join(' ')).includes(norm(x)))AK.set(pid,[old,x].filter(Boolean).join('، '))}
  for(const [id,v] of AK){U.push(['person',id,{aka:P(id).aka||''}]);W.push(['person',id,{aka:v}])}
  await data.saveAll(W);data.redraw();toast(T(`✓ انربط ${A.length}`,`✓ Linked ${A.length}`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}})}
actions.nrLink=async key=>{const g=noRef().find(x=>x.key===key),id=PICK.get(key)??g?.b?.p.id;if(!g)return;if(!id||!P(id))return toast(T('اختار الشخص أول','Pick the person first'));return link([[g,id]])};
actions.nrAll=async()=>{const L=noRef().filter(sure).map(g=>[g,PICK.get(g.key)||g.b.p.id]);if(L.length&&await ask(T(`رح ينربط ${L.length} اسم بصاحبه لأن الاسم نفسه بالزبط. أكمل؟`,`Link ${L.length} exact matches?`),T('اربطهم','Link'),T('لأ','No')))return link(L)};
actions.nrSkip=async key=>{const o=user().noref||[];await saveU({noref:[...o,key]});data.redraw();toast(T('ما رح يطلع مرة ثانية','Will not show again'),{label:T('تراجع','Undo'),fn:async()=>{await saveU({noref:o});data.redraw()}})};
