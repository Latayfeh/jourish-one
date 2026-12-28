/* شاشة الجرد الموحّدة لصندوق البيت: تاريخ، كل العملات بجدول واحد، سعر كل عملة، والمجموع بالدرهم وبعملة كل دولة.
   boxc = جرد واحد: date، ty (open افتتاحية / cnt جرد)، fix، at (يوم العدّ)، r أسعار العملات بالدرهم، box الصندوق (الفاضي = كل الصناديق سوا، قبل الفصل)، rows [{a حساب، n المعدود، b رصيد الموقع، g اللي تجاهلناه، o مصاري ناس}].
   الفرق بينحسب على رصيد يوم الجرد مش رصيد اليوم. تسوية الافتتاحية = move بطرف واحد + adj، فما بتدخل بمصروف ولا دخل */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {newId} from './crypto.js';
import {effect,HOME,flag,isShut} from './money.js';
import {convert} from './fx.js';
import {options,moneyText,dateText,decimals,titleOf,west,coinFlag} from './fields.js';
import {prefs} from './prefs.js';
import {held} from './seclock.js';
import {openRep,kbox} from './repwin.js';
import {rateOn} from './cashbox.js';
import {boxInfo,boxOf,here,cashName} from './boxes.js';
import {$,esc,actions,changes,toast,ask,pDate} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,B='AED',mt=(n,c)=>moneyText({n,c})+' '+c,G=(k,i)=>{const r=data.get(k,i);return r&&!r._del?r:null};
const cn=c=>{try{return new Intl.DisplayNames(prefs.lang,{type:'currency'}).of(c)}catch{return c}},cy=c=>{try{return flag(c)+new Intl.DisplayNames(prefs.lang,{type:'region'}).of(c)}catch{return c||''}};
const cf=c=>[coinFlag(c),cn(c)].filter(Boolean).join(' ');
KINDS.boxc={g:'main',icon:'🧮',one:['جرد الصندوق','Cash count']};KINDS.boxc.name=c=>tyN(c)+' · '+bxN(c)+' · '+dateText(c.date);KINDS.boxc.locked=()=>!!held('accounts','box');
/* ---- الحساب ---- */
export const prevDay=d=>new Date(Date.parse(d+'T00:00:00Z')-864e5).toISOString().slice(0,10);
/* يوم الرصيد: الافتتاحية بتاريخ قديم = آخر اليوم اللي قبلها. اليوم أو بعده = يوم العدّ نفسه */
export const endOf=(ty,d,at)=>ty==='open'?(d>=at?at:prevDay(d)):d,adjOf=(ty,d)=>ty==='open'?prevDay(d):d;
/* رصيد كل حساب بنهاية يوم الرصيد، بلا فروقات هالجرد نفسه. تسويات سابقة بتاريخ لقدّام محسوبة */
const inC=(c,x)=>{const E=endOf(c.ty,c.date,c.at),A=[E,adjOf(c.ty,c.date)].sort()[1];return (x.date||'')<=E||!!x.adj&&x.date<=A};
export function balOn(c){const M=new Map(data.list('acct').map(a=>[a.id,a.open?.n||0]));
  for(const x of data.list('tx')){if(x._del||c.id&&x.bc===c.id||!inC(c,x))continue;for(const [i,n] of effect(x))if(M.has(i))M.set(i,M.get(i)+n)}return M}
/* 200*5+100*3 : بيرجّع أصغر وحدة بالعملة. الفاضي null والغلط NaN */
export function countVal(s,c){s=west(s).replace(/[,\s]/g,'').replace(/[×xX]/g,'*');if(!s)return null;if(!/^\d*\.?\d+(\.(?=[+*-]|$))?([+*-]\d*\.?\d+)*$/.test(s)&&!/^\d+\.$/.test(s))return NaN;
  const v=s.split(/(?=[+-])/).reduce((t,p)=>{const g=p[0]==='-'?-1:1;return t+g*p.replace(/^[+-]/,'').split('*').reduce((m,x)=>m*Number(x),1)},0),n=v*10**decimals(c),r=Math.round(n);return Number.isSafeInteger(r)&&r>=0&&Math.abs(n-r)<1e-4?r:NaN}
