/* خطة استيراد الحسابات والحركات (المرحلة 2ب). القاعدة: اللي انستورد قبل (نفس oid) ما بيتكرر،
   حساب Home اللي شبه حساب من Life بينربط فيه، والحركة اللي إلها نسخة بالموقع الثاني بتنسأل عنها. */
import * as data from './data.js';
import {items,decimals} from './fields.js';
import {norm} from './ui.js';
import {newId} from './crypto.js';
import {OLD} from './templates.js';
import {t as t0} from './i18n.js';
const minor=(x,c)=>{try{return Math.round(Math.abs(x)*10**decimals(c))}catch{return null}};
const word=s=>norm(s).split(' ').find(w=>w.length>2)||'';
const opt2=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v));
export function planMoney(S,{line,say,put,pid,rowOid}){
  const EA=data.list('acct'),ET=data.list('tx'),A=new Map(),byOid=new Map(EA.filter(a=>a.oid).map(a=>[a.oid,a])),txOid=new Set(ET.flatMap(x=>[x.oid,...(x.oids||[])]).filter(Boolean));
  const rows=S.rows.filter(r=>r.k==='accts'),life=rows.filter(r=>r.v.src==='life');
  /* ---- الحسابات ---- */
  for(const r of rows){
    const v=r.v,o=line(r,v.name||'—');o.oldBal=v.oldBal;o.coin=v.coin;o.src=v.src;
    if(!v.coin||minor(1,v.coin)===null){o.bad=true;o.st='bad';say(o,'iUnread',{f:'coin',x:v.coin||'—'});continue}
    const ex=byOid.get(v.oid);if(ex){o.st='same';o.to=ex.id;o.opts=['skip'];A.set(v.oid,ex.id);if(v.no&&!ex.no){o.st='upd';put('acct',ex.id,{no:v.no})}continue}
    let cand=null;
    if(v.src==='home'){const w=word(v.name),L=[...life.map(x=>({id:x.id,oid:x.v.oid,name:x.v.name,coin:x.v.coin,cc:x.v.cc,bank:x.v.bank})),...EA.filter(a=>!a.oid?.startsWith('home:')).map(a=>({id:a.id,oid:a.oid,name:a.name,coin:a.coin,cc:a.country,bank:a.bank}))]
      .filter(a=>a.coin===v.coin&&(v.type!=='cus')&&(a.cc==='PS'||!a.cc)&&w&&norm(a.name+' '+(a.bank||'')).includes(w));if(L.length===1)cand=L[0]}
    o.opts=cand?['join','sep','skip']:['new','skip'];o.auto=cand?'join':'new';o.act=S.ch[o.key]||o.auto;
    if(o.act==='skip'){o.st='skip';continue}
    if(o.act==='join'){const to=cand.oid&&byOid.get(cand.oid)?.id||cand.id;o.to=to;A.set(v.oid,to);o.st='upd';o.joined=cand.name;say(o,'aJoin',{x:cand.name});continue}
    const hold=v.hold?pid(v.hold):null;
    o.to=o.id;A.set(v.oid,o.id);o.st='new';if(v.hold&&!hold?.id)say(o,'aNoHolder',{x:v.hold});
    o.set={name:v.name,type:v.type,country:v.cc||'PS',coin:v.coin,...(v.bank?{bank:v.bank}:{}),...(v.no?{no:v.no}:{}),...(v.open?{open:{n:Math.round(v.open*10**decimals(v.coin)),c:v.coin}}:{}),...(v.memo?{memo:v.memo}:{}),...(hold?.id?{holder:hold.id}:{}),oid:v.oid};
    put('acct',o.to,o.set);
  }
  const RM=planHold(S,{line,say,put,A,pid,rowOid});
  /* ---- الحركات ---- */
  const IT=[...items('item'),...items('item',true)],itemOf=x=>{const w=norm(x);if(!w)return '';const p=w.split(/\s*[>›\u060C,]\s*/).pop();return (IT.find(i=>[i.ar,i.en].some(a=>a&&norm(a)===w))||IT.find(i=>[i.ar,i.en].some(a=>a&&norm(a)===p)))?.id||''};
  const seen=new Map(),key=(acc,d,n)=>acc+'|'+d+'|'+n;
  for(const x of ET)for(const [a,n] of eff(x))seen.set(key(a,x.date,n),'site');
  const T=S.rows.filter(r=>r.k==='txs'),NT=new Map();
  for(const pass of ['life','home'])for(const r of T.filter(r=>r.v.oid.startsWith(pass))){
    const v={...r.v},o=line(r,'');o.opts=['new','skip'];
    const lk=opt2({lease:RM.get(v.lease),car:RM.get(v.car),trip:RM.get(v.trip),prop:RM.get(v.prop),mem:v.mem&&pid(v.mem,true).id});
    if(txOid.has(v.oid)){o.title=v.memo||v.date;const e=ET.find(x=>x.oid===v.oid||x.oids?.includes(v.oid)),miss=Object.fromEntries(Object.entries(lk).filter(([k])=>!e[k]));if(v.via&&!e.via&&e.type==='ppl'){const q=pid(v.via);if(q.id&&q.id!==e.person)miss.via=q.id}if(v.fund&&!e.fund&&e.type==='ppl')miss.fund=v.fund;if(Object.keys(miss).length&&S.ch[o.key]!=='skip'){o.st='upd';o.opts=['upd','skip'];put('tx',e.id,miss)}else{o.st='same';o.opts=['skip']}continue}
    const amt=minor(v.amt,v.cur),rec={type:v.type,date:v.date,amount:amt===null?null:{n:amt,c:v.cur},oid:v.oid};
    const fail=(k,p)=>{o.bad=true;o.st='bad';say(o,k,p)};
    if(!/^\d{4}-\d\d-\d\d$/.test(v.date||''))fail('iUnread',{f:'date',x:v.date||'—'});
    if(!amt)fail('aNoAmt');
    for(const f of ['from','to'])if(v[f]){const id=A.get(v[f]);if(id)rec[f]=id;else fail('aNoAcct')}
    if(v.got!=null){const g=minor(v.got,v.gotCur);if(g)rec.got={n:g,c:v.gotCur}}
    if(v.type==='ppl'){const p=pid(v.person);if(p.id){rec.person=p.id;rec.dir=v.dir;if(v.moved)rec.moved=true;if(v.fund)rec.fund=v.fund;if(v.via){const q=pid(v.via);if(q.id&&q.id!==p.id)rec.via=q.id}}else fail(p.why,{x:v.person})}
    if(v.who){const p=pid(v.who,true);if(p.id)rec.who=p.id;else v.memo=[v.memo,v.who].filter(Boolean).join(' · ')}
    if(v.item){const i=itemOf(v.item);if(i)rec.item=i;else v.memo=[v.memo,v.item].filter(Boolean).join(' · ')}
    if(v.project)rec.project='project-'+v.project;Object.assign(rec,lk);if(v.memo)rec.memo=v.memo;
    o.title=v.memo||v.date;o.rec=rec;
    if(o.bad)continue;
    const E=eff(rec),dup=v.oid.startsWith('home')&&E.some(([a,n])=>{const s=seen.get(key(a,rec.date,n));return s&&s!==v.oid.slice(0,4)});
    for(const [a,n] of E)if(!seen.has(key(a,rec.date,n)))seen.set(key(a,rec.date,n),v.oid.slice(0,4));
    if(dup){o.dup=E;o.auto='';o.act=S.ch[o.key]||'';say(o,'aDup');if(!o.act){o.st='ask';continue}}
    else{o.auto='new';o.act=S.ch[o.key]||'new'}
    if(o.act==='skip'){o.st='skip';continue}
    o.st='new';o.to=o.id;put('tx',o.id,rec);NT.set(v.oid,o.id);
  }
  /* المصروف أو الكشف المربوط بدفعة انضافت بنفس الاستيراد */
  for(const [k,id,rec,oid] of S.want||[])if(NT.get(oid))put(k,id,{...rec,tx:NT.get(oid)});
}
/* الودائع والأسهم */
export function planHold(S,{line,say,put,A,pid,rowOid}){
  /* العقارات والعقود والسيارات: كل واحد برقمه القديم */
  const FIX=new Set(['shop','sbox','scar','semp','spart','spage','smove','mat','lgcy']),RM=new Map(),ex=k=>new Map(data.list(k).filter(r=>r.oid).map(r=>[r.oid,r]));
  const one=(k,kind,title,make)=>{const E=ex(kind);for(const r of S.rows.filter(r=>r.k===k)){const v=r.v,o=line(r,title(v));o.opts=['new','skip'];
    const e=E.get(v.oid);
    /* مقارنة بس (cmp.js): شو كان الاستيراد بيكتب، بلا ما نكتب شي */
    if(S.cmp){const x=e||data.list(kind).find(r=>r.oids?.includes(v.oid))||null;RM.set(v.oid,x?x.id:o.id);S.cmp.push({kind,v,e:x,o,rec:make(v,o)});continue}
    if(e&&FIX.has(kind)){RM.set(v.oid,e.id);const rec=make(v,o);if(kind==='sbox'&&e.open&&!rec.open)rec.open=null;
      if(kind==='lgcy'&&e.at&&e.json!==rec.json){RM.set(v.oid,e.id);o.title=title(v);o.opts=['skip','old'];o.auto='skip';o.act=S.ch[o.key]||'skip';say(o,'aLgEd');if(o.act==='old'){o.st='upd';o.rec=rec;put(kind,e.id,rec)}else o.st='skip';continue}const ch=!o.bad&&Object.keys(rec).filter(f=>JSON.stringify(rec[f]??null)!==JSON.stringify(e[f]??null));if(ch&&ch.length){put(kind,e.id,rec);o.st='new';o.title=title(v);o.rec=rec;continue}o.bad=false}
    /* تفاصيل كانت تضيع بالاستيراد القديم: بتكمّل الفاضي بس */
    if(e&&(kind==='prop'||kind==='lease')&&S.ch[o.key]!=='skip'){RM.set(v.oid,e.id);const rec=make(v,{msg:[],notes:[]}),add=Object.fromEntries(Object.entries(rec).filter(([f])=>(kind==='prop'?['buyDate','buyPrice','owner','memo']:['memo']).includes(f)&&(e[f]==null||e[f]==='')));if(Object.keys(add).length){o.title=title(v);o.st='upd';o.act='upd';o.opts=['upd','skip'];put(kind,e.id,add);continue}}
    if(e){RM.set(v.oid,e.id);o.st='same';o.opts=['skip'];o.title=title(v);o.total=v.total;o.soid=v.oid;o.top=v.top;o.amt=v.amt;continue}
    o.auto='new';o.act=S.ch[o.key]||'new';if(o.act==='skip'){o.st='skip';continue}const rec=make(v,o);if(o.bad){o.st='bad';continue}o.st='new';RM.set(v.oid,o.id);put(kind,o.id,{...rec,oid:v.oid});o.rec=rec;if(o.wantTx)(S.want||=[]).push([kind,o.id,{...rec,oid:v.oid},o.wantTx])}};
  const mon=(x,c)=>{const m=minor(x,c);return m?{n:m,c}:null},opt=(o)=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==null&&v!==''&&v!==undefined&&v!==0));
  one('props','prop',v=>v.name,v=>opt({country:v.cc||'PS',name:v.name,kind:v.kind,location:v.location,value:mon(v.value,v.cur),buyDate:v.buyDate,buyPrice:mon(v.buyPrice,v.cur),owner:v.owner,memo:v.memo}));
  one('leases','lease',v=>[v.unit,v.tenant].filter(Boolean).join(' · ')||'?',(v,o)=>{const p=RM.get(v.prop),tn=v.tenant?pid(v.tenant):{};if(!p){o.bad=true;say(o,'aNoAcct')}if(!tn.id){o.bad=true;say(o,tn.why||'iLinkNone',{x:v.tenant||'—'})}const rent=mon(v.rent,v.cur);
    return opt({prop:p,unit:v.unit,tenant:tn.id,status:v.status,start:v.start,end:v.end,rent,every:v.every,paid:v.paid,acct:A.get(v.acct)||'',deposit:mon(v.deposit,v.cur),memo:v.memo})});
  /* الشخص: برقمه القديم أول، بعدين بالاسم */
  const PO=new Map(data.list('person').filter(r=>r.oid).map(r=>[r.oid,r.id])),pers=w=>{if(!w)return {};for(const o of w.oids||[]){const x=PO.get(o)||rowOid?.get(o);if(x)return {id:x}}return w.name?pid(w.name):{}};
  one('docs','doc',v=>[v.tyName||v.type,v.who?.name].filter(Boolean).join(' · '),(v,o)=>{let pr='',hold='';
    /* صاحب الوثيقة ممكن يكون عقار (عقد إيجار لشقة)، وإذا ما انعرف بينكتب اسمه بالملاحظات بدل ما تنرفض */
    if(v.who?.name){const w=norm(v.who.name),e=data.list('prop').find(r=>norm(r.name)===w)||[...S.rows].find(r=>r.k==='props'&&norm(r.v.name)===w);pr=e?(e.id&&!e.k?e.id:RM.get(e.v.oid)):''}
    const p=pr?{}:pers(v.who);if(!pr&&!p.id)hold=v.who?.name||'';
    return opt({country:v.cc,person:p.id,prop:pr,type:v.type,num:v.num,issue:v.issue,exp:v.exp,issuer:v.issuer,memo:[v.type==='other'?v.tyName:'',hold,v.memo].filter(Boolean).join(' · ')})});
  one('trips','trip',v=>v.name,v=>opt({country:v.cc||'AE',name:v.name,city:v.city,from:v.from||'2000-01-01',to:v.to,memo:v.memo}));
  /* سطور السفرات القديمة: على صندوق وهمي لكل عملة، رصيده بيبدأ بمجموعها وبيخلص صفر، ومؤرشف */
  {const L=S.rows.filter(r=>r.k==='tripl'),ET2=new Set(data.list('tx').map(x=>x.oid).filter(Boolean)),box=new Map(),sum=new Map();
   for(const r of L){const v=r.v;if(v.kind!=='ppl'&&!ET2.has(v.oid)&&S.ch[r.key]!=='skip')sum.set(v.cur,(sum.get(v.cur)||0)+(v.kind==='out'?1:-1)*(minor(v.amt,v.cur)||0))}
   const boxOf=c=>{if(box.has(c))return box.get(c);const oid='life:tripbox:'+c,e=data.list('acct').find(a=>a.oid===oid);let id=e?.id;if(!id){id=S.extra[oid]||=newId();put('acct',id,{name:OLD.tripBox+' '+c,type:'cash',country:'PS',coin:c,open:{n:sum.get(c)||0,c},oid,_arc:true})}box.set(c,id);return id};
   for(const r of L){const v=r.v,o=line(r,v.memo||v.date);o.opts=['new','skip'];if(ET2.has(v.oid)){o.st='same';o.opts=['skip'];continue}
     o.auto='new';o.act=S.ch[o.key]||'new';if(o.act==='skip'){o.st='skip';continue}const a=minor(v.amt,v.cur),tr=RM.get(v.trip);
     const rec={type:v.kind==='ppl'?'ppl':v.kind,date:v.date,amount:{n:a,c:v.cur},...(tr?{trip:tr}:{}),...(v.memo?{memo:v.memo}:{}),oid:v.oid};
     if(v.kind==='ppl'){const p=pers(v.who);if(!p.id){o.bad=true;o.st='bad';say(o,p.why||'iLinkNone',{x:v.who?.name||'—'});continue}rec.person=p.id;rec.dir='take'}else rec[v.kind==='out'?'from':'to']=boxOf(v.cur);
     o.st='new';put('tx',o.id,rec);o.rec=rec}}
  one('cars','car',v=>v.name,v=>{const r=opt({country:v.cc||'AE',name:v.name,status:v.status,memo:v.memo,cls:v.cls,plateSrc:v.plateSrc,vin:v.vin,regNo:v.regNo,engineNo:v.engineNo,insPolicy:v.insPolicy,insType:v.insType,model:v.model,year:v.year,color:v.color,plate:v.plate,km:v.km,regExp:v.regExp,insCo:v.insCo,insExp:v.insExp,parkName:v.parkName,parkExp:v.parkExp,otherName:v.otherName,otherExp:v.otherExp,buyDate:v.buyDate,buyPrice:mon(v.buyPrice,v.cur),seller:v.seller,saleDate:v.saleDate,salePrice:mon(v.salePrice,v.cur),buyer:v.buyer});if(v.status==='sold')r._arc=true;return r});
  one('carx','cexp',v=>[v.item||v.desc,v.date].filter(Boolean).join(' · '),(v,o)=>{const c=RM.get(v.car);if(!c)o.bad=true;return opt({car:c,date:v.date,item:v.item,desc:v.desc,by:v.by,amount:mon(v.amt,v.cur)})});
  /* البناء */
  {const TX=new Map(data.list('tx').filter(r=>r.oid).map(r=>[r.oid,r.id])),who=w=>w?.name||w?.vid?pers({name:w.name,oids:w.vid?['home:vd:'+w.vid]:[]}).id||'':'',tx=(v,o)=>{const x=TX.get(v.tx)||'';if(v.tx&&!x)o.wantTx=v.tx;return x};S.want=[];
   one('stg','stage',v=>v.name,(v,o)=>{o.total=v.total;o.soid=v.oid;return opt({name:v.name,parent:RM.get(v.parent)||'',part:v.part,gen:v.gen||'',from:v.from,to:v.to,memo:v.memo})});
   one('cost','cost',v=>v.item||v.memo||v.date,(v,o)=>{o.top=v.top;o.amt=v.amt;const st=RM.get(v.stage)||RM.get(v.top);if(!st){o.bad=true;say(o,'aNoStage')}return opt({date:v.date,stage:st,amount:mon(v.amt,v.cur),item:v.item,who:who(v.who),tx:tx(v,o),memo:v.memo})});
   one('deal','deal',v=>v.name,(v,o)=>{const w=who(v.who);if(!w){o.bad=true;say(o,'iLinkNone',{f:'who',x:v.who?.name||'—'})}return opt({who:w,stage:RM.get(v.stage)||'',name:v.name,unit:v.unit,qE:v.qE,pE:v.pE,qA:v.qA,pA:v.pA,memo:v.memo})});
   one('events','event',v=>v.title||v.type||v.date,(v,o)=>opt({date:v.date,type:v.type,title:v.title,person:pers(v.who).id,role:v.role,dir:v.dir,gift:v.gift,amount:v.amt?mon(v.amt,v.cur||'JOD'):undefined,place:v.place,memo:[v.who&&!pers(v.who).id?v.who.name:'',v.memo].filter(Boolean).join(' · ')}));
   one('edu','edu',v=>[v.school,v.date].filter(Boolean).join(' · '),(v,o)=>{const p=pers(v.who).id;if(!p){o.bad=true;say(o,'iLinkNone',{f:'person',x:v.who?.name||'—'})}return opt({person:p,date:v.date,school:v.school,grade:v.grade,year:v.year,cat:v.cat,amount:mon(v.amt,v.cur),memo:v.memo})});
   one('diwan','diwan',v=>[v.kind,v.year||v.date].filter(Boolean).join(' · '),(v,o)=>opt({date:v.date,kind:v.kind,year:v.year,amount:mon(v.amt,v.cur),memo:v.memo}));
   one('crypto','crypto',v=>v.sym||v.kind+' · '+v.date,(v,o)=>opt({kind:v.kind,sym:v.sym,date:v.date,bq:v.bq||undefined,bu:v.bu?mon(v.bu,'USD'):undefined,sq:v.sq||undefined,su:v.su?mon(v.su,'USD'):undefined,amount:v.amt?mon(v.amt,'USD'):undefined,memo:v.memo}));
   one('jd','jd',v=>[v.date,v.memo].filter(Boolean).join(' · '),(v,o)=>opt({dir:v.dir,date:v.date,acct:RM.get(v.acct)||'',amount:mon(v.amt,v.cur),item:v.item,memo:v.memo}));
   one('memo','note',v=>v.title,(v,o)=>opt({title:v.title,date:v.date,body:v.body}));
   one('hland','hland',v=>v.loc,(v,o)=>{const {oid,...r}=v;return opt(r)});
   one('hdeed','hdeed',v=>v.title,(v,o)=>{const {oid,...r}=v;return opt(r)});
   one('heir','heir',v=>v.short,(v,o)=>{const {oid,who:w,...r}=v;return opt({...r,person:w?pers(w).id:''})});
   one('hext','hext',v=>[v.owner,v.loc].filter(Boolean).join(' · '),(v,o)=>{const {oid,...r}=v;return opt(r)});
   one('spage','spage',v=>v.name,(v,o)=>opt({name:v.name,open:{n:(v.amt<0?-1:1)*(minor(v.amt,v.cur)||0),c:v.cur},openDate:v.openDate}));
   one('smove','smove',v=>[v.date,v.desc].filter(Boolean).join(' · '),(v,o)=>opt({page:RM.get(v.page)||'',type:v.type,date:v.date,amount:mon(v.amt,v.cur),party:v.party,cat:v.cat,desc:v.desc,memo:v.memo}));
   one('sbox','sbox',v=>v.name,(v,o)=>opt({name:v.name,kind:v.kind,open:v.amt?mon(v.amt,v.cur):'',memo:v.memo}));
   one('scont','scont',v=>v.code,(v,o)=>opt({code:v.code,name:v.name,no:v.no,d:v.d,st:v.st}));
   one('scar','scar',v=>v.name,(v,o)=>opt({pic:v.pic,name:v.name,no:v.no,lot:v.lot,vin:v.vin,plate:v.plate,yr:v.yr,cont:v.cont,pd:v.pd,usd:v.usd,st:v.st,cost:v.cost?mon(v.cost,v.cur):'',sold:v.sold?mon(v.sold,v.cur):'',sd:v.sd,buyer:v.buyer,parts:v.parts,memo:v.memo}));
   one('semp','semp',v=>v.name,(v,o)=>opt({name:v.name,job:v.job,from:v.from,to:v.to,iq:v.iq,pp:v.pp,nat:v.nat,sal:v.amt?mon(v.amt,v.cur):'',memo:v.memo}));
   one('spart','spart',v=>v.name,(v,o)=>opt({name:v.name,loc:v.loc,debt:v.debt?mon(v.debt,v.cur):'',box:RM.get(v.box)||'',share:v.share,cap:v.amt?mon(v.amt,v.cur):'',memo:v.memo}));
   one('shop','shop',v=>[v.date,v.type,v.memo].filter(Boolean).join(' · '),(v,o)=>opt({type:v.type,date:v.date,box:RM.get(v.box)||'',to:RM.get(v.to)||'',cin:v.cin,cout:v.cout,emp:RM.get(v.emp)||'',car:RM.get(v.car)||'',amount:mon(v.amt,v.cur),usd:v.usd,cont:v.cont,party:v.party,pt:RM.get(v.pt)||'',us:v.us||'',memo:v.memo}));
   one('will','will',v=>v.title,(v,o)=>opt({part:v.part,cat:v.cat,title:v.title,person:pers(v.who).id,rel:v.rel,shares:v.shares,loc:v.loc,text:v.text}));
   one('zakat','zakat',v=>[v.hawl,v.date].filter(Boolean).join(' · '),(v,o)=>opt({date:v.date,hawl:v.hawl,amount:mon(v.amt,v.cur),to:v.to,memo:v.memo}));
   one('remit','remit',v=>[v.toWho||v.toBank,v.date].filter(Boolean).join(' · '),(v,o)=>opt({date:v.date,fromCc:v.fromCc,fromBank:v.fromBank,toCc:v.toCc,toBank:v.toBank,toWho:v.toWho,sent:mon(v.sent,v.sentCur),rate:v.rate,got:mon(v.got,v.gotCur||v.sentCur),fee:mon(v.fee,v.sentCur),status:v.status,ref:v.ref,tx:tx(v,o),memo:v.memo}));
   one('lgcy','lgcy',v=>v.name,(v,o)=>opt({name:v.name,json:v.json,at:''}));
   {const IT=items('item'),itm=x=>x&&IT.find(i=>[i.ar,i.en].some(a=>a&&norm(a)===norm(x)))?.id||'';
   one('recs','recur',v=>v.name,(v,o)=>{const p=v.person?pid(v.person):{},i=itm(v.item);if(v.type==='ppl'&&!p.id){o.bad=true;say(o,p.why||'iLinkNone',{f:'person',x:v.person||'—'})}return opt({name:v.name,type:v.type,amount:mon(v.amt,v.cur),every:v.every,day:Math.min(v.day,28),start:v.start||'2026-01-01',end:v.end,acct:A.get(v.acct)||'',person:p.id,item:v.type==='ppl'?'':i,lease:RM.get(v.lease)||'',memo:[i||v.type==='ppl'?'':v.item,v.memo].filter(Boolean).join(' · '),_arc:v.off||undefined})})}
   one('vals','val',v=>v.desc,v=>opt({desc:v.desc,qty:v.qty,wt:v.wt,kar:['24','22','21','18'].includes(v.kar)?v.kar:v.kar?'0':'24',date:v.date,cost:v.cost?mon(v.cost,v.cur):undefined,place:v.place,owner:v.owner,memo:[['24','22','21','18',''].includes(v.kar)?'':v.kar,v.memo].filter(Boolean).join(' · ')}));
   one('rentp','rentp',v=>[v.date,v.by].filter(Boolean).join(' · '),(v,o)=>{const l=RM.get(v.lease);if(!l){o.bad=true;say(o,'aNoAcct')}return opt({lease:l,date:v.date,amount:mon(v.amt,v.cur),how:v.how,ref:v.ref,by:v.by,tx:tx(v,o),memo:v.memo})});
   one('landp','landp',v=>[v.date,v.desc].filter(Boolean).join(' · '),(v,o)=>opt({date:v.date,desc:v.desc,amount:mon(v.amt,v.cur),src:v.src,cat:v.cat,memo:v.memo}));
   one('mat','mat',v=>[v.who?.name,v.inv].filter(Boolean).join(' · ')||v.date,(v,o)=>opt({ty:v.ty,who:who(v.who),date:v.date,inv:v.inv,amount:mon(v.amt,v.cur),items:v.items,memo:v.memo}));
   one('est','est',v=>v.item,(v,o)=>{const st=RM.get(v.stage);if(v.stage&&!st){o.bad=true;say(o,'aNoStage')}return opt({stage:st,item:v.item,amount:mon(v.amt,v.cur),memo:v.memo})});
   one('vbill','vbill',v=>[v.who?.name,v.memo].filter(Boolean).join(' · ')||v.date,(v,o)=>{const w=who(v.who);if(!w){o.bad=true;say(o,'iLinkNone',{f:'who',x:v.who?.name||'—'})}return opt({who:w,date:v.date,/* القديم بيكتب الخصم والتسوية بالسالب، والمصاري اللي رجّعها المعلم دفعة بالسالب */...(v.owed<0?{disc:mon(v.owed,v.cur)}:{owed:mon(v.paid<0?(v.owed||0)-v.paid:v.owed,v.cur)}),paid:v.paid<0?null:mon(v.paid,v.cur),tx:tx(v,o),memo:v.memo})})}
  planDeps(S,{line,say,put,A});return RM;
}
function planDeps(S,{line,say,put,A}){
  const ED=new Set(data.list('dep').map(r=>r.oid).filter(Boolean)),ES=new Set(data.list('stock').map(r=>r.oid).filter(Boolean)),MK=[...items('market'),...items('market',true)],mk=new Map();
  for(const r of S.rows.filter(r=>r.k==='deps')){const v=r.v,o=line(r,v.bank);o.opts=['new','skip'];o.cur=v.cur;o.amt=v.amt;
    if(ED.has(v.oid)){o.st='same';o.opts=['skip'];continue}const a=minor(v.amt,v.cur);if(!a){o.bad=true;o.st='bad';say(o,'aNoAmt');continue}
    o.auto='new';o.act=S.ch[o.key]||'new';if(o.act==='skip'){o.st='skip';continue}o.st='new';
    put('dep',o.id,{bank:v.bank,country:v.cc||'AE',amount:{n:a,c:v.cur},...(v.rate?{rate:v.rate}:{}),...(v.start?{start:v.start}:{}),...(v.end?{end:v.end}:{}),pay:v.pay,...(v.renew?{renew:true}:{}),...(A.get(v.from)?{from:A.get(v.from)}:{}),...(A.get(v.intAcc)?{intAcc:A.get(v.intAcc)}:{}),...(v.no?{no:v.no}:{}),...(v.memo?{memo:v.memo}:{}),oid:v.oid})}
  for(const r of S.rows.filter(r=>r.k==='stks')){const v=r.v,o=line(r,v.company);o.opts=['new','skip'];o.cur=v.cur;o.amt=v.shares*v.price;
    if(ES.has(v.oid)){const e=data.list('stock').find(x=>x.oid===v.oid);if(e&&(typeof e.price==='object'||+e.price!==v.price||+e.shares!==v.shares)){o.st='upd';o.act='upd';o.opts=['upd','skip'];if((S.ch[o.key]||'upd')!=='skip')put('stock',e.id,{price:v.price,coin:v.cur,shares:v.shares});else o.st='skip'}else{o.st='same';o.opts=['skip']}continue}
    o.auto='new';o.act=S.ch[o.key]||'new';if(o.act==='skip'){o.st='skip';continue}o.st='new';
    let m='';if(v.market){const w=norm(v.market),h=MK.find(x=>[x.ar,x.en].some(y=>y&&norm(y)===w));m=h?h.id:mk.get(w)||(S.extra['mk:'+w]||=newId());if(!h&&!mk.has(w)){mk.set(w,m);put('list',m,{list:'market',[/[\u0600-\u06FF]/.test(v.market)?'ar':'en']:v.market})}}
    put('stock',o.id,{company:v.company,...(v.sym?{sym:v.sym}:{}),...(m?{market:m}:{}),shares:v.shares,price:v.price,coin:v.cur,...(v.date?{date:v.date}:{}),oid:v.oid})}
}
/* نفس أثر الحركة بـ money.js، بس على السجل الخام (ما بنستورد money.js هون عشان ما نلف) */
function eff(r){
  if(!r.amount)return [];const n=r.amount.n,g=r.got?r.got.n:n;
  if(r.type==='out')return r.from?[[r.from,-n]]:[];if(r.type==='in')return r.to?[[r.to,n]]:[];
  if(r.type==='move')return [[r.from,-n],[r.to,g]].filter(x=>x[0]);
  if(r.type==='ppl'&&r.moved)return r.dir==='give'?(r.from?[[r.from,-n]]:[]):(r.to?[[r.to,n]]:[]);return [];
}
