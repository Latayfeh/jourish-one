/* حساب كان للمحل وصار شخصي: بيترابط بصندوق المحل، بيبلّش من رصيده الحالي، وحركاته القديمة بتطلع جوّاته للعرض بس.
   الحركات بتضل للمحل (تقاريره ما بتتغيّر)، وما بتدخل بالمصاريف الشخصية */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,parseMoney} from './fields.js';
import {pick} from './i18n.js';
import {calc,LINKED} from './shop.js';
import {openRep,kbox} from './repwin.js';
import {held} from './seclock.js';
import {prefs} from './prefs.js';
import {$,esc,norm,actions,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc);
const S={id:'',y:null,q:'',n:100};
const coinOf=b=>b?.open?.c||live('shop').find(x=>x.amount?.c)?.amount.c||'AED',mt=(n,c)=>moneyText({n:Math.round(n),c})+' '+c;
/* كل حركة لمست الصندوق، بأثرها والرصيد بعدها. نفس ترتيب وحساب shop.js */
export function boxRows(id){
  const bank=live('sbox').find(b=>b.kind==='bank')?.id,out=[];let bal=0;
  const ev=live('shop').map((x,i)=>({x,d:x.date||'',o:x.type==='set'?2:x.type==='bkin'||x.type==='bkout'?1:0,i})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.o-b.o||a.i-b.i);
  for(const {x} of ev){const a=x.amount?.n||0;let n=0;
    if(x.type==='bkin'||x.type==='bkout'){if(id!==bank)continue;n=x.type==='bkin'?a:-a}
    else if(x.type==='tr'){if(x.box!==id&&x.to!==id)continue;n=(x.to===id?a:0)-(x.box===id?a:0)}
    else if(x.box!==id)continue;else if(x.type==='set')n=a-bal;else n=x.type==='in'||x.type==='cap'?a:-a;
    bal+=n;out.push({x,n,bal})}
  return out}
const F=()=>KINDS.shop.sections[0].f,opt=(f,v)=>{const o=F()[f].o.find(o=>o[0]===v);return o?pick(o[1]):''};
const kind=x=>x.type==='in'&&opt('cin',x.cin)||x.type==='out'&&opt('cout',x.cout)||opt('type',x.type);
const desc=x=>[x.memo,x.party,x.cont].filter(Boolean).join(' · ');
/* الحساب المربوط بصندوق معيّن، لتنبيه صفحة المحل */
LINKED.of=id=>live('acct').find(a=>a.sbox===id);
const words=s=>norm(String(s||'')).split(/\s+/).filter(w=>w.length>2&&!/^(بنك|مصرف|البنك|المصرف|bank|حساب|المحل|محل|الاسلامي|islamic)$/.test(w));
const free=()=>live('sbox').filter(b=>b.kind==='bank'&&!LINKED.of(b.id));
const alike=(a,b)=>{const W=new Set(words([a.name,a.bank,a.bankEn].join(' ')));return words(b.name).some(w=>W.has(w))};
const table=(L,c,np)=>`<div class="tw"><table class="${np?'stmt':''}"><thead><tr>${[T('التاريخ','Date'),T('النوع','Kind'),T('البيان','Description')].map(h=>`<th>${h}</th>`).join('')}${[T('داخل','In'),T('خارج','Out'),T('الرصيد','Balance')].map(h=>`<th class="num n">${h}</th>`).join('')}</tr></thead><tbody>${L.map(({x,n,bal})=>`<tr><td class="d">${np?`<a href="${KINDS.shop.home}/${esc(x.id)}">`:''}${esc(x.date?dateText(x.date):'—')}${np?'</a>':''}</td><td>${esc(kind(x))}</td><td class="w">${esc(desc(x))}</td><td class="num n pos" dir="ltr">${n>0?esc(moneyText({n,c})):''}</td><td class="num n neg" dir="ltr">${n<0?esc(moneyText({n:-n,c})):''}</td><td class="num n" dir="ltr">${esc(moneyText({n:bal,c}))}</td></tr>`).join('')}</tbody></table></div>`;
const sums=L=>L.reduce((s,r)=>(r.n>0?s[0]+=r.n:s[1]-=r.n,s),[0,0]);
const pickRows=(R,y,q)=>{const k=norm(q||'');return R.filter(r=>(!y||(r.x.date||'').startsWith(y))&&(!k||norm([desc(r.x),kind(r.x),moneyText({n:Math.abs(r.n),c:'AED'}),String(Math.abs(r.n)/100)].join(' ')).includes(k)))};
function list(R,c){const L=pickRows(R,S.y,S.q).reverse(),[i,o]=sums(L);
  return `<p class="mut">${T('العدد','Count')}: <b>${L.length}</b> · ${T('داخل','In')}: <b dir="ltr">${esc(mt(i,c))}</b> · ${T('خارج','Out')}: <b dir="ltr">${esc(mt(o,c))}</b></p>${L.length?table(L.slice(0,S.n),c,1):`<p class="none">${T('ما في حركات بهالاختيار','No moves match')}</p>`}${L.length>S.n?`<p><button class="btn" data-act="lkMore">${T(`كمان (${L.length-S.n})`,`More (${L.length-S.n})`)}</button></p>`:''}`}
