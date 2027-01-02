/* 📞 فواتير الاتصالات، جوّا الخزنة وبنفس قفلها. الـ PDF بينقرأ على الجهاز وما بينحفظ، ولا كلمة سره.
   tbill = فاتورة شهر لخط: rows سطر لكل مكالمة (تاريخ، ساعة، رقم، ثواني، فلس، نوع، تفصيل). tnum = اسم صاحب رقم */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {dateText,moneyText} from './fields.js';
import {prefs} from './prefs.js';
import {loadPdf} from './matpdf.js';
import {heldKind} from './seclock.js';
import {openRep} from './repwin.js';
import {xlsx,saveAs} from './xlsxout.js';
import {ranks} from './rank.js';
import {readCalls} from './callxl.js';
import {$,esc,actions,forms,changes,toast,ask,norm,viewObj} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
KINDS.tbill={g:'main',icon:'📞'};KINDS.tnum={g:'main',icon:'📞'};
const live=k=>data.list(k).filter(r=>!r._del);
const CAT=()=>({nat:T('محلي','National'),intl:T('دولي','International'),roam:T('تجوال','Roaming'),sms:T('رسائل','Messages'),data:T('إنترنت','Data'),oth:T('غيره','Other')});
/* ---- الأرقام والأسماء ---- */
/* كود الدولة ← الدولة. الإمارات 971 محلي، وأي كود ثاني دولي، وبلا كود محلي */
const CODES=new Map('1US 7RU 20EG 27ZA 30GR 31NL 32BE 33FR 34ES 36HU 39IT 40RO 41CH 43AT 44GB 45DK 46SE 47NO 48PL 49DE 51PE 52MX 53CU 54AR 55BR 56CL 57CO 58VE 60MY 61AU 62ID 63PH 64NZ 65SG 66TH 81JP 82KR 84VN 86CN 90TR 91IN 92PK 93AF 94LK 95MM 98IR 211SS 212MA 213DZ 216TN 218LY 220GM 221SN 222MR 223ML 224GN 225CI 226BF 227NE 228TG 229BJ 230MU 231LR 232SL 233GH 234NG 235TD 236CF 237CM 238CV 239ST 240GQ 241GA 242CG 243CD 244AO 245GW 248SC 249SD 250RW 251ET 252SO 253DJ 254KE 255TZ 256UG 257BI 258MZ 260ZM 261MG 262RE 263ZW 264NA 265MW 266LS 267BW 268SZ 269KM 291ER 350GI 351PT 352LU 353IE 354IS 355AL 356MT 357CY 358FI 359BG 370LT 371LV 372EE 373MD 374AM 375BY 376AD 377MC 378SM 380UA 381RS 382ME 383XK 385HR 386SI 387BA 389MK 420CZ 421SK 423LI 501BZ 502GT 503SV 504HN 505NI 506CR 507PA 509HT 591BO 592GY 593EC 595PY 597SR 598UY 670TL 673BN 675PG 679FJ 850KP 852HK 853MO 855KH 856LA 880BD 886TW 960MV 961LB 962JO 963SY 964IQ 965KW 966SA 967YE 968OM 970PS 971AE 972IL 973BH 974QA 975BT 976MN 977NP 992TJ 993TM 994AZ 995GE 996KG 998UZ'.split(' ').map(x=>[x.replace(/\D/g,''),x.replace(/\d/g,'')]));
const isoOf=d=>{for(const n of [3,2,1]){const c=CODES.get(d.slice(0,n));if(c)return c}return ''};
/* نفس الرقم بكل أشكاله بيصير واحد: الإمارات 05…، والدولي 00كود… (حتى لو بالفاتورة بلا 00 أو +) */
export const normNum=s=>{let v=String(s||'').replace(/[^\d+*#]/g,'').replace(/^\+/,'00');const u=/^(?:00)?9710?(\d{7,9})$/.exec(v);if(u)return '0'+u[1];return /^[1-9]\d{9,14}$/.test(v)&&isoOf(v)?'00'+v:v};
const coOf=n=>/^00\d/.test(n)?isoOf(n.slice(2)):'AE';
let DN=null;const coT=c=>{if(!c)return T('دولة غير معروفة','Unknown country');if(c==='US')return T('أمريكا وكندا','USA & Canada');if(c==='AE')return T('الإمارات','UAE');if(c==='PS')return T('فلسطين','Palestine');if(DN?.l!==prefs.lang)DN={l:prefs.lang,f:new Intl.DisplayNames([prefs.lang==='en'?'en':'ar'],{type:'region'})};return DN.f.of(c)};
/* المكالمة: النوع من كود الرقم. الرسائل والإنترنت والتجوال بيضلوا مثل الفاتورة */
export const kindOf=(k,n)=>k==='nat'||k==='intl'||!k?(/^00\d/.test(n)?'intl':'nat'):k;
function names(){const M=new Map();if(!heldKind('person'))for(const p of live('person'))for(const f of ['phone','phone2']){const n=normNum(p[f]);if(n.length>6)M.set(n,p.name||'')}for(const r of live('tnum'))if(r.name){const p=r.who&&!heldKind('person')&&data.get('person',r.who);M.set(normNum(r.num),p&&!p._del&&p.name||r.name)}return M}
/* ---- قراءة الفاتورة ---- */
const ROW=/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\s+(\d{1,2}:\d{2})(?::\d{2})?\s+(.*?)\s*(-?\d[\d,]*\.\d{2,3})(?:\s+\D{0,12})?$/,STARTS=/^\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\s+\d{1,2}:\d{2}/;
/* الفاتورة ممكن تكون عمودين جنب بعض: منعرف وين ببلّش كل عمود من خانات التاريخ، ومنقرأ عمود عمود */
export async function billLines(f,password){
  const L=await loadPdf(),pdf=await L.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,...(password?{password}:{})}).promise,out=[];
  for(let p=1;p<=pdf.numPages;p++){const I=(await (await pdf.getPage(p)).getTextContent()).items.filter(i=>i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],w:i.width||0,s:i.str}));
    const X=I.filter(i=>/^\s*\d{1,2}[\/\-]\d{1,2}([\/\-]\d{2,4})?(\s|$)/.test(i.s)).map(i=>i.x).sort((a,b)=>a-b),G=[];for(const x of X){const g=G.at(-1);if(g&&x-g.b<60){g.b=x;g.n++}else G.push({a:x,b:x,n:1})}
    const cut=G.filter(g=>g.n>2).slice(1).map(g=>g.a-4),C=Array.from({length:cut.length+1},()=>[]);for(const i of I)C[cut.filter(c=>i.x>=c).length].push(i);
    for(const col of C){const R=[];for(const i of col.sort((a,b)=>b.y-a.y)){const r=R.at(-1);if(r&&r.y-i.y<3)r.L.push(i);else R.push({y:i.y,L:[i]})}
      for(const r of R){let s='',e=null;for(const i of r.L.sort((a,b)=>a.x-b.x)){if(e!==null&&i.x-e>1.8&&!/\s$/.test(s))s+=' ';s+=i.s;e=i.x+i.w}out.push(s)}}}
  return out}
/* مكالمتين بنفس السطر: كل وحدة لحالها */
const CUT=/\s+(?=\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\s+\d{1,2}:\d{2}(?::\d{2})?\s)/;
export const secOf=s=>{const a=s.split(':').map(Number);return a.length===3?a[0]*3600+a[1]*60+a[2]:a[0]*60+a[1]};
export const catOf=s0=>{const s=plain(s0)+' '+flipAr(plain(s0));return catIn(s)};
const catIn=s=>/roam|تجوال/i.test(s)?'roam':/\bsms\b|\bmms\b|messag|رسائل/i.test(s)?'sms':/internation|دولي/i.test(s)?'intl':/مكالمات|\bcalls?\b/i.test(s)?'nat':/\bdata\b|internet|بيانات|انترنت/i.test(s)?'data':/nation|local|محلي/i.test(s)?'nat':'';
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
/* فاتورة التاريخ فيها باسم الشهر (01 نوفمبر 2026)، عربي أو إنجليزي، والأعمدة من أي جهة: منعرف كل خانة من شكلها.
   في وقتين بالسطر: الأقرب للتاريخ هو ساعة الاتصال، والثاني المدة */