const aed=(n,c,q)=>c===B?n:q>0?Math.round(n/10**decimals(c)*q*100):null;
const day=d=>d>today()?today():d,auto=(c,d)=>{if(c===B)return 1;const v=convert(1e6*10**decimals(c),c,B,day(d));return v?+(v/1e8).toPrecision(6):0};
/* الصناديق: إلي، وبعدها مصاري الناس. نفس العملة ورا بعض */
const acs=()=>{const L=data.list('acct').filter(a=>!a._del&&(S.ids?.includes(a.id)||a.type==='cash'&&!a._arc&&(!S.box||boxOf(a)===S.box))),k=a=>(a.coin===B?'0':'1')+a.coin+(a.country||'');return L.map(a=>({a,o:!!(a.owner||a.trust)})).sort((x,y)=>x.o-y.o||k(x.a).localeCompare(k(y.a)))};
export const counts=()=>data.list('boxc').filter(c=>!c._del).sort((a,b)=>b.date.localeCompare(a.date)||(b.at||'').localeCompare(a.at||''));
const inBox=(c,b)=>(c.box||'')===(b||''),bxN=c=>c.box?boxInfo(c.box)?.name||'':T('كل الصناديق','All boxes');
/* آخر جرد لصندوق، ومعه الجرد القديم اللي كان لكل الصناديق سوا */
export const lastFor=b=>counts().filter(c=>c.box?c.box===b:(c.rows||[]).some(r=>{const a=G('acct',r.a);return a&&boxOf(a)===b})).map(c=>c.at||c.date).sort().pop()||'';
/* تصليح رصيد حساب بإيدك: الجرد المحفوظ ما بيعتبره حركة متأخرة. x الحركة، أو null إذا تغيّر الافتتاحي */
export const keepOps=(a,d,x)=>counts().filter(c=>(c.rows||[]).some(r=>r.a===a)&&(!x||inC(c,x))).map(c=>['boxc',c.id,{rows:c.rows.map(r=>r.a===a?{...r,g:(r.g||0)+d}:r)}]);
/* حركة انضافت أو تغيّرت بتاريخ قبل الجرد بعد ما انحفظ */
export function stale(c){const M=balOn(c);return (c.rows||[]).filter(r=>G('acct',r.a)&&M.get(r.a)-(r.g||0)!==r.b).map(r=>({r,by:M.get(r.a)-(r.g||0)-r.b}))}
/* حركات الفرق لكل الأسطر: اللي ما إله فرق بتنشال حركته */
function txOps(c){const W=[],D=adjOf(c.ty,c.date),on=c.ty==='open'||c.fix,want=new Map();
  if(on)for(const r of c.rows){const d=r.n-r.b;if(d)want.set('bc-'+c.id+'-'+r.a,{r,d})}
  for(const x of data.list('tx'))if(x.bc===c.id&&!x._del&&!want.has(x.id))W.push(['tx',x.id,{_del:true}]);
  for(const [id,{r,d}] of want){const a=data.get('acct',r.a),o=data.get('tx',id),f={type:c.ty==='open'?'move':d<0?'out':'in',adj:c.ty==='open',bc:c.id,date:D,amount:{n:Math.abs(d),c:a.coin},from:d<0?r.a:'',to:d<0?'':r.a,memo:[c.ty==='open'?T('رصيد افتتاحي حسب الجرد','Opening balance from the count')+' '+dateText(c.date):T('فرق جرد الصندوق','Cash count difference'),c.memo].filter(Boolean).join(' · '),_del:false};
    if(!f.adj)delete f.adj;if(!o){delete f._del;for(const k of ['from','to'])if(!f[k])delete f[k]}else if(!f.adj&&o.adj)f.adj=false;
    if(!o||Object.keys(f).some(k=>JSON.stringify(f[k])!==JSON.stringify(o[k]??(k==='_del'?false:''))))W.push(['tx',id,f])}
  return W}
