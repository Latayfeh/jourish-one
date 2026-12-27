/* نافذة التقرير الموحّدة: كل زر طباعة بالموقع بيفتح هون. نفس الراس والجداول والتوقيع بكل مكان، ومعاينة قبل الطباعة.
   listRep = أي قائمة (بالفلتر اللي عليها) · viewRep = سجل واحد · pageRep = أي شاشة ثانية */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,showField,isEmpty,titleOf,decimals} from './fields.js';
import {balances,cleanMemo} from './money.js';
import {me} from './vault.js';
import {dress,stampOn,setStamp} from './letter.js';
import {prefs} from './prefs.js';
import {pick} from './i18n.js';
import {esc,actions,changes,pDate,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
const O={from:'',to:'',grp:'',sum:false,pics:false,land:false},sig=k=>localStorage.getItem(k)==='1';
let W=null;
export const hooks={faces:()=>0,ready:async()=>{}};const pf=()=>localStorage.getItem('j1.rfaces')!=='0';
const D=()=>{let d=document.getElementById('rep');if(!d){d=document.createElement('dialog');d.id='rep';d.className='repw';document.body.append(d);d.addEventListener('close',()=>{W=null;d.innerHTML=''});d.addEventListener('click',e=>{if(e.target===d)d.close()})}return d};
export const closeRep=()=>{const d=document.getElementById('rep');if(d?.open)d.close()};
addEventListener('hashchange',closeRep);
/* تعديل سطر من التقرير: بعد الحفظ أو الرجوع بيفتح نفس التقرير */
let hold=null;
export const park=edit=>{const d=document.getElementById('rep');hold=d?.open&&W?{W,O:{...O},back:location.hash,edit}:null};
export const redrawRep=()=>{if(document.getElementById('rep')?.open&&W)draw()};
addEventListener('hashchange',()=>{const h=hold;if(!h||location.hash===h.edit)return;hold=null;if(location.hash===h.back)setTimeout(()=>{if(location.hash!==h.back)return;W=h.W;Object.assign(O,h.O);draw()},120)});
const mt=v=>v?moneyText(v)+' '+v.c:'';
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`};
/* ---- الورقة: راس + مربعات أرقام + جسم + توقيع ---- */
export const kbox=L=>L.length?`<div class="k">${L.map(([l,v,c])=>`<div><small>${esc(l)}</small><b class="${c||''}">${esc(v)}</b></div>`).join('')}</div>`:'';
function paper(){
  const x=W.build(O),sub=[W.sub,O.from||O.to?`${O.from?dateText(O.from):T('من الأول','Start')} ← ${O.to?dateText(O.to):T('لليوم','Today')}`:'',x.sub].filter(Boolean).join(' · '),s1=sig('j1.rsig'),s2=sig('j1.rsig2');
  return `<article class="paper ${O.land?'land':''}" data-title="${esc(W.title)}"><div class="hd"><div><h1>${esc(me()?.name||'Jourish One')}</h1><div><b>${esc(W.icon||'')} ${esc(W.title)}</b></div><div>${esc(sub)}</div></div><div>${T('تاريخ الطباعة','Printed')}: <span dir="ltr">${now()}</span></div></div>${x.html}${s1||s2?`<div class="sig">${s1?`<div class="sg0">${T('التوقيع','Signature')}</div>`:''}${s2?`<div>${T('توقيع الطرف الثاني','Second party')}</div>`:''}<div>${T('التاريخ','Date')}</div></div>`:''}</article>`;
}
const Q=()=>{const d=new Date(),y=d.getFullYear(),m=d.getMonth(),f=(a,b,c)=>new Date(Date.UTC(a,b,c)).toISOString().slice(0,10);return [['',T('الكل','All'),'',''],['m',T('هالشهر','This month'),f(y,m,1),f(y,m+1,0)],['pm',T('الشهر الماضي','Last month'),f(y,m-1,1),f(y,m,0)],['y',T('هالسنة','This year'),f(y,0,1),f(y,11,31)],['py',T('السنة الماضية','Last year'),f(y-1,0,1),f(y-1,11,31)]]};
function draw(full){
  const d=D();if(!W)return;
  const chk=(k,l,on)=>`<label class="chk"><input type="checkbox" data-change="rwChk" data-k="${k}" ${on?'checked':''}> ${l}</label>`;
  d.innerHTML=`<div class="rwbar"><div class="rwtop"><b>🖨 ${esc(W.title)}</b><button class="btn p" data-act="rwPrint">🖨 ${T('طباعة أو حفظ PDF','Print or save PDF')}</button><button class="btn" data-act="rwCsv">⬇ Excel</button><button class="ib" data-act="rwClose" aria-label="${T('إغلاق','Close')}">✕</button></div>
   <div class="rwopt">${W.dates?`<span class="seg">${Q().map(([v,l,a,b])=>`<button data-act="rwQ" data-v="${v}" aria-pressed="${a===O.from&&b===O.to}">${l}</button>`).join('')}</span><label>${T('من','From')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${O.from?dateText(O.from):''}" data-change="rwFrom"></label><label>${T('إلى','To')} <input type="text" class="dtx" inputmode="numeric" dir="ltr" maxlength="10" placeholder="dd/mm/yyyy" value="${O.to?dateText(O.to):''}" data-change="rwTo"></label>`:''}
   ${W.groups?.length?`<label>${T('تجميع حسب','Group by')} <select data-change="rwGrp"><option value="">${T('بدون','None')}</option>${W.groups.map(([v,l])=>`<option value="${esc(v)}" ${v===O.grp?'selected':''}>${esc(l)}</option>`).join('')}</select></label>${O.grp?chk('sum',T('المجاميع بس','Totals only'),O.sum):''}`:''}
   ${W.pics?chk('pics','📷 '+T('مع الصور','With photos'),O.pics):''}${chk('faces','👤 '+T('صور الأشخاص','Faces'),pf())}${chk('land',T('ورقة بالعرض','Landscape'),O.land)}${chk('sig','✍️ '+T('توقيع','Signature'),sig('j1.rsig'))}${chk('stamp','🔏 '+T('ختم','Stamp'),stampOn())}${chk('sig2','✍️ '+T('طرف ثاني','Second party'),sig('j1.rsig2'))}</div><p class="mut rwn" role="status"></p></div><div class="rwpg">${paper()}</div>`;
  dress(d);hooks.faces(d.querySelector('.paper'),pf());const p=d.querySelector('.paper'),n=p.querySelectorAll('tbody tr').length,pages=Math.max(1,Math.ceil(p.scrollHeight*Math.min(1,p.clientWidth/(O.land?1040:720))/(O.land?660:980)));
  d.querySelector('.rwn').textContent=[W.note&&!O.touched?W.note:'',n?T(`${n} سطر`,`${n} rows`):'',T(`تقريباً ${pages} صفحة`,`about ${pages} page(s)`)].filter(Boolean).join(' · ');
  if(O.pics)W.after?.(p);if(!d.open){d.showModal();d.scrollTop=0}
}
export function openRep(w){W=w;Object.assign(O,{from:w.from||'',to:w.to||'',grp:'',sum:false,pics:false,land:!!w.land,touched:false});draw()}
const set=o=>{Object.assign(O,o,{touched:true});draw()};
actions.rwClose=closeRep;
actions.rwQ=v=>{const [,,from,to]=Q().find(x=>x[0]===v);set({from,to})};
for(const [a,k] of [['rwFrom','from'],['rwTo','to']])changes[a]=i=>{const v=pDate(i.value);if(v===null)return i.classList.add('bad');set({[k]:v})};
changes.rwGrp=i=>set({grp:i.value,sum:i.value?O.sum:false});
changes.rwChk=i=>{const k=i.dataset.k;if(k==='stamp'){setStamp(i.checked);return draw()}if(k==='faces'){localStorage.setItem('j1.rfaces',i.checked?'1':'0');return draw()}if(k==='sig'||k==='sig2'){localStorage.setItem(k==='sig'?'j1.rsig':'j1.rsig2',i.checked?'1':'0');return draw()}set({[k]:i.checked})};
actions.rwCsv=()=>{const p=document.querySelector('#rep .paper');if(p)csv(p,W.title)};
const cellText=c=>{const b=c.querySelector('.ddb')?.innerText;return b?c.innerText.replace(b,'').trim():c.innerText};
export function csv(p,name){const L=[...p.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>'"'+cellText(c).replace(/"/g,'""').replace(/\n/g,' ')+'"').join(','));if(!L.length)return toast(T('ما في جدول بهالتقرير','No table in this report'));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.join('\r\n')],{type:'text/csv'}));a.download=name.replace(/[\\/:*?"<>|]/g,' ')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
/* الطباعة: نسخة من الورقة لحالها، وكل الباقي مخفي */
export async function printPaper(el,title){
  dress(el.parentElement||document);hooks.faces(el,pf());await hooks.ready(el);document.getElementById('rprint')?.remove();const c=document.createElement('div');c.id='rprint';c.append(el.cloneNode(true));document.body.append(c);
  await Promise.all([...c.querySelectorAll('img')].map(i=>i.decode?.().catch(()=>{})));
  const b=document.body,ot=document.title;b.classList.add('repprint');document.title=title;
  const off=()=>{b.classList.remove('repprint');c.remove();document.title=ot;removeEventListener('afterprint',off)};addEventListener('afterprint',off);print();
}
actions.rwPrint=()=>{const p=document.querySelector('#rep .paper');if(p)printPaper(p,W.title)};

/* ---- أعمدة القائمة: بس الأعمدة اللي فيها معلومات ---- */
const NOSUM=/^(price|pE|pA|rate|share)/;
/* الزواج: الزوج، الزوجة، التاريخ، المدة، الحالة، الانتهاء. نفس الأعمدة بالشاشة وبالطباعة */
const span=r=>{const e=r.st==='cur'?today():r.end;if(!r.date||!e||e<r.date)return '';let n=+e.slice(0,4)-r.date.slice(0,4);if(e.slice(5)<r.date.slice(5))n--;return n<1?T('أقل من سنة','Under a year'):T(n===1?'سنة':n===2?'سنتين':n<11?n+' سنين':n+' سنة',n===1?'1 year':n+' years')};
KINDS.marriage.xcols=()=>{const F=fieldsOf('marriage'),l=f=>pick(F[f].n),nm=f=>r=>r[f]?titleOf('person',data.get('person',r[f])):'',sh=f=>r=>isEmpty(r[f])?'—':showField(F[f],r[f]);
  return [{l:l('h'),v:nm('h'),p:'h'},{l:l('w'),v:nm('w'),p:'w'},{l:l('date'),v:sh('date'),d:1},{l:T('المدة','Length'),v:span},{l:l('st'),v:sh('st'),f:'st'},{l:l('end'),v:r=>r.st==='cur'?'—':sh('end')(r),d:1},{l:l('memo'),v:r=>r.memo||'',w:1,last:1}]};
export function columns(k,R){
  const K=KINDS[k],F=fieldsOf(k),C=[],txt=(l,f,o={})=>C.push({l,v:f,...o}),mon=(l,f,o={})=>C.push({l,m:f,n:1,...o});
  const sh=f=>r=>isEmpty(r[f])||(F[f].when&&!F[f].when(r))?'':showField(F[f],r[f]);
  if(k==='tx'){
    if(R.some(r=>r.nn))txt(T('رقم القيد','Entry no.'),r=>r.nn||'',{b:1});txt(T('التاريخ','Date'),sh('date'),{d:1});txt(T('البيان','Description'),r=>r.memo?cleanMemo(r.memo):r.type==='move'?T('تحويل بين حساباتي','Transfer'):'',{w:1});txt(T('البند','Item'),sh('item'));
    txt(T('الشخص','Person'),r=>[r.person,r.who].filter(Boolean).map(id=>titleOf('person',data.get('person',id))).join('، '));
    {const a=id=>titleOf('acct',data.get('acct',id)),L=r=>[r.from,r.to].filter(Boolean);txt(T('الحساب','Account'),r=>L(r).map(id=>'\u2068'+a(id)+'\u2069').join(' ← '),{c:'acl',h:r=>L(r).map((id,i)=>`<span>${r.type==='move'?`<i aria-hidden="true">${i?'↙':'↗'}</i>`:''}<bdi>${esc(a(id))}</bdi></span>`).join('')})}
    mon(T('قبض','In'),r=>r.type==='in'||(r.type==='ppl'&&r.dir==='take')?r.amount:null,{c:'pos'});mon(T('صرف','Out'),r=>r.type==='out'||(r.type==='ppl'&&r.dir!=='take')?r.amount:null,{c:'neg'});mon(T('تحويل','Moved'),r=>r.type==='move'?r.amount:null);
  }else if(K.xcols){for(const c of K.xcols())C.push(c)
  }else{
    if(K.dates&&F[K.dates])txt(pick(F[K.dates].n),sh(K.dates),{d:1});
    if(!['money','date'].includes(F[K.title]?.t))txt(pick(K.one),r=>titleOf(k,r),{w:1,b:1});
    if(k==='acct'){const B=balances();for(const f of ['country','bank','type'])txt(pick(F[f].n),sh(f));mon(T('الرصيد','Balance'),r=>r.coin?{n:B.get(r.id)||0,c:r.coin}:null)}
    else{
      if(K.num&&F.nn&&R.some(K.num.v))txt(K.num.l(),K.num.v,{b:1});const skip=new Set([k==='person'?'tp':'',K.title,K.dates,'nn',...(K.num&&F.nn?['tx']:[])]),L=[...(K.cols||[]),...Object.keys(F)].filter((f,i,A)=>F[f]&&A.indexOf(f)===i&&!skip.has(f));
      for(const f of L){const x=F[f],l=pick(x.n).replace(/\s*\(.*\)$/,'');if(['files','time'].includes(x.t)||f==='json'||f==='at')continue;
        if(x.t==='money')mon(l,r=>r[f]?.c&&(!x.when||x.when(r))?r[f]:null,{no:NOSUM.test(f)});else txt(l,sh(f),{f,w:x.t==='long',last:x.t==='long',n:['int','number'].includes(x.t)})}
      if(K.badge&&!['doc','car','trip','note'].includes(k))txt(T('الخلاصة','Summary'),r=>K.badge(r),{n:1});
    }
  }
  const full=C.filter(c=>R.some(r=>c.m?c.m(r):c.v(r))),A=full.filter(c=>!c.last).slice(0,9);
  return [...A,...full.filter(c=>c.last).slice(0,1)];
}
export const sums=(R,c)=>{const M=new Map();for(const r of R){const v=c.m(r);if(v?.c)M.set(v.c,(M.get(v.c)||0)+v.n)}return [...M].sort((a,b)=>a[0].localeCompare(b[0]))};
const sumCell=(R,c)=>`<td class="n">${c.m&&!c.no?sums(R,c).map(([x,n])=>esc(mt({n:Math.round(n),c:x}))).join('<br>'):''}</td>`;
const mName=ym=>new Intl.DateTimeFormat(prefs.lang==='ar'?'ar-JO-u-nu-latn':'en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(ym+'-15T00:00:00Z'));
export function groupsOf(k,R){
  const K=KINDS[k],F=fieldsOf(k),G=[];if(K.dates)G.push(['@m',T('الشهر','Month')],['@y',T('السنة','Year')]);
  for(const f in F){if(!['select','pick','person','acct','country','rec','coin'].includes(F[f].t))continue;const S=new Set(R.map(r=>String(r[f]??'')));if(S.size>1&&S.size<R.length)G.push([f,pick(F[f].n).replace(/\s*\(.*\)$/,'')])}
  return G;
}
/* جسم أي قائمة: مربعات، جدول، وتجميع إذا مطلوب (نافذة الطباعة ومركز التقارير) */
export function listHtml(k,L,o,groups){
  const F=fieldsOf(k),dt=KINDS[k].dates,C=columns(k,L),H=`<thead><tr><th class="n">#</th>${C.map(c=>`<th class="${c.n?'n':''}">${esc(c.l)}</th>`).join('')}</tr></thead>`,M=C.filter(c=>c.m&&!c.no);
    const row=(r,i)=>`<tr><td class="n i"><a href="${KINDS[k].home}/${esc(r.id)}">${i+1}</a></td>${C.map(c=>{const v=c.m?mt(c.m(r)):c.v(r)||'';return `<td class="${c.n?'n':''} ${c.c||''} ${c.d?'d':''} ${c.w?'w':''}">${c.b?`<b>${esc(v)}</b>`:esc(c.w&&v.length>220?v.slice(0,220)+'…':v)}</td>`}).join('')}</tr>`;
    const tot=(R,l)=>M.length?`<tr><td></td><td>${esc(l)}</td>${C.slice(1).map(c=>sumCell(R,c)).join('')}</tr>`:'';
    const box=kbox([[T('العدد','Count'),String(L.length)],...M.flatMap(c=>sums(L,c).map(([x,n])=>[c.l+' · '+x,mt({n:Math.round(n),c:x}),c.c]))].slice(0,9));
    if(!o.grp)return box+`<table>${H}<tbody>${L.map(row).join('')}</tbody>${M.length?`<tfoot>${tot(L,T('المجموع','Total'))}</tfoot>`:''}</table>`;
    const g=o.grp,key=r=>g==='@m'?String(r[dt]||'').slice(0,7):g==='@y'?String(r[dt]||'').slice(0,4):isEmpty(r[g])?'':String(r[g]),nm=v=>!v?T('بدون','None'):g==='@m'?mName(v):g==='@y'?v:showField(F[g],v),G=new Map();
    for(const r of L){const x=key(r);(G.get(x)||G.set(x,[]).get(x)).push(r)}
    const S=[...G].sort((a,b)=>g[0]==='@'?a[0].localeCompare(b[0]):b[1].length-a[1].length),gl=groups.find(x=>x[0]===g)?.[1]||'';
    if(o.sum)return box+`<table><thead><tr><th>${esc(gl)}</th><th class="n">${T('العدد','Count')}</th>${M.map(c=>`<th class="n">${esc(c.l)}</th>`).join('')}</tr></thead><tbody>${S.map(([x,R])=>`<tr><td><b>${esc(nm(x))}</b></td><td class="n">${R.length}</td>${M.map(c=>sumCell(R,c)).join('')}</tr>`).join('')}</tbody><tfoot><tr><td>${T('المجموع','Total')}</td><td class="n">${L.length}</td>${M.map(c=>sumCell(L,c)).join('')}</tr></tfoot></table>`;
    return box+S.map(([x,R])=>`<h2>${esc(nm(x))} (${R.length})</h2><table>${H}<tbody>${R.map(row).join('')}</tbody>${M.length?`<tfoot>${tot(R,T('المجموع','Total'))}</tfoot>`:''}</table>`).join('');
}
export function listRep(k,R,{note='',from='',to=''}={}){
  const K=KINDS[k],F=fieldsOf(k),dt=K.dates;if(!R.length)return toast(T('ما في شي ينطبع','Nothing to print'));
  let A=dt?[...R].sort((a,b)=>String(a[dt]||'').localeCompare(String(b[dt]||''))):R,w={};
  if(dt&&!from&&!to&&R.length>400){const y=today().slice(0,4);if(R.some(r=>String(r[dt]).startsWith(y)))w={from:y+'-01-01',to:y+'-12-31',note:T(`القائمة كلها ${R.length} سطر، فبلّشنا بهالسنة. للباقي اكبس «الكل».`,`${R.length} rows in total; showing this year. Press All for the rest.`)}}
  const C0=columns(k,A);
  openRep({icon:K.icon,title:title(k),sub:note,dates:!!dt,from:w.from||from,to:w.to||to,note:w.note,groups:groupsOf(k,A),land:C0.length>7,build:o=>{
    A=A.map(r=>data.get(k,r.id)||r).filter(r=>!r._del);const L=dt?A.filter(r=>(!o.from||r[dt]>=o.from)&&(!o.to||r[dt]<=o.to)):A,g=o.grp&&W.groups.find(x=>x[0]===o.grp);
    return {sub:g?T('حسب ','By ')+g[1]:'',html:listHtml(k,L,o,W.groups)}}});
}
const title=k=>document.querySelector('.banner h1')?.textContent||pick(KINDS[k].one);

