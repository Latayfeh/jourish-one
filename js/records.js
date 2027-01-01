/* القائمة وعرض السجل والمحذوفات والتذكيرات: وحدة لكل الأنواع */
import {heldKind} from './seclock.js';
import {KINDS,fieldsOf,nextDue,today,tpOf,isOrg,TP} from './kinds.js';
import {stBox,showField,isEmpty,items,itemName,dateText,titleOf,moneyText} from './fields.js';
import {head as personHead,family,face,deadBox,tyBox,HOME} from './people.js';
import * as data from './data.js';
import {columns,sums,listRep,viewRep} from './repwin.js';
import {keyOf,cmpKey} from './sort.js';
import {convert} from './fx.js';
import {twinMap} from './clean.js';
import {clip,fileField} from './attach.js';
import {when,ago} from './fmt.js';
import {conflictBox} from './syncui.js';
import {ck,selBar} from './sel.js';
import {empFace} from './faces.js';
import {OLD} from './templates.js';
import {gallery,paintThumbs} from './viewer.js';
import {t,pick} from './i18n.js';
import {sumBox} from './sumbar.js';
import {recShut} from './money.js';
import {$,esc,norm,toast,ask,actions,changes,chime,pDate,viewOf} from './ui.js';
const L={},st=k=>L[k]||={q:'',tag:'',from:'',to:'',arc:false,n:60,p:{},mk:false,s:localStorage.getItem('j1.sort.'+k)||''};
/* البحث والفلتر والفرز بكل قائمة: الفاضي ما بينحسب */
const BL=JSON.stringify({q:'',tag:'',from:'',to:'',arc:false,n:60,p:{},mk:false,s:''}),SK='j1.sort.';
viewOf(()=>Object.fromEntries(Object.entries(L).filter(([k,{sc,...s}])=>JSON.stringify({...s,p:Object.fromEntries(Object.entries(s.p).filter(x=>x[1]))})!==BL)),v=>{for(const k in L)delete L[k];Object.assign(L,v)},{});
viewOf(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(SK)).map(k=>[k,localStorage.getItem(k)])),v=>{for(const k of Object.keys(localStorage))if(k.startsWith(SK))localStorage.removeItem(k);for(const k in v)localStorage.setItem(k,v[k])},{});
/* الفرز: s.s = «a» أو «d» وبعدها العمود (@ = الاسم). الفاضي بيضل بالآخر بالاتجاهين */
const colId=c=>c.f||c.l,colsOf=(k,R)=>{const C=columns(k,R);return KINDS[k].lead?.cols?.(C,R)||C};
function sorted(k,R){
  const s=st(k),d=s.s[0]==='d'?-1:1,id=s.s.slice(1);if(!id)return R;let f;
  if(id==='#')f=r=>KINDS[k].num?.v(r)||'';else if(id==='@')f=r=>keyOf(KINDS[k].lead?.s?.(r)??titleOf(k,r));else{const c=colsOf(k,R).find(c=>colId(c)===id);if(!c)return R;f=c.p?r=>keyOf(titleOf('person',data.get('person',r[c.p]))):c.m?r=>{const m=c.m(r);if(!m?.c)return '';return convert(m.n,m.c,'AED')??m.n}:r=>keyOf(c.v(r))}
  return R.map((r,i)=>[f(r),i,r]).sort((a,b)=>cmpKey(a[0],b[0],d)||a[1]-b[1]).map(x=>x[2])}
/* قوائم الفلتر: كل القيم المسجّلة بالخانة */
const picks=(k,f)=>{const F=fieldsOf(k)[f],M=new Map();for(const r of data.list(k))if(!!r._arc===st(k).arc&&!isEmpty(r[f])){const v=String(r[f]);if(!M.has(v))M.set(v,showField(F,r[f]))}return [...M].sort((a,b)=>a[1].localeCompare(b[1]))};
const has=r=>k=>Array.isArray(r[k])?r[k]:r[k]?[r[k]]:[];
function rows(k){
  const K=KINDS[k],s=st(k),F=fieldsOf(k),w=norm(s.q);
  const mk=s.mk&&k==='person'?twinMap():null,/* فلتر محسوب من صفحة ثانية (الإحصائيات) */fl=s.p['~']&&K.flt?.(s.p['~'])||(()=>true);
  const oz=k==='person'&&s.sc==='o';
  return sorted(k,data.list(k).filter(r=>!!r._arc===s.arc&&(k!=='person'||isOrg(r)===oz)&&(!mk||mk.has(r.id))&&Object.keys(s.p).every(f=>!s.p[f]||(f==='~'?fl(r):String(r[f]??'')===s.p[f]))&&(!K.only||K.only(r))&&(!s.tag||(oz?(TP[s.tag]?tpOf(r):r.tp)===s.tag:has(r)(K.filter).includes(s.tag)))&&(!K.dates||((!s.from||r[K.dates]>=s.from)&&(!s.to||r[K.dates]<=s.to)))&&(!w||norm(Object.keys(F).filter(f=>!isEmpty(r[f])).map(f=>showField(F[f],r[f])).join(' ')).includes(w)))
    .sort((a,b)=>K.asc?titleOf(k,a).localeCompare(titleOf(k,b)):K.sort?String(b[K.sort]||'').localeCompare(String(a[K.sort]||''))||b._t-a._t:b._t-a._t));
}
/* صورة السطر: صورة الشخص، شعار الجهة أو البنك، وإلا رمز النوع */
const TY={bank:'🏦',cash:'💵',card:'💳',cus:'💼',wallet:'👛'};
const img=(p,cls='')=>`<span class="av pv ${cls}" aria-hidden="true"><img alt="" class="r${p.r||0}" data-th="${esc(p.i)}" data-g="${esc(p.g)}"></span>`;
/* الاسم بدون كلمة بنك أو شركة وبدون أل التعريف، وبيتطابق إذا واحد جوّا الثاني */
const core=v=>norm(v||'').replace(/\b(bank|co|company)\b/gi,' ').split(/[\s\-–_.,()]+/).filter(w=>w&&!OLD.orgW.test(w)).map(w=>w.replace(OLD.alW,'')).join(' ').trim();
const same=(a,b)=>{const x=core(a),y=core(b);return !!x&&!!y&&(x===y||(' '+y+' ').includes(' '+x+' ')||(' '+x+' ').includes(' '+y+' '))};
export const logoOf=(what,v)=>{if(!v)return null;return data.list('logo').find(x=>!x._del&&x.logo?.[0]&&(what==='country'?x.what==='country'&&x.country===v:x.what===what&&same(x.name,v)))?.logo[0]||null};
/* شعار صندوق الكاش: نفس الاسم أول، وإلا اسم جوّا الثاني بكلمتين أو أكثر. KINDS.cbox.logo من boxes.js */
export const boxLogo=N=>{const L=data.list('logo').filter(x=>!x._del&&x.logo?.[0]&&x.what!=='country'&&x.name).map(x=>[core(x.name),x]),K=N.map(core).filter(Boolean),in2=(a,b)=>a.includes(' ')&&(' '+b+' ').includes(' '+a+' ');
  return (L.find(([a])=>a&&K.includes(a))||L.find(([a])=>a&&K.some(k=>in2(a,k)||in2(k,a))))?.[1].logo[0]||null};