export const undoOf=W=>W.map(([k,id,f])=>{const o=data.get(k,id);return o?[k,id,Object.fromEntries(Object.keys(f).map(x=>[x,o[x]??(x==='_del'?false:'')]))]:[k,id,{_del:true}]});
const shutBy=W=>W.some(([k,id,f])=>k==='tx'&&(isShut(f.date)||isShut(data.get('tx',id)?.date)));
/* ---- الشاشة ---- */
let S=null,V='',CMP='',busy=false,AT='';
/* كل صندوق إله جرده اللي عم ينكتب */
const SS=new Map(),sync=()=>{const h=here();if(h!==AT){SS.set(AT,S);S=SS.get(h)||null;AT=h;on=false;V='';CMP=''}};
const blank=()=>{const m=today().slice(5,7),y=+today().slice(0,4),box=here(),ny=(m==='12'?y+1:y)+'-01-01',near=(m==='12'||m==='01')&&!counts().some(c=>inBox(c,box)&&c.ty==='open'&&c.date===ny);return {id:'',box,d:near?ny:today(),ty:near?'open':'cnt',fix:false,at:today(),n:{},g:{},r:{},hand:{},add:[],memo:'',say:''}};
const touched=()=>!!S&&(Object.values(S.n).some(Boolean)||S.add.length>0);
let on=false;export const counting=()=>{sync();return on||!!V};
addEventListener('hashchange',()=>{if(!/^#\/accounts\/box/.test(location.hash)){on=false;V=''}});
const top=()=>{data.redraw();scrollTo(0,0)};
actions.bxCnt=()=>{if(!S||S.id)S=blank();on=true;V='';top()};
actions.bcNew=()=>{S=blank();on=true;V='';top()};
actions.bcBack=()=>{on=false;V='';top()};
actions.bcDrop=async()=>{if(touched()&&!await ask(T('تمسح اللي كتبته بهالجرد؟ ما انحفظ منه شي.','Discard what you typed? Nothing was saved.'),T('امسح','Discard'),T('لا','No')))return;S=null;on=false;top()};
const cur=()=>({id:S.id,ty:S.ty,date:S.d,at:S.at});
const rateOf=c=>c===B?1:S.hand[c]!==undefined?+west(S.hand[c])||0:S.r[c]||auto(c,S.d);
/* كل أسطر الشاشة محسوبة */
function calc(){const M=balOn(cur()),L=[...acs().map(({a,o})=>({id:a.id,a,o,c:a.coin,cc:S.box?boxInfo(S.box)?.cc||'':a.country||'',b:(M.get(a.id)||0)-(S.g[a.id]||0),s:S.n[a.id]||''})),...S.add.map(x=>({id:x.k,x,c:x.c,cc:x.cc,b:null,s:S.n[x.k]||''}))];
  for(const r of L){r.n=countVal(r.s,r.c);r.ok=r.n!==null&&!Number.isNaN(r.n);r.q=rateOf(r.c);r.v=r.ok?aed(r.n,r.c,r.q):null;r.df=r.ok&&r.b!==null?r.n-r.b:null}return L}
/* المجاميع: بالدرهم، لكل دولة بعملتها، ولكل عملة إلها أكثر من صندوق */
export function totals(R,q){const X=R.filter(r=>!r.o),sum=X.reduce((s,r)=>s+(r.v||0),0),site=X.reduce((s,r)=>s+(r.b===null?r.v||0:aed(r.b,r.c,r.q)||0),0),miss=[...new Set(X.filter(r=>r.v===null).map(r=>r.c))],by=new Map(),cu=new Map();
  for(const r of X){const h=HOME[r.cc]||B,y=by.get(r.cc)||by.set(r.cc,{cc:r.cc,h,v:0,k:0}).get(r.cc);y.v+=r.v||0;y.k++;const z=cu.get(r.c)||cu.set(r.c,{c:r.c,n:0,k:0}).get(r.c);z.n+=r.n;z.k++}
  for(const y of by.values()){const p=q(y.h);y.l=y.h===B?y.v:p>0?Math.round(y.v/100/p*10**decimals(y.h)):null}
  return {sum,site,miss,by:[...by.values()],cu:[...cu.values()].filter(z=>z.k>1),oth:R.filter(r=>r.o).reduce((s,r)=>s+(r.v||0),0),no:R.filter(r=>r.o).length,df:X.filter(r=>r.df).length}}
const totHtml=t=>`<div class="bct"><div class="k kpis"><div class="main"><small>💵 ${T('المجموع بالدرهم','Total in AED')}</small><b dir="ltr">${esc(mt(t.sum,B))}</b></div><div><small>${T('بالموقع','On the site')}</small><b dir="ltr">${esc(mt(t.site,B))}</b></div><div><small>${T('الفرق','Difference')}</small><b dir="ltr" class="${t.sum<t.site?'neg':t.sum>t.site?'pos':''}">${t.sum===t.site?'✓ 0':esc(mt(t.sum-t.site,B))}</b></div></div>
  ${t.by.length&&!(t.by.length===1&&t.by[0].h===B)?`<div class="bcl">${t.by.map(y=>`<div><span>${esc(cy(y.cc))} <small class="mut">${T(`عملات: ${y.k}`,`currencies: ${y.k}`)}</small></span><b dir="ltr">${y.l===null?'—':esc(mt(y.l,y.h))}</b></div>`).join('')}</div>`:''}
  ${t.cu.length?`<p class="mut">${T('نفس العملة بأكثر من صندوق:','Same currency in several boxes:')} ${t.cu.map(z=>`<b><bdi dir="ltr">${esc(mt(z.n,z.c))}</bdi></b>`).join(' · ')}</p>`:''}
  ${t.no?`<p class="mut">🔐 ${T('مصاري الناس، مش داخلة بالمجموع:','Other people’s money, not in the total:')} <b><bdi dir="ltr">${esc(mt(t.oth,B))}</bdi></b></p>`:''}
  ${t.miss.length?`<p class="info warnbox">⚠ ${T('بلا سعر، ومش داخلة بالمجموع:','No rate, not in the total:')} ${esc(t.miss.map(cn).join('، '))}</p>`:''}</div>`;
const dfT=r=>r.df===null?(r.x&&r.ok?T('جديدة','new'):''):r.df===0?'✓':(r.df>0?'+':'')+mt(r.df,r.c),dfC=r=>r.df?r.df<0?'neg':'pos':'';
const vT=r=>r.v===null?(r.ok?'—':''):mt(r.v,B);
const opt=(t,v)=>options({t}).map(o=>`<option value="${esc(o.v)}" ${o.v===v?'selected':''}>${esc((o.i?o.i+' ':'')+(t==='coin'?o.v+' – '+(o.d||''):o.l))}</option>`).join('');
const hint=()=>{const E=endOf(S.ty,S.d,S.at);return S.ty==='open'?T(`رصيد ${dateText(S.d)} بيبلش زي المعدود. المقارنة مع رصيد الموقع لآخر ${dateText(E)}، والفرق ما بينحسب مصروف ولا دخل.`,`The balance on ${dateText(S.d)} starts as counted. Compared with the site balance at the end of ${dateText(E)}. Not counted as spending or income.`):T(`المقارنة مع رصيد الموقع لآخر ${dateText(E)}. اللي سجّلته بعده ما بيتأثر.`,`Compared with the site balance at the end of ${dateText(E)}. Later entries are not affected.`)};
function editBody(){const L=calc(),seen=new Set(),own=L.filter(r=>!r.o),oth=L.filter(r=>r.o),
  row=r=>{const f=!seen.has(r.c);seen.add(r.c);const l=r.x?T('العملة الجديدة','New currency'):r.a.name||cn(r.c);
   return `<tr data-r="${esc(r.id)}"><td class="bcc">${r.x?`<span class="bca">${S.box?'':`<select data-change="bcAdd" data-k="${esc(r.id)}:cc" aria-label="${T('الدولة','Country')}">${opt('country',r.cc)}</select>`}<select data-change="bcAdd" data-k="${esc(r.id)}:c" aria-label="${T('العملة','Currency')}">${opt('coin',r.c)}</select><button type="button" class="ib" data-act="bcDel" data-v="${esc(r.id)}" aria-label="${T('شيل السطر','Remove')}">✕</button></span>`:`<b>${esc(cf(r.c))}</b><small class="mut">${esc([S.box?'':cy(r.a.country),cashName(r.a),r.o&&r.a.owner?titleOf('person',data.get('person',r.a.owner)):''].filter(Boolean).join(' · '))}</small>`}</td>
   <td class="num" data-l="${T('بالموقع','On the site')}" dir="ltr">${r.b===null?'—':esc(mt(r.b,r.c))}</td><td class="bci" data-l="${T('المعدود','Counted')}"><input class="bcn" data-id="${esc(r.id)}" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(r.s)}" aria-label="${esc(T('المعدود: ','Counted: ')+l)}"></td>
   <td class="num bcd ${dfC(r)}" data-l="${T('الفرق','Difference')}" dir="ltr">${esc(dfT(r))}</td><td class="bci" data-l="${T('السعر بالدرهم','AED rate')}">${r.c===B?'1':f?`<input class="bcr" data-show="1" data-c="${esc(r.c)}" inputmode="decimal" dir="ltr" autocomplete="off" value="${esc(S.hand[r.c]??(r.q||''))}" aria-label="${esc(T('سعر ','Rate of ')+cn(r.c))}">`:`<span class="mut" data-q="${esc(r.c)}" dir="ltr">${r.q||'—'}</span>`}</td>
   <td class="num bcv" data-l="${T('بالدرهم','In AED')}" dir="ltr">${esc(vT(r))}</td></tr>`},
  tbl=R=>`<table class="stmt bcs"><thead><tr><th>${T('العملة','Currency')}</th><th class="num">${T('بالموقع','On the site')}</th><th>${T('المعدود','Counted')}</th><th class="num">${T('الفرق','Difference')}</th><th>${T('السعر بالدرهم','AED rate')}</th><th class="num">${T('بالدرهم','In AED')}</th></tr></thead><tbody>${R.map(row).join('')}</tbody></table>`;
  const ty=(v,l)=>`<button type="button" data-act="bcTy" data-v="${v}" aria-pressed="${S.ty===v}">${l}</button>`;
  return `<p class="row start np"><button class="btn" data-act="bcBack">‹ ${T('رجوع للصندوق','Back to the box')}</button><button class="btn" data-act="bcDrop">🧹 ${T('امسح وابدأ من جديد','Discard')}</button></p>
  <section class="panel bcp"><h2>🧮 ${S.id?T('تعديل جرد','Edit a count'):T('جرد','Count')} · ${esc(bxN(S))}</h2>
   <div class="bch"><label>${T('التاريخ','Date')}<input id="bcd" type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" data-change="bcD" value="${dateText(S.d)}"></label><div class="seg" role="group" aria-label="${T('النوع','Type')}">${ty('open','⚖️ '+T('افتتاحية','Opening'))}${ty('cnt','🧮 '+T('جرد عادي','Regular count'))}</div><button type="button" class="btn" data-act="bcFx">💱 ${T(`اجلب أسعار ${dateText(day(S.d))}`,`Get rates of ${dateText(day(S.d))}`)}</button></div>
   <p class="mut">${esc(hint())}</p>${S.d>today()?`<p class="mut">💱 ${T('أسعار هداك اليوم لسا ما طلعت، فالمحسوب آخر سعر. لما ييجي اليوم افتح الجرد وحدّثها.','Rates for that day are not out yet, so the latest is used. Update them when the day comes.')}</p>`:''}<p class="mut" id="bcs" role="status">${esc(S.say)}</p>
   ${own.length?tbl(own):`<p class="none">${T('الصندوق فاضي. ضيف أول عملة.','Empty. Add the first currency.')}</p>`}
   <p class="np"><button type="button" class="btn" data-act="bcPlus">＋ ${T('ضيف عملة','Add a currency')}</button></p>
   ${oth.length?`<h3>🔐 ${T('مصاري الناس عندك (برّا المجموع)','Other people’s money (not in the total)')}</h3>${tbl(oth)}`:''}
   <p class="mut">${T('العملة اللي خلصت اكتبلها 0، والفاضية يعني ما عدّيتها. بتقدر تكتب العدّ كحساب: 200*5+100*3','Type 0 for a currency that ran out; empty means not counted. You can type a sum: 200*5+100*3')}</p></section>
  <section class="panel"><div id="bctot">${totHtml(totals(L.filter(r=>r.ok),rateOf))}</div>
   ${S.ty==='cnt'?`<label class="ck bcf"><input type="checkbox" id="bcfix" data-change="bcFix" ${S.fix?'checked':''}> <span>${T('سجّل الفرق صرف أو قبض، حتى يصير الرصيد زي المعدود','Record the difference as spent or received, so the balance matches')}<small class="mut">${T('بلا العلامة بينحفظ الجرد بس، والرصيد ما بيتغيّر.','Without it only the count is saved.')}</small></span></label>`:''}
   <div class="f"><label for="bcm">${T('ملاحظة (اختياري)','Note (optional)')}</label><input id="bcm" autocomplete="off" dir="auto" maxlength="120" value="${esc(S.memo)}"></div><p class="err" id="bcer" role="alert"></p>
   <p class="row start"><button type="button" class="btn p" data-act="bcSave">💾 ${T('احفظ الجرد','Save the count')}</button></p></section>`}
function live(){const L=calc();for(const r of L){const e=document.querySelector(`tr[data-r="${CSS.escape(r.id)}"]`);if(!e)continue;const d=e.querySelector('.bcd');d.className='num bcd '+dfC(r);d.textContent=Number.isNaN(r.n)?'؟':dfT(r);e.querySelector('.bcv').textContent=vT(r);e.querySelector('.bcn').classList.toggle('bad',Number.isNaN(r.n));const q=e.querySelector('[data-q]');if(q)q.textContent=r.q||'—'}
  const o=$('#bctot');if(o)o.innerHTML=totHtml(totals(L.filter(r=>r.ok),rateOf))}
document.addEventListener('input',e=>{if(!S||!on)return;const i=e.target;if(i.matches?.('.bcn'))S.n[i.dataset.id]=i.value;else if(i.matches?.('.bcr'))S.hand[i.dataset.c]=i.value;else if(i.id==='bcm'){S.memo=i.value;return}else return;live()});
/* Enter بينقل على العملة اللي بعدها */
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches?.('.bcn'))return;e.preventDefault();const L=[...document.querySelectorAll('.bcn')];(L[L.indexOf(e.target)+1]||$('#bcm'))?.focus()});
changes.bcD=i=>{const d=pDate(i.value);if(!d||d>today()&&S.ty==='cnt'){i.classList.add('bad');return toast(d?T('الجرد العادي ما بيكون بتاريخ لقدّام','A regular count cannot be in the future'):T('التاريخ مش صحيح','Check the date'))}S.d=d;S.r={};S.say='';data.redraw()};
changes.bcFix=i=>{S.fix=i.checked};
changes.bcAdd=i=>{const [k,f]=i.dataset.k.split(':'),x=S.add.find(x=>x.k===k);if(!x)return;x[f]=i.value;if(f==='cc'&&HOME[i.value])x.c=HOME[i.value];data.redraw();autoFx(x.c)};
actions.bcTy=v=>{S.ty=v;if(v==='cnt'&&S.d>today())S.d=today();S.r={};data.redraw()};
actions.bcPlus=()=>{const k='new'+newId();const cc=S.box?boxInfo(S.box)?.cc||'AE':'AE';S.add.push({k,cc,c:[...(S.box&&HOME[cc]?[HOME[cc]]:[]),'USD','EUR','SAR','JOD','ILS','AED'].find(c=>!acs().some(x=>x.a.coin===c)&&!S.add.some(x=>x.c===c))||'USD'});data.redraw();setTimeout(()=>document.querySelector(`.bcn[data-id="${k}"]`)?.focus(),80);autoFx(S.add.at(-1).c)};
actions.bcDel=k=>{S.add=S.add.filter(x=>x.k!==k);delete S.n[k];data.redraw()};
/* أسعار اليوم المختار لكل العملات: من المحفوظ، وإلا من النت (بيطلع التاريخ بس) */
async function rates(C,d){const r={},no=[],near=[];for(const c of C){if(c===B)continue;const k=await rateOn(c,day(d)),q=k?auto(c,d):0;if(q)r[c]=q;if(!q)no.push(c);else if(k===2)near.push(c)}return {r,say:[no.length?T('ما لقيت سعر: ','No rate: ')+no.map(cn).join('، '):'',near.length?T('أقرب سعر محفوظ، مش سعر نفس اليوم: ','Nearest saved rate: ')+near.map(cn).join('، '):'',!no.length&&!near.length?T('✓ أسعار ','✓ Rates of ')+dateText(day(d)):''].filter(Boolean).join(' · ')}}
/* عملة انضافت: سعرها بييجي لحاله، إلا إذا انكتب بالإيد */
let FX=Promise.resolve();
const autoFx=c=>{const s=S,d=s.d;if(c===B||s.hand[c]!==undefined||s.r[c])return;FX=FX.then(async()=>{const say=m=>{s.say=m;const e=$('#bcs');if(e)e.textContent=m},ok=()=>S===s&&on&&s.d===d;if(!ok())return;say(T('⏳ عم بجيب سعر ','⏳ Getting the rate of ')+cn(c)+'…');
  const X=await rates([c],d);if(!ok())return;if(s.hand[c]===undefined&&X.r[c]){s.r[c]=X.r[c];const i=document.querySelector(`.bcr[data-c="${c}"]`);if(i)i.value=X.r[c]}say(X.r[c]?cn(c)+': '+X.say:X.say+' · '+T('اكتبه بإيدك بخانة السعر','type it in the rate field'));live()}).catch(e=>console.warn('box fx',e?.name))};
