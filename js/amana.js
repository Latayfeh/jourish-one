/* العُهد والأمانات بصفحة وحدة: «أمانات عندي» (مصاري ناس معي أوصّلها) و«عُهد عند غيري» (حسابات نوعها عهدة).
   الأمانة = جهة صفتها 💼، وحركاتها حركات عادية «مع شخص»: أخذت = وصلتني، أعطيت = سلّمت. بلا دفتر ثاني. */
import {KINDS,AM} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,titleOf,dn} from './fields.js';
import {balances,effect} from './money.js';
import {countries} from './ccbar.js';
import {S as LS,loadS} from './lg_shim.js';
import {lgHas} from './lg.js';
import {whoOf} from './lgss.js';
import {prefill} from './form.js';
import {newId} from './crypto.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,H='#/daily/custody',TAG='أمانة / عهدة';
const live=k=>data.list(k).filter(r=>!r._arc),m=(n,c)=>moneyText({n,c})+' '+c,pn=id=>titleOf('person',data.get('person',id)),an=id=>{const a=id&&data.get('acct',id);return a?KINDS.acct.name?.(a)||a.name:''};
/* اللي كانت أمانة بالقديم: بينعرف شخصها بالموقع الجديد حتى لو انعمل بلا صفة. محفوظة لحد ما تتغيّر البيانات */
let memo={k:null};
function olds(){if(!lgHas('people'))return new Set();try{loadS()}catch{return new Set()}
  const k=LS.people,n=data.list('tx').length+':'+data.list('person').length;if(memo.k===k&&memo.n===n)return memo.v;
  const v=new Set(k.filter(p=>p?.tag===TAG).map(p=>whoOf({pid:p.id,name:p.name})).filter(Boolean));memo={k,n,v};return v}
const isAm=p=>!!p&&!p._del&&!p._arc&&((p.roles||[]).includes('am')||olds().has(p.id));
AM.is=id=>isAm(data.get('person',id));
const list=()=>live('person').filter(isAm).sort((a,b)=>titleOf('person',a).localeCompare(titleOf('person',b),'ar'));
const BARE=()=>T('— بدون حصة','— No share');
/* وصل / انصرف / الباقي لكل عملة، ومين دفع ومين استلم، والحصص */
export function amSum(id){
  const R=data.list('tx').filter(x=>x.type==='ppl'&&x.person===id&&x.amount?.n).sort((a,b)=>String(a.date).localeCompare(String(b.date))),C={},src=new Map(),dst=new Map(),F=new Map(),rows=[];
  const add=(M,k,c,n)=>{const q=k+'|'+c,y=M.get(q)||{k,c,n:0};y.n+=n;M.set(q,y)};
  for(const x of R){const c=x.amount.c,n=x.amount.n,inn=x.dir==='take',y=C[c]||(C[c]={inn:0,out:0}),who=x.via?pn(x.via):T('مباشرة','Direct');
    if(inn)y.inn+=n;else y.out+=n;add(inn?src:dst,who,c,n);
    const fk=(x.fund||'')+'|'+c,f=F.get(fk)||{k:x.fund||BARE(),c,inn:0,out:0};if(inn)f.inn+=n;else f.out+=n;F.set(fk,f);
    rows.push({x,inn,who:x.via?pn(x.via):'',bal:y.inn-y.out,acc:an(inn?x.to:x.from)})}
  return {rows,C,src:[...src.values()],dst:[...dst.values()],F:[...F.values()],hasF:R.some(x=>x.fund),last:rows.at(-1)?.x.date||''}}
const left=C=>Object.entries(C).map(([c,y])=>{const n=y.inn-y.out;return n?`<b class="num ${n<0?'late':''}" dir="ltr">${esc(m(Math.abs(n),c))}</b> <small class="${n<0?'late':'mut'}">${n<0?T('دافع من جيبي','Paid from my pocket'):T('باقي عندي','Still with me')}</small>`:`<b>${T('خلصت ✓','Settled ✓')}</b> <small class="mut">${c}</small>`}).join('<br>')||`<small class="mut">${T('ما في حركات','No moves')}</small>`;
const btns=p=>`<button class="btn sm p" data-act="amIn" data-v="${esc(p.id)}">📥 ${T('استلمت للأمانة','Received')}</button><button class="btn sm" data-act="amOut" data-v="${esc(p.id)}">📤 ${T('سلّمت منها','Delivered')}</button>`;
const tb=(h,r)=>`<div class="tw"><table class="stmt"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.join('')}</tbody></table></div>`,td=(n,c)=>`<td class="num" dir="ltr">${n?esc(m(n,c)):''}</td>`;
function card(p,same){const s=amSum(p.id);
  return `<section class="panel amx"><div class="amh"><div><h3><a href="${H}/${esc(p.id)}">💼 ${esc(titleOf('person',p))}</a></h3><small class="mut">${esc([p.memo,s.last?T('آخر حركة ','Last move ')+dateText(s.last):''].filter(Boolean).join(' · '))}</small>${same?`<p class="late"><small>⚠ ${T('في عهدة عند غيرك بنفس الاسم. تأكد إنها مش نفس المصاري مسجّلة مرتين.','A custody account has the same name. Check it is not the same money twice.')}</small></p>`:''}</div><div class="aml">${left(s.C)}</div></div>
   ${Object.entries(s.C).map(([c,y])=>`<p class="amv"><span>📥 ${T('وصل','In')} <b dir="ltr">${esc(m(y.inn,c))}</b></span><span>📤 ${T('انصرف','Out')} <b dir="ltr">${esc(m(y.out,c))}</b></span></p>`).join('')}
   <div class="row start np">${btns(p)}<a class="btn sm" href="${H}/${esc(p.id)}">📄 ${T('الكشف','Statement')}</a></div></section>`}
