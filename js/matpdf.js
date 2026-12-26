/* قارئ كشف حساب المورّد (PDF) — منقول حرفياً من الحبايل. هالملف فيه كلمات الكشف العربية كأنماط بحث */
const sum=(a,f)=>a.reduce((t,x)=>t+(+f(x)||0),0);
const mtAr=c=>/[؀-ۿ]/.test(c);
let LIB=null;
export const loadPdf=()=>LIB||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=()=>{LIB=null;no(new Error('pdflib'))};document.head.append(s)});
/* اسم الصنف من مكان كل حرف بالورقة: العربي من اليمين لليسار، والأرقام واللاتيني من اليسار. المسافة = فراغ حقيقي بين حرفين */
const FLIP={'(':')',')':'(','[':']',']':'[','<':'>','>':'<'},flip=s=>[...s].reverse().map(c=>FLIP[c]||c).join('');
export function nameOf(its){
  const G=its.filter(i=>i.s.trim()),C=[];for(const g of G){const c=C.at(-1);if(c&&g.x-(c.x+c.w)<1.5){c.s+=g.s;c.w=g.x+g.w-c.x;c.L.push(g)}else C.push({x:g.x,w:g.w,s:g.s,L:[g]})}
  /* سطر فاتورة أو سند: الملاحظة هي اللي على يسار عمود الرصيد */
  if(C.some(c=>/\d{4}-\d\d-\d\d/.test(c.s))){const b=C.findIndex(c=>/^-?[\d,]+\.\d\d$/.test(c.s.trim()));return b>0?order(C.slice(0,b)):''}
  return C.length<5||!C.slice(0,4).every(c=>mtNum(c.s.trim())!==null)?'':order(C.slice(4))}