actions.bcFx=async()=>{if(busy)return;busy=true;const s=S,e=$('#bcs');if(e)e.textContent=T('⏳ عم بجيب الأسعار…','⏳ Getting rates…');try{const X=await rates(new Set(calc().map(r=>r.c)),s.d);if(S!==s)return;for(const c in X.r)delete s.hand[c];Object.assign(s.r,X.r);s.say=X.say;s.rd=day(s.d);data.redraw()}finally{busy=false}};
actions.bcSave=async()=>{if(busy)return;const err=(m,id)=>{$('#bcer').textContent=m;if(id)document.querySelector(`.bcn[data-id="${CSS.escape(id)}"]`)?.focus()},dt=pDate($('#bcd').value);if(!dt||dt!==S.d)return err(T('التاريخ مش صحيح','Check the date'));
  const L=calc(),bad=L.find(r=>Number.isNaN(r.n)),R=L.filter(r=>r.ok);if(bad)return err(T('في مبلغ مش صحيح','An amount is not valid'),bad.id);if(!R.length)return err(T('اكتب مبلغ واحد على الأقل','Enter at least one amount'),L[0]?.id);
  const nw=L.filter(r=>r.x),e0=nw.find(r=>!r.ok);if(e0)return err(T('اكتب مبلغ العملة الجديدة، أو شيل سطرها','Enter the new currency’s amount, or remove the row'),e0.id);
  const dup=nw.find(r=>L.some(y=>y!==r&&!y.o&&y.c===r.c&&(S.box||y.cc===r.cc)));if(dup)return err(T(`${cn(dup.c)} موجودة بالجدول. اكتب المبلغ جنبها.`,`${cn(dup.c)} is already listed.`),dup.id);
  const id=S.id||newId(),W=[],rows=[],r={};for(const x of L)if(x.c!==B&&x.q>0)r[x.c]=x.q;
  for(const x of R){let a=x.id,b=x.b;if(x.x){a=newId();b=x.n;W.push(['acct',a,{type:'cash',country:x.cc,coin:x.c,...(S.box?{bx:S.box}:{}),name:(S.box?boxInfo(S.box).name:T('صندوق البيت','Home cash'))+' – '+cn(x.c),open:{n:x.n,c:x.c},openD:adjOf(S.ty,S.d)>S.at?S.at:adjOf(S.ty,S.d),...(x.v!==null?{openAed:{n:x.v,c:B}}:{})}])}rows.push({a,n:x.n,b,...(S.g[a]?{g:S.g[a]}:{}),...(x.o?{o:1}:{}),...(x.x?{w:1}:{})})}
  const c={id,...(S.box?{box:S.box}:{}),date:S.d,ty:S.ty,fix:S.fix,at:S.at,rd:S.rd||day(S.d),r,rows,memo:S.memo.trim()},TX=txOps({...c,rows:rows.filter(x=>!x.w)});if(shutBy(TX))return err(T('هالشهر مقفول، وما بتنضاف عليه حركة.','This month is locked.'));
  const {id:_,...f}=c;W.push(['boxc',id,{...f,_del:false}],...TX);const U=undoOf(W);
  busy=true;try{await data.saveAll(W);const n=rows.filter(x=>x.n!==x.b).length;S=null;on=false;V=id;CMP='';toast(n?T(`✓ انحفظ الجرد، وفي فرق بـ ${n}`,`✓ Saved, ${n} with a difference`)+(TX.length?T(' وانضبط الرصيد',', balance set'):''):T('✓ انحفظ، والجرد مطابق','✓ Saved, the count matches'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);V='';data.redraw()}});top()}finally{busy=false}};
