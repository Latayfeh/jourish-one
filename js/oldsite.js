/* ملف «تصدير للموقع الجديد» من Jourish Home / Life (.j1x): بينفك بكلمة سر الملف، وبيتحوّل لأسطر زي أسطر الإكسل.
   المرحلة 1 بتسحب: الأشخاص، الشجرة، الزواج، البنود، المذكرات، المعلمين. الباقي بيضل بالملف لمراحله. */
import {OLD} from './templates.js';
import {newId} from './crypto.js';
import {moneyRows} from './oldmoney.js';
const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const isOld=o=>o&&o.app==='jourish-export'&&o.v===1&&typeof o.d==='string';
export async function openOld(o,pw){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:u8(o.kdf.s),iterations:o.kdf.i},base,{name:'AES-GCM',length:256},false,['decrypt']);
  try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8(o.iv),additionalData:new TextEncoder().encode('jourish-export|'+o.site)},k,u8(o.d))))}
  catch{throw Object.assign(new Error(),{key:'oldBad'})}
}
const s=x=>x==null?'':String(x).trim(),strip=x=>s(x).replace(/^[^\p{L}\p{N}]+/u,'').trim();
/* كم سجل بالملف لسا ما إله مكان بالموقع الجديد */
export function later(S){const L=[];for(const [k,n] of OLD.later){const v=S[k];const c=Array.isArray(v)?v.length:v&&typeof v==='object'?Object.keys(v).length:0;if(c)L.push({name:OLD.names[k]||k,n,c})}return L}
/* صور الأشخاص بالموقع القديم (data: URL): [[oids], url] */
export function oldPics(S){const u=x=>typeof x?.photo==='string'&&/^data:image\//.test(x.photo)?x.photo:'',L=[],TP=(S.tree||{}).p||[],TN=new Map(TP.filter(x=>x.pid).map(x=>[x.pid,x.id]));
  for(const p of S.people||[])if(u(p))L.push([['life:p:'+p.id,...(TN.get(p.id)?['life:t:'+TN.get(p.id)]:[])],u(p)]);
  for(const x of TP)if(u(x))L.push([['life:t:'+x.id,...(x.pid?['life:p:'+x.pid]:[])],u(x)]);
  /* صور السجل والوفيات وإرث العيلة: نفس ربط الأسطر تحت */
  const MT=new Map(TP.filter(x=>x.mId).map(x=>[x.mId,x.id])),mo=id=>MT.get(id)?['life:t:'+MT.get(id),'life:m:'+id]:['life:m:'+id],po=id=>['life:p:'+id,...(TN.get(id)?['life:t:'+TN.get(id)]:[])],FR=new Map();
  for(const c of S.reg||[]){if(!c)continue;const o=c.trId?['life:t:'+c.trId]:c.mId?mo(c.mId):c.pid?po(c.pid):['life:r:'+c.id];if(c.famId)FR.set(c.famId,o);if(u(c))L.push([o,u(c)])}
  for(const x of S.mort||[])if(u(x))L.push([mo(x.id),u(x)]);
  for(const f of S.her?.fam||[]){const o=f?.pid?po(f.pid):FR.get(f?.id);if(u(f)&&o)L.push([o,u(f)])}
  for(const x of S.vendors||[])if(u(x))L.push([['home:vd:'+x.id],u(x)]);
  return L}