/* ---- نسخة نظيفة من شاشة: بلا أزرار ولا خانات ---- */
const JUNK='.np,button,input,select,textarea,.btn,.ib,.seg,.tools,.hintb,.gtabs,.crumb,.banner,.foldbar,.chev,.go,.chipsf,.range,.lgsw,.fprog,.ra,.reptool,.tool,.tabs,.info:empty,dialog,script,[hidden]';
export function clean(el){
  const c=el.cloneNode(true);for(const x of c.querySelectorAll(JUNK))x.remove();
  for(const d of c.querySelectorAll('details')){const s=document.createElement('section');s.className=d.className;const h=d.querySelector('summary');if(h){const t=document.createElement('h3');t.innerHTML=h.innerHTML;h.remove();s.append(t)}s.append(...d.childNodes);d.replaceWith(s)}
  for(const a of c.querySelectorAll('a')){const s=document.createElement('span');s.className=a.className;s.innerHTML=a.innerHTML;a.replaceWith(s)}
  for(const x of [c,...c.querySelectorAll('*')]){x.removeAttribute('id');x.classList.remove('shut','fold');for(const a of [...x.attributes])if(/^(data-|aria-|role|tabindex)/.test(a.name))x.removeAttribute(a.name)}
  return c;
}
export function viewRep(k,id){
  const m=document.querySelector('main'),r=data.get(k,id),F=fieldsOf(k);if(!r)return;
  const S=[...m.children].filter(x=>x.matches('section.panel')),pics=Object.keys(F).filter(f=>F[f].t==='files').flatMap(f=>r[f]||[]).filter(x=>x.t==='image');
  const html=S.map(x=>{const h=x.querySelector('h2')?.textContent||'',dl=x.querySelector(':scope>dl');
    if(!dl)return clean(x).outerHTML;
    return `<h2>${esc(h)}</h2><table class="kv"><tbody>${[...dl.children].map(d=>{const dd=d.querySelector('dd'),g=dd?.querySelector('.gal');return `<tr><th>${esc(d.querySelector('dt')?.textContent||'')}</th><td>${g?T(`${g.children.length} مرفق`,`${g.children.length} file(s)`):esc(dd?.innerText||'')}</td></tr>`}).join('')}</tbody></table>`}).join('');
  openRep({icon:KINDS[k].icon,title:titleOf(k,r),sub:pick(KINDS[k].one),pics:pics.length>0,build:o=>({html:html+(o.pics?`<div class="rpics">${pics.map((x,i)=>`<figure data-pi="${i}">⏳</figure>`).join('')}</div>`:'')}),
    after:p=>p.querySelectorAll('[data-pi]').forEach(async f=>{const x=pics[+f.dataset.pi];try{const u=await data.files().url(x);f.innerHTML=`<img alt="" class="r${x.r||0}" src="${u}">${x.n?`<figcaption>${esc(x.n)}</figcaption>`:''}`}catch{f.textContent='🖼 '+(x.n||'')}})});
}
export function pageRep(){
  const m=document.querySelector('main'),own=m.querySelector('#paper');if(own)return printPaper(own,own.dataset.title||document.title);
  const q=m.querySelector('#rq');if(q)return actions.rPrint(q.dataset.k);
  if(m.querySelector('.hlock'))return toast(T('افتح القسم أول، بعدين اطبع','Open the section first'));
  const c=clean(m);if(!c.textContent.trim())return toast(T('ما في شي ينطبع','Nothing to print'));
  openRep({icon:m.querySelector('.banner .ic')?.textContent||'',title:m.querySelector('.banner h1')?.textContent||document.title.split(' · ')[0],land:!!c.querySelector('.ftree'),build:()=>({html:`<div class="pgc">${c.innerHTML}</div>`})});
}
actions.pgPrint=pageRep;