/* ---- جرد محفوظ ---- */
const viewRows=c=>(c.rows||[]).map(r=>{const a=data.get('acct',r.a);if(!a)return null;const q=a.coin===B?1:c.r?.[a.coin]||0;return {id:r.a,a,o:!!r.o,c:a.coin,cc:c.box?boxInfo(c.box)?.cc||'':a.country||'',b:r.b,n:r.n,q,v:aed(r.n,a.coin,q),df:r.n-r.b,ok:true,x:r.w}}).filter(Boolean);
const tyN=c=>c.ty==='open'?'⚖️ '+T('رصيد افتتاحي','Opening balance'):'🧮 '+T('جرد','Count');
const qOf=c=>x=>x===B?1:c.r?.[x]||auto(x,c.date);
const totOf=c=>totals(viewRows(c),qOf(c));
function paper(c,p){const L=viewRows(c),t=totals(L,qOf(c)),P=p?new Map(p.rows.map(r=>[r.a,r.n])):null,tb=(R,h)=>`<h3>${h}</h3><table class="stmt bcs"><thead><tr><th>${T('العملة','Currency')}</th><th class="num">${T('بالموقع','On the site')}</th><th class="num">${T('المعدود','Counted')}</th><th class="num">${T('الفرق','Difference')}</th>${P?`<th class="num">${T('جرد','Count')} ${esc(dateText(p.date))}</th><th class="num">${T('التغيّر','Change')}</th>`:''}<th class="num">${T('السعر','Rate')}</th><th class="num">${T('بالدرهم','In AED')}</th></tr></thead><tbody>${R.map(r=>{const o=P?.get(r.id);return `<tr><td class="bcc"><b>${esc(cf(r.c))}</b><small class="mut">${esc([c.box?'':cy(r.a.country),cashName(r.a)].filter(Boolean).join(' · '))}</small></td><td class="num" data-l="${T('بالموقع','On the site')}" dir="ltr">${r.x?T('جديدة','new'):esc(mt(r.b,r.c))}</td><td class="num" data-l="${T('المعدود','Counted')}" dir="ltr"><b>${esc(mt(r.n,r.c))}</b></td><td class="num ${dfC(r)}" data-l="${T('الفرق','Difference')}" dir="ltr">${esc(r.x?'—':dfT(r))}</td>${P?`<td class="num" data-l="${esc(dateText(p.date))}" dir="ltr">${o===undefined?'—':esc(mt(o,r.c))}</td><td class="num" data-l="${T('التغيّر','Change')}" dir="ltr">${o===undefined?'—':o===r.n?'=':esc((r.n>o?'+':'')+mt(r.n-o,r.c))}</td>`:''}<td class="num" data-l="${T('السعر','Rate')}" dir="ltr">${r.q||'—'}</td><td class="num" data-l="${T('بالدرهم','In AED')}" dir="ltr">${esc(vT(r))}</td></tr>`}).join('')}</tbody></table>`,own=L.filter(r=>!r.o),oth=L.filter(r=>r.o);
  return `${totHtml(t)}${p?`<p class="mut">${T('المجموع بجرد','Total on')} ${esc(dateText(p.date))}: <bdi dir="ltr">${esc(mt(totOf(p).sum,B))}</bdi></p>`:''}${own.length?tb(own,'💵 '+T('الصندوق','The box')):''}${oth.length?tb(oth,'🔐 '+T('مصاري الناس (برّا المجموع)','Other people’s money (not in the total)')):''}<p class="mut">${T('الأسعار بتاريخ','Rates of')} ${esc(dateText(c.rd||c.date))}${c.at&&c.at!==c.date?' · '+T('العدّ يوم','Counted on')+' '+esc(dateText(c.at)):''}${c.memo?' · '+esc(c.memo):''}</p>`}