function panel(a){
  const b=data.get('sbox',a.sbox);
  if(!b||b._del){if(a.type!=='bank'||held('shop','moves'))return '';const B=free();if(!B.length)return '';const hit=B.some(x=>alike(a,x));if(!hit&&a.country&&a.country!=='AE')return '';
    const btn=`<button class="btn ${hit?'p':'sm'}" data-act="lkOpen" data-v="${esc(a.id)}">🔗 ${T('اربطه بحساب المحل','Link to the shop account')}</button>`;
    return hit?`<section class="panel np"><h2>🏪 ${T('هاد كان حساب للمحل؟','Was this a shop account?')}</h2><p>${T('اربطه، بيبلّش عندك من رصيده الحالي، وبتشوف كل حركاته القديمة هون.','Link it: it starts from its current balance and shows all its old moves here.')}</p><p>${btn}</p></section>`:`<p class="np">${btn}</p>`}
  if(held('shop','moves'))return `<section class="panel np"><p class="mut">🔒 ${T('حركات أيام المحل بتطلع لما تفتح قفل قسم المحل.','Shop-time moves show once the shop section is unlocked.')}</p></section>`;
  if(S.id!==a.id)Object.assign(S,{id:a.id,y:null,q:'',n:100});
  const R=boxRows(b.id),c=coinOf(b),Y=[...new Set(R.map(r=>(r.x.date||'').slice(0,4)).filter(Boolean))].sort().reverse(),end=R.at(-1)?.bal||0;if(S.y===null)S.y=Y[0]||'';
  const moved=a.shopBal!=null&&+a.shopBal!==end;
  return `<section class="panel" id="shoplink" data-op="1"><h2>🏪 ${T('حركات أيام المحل','Moves from the shop days')} (${R.length})</h2>
   <p class="mut">${T('للعرض بس: محسوبة بتقارير المحل، وما بتدخل بمصاريفك الشخصية.','For viewing only: they count in shop reports, not in your personal spending.')} ${esc(b.name||'')}${Y.length?` · <bdi dir="ltr">${Y.at(-1)} – ${Y[0]}</bdi>`:''}</p>
   ${moved?`<p class="info warnbox np">⚠️ ${T('رصيد المحل تغيّر بعد الربط: كان ','The shop balance changed since linking: was ')}<b dir="ltr">${esc(mt(+a.shopBal,c))}</b>${T('، وهلأ ',', now ')}<b dir="ltr">${esc(mt(end,c))}</b> <button class="btn sm" data-act="lkOpen" data-v="${esc(a.id)}">🔄 ${T('حدّث رصيد البداية','Update the starting balance')}</button></p>`:''}
   <div class="k kpis"><div class="main"><small>${T('آخر رصيد بالمحل','Last shop balance')}</small><b dir="ltr">${esc(mt(end,c))}</b></div><div><small>${T('مجموع الداخل','Total in')}</small><b class="pos" dir="ltr">${esc(mt(sums(R)[0],c))}</b></div><div><small>${T('مجموع الخارج','Total out')}</small><b class="neg" dir="ltr">${esc(mt(sums(R)[1],c))}</b></div></div>
   <div class="seg np sly">${[['',T('كل السنوات','All years')],...Y.map(y=>[y,y])].map(([v,l])=>`<button data-act="lkY" data-v="${v}" aria-pressed="${S.y===v}">${l}</button>`).join('')}</div>
   <div class="row start np slq"><input type="search" id="slq" value="${esc(S.q)}" placeholder="${T('ابحث بالبيان أو المبلغ…','Search text or amount…')}" aria-label="${T('بحث بالحركات','Search moves')}"><button class="btn" data-act="lkPrint" data-v="${esc(a.id)}">🖨 ${T('طباعة أو إكسل','Print or Excel')}</button><button class="btn" data-act="lkOff" data-v="${esc(a.id)}">⛓️‍💥 ${T('فك الربط','Unlink')}</button></div><div id="sll">${list(R,c)}</div></section>`}
{const o=KINDS.acct.top;KINDS.acct.top=r=>(o?o(r):'')+panel(r)}
{const o=KINDS.sbox.top;KINDS.sbox.top=r=>{const a=LINKED.of(r.id);return (a?`<p class="info">🔗 ${T('هالحساب صار شخصي، وحركاته الجديدة بتتسجّل على:','This account is personal now; new moves go to:')} <a href="${KINDS.acct.home}/${esc(a.id)}"><b>${esc(a.name||'?')}</b></a></p>`:'')+(o?o(r):'')}}
const redo=()=>{const a=data.get('acct',S.id),e=$('#sll');if(a&&e)e.innerHTML=list(boxRows(a.sbox),coinOf(data.get('sbox',a.sbox)))};
actions.lkY=v=>{S.y=v;S.n=100;data.redraw()};actions.lkMore=()=>{S.n+=200;redo()};
document.addEventListener('input',e=>{if(e.target.id==='slq'){S.q=e.target.value;S.n=100;redo()}});
actions.lkPrint=id=>{const a=data.get('acct',id),b=data.get('sbox',a?.sbox);if(!b)return;const R=boxRows(b.id),c=coinOf(b);
  openRep({icon:'🏪',title:T('حركات أيام المحل','Shop-time moves')+' – '+(a.name||b.name),dates:true,from:S.y?S.y+'-01-01':'',to:S.y?S.y+'-12-31':'',build:o=>{const L=pickRows(R,'',S.q).filter(r=>(!o.from||(r.x.date||'')>=o.from)&&(!o.to||(r.x.date||'')<=o.to)),[i,u]=sums(L);
    return {sub:S.q?'🔍 '+S.q:'',html:kbox([[T('العدد','Count'),String(L.length)],[T('داخل','In'),mt(i,c),'pos'],[T('خارج','Out'),mt(u,c),'neg'],[T('الرصيد بالآخر','Closing balance'),mt(L.at(-1)?.bal||0,c)]])+table(L,c).replace('<div class="tw">','').replace(/<\/div>$/,'')}}})};