export function oldRows(S,site){
  const out=[],add=(k,v,ref,extra={})=>{const id=extra.id||newId();out.push({key:k[0]+out.length,k,n:out.length+1,v,id,ref,old:true,...extra});return id};
  const people=(S.people||[]).filter(p=>p.kind!=='item'),byId=new Map(people.map(p=>[p.id,p])),used=new Set(),tagRole=t=>OLD.tags[s(t)];
  /* سجل الوفيات والسجل (المرحلة 4): بيصبّوا بالأشخاص نفسهم. المربوط بالشجرة أو بجهة تعامل بيكمّل سطرها، والباقي سطر لحاله */
  const TP0=(S.tree||{}).p||[],TN=new Map(TP0.filter(x=>x.pid).map(x=>[x.pid,x.id])),MT=new Map(TP0.filter(x=>x.mId).map(x=>[x.mId,x.id])),XT=new Map(),own=[];
  const gOf=g=>/^(m|male)$/i.test(s(g))||s(g)===OLD.male?OLD.male:/^(f|female)$/i.test(s(g))||s(g)===OLD.female?OLD.female:'';
  const mOid=id=>MT.get(id)?'life:t:'+MT.get(id):'life:m:'+id,pOid=id=>TN.get(id)?'life:t:'+TN.get(id):'life:p:'+id;
  const born=(v,d,a,y)=>{if(s(d))a?v.doby=s(d).slice(0,4):v.dob=s(d).slice(0,10);else if(+y)v.doby=String(y)};
  const docs=[],paper=(oid,who,type,num)=>{if(s(num))docs.push({oid:oid+':'+type,who,type,tyName:'',cc:'',num:s(num)})};
  const more=(oid,v)=>{const x=XT.get(oid)||XT.set(oid,{}).get(oid);for(const k in v)if(k==='note'){x.note=[x.note,v.note].filter(Boolean).join('\n')}else if(x[k]===undefined)x[k]=v[k]};
  for(const c of (S.reg||[]).filter(x=>x&&typeof x==='object')){const name=s(c.full)||s(c.name);if(!name)continue;
    const oid=c.trId?'life:t:'+c.trId:c.mId?mOid(c.mId):c.pid?pOid(c.pid):'life:r:'+c.id,v={full:name};const g=gOf(c.g);if(g)v.g=g;born(v,c.dob,c.dobA);
    if(s(c.dod)){v.dod=s(c.dod).slice(0,10);v.alive=OLD.no}for(const [a,b] of [['en','nameEn'],['tel','phone'],['email','email'],['nick','nick'],['pob','pob']])if(s(c[b]))v[a]=s(c[b]);
    if(s(c.country)&&c.country!=='Other')v.cty=s(c.country);for(const [a,b] of [['rel','rel'],['tel2','phone2'],['job','job'],['nat','nat'],['addr','city'],['moN','mom'],['burial','burial']])if(s(c[b]))v[a]=s(c[b]);if(OLD.mar[s(c.marital)])v.mar=OLD.mar[s(c.marital)];const memo=[s(c.roles),s(c.note)].filter(Boolean).join('\n');if(memo)v.note=memo;
    if(oid.startsWith('life:r:'))own.push([v,oid,!g]);else more(oid,v);const who={oids:[oid],name};paper('life:r:'+c.id,who,'id',c.idNo);paper('life:r:'+c.id,who,'passport',c.pass)}
  for(const m of (S.mort||[]).filter(x=>x&&typeof x==='object')){if(!s(m.name))continue;const oid=mOid(m.id),v={full:s(m.name),alive:OLD.no};const g=gOf(m.g);if(g)v.g=g;born(v,m.dob,m.dobA,m.yob);
    if(s(m.dod))v.dod=s(m.dod).slice(0,10);for(const [a,b] of [['pob','pob'],['dplace','pod'],['dcause','cause'],['burial','burial'],['obit','link'],['nick','nick'],['job','job'],['moN','mom'],['ord','fno']])if(s(m[b]))v[a]=s(m[b]);
    const memo=[s(m.kin),s(m.spouse),s(m.note)].filter(Boolean).join('\n');if(memo)v.note=memo;
    if(oid.startsWith('life:m:')){const x=XT.get(oid)||{};own.push([{...x,...v,note:[v.note,x.note].filter(Boolean).join('\n')||undefined},oid,!g&&!x.g])}else more(oid,v);paper('life:m:'+m.id,{oids:[oid],name:v.full},'id',m.idNo)}
  const withX=(oid,v)=>{const x=XT.get(oid);if(!x)return v;const out={...x,...v};if(x.note&&v.note&&x.note!==v.note)out.note=v.note+'\n'+x.note;delete out.full;out.full=v.full;return out};
  /* الشجرة: كل فرد بسطر، والروابط برقمه */
  const T=S.tree||{},TP=T.p||[],ids=new Map(TP.map(x=>[x.id,newId()])),tid=new Map(TP.map(x=>[x.id,x]));
  /* الاسم الكامل: بالقديم كان أحياناً ينحفظ اسم الأب بس (الاسم الأول ما كان ينضاف لحاله)، فبنصلّحه */
  const nz=x=>String(x||'').replace(/\s+/g,' ').trim(),full=(x,d=0)=>{const fa=d<3&&tid.get(x.fa),F=fa?full(fa,d+1):'',own=s(x.full),nm=s(x.name);
    if(own&&!(F&&nz(own)===nz(F))&&(!nm||nz(own).startsWith(nz(nm))))return own;return nm?nm+(F?' '+F:''):own};
  for(const x of TP){
    const p=x.pid&&byId.get(x.pid);if(p)used.add(p.id);
    const v={full:full(x),g:x.g==='f'?OLD.female:OLD.male,role:OLD.fam},memo=[s(x.note),s(p?.note)];
    if(x.dob)x.dobA?v.doby=s(x.dob).slice(0,4):v.dob=s(x.dob);
    if(x.dod){v.alive=OLD.no;if(x.dodA)memo.push(OLD.dodAbout+s(x.dod).slice(0,4));else v.dod=s(x.dod)}else if(x.mId)v.alive=OLD.no;
    for(const [a,b] of [['pob','pob'],['burial','burial'],['en','nameEn'],['nick','nick'],['job','job'],['ord','ord'],['cty','country']])if(s(x[b])&&s(x[b])!=='Other')v[a]=s(x[b]);
    if(p){if(s(p.phone))v.tel=s(p.phone);if(s(p.country)&&p.country!=='Other')v.cty=s(p.country);if(s(p.rel))v.rel=s(p.rel)}
    if(tid.get(x.fa))v.fa=full(tid.get(x.fa));if(tid.get(x.mo))v.mo=full(tid.get(x.mo));const m=[...new Set(memo.filter(Boolean))].join('\n');if(m)v.note=m;
    add('people',withX('life:t:'+x.id,v),{fa:ids.get(x.fa),mo:ids.get(x.mo)},{id:ids.get(x.id),tree:true,oid:'life:t:'+x.id,...(s(x.full)&&nz(s(x.full))!==nz(v.full)?{was:s(x.full)}:{})});
  }
  for(const m of T.m||[]){const a=tid.get(m.a),b=tid.get(m.b);if(!a||!b)continue;const [h,w]=a.g==='f'?[b,a]:[a,b];
    add('marriages',{h:full(h),w:full(w),st:m.end?OLD.div:OLD.cur,...(m.end&&m.end!=='1'?{end:s(m.end)}:{}),...(m.date?{date:s(m.date)}:{})},{h:ids.get(h.id),w:ids.get(w.id)})}
  /* جهات التعامل اللي مش بالشجرة: الجنس ما كان مسجّل، فبنسأل */
  for(const p of people){if(used.has(p.id))continue;const r=tagRole(p.tag);
    const v={full:s(p.name),...(r?{role:r}:{}),...(s(p.phone)?{tel:s(p.phone)}:{}),...(s(p.country)&&p.country!=='Other'?{cty:s(p.country)}:{}),...(s(p.note)?{note:s(p.note)}:{}),...(s(p.rel)?{rel:s(p.rel)}:{})};
    add('people',withX('life:p:'+p.id,v),null,{askG:!gOf(XT.get('life:p:'+p.id)?.g),notPerson:OLD.notPerson.includes(s(p.tag)),oid:'life:p:'+p.id})}
  for(const [v,oid,ask] of own)add('people',v,null,{oid,askG:ask});
  for(const d of docs)add('docs',d);
  /* معلمين البناء (Jourish Home) */
  for(const x of S.vendors||[])if(s(x.name))add('people',{full:s(x.name),g:'m',role:OLD.worker,...(s(x.trade)?{trade:s(x.trade)}:{}),...(s(x.phone||x.tel)?{tel:s(x.phone||x.tel)}:{})},null,{oid:'home:vd:'+x.id});
  /* شجرة البنود */
  const tree=S.settings?.catTree;if(Array.isArray(tree))for(const c of tree)for(const it of c.subs||[])add('categories',{cat:strip(c.l),item:s(it),type:c.dir==='in'?OLD.inc:OLD.exp});
  /* الحسابات والحركات (المرحلة 2) */
  moneyRows(S,site,(k,v)=>add(k,v,null));
  /* المذكرات */
  for(const m of S.memo||[]){const text=s(m.text),title=s(m.title)||text.split('\n')[0].slice(0,60);if(!title)continue;add('notes',{title,date:s(m.date).slice(0,10),body:[text,s(m.place)].filter(Boolean).join('\n')})}
  return out;
}