const staleBox=c=>{const X=stale(c);if(!X.length)return '';return `<div class="info warnbox np"><p>⚠ ${T('بعد ما حفظت الجرد، انضافت أو تعدّلت حركات بتاريخ قبله، فتغيّر رصيد الموقع:','Entries dated before this count were added or changed later:')} ${X.map(x=>{const a=data.get('acct',x.r.a);return `<b>${esc(cf(a.coin))}</b> <bdi dir="ltr">${esc((x.by>0?'+':'')+mt(x.by,a.coin))}</bdi>`}).join(' · ')}</p><p class="row start"><button class="btn p sm" data-act="bcRe" data-v="${esc(c.id)}">⚖️ ${T('صارت قبل العدّ: أعد الضبط','Before counting: set again')}</button><button class="btn sm" data-act="bcOk" data-v="${esc(c.id)}">${T('صارت بعد العدّ: خلّيه','After counting: keep')}</button></p></div>`};
function viewBody(c){const O=counts().filter(x=>x.id!==c.id&&inBox(x,c.box)),p=O.find(x=>x.id===CMP);
  return `<p class="row start np"><button class="btn" data-act="bcBack">‹ ${T('رجوع للصندوق','Back to the box')}</button><button class="btn p" data-act="bcPrint" data-v="${esc(c.id)}">🖨 ${T('طباعة','Print')}</button><button class="btn" data-act="bcEdit" data-v="${esc(c.id)}">✏️ ${T('تعديل','Edit')}</button><button class="btn" data-act="bcRm" data-v="${esc(c.id)}">🗑 ${T('حذف','Delete')}</button></p>
  ${staleBox(c)}${c.date>(c.rd||c.date)&&today()>c.rd?`<p class="info np">💱 ${T('الأسعار المحفوظة أقدم من تاريخ الجرد.','The saved rates are older than the count date.')} <button class="btn sm" data-act="bcRd" data-v="${esc(c.id)}">${T(`حدّثها ليوم ${dateText(day(c.date))}`,`Update to ${dateText(day(c.date))}`)}</button></p>`:''}
  <section class="panel bcp"><h2>${tyN(c)} · ${esc(bxN(c))} · ${esc(dateText(c.date))}</h2>${O.length?`<p class="np"><label>${T('قارن مع','Compare with')} <select data-change="bcCmp"><option value="">—</option>${O.map(x=>`<option value="${esc(x.id)}" ${x.id===CMP?'selected':''}>${esc(dateText(x.date))} · ${esc(tyN(x))}</option>`).join('')}</select></label></p>`:''}${paper(c,p)}</section>`}