const bankLogo=r=>{if(r.logo?.[0])return r.logo[0];if(r.type==='cash')return KINDS.cbox?.logo?.(r)||null;const L=logoOf('bank',r.bank)||(r.type!=='bank'&&r.type!=='card'?null:logoOf('bank',r.name));if(L)return L;const b=norm(r.bank||'');return b?data.list('acct').find(x=>!x._del&&x.logo?.[0]&&(norm(x.bank||'')===b||same(x.bank,r.bank)))?.logo[0]:null};
/* البنك إله شعار محفوظ (على حساب ثاني أو بقسم الشعارات): ما في داعي ينطلب كمان مرة */
KINDS.acct.known=v=>!!bankLogo({...v,logo:null});KINDS.acct.pic=r=>pic('acct',r);
export function pic(k,r){if(k==='marriage')return `<span class="duo">${[r.h,r.w].map(id=>face(data.get('person',id)||{})).join('')}</span>`;if(k==='semp')return empFace(r);if(k==='person'){if(r.photo?.[0])return face(r);const L=logoOf('org',r.name||r.full);return L?img(L,'lgo'):isOrg(r)?`<span class="ic">${TP[tpOf(r)][0]}</span>`:face(r)}
  if(k==='acct'){const l=bankLogo(r);if(l)return img(l,'lgo');const b=(r.bank||'').trim();return b&&(r.type==='bank'||r.type==='card')?`<span class="ic bnk h${[...b].reduce((h,c)=>h+c.charCodeAt(0),0)%8}">${esc([...b.replace(new RegExp('^('+t('bankW')+')\\s*','i'),'').replace(new RegExp('^'+t('alW'),'i'),'')][0]||'🏦')}</span>`:`<span class="ic">${TY[r.type]||KINDS[k].icon}</span>`}
  const f=Object.entries(fieldsOf(k)).find(([n,x])=>x.t==='files'&&/photo|logo|pic/.test(n)&&r[n]?.[0]);if(f)return img(r[f[0]][0]);
  /* سجل لشخص (حركة، وثيقة، عقد…): صورة الشخص بدل الأيقونة */
  const w=!['prop','car','logo','stage'].includes(k)&&Object.entries(fieldsOf(k)).find(([n,x])=>x.t==='person'&&r[n]),p=w&&data.get('person',r[w[0]]);return p&&!p._del?face(p):`<span class="ic">${KINDS[k].icon}</span>`}
/* رقم القيد (أو الكود) يمين الاسم بكل أشكال القائمة */
const nnB=(k,r)=>{const v=KINDS[k].num?.v(r);return v?`<span class="nnb" dir="ltr">${esc(v)}</span> `:''};
const rowBtns=(k,r)=>{const K=KINDS[k];return `<a class="ib" href="${K.home}/${esc(r.id)}/edit" aria-label="${esc(t('edit'))}" title="${esc(t('edit'))}">✏️</a><button class="ib" data-act="rArchive" data-v="${k}/${esc(r.id)}" aria-label="${esc(t(r._arc?'unarchive':'archive'))}" title="${esc(t(r._arc?'unarchive':'archive'))}">${r._arc?'↩':'🗄️'}</button><button class="ib" data-act="rDelL" data-v="${k}/${esc(r.id)}" aria-label="${esc(t('del'))}" title="${esc(t('del'))}">🗑</button>`};
/* خانة شخص بالجدول: صورته واسمه، والكبسة بتفتح ملفه */
const who=id=>{const p=data.get('person',id);return `<td class="lt1 lwho">${p?`<a href="${KINDS.person.home}/${esc(id)}">${face(p)}<b>${esc(titleOf('person',p))}</b></a>`:'—'}</td>`};
/* مين بينك وبينه حساب: علامة جنب الاسم بتفتح كشفه */
function dealers(){const S=new Set(),add=(k,...F)=>{if(heldKind(k)||KINDS[k].locked?.())return;for(const r of data.list(k))if(!r._del)for(const f of F)if(r[f])S.add(r[f])};
  if(!heldKind('tx'))for(const x of data.list('tx'))if(!x._del&&x.type==='ppl'&&x.person)S.add(x.person);add('lease','tenant');add('vbill','who');add('cost','who');add('deal','who');
  /* مصاريف عليه بس (مش دين): إشارة ثانية */
  S.sp=new Set(heldKind('tx')?[]:data.list('tx').filter(x=>!x._del&&!x._arc&&x.type==='out'&&x.mem&&x.who!==x.mem&&x.amount?.n).map(x=>x.mem));return S}