export function amanaBody(){
  const L=list(),B=balances(),A=live('acct').filter(a=>a.type==='cus'),tot={},G=new Map(),mine={},names=new Set(A.map(a=>norm(a.holder?pn(a.holder):a.name)));
  for(const p of L){for(const [c,y] of Object.entries(amSum(p.id).C))mine[c]=(mine[c]||0)+y.inn-y.out;const k=p.country||'';(G.get(k)||G.set(k,[]).get(k)).push(p)}
  for(const a of A)tot[a.coin]=(tot[a.coin]||0)+(B.get(a.id)||0);
  const last=new Map();for(const x of live('tx'))for(const [id] of effect(x))if(!last.has(id)||x.date>last.get(id))last.set(id,x.date);
  const k=(i,t,O,note)=>`<div><small>${i} ${t}</small>${Object.entries(O).filter(y=>y[1]).map(([c,n])=>`<b class="num ${n<0?'late':''}" dir="ltr">${esc(m(n,c))}</b>`).join('')||'<b>0</b>'}<small class="mut">${note}</small></div>`;
  return `<div class="k kpis amk">${k('💼',T('أمانات عندي','Trusts with me'),mine,T(`${L.length} أمانة`,`${L.length} trusts`))}${k('🤝',T('عُهد عند غيري','With others'),tot,T(`${A.length} عهدة`,`${A.length} accounts`))}</div>
   <div class="row start np"><button class="btn p" data-act="amNew">＋ ${T('أمانة جديدة عندي','New trust with me')}</button><a class="btn" href="${KINDS.acct.home}/new">＋ ${T('عهدة جديدة عند حدا','New custody with someone')}</a><a class="btn" href="${H}/ext">📁 ${T('عُهد خارجية','External custody')}</a></div>
   <h2 class="amt">💼 ${T('أمانات عندي','Trusts with me')}</h2><p class="mut">${T('مصاري وصلتك من ناس لتوصّلها لغيرهم. اللي دفع واللي استلم ما بتتأثر أرصدتهم معك.','Money people gave you to pass on. The payer and receiver balances are not affected.')}</p>
   ${[...G].sort((a,b)=>(a[0]?0:1)-(b[0]?0:1)||a[0].localeCompare(b[0])).map(([c,P])=>`${G.size>1||c?`<h3 class="amc0">${c?esc(dn('region',c)):'🌍 '+T('بلا دولة','No country')} (${P.length})</h3>`:''}${P.map(p=>card(p,names.has(norm(titleOf('person',p))))).join('')}`).join('')||`<section class="panel mut">${T('ما في أمانات. اكبس «＋ أمانة جديدة عندي».','No trusts yet.')}</section>`}
   <h2 class="amt">🤝 ${T('عُهد عند غيري','Custody with others')}</h2><p class="mut">${T('مصاري إلك مع حدا بيصرف منها عنك. الرصيد = اللي لسا معه.','Your money held by someone who spends for you. Balance = what they still hold.')}</p>
   ${tb([T('العهدة','Custody'),T('مع مين','Held by'),T('الباقي معه','Balance'),T('آخر حركة','Last move')],A.map(a=>{const n=B.get(a.id)||0;return `<tr><td><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(an(a.id))}</a></td><td>${a.holder?`<a href="${KINDS.person.home}/${esc(a.holder)}">${esc(pn(a.holder))}</a>`:''}</td><td class="num ${n<0?'late':''}" dir="ltr">${esc(m(n,a.coin))}</td><td>${last.has(a.id)?esc(dateText(last.get(a.id))):''}</td></tr>`}))}`}