changes.bcCmp=i=>{CMP=i.value;data.redraw()};
actions.bcOpen=id=>{V=id;CMP='';on=false;top()};
actions.bcPrint=id=>{const c=G('boxc',id);if(c)openRep({title:tyN(c).slice(2).trim()+' '+bxN(c)+' · '+dateText(c.date),icon:'🧮',land:!!CMP,build:()=>({html:paper(c,CMP&&G('boxc',CMP))})})};
actions.bcEdit=async id=>{const c=G('boxc',id);if(!c)return;if(touched()&&!S.id&&!await ask(T('في جرد ثاني بدأته وما انحفظ. تمسحه؟','Another count is unsaved. Discard it?'),T('امسحه','Discard'),T('لا','No')))return;
  S={...blank(),id,box:c.box||'',ids:c.rows.map(r=>r.a),d:c.date,ty:c.ty,fix:!!c.fix,at:c.at||c.date,rd:c.rd,r:{...c.r},memo:c.memo||'',n:Object.fromEntries(c.rows.map(r=>[r.a,moneyText({n:r.n,c:data.get('acct',r.a)?.coin||B})])),g:Object.fromEntries(c.rows.filter(r=>r.g).map(r=>[r.a,r.g]))};V='';on=true;top()};
actions.bcRm=async id=>{const c=G('boxc',id);if(!c||!await ask(T(`أحذف جرد ${dateText(c.date)}؟ التسوية اللي عملها بتنشال، والرصيد بيرجع زي ما كان قبله.`,`Delete the ${dateText(c.date)} count? Its adjustment is removed too.`),T('احذف','Delete'),T('لا','No')))return;
  const W=[['boxc',id,{_del:true}],...data.list('tx').filter(x=>x.bc===id&&!x._del).map(x=>['tx',x.id,{_del:true}])];if(shutBy(W))return toast(T('هالشهر مقفول.','This month is locked.'));const U=undoOf(W);await data.saveAll(W);V='';toast(T('انحذف الجرد','Count deleted'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});top()};