const dealB=(D,r)=>(D?.has(r.id)?`<button type="button" class="dlb np" data-act="openRep" data-v="full:${esc(r.id)}" title="${esc(t('dlbTip'))}">💰 ${t('dlb')}</button>`:'')+(D?.sp.has(r.id)?`<button type="button" class="dlb np" data-act="openRep" data-v="full:${esc(r.id)}" title="${esc(t('dlbTip'))}">🧾 ${t('pSpent')}</button>`:'');
const count=s=>[s.q,s.tag,s.from,s.to,...Object.values(s.p)].filter(Boolean).length;
const mark=(M,r)=>M?.has(r.id)?` <a class="dupm" href="#/settings/clean" title="${esc(t('dupM',{x:M.get(r.id)}))}">⚠ ${esc(t('dupM',{x:M.get(r.id)}))}</a>`:'';
function sortBar(k,R){const s=st(k),id=s.s.slice(1),dn=s.s[0]==='d',C=colsOf(k,R).filter(c=>!c.b&&!c.last),pr=KINDS[k].pair;
  return `<span class="sob np"><select id="rs" data-change="rSortS" data-k="${k}" aria-label="${esc(t('soBy'))}"><option value="">↕ ${t('soBy')}: ${t('soDef')}</option>${pr?'':`<option value="@" ${id==='@'?'selected':''}>${t('soName')}</option>`}${C.map(c=>`<option value="${esc(colId(c))}" ${colId(c)===id?'selected':''}>${esc(c.l)}</option>`).join('')}</select>${id?`<button class="ib" data-act="rSortD" data-v="${k}" title="${esc(t(dn?'soDown':'soUp'))}" aria-label="${esc(t(dn?'soDown':'soUp'))}">${dn?'↓':'↑'}</button>`:''}</span>`}
const sth=(k,c)=>{const s=st(k),on=s.s.slice(1)===colId(c);return `<button class="soh" data-act="rSort" data-v="${esc(k+':'+colId(c))}" title="${esc(t('soCol',{x:c.l}))}">${esc(c.l)}${on?s.s[0]==='d'?' ↓':' ↑':''}</button>`};
/* قسم لكل حالة بترتيب ثابت (الزواج: قائم، طلاق، وفاة). السهم بيضبّه وبيضل زي ما تركته */
const shut=x=>localStorage.getItem('j1.split.'+x)==='0';
document.addEventListener('toggle',e=>{const b=e.target?.dataset?.sp;if(b&&e.target.isConnected)localStorage.setItem('j1.split.'+b,e.target.open?'1':'0')},true);
/* تقسيم الأشخاص: حسب الصفة أو حي/متوفي. كل شخص بفئة وحدة، والمتوفي دايماً مع المتوفين */
const PGO=['fam','friend','worker','sup','ten','party'],pgOf=()=>localStorage.getItem('j1.pgrp')??'role';
const pgOn=()=>st('person').sc!=='o'&&!st('person').tag&&!!pgOf();
function pGroups(R){const o=Object.fromEntries(fieldsOf('person').roles.o),by=pgOf(),G=new Map(),dead=r=>r.roles?.includes('dead')||!!r.dod;
  const add=(id,n,r)=>(G.get(id)||G.set(id,[id,n,[]]).get(id))[2].push(r);if(by==='role')for(const id of [...PGO,...Object.keys(o).filter(x=>!PGO.includes(x)&&x!=='dead'),''])G.set(id,[id||'no',id?pick(o[id]||[id,id]):t('pgNo'),[]]);else G.set('live',['live',t('pgLive'),[]]);G.set('dead',['dead',pick(o.dead),[]]);
  for(const r of R)add(dead(r)?'dead':by==='life'?'live':[...G.keys()].find(id=>id&&id!=='dead'&&r.roles?.includes(id))||'','',r);return [...G.values()].filter(x=>x[2].length)}