const plain=s=>String(s).replace(/[\u00a1-\u00ff]/g,' ').normalize('NFKC').replace(/[\u064b-\u065f\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
const flipAr=s=>s.replace(/[\u0600-\u06ff]+/g,m=>[...m].reverse().join(''));
const AMON=['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','اغسطس','سبتمبر','اكتوبر','نوفمبر','ديسمبر'];
/* بعض الفواتير خطها بيضيّع حرف من الحروف الملزوقة: «نوفمب» = نوفمبر. منقبل حرف ناقص إذا ما بيحتمل إلا شهر واحد */
const lossy=(w,m)=>{if(w.length<3||m.length-w.length>1||w.length>=m.length)return false;let i=0;for(const c of m)if(c===w[i])i++;return i===w.length};
export const monOf=w=>{const r=flipAr(w),i=AMON.findIndex(m=>m===w||m===r);if(i>=0)return i+1;if(/^[\u0600-\u06ff]+$/.test(w)){const L=AMON.map((m,k)=>lossy(w,m)||lossy(r,m)?k+1:0).filter(Boolean);return L.length===1?L[0]:0}return /^[a-z]{3,9}\.?$/i.test(w)&&(x=>x>=0&&/^(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?)\.?$/i.test(w)?x:-1)(MON.indexOf(w.slice(0,3).toLowerCase()))+1};
function namedRow(s){
  const K=plain(s).replace(/([\u0600-\u06ff])(?=\d)|(\d)(?=[\u0600-\u06ff])/g,'$1$2 ').split(/\s+/).filter(Boolean),mi=K.findIndex(monOf);if(mi<0)return null;
  const tm=K.map((k,i)=>[k,i]).filter(([k])=>/^\d{1,3}:\d{2}(:\d{2})?$/.test(k)),mo=K.map((k,i)=>[k,i]).filter(([k])=>/^-?\d[\d,]*\.\d{2,3}$/.test(k)),dd=[mi-1,mi+1].find(i=>/^(0?[1-9]|[12]\d|3[01])$/.test(K[i]||'')),yy=[mi-1,mi+1,mi-2,mi+2,...K.keys()].find(i=>/^20\d\d$/.test(K[i]||''));
  if(!tm.length||!mo.length||dd===undefined)return null;
  tm.sort((a,b)=>Math.abs(a[1]-mi)-Math.abs(b[1]-mi));const used=new Set([mi,dd,yy,tm[0][1],tm[1]?.[1]]),cost=mo.sort((a,b)=>Math.abs(b[1]-mi)-Math.abs(a[1]-mi))[0];used.add(cost[1]);
  const rest=K.map((k,i)=>[k,i]).filter(([,i])=>!used.has(i)),nu=rest.find(([k])=>/^\+?[\d*#][\d*#-]{2,}$/.test(k)),x=rest.filter(r=>r!==nu).map(r=>r[0]).join(' ');
  if(cost[0][0]==='-'||(!nu&&!tm[1]))return null; /* سطر دفعة، مش مكالمة */
  return {d:+K[dd],m:monOf(K[mi]),y:yy===undefined?0:+K[yy],t:tm[0][0].split(':').slice(0,2).join(':').padStart(5,'0'),n:nu?normNum(nu[0]):x||'?',s:tm[1]?secOf(tm[1][0]):0,c:Math.round(parseFloat(cost[0].replace(/,/g,''))*100),x:nu?x:''}}
export function parseBill(lines,now=new Date()){
  const L=lines.map(s=>String(s).split('\u0001')[0].replace(/\s+/g,' ').trim()).flatMap(s=>s.split(CUT)).filter(Boolean),C=[],bad=[],full=[];let cat='',sub='',line='',maybe='',due=null;
  for(const s of L){
    const r=ROW.exec(s);
    if(r&&+r[1]<=31&&+r[2]<=12){let mid=r[5],sec=0;const d=/(?:^|\s)(\d{1,3}:\d{2}(?::\d{2})?)(?=\s|$)/.exec(mid);if(d){sec=secOf(d[1]);mid=mid.replace(d[1],' ')}
      const tk=mid.trim().split(/\s+/).filter(Boolean),i=tk.findIndex(x=>/^\+?[\d*#][\d*#-]{2,}$/.test(x)),num=i<0?tk.join(' '):normNum(tk[i]),x=i<0?'':tk.filter((_,j)=>j!==i).join(' ');
      C.push({d:+r[1],m:+r[2],y:r[3]?+(r[3].length===2?'20'+r[3]:r[3]):0,t:r[4].padStart(5,'0'),n:num||'?',s:sec,c:Math.round(parseFloat(r[6].replace(/,/g,''))*100),k:kindOf(cat,num),x:x||sub});continue}
    const nr=namedRow(s);if(nr){C.push({...nr,k:kindOf(cat,nr.n),x:nr.x||sub});continue}
    if(STARTS.test(s)){bad.push(s);continue}
    if(/\d:\d{2}/.test(s)&&/(?:^|\s)(?:00)?\+?\d{9,14}(?=\s|$)/.test(s)&&/\d\.\d{2}(\s|$)/.test(s)){bad.push(s);continue}
    for(const m of s.matchAll(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d\d)\b/g))if(+m[2]<=12)full.push([+m[3],+m[2]]);
    for(const m of s.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+(20\d\d)\b/gi))full.push([+m[2],MON.indexOf(m[1].toLowerCase())+1]);
    if(!line){const m=/(?:mobile|phone|number|account|رقم)\D{0,25}((?:\+|00)?971\s?5\d[\s-]?\d{3}[\s-]?\d{4}|05\d[\s-]?\d{3}[\s-]?\d{4})(?!\d)/i.exec(s);if(m)line=normNum(m[1])}
    if(!line){const v=plain(s),m=/(?:^|\s)((?:00)?\+?9715\d{8}|05\d{8})(?=\s|$)/.exec(v);if(m&&/هاتف|متحرك|محمول|الخط|رقم/.test(v+' '+flipAr(v)))line=normNum(m[1]);else if(m&&!maybe)maybe=normNum(m[1])}
    if(due===null){const v=plain(s),z=v.match(/\d[\d,]*\.\d{2}(?!\d)/g);if(z?.length===1&&/المستحق|اجمالي الفاتور/.test(v+' '+flipAr(v)))due=Math.round(parseFloat(z[0].replace(/,/g,''))*100)}
    if(due===null){const m=/(?:total\s+(?:amount\s+)?due|amount\s+due|total\s+bill|bill\s+total|total\s+amount\s+payable)[^\d-]{0,20}([\d,]+\.\d{2})\s*$/i.exec(s);if(m)due=Math.round(parseFloat(m[1].replace(/,/g,''))*100)}
    /* عناوين الأقسام: سطر قصير بلا أرقام، مش راس الجدول */
    if(s.length<60&&(!/\d/.test(s)||/[\u0600-\u06ff\ufb50-\ufeff]/.test(s))&&!/date.*(time|number)/i.test(s)){const k=catOf(s);if(k){cat=k;sub=''}else if(/network|landline|fixed|toll|special|premium|شبكة/i.test(s))sub=s}}
  /* الشهر = أكثر شهر فيه مكالمات، والسنة من تواريخ الفاتورة */
  const cnt={};for(const c of C)cnt[c.m]=(cnt[c.m]||0)+1;const mo=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||0;let y=C.find(c=>c.y&&c.m===mo)?.y||0;
  if(!y&&mo){const F=full.filter(([Y])=>Y<=now.getFullYear()+1).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0]||[now.getFullYear(),now.getMonth()+1];y=F[0]-(mo>F[1]?1:0)}
  return {C,bad,ym:mo?y+'-'+String(mo).padStart(2,'0'):'',line:line||maybe,due,shape:L.filter(s=>/\d:\d\d/.test(s)).slice(0,6).map(s=>s.replace(/\d/g,'0').replace(/[^\W\d_]{4,}/gu,'xxxx'))}}
const iso=(c,ym)=>{const [Y,M]=ym.split('-').map(Number);let y=c.y||Y;if(!c.y&&c.m-M>6)y--;if(!c.y&&M-c.m>6)y++;return `${y}-${String(c.m).padStart(2,'0')}-${String(c.d).padStart(2,'0')}`};
const clean=s=>String(s).replace(/[\t\n\r]/g,' '),pack=(C,ym)=>C.map(c=>[iso(c,ym),c.t,clean(c.n),c.s,c.c,c.k,clean(c.x)].join('\t')).join('\n');
const memoC=new Map();
function rowsOf(b){const o=memoC.get(b.id);if(o&&o[0]===b.rows)return o[1];const R=(b.rows||'').split('\n').filter(Boolean).flatMap(l=>{const [d,t,n0,s,c,k0,x]=l.split('\t'),n=/[^\d+*#]/.test(n0)?n0:normNum(n0);
  /* محفوظ من نسخة كانت تقرأ العمودين كسطر واحد: منفصلهم وقت القراءة */
  if(CUT.test(' '+(x||'')+' ')){const Z=parseBill([`${d.split('-').reverse().join('/')} ${t} ${n0} ${dur(+s||0)} ${x} ${((+c||0)/100).toFixed(2)}`]).C;if(Z.length>1)return Z.map(z=>({d:iso(z,b.ym),t:z.t,n:z.n,o:coOf(z.n),s:z.s,c:z.c,k:kindOf(k0,z.n),x:z.x,ym:b.ym,line:b.line||'',b:b.id}))}
  return {d,t,n,o:coOf(n),s:+s||0,c:+c||0,k:kindOf(k0,n),x:x||'',ym:b.ym,line:b.line||'',b:b.id}});memoC.set(b.id,[b.rows,R]);return R}
/* ---- الحالة ---- */
const S={on:'',tab:'list',q:'',ym:'',line:'',k:'',co:'',paid:'',du:'',mn:'',sort:'d',dir:-1,top:'n',more:200,a:'',b:''};viewObj(S);
/* المعلّم: مكالمات (نفس سطر rowsOf) وفواتير (رقم السجل) */
const SEL=new Set(),BSEL=new Set();
let I=null; /* الفاتورة اللي عم تنراجع: ما بتنحفظ قبل موافقتك */
export const callsOn=()=>S.on==='calls';
export const callsShut=()=>{I=null;memoC.clear();SEL.clear();BSEL.clear();S.q=''};
addEventListener('j1lock',callsShut);addEventListener('hashchange',()=>{I=null});
const open=()=>!KINDS.tbill.locked?.();
/* ---- الكتابة ---- */
const mm=n=>moneyText({n,c:'AED'}),dur=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const ymT=ym=>ym?new Intl.DateTimeFormat(prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(ym+'-01T12:00:00Z')):'';
const bills=()=>live('tbill').sort((a,b)=>b.ym.localeCompare(a.ym)||(a.line||'').localeCompare(b.line||'')),months=B=>[...new Set(B.map(b=>b.ym))],lines=B=>[...new Set(B.map(b=>b.line||''))];
/* فواتير الخط المختار من الأزرار، أو الكل */
const mine=()=>bills().filter(b=>!S.line||lineT(b.line)===S.line);
const lineT=l=>l||T('خطي','My line'),sum=(A,f)=>A.reduce((a,x)=>a+f(x),0);
const stat=A=>({n:A.length,s:sum(A,x=>x.s),c:sum(A,x=>x.c),u:new Set(A.map(x=>x.n)).size});
const allRows=(ym,l=S.line)=>bills().filter(b=>(!ym||b.ym===ym)&&(!l||lineT(b.line)===l)).flatMap(rowsOf);
/* فلتر المدة: أكثر أو أقل من كم دقيقة */
const limit=()=>{const v=parseFloat(String(S.mn).replace(',','.'));return S.du&&v>0?v*60:0};
function found(){const N=names(),lim=limit(),w=norm(S.q),dg=normNum(S.q),/* رقم مكتوب: بيطابق رقم المكالمة بس */num=/^[\d\s+*#()\-]{2,}$/.test(S.q.trim()),dt=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(S.q.trim());
  const L=allRows(S.ym).filter(r=>(!S.k||r.k===S.k)&&(!S.co||r.o===(S.co==='?'?'':S.co))&&(!S.paid||(S.paid==='y')===r.c>0)&&(!lim||(S.du==='lt'?r.s<lim:r.s>lim))&&(!w||(dt?+r.d.slice(8)===+dt[1]&&+r.d.slice(5,7)===+dt[2]&&(!dt[3]||r.d.slice(0,4)===dt[3]):num?r.n.includes(dg):norm(N.get(r.n)||'').includes(w)||norm(r.x).includes(w)||(r.o!=='AE'&&norm(coT(r.o)).includes(w))||norm(r.n).includes(w))));
  const V={d:r=>r.d+r.t,h:r=>r.t,s:r=>r.s,c:r=>r.c,n:r=>r.n,w:r=>N.get(r.n)||'\uffff',k:r=>r.k}[S.sort],D=V&&new Map(L.map(r=>[r,V(r)]));
  L.sort((a,b)=>{const x=D.get(a),y=D.get(b);return (x<y?-1:x>y?1:0)*S.dir||(b.d+b.t).localeCompare(a.d+a.t)});return {L,N}}
function tops(A){const M=new Map();for(const r of A){const y=M.get(r.n)||M.set(r.n,{n:r.n,q:0,s:0,c:0,last:'',first:'9'}).get(r.n);y.q++;y.s+=r.s;y.c+=r.c;if(r.d>y.last)y.last=r.d;if(r.d<y.first)y.first=r.d}return [...M.values()]}
const who=(n,N)=>`<button type="button" class="lk clw" data-act="clNum" data-v="${esc(n)}" title="${T('كل مكالمات هالرقم','All calls with this number')}">${N.get(n)?`<b>${esc(N.get(n))}</b><small dir="ltr">${esc(n)}</small>`:`<bdi dir="ltr">${esc(n)}</bdi>`}</button>`,pen=n=>`<button type="button" class="ib np" data-act="clName" data-v="${esc(n)}" title="${T('اسم صاحب الرقم','Owner name')}" aria-label="${T('اسم صاحب الرقم','Owner name')}">✏️</button>`;
const box=A=>{const s=stat(A);return `<div class="kpis"><div><small>${T('المكالمات','Calls')}</small><b dir="ltr">${s.n}</b></div><div><small>${T('المدة','Duration')}</small><b dir="ltr">${dur(s.s)}</b></div><div><small>${T('التكلفة','Cost')} AED</small><b dir="ltr">${mm(s.c)}</b></div><div><small>${T('أرقام مختلفة','Different numbers')}</small><b dir="ltr">${s.u}</b></div></div>`};
/* ---- الأقسام ---- */
const typ=(r,K)=>`<span class="clk ${r.k}">${K[r.k]||''}</span>${r.o!=='AE'?` ${esc(coT(r.o))}`:r.x&&r.k!=='nat'?` <small class="mut">${esc(r.x)}</small>`:''}`;
function coOut(){const M=new Map();for(const r of found().L){const y=M.get(r.o)||M.set(r.o,{o:r.o,A:[]}).get(r.o);y.A.push(r)}
  const L=[...M.values()].map(x=>({o:x.o,...stat(x.A)})).sort((a,b)=>b.n-a.n);return L.length?`<div class="tw"><table class="stmt clt"><thead><tr><th>${T('الدولة','Country')}</th><th>${T('النوع','Type')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('التكلفة','Cost')}</th><th class="num">${T('أرقام مختلفة','Different numbers')}</th></tr></thead><tbody>${L.map(x=>`<tr><td><button type="button" class="lk clw" data-act="clCo" data-v="${x.o}"><b>${esc(coT(x.o))}</b></button></td><td><span class="clk ${x.o==='AE'?'nat':'intl'}">${x.o==='AE'?T('محلي','National'):T('دولي','International')}</span></td><td class="num">${x.n}</td><td class="num">${dur(x.s)}</td><td class="num">${mm(x.c)}</td><td class="num">${x.u}</td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${T('ما في مكالمات بهالبحث.','No calls match.')}</p>`}
const th=(k,l,num)=>`<th class="${num?'num':''}"><button type="button" class="soh" data-act="clSort" data-v="${k}">${l}${S.sort===k?S.dir<0?' ↓':' ↑':''}</button></th>`;
let shown=[];
const filt=()=>S.q||S.ym||S.k||S.co||S.paid||limit()||S.line,marked=()=>allRows('','').filter(r=>SEL.has(r));
const selIn=L=>{const n=marked().length;return (n?`<b>☑ ${T(`معلّم: ${n}`,`Marked: ${n}`)}</b><button type="button" class="btn sm cldl" data-act="clDelM">🗑 ${T('احذف المعلّم','Delete marked')}</button><button type="button" class="btn sm" data-act="clUnm">✕ ${T('شيل التعليم','Unmark')}</button>`:`<small class="mut">${T('علّم المربعات لتحذف مكالمات معيّنة','Tick boxes to delete some calls')}</small>`)+(filt()?`<button type="button" class="btn sm cldl" data-act="clDelF">🗑 ${T(`احذف نتيجة البحث (${L.length})`,`Delete search results (${L.length})`)}</button>`:'')};
const selBar=L=>`<div class="row start np ${marked().length?'on':''}" id="clSel">${selIn(L)}</div>`;
function listOut(full){const {L,N}=found(),K=CAT(),R=full?L:shown=L.slice(0,S.more),ml=!S.line&&lines(bills()).length>1;
  return (full||S.q||moreOn()?'':topBox())+box(L)+(full||!L.length?'':selBar(L))+(L.length?`<div class="tw"><table class="stmt clt ${full?'':'cl1'}"><thead><tr>${full?'':`<th class="np" data-l="${T('علّم كل النتيجة','Mark all results')}"><input type="checkbox" data-change="clAll" ${L.every(r=>SEL.has(r))?'checked':''} aria-label="${T('علّم كل النتيجة','Mark all results')}" title="${T('علّم كل النتيجة','Mark all results')}"></th>`}${th('d',T('التاريخ','Date'))}${th('h',T('الساعة','Time'))}${th('w',T('مع مين','With'))}${th('k',T('النوع','Type'))}${th('s',T('المدة','Duration'),1)}${th('c',T('التكلفة','Cost'),1)}${ml?`<th>${T('الخط','Line')}</th>`:''}<th class="np"></th></tr></thead><tbody>${R.map((r,i)=>`<tr>${full?'':`<td class="np"><input type="checkbox" data-change="clOne" data-i="${i}" ${SEL.has(r)?'checked':''} aria-label="${T('علّم المكالمة','Mark call')}"></td>`}<td>${esc(dateText(r.d))}</td><td dir="ltr">${esc(r.t)}</td><td>${who(r.n,N)}</td><td>${typ(r,K)}</td><td class="num">${dur(r.s)}</td><td class="num ${r.c>0?'neg':''}">${mm(r.c)}</td>${ml?`<td><bdi dir="ltr">${esc(lineT(r.line))}</bdi></td>`:''}<td class="np">${pen(r.n)}</td></tr>`).join('')}</tbody></table></div>${L.length>R.length?`<p class="np"><button class="btn" data-act="clMore">${T(`اعرض أكثر (باقي ${L.length-R.length})`,`Show more (${L.length-R.length})`)}</button></p>`:''}`:`<p class="none">${T('ما في مكالمات بهالبحث.','No calls match.')}</p>`)}
/* رسم أعلى 10: بعدد المكالمات وبالمدة، حسب الشهر والخط المختارين. الرسائل والإنترنت مش مكالمات */
function charts(){const A=tops(allRows(S.ym).filter(r=>r.k!=='sms'&&r.k!=='data'&&/^[\d+*#]+$/.test(r.n))),N=names(),one=(t,f,v,x)=>`<div><h3>${t}</h3>${ranks([...A].sort((a,b)=>f(b)-f(a)||b.q-a.q).filter(a=>f(a)>0).slice(0,10).map(a=>({l:N.get(a.n)||a.n,x:x(a),h:'@clNum:'+a.n,n:f(a),v:v(a)})))}</div>`,q=a=>T(`${a.q} مكالمة`,`${a.q} calls`);
  return A.length?`<div class="grid2 clg">${one('📞 '+T('أكثر 10 أرقام اتصلت فيهم','Top 10 by calls'),a=>a.q,a=>String(a.q),a=>dur(a.s))}${one('⏱ '+T('أعلى 10 أرقام بالمدة','Top 10 by duration'),a=>a.s,a=>dur(a.s),q)}</div>`:''}
/* كم فرز شغّال من «فرز أكثر» */
const moreOn=()=>['k','co','paid','du'].filter(k=>S[k]).length;
const topBox=()=>{const h=charts();return h?`<details class="panel clgp np" ${localStorage.getItem('j1.clg')==='0'?'':'open'}><summary>📊 ${T('أعلى 10 أرقام','Top 10 numbers')} · ${esc(S.ym?ymT(S.ym):T('كل الشهور','All months'))}${S.line?` · <bdi dir="ltr">${esc(S.line)}</bdi>`:''}</summary>${h}</details>`:''};
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('clgp'))localStorage.setItem('j1.clg',e.target.open?'1':'0');else if(e.target.classList?.contains('clfm')&&!moreOn())S.fm=e.target.open},true);
const topL=()=>{const f={n:x=>x.q,s:x=>x.s,c:x=>x.c}[S.top]||(x=>x.q);return tops(found().L).sort((a,b)=>f(b)-f(a)||b.q-a.q)};
function topOut(full){const A=topL(),N=names(),R=full?A:A.slice(0,S.more);
  return (full?charts():S.q||moreOn()?'':topBox())+`<p class="seg np">${[['n',T('عدد المكالمات','Calls')],['s',T('المدة','Duration')],['c',T('التكلفة','Cost')]].map(([k,l])=>`<button data-act="clTop" data-v="${k}" aria-pressed="${S.top===k}">${l}</button>`).join('')}</p>`+(A.length?`<div class="tw"><table class="stmt clt"><thead><tr><th>#</th><th>${T('الرقم وصاحبه','Number & owner')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('التكلفة','Cost')}</th><th>${T('أول مكالمة','First')}</th><th>${T('آخر مكالمة','Last')}</th><th class="np"></th></tr></thead><tbody>${R.map((x,i)=>`<tr><td>${i+1}</td><td>${who(x.n,N)}</td><td class="num">${x.q}</td><td class="num">${dur(x.s)}</td><td class="num">${mm(x.c)}</td><td>${esc(dateText(x.first))}</td><td>${esc(dateText(x.last))}</td><td class="np">${pen(x.n)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="none">${T('ما في مكالمات.','No calls.')}</p>`)}
const pairOf=M=>{const b=M.includes(S.b)?S.b:M[0],a=M.includes(S.a)?S.a:M[M.indexOf(b)+1]||M.find(m=>m!==b)||b;return [a,b]};
function diffs(){const [a,b]=pairOf(months(mine())),A=new Map(tops(allRows(a)).map(x=>[x.n,x])),B=new Map(tops(allRows(b)).map(x=>[x.n,x])),z={q:0,s:0,c:0};
  return [...new Set([...A.keys(),...B.keys()])].map(n=>({n,x:A.get(n)||z,y:B.get(n)||z})).sort((p,q)=>Math.abs(q.y.c-q.x.c)-Math.abs(p.y.c-p.x.c)||Math.abs(q.y.s-q.x.s)-Math.abs(p.y.s-p.x.s))}
const sg=(n,f)=>n?`<span class="${n>0?'neg':'pos'}" dir="ltr">${n>0?'+':'−'}${f(Math.abs(n))}</span>`:'=';
function cmpOut(full){const M=months(mine());if(M.length<2)return `<p class="info">${T('المقارنة بدها فاتورتين. حمّل شهر ثاني وبتطلع هون.','Comparing needs two bills. Add another month.')}</p>`;
  const [a,b]=pairOf(M),x=stat(allRows(a)),y=stat(allRows(b)),N=names(),D=diffs(),K=CAT(),se=(k,v)=>`<select data-change="clSet" data-k="${k}" aria-label="${T('الشهر','Month')}">${M.map(m=>`<option value="${m}" ${m===v?'selected':''}>${esc(ymT(m))}</option>`).join('')}</select>`,C=(r,k)=>sum(r.filter(z=>z.k===k),z=>z.c),ra=allRows(a),rb=allRows(b);
  const due=m=>{const B=mine().filter(z=>z.ym===m&&z.due!=null&&z.due!=='');return B.length?sum(B,z=>+z.due):null},da=due(a),db=due(b),R=[[T('المكالمات','Calls'),x.n,y.n,String],[T('المدة','Duration'),x.s,y.s,dur],[T('أرقام مختلفة','Different numbers'),x.u,y.u,String],...Object.keys(K).filter(k=>C(ra,k)||C(rb,k)).map(k=>[T('تكلفة ','Cost: ')+K[k],C(ra,k),C(rb,k),mm]),[T('تكلفة المكالمات كلها','All calls cost'),x.c,y.c,mm],...(da!==null&&db!==null?[[T('مبلغ الفاتورة','Bill amount'),da,db,mm]]:[])];
  return `<div class="row start np">${se('a',a)} <b>⚖️</b> ${se('b',b)}</div><div class="tw"><table class="stmt"><thead><tr><th></th><th class="num">${esc(ymT(a))}</th><th class="num">${esc(ymT(b))}</th><th class="num">${T('الفرق','Change')}</th></tr></thead><tbody>${R.map(([l,p,q,f])=>`<tr><td>${l}</td><td class="num">${f(p)}</td><td class="num">${f(q)}</td><td class="num">${sg(q-p,f)}</td></tr>`).join('')}</tbody></table></div>
   <h3>${T('الفرق رقم رقم','By number')}</h3><div class="tw"><table class="stmt clt"><thead><tr><th>${T('الرقم وصاحبه','Number & owner')}</th><th class="num">${T('مكالمات','Calls')}</th><th class="num">${T('فرق المدة','Duration change')}</th><th class="num">${T('فرق التكلفة','Cost change')}</th><th></th></tr></thead><tbody>${(full?D:D.slice(0,S.more)).map(r=>`<tr><td>${who(r.n,N)}</td><td class="num">${r.x.q} ← ${r.y.q}</td><td class="num">${sg(r.y.s-r.x.s,dur)}</td><td class="num">${sg(r.y.c-r.x.c,mm)}</td><td>${!r.x.q?'🆕 '+T('جديد','New'):!r.y.q?T('ما تكرر','Gone'):''}</td></tr>`).join('')}</tbody></table></div>`}
function billsOut(){const B=mine();for(const i of BSEL)if(!B.some(b=>b.id===i))BSEL.delete(i);return (BSEL.size?`<div class="row start np"><b>☑ ${T(`معلّم: ${BSEL.size}`,`Marked: ${BSEL.size}`)}</b><button class="btn sm cldl" data-act="clDelB">🗑 ${T('احذف الفواتير المعلّمة','Delete marked bills')}</button></div>`:'')+`<div class="tw"><table class="stmt"><thead><tr><th class="np"><input type="checkbox" data-change="clBAll" ${B.length&&B.every(b=>BSEL.has(b.id))?'checked':''} aria-label="${T('علّم الكل','Mark all')}"></th><th>${T('الشهر','Month')}</th><th>${T('الاسم','Name')}</th><th>${T('الخط','Line')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('تكلفة المكالمات','Calls cost')}</th><th class="num">${T('مبلغ الفاتورة','Bill amount')}</th><th class="np"></th></tr></thead><tbody>${B.map(b=>{const s=stat(rowsOf(b));return `<tr><td class="np"><input type="checkbox" data-change="clBOne" data-v="${esc(b.id)}" ${BSEL.has(b.id)?'checked':''} aria-label="${T('علّم الفاتورة','Mark bill')}"></td><td><button class="lk" data-act="clMon" data-v="${esc(b.ym)}"><b>${esc(ymT(b.ym))}</b></button></td><td>${esc(b.ttl||'')} <button class="ib np" data-act="clTtl" data-v="${esc(b.id)}" aria-label="${T('سمّي الفاتورة','Name the bill')}" title="${T('سمّي الفاتورة','Name the bill')}">✏️</button></td><td><bdi dir="ltr">${esc(lineT(b.line))}</bdi></td><td class="num">${s.n}</td><td class="num">${dur(s.s)}</td><td class="num">${mm(s.c)}</td><td class="num">${b.due!=null&&b.due!==''?mm(+b.due):''}</td><td class="np"><button class="ib" data-act="clDel" data-v="${esc(b.id)}" aria-label="${T('احذف الفاتورة','Delete bill')}">🗑</button></td></tr>`}).join('')}</tbody></table></div>`}
/* ---- التحميل والمراجعة ---- */
function impOut(){
  if(I.busy)return `<section class="panel"><p class="none">⏳ ${T('عم بقرأ الفاتورة…','Reading the bill…')}</p></section>`;
  if(I.pw)return `<section class="panel"><h3>🔑 ${T('الفاتورة عليها كلمة سر','The bill has a password')}</h3><p class="mut">${T('اكتب كلمة سر ملف الفاتورة. ما بتنحفظ بأي مكان.','Type the PDF password. It is never stored.')}</p><form data-form="clPw" novalidate class="row start"><input id="clPw" type="password" dir="ltr" autocomplete="off" aria-label="${T('كلمة سر الفاتورة','Bill password')}"><button class="btn p">🔓 ${T('افتح','Open')}</button><button type="button" class="btn" data-act="clNo">${T('إلغاء','Cancel')}</button></form>${I.pw>1?`<p class="err" role="alert">${T('كلمة السر مش صح، جرّب مرة ثانية.','Wrong password, try again.')}</p>`:''}</section>`;
  if(I.XL)return xlOut();
  const X=I.X;if(!X.C.length)return `<section class="panel warn"><h3>⚠️ ${T('ما لقيت مكالمات بهالملف','No calls found in this file')}</h3><p>${T('يمكن شكل الفاتورة غير، أو الملف صور. ما انحفظ شي.','The layout may differ, or the file is scanned. Nothing was saved.')}</p>${X.shape.length?`<p>${T('انسخ شكل الأسطر هاد وابعته للمساعد. كل الأرقام صارت أصفار، والكلمات مخفية:','Copy this shape for support. All digits are zeros and words are hidden:')}</p><pre dir="ltr" class="clsh">${esc(X.shape.join('\n'))}</pre>`:''}<button class="btn" data-act="clNo">${T('سكّر','Close')}</button></section>`;
  const s=stat(X.C),K=CAT(),Y=new Date().getFullYear(),[y,m]=X.ym.split('-'),by=Object.keys(K).map(k=>[k,X.C.filter(c=>c.k===k)]).filter(z=>z[1].length),yrs=[...new Set([+y,...Array.from({length:12},(_,i)=>Y+1-i)])].sort((a,b)=>b-a);
  return `<section class="panel" id="clImp"><h3>🔎 ${T('راجع الفاتورة قبل الحفظ','Check the bill before saving')}</h3>${box(X.C)}<p>${by.map(([k,A])=>`<span class="badge">${K[k]}: ${A.length} · <bdi dir="ltr">${mm(sum(A,z=>z.c))}</bdi></span>`).join(' ')}</p>${X.bad.length?`<p class="late">⚠ ${T(`${X.bad.length} سطر ما انقرأ، يعني المجموع ممكن يكون ناقص:`,`${X.bad.length} line(s) could not be read:`)}</p><pre dir="ltr" class="clsh">${esc(X.bad.slice(0,5).join('\n'))}</pre>`:''}
   <form data-form="clSave" novalidate class="boxf"><label>${T('شهر الفاتورة','Bill month')}<select id="clM">${Array.from({length:12},(_,i)=>{const v=String(i+1).padStart(2,'0');return `<option value="${v}" ${v===m?'selected':''}>${esc(new Intl.DateTimeFormat(prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',{month:'long',timeZone:'UTC'}).format(new Date('2026-'+v+'-01T12:00:00Z')))}</option>`}).join('')}</select></label><label>${T('السنة','Year')}<select id="clY">${yrs.map(v=>`<option ${v===+y?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>${T('رقم الخط','Line number')}<input id="clL" dir="ltr" inputmode="tel" autocomplete="off" maxlength="20" value="${esc(X.line||bills()[0]?.line||'')}"></label><label>${T('مبلغ الفاتورة كامل (اختياري)','Full bill amount (optional)')}<input id="clA" dir="ltr" inputmode="decimal" autocomplete="off" maxlength="12" value="${X.due!==null?mm(X.due):''}"></label>
    <button class="btn p">💾 ${T('احفظ الفاتورة','Save the bill')}</button><button type="button" class="btn" data-act="clNo">${T('إلغاء','Cancel')}</button></form>
   <h4>${T('أول 5 أسطر، طابقها مع الفاتورة','First 5 lines, compare with the bill')}</h4><div class="tw"><table class="stmt"><tbody>${X.C.slice(0,5).map(c=>`<tr><td dir="ltr">${c.d}/${c.m}</td><td dir="ltr">${c.t}</td><td dir="ltr">${esc(c.n)}</td><td>${typ({k:c.k,o:coOf(c.n),x:c.x},K)}</td><td class="num">${dur(c.s)}</td><td class="num">${mm(c.c)}</td></tr>`).join('')}</tbody></table></div></section>`}
/* ---- إكسل: ملف أو أكثر. كل خط وشهر سطر بالمراجعة، وما بينحفظ شي قبل موافقتك ---- */
const tid=(line,ym)=>'tb-'+(line.replace(/\D/g,'')||'x')+'-'+ym,saved=g=>{const o=data.get('tbill',tid(g.line,g.ym));return o&&!o._del?o:null};
/* «*0001111» = آخر الرقم بس: إذا خط محفوظ بينتهي فيه بيصير هو */
const lineOf=l=>{const d=l.replace(/\D/g,''),L=lines(bills()).filter(x=>x&&d.length>4&&x.replace(/\D/g,'').endsWith(d));return L.length===1?L[0]:normNum(l)};
function xlOut(){
  const A=I.XL,Y=new Date().getFullYear(),on=A.filter(g=>g.how!=='no'),mn=new Intl.DateTimeFormat(prefs.lang==='en'?'en-GB':'ar-JO-u-nu-latn',{month:'long',timeZone:'UTC'}),se=(i,k,L,v,l)=>`<select data-change="clXs" data-i="${i}" data-k="${k}" aria-label="${l}">${L.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
  const er=I.err.length?`<p class="late">⚠ ${T('ملفات ما انقرأت:','Files not read:')} ${I.err.map(e=>esc(e)).join(' · ')}</p>`:'',bd=I.bad.length?`<p class="late">⚠ ${T(`${I.bad.length} سطر ما انقرأ، يعني المجموع ممكن يكون ناقص:`,`${I.bad.length} line(s) could not be read:`)}</p><pre dir="ltr" class="clsh">${esc(I.bad.slice(0,5).join('\n'))}</pre>`:'';
  if(!A.length)return `<section class="panel warn"><h3>⚠️ ${T('ما لقيت مكالمات بالملفات','No calls found')}</h3>${er}${bd}<p>${T('لازم يكون في سطر عناوين فيه Date و Number و Duration، مثل ملف الشركة. ما انحفظ شي.','The sheet needs a header row with Date, Number and Duration. Nothing was saved.')}</p><button class="btn" data-act="clNo">${T('سكّر','Close')}</button></section>`;
  return `<section class="panel" id="clXlp"><h3>🔎 ${T('راجع الملفات قبل الحفظ','Check the files before saving')}</h3>${er}${bd}<p class="mut">${T('تأكد من السنة: ملف الشركة ما فيه سنة، والإكسل بيحطها من عنده.','Check the year: the company file has none, Excel fills it in.')}</p>
   <div class="tw"><table class="stmt"><thead><tr><th>${T('الملف','File')}</th><th>${T('الشهر','Month')}</th><th>${T('السنة','Year')}</th><th>${T('الخط','Line')}</th><th>${T('الاسم (اختياري)','Name (optional)')}</th><th class="num">${T('المكالمات','Calls')}</th><th class="num">${T('المدة','Duration')}</th><th class="num">${T('التكلفة','Cost')}</th><th>${T('شو أعمل','Action')}</th></tr></thead><tbody>${A.map((g,i)=>{const s=stat(g.C),[y,m]=g.ym.split('-'),o=saved(g),dup=A.some((z,j)=>j<i&&z.how!=='no'&&tid(z.line,z.ym)===tid(g.line,g.ym)),yr=[...new Set([+y,...Array.from({length:14},(_,k)=>Y+1-k)])].sort((a,b)=>b-a);
    return `<tr><td><small dir="auto">${esc(g.file)}</small></td><td>${se(i,'m',Array.from({length:12},(_,k)=>{const v=String(k+1).padStart(2,'0');return [v,mn.format(new Date('2026-'+v+'-01T12:00:00Z'))]}),m,T('الشهر','Month'))}</td><td>${se(i,'y',yr.map(v=>[v,String(v)]),y,T('السنة','Year'))}</td><td><input data-change="clXs" data-i="${i}" data-k="line" dir="ltr" inputmode="tel" autocomplete="off" maxlength="20" size="13" value="${esc(g.line)}" aria-label="${T('رقم الخط','Line number')}"></td><td><input data-change="clXs" data-i="${i}" data-k="ttl" dir="auto" autocomplete="off" maxlength="60" size="14" value="${esc(g.ttl||'')}" aria-label="${T('الاسم','Name')}"></td><td class="num">${s.n}</td><td class="num">${dur(s.s)}</td><td class="num">${mm(s.c)}</td><td>${se(i,'how',o||dup?[['add',T('ضيف الناقص بس','Add missing only')],['rep',T('بدّل المحفوظ','Replace saved')],['no',T('لا تحفظه','Skip')]]:[['add',T('احفظه','Save')],['no',T('لا تحفظه','Skip')]],g.how,T('شو أعمل','Action'))}${o?`<br><small class="late">${T('محفوظ من قبل','Already saved')}</small>`:''}</td></tr>`}).join('')}</tbody></table></div>
   <h4>${T('أول 5 أسطر، طابقها مع الملف','First 5 lines, compare with the file')}</h4><div class="tw"><table class="stmt"><tbody>${A[0].C.slice(0,5).map(c=>`<tr><td dir="ltr">${c.d}/${c.m}</td><td dir="ltr">${c.t}</td><td dir="ltr">${esc(c.n)}</td><td>${typ({k:c.k,o:coOf(c.n),x:c.x},CAT())}</td><td class="num">${dur(c.s)}</td><td class="num">${mm(c.c)}</td></tr>`).join('')}</tbody></table></div>
   <div class="row start"><button class="btn p" data-act="clXsave" ${on.length?'':'disabled'}>💾 ${T(`احفظ (${on.length})`,`Save (${on.length})`)}</button><button class="btn" data-act="clNo">${T('إلغاء','Cancel')}</button></div></section>`}
changes.clXl=async i=>{const F=[...i.files];i.value='';if(!F.length||!open())return;const me=I={busy:true,XL:[],bad:[],err:[]};data.redraw();
  for(const f of F){try{const r=await readCalls(f);for(const g of r.G)me.XL.push({...g,line:lineOf(g.line),ttl:'',how:'add'});me.bad.push(...r.bad.map(b=>F.length>1?f.name+' · '+b:b));if(!r.G.length&&!r.bad.length)me.err.push(f.name+' ('+(r.heads?T('فاضي','empty'):T('بلا سطر عناوين','no header row'))+')')}
    catch(e){console.warn('calls excel:',e);me.err.push(f.name+' ('+(e.key==='xOld'?T('صيغة قديمة xls، احفظه من إكسل بصيغة xlsx','old xls, save it as xlsx'):e.key==='xBig'?T('كبير كثير','too big'):T('مش ملف إكسل سليم','not a valid Excel file'))+')')}
    if(I!==me)return}
  me.XL.sort((a,b)=>a.ym.localeCompare(b.ym));me.busy=false;data.redraw()};
changes.clXs=i=>{const g=I?.XL?.[+i.dataset.i],k=i.dataset.k,v=i.value.trim();if(!g)return;if(k==='m')g.ym=g.ym.slice(0,5)+v;else if(k==='y')g.ym=v+g.ym.slice(4);else g[k]=k==='line'?normNum(v):v;data.redraw()};
const packR=R=>R.map(r=>[r.d,r.t,clean(r.n),r.s,r.c,r.k,clean(r.x)].join('\t')).join('\n'),keyR=r=>[r.d,r.t,r.n,r.s,r.c].join('|');
actions.clXsave=async()=>{if(!I?.XL||!open())return;const A=I.XL.filter(g=>g.how!=='no'),W=new Map();let n=0;if(!A.length)return;
  const rep=A.filter(g=>g.how==='rep'&&saved(g));if(rep.length&&!await ask(T(`${rep.length} فاتورة محفوظة رح تتبدّل بالملف الجديد. أكمّل؟`,`${rep.length} saved bill(s) will be replaced. Continue?`),T('بدّلها','Replace'),T('لا','No')))return;
  for(const g of A){const id=tid(g.line,g.ym),o=saved(g),w=W.get(id)||{o,rows:o&&g.how!=='rep'?[...rowsOf(o)]:[],ttl:o?.ttl||''},q=new Map();for(const r of w.rows)q.set(keyR(r),(q.get(keyR(r))||0)+1);
    for(const c of g.C){const r={...c,d:iso(c,g.ym)},k=keyR(r),h=q.get(k)||0;if(h){q.set(k,h-1);continue}w.rows.push(r);n++}
    w.ttl=g.ttl||w.ttl;w.ym=g.ym;w.line=g.line;W.set(id,w)}
  await data.saveAll([...W].map(([id,w])=>['tbill',id,{ym:w.ym,line:w.line,ttl:w.ttl,rows:packR(w.rows),due:w.o?w.o.due??null:null,_del:false}]));
  I=null;Object.assign(S,{tab:'bills',q:'',ym:'',k:'',co:'',paid:'',du:'',mn:'',line:''});data.redraw();toast(T(`✓ انحفظت ${W.size} فاتورة، وانضاف ${n} سطر`,`✓ ${W.size} bill(s) saved, ${n} lines added`))};
/* ---- التعليم والحذف ---- */
const selRe=()=>{const b=$('#clSel');if(b){b.innerHTML=selIn(found().L);b.classList.toggle('on',!!marked().length)}const a=$('[data-change=clAll]');if(a)a.checked=found().L.every(r=>SEL.has(r))};
changes.clOne=i=>{const r=shown[+i.dataset.i];if(r)SEL[i.checked?'add':'delete'](r);selRe()};
changes.clAll=i=>{for(const r of found().L)SEL[i.checked?'add':'delete'](r);const o=$('#clOut');if(o)o.innerHTML=out()};
actions.clUnm=()=>{SEL.clear();data.redraw()};
/* بيكتب الفواتير بلا المكالمات المحذوفة، والفاتورة اللي بتفضى بتنحذف. التراجع بيرجّعها مثل ما كانت */
async function dropCalls(R,why){
  if(!R.length||!open())return;const D=new Set(R),B=bills().filter(b=>R.some(r=>r.b===b.id)),s=stat(R),all=B.filter(b=>rowsOf(b).every(r=>D.has(r)));
  if(!await ask(T(`أحذف ${s.n} مكالمة ${why}؟ مدتها ${dur(s.s)} وتكلفتها ${mm(s.c)}، من ${B.length} فاتورة.`,`Delete ${s.n} calls ${why}? Duration ${dur(s.s)}, cost ${mm(s.c)}, from ${B.length} bill(s).`)+(all.length?' '+T(`(${all.length} فاتورة رح تنحذف كلها)`,`(${all.length} bill(s) fully removed)`):''),T('احذف','Delete'),T('لا','No')))return;
  const old=B.map(b=>['tbill',b.id,{rows:b.rows,_del:false}]);await data.saveAll(B.map(b=>{const K=rowsOf(b).filter(r=>!D.has(r));return ['tbill',b.id,K.length?{rows:packR(K)}:{_del:true}]}));
  SEL.clear();if(S.ym&&!bills().some(b=>b.ym===S.ym))S.ym='';data.redraw();toast(T(`انحذفت ${s.n} مكالمة`,`${s.n} calls deleted`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(old);data.redraw()}})}
actions.clDelM=()=>{const R=marked(),V=new Set(found().L),h=R.filter(r=>!V.has(r)).length;return dropCalls(R,T('معلّمة','marked')+(h?T(` (منها ${h} مش ظاهرة بالبحث الحالي)`,` (${h} not in the current search)`):''))};
actions.clDelF=()=>filt()?dropCalls(found().L,T('من نتيجة البحث','from the search results')):0;
changes.clBOne=i=>{BSEL[i.checked?'add':'delete'](i.dataset.v);data.redraw()};changes.clBAll=i=>{BSEL.clear();if(i.checked)for(const b of mine())BSEL.add(b.id);data.redraw()};
actions.clDelB=async()=>{const B=mine().filter(b=>BSEL.has(b.id));if(!B.length||!open()||!await ask(T(`أحذف ${B.length} فاتورة بكل مكالماتها؟ (${B.slice(0,4).map(b=>ymT(b.ym)).join('، ')}${B.length>4?'…':''})`,`Delete ${B.length} bill(s) with all their calls?`),T('احذف','Delete'),T('لا','No')))return;
  await data.saveAll(B.map(b=>['tbill',b.id,{_del:true}]));BSEL.clear();if(S.ym&&!bills().some(b=>b.ym===S.ym))S.ym='';data.redraw();toast(T(`انحذفت ${B.length} فاتورة`,`${B.length} bill(s) deleted`),{label:T('تراجع','Undo'),fn:async()=>{await data.saveAll(B.map(b=>['tbill',b.id,{_del:false}]));data.redraw()}})};
actions.clTtl=id=>{const b=data.get('tbill',id);if(!b||!open())return;const d=$('#dlg');if(d.open)d.close();d.className='edit';d.setAttribute('aria-label',T('اسم الفاتورة','Bill name'));
  d.innerHTML=`<div class="hd"><h2>✏️ ${esc(ymT(b.ym))}</h2></div><form data-form="clTtl" data-n="${esc(id)}" novalidate><div class="f"><label for="clTt">${T('اسم الفاتورة','Bill name')}</label><input id="clTt" dir="auto" autocomplete="off" maxlength="60" value="${esc(b.ttl||'')}"></div><div class="row"><button class="btn p">💾 ${T('حفظ','Save')}</button><button type="button" class="btn" data-act="clX">${T('إلغاء','Cancel')}</button></div></form>`;d.showModal();$('#clTt').focus()};
forms.clTtl=async f=>{if(!open())return;await data.save('tbill',f.dataset.n,{ttl:$('#clTt').value.trim()});$('#dlg').close();data.redraw()};
async function readIt(pw){const f=I.f,me=I;I.busy=true;data.redraw();
  try{const X=parseBill(await billLines(f,pw));if(I!==me)return;Object.assign(I,{busy:false,pw:0,X})}
  catch(e){if(I!==me)return;I.busy=false;if(e?.name==='PasswordException'){I.pw=e.code===2?2:1}else{console.error(e);I=null;toast(T('ما قدرت أقرأ الملف. تأكد إنه PDF.','Could not read the file. Is it a PDF?'))}}
  data.redraw();setTimeout(()=>$('#clPw')?.focus(),60)}
changes.clPdf=i=>{const f=i.files[0];i.value='';if(!f||!open())return;I={f};return readIt()};
forms.clPw=()=>{const v=$('#clPw').value;return v?readIt(v):$('#clPw').focus()};
actions.clNo=()=>{I=null;data.redraw()};
forms.clSave=async()=>{if(!I?.X||!open())return;const ym=$('#clY').value+'-'+$('#clM').value,line=normNum($('#clL').value),a=$('#clA').value.replace(/,/g,'').trim(),due=a?Math.round(+a*100):null;if(a&&!Number.isFinite(due))return $('#clA').classList.add('bad');
  const id='tb-'+(line.replace(/\D/g,'')||'x')+'-'+ym,old=data.get('tbill',id),X=I.X;
  if(old&&!old._del&&!await ask(T(`فاتورة ${ymT(ym)} لهالخط محفوظة من قبل. أبدّلها بالجديدة؟`,`The ${ymT(ym)} bill for this line is already saved. Replace it?`),T('بدّلها','Replace'),T('لا','No')))return;
  await data.save('tbill',id,{ym,line,rows:pack(X.C,ym),due,_del:false});I=null;Object.assign(S,{tab:'list',ym,q:'',k:'',co:'',paid:'',du:'',mn:'',line:''});toast(T(`✓ انحفظت فاتورة ${ymT(ym)}: ${X.C.length} مكالمة`,`✓ Saved ${ymT(ym)}: ${X.C.length} calls`));data.redraw()};
actions.clDel=async id=>{const b=data.get('tbill',id);if(!b||!await ask(T(`أحذف فاتورة ${ymT(b.ym)}؟`,`Delete the ${ymT(b.ym)} bill?`),T('احذف','Delete'),T('لا','No')))return;await data.remove('tbill',id);if(S.ym===b.ym)S.ym='';data.redraw();toast(T('انحذفت الفاتورة','Bill deleted'),{label:T('تراجع','Undo'),fn:async()=>{await data.save('tbill',id,{_del:false});data.redraw()}})};
/* ---- اسم صاحب الرقم ---- */
actions.clName=n=>{if(!open())return;const d=$('#dlg'),N=names();if(d.open)d.close();d.className='edit';d.setAttribute('aria-label',T('اسم صاحب الرقم','Owner name'));
  d.innerHTML=`<div class="hd"><h2>✏️ <bdi dir="ltr">${esc(n)}</bdi></h2></div><form data-form="clName" data-n="${esc(n)}" novalidate><div class="f"><label for="clNm">${T('اسم صاحب الرقم','Owner name')}</label><input id="clNm" dir="auto" autocomplete="off" maxlength="80" list="clNl" value="${esc(N.get(n)||'')}"><datalist id="clNl">${heldKind('person')?'':live('person').map(p=>`<option value="${esc(p.name||'')}">`).join('')}</datalist></div><div class="row"><button class="btn p">💾 ${T('حفظ','Save')}</button><button type="button" class="btn" data-act="clX">${T('إلغاء','Cancel')}</button></div></form>`;d.showModal();$('#clNm').focus()};
actions.clX=()=>$('#dlg').close();
/* الاسم المكتوب لرقم = شخص مسجّل: الرقم بينضاف لصفحته، أول خانة فاضية (الهاتف، وبعدها الثاني) */
const phOut=n=>n.replace(/^00/,'+'),phOk=n=>/^\+?\d{6,15}$/.test(phOut(n)),hasNum=(p,n)=>[p.phone,p.phone2].some(x=>x&&normNum(x)===n);
function personOf(name){const w=norm(name);if(!w||heldKind('person'))return null;const P=live('person'),A=P.filter(p=>norm(p.name||'')===w),B=A.length?A:P.filter(p=>[p.nick,p.en,...String(p.aka||'').split(/[,،]/)].some(x=>x&&norm(x)===w));return B.length===1?B[0]:B.length?'many':null}
async function linkPhone(num,p){
  if(hasNum(p,num)||!phOk(num))return '';const o=live('person').find(x=>x.id!==p.id&&hasNum(x,num));
  if(o&&!await ask(T(`الرقم مسجّل بصفحة «${o.name}». أنقله لـ«${p.name}»؟`,`This number is on “${o.name}”. Move it to “${p.name}”?`),T('انقله','Move'),T('لا','No')))return '';
  let f=!p.phone?'phone':!p.phone2?'phone2':'';if(!f){if(!await ask(T(`«${p.name}» عنده رقمين مسجّلين. أبدّل الثاني (${p.phone2}) بهالرقم؟`,`“${p.name}” already has two numbers. Replace the second (${p.phone2})?`),T('بدّله','Replace'),T('لا','No')))return '';f='phone2'}
  const L=[['person',p.id,{[f]:phOut(num)}]];if(o)L.push(['person',o.id,Object.fromEntries(['phone','phone2'].filter(k=>o[k]&&normNum(o[k])===num).map(k=>[k,'']))]);await data.saveAll(L);return f}
/* أسماء انحفظت بالخزنة من قبل، وأصحابها بالأشخاص بلا هالرقم. بينضافوا بكبسة، بلا تبديل أي رقم */
function toLink(){if(heldKind('person'))return [];const P=live('person'),own=new Set(P.flatMap(p=>[p.phone,p.phone2]).filter(Boolean).map(normNum)),free=new Map(),out=[];
  for(const r of live('tnum')){const n=normNum(r.num);if(!r.name||own.has(n)||!phOk(n))continue;const p=personOf(r.name);if(!p?.id)continue;if(!free.has(p.id))free.set(p.id,['phone','phone2'].filter(f=>!p[f]));const f=free.get(p.id).shift();if(f)out.push([r,p,f,n])}return out}
actions.clLink=async()=>{const L=toLink();if(!L.length||!open())return;const M=new Map();for(const [,p,f,n] of L)M.set(p.id,{...M.get(p.id),[f]:phOut(n)});await data.saveAll([...[...M].map(([id,o])=>['person',id,o]),...L.map(([r,p])=>['tnum',r.id,{who:p.id}])]);toast(T(`✓ انضاف ${L.length} رقم لصفحات أصحابهم`,`✓ ${L.length} numbers added`));data.redraw()};
const linkBar=()=>{const L=toLink();return L.length?`<p class="info np">👤 ${T(`${L.length} رقم سمّيته هون، وصاحبه بالأشخاص بلا هالرقم: `,`${L.length} named numbers are missing from their owner’s page: `)}${esc([...new Set(L.map(x=>x[1].name))].slice(0,4).join('، '))}${L.length>4?'…':''} <button class="btn sm" data-act="clLink">＋ ${T('ضيف الأرقام لصفحاتهم','Add them')}</button></p>`:''};
forms.clName=async f=>{const num=f.dataset.n,name=$('#clNm').value.trim();if(!open())return;const p=name?personOf(name):null;await data.save('tnum','tn-'+num,{num,name,who:p?.id||'',_del:!name});$('#dlg').close();const at=p?.id?await linkPhone(num,p):'';data.redraw();
  toast(!name?T('انشال الاسم','Name removed'):at?T(`✓ انحفظ الاسم، وانضاف الرقم لصفحة «${p.name}» ${at==='phone'?'كهاتف':'كهاتف ثاني'}`,`✓ Saved, and added to ${p.name}’s page`):p==='many'?T('✓ انحفظ الاسم. في أكثر من شخص بهالاسم، فما انضاف الرقم لصفحة حدا','✓ Saved. Several people share this name, so no page was changed'):T('✓ انحفظ الاسم، وبيطلع بكل الفواتير','✓ Name saved for all bills'))};
/* ---- الكبسات ---- */
const go=o=>{Object.assign(S,{more:200},o);data.redraw()};
actions.clOn=v=>{I=null;go({on:v})};actions.clTab=v=>go({tab:v});actions.clTop=v=>go({top:v});actions.clMore=()=>go({more:S.more+500});
actions.clCo=c=>go({tab:'list',co:c||'?',q:''});actions.clNum=n=>go({tab:'list',q:n,ym:'',k:'',co:'',paid:'',du:'',mn:''});actions.clMon=v=>go({tab:'list',ym:v,q:''});
actions.clSort=k=>go(S.sort===k?{dir:-S.dir}:{sort:k,dir:['n','w','k','h'].includes(k)?1:-1});
actions.clClr=()=>go({q:'',ym:'',k:'',co:'',paid:'',du:'',mn:'',sort:'d',dir:-1,fm:false});
changes.clBy=i=>go({sort:i.value.slice(0,1),dir:i.value[1]==='-'?-1:1});
changes.clDu=i=>{go({du:i.value,mn:i.value?S.mn||'1':''});if(i.value)setTimeout(()=>{const m=$('#clMn');m?.focus();m?.select()},60)};
changes.clSet=i=>go({[i.dataset.k]:i.type==='checkbox'?i.checked:i.value});
let wait=0;document.addEventListener('input',e=>{const id=e.target.id;if(id==='clQ')S.q=e.target.value;else if(id==='clMn')S.mn=e.target.value;else return;S.more=200;clearTimeout(wait);wait=setTimeout(()=>{const o=$('#clOut');if(o&&open())o.innerHTML=out()},160)});
/* ---- إكسل وطباعة: نفس اللي ظاهر بالبحث، كامل ---- */
const title=()=>[T('فواتير الاتصالات','Phone bills'),{list:'',top:T('أكثر الأرقام','Top numbers'),co:T('الدول','Countries'),cmp:T('مقارنة','Comparison'),bills:T('الفواتير','Bills')}[S.tab],S.tab==='cmp'?'':S.ym?ymT(S.ym):T('كل الشهور','All months'),S.line].filter(Boolean).join(' - ');
export function sheet(){const N=names(),K=CAT(),M=[T('الاسم','Name'),T('الرقم','Number')];
  if(S.tab==='top')return {name:T('أكثر الأرقام','Top numbers'),head:[...M,T('المكالمات','Calls'),T('المدة','Duration'),T('التكلفة','Cost')+' AED',T('أول مكالمة','First'),T('آخر مكالمة','Last')],rows:topL().map(x=>[N.get(x.n)||'',x.n,x.q,{s:x.s},{m:x.c},{d:x.first},{d:x.last}])};
  if(S.tab==='co'){const M=new Map();for(const r of found().L)(M.get(r.o)||M.set(r.o,[]).get(r.o)).push(r);return {name:T('الدول','Countries'),head:[T('الدولة','Country'),T('المكالمات','Calls'),T('المدة','Duration'),T('التكلفة','Cost')+' AED',T('أرقام مختلفة','Different numbers')],rows:[...M].map(([o,A])=>{const s=stat(A);return [coT(o),s.n,{s:s.s},{m:s.c},s.u]}).sort((a,b)=>b[1]-a[1])}}
  if(S.tab==='cmp'){const [a,b]=pairOf(months(mine()));return {name:T('مقارنة','Comparison'),head:[...M,...[a,b].flatMap(m=>[T('مكالمات ','Calls ')+ymT(m),T('مدة ','Duration ')+ymT(m),T('تكلفة ','Cost ')+ymT(m)]),T('فرق التكلفة','Cost change')],rows:diffs().map(r=>[N.get(r.n)||'',r.n,r.x.q,{s:r.x.s},{m:r.x.c},r.y.q,{s:r.y.s},{m:r.y.c},{m:r.y.c-r.x.c}])}}
  if(S.tab==='bills')return {name:T('الفواتير','Bills'),head:[T('الشهر','Month'),T('الخط','Line'),T('المكالمات','Calls'),T('المدة','Duration'),T('تكلفة المكالمات','Calls cost'),T('مبلغ الفاتورة','Bill amount')],rows:mine().map(b=>{const s=stat(rowsOf(b));return [b.ym,lineT(b.line),s.n,{s:s.s},{m:s.c},b.due!=null&&b.due!==''?{m:+b.due}:'']})};
  return {name:T('المكالمات','Calls'),head:[T('الشهر','Month'),T('التاريخ','Date'),T('الساعة','Time'),...M,T('النوع','Type'),T('الدولة','Country'),T('تفصيل','Detail'),T('المدة','Duration'),T('التكلفة','Cost')+' AED',T('الخط','Line')],rows:found().L.map(r=>[r.ym,{d:r.d},r.t,N.get(r.n)||'',r.n,K[r.k]||'',coT(r.o),r.x,{s:r.s},{m:r.c},lineT(r.line)])}}
actions.clXls=()=>{const s=sheet();if(!s.rows.length)return toast(T('ما في شي للتصدير','Nothing to export'));saveAs(xlsx([s],prefs.lang!=='en'),title()+'.xlsx')};
actions.clPrint=()=>openRep({title:title(),icon:'📞',land:S.tab==='cmp',build:()=>({html:out(true)})});
const out=full=>S.tab==='top'?topOut(full):S.tab==='co'?coOut():S.tab==='cmp'?cmpOut(full):S.tab==='bills'?billsOut():listOut(full);
/* ---- الصفحة ---- */
const BY=()=>[['d-',T('الأحدث أول','Newest first')],['d+',T('الأقدم أول','Oldest first')],['s-',T('المدة: الأطول أول','Longest first')],['s+',T('المدة: الأقصر أول','Shortest first')],['n+',T('حسب الرقم','By number')],['w+',T('حسب الاسم','By name')],['w-',T('حسب الاسم بالعكس','By name, reversed')],['c-',T('التكلفة: الأعلى أول','Highest cost first')],['c+',T('التكلفة: الأقل أول','Lowest cost first')],['h+',T('ساعة الاتصال: الأبكر','Time of day, earliest')],['h-',T('ساعة الاتصال: الأخيرة','Time of day, latest')],['k+',T('حسب النوع','By type')],['k-',T('حسب النوع بالعكس','By type, reversed')]];
export const safeTabs=()=>`<p class="seg np cltabs">${[['','🔐',T('صفحات الخزنة','Safe pages')],['calls','📞',T('فواتير الاتصالات','Phone bills')]].map(([k,i,l])=>`<button data-act="clOn" data-v="${k}" aria-pressed="${S.on===k}">${i} ${l}</button>`).join('')}</p>`;
function lineBar(B){const L=lines(B);if(L.length<2)return '';const N=names(),b=(v,h)=>`<button data-act="clLine" data-v="${esc(v)}" aria-pressed="${S.line===v}">${h}</button>`;
  return `<div class="seg np clln" role="group" aria-label="${T('الخط','Line')}">${b('','📱 '+T('الجميع','All'))}${L.map(l=>b(lineT(l),(N.get(l)?`<span>${esc(N.get(l))}</span> `:'')+`<bdi dir="ltr">${esc(lineT(l))}</bdi>`)).join('')}${S.line?`<button data-act="clLine" data-v="">✕ ${T('مسح الاختيار','Clear')}</button>`:''}</div>`}
actions.clLine=v=>{const o={line:v};if(S.ym&&!bills().some(b=>b.ym===S.ym&&(!v||lineT(b.line)===v)))o.ym='';go(o)};
function filters(B,M,K,sel){
  if(S.tab==='cmp')return '';
  const cs=[...new Set(B.flatMap(b=>rowsOf(b).map(r=>r.o)))].map(o=>[o||'?',coT(o)]).sort((a,b)=>(b[0]==='AE')-(a[0]==='AE')||a[1].localeCompare(b[1],prefs.lang)),opt=(L,v)=>L.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('');
  return `<div class="clf np"><input id="clQ" type="search" dir="auto" autocomplete="off" placeholder="🔎 ${T('رقم أو اسم أو دولة أو تاريخ 15/11','Number, name, country or date 15/11')}" value="${esc(S.q)}" aria-label="${T('بحث','Search')}">${sel('ym',T('كل الشهور','All months'),M.map(m=>[m,ymT(m)]))}
   ${S.tab==='list'?`<select data-change="clBy" aria-label="${T('الترتيب','Sort')}">${opt(BY().map(([v,n])=>[v,'↕ '+n]),S.sort+(S.dir<0?'-':'+'))}</select>`:''}<button class="btn" data-act="clClr">🧹 ${T('امسح الفرز','Clear')}</button>
   <details class="clfm" ${S.fm||moreOn()?'open':''}><summary>⚙ ${T('فرز أكثر: النوع، الدولة، التكلفة، المدة','More filters: type, country, cost, duration')}${moreOn()?` <b>(${moreOn()})</b>`:''}</summary><div>${sel('k',T('كل الأنواع','All types'),Object.entries(K))}${sel('co',T('كل الدول','All countries'),cs)}${sel('paid',T('كل التكاليف','Any cost'),[['y',T('المدفوعة بس','Charged only')],['n',T('المجانية بس','Free only')]])}
   <div class="clm"><select data-change="clDu" aria-label="${T('المدة','Duration')}">${opt([['',T('كل المدد','Any duration')],['gt',T('أكثر من','Longer than')],['lt',T('أقل من','Shorter than')]],S.du)}</select>${S.du?`<input id="clMn" inputmode="decimal" dir="ltr" autocomplete="off" maxlength="5" value="${esc(S.mn)}" aria-label="${T('دقائق','Minutes')}"><span>${T('دقيقة','min')}</span>`:''}</div>
   </div></details></div>`}
export function callsBody(){
  const all=bills();if(S.line&&!all.some(b=>lineT(b.line)===S.line))S.line='';const B=mine(),K=CAT(),M=months(B),sel=(k,l,O)=>`<select data-change="clSet" data-k="${k}" aria-label="${l}"><option value="">${l}</option>${O.map(([v,n])=>`<option value="${esc(v)}" ${v===S[k]?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
  const top=`<div class="row start np cltl"><label class="btn p">⬆ ${T('حمّل فاتورة PDF','Add a PDF bill')}<input type="file" class="vh" accept=".pdf,application/pdf" data-change="clPdf"></label><label class="btn p">⬆ ${T('حمّل ملفات إكسل','Add Excel files')}<input type="file" class="vh" multiple accept=".xlsx,.xlsm,.csv,.xls" data-change="clXl"></label><span></span>${B.length?`<button class="btn" data-act="clXls">⬇ ${T('إكسل','Excel')}</button><button class="btn" data-act="clPrint">🖨 ${T('طباعة','Print')}</button>`:''}<button class="btn" data-act="sfLockNow">🔒 ${T('اقفل','Lock')}</button></div>`;
  if(I)return top+impOut();
  if(!B.length)return top+`<section class="panel"><h3>📞 ${T('حمّل أول فاتورة','Add your first bill')}</h3><p>${T('اختار ملف الـ PDF. إذا عليه كلمة سر بيسألك عنها. بتشوف الشهر والمكالمات قبل الحفظ.','Pick the PDF. If it has a password you will be asked. You review it before saving.')}</p><p class="mut">${T('الملف بينقرأ على جهازك وما بينحفظ، والمكالمات بتنحفظ مشفّرة وبنفس قفل الخزنة.','The file is read on your device and not kept. Calls are stored encrypted behind the safe lock.')}</p></section>`;
  return top+linkBar()+lineBar(all)+`<p class="seg np clts">${[['list','📋',T('المكالمات','Calls')],['top','🏆',T('أكثر الأرقام','Top numbers')],['co','🌍',T('الدول','Countries')],['cmp','⚖️',T('مقارنة','Compare')],['bills','🗂',T('الفواتير','Bills')+` (${B.length})`]].map(([k,i,l])=>`<button data-act="clTab" data-v="${k}" aria-pressed="${S.tab===k}">${i} ${l}</button>`).join('')}</p>
   ${S.tab==='bills'?'':filters(B,M,K,sel)}<div id="clOut">${out()}</div>`}