actions.bcRe=async id=>{const c=G('boxc',id);if(!c)return;const M=balOn(c),rows=c.rows.map(r=>G('acct',r.a)?{...r,b:M.get(r.a)-(r.g||0),...(r.w?{w:0}:{})}:r),W=[['boxc',id,{rows}],...txOps({...c,rows:rows.filter(r=>G('acct',r.a))})];if(shutBy(W))return toast(T('هالشهر مقفول.','This month is locked.'));const U=undoOf(W);await data.saveAll(W);toast(T('✓ انضبط الرصيد من جديد','✓ Balance set again'),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(U);data.redraw()}});data.redraw()};
actions.bcOk=async id=>{const c=G('boxc',id);if(!c)return;const M=balOn(c);await data.save('boxc',id,{rows:c.rows.map(r=>G('acct',r.a)?{...r,g:M.get(r.a)-r.b}:r)});data.redraw()};
actions.bcRd=async id=>{const c=G('boxc',id);if(!c||busy)return;busy=true;try{const X=await rates(new Set(viewRows(c).map(r=>r.c)),c.date);await data.save('boxc',id,{r:{...c.r,...X.r},rd:day(c.date)});toast(X.say);data.redraw()}finally{busy=false}};
export function countBody(){if(V){const c=G('boxc',V);if(c)return viewBody(c);V=''}if(!S)S=blank();return editBody()}
/* على صفحة الصندوق: زر الجرد، واللي انحفظ من قبل */
export const countBar=()=>`<p class="row start np"><button class="btn p" data-act="bxCnt">🧮 ${touched()&&!S.id?T('كمّل الجرد اللي بدأته','Continue the count'):T('جرد أو رصيد افتتاحي','Count or opening balance')}</button></p>`;
export function countList(b=''){const L=counts().filter(c=>inBox(c,b));if(!L.length)return '';return `<section class="panel"><h2>📚 ${b?T('الجرد المحفوظ','Saved counts'):T('جرد كل الصناديق سوا (قبل الفصل)','Counts of all boxes together')} (${L.length})</h2><ul class="recs">${L.map(c=>{const t=totOf(c),x=stale(c).length;return `<li><button type="button" class="bcli" data-act="bcOpen" data-v="${esc(c.id)}"><span><b>${tyN(c)} · ${esc(dateText(c.date))}</b><small class="mut">${T(`عملات: ${c.rows.length}`,`currencies: ${c.rows.length}`)} · ${t.df?T(`فرق بـ ${t.df}`,`${t.df} differ`):T('مطابق','matches')}</small></span>${x?`<span class="badge late">⚠ ${T('تغيّر','changed')}</span>`:''}<b class="num" dir="ltr">${esc(mt(t.sum,B))}</b></button></li>`}).join('')}</ul></section>`}