const pgBar=R=>{const by=pgOf(),any=pgOn()&&R.length;return `<span class="sob np"><select data-change="pgSet" aria-label="${esc(t('pgBy'))}">${[['role','pgRole'],['life','pgLife'],['','pgOff']].map(([v,l])=>`<option value="${v}" ${v===by?'selected':''}>🗂 ${t(l)}</option>`).join('')}</select></span>${any?`<button class="btn np" data-act="pgAll" data-v="1">▾ ${t('pgOpen')}</button><button class="btn np" data-act="pgAll" data-v="0">▸ ${t('pgShut')}</button>`:''}`};
changes.pgSet=i=>{localStorage.setItem('j1.pgrp',i.value);st('person').n=60;redo('person')};
actions.pgAll=v=>{for(const [id] of pGroups(rows('person')))localStorage.setItem('j1.split.person:'+id,v);redo('person')};
function body(k,sub0,cx){
  const K=KINDS[k],s=st(k),R=sub0||rows(k),TM=cx?cx.TM:k==='person'?twinMap():null,DL=cx?cx.DL:k==='person'?dealers():null,F=fieldsOf(k),n=count(s),sub=K.pair?['st','date','end']:k==='person'?['nick','rel','trade','phone']:Object.keys(F).filter(f=>f!==K.title&&!['long','yes','time','files'].includes(F[f].t)),clips=r=>Object.keys(F).filter(f=>F[f].t==='files').reduce((n,f)=>n+(r[f]?.length||0),0);
  const V0=localStorage.getItem('j1.view.'+k),V=K.fold&&V0!=='table'?'who':V0||(K.gview?'who':matchMedia('(min-width:701px)').matches?'table':'list'),vb=`<span class="seg vsw">${[...(K.gview?[['who',K.gview.i||'👤',K.gview.n()]]:[]),['list','☰',t('vList')],['table','▦',t('vTable')],['cards','▣',t('vCards')]].filter(([x])=>!K.fold||x==='who'||x==='table').map(([x,i,l])=>`<button data-act="rView" data-v="${k}:${x}" aria-pressed="${V===x}" title="${esc(l)}">${i} ${esc(l)}</button>`).join('')}</span>`;
  const head=sub0?'':`<div class="lbar"><b>${t('nRecords',{n:R.length})}</b>${R.length&&!(V==='who'&&K.gview)?sortBar(k,R):''}${k==='person'&&s.sc!=='o'&&!s.tag&&R.length?pgBar(R):''}${vb}<button class="btn ${n?'hot':''}" data-act="rClear" data-v="${k}" ${n?'':'disabled'}>🧹 ${t('clearFilter',{n})}</button></div>`+selBar(k,R.map(r=>r.id)),sh=(r,f)=>!isEmpty(r[f])&&(!F[f].when||F[f].when(r))?K.stc?.f===f?stBox(k,r):K.mask===f?'':esc(showField(F[f],r[f])):'';
  if(R.length&&K.split&&!sub0){const O=F[K.split].o;return head+O.map(([id,n])=>[id,n,R.filter(r=>(r[K.split]||O[0][0])===id)]).filter(x=>x[2].length).map(([id,n,G])=>`<details class="panel spl" data-sp="${k}:${id}" ${shut(k+':'+id)?'':'open'}><summary><b>${esc(pick(n))}</b> <span class="badge">${G.length}</span></summary>${body(k,G)}</details>`).join('')}
  if(R.length&&k==='person'&&!sub0&&pgOn())return head+pGroups(R).map(([id,n,G])=>`<details class="panel spl" data-sp="${s.q||s.mk?'':'person:'+id}" ${shut('person:'+id)&&!s.q&&!s.mk?'':'open'}><summary><b>${esc(n)}</b> <span class="badge">${G.length}</span></summary>${body(k,G,{TM,DL,R})}</details>`).join('');
  if(R.length&&V==='who'&&K.gview)return head+K.gview.html(R,{ck:r=>ck(k,r.id),btns:r=>clip(k,r)+rowBtns(k,r)});
  if(R.length&&K.fold&&!sub0&&!s.arc){const o=K.fold(R,{ck:r=>ck(k,r.id),btns:r=>clip(k,r)+rowBtns(k,r)});if(o.html)return head+o.html+(o.rest.length?body(k,o.rest):'')}
  if(R.length&&V==='table'){const A=colsOf(k,cx?.R||(sub0?rows(k):R)).filter(c=>!c.b&&!(k==='person'&&(c.f==='code'||c.l===K.num?.l()))),same=c=>c.v&&R.every(r=>!c.v(r)||c.v(r)===titleOf(k,r)),lab=t('rwSum'),C=A.filter(c=>!c.last&&!same(c)).slice(0,K.xmax||(K.xcols||K.lead?9:6)),M=C.some(c=>c.foot||c.m&&!c.no),LG=new Set(C.filter(c=>c.v&&!c.h&&!c.p&&!c.n&&!c.d&&!c.w&&R.slice(0,s.n).some(r=>String(c.v(r)||'').length>14))),bd=K.badge&&!['tx','acct','trip','semp','deal'].includes(k)&&!A.some(c=>c.l===lab),mon=v=>v?.c?esc(moneyText(v)+' '+v.c):'';
    const NN=K.num&&R.some(K.num.v);return head+`<div class="tw"><table class="stmt ltab lt-${k}"><thead><tr><th class="np"></th>${NN?`<th>${sth(k,{f:'#',l:K.num.l()})}</th>`:''}${K.lead?'':'<th></th>'}${K.pair?'':`<th>${sth(k,{f:'@',l:K.lead?K.lead.l():k==='person'?t('soName'):pick(K.one)})}</th>`}${C.map(c=>`<th class="${c.n?'num':''}">${sth(k,c)}</th>`).join('')}${bd?`<th>${lab}</th>`:''}<th></th></tr></thead><tbody>${R.slice(0,s.n).map(r=>`<tr class="${TM?.has(r.id)?'dupr':''}"><td class="np">${ck(k,r.id)}</td>${NN?`<td class="nnc">${nnB(k,r)}</td>`:''}${K.pair?`<td><a class="ib" href="${K.home}/${esc(r.id)}" aria-label="${esc(titleOf(k,r))}" title="${esc(titleOf(k,r))}">${K.icon}</a></td>`:`${K.lead?'':`<td>${pic(k,r)}</td>`}<td class="lt1"><a href="${K.home}/${esc(r.id)}"${K.lead?` aria-label="${esc(titleOf(k,r))}"`:''}><b>${esc(K.lead?K.lead.v(r):titleOf(k,r))}</b></a>${k==='person'?(isOrg(r)?' '+tyBox(r):'')+deadBox(r)+dealB(DL,r)+mark(TM,r):''}${r.remind?`<br><span class="badge ${!r.done&&r.due<=today()?'late':''}">${r.done?'✓':'⏰ '+esc(dateText(r.due||today()))}</span>`:''}</td>`}${C.map(c=>{if(c.p)return who(r[c.p]);if(c.h)return `<td class="${c.c||''} ${c.n?'num':''}">${c.h(r)}</td>`;const v=c.m?mon(c.m(r)):c.f&&K.stc?.f===c.f?stBox(k,r):c.f&&K.mask===c.f?K.cover(r,c.v(r)):esc(String(c.v(r)||''));return `<td class="${c.n?'num':''} ${c.c||''} ${c.w?'lwd':LG.has(c)?'lmd':''}" ${c.m||c.d?'dir="ltr"':''}>${c.w&&v.length>90?v.slice(0,90)+'…':v}</td>`}).join('')}${bd?`<td class="lbd">${esc(K.badge(r))}</td>`:''}<td class="ra np">${clip(k,r)}${rowBtns(k,r)}</td></tr>`).join('')}</tbody>${M?`<tfoot><tr><th class="np"></th>${NN?'<th></th>':''}${K.lead?'':'<th></th>'}<th>${t('rwTot')} (${R.length})</th>${C.map(c=>`<td class="num" dir="ltr">${c.foot?c.foot(R):c.m&&!c.no?sums(R,c).map(([x,n])=>mon({n:Math.round(n),c:x})).join('<br>'):''}</td>`).join('')}${bd?'<td></td>':''}<td></td></tr></tfoot>`:''}</table></div>`+(R.length>s.n?`<p><button class="btn" data-act="rMore" data-v="${k}">${t('more')}</button></p>`:'')}
  if(R.length&&V==='cards')return head+`<div class="rgrid">${R.slice(0,s.n).map(r=>`<div class="rcw ${TM?.has(r.id)?'dupr':''}">${ck(k,r.id)}<a class="rcd" href="${K.home}/${esc(r.id)}">${pic(k,r)}<b>${nnB(k,r)}${esc(titleOf(k,r))}</b>${k==='person'?tyBox(r)+deadBox(r):''}${K.badge?`<span class="num" dir="ltr">${esc(K.badge(r))}</span>`:''}<small>${sub.map(f=>sh(r,f)).filter(Boolean).slice(0,3).join('<br>')}</small></a><span class="ra np">${dealB(DL,r)}${clip(k,r)}${rowBtns(k,r)}</span></div>`).join('')}</div>`+(R.length>s.n?`<p><button class="btn" data-act="rMore" data-v="${k}">${t('more')}</button></p>`:'');
  return head+
   (R.length?`<ul class="recs">${R.slice(0,s.n).map(r=>`<li class="${TM?.has(r.id)?'dupr':''}"><a href="${K.home}/${esc(r.id)}">${pic(k,r)}<span class="tx"><b>${nnB(k,r)}${esc(titleOf(k,r))}</b>${k==='person'?tyBox(r)+deadBox(r):''}<small>${sub.filter(f=>f!==K.mask&&!isEmpty(r[f])&&(!F[f].when||F[f].when(r))).slice(0,3).map(f=>K.stc?.f===f?stBox(k,r):esc(showField(F[f],r[f]))).join(' · ')}</small></span>${clips(r)?`<span class="badge" title="${esc(t('nFiles',{n:clips(r)}))}">📎 ${clips(r)}</span>`:''}${K.badge?`<span class="badge num" dir="ltr">${esc(K.badge(r))}</span>`:''}${r.remind&&!r.done?`<span class="badge ${r.due<=today()?'late':''}">⏰ ${esc(dateText(r.due||today()))}</span>`:r.remind?'<span class="badge">✓</span>':''}<b class="go" aria-hidden="true"></b></a><span class="ra np">${dealB(DL,r)}${mark(TM,r)}${ck(k,r.id)}${clip(k,r)}${rowBtns(k,r)}</span></li>`).join('')}</ul>${R.length>s.n?`<button class="btn wide" data-act="rMore" data-v="${k}">${t('more')}</button>`:''}`
   :`<p class="none">${t(n?'noneFilter':s.arc?'noneArc':'noneYet')}</p>`);
}
export function listPage(k,sc='p'){
  const K=KINDS[k],s=st(k),pp=k==='person',oz=pp&&sc==='o';if(pp&&(s.sc||'p')!==sc)Object.assign(s,{sc,q:'',tag:'',p:{},mk:false,n:60});
  const ff=K.filter&&fieldsOf(k)[K.filter],tags=!ff?[]:oz?['org','svc','am'].map(id=>({id,n:TP[id][0]+' '+pick(TP[id][2])})).concat(fieldsOf(k).tp.o.filter(o=>!TP[o[0]]&&!o[2]).map(([id,n])=>({id,n:pick(n)}))):pp?ff.o.filter(o=>o[0]!=='am'&&!o[2]).map(([id,n])=>({id,n:pick(n)})):ff.o?ff.o.filter(o=>!o[2]).map(([id,n])=>({id,n:pick(n)})):items(ff.list).map(x=>({id:x.id,n:itemName(x)})),D=data.drafts4(k),hd=K.head?K.head():'';
  return `${sumBox(k,rows(k),!!count(s),s.arc,/class="k kpis|class="kpis|tbk/.test(hd)||k==='car'&&(localStorage.getItem('j1.view.car')||'who')==='who')}<section class="lcard"><div class="tools"><a class="btn p" href="${K.home}/new${oz?'/tp:org':''}">＋ ${t('newX',{x:pick(oz?TP.org[1]:K.one)})}</a>${pp?`<a class="btn" href="#/people/types">🗂 ${t('tySort')}</a>`:''}<input type="search" id="rq" data-k="${k}" value="${esc(s.q)}" placeholder="${esc(t('filterHint'))}" aria-label="${esc(t('filterHint'))}"><button class="btn" data-act="rArc" data-v="${k}" aria-pressed="${s.arc}">🗄️ ${t('archived')}</button></div>
   ${k==='person'&&!s.arc&&(s.mk||twinMap().size)?`<p class="info np">👥 ${t('dupN',{n:twinMap().size})} <button class="btn sm" data-act="rMk" aria-pressed="${s.mk}">${t(s.mk?'dupEnd':'dupOnly')}</button></p>`:''}
   ${D.map(d=>`<p class="info np">📝 ${t('draftHere',{x:ago(d.t)})} <a href="${K.home}/new${d.tok?'/'+esc(d.tok):''}">${t('draftGo')}</a></p>`).join('')}
   ${tags.length&&!K.noTags?`<div class="seg chipsf">${tags.map(x=>`<button data-act="rTag" data-v="${k}:${esc(x.id)}" aria-pressed="${s.tag===x.id}">${esc(x.n)}</button>`).join('')}</div>`:''}
   ${(()=>{const P=(K.pickf||[]).map(f=>[f,picks(k,f)]).filter(x=>x[1].length>1||s.p[x[0]]);return P.length?`<div class="row start pkf">${P.map(([f,O])=>{const l=pick(fieldsOf(k)[f].n).replace(/\s*\(.*\)$/,'');return `<select data-change="rPick" data-k="${k}" data-f="${f}" aria-label="${esc(l)}"><option value="">${esc(t('pkAll',{x:l}))}</option>${O.map(([v,x])=>`<option value="${esc(v)}" ${s.p[f]===v?'selected':''}>${esc(x)}</option>`).join('')}</select>`}).join('')}</div>`:''})()}
   ${K.dates?`<div class="range"><label>${t('from')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" id="rfrom" data-change="rDate" data-k="${k}" value="${s.from?dateText(s.from):''}"></label><label>${t('to')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" id="rto" data-change="rDate" data-k="${k}" value="${s.to?dateText(s.to):''}"></label></div>`:''}</section>
   ${hd}<div id="rl">${body(k)}</div>`;
}
const redo=k=>{const e=$('#rl');if(e){e.innerHTML=body(k);paintThumbs()}const m=$('#sm');if(m)m.outerHTML=sumBox(k,rows(k),!!count(st(k)),st(k).arc)};
document.addEventListener('input',e=>{if(e.target.id==='rq'){const k=e.target.dataset.k;st(k).q=e.target.value;st(k).n=60;redo(k)}});
changes.rDate=i=>{const v=pDate(i.value);if(v===null){i.classList.add('bad');return}st(i.dataset.k)[i.id==='rfrom'?'from':'to']=v;redo(i.dataset.k)};
/* k|خانة|قيمة|من|لـ : بتفتح القائمة مفلترة */
actions.goList=v=>{const [k,f,x,a='',b='']=v.split('|'),s=st(k);Object.assign(s,{q:'',tag:'',from:a,to:b,p:{},arc:false,n:60,sc:'p'});if(f==='q')s.q=x;else if(f==='tag')s.tag=x;else if(f)s.p[f]=x;const h=KINDS[k].home;if(location.hash===h)data.redraw();else location.hash=h};
changes.rPick=i=>{const s=st(i.dataset.k);s.p[i.dataset.f]=i.value;s.n=60;data.redraw()};
const setS=(k,v)=>{st(k).s=v;v?localStorage.setItem('j1.sort.'+k,v):localStorage.removeItem('j1.sort.'+k);redo(k)};
/* نفس العمود: تصاعدي، تنازلي، وبعدها الترتيب العادي */
actions.rSort=v=>{const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1),s=st(k).s;setS(k,s.slice(1)!==x?'a'+x:s[0]==='a'?'d'+x:'')};
actions.rSortD=k=>{const s=st(k).s;setS(k,(s[0]==='d'?'a':'d')+s.slice(1))};
changes.rSortS=i=>setS(i.dataset.k,i.value?'a'+i.value:'');
actions.rMk=()=>{st('person').mk=!st('person').mk;st('person').n=60;data.redraw()};
actions.rView=v=>{const i=v.indexOf(':');localStorage.setItem('j1.view.'+v.slice(0,i),v.slice(i+1));data.redraw()};
actions.rTag=v=>{const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);st(k).tag=st(k).tag===x?'':x;data.redraw()};
actions.rClear=k=>{Object.assign(st(k),{q:'',tag:'',from:'',to:'',p:{}});$('#rq').value='';data.redraw()};
actions.rArc=k=>{st(k).arc=!st(k).arc;data.redraw()};
/* الطباعة: النافذة الموحّدة (repwin.js)، بنفس الفلتر اللي على القائمة */
actions.rPrint=k=>{const s=st(k),ff=KINDS[k].filter&&fieldsOf(k)[KINDS[k].filter];listRep(k,rows(k),{from:s.from,to:s.to,note:[s.tag&&ff?showField(ff,ff.t==='tags'?[s.tag]:s.tag):'',s.q?'🔍 '+s.q:'',s.arc?t('archived'):''].filter(Boolean).join(' · ')})};
actions.vPrint=v=>{const [k,id]=cut(v);viewRep(k,id)};
actions.rMore=k=>{st(k).n+=100;redo(k)};