/* كشف أمانة وحدة: نفس تقرير القديم، وبينطبع من زر الطباعة فوق */
export function amanaOne(id){const p=data.get('person',id);if(!isAm(p))return null;const s=amSum(id);
  const by=(t,L)=>L.length?`<section class="panel"><h2>${t}</h2>${tb([T('مين','Who'),T('المبلغ','Amount')],L.sort((a,b)=>b.n-a.n).map(y=>`<tr><td>${esc(y.k)}</td>${td(y.n,y.c)}</tr>`))}</section>`:'';
  return `<p class="np"><a class="btn sm" href="${H}">↩ ${T('كل العُهد والأمانات','All')}</a></p><section class="panel amx"><div class="amh"><div><h2>💼 ${esc(titleOf('person',p))}</h2><small class="mut">${esc(p.memo||'')}</small></div><div class="aml">${left(s.C)}</div></div>
   <div class="row start np">${btns(p)}<a class="btn sm" href="${KINDS.person.home}/${esc(id)}/edit">✏️ ${T('تعديل','Edit')}</a><a class="btn sm" href="${KINDS.person.home}/${esc(id)}">👤 ${T('صفحتها','Page')}</a></div>
   ${tb([T('التاريخ','Date'),T('البيان','Memo'),T('من / لمين','From / to'),...(s.hasF?[T('الحصة','Share')]:[]),T('الحساب','Account'),'📥 '+T('وصل','In'),'📤 '+T('انصرف','Out'),T('الباقي','Left')],s.rows.map(r=>`<tr><td><a href="${KINDS.tx.home}/${esc(r.x.id)}">${esc(dateText(r.x.date||'--'))}</a></td><td>${esc(r.x.memo||'')}</td><td>${esc(r.who)}</td>${s.hasF?`<td>${esc(r.x.fund||'')}</td>`:''}<td>${esc(r.acc)}</td>${td(r.inn?r.x.amount.n:0,r.x.amount.c)}${td(r.inn?0:r.x.amount.n,r.x.amount.c)}<td class="num ${r.bal<0?'late':''}" dir="ltr">${esc(m(r.bal,r.x.amount.c))}</td></tr>`))}</section>
   ${s.hasF?`<section class="panel"><h2>📂 ${T('الحصص','Shares')}</h2>${tb([T('الحصة','Share'),T('وصل','In'),T('انصرف','Out'),T('الباقي','Left')],s.F.map(f=>`<tr><td>${esc(f.k)}</td>${td(f.inn,f.c)}${td(f.out,f.c)}<td class="num ${f.inn<f.out?'late':''}" dir="ltr">${esc(m(f.inn-f.out,f.c))}</td></tr>`))}</section>`:''}
   ${by('📥 '+T('مين دفع','Who paid'),s.src)}${by('📤 '+T('مين استلم','Who received'),s.dst)}`}
const go=(id,dir)=>{const p=data.get('person',id);if(!p)return;const back=location.hash;prefill('tx',{type:'ppl',person:id,dir,moved:true},p.country||'',back)};
actions.amIn=id=>go(id,'take');actions.amOut=id=>go(id,'give');
actions.amNew=()=>{const d=$('#dlg'),C=[...new Set([...countries(),'AE','JO','PS'])];d.className='edit';d.setAttribute('aria-label',T('أمانة جديدة','New trust'));
  d.innerHTML=`<div class="dh"><b>💼 ${T('أمانة جديدة عندي','New trust with me')}</b><button class="ib" data-act="closeDlg" aria-label="${T('إغلاق','Close')}">✕</button></div><form data-form="amNew" novalidate>
   <label class="fld"><span>${T('اسم الأمانة','Name')} *</span><input id="amn" dir="auto" autocomplete="off"></label><label class="fld"><span>${T('الدولة','Country')}</span><select id="amc">${C.map(c=>`<option value="${c}">${esc(dn('region',c))}</option>`).join('')}</select></label>
   <label class="fld"><span>${T('شو قصتها؟ (اختياري)','Note (optional)')}</span><input id="amm" dir="auto" autocomplete="off"></label><p class="err" id="ame" role="alert"></p><div class="row start"><button class="btn p">💾 ${T('حفظ','Save')}</button></div></form>`;if(!d.open)d.showModal();$('#amn').focus()};
forms.amNew=async()=>{const name=$('#amn').value.trim().replace(/\s+/g,' '),err=x=>{$('#ame').textContent=x};if(!name)return err(T('اكتب اسم الأمانة','Enter a name'));
  /* نفس الاسم موجود كشخص: أمانة لحالها باسم أوضح، عشان ما تختلط حركاته الخاصة مع الأمانة */
  if(live('person').some(p=>norm(p.name)===norm(name)))return err(T('في شخص بنفس الاسم. سمّيها باسم أوضح، مثلاً «أمانة '+name+'»، عشان ما تختلط مع حسابه.','A person has this name. Use a clearer one.'));
  const id=newId(),memo=$('#amm').value.trim();try{await data.save('person',id,{name,roles:['am'],org:true,country:$('#amc').value,...(memo?{memo}:{})});$('#dlg').close();toast(T('✓ انضافت الأمانة','✓ Added'));data.redraw()}catch(e){console.error(e);err(T('ما انحفظت، جرّب مرة ثانية','Not saved'))}};