const save=async(id,f,msg)=>{const a=data.get('acct',id),was=Object.fromEntries(Object.keys(f).map(k=>[k,a[k]??'']));await data.save('acct',id,f);toast(msg,{label:T('تراجع','Undo'),fn:async()=>{await data.save('acct',id,was);data.redraw()}});data.redraw()};
actions.lkOff=id=>save(id,{sbox:'',shopBal:''},T('انفك الربط. الرصيد الافتتاحي ما تغيّر.','Unlinked. The opening balance was not changed.'));
actions.lkOpen=id=>{
  const a=data.get('acct',id);if(!a)return;const B=a.sbox?[data.get('sbox',a.sbox)]:free();if(!B[0])return;const first=B.find(b=>alike(a,b))||B[0],d=$('#dlg');
  if(d.open)d.close();d.className='ask npd';d.setAttribute('aria-label',T('ربط بحساب المحل','Link to the shop account'));
  d.innerHTML=`<h2>🔗 ${T('ربط بحساب المحل','Link to the shop account')}</h2>${B.length>1?`<label for="slb">${T('أي حساب بالمحل؟','Which shop account?')}</label><select id="slb">${B.map(b=>`<option value="${esc(b.id)}" ${b===first?'selected':''}>${esc(b.name)}</option>`).join('')}</select>`:`<p>🏪 <b>${esc(first.name)}</b></p>`}
   <label for="slo">${T('من أي رصيد يبلّش عندك؟','Which balance does it start from?')}</label><input id="slo" inputmode="decimal" dir="ltr" autocomplete="off"><p class="mut" id="sli"></p>
   <p class="mut">${T('الرقم طالع من حساب المحل. إذا كشف البنك بيقول غيره، اكتب رقم البنك.','This comes from the shop. If the bank says otherwise, type the bank figure.')}</p><p class="late" id="sle" role="alert"></p>
   <div class="row"><button type="button" class="btn" data-x="no">${T('إلغاء','Cancel')}</button><button type="button" class="btn p" data-x="ok">🔗 ${T('اربط','Link')}</button></div>`;
  const q=s=>d.querySelector(s),cur=()=>data.get('sbox',q('#slb')?.value||first.id),fill=()=>{const R=boxRows(cur().id),c=coinOf(cur()),e=R.at(-1)?.bal||0;q('#slo').value=(e/(10**(moneyText({n:0,c}).split('.')[1]||'').length)).toString();
    q('#sli').textContent=T(`${R.length} حركة، من ${dateText(R[0]?.x.date||'')||'—'} لـ ${dateText(R.at(-1)?.x.date||'')||'—'}`,`${R.length} moves, ${dateText(R[0]?.x.date||'')||'—'} to ${dateText(R.at(-1)?.x.date||'')||'—'}`)+(a.open?.n?' · '+T('الرصيد الافتتاحي المكتوب هلأ ','Opening balance now ')+mt(a.open.n,a.open.c)+T(' وبيتبدّل',' and is replaced'):'');q('#sle').textContent=a.coin!==c?T(`عملة الحساب ${a.coin} وعملة المحل ${c}. لازم يكونوا نفس العملة.`,`Currencies differ: ${a.coin} and ${c}.`):''};
  if(q('#slb'))q('#slb').onchange=fill;fill();q('[data-x=no]').onclick=()=>d.close();
  q('[data-x=ok]').onclick=async()=>{const b=cur(),c=coinOf(b);if(a.coin!==c)return;let m;try{m=parseMoney(q('#slo').value,c)}catch{m=null}if(!m)return void(q('#sle').textContent=T('الرصيد مش مكتوب صح','Check the balance'));
    d.close();await save(id,{sbox:b.id,shopBal:boxRows(b.id).at(-1)?.bal||0,open:{n:m.n,c}},T('✓ انربط، وحركاته القديمة صارت هون','✓ Linked; its old moves are here'))};
  d.showModal()};
