/* 📞 فواتير الاتصالات، جوّا الخزنة وبنفس قفلها. الـ PDF بينقرأ على الجهاز وما بينحفظ، ولا كلمة سره.
   tbill = فاتورة شهر لخط: rows سطر لكل مكالمة (تاريخ، ساعة، رقم، ثواني، فلس، نوع، تفصيل). tnum = اسم صاحب رقم */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {dateText,moneyText} from './fields.js';
import {prefs} from './prefs.js';
import {pdfLines} from './matpdf.js';
import {heldKind} from './seclock.js';
import {openRep} from './repwin.js';
import {xlsx,saveAs} from './xlsxout.js';
import {$,esc,actions,forms,changes,toast,ask,norm,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
KINDS.tbill={g:'main',icon:'📞'};KINDS.tnum={g:'main',icon:'📞'};
const live=k=>data.list(k).filter(r=>!r._del);
const CAT=()=>({nat:T('محلي','National'),intl:T('دولي','International'),roam:T('تجوال','Roaming'),sms:T('رسائل','Messages'),data:T('إنترنت','Data'),oth:T('غيره','Other')});
/* ---- الأرقام والأسماء ---- */
export const normNum=s=>{let v=String(s||'').replace(/[^\d+*#]/g,'').replace(/^\+/,'00');if(/^00971\d{7,9}$/.test(v))v='0'+v.slice(5);else if(/^971\d{8,9}$/.test(v))v='0'+v.slice(3);return v};
function names(){const M=new Map();if(!heldKind('person'))for(const p of live('person'))for(const f of ['phone','phone2']){const n=normNum(p[f]);if(n.length>6)M.set(n,p.name||'')}for(const r of live('tnum'))if(r.name)M.set(r.num,r.name);return M}
/* ---- قراءة الفاتورة ---- */
const ROW=/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\s+(\d{1,2}:\d{2})(?::\d{2})?\s+(.*?)\s*(-?\d[\d,]*\.\d{2,3})(?:\s+\D{0,12})?$/,STARTS=/^\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\s+\d{1,2}:\d{2}/;
const secOf=s=>{const a=s.split(':').map(Number);return a.length===3?a[0]*3600+a[1]*60+a[2]:a[0]*60+a[1]};
const catOf=s=>/roam|تجوال/i.test(s)?'roam':/\bsms\b|\bmms\b|messag|رسائل/i.test(s)?'sms':/internation|دولي/i.test(s)?'intl':/\bdata\b|internet|بيانات|إنترنت/i.test(s)?'data':/nation|local|محلي/i.test(s)?'nat':'';
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export function parseBill(lines,now=new Date()){
  const L=lines.map(s=>String(s).split('\u0001')[0].replace(/\s+/g,' ').trim()).filter(Boolean),C=[],bad=[],full=[];let cat='',sub='',line='',due=null;
  for(const s of L){
    const r=ROW.exec(s);
    if(r&&+r[1]<=31&&+r[2]<=12){let mid=r[5],sec=0;const d=/(?:^|\s)(\d{1,3}:\d{2}(?::\d{2})?)(?=\s|$)/.exec(mid);if(d){sec=secOf(d[1]);mid=mid.replace(d[1],' ')}
      const tk=mid.trim().split(/\s+/).filter(Boolean),i=tk.findIndex(x=>/^\+?[\d*#][\d*#-]{2,}$/.test(x)),num=i<0?tk.join(' '):normNum(tk[i]),x=i<0?'':tk.filter((_,j)=>j!==i).join(' ');
      C.push({d:+r[1],m:+r[2],y:r[3]?+(r[3].length===2?'20'+r[3]:r[3]):0,t:r[4].padStart(5,'0'),n:num||'?',s:sec,c:Math.round(parseFloat(r[6].replace(/,/g,''))*100),k:cat||(/^00/.test(num)?'intl':'nat'),x:x||sub});continue}
    if(STARTS.test(s)){bad.push(s);continue}
    for(const m of s.matchAll(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d\d)\b/g))if(+m[2]<=12)full.push([+m[3],+m[2]]);
    for(const m of s.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+(20\d\d)\b/gi))full.push([+m[2],MON.indexOf(m[1].toLowerCase())+1]);
    if(!line){const m=/(?:mobile|phone|number|account|رقم)\D{0,25}((?:\+|00)?971\s?5\d[\s-]?\d{3}[\s-]?\d{4}|05\d[\s-]?\d{3}[\s-]?\d{4})(?!\d)/i.exec(s);if(m)line=normNum(m[1])}
    if(due===null){const m=/(?:total\s+(?:amount\s+)?due|amount\s+due|total\s+bill|bill\s+total|total\s+amount\s+payable)[^\d-]{0,20}([\d,]+\.\d{2})\s*$/i.exec(s);if(m)due=Math.round(parseFloat(m[1].replace(/,/g,''))*100)}
    /* عناوين الأقسام: سطر قصير بلا أرقام، مش راس الجدول */
    if(s.length<48&&!/\d/.test(s)&&!/date.*(time|number)/i.test(s)){const k=catOf(s);if(k){cat=k;sub=''}else if(/network|landline|fixed|toll|special|premium|شبكة/i.test(s))sub=s}}
  /* الشهر = أكثر شهر فيه مكالمات، والسنة من تواريخ الفاتورة */
  const cnt={};for(const c of C)cnt[c.m]=(cnt[c.m]||0)+1;const mo=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||0;let y=C.find(c=>c.y&&c.m===mo)?.y||0;
  if(!y&&mo){const F=full.filter(([Y])=>Y<=now.getFullYear()+1).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0]||[now.getFullYear(),now.getMonth()+1];y=F[0]-(mo>F[1]?1:0)}
  return {C,bad,ym:mo?y+'-'+String(mo).padStart(2,'0'):'',line,due,shape:L.filter(s=>/\d:\d\d/.test(s)).slice(0,6).map(s=>s.replace(/\d/g,'0').replace(/[^\W\d_]{4,}/gu,'xxxx'))}}
const iso=(c,ym)=>{const [Y,M]=ym.split('-').map(Number);let y=c.y||Y;if(!c.y&&c.m-M>6)y--;if(!c.y&&M-c.m>6)y++;return `${y}-${String(c.m).padStart(2,'0')}-${String(c.d).padStart(2,'0')}`};
const clean=s=>String(s).replace(/[\t\n\r]/g,' '),pack=(C,ym)=>C.map(c=>[iso(c,ym),c.t,clean(c.n),c.s,c.c,c.k,clean(c.x)].join('\t')).join('\n');
const memoC=new Map();
function rowsOf(b){const o=memoC.get(b.id);if(o&&o[0]===b.rows)return o[1];const R=(b.rows||'').split('\n').filter(Boolean).map(l=>{const [d,t,n,s,c,k,x]=l.split('\t');return {d,t,n,s:+s||0,c:+c||0,k,x:x||'',ym:b.ym,line:b.line||''}});memoC.set(b.id,[b.rows,R]);return R}
/* ---- الحالة ---- */
const S={on:'',tab:'list',q:'',ym:'',line:'',k:'',paid:false,du:'',mn:'',sort:'d',dir:-1,top:'n',more:200,a:'',b:''};viewObj(S);
let I=null; /* الفاتورة اللي عم تنراجع: ما بتنحفظ قبل موافقتك */
export const callsOn=()=>S.on==='calls';
export const callsShut=()=>{I=null;memoC.clear();S.q=''};
addEventListener('j1lock',callsShut);addEventListener('hashchange',()=>{I=null});
const open=()=>!KINDS.tbill.locked?.();
/* ---- الكتابة ---- */
const mm=n=>moneyText({n,c:'AED'}),dur=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const ymT=ym=>ym?new Intl.DateTimeFormat(prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(ym+'-01T12:00:00Z')):'';
const bills=()=>live('tbill').sort((a,b)=>b.ym.localeCompare(a.ym)||(a.line||'').localeCompare(b.line||'')),months=B=>[...new Set(B.map(b=>b.ym))],lines=B=>[...new Set(B.map(b=>b.line||''))];
const lineT=l=>l||T('خطي','My line'),sum=(A,f)=>A.reduce((a,x)=>a+f(x),0);
const stat=A=>({n:A.length,s:sum(A,x=>x.s),c:sum(A,x=>x.c),u:new Set(A.map(x=>x.n)).size});
const allRows=(ym,l=S.line)=>bills().filter(b=>(!ym||b.ym===ym)&&(!l||lineT(b.line)===l)).flatMap(rowsOf);
/* فلتر المدة: أكثر أو أقل من كم دقيقة */
const limit=()=>{const v=parseFloat(String(S.mn).replace(',','.'));return S.du&&v>0?v*60:0};
function found(){const N=names(),lim=limit(),w=norm(S.q),dg=normNum(S.q),dt=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(S.q.trim());
  const L=allRows(S.ym).filter(r=>(!S.k||r.k===S.k)&&(!S.paid||r.c>0)&&(!lim||(S.du==='lt'?r.s<lim:r.s>lim))&&(!w||(dt?+r.d.slice(8)===+dt[1]&&+r.d.slice(5,7)===+dt[2]&&(!dt[3]||r.d.slice(0,4)===dt[3]):(dg.length>1&&r.n.includes(dg))||norm(N.get(r.n)||'').includes(w)||norm(r.x).includes(w)||norm(r.n).includes(w))));
  const V={d:r=>r.d+r.t,h:r=>r.t,s:r=>r.s,c:r=>r.c,n:r=>r.n,w:r=>N.get(r.n)||'\uffff',k:r=>r.k}[S.sort],D=V&&new Map(L.map(r=>[r,V(r)]));
  L.sort((a,b)=>{const x=D.get(a),y=D.get(b);return (x<y?-1:x>y?1:0)*S.dir||(b.d+b.t).localeCompare(a.d+a.t)});return {L,N}}
function tops(A){const M=new Map();for(const r of A){const y=M.get(r.n)||M.set(r.n,{n:r.n,q:0,s:0,c:0,last:'',first:'9'}).get(r.n);y.q++;y.s+=r.s;y.c+=r.c;if(r.d>y.last)y.last=r.d;if(r.d<y.first)y.first=r.d}return [...M.values()]}
const who=(n,N)=>`<button type="button" class="lk clw" data-act="clNum" data-v="${esc(n)}" title="${T('كل مكالمات هالرقم','All calls with this number')}">${N.get(n)?`<b>${esc(N.get(n))}</b> `:''}<bdi dir="ltr">${esc(n)}</bdi></button>`,pen=n=>`<button type="button" class="ib np" data-act="clName" data-v="${esc(n)}" title="${T('اسم صاحب الرقم','Owner name')}" aria-label="${T('اسم صاحب الرقم','Owner name')}">✏️</button>`;
const box=A=>{const s=stat(A);return `<div class="kpis"><div><small>${T('المكالمات','Calls')}</small><b dir="ltr">${s.n}</b></div><div><small>${T('المدة','Duration')}</small><b dir="ltr">${dur(s.s)}</b></div><div><small>${T('التكلفة','Cost')} AED</small><b dir="ltr">${mm(s.c)}</b></div><div><small>${T('أرقام مختلفة','Different numbers')}</small><b dir="ltr">${s.u}</b></div></div>`};
/* ---- الأقسام ---- */
const th=(k,l,num)=>`<th class="${num?'num':''}"><button type="button" class="soh" data-act="clSort" data-v="${k}">${l}${S.sort===k?S.dir<0?' ↓':' ↑':''}</button></th>`;
function listOut(full){const {L,N}=found(),K=CAT(),R=full?L:L.slice(0,S.more),ml=lines(bills()).length>1;
  return box(L)+(L.length?`<div class="tw"><table class="stmt clt"><thead><tr>${th('d',T('التاريخ','Date'))}${th('h',T('الساعة','Time'))}${th('w',T('مع مين','With'))}${th('k',T('النوع','Type'))}${th('s',T('المدة','Duration'),1)}${th('c',T('التكلفة','Cost'),1)}${ml?`<th>${T('الخط','Line')}</th>`:''}<th class="np"></th></tr></thead><tbody>${R.map(r=>`<tr><td>${esc(dateText(r.d))}</td><td dir="ltr">${esc(r.t)}</td><td>${who(r.n,N)}</td><td>${K[r.k]||''}${r.x?` <small class="mut">${esc(r.x)}</small>`:''}</td><td class="num">${dur(r.s)}</td><td class="num ${r.c>0?'neg':''}">${mm(r.c)}</td>${ml?`<td><bdi dir="ltr">${esc(lineT(r.line))}</bdi></td>`:''}<td class="np">${pen(r.n)}</td></tr>`).join('')}</tbody></table></div>${L.length>R.length?`<p class="np"><button class="btn" data-act="clMore">${T(`اعرض أكثر (باقي ${L.length-R.length})`,`Show more (${L.length-R.length})`)}</button></p>`:''}`:`<p class="none">${T('ما في مكالمات بهالبحث.','No calls match.')}</p>`)}
const topL=()=>{const f={n:x=>x.q,s:x=>x.s,c:x=>x.c}[S.top]||(x=>x.q);return tops(found().L).sort((a,b)=>f(b)-f(a)||b.q-a.q)};
function topOut(full){const A=topL(),N=names(),R=full?A:A.slice(0,S.more);
  return `<p class="seg np">${[['n',T('عدد المكالمات','Calls')],['s',T('المدة','Duration')],['c',T('التكلفة','Cost')]].map(([k,l])=>`<button data-act="clTop" data-v="${k}" aria-pressed="${S.top===k}">${l}</button>`).join('')}</p>`+(A.length?`<div class="tw"><table class="stmt clt"><thead><tr><th>#</th><th>${T('الرقم وصاحبه','Number & owner')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('التكلفة','Cost')}</th><th>${T('أول مكالمة','First')}</th><th>${T('آخر مكالمة','Last')}</th><th class="np"></th></tr></thead><tbody>${R.map((x,i)=>`<tr><td>${i+1}</td><td>${who(x.n,N)}</td><td class="num">${x.q}</td><td class="num">${dur(x.s)}</td><td class="num">${mm(x.c)}</td><td>${esc(dateText(x.first))}</td><td>${esc(dateText(x.last))}</td><td class="np">${pen(x.n)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${T('ما في مكالمات.','No calls.')}</p>`)}
const pairOf=M=>{const b=M.includes(S.b)?S.b:M[0],a=M.includes(S.a)?S.a:M[M.indexOf(b)+1]||M.find(m=>m!==b)||b;return [a,b]};
function diffs(){const [a,b]=pairOf(months(bills())),A=new Map(tops(allRows(a)).map(x=>[x.n,x])),B=new Map(tops(allRows(b)).map(x=>[x.n,x])),z={q:0,s:0,c:0};
  return [...new Set([...A.keys(),...B.keys()])].map(n=>({n,x:A.get(n)||z,y:B.get(n)||z})).sort((p,q)=>Math.abs(q.y.c-q.x.c)-Math.abs(p.y.c-p.x.c)||Math.abs(q.y.s-q.x.s)-Math.abs(p.y.s-p.x.s))}
const sg=(n,f)=>n?`<span class="${n>0?'neg':'pos'}" dir="ltr">${n>0?'+':'−'}${f(Math.abs(n))}</span>`:'=';
function cmpOut(full){const M=months(bills());if(M.length<2)return `<p class="info">${T('المقارنة بدها فاتورتين. حمّل شهر ثاني وبتطلع هون.','Comparing needs two bills. Add another month.')}</p>`;
  const [a,b]=pairOf(M),x=stat(allRows(a)),y=stat(allRows(b)),N=names(),D=diffs(),K=CAT(),se=(k,v)=>`<select data-change="clSet" data-k="${k}" aria-label="${T('الشهر','Month')}">${M.map(m=>`<option value="${m}" ${m===v?'selected':''}>${esc(ymT(m))}</option>`).join('')}</select>`,C=(r,k)=>sum(r.filter(z=>z.k===k),z=>z.c),ra=allRows(a),rb=allRows(b);
  const due=m=>{const B=bills().filter(z=>z.ym===m&&(!S.line||lineT(z.line)===S.line)&&z.due!=null&&z.due!=='');return B.length?sum(B,z=>+z.due):null},da=due(a),db=due(b),R=[[T('المكالمات','Calls'),x.n,y.n,String],[T('المدة','Duration'),x.s,y.s,dur],[T('أرقام مختلفة','Different numbers'),x.u,y.u,String],...Object.keys(K).filter(k=>C(ra,k)||C(rb,k)).map(k=>[T('تكلفة ','Cost: ')+K[k],C(ra,k),C(rb,k),mm]),[T('تكلفة المكالمات كلها','All calls cost'),x.c,y.c,mm],...(da!==null&&db!==null?[[T('مبلغ الفاتورة','Bill amount'),da,db,mm]]:[])];
  return `<div class="row start np">${se('a',a)} <b>⚖️</b> ${se('b',b)}</div><div class="tw"><table class="stmt"><thead><tr><th></th><th class="num">${esc(ymT(a))}</th><th class="num">${esc(ymT(b))}</th><th class="num">${T('الفرق','Change')}</th></tr></thead><tbody>${R.map(([l,p,q,f])=>`<tr><td>${l}</td><td class="num">${f(p)}</td><td class="num">${f(q)}</td><td class="num">${sg(q-p,f)}</td></tr>`).join('')}</tbody></table></div>
   <h3>${T('الفرق رقم رقم','By number')}</h3><div class="tw"><table class="stmt clt"><thead><tr><th>${T('الرقم وصاحبه','Number & owner')}</th><th class="num">${T('مكالمات','Calls')}</th><th class="num">${T('فرق المدة','Duration change')}</th><th class="num">${T('فرق التكلفة','Cost change')}</th><th></th></tr></thead><tbody>${(full?D:D.slice(0,S.more)).map(r=>`<tr><td>${who(r.n,N)}</td><td class="num">${r.x.q} ← ${r.y.q}</td><td class="num">${sg(r.y.s-r.x.s,dur)}</td><td class="num">${sg(r.y.c-r.x.c,mm)}</td><td>${!r.x.q?'🆕 '+T('جديد','New'):!r.y.q?T('ما تكرر','Gone'):''}</td></tr>`).join('')}</tbody></table></div>`}
function billsOut(){const B=bills();return `<div class="tw"><table class="stmt"><thead><tr><th>${T('الشهر','Month')}</th><th>${T('الخط','Line')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('تكلفة المكالمات','Calls cost')}</th><th class="num">${T('مبلغ الفاتورة','Bill amount')}</th><th class="np"></th></tr></thead><tbody>${B.map(b=>{const s=stat(rowsOf(b));return `<tr><td><button class="lk" data-act="clMon" data-v="${esc(b.ym)}"><b>${esc(ymT(b.ym))}</b></button></td><td><bdi dir="ltr">${esc(lineT(b.line))}</bdi></td><td class="num">${s.n}</td><td class="num">${dur(s.s)}</td><td class="num">${mm(s.c)}</td><td class="num">${b.due!=null&&b.due!==''?mm(+b.due):''}</td><td class="np"><button class="ib" data-act="clDel" data-v="${esc(b.id)}" aria-label="${T('احذف الفاتورة','Delete bill')}">🗑</button></td></tr>`}).join('')}</tbody></table></div>`}
/* ---- التحميل والمراجعة ---- */
function impOut(){
  if(I.busy)return `<section class="panel"><p class="none">⏳ ${T('عم بقرأ الفاتورة…','Reading the bill…')}</p></section>`;
  if(I.pw)return `<section class="panel"><h3>🔑 ${T('الفاتورة عليها كلمة سر','The bill has a password')}</h3><p class="mut">${T('اكتب كلمة سر ملف الفاتورة. ما بتنحفظ بأي مكان.','Type the PDF password. It is never stored.')}</p><form data-form="clPw" novalidate class="row start"><input id="clPw" type="password" dir="ltr" autocomplete="off" aria-label="${T('كلمة سر الفاتورة','Bill password')}"><button class="btn p">🔓 ${T('افتح','Open')}</button><button type="button" class="btn" data-act="clNo">${T('إلغاء','Cancel')}</button></form>${I.pw>1?`<p class="err" role="alert">${T('كلمة السر مش صح، جرّب مرة ثانية.','Wrong password, try again.')}</p>`:''}</section>`;
  const X=I.X;if(!X.C.length)return `<section class="panel warn"><h3>⚠️ ${T('ما لقيت مكالمات بهالملف','No calls found in this file')}</h3><p>${T('يمكن شكل الفاتورة غير، أو الملف صور. ما انحفظ شي.','The layout may differ, or the file is scanned. Nothing was saved.')}</p>${X.shape.length?`<p>${T('انسخ شكل الأسطر هاد وابعته للمساعد. كل الأرقام صارت أصفار، والكلمات مخفية:','Copy this shape for support. All digits are zeros and words are hidden:')}</p><pre dir="ltr" class="clsh">${esc(X.shape.join('\n'))}</pre>`:''}<button class="btn" data-act="clNo">${T('سكّر','Close')}</button></section>`;
  const s=stat(X.C),K=CAT(),Y=new Date().getFullYear(),[y,m]=X.ym.split('-'),by=Object.keys(K).map(k=>[k,X.C.filter(c=>c.k===k)]).filter(z=>z[1].length),yrs=[...new Set([+y,...Array.from({length:12},(_,i)=>Y+1-i)])].sort((a,b)=>b-a);
  return `<section class="panel" id="clImp"><h3>🔎 ${T('راجع الفاتورة قبل الحفظ','Check the bill before saving')}</h3>${box(X.C)}<p>${by.map(([k,A])=>`<span class="badge">${K[k]}: ${A.length} · <bdi dir="ltr">${mm(sum(A,z=>z.c))}</bdi></span>`).join(' ')}</p>${X.bad.length?`<p class="late">⚠ ${T(`${X.bad.length} سطر ما انقرأ، يعني المجموع ممكن يكون ناقص:`,`${X.bad.length} line(s) could not be read:`)}</p><pre dir="ltr" class="clsh">${esc(X.bad.slice(0,5).join('\n'))}</pre>`:''}
   <form data-form="clSave" novalidate class="boxf"><label>${T('شهر الفاتورة','Bill month')}<select id="clM">${Array.from({length:12},(_,i)=>{const v=String(i+1).padStart(2,'0');return `<option value="${v}" ${v===m?'selected':''}>${esc(new Intl.DateTimeFormat(prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',{month:'long',timeZone:'UTC'}).format(new Date('2026-'+v+'-01T12:00:00Z')))}</option>`}).join('')}</select></label><label>${T('السنة','Year')}<select id="clY">${yrs.map(v=>`<option ${v===+y?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>${T('رقم الخط','Line number')}<input id="clL" dir="ltr" inputmode="tel" autocomplete="off" maxlength="20" value="${esc(X.line||bills()[0]?.line||'')}"></label><label>${T('مبلغ الفاتورة كامل (اختياري)','Full bill amount (optional)')}<input id="clA" dir="ltr" inputmode="decimal" autocomplete="off" maxlength="12" value="${X.due!==null?mm(X.due):''}"></label>
    <button class="btn p">💾 ${T('احفظ الفاتورة','Save the bill')}</button><button type="button" class="btn" data-act="clNo">${T('إلغاء','Cancel')}</button></form>
   <h4>${T('أول 5 أسطر، طابقها مع الفاتورة','First 5 lines, compare with the bill')}</h4><div class="tw"><table class="stmt"><tbody>${X.C.slice(0,5).map(c=>`<tr><td dir="ltr">${c.d}/${c.m}</td><td dir="ltr">${c.t}</td><td dir="ltr">${esc(c.n)}</td><td>${K[c.k]}</td><td class="num">${dur(c.s)}</td><td class="num">${mm(c.c)}</td></tr>`).join('')}</tbody></table></div></section>`}
async function readIt(pw){const f=I.f,me=I;I.busy=true;data.redraw();
  try{const X=parseBill(await pdfLines(f,pw));if(I!==me)return;Object.assign(I,{busy:false,pw:0,X})}
  catch(e){if(I!==me)return;I.busy=false;if(e?.name==='PasswordException'){I.pw=e.code===2?2:1}else{console.error(e);I=null;toast(T('ما قدرت أقرأ الملف. تأكد إنه PDF.','Could not read the file. Is it a PDF?'))}}
  data.redraw();setTimeout(()=>$('#clPw')?.focus(),60)}
changes.clPdf=i=>{const f=i.files[0];i.value='';if(!f||!open())return;I={f};return readIt()};
forms.clPw=()=>{const v=$('#clPw').value;return v?readIt(v):$('#clPw').focus()};
actions.clNo=()=>{I=null;data.redraw()};
forms.clSave=async()=>{if(!I?.X||!open())return;const ym=$('#clY').value+'-'+$('#clM').value,line=normNum($('#clL').value),a=$('#clA').value.replace(/,/g,'').trim(),due=a?Math.round(+a*100):null;if(a&&!Number.isFinite(due))return $('#clA').classList.add('bad');
  const id='tb-'+(line.replace(/\D/g,'')||'x')+'-'+ym,old=data.get('tbill',id),X=I.X;
  if(old&&!old._del&&!await ask(T(`فاتورة ${ymT(ym)} لهالخط محفوظة من قبل. أبدّلها بالجديدة؟`,`The ${ymT(ym)} bill for this line is already saved. Replace it?`),T('بدّلها','Replace'),T('لا','No')))return;
  await data.save('tbill',id,{ym,line,rows:pack(X.C,ym),due,_del:false});I=null;Object.assign(S,{tab:'list',ym,q:'',k:'',paid:false,du:'',mn:'',line:''});toast(T(`✓ انحفظت فاتورة ${ymT(ym)}: ${X.C.length} مكالمة`,`✓ Saved ${ymT(ym)}: ${X.C.length} calls`));data.redraw()};
actions.clDel=async id=>{const b=data.get('tbill',id);if(!b||!await ask(T(`أحذف فاتورة ${ymT(b.ym)}؟`,`Delete the ${ymT(b.ym)} bill?`),T('احذف','Delete'),T('لا','No')))return;await data.remove('tbill',id);if(S.ym===b.ym)S.ym='';data.redraw();toast(T('انحذفت الفاتورة','Bill deleted'),{label:T('تراجع','Undo'),fn:async()=>{await data.save('tbill',id,{_del:false});data.redraw()}})};
/* ---- اسم صاحب الرقم ---- */
actions.clName=n=>{if(!open())return;const d=$('#dlg'),N=names();if(d.open)d.close();d.className='edit';d.setAttribute('aria-label',T('اسم صاحب الرقم','Owner name'));
  d.innerHTML=`<div class="hd"><h2>✏️ <bdi dir="ltr">${esc(n)}</bdi></h2></div><form data-form="clName" data-n="${esc(n)}" novalidate><div class="f"><label for="clNm">${T('اسم صاحب الرقم','Owner name')}</label><input id="clNm" dir="auto" autocomplete="off" maxlength="80" list="clNl" value="${esc(N.get(n)||'')}"><datalist id="clNl">${heldKind('person')?'':live('person').map(p=>`<option value="${esc(p.name||'')}">`).join('')}</datalist></div><div class="row"><button class="btn p">💾 ${T('حفظ','Save')}</button><button type="button" class="btn" data-act="clX">${T('إلغاء','Cancel')}</button></div></form>`;d.showModal();$('#clNm').focus()};
actions.clX=()=>$('#dlg').close();
forms.clName=async f=>{const num=f.dataset.n,name=$('#clNm').value.trim();await data.save('tnum','tn-'+num,{num,name,_del:!name});$('#dlg').close();data.redraw();toast(name?T('✓ انحفظ الاسم، وبيطلع بكل الفواتير','✓ Name saved for all bills'):T('انشال الاسم','Name removed'))};
/* ---- الكبسات ---- */
const go=o=>{Object.assign(S,{more:200},o);data.redraw()};
actions.clOn=v=>{I=null;go({on:v})};actions.clTab=v=>go({tab:v});actions.clTop=v=>go({top:v});actions.clMore=()=>go({more:S.more+500});
actions.clNum=n=>go({tab:'list',q:n,ym:'',k:'',paid:false,du:'',mn:''});actions.clMon=v=>go({tab:'list',ym:v,q:''});
actions.clSort=k=>go(S.sort===k?{dir:-S.dir}:{sort:k,dir:['n','w','k','h'].includes(k)?1:-1});
actions.clClr=()=>go({q:'',ym:'',line:'',k:'',paid:false,du:'',mn:'',sort:'d',dir:-1});
changes.clBy=i=>go({sort:i.value.slice(0,1),dir:i.value[1]==='-'?-1:1});
changes.clDu=i=>{go({du:i.value,mn:i.value?S.mn||'1':''});if(i.value)setTimeout(()=>{const m=$('#clMn');m?.focus();m?.select()},60)};
changes.clSet=i=>go({[i.dataset.k]:i.type==='checkbox'?i.checked:i.value});
let wait=0;document.addEventListener('input',e=>{const id=e.target.id;if(id==='clQ')S.q=e.target.value;else if(id==='clMn')S.mn=e.target.value;else return;S.more=200;clearTimeout(wait);wait=setTimeout(()=>{const o=$('#clOut');if(o&&open())o.innerHTML=out()},160)});
/* ---- إكسل وطباعة: نفس اللي ظاهر بالبحث، كامل ---- */
const title=()=>[T('فواتير الاتصالات','Phone bills'),{list:'',top:T('أكثر الأرقام','Top numbers'),cmp:T('مقارنة','Comparison'),bills:T('الفواتير','Bills')}[S.tab],S.tab==='cmp'?'':S.ym?ymT(S.ym):T('كل الشهور','All months')].filter(Boolean).join(' - ');
export function sheet(){const N=names(),K=CAT(),M=[T('الاسم','Name'),T('الرقم','Number')];
  if(S.tab==='top')return {name:T('أكثر الأرقام','Top numbers'),head:[...M,T('المكالمات','Calls'),T('المدة','Duration'),T('التكلفة','Cost')+' AED',T('أول مكالمة','First'),T('آخر مكالمة','Last')],rows:topL().map(x=>[N.get(x.n)||'',x.n,x.q,{s:x.s},{m:x.c},{d:x.first},{d:x.last}])};
  if(S.tab==='cmp'){const [a,b]=pairOf(months(bills()));return {name:T('مقارنة','Comparison'),head:[...M,...[a,b].flatMap(m=>[T('مكالمات ','Calls ')+ymT(m),T('مدة ','Duration ')+ymT(m),T('تكلفة ','Cost ')+ymT(m)]),T('فرق التكلفة','Cost change')],rows:diffs().map(r=>[N.get(r.n)||'',r.n,r.x.q,{s:r.x.s},{m:r.x.c},r.y.q,{s:r.y.s},{m:r.y.c},{m:r.y.c-r.x.c}])}}
  if(S.tab==='bills')return {name:T('الفواتير','Bills'),head:[T('الشهر','Month'),T('الخط','Line'),T('المكالمات','Calls'),T('المدة','Duration'),T('تكلفة المكالمات','Calls cost'),T('مبلغ الفاتورة','Bill amount')],rows:bills().map(b=>{const s=stat(rowsOf(b));return [b.ym,lineT(b.line),s.n,{s:s.s},{m:s.c},b.due!=null&&b.due!==''?{m:+b.due}:'']})};
  return {name:T('المكالمات','Calls'),head:[T('الشهر','Month'),T('التاريخ','Date'),T('الساعة','Time'),...M,T('النوع','Type'),T('تفصيل','Detail'),T('المدة','Duration'),T('التكلفة','Cost')+' AED',T('الخط','Line')],rows:found().L.map(r=>[r.ym,{d:r.d},r.t,N.get(r.n)||'',r.n,K[r.k]||'',r.x,{s:r.s},{m:r.c},lineT(r.line)])}}
actions.clXls=()=>{const s=sheet();if(!s.rows.length)return toast(T('ما في شي للتصدير','Nothing to export'));saveAs(xlsx([s],prefs.lang!=='en'),title()+'.xlsx')};
actions.clPrint=()=>openRep({title:title(),icon:'📞',land:S.tab==='cmp',build:()=>({html:out(true)})});
const out=full=>S.tab==='top'?topOut(full):S.tab==='cmp'?cmpOut(full):S.tab==='bills'?billsOut():listOut(full);
/* ---- الصفحة ---- */
const BY=()=>[['d-',T('الأحدث أول','Newest first')],['d+',T('الأقدم أول','Oldest first')],['s-',T('المدة: الأطول أول','Longest first')],['s+',T('المدة: الأقصر أول','Shortest first')],['n+',T('حسب الرقم','By number')],['w+',T('حسب الاسم','By name')],['w-',T('حسب الاسم بالعكس','By name, reversed')],['c-',T('التكلفة: الأعلى أول','Highest cost first')],['c+',T('التكلفة: الأقل أول','Lowest cost first')],['h+',T('ساعة الاتصال: الأبكر','Time of day, earliest')],['h-',T('ساعة الاتصال: الأخيرة','Time of day, latest')],['k+',T('حسب النوع','By type')],['k-',T('حسب النوع بالعكس','By type, reversed')]];
export const safeTabs=()=>`<p class="seg np cltabs">${[['','🔐',T('صفحات الخزنة','Safe pages')],['calls','📞',T('فواتير الاتصالات','Phone bills')]].map(([k,i,l])=>`<button data-act="clOn" data-v="${k}" aria-pressed="${S.on===k}">${i} ${l}</button>`).join('')}</p>`;
export function callsBody(){
  const B=bills(),K=CAT(),M=months(B),LN=lines(B),sel=(k,l,O)=>`<select data-change="clSet" data-k="${k}" aria-label="${l}"><option value="">${l}</option>${O.map(([v,n])=>`<option value="${esc(v)}" ${v===S[k]?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
  const top=`<div class="row start np"><label class="btn p">⬆ ${T('حمّل فاتورة PDF','Add a PDF bill')}<input type="file" class="vh" accept=".pdf,application/pdf" data-change="clPdf"></label>${B.length?`<button class="btn" data-act="clXls">⬇ ${T('إكسل','Excel')}</button><button class="btn" data-act="clPrint">🖨 ${T('طباعة','Print')}</button>`:''}<button class="btn" data-act="sfLockNow">🔒 ${T('اقفل الخزنة','Lock the safe')}</button></div>`;
  if(I)return top+impOut();
  if(!B.length)return top+`<section class="panel"><h3>📞 ${T('حمّل أول فاتورة','Add your first bill')}</h3><p>${T('اختار ملف الـ PDF. إذا عليه كلمة سر بيسألك عنها. بتشوف الشهر والمكالمات قبل الحفظ.','Pick the PDF. If it has a password you will be asked. You review it before saving.')}</p><p class="mut">${T('الملف بينقرأ على جهازك وما بينحفظ، والمكالمات بتنحفظ مشفّرة وبنفس قفل الخزنة.','The file is read on your device and not kept. Calls are stored encrypted behind the safe lock.')}</p></section>`;
  return top+`<p class="seg np">${[['list','📋',T('المكالمات','Calls')],['top','🏆',T('أكثر الأرقام','Top numbers')],['cmp','⚖️',T('مقارنة','Compare')],['bills','🗂',T('الفواتير','Bills')+` (${B.length})`]].map(([k,i,l])=>`<button data-act="clTab" data-v="${k}" aria-pressed="${S.tab===k}">${i} ${l}</button>`).join('')}</p>
   ${S.tab==='bills'?'':`<div class="clf np">${S.tab==='cmp'?'':`<input id="clQ" type="search" dir="auto" autocomplete="off" placeholder="🔎 ${T('رقم أو اسم أو تاريخ 15/11','Number, name or date 15/11')}" value="${esc(S.q)}" aria-label="${T('بحث','Search')}">${sel('ym',T('كل الشهور','All months'),M.map(m=>[m,ymT(m)]))}${sel('k',T('كل الأنواع','All types'),Object.entries(K))}<label class="chk"><input type="checkbox" data-change="clSet" data-k="paid" ${S.paid?'checked':''}> ${T('المدفوعة بس','Charged only')}</label><select data-change="clDu" aria-label="${T('المدة','Duration')}">${[['',T('كل المدد','Any duration')],['gt',T('أكثر من','Longer than')],['lt',T('أقل من','Shorter than')]].map(([v,n])=>`<option value="${v}" ${v===S.du?'selected':''}>${n}</option>`).join('')}</select>${S.du?`<label class="clm"><input id="clMn" inputmode="decimal" dir="ltr" autocomplete="off" maxlength="5" value="${esc(S.mn)}" aria-label="${T('دقائق','Minutes')}"> ${T('دقيقة','min')}</label>`:''}${S.tab==='list'?`<select data-change="clBy" aria-label="${T('الترتيب','Sort')}">${BY().map(([v,n])=>`<option value="${v}" ${v===S.sort+(S.dir<0?'-':'+')?'selected':''}>↕ ${n}</option>`).join('')}</select>`:''}`}${LN.length>1?sel('line',T('كل الخطوط','All lines'),LN.map(l=>[lineT(l),lineT(l)])):''}${S.tab==='cmp'?'':`<button class="btn sm" data-act="clClr">🧹 ${T('امسح الفرز','Clear')}</button>`}</div>`}<div id="clOut">${out()}</div>`}