/* ---- عرض سجل ---- */
const fieldName=(k,f)=>f==='_del'?t('fDel'):f==='_arc'?t('fArc'):fieldsOf(k)[f]?pick(fieldsOf(k)[f].n):f;
export const valueText=(k,f,v)=>f[0]==='_'?t(v?'yes':'no'):KINDS[k].sections&&fieldsOf(k)[f]?showField(fieldsOf(k)[f],v):isEmpty(v)?t('empty'):String(v).startsWith('data:')?t('photo'):String(v);
const history=(k,id)=>data.history(k,id).slice().reverse().map((o,i,A)=>`<li><small>${when(o.t)} · ${esc(data.deviceName(o.d))}</small>${Object.keys(o.f).map(f=>{const b=data.before(o,f);return `<div><b>${esc(fieldName(k,f))}:</b> ${b===undefined?'':`<del>${esc(valueText(k,f,b))}</del> `}<ins>${esc(valueText(k,f,o.f[f]))}</ins></div>`}).join('')}${i<A.length-1?`<button class="btn" data-act="rUndo" data-v="${k}/${esc(id)}/${esc(o.i)}">↩ ${t('undoThis')}</button>`:''}</li>`).join('');
export function viewPage(k,id){
  const K=KINDS[k],r=data.get(k,id);if(!r)return null;
  const F=fieldsOf(k),d=data.draft(k+'|'+id),v=`${k}/${id}`,H=conflictBox(`${k}/${id}`),U=r._del?0:data.uses().get(id)||0;
  return {title:titleOf(k,r),html:`<div class="fhead"><a class="ib" href="${k==='person'&&isOrg(r)?'#/people/orgs':K.home}" aria-label="${esc(t('back'))}"><span class="bk" aria-hidden="true"></span></a>${k==='marriage'||k==='semp'?pic(k,r):`<span class="ic">${k==='person'?TP[tpOf(r)][0]:K.icon}</span>`}<h1>${nnB(k,r)}${esc(titleOf(k,r))}</h1>${r._del?`<span class="badge late">${t('inTrash')}</span>`:r._arc?`<span class="badge">${t('archived')}</span>`:''}</div>
   <div class="row start acts stk">${r._del?`<button class="btn p" data-act="rBack" data-v="${v}">↩ ${t('restoreIt')}</button>`:`<a class="btn p" href="${K.home}/${esc(id)}/edit">✏️ ${t('edit')}</a>${r.remind&&!r.done?`<button class="btn" data-act="rDone" data-v="${esc(id)}">✓ ${t('done')}</button>`:''}<a class="btn" href="${K.home}/${esc(id)}/copy">📄 ${t('copyNew')}</a><button class="btn" data-act="vPrint" data-v="${v}">🖨 ${t('print')}</button>${fileField(k)?`<button class="btn" data-act="aMenu" data-v="${v}">📎 ${t('attFiles')}${r[fileField(k)]?.length?' ('+r[fileField(k)].length+')':''}</button>`:''}<button class="btn" data-act="rArchive" data-v="${v}">🗄️ ${t(r._arc?'unarchive':'archive')}</button>${U?'':`<button class="btn" data-act="rDel" data-v="${v}">🗑 ${t('del')}</button>`}`}</div>${U?`<p class="mut np">🔒 ${t('lockedN',{n:U})}</p>`:''}
   ${d&&!r._del?`<p class="info">📝 ${t('draftHere',{x:ago(d.t)})} <a href="${K.home}/${esc(id)}/edit">${t('draftGo')}</a></p>`:''}${H}${k==='person'?personHead(r)+family(r):''}${K.top&&!r._del?K.top(r):''}
   ${K.sections.map(s=>{const f=Object.keys(s.f).filter(f=>(f!==K.title||K.pair)&&!(k==='person'&&['tp','nick','roles','photo','fa','mo'].includes(f))&&!isEmpty(r[f])&&(!F[f].when||F[f].when(r)));return f.length?`<section class="panel"><h2>${s.icon} ${esc(pick(s.n))}</h2><dl class="dl">${f.map(f=>`<div class="${F[f].wide?'wide2':''}"><dt>${esc(pick(F[f].n))}</dt><dd ${F[f].t==='long'?'dir="auto"':''}>${F[f].t==='files'?gallery(r[f],`${v}/${f}`)+'<p class="fprog" data-fup role="status"></p>':F[f].t==='person'?`<a href="${HOME}/${esc(r[f])}">${esc(showField(F[f],r[f]))}</a>`:F[f].t==='url'?`<a href="${esc(r[f])}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(r[f])}</a>`:K.stc?.f===f?stBox(k,r):`<bdi>${esc(showField(F[f],r[f]))}</bdi>`}</dd></div>`).join('')}</dl></section>`:''}).join('')}
   <details class="panel" id="hist"><summary><i>🕘</i><b>${t('histTitle')}</b><span class="chev" aria-hidden="true"></span></summary><ul class="hist">${history(k,id)}</ul></details>`};
}
const cut=v=>{const i=v.indexOf('/');return [v.slice(0,i),v.slice(i+1)]};
const undoTo=(k,id,f)=>({label:t('undo'),fn:()=>data.save(k,id,f)});
const safe=f=>async v=>{try{await f(v)}catch(e){console.error(e);toast(t('saveFail'))}};
/* الحذف من القائمة: اللي إله حركات ما بينحذف، بينعرض أرشفته بداله */
actions.rDelL=safe(async v=>{const [k,id]=cut(v);if(recShut(k,id))return toast(t('mLocked'));if(data.uses().get(id)){if(await ask(t('lockedArc'),'🗄️ '+t('archive'),t('cancel'))){await data.save(k,id,{_arc:true});chime(1);toast(t('arcDone'))}return}if(!await ask(t('delAsk'),t('del'),t('cancel')))return;await data.remove(k,id);chime(1);toast(t('deleted'),undoTo(k,id,{_del:false}))});
actions.rDel=safe(async v=>{const [k,id]=cut(v);if(recShut(k,id))return toast(t('mLocked'));if(data.uses().get(id))return toast(t('lockedDel'));if(!await ask(t('delAsk'),t('del'),t('cancel')))return;await data.remove(k,id);location.hash=KINDS[k].home;toast(t('deleted'),undoTo(k,id,{_del:false}))});
actions.rBack=safe(async v=>{const [k,id]=cut(v);if(recShut(k,id))return toast(t('mLocked'));await data.save(k,id,{_del:false});toast(t('restored'))});
actions.rArchive=safe(async v=>{const [k,id]=cut(v),a=!data.get(k,id)._arc;if(recShut(k,id))return toast(t('mLocked'));if(!await ask(t(a?'arcAsk':'unarcAsk',{x:titleOf(k,data.get(k,id))}),a?'🗄️ '+t('archive'):'↩ '+t('unarchive'),t('cancel')))return;await data.save(k,id,{_arc:a});chime(1);toast(t(a?'archivedNow':'unarchivedNow'),undoTo(k,id,{_arc:!a}))});
actions.rUndo=safe(async v=>{const [k,r]=cut(v),[id,op]=cut(r),o=data.history(k,id).find(x=>x.i===op);if(o&&recShut(k,id,{date:data.before(o,'date')}))return toast(t('mLocked'));if(!o||!await ask(t('undoAsk'),t('undoThis'),t('cancel')))return;const f={};for(const x in o.f)f[x]=data.before(o,x)??(x[0]==='_'?false:'');await data.save(k,id,f);toast(t('undone'))});
actions.rDone=safe(async id=>{const r=data.get('note',id),was={done:!!r.done,due:r.due},f=r.repeat?{due:nextDue(r.due,r.repeat)}:{done:true};await data.save('note',id,f);toast(r.repeat?t('doneNext',{x:dateText(f.due)}):t('doneIt'),undoTo('note',id,was))});

/* ---- الرئيسية ---- */
export function reminders(){
  const R=data.list('note').filter(r=>r.remind&&!r.done&&!r._arc&&r.due&&(r.due<=today()||(+r.bef&&Date.parse(r.due)-r.bef*864e5<=Date.parse(today())))).sort((a,b)=>(a.due+(a.time||'')).localeCompare(b.due+(b.time||'')));
  const c=data.conflicts().length;
  return (c?`<p class="info warnbox">⚠ ${t('homeConf',{n:c})} <a href="#/settings/sync">${t('homeConfGo')}</a></p>`:'')+(R.length?`<section class="panel remind"><h2>🔔 ${t('remToday')} <span class="num">${R.length}</span></h2><ul>${R.slice(0,8).map(r=>`<li><a href="#/daily/notes/${esc(r.id)}"><b>${esc(r.title)}</b><small class="${r.due<today()?'late':''}">${r.due<today()?t('lateSince',{x:dateText(r.due)}):r.due===today()?t('today'):'📅 '+dateText(r.due)}${r.time?' · '+esc(r.time):''}</small></a><button class="btn" data-act="rDone" data-v="${esc(r.id)}">✓ ${t('done')}</button></li>`).join('')}</ul></section>`:'');
}
/* ---- المحذوفات وسجل التعديلات ---- */
export function trashPage(){
  const M=30*864e5,shown=Object.keys(KINDS).filter(k=>KINDS[k].sections&&!heldKind(k)),D=shown.flatMap(k=>data.deleted(k).filter(r=>!r.wiped).map(r=>({k,r}))).filter(x=>Date.now()-x.r._t<M).sort((a,b)=>b.r._t-a.r._t);
  const E=data.recent(80).filter(o=>shown.includes(o.k.split('/')[0])&&!data.get(...cut(o.k))?.wiped).slice(0,40);
  return `<section class="panel"><h2>🗑 ${t('trashTitle')}</h2><p class="mut">${t('trashText')}</p><p class="np"><a class="btn" href="#/settings/rewind">🕘 ${t('rwLink')}</a></p>${D.length?`<p class="row start np"><button class="btn" data-act="rPuAll">🧹 ${t('puAll')} (${D.length})</button></p>`:''}${D.length?`<ul class="devs">${D.map(({k,r})=>`<li>${KINDS[k].icon} <a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a><small class="mut">${t('daysLeft',{n:Math.max(1,Math.ceil((M-Date.now()+r._t)/864e5))})}</small><button class="btn" data-act="rBack" data-v="${k}/${esc(r.id)}">↩ ${t('restoreIt')}</button><button class="btn" data-act="rPu" data-v="${k}/${esc(r.id)}">🗑 ${t('puOne')}</button></li>`).join('')}</ul>`:`<p class="none">${t('trashNone')}</p>`}</section>
   <section class="panel"><h2>🕘 ${t('logTitle')}</h2>${E.length?`<ul class="hist">${E.map(o=>{const [k,id]=cut(o.k),r=data.get(k,id);return `<li><small>${when(o.t)} · ${esc(data.deviceName(o.d))}</small><div>${KINDS[k].icon} <a href="${KINDS[k].home}/${esc(id)}">${esc(titleOf(k,r))}</a>: ${Object.keys(o.f).map(f=>esc(fieldName(k,f))).join(t('comma'))}</div></li>`}).join('')}</ul>`:`<p class="none">${t('logNone')}</p>`}</section>`;
}
/* حذف نهائي من المحذوفات: السجل بيختفي وما بيرجع ينعرض ولا ينسترجع */
const binned=()=>Object.keys(KINDS).filter(k=>KINDS[k].sections&&!heldKind(k)).flatMap(k=>data.deleted(k).filter(r=>!r.wiped).map(r=>[k,r.id,{_del:true,wiped:'x'}]));
actions.rPu=async v=>{const [k,id]=cut(v),r=data.get(k,id);if(!r?._del||!await ask(t('puAsk',{x:titleOf(k,r)}),'🗑 '+t('puOne'),t('cancel')))return;await data.save(k,id,{_del:true,wiped:'x'});toast(t('puDone'));data.redraw()};
actions.rPuAll=async()=>{const W=binned();if(!W.length||!await ask(t('puAllAsk',{n:W.length}),'🗑 '+t('puAll'),t('cancel')))return;await data.saveAll(W);toast(t('puDone'));data.redraw()};