function order(C){
  let out='',run=[],px=null;const R=C.flatMap(c=>c.L).sort((a,b)=>(b.x+b.w)-(a.x+a.w)||b.x-a.x);
  const fl=()=>{if(!run.length)return;let s='',e=null;for(const g of run.reverse()){if(e!==null&&g.x-e>1.2)s+=' ';s+=g.s;e=g.x+g.w}const m=s.match(/^([^0-9A-Za-z]*)(.*?)([^0-9A-Za-z"]*)$/);out+=m[2]?flip(m[3])+m[2]+flip(m[1]):flip(s);run=[]};
  for(const g of R){const ar=mtAr(g.s.normalize('NFKC')),gap=px!==null&&px-(g.x+g.w)>1.2;if(ar){fl();out+=(gap?' ':'')+g.s.normalize('NFKC')}else{if(gap&&!run.length)out+=' ';run.push(g)}px=g.x}
  fl();return out.replace(/\s+/g,' ').trim()}
export async function pdfLines(f,password){const L=await loadPdf(),pdf=await L.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,...(password?{password}:{})}).promise,out=[];
  for(let pn=1;pn<=pdf.numPages;pn++){const tc=await (await pdf.getPage(pn)).getTextContent(),ln={};
    tc.items.forEach(it=>{if(!it.str)return;const y=Math.round(it.transform[5]/2)*2,k=ln[y]||ln[y-2]||ln[y+2]||(ln[y]=[]);k.push({x:it.transform[4],w:it.width||0,s:it.str,h:Math.abs(it.transform[0])||8})});
    Object.keys(ln).sort((a,b)=>b-a).forEach(y=>{const its=ln[y].sort((a,b)=>a.x-b.x);let s='',last=null;
      its.forEach(it=>{if(last){const g=it.x-(last.x+last.w);if(g>1.8&&!/\s$/.test(s)&&!/^\s/.test(it.s))s+=' '}s+=it.s;last=it});if(s.trim()){const n=nameOf(its);out.push(n?s+'\u0001'+n:s)}})}
  return out}
const MT_REV=/ةروتاف|دنس|تادودرم|ديصرلا|مسالا/;
function mtFix(s,rev){s=String(s||'').normalize('NFKC').replace(/\s+/g,' ').trim();
  if(!rev)return s;
  const tk=s.split(' ').map(t=>t.replace(/[؀-ۿ]+/g,m=>[...m].reverse().join('')));
  const out=[];let run=[];const fl=()=>{if(run.length){out.push(...run.reverse());run=[]}};
  tk.forEach(t=>{if(mtAr(t))run.push(t);else{fl();out.push(t)}});fl();return out.join(' ')}
/* حرف عربي لحاله بعد كلمة = آخر الكلمة انفصل */
const mtJoin=t=>String(t).replace(/(\S) ([؀-ۿ])(?=\s|$)/g,'$1$2').replace(/(\S) ([؀-ۿ])(?=\s|$)/g,'$1$2').trim();
const mtNum=t=>/^-?[\d,]*\.?\d+$/.test(t)?parseFloat(t.replace(/,/g,'')):null;
const MT_CAT=[['حديد',/حديد|حدبد|زاويه|زاوية|ريشت|قواعد|شروش|اساور|سلك مجدول|سلك ناعم|برميل|صواني|كلكل|بروفيل|كتسيم/],['باطون',/باطون|خرسان|ضخ/],['بلك وطوب',/بلك|طوب/],['إسمنت ورمل',/اسمنت|إسمنت|رمل|حصمه|حصمة|سمسم|جبص|شيد|ناعمه|امتر|ترك |باله ناعم/],
 ['كهرباء',/كهرب|كابل|سلك \d|علبه|علبة|برايز|بريز|مفتاح|لمبه|كشاف|فرعه|امان|جسر|حامل|اطار|فيش|ليد|بواط|سلك [\d.]|[\d.] سلك|ذكر بور|انثى بور|كلمنت|ديوي/],['مياه وصحي',/نحاس|كوع|(^|\s)تي(\s|$)|نبل|حنفيه|حنفية|جلب|مواسير|ماسوره|ماسورة|جلده|واي|سده|نقاصه|نقاصة|sn8|بربيش|تنك|ماطور|بويلر|محبس|سيفون|مغسل|نياجرا|نيجار|بلاستيك|مفه|عوامه|كلكتر|مرون|مربط|شطاف|مرحاض|مقعد|بطاري|منظم|تفلون|قبايه|بولتان|شرشور مغسل|مصافي/],
 ['دهان وعزل',/دهان|زفته|زفتة|عزل|معجون|سيلكون|سيليكون|فرشا|رول|دبك|فوجا|عازل|روبا|يوتا|شيفع|شفيدي/],['نقل',/نقل|تحميل/],['مسامير وبراغي',/مسامير|برغي|براغي|بوالد|بولاد|مسامي/],['عدد وأدوات',/نايلون|^تب|ربس|دلو|ترله|كفوف|شفره|قلم|مشار|^w$|كونجو|ازميل|مكنس|كريك|مسطرين|قفل|شادر|خزان|شبلون|باله فارغ/i]];
const mtName=n=>String(n).replace(/([\u0600-\u06FF]+) (\d[\d.]*)([\u0600-\u06FF]{1,2})(?=\s|$)/g,'$1$3$2').replace(/(^|\s)([\u0600-\u06FF]{1,2})(\d[\d.]*)([\u0600-\u06FF]+)(?=\s|$)/g,'$1$3$2$4');
export const mtCat=n=>{for(const [c,re] of MT_CAT)if(re.test(n))return c;return 'أخرى'};
/* بيقرأ سطور الكشف ويطلع: فواتير بأصنافها، مردودات، سندات، والرصيد الأخير */
export function matParse(lines){const NM=new Map(),J=lines.map(c=>Array.isArray(c)?c.join(' '):String(c||'')).map(c=>c.split('\u0001')[0]),rev=J.some(x=>MT_REV.test(x.normalize('NFKC').replace(/\s+/g,''))),L0=J.map((x,i)=>[mtFix(x,rev),String(lines[i]||'').split('\u0001')[1]]).filter(x=>x[0]),L=L0.map((x,i)=>{if(x[1])NM.set(i,x[1]);return x[0]}),R_=[];let cur=null,tot=null,open=null;
  for(let i=0;i<L.length;i++){let s=L[i];const i0=i;
    if(/NIS/.test(s)&&!/\d{4}-\d\d-\d\d/.test(s)&&L[i+1]&&/\d{4}-\d\d-\d\d/.test(L[i+1]))s=s+' '+L[++i];
    const dm=s.match(/(\d{4}-\d\d-\d\d)/);
    const sn=s.replace(/\s+/g,'');if(!R_.length&&!dm&&open===null&&/المدور|رودملا/.test(sn.normalize('NFKC'))){const n0=s.split(' ').map(mtNum).find(x=>x!==null);if(n0!==null&&n0!==undefined){open=n0;continue}}const ty=/فاتورةمبيعات/.test(sn)?'inv':/مردودات/.test(sn)?'ret':/سندقبض/.test(sn)?'rcv':/سنددفع/.test(sn)?'pay':null;
    if(dm&&ty){const [pre,post]=[s.slice(0,dm.index),s.slice(dm.index+10)];const no=(post.match(/(\d{3,})\s*$/)||s.match(/(\d{3,})\s*$/)||[])[1]||'';
      const tk=pre.trim().split(' '),nums=[];let note=[];tk.forEach((t,j)=>{const n=mtNum(t);/* رقم بالملاحظة (مثل «حواله 2456») قبل الأعمدة: لاحقه كلمة مش رقم */if(n!==null&&!nums.length&&tk[j+1]&&mtNum(tk[j+1])===null&&tk[j+1]!=='NIS'){note.push(t);return}if(n===null){if(!nums.length&&t!=='NIS')note.push(t)}else nums.push(n)});
      /* الترتيب: الرصيد، دائن، مدين، [العملة]، المبلغ، السعر */
      const [bal,cr,dr]=nums;const extra=post.replace(/ف\s*ا\s*ت\s*و\s*ر\s*ة\s*م\s*ب\s*ي\s*ع\s*ا\s*ت|م\s*ر\s*د\s*و\s*د\s*ا\s*ت(\s*ا\s*ل\s*م\s*ب\s*ي\s*ع\s*ا\s*ت)?|س\s*ن\s*د\s*(ق\s*ب\s*ض|د\s*ف\s*ع)/,'').replace(/\d{3,}\s*$/,'').trim();
      cur={id:ty+':'+no+':'+dm[1],ty,no,date:dm[1],amt:ty==='inv'||ty==='pay'?(dr||0):(cr||0),bal:bal||0,note:NM.get(i)||NM.get(i0)||mtJoin([...note,extra].filter(Boolean).join(' ')),items:[]};R_.push(cur);continue}
    if(/الاسم|المجموعالخصم/.test(sn)&&!/\d/.test(s))continue;
    const bm=s.match(/^([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+ا\s*ل\s*ر\s*ص\s*ي\s*د$/);if(bm){tot={bal:mtNum(bm[1]),cr:mtNum(bm[2]),dr:mtNum(bm[3])};cur=null;continue}
    if(cur&&(cur.ty==='inv'||cur.ty==='ret')){const tk=s.split(' '),n=[];let k=0;while(k<tk.length&&n.length<4&&mtNum(tk[k])!==null)n.push(mtNum(tk[k++]));
      if(n.length===4){const name=NM.get(i)||mtName(mtJoin(tk.slice(k).join(' ')));if(name&&!/الرصيد|الشيكات/.test(name.replace(/\s+/g,''))){const [t,d,p,q]=n;cur.items.push({n:name,q,p,d,t,c:mtCat(name)})}}}}
  if(tot&&open!==null){tot.open=open;tot.from=R_[0]?.date||''}
  return{rows:R_,tot}}
export const mtTotals=(L,f)=>{const r=L.filter(x=>!f||f(x));return{inv:sum(r.filter(x=>x.ty==='inv'),x=>x.amt),ret:sum(r.filter(x=>x.ty==='ret'),x=>x.amt),rcv:sum(r.filter(x=>x.ty==='rcv'),x=>x.amt),pay:sum(r.filter(x=>x.ty==='pay'),x=>x.amt)}};
/* قراءة PDF الكشف حرف بحرف: نرتّب على السطر من اليسار لليمين ونحط مسافة لما تكون الفجوة كبيرة (زي ما بيطلع بالطباعة) */
