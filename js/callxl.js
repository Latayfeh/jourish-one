/* كشف الاتصالات من إكسل أو CSV (ملف أو أكثر، شهر أو أكثر). بيرجّع مجموعات: كل خط وكل شهر لحاله.
   إكسل بيضيّع صفر أول الرقم، وبيحط سنة فتح الملف مكان سنة المكالمة: الاثنين بيتصلحوا هون */
import {read,serial} from './xlsx.js';
import {normNum,kindOf,catOf,monOf,secOf} from './calls.js';
const H={sim:/^(sim|line|خط|الخط)\b|^(الخط|خط|الشريحة)/i,sub:/^sub.?type|^تفصيل|^النوع الفرعي/i,typ:/^type|^النوع|^category/i,d:/^date|^التاريخ|^تاريخ/i,t:/^time|^الساعة|^الوقت/i,n:/^number|^called|^الرقم|^رقم/i,net:/^network|^الشبكة/i,co:/^country|^الدولة/i,s:/^duration|^usage|^المدة|^مدة/i,c:/^cost|^amount|^charge|^التكلفة|^المبلغ/i};
const txt=v=>String(v??'').replace(/\s+/g,' ').trim();
function head(o){const M={};for(const [c,v] of Object.entries(o))for(const k in H)if(!M[k]&&H[k].test(txt(v))){M[k]=c;break}return M.d&&M.n&&(M.t||M.s)?M:null}
function csv(s){const sp=[',',';','\t'].map(c=>[s.slice(0,3000).split(c).length,c]).sort((a,b)=>b[0]-a[0])[0][1],R=new Map();let r=[],v='',q=false,n=1;const end=()=>{r.push(v);v=''},row=()=>{end();const o={};r.forEach((x,i)=>{if(x.trim())o['c'+i]=x.trim()});if(Object.keys(o).length)R.set(n,o);n++;r=[]};
  for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c!=='"')v+=c;else if(s[i+1]==='"'){v+='"';i++}else q=false}else if(c==='"')q=true;else if(c===sp)end();else if(c==='\n')row();else if(c!=='\r')v+=c}
  if(v||r.length)row();return [{name:'',rows:R}]}
function dayOf(v,p){
  if(typeof v==='number'){const x=serial(v,p);return x?{y:+x.slice(0,4),m:+x.slice(5,7),d:+x.slice(8)}:null}
  const s=txt(v);let m=/^(20\d\d)-(\d{1,2})-(\d{1,2})/.exec(s);if(m)return {y:+m[1],m:+m[2],d:+m[3]};
  m=/^(\d{1,2})[\s\-\/.]+([^\d\s\-\/.]{3,})\.?(?:[\s\-\/.,]+(\d{4}|\d{2}))?(?:\s|$)/.exec(s);const mo=m?monOf(m[2].toLowerCase()):0;if(mo)return {y:m[3]?+(m[3].length===2?'20'+m[3]:m[3]):0,m:mo,d:+m[1]};
  m=/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}|\d{2}))?(?:\s|$)/.exec(s);return m?{y:m[3]?+(m[3].length===2?'20'+m[3]:m[3]):0,m:+m[2],d:+m[1]}:null}
const two=n=>String(n).padStart(2,'0');
function clock(v){if(typeof v==='number'){const x=Math.round((v-Math.floor(v))*86400);return two(Math.floor(x/3600)%24)+':'+two(Math.floor(x%3600/60))}
  const m=/(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?/i.exec(txt(v));if(!m)return '';let h=+m[1];if(m[3])h=h%12+(/p/i.test(m[3])?12:0);return two(h)+':'+m[2]}
/* خلية المدة: جزء من اليوم، أو 0:12:15، أو ثواني. غير هيك ناقصة */
function secs(v){if(v===undefined||v==='')return 0;if(typeof v==='number')return v<0?null:v<1?Math.round(v*86400):Math.round(v);const s=txt(v);return /^\d{1,3}:\d{2}(:\d{2})?$/.test(s)?secOf(s):/^\d+$/.test(s)?+s:null}
const numOf=v=>{const s=txt(v);if(!/^[\d\s+*#()\-]+$/.test(s))return s;const z=s.replace(/[^\d+*#]/g,'');return normNum(/^(5\d{8}|[234679]\d{7})$/.test(z)?'0'+z:z)};
export async function readCalls(f,now=new Date()){
  const W=/\.(csv|txt)$/i.test(f.name)?csv((await f.text()).replace(/^\ufeff/,'')):await read(f),G=new Map(),bad=[];let heads=0;
  for(const w of W){let M=null;for(const [rn,o] of w.rows){
    if(!M){M=head(o);if(M)heads++;continue}
    const g=k=>M[k]?o[M[k]]:undefined;if(g('d')===undefined&&g('n')===undefined||head(o))continue;
    const D=dayOf(g('d'),w.p1904),t=clock(g('t')??(typeof g('d')==='number'?g('d'):'')),typ=[txt(g('typ')),txt(g('sub'))].join(' ').trim(),k0=catOf(typ),us=k0==='sms'||k0==='data',s=us?0:secs(g('s')),c=Number(String(g('c')??0).replace(/,|aed|درهم/gi,''));
    if(!D||D.m<1||D.m>12||D.d<1||D.d>31||s===null||!Number.isFinite(c)||/e\+\d/i.test(txt(g('n')))){bad.push(rn+': '+Object.values(o).map(txt).join(' | '));continue}
    const n=numOf(g('n'))||'?',x=[txt(g('sub')),txt(g('net')),txt(g('co')),us&&g('s')!==undefined?txt(g('s')):''].filter(Boolean).join(' '),sim=txt(g('sim')),L=(sim.match(/\*?[\d+][\d ]{4,}$/)?.[0]||'').replace(/ /g,'');
    (G.get(L)||G.set(L,[]).get(L)).push({...D,t:t||'00:00',n,s,c:Math.round(c*100),k:kindOf(k0,n),x})}}
  const fy=[...new Set(f.name.match(/20\d\d/g)||[])],nowM=now.getFullYear()*12+now.getMonth(),out=[];
  /* سنة الشهر: من اسم الملف، أو من التاريخ، وما بتكون بالمستقبل */
  const year=(C,m)=>{if(fy.length===1)return +fy[0];let y=C.find(c=>c.y)?.y||now.getFullYear();while(y*12+m-1>nowM)y--;return y};
  for(const [line,C] of G){
    const B=new Map();for(const c of C)(B.get(c.m)||B.set(c.m,[]).get(c.m)).push(c);const ms=[...B.keys()];let split=ms.length>2;
    /* شهرين: دورة فاتورة (من 15 لـ 14) بتضل وحدة، وشهرين كاملين بينفصلوا */
    if(ms.length===2){const a=ms.find(m=>ms.includes(m%12+1)),b=a%12+1;split=!a||Math.max(...B.get(b).map(c=>c.d))>Math.min(...B.get(a).map(c=>c.d))+1}
    for(const A of split?[...B.values()]:[C]){const q={};for(const c of A)q[c.m]=(q[c.m]||0)+1;const m=+Object.keys(q).sort((a,b)=>q[b]-q[a])[0];out.push({file:f.name,line,ym:year(A.filter(c=>c.m===m),m)+'-'+two(m),C:A.map(c=>({...c,y:0}))})}}
  return {G:out.sort((a,b)=>a.ym.localeCompare(b.ym)),bad,heads}}
