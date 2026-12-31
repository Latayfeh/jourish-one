/* أنواع الحقول. raw = اللي بالشاشة (وبالمسودة)، وvalue = اللي بينحفظ.
   المبالغ بتنحفظ عدد صحيح من أصغر وحدة {n,c}، فما في كسور بتضيع. */
import {t,pick} from './i18n.js';
import {prefs} from './prefs.js';
import {esc,norm} from './ui.js';
import * as data from './data.js';
import {filesField} from './viewer.js';
import {byCc,ccShort} from './accgrp.js';
import {KINDS,SEEDS,fieldsOf,isOrg,tpOf,TP} from './kinds.js';
export class Bad extends Error{constructor(k,v){super(k);this.vars=v}}
export const west=s=>String(s??'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).replace(/\u066B/g,'.').replace(/\u066C/g,'');
const loc=()=>prefs.lang==='ar'?'ar':'en',names={};
export const dn=(type,c)=>{const k=loc()+type;try{return (names[k]||=new Intl.DisplayNames(loc(),{type})).of(c)||c}catch{return c}};
const front=(L,a)=>[...a,...L.filter(x=>!a.includes(x))];
const REG='AD AE AF AG AI AL AM AO AR AS AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PS PT PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ');
const COUNTRIES=front(REG,['JO','KW','SA','AE','QA','BH','OM','EG','PS','SY','LB','IQ','TR']);
const COINS=front(Intl.supportedValuesOf('currency'),['JOD','KWD','SAR','AED','QAR','BHD','OMR','EGP','USD','EUR','GBP','TRY']);
const flag=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)));
/* علم العملة: أول حرفين من رمزها هم الدولة. عملات بلا دولة (X..) بلا علم */
export const coinFlag=c=>!/^[A-Z]{3}$/.test(c||'')||c[0]==='X'?'':flag({ILS:'PS',ANG:'CW'}[c]||c.slice(0,2));
export const decimals=c=>new Intl.NumberFormat('en',{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits;
export function parseMoney(a,c){
  const s=west(a).replace(/[,\s]/g,'');if(!s)return null;
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s))throw new Bad('badNumber');
  if(!c)throw new Bad('needCur');
  const d=decimals(c),[i,f='']=s.replace('-','').split('.');if(f.replace(/0+$/,'').length>d)throw new Bad('badDecimals',{n:d});
  const n=Number((i||'0')+f.slice(0,d).padEnd(d,'0'));if(!Number.isSafeInteger(n))throw new Bad('badNumber');
  return {n:s[0]==='-'?-n:n,c};
}
export const moneyText=v=>{const d=decimals(v.c),s=String(Math.abs(v.n)).padStart(d+1,'0'),i=d?s.slice(0,-d):s;return (v.n<0?'-':'')+i.replace(/\B(?=(\d{3})+$)/g,',')+(d?'.'+s.slice(-d):'')};
export const dateText=v=>{const [y,m,d]=v.split('-');return `${d}/${m}/${y}`};
/* القوائم (بنود، وسوم…): سجلات من نوع list */
export const itemName=r=>r?.code?dn(r.list==='coin'?'currency':'region',r.code):r?(prefs.lang==='en'?r.en||r.ar:r.ar||r.en)||'?':'?';
const SEED=new Map(SEEDS.map(s=>[s.id,s]));
export const item=id=>{const r=data.get('list',id),s=SEED.get(id);return s?{...s,...r}:r};
export function items(list,arc=false){
  const L=data.list('list').filter(r=>r.list===list).map(r=>({...SEED.get(r.id),...r})),own=new Set(L.map(r=>r.id)),w=new Set(L.flatMap(r=>[r.ar,r.en]).filter(Boolean).map(norm));
  for(const s of SEEDS)if(s.list===list&&!own.has(s.id)&&!data.get('list',s.id)&&!w.has(norm(s.ar))&&!w.has(norm(s.en)))L.push(s);
  return L.filter(r=>!!r._arc===arc).sort((a,b)=>(a.o??999)-(b.o??999)||(a.code&&b.code?0:itemName(a).localeCompare(itemName(b))));
}
const enabled=(k,all)=>front(all,items(k).map(r=>r.code));
export const allCodes=k=>(k==='country'?COUNTRIES:COINS).map(v=>({v,l:dn(k==='country'?'region':'currency',v)}));
export const peopleSub=r=>[r.code&&'#'+r.code,r.nick,r.dob?r.dob.slice(0,4):r.doby].filter(Boolean).join(' · ');
/* اسم السجل للعرض، بأي نوع */
export function titleOf(k,r){
  const K=KINDS[k];if(!r)return '?';if(K.pair)return K.pair.map(f=>titleOf('person',data.get('person',r[f]))).join(' 💍 ');
  if(K.name)return K.name(r);
  return String((K.titleEn&&prefs.lang==='en'&&r[K.titleEn])||showField(fieldsOf(k)[K.title],r[K.title]));
}
export function options(f,q=''){
  const w=norm(q);let L;
  if(f.t==='person')L=data.list('person').filter(r=>!r._arc&&r.id!==f.not&&(!f.g||!isOrg(r)&&(!r.g||r.g===f.g))).map(r=>({v:r.id,tp:tpOf(r),l:titleOf('person',r),d:peopleSub(r),s:[r.name,r.nick,r.aka,r.full,r.en,r.phone,r.code].join(' ')})).sort((a,b)=>a.l.localeCompare(b.l));
  else if(f.t==='country')L=enabled('country',COUNTRIES).map(c=>({v:c,l:dn('region',c),i:flag(c),s:c}));
  else if(f.t==='rec'&&f.of==='tx'){const U=f.free?new Set([...data.list('vbill'),...data.list('cost').filter(c=>c.who)].filter(r=>!r._del).map(r=>r.tx)):new Set();L=data.list('tx').filter(r=>!r._arc&&!U.has(r.id)).sort((a,b)=>String(b.date||'').localeCompare(a.date||'')).map(r=>({v:r.id,l:txLine(r),s:[r.date,r.memo,r.chq,r.amount&&String(r.amount.n/10**decimals(r.amount.c))].join(' ')}))}
  else if(f.t==='rec')L=data.list(f.of).filter(r=>!r._arc).map(r=>({v:r.id,l:titleOf(f.of,r),s:titleOf(f.of,r)})).sort((a,b)=>a.l.localeCompare(b.l));
  else if(f.t==='acct')L=data.list('acct').filter(r=>!r._arc&&(!f.only||f.only(r))).map(r=>({v:r.id,l:titleOf('acct',r),d:[r.main&&r.by&&titleOf('person',data.get('person',r.by)),r.bank,r.coin].filter(Boolean).join(' · '),s:[r.name,r.bank,r.bankEn,r.no,r.code,r.coin,r.main&&r.by?titleOf('person',data.get('person',r.by)):''].join(' ')})).sort((a,b)=>a.l.localeCompare(b.l));
  else if(f.t==='coin')L=enabled('coin',COINS).map(c=>({v:c,l:c,i:coinFlag(c),d:dn('currency',c),s:c}));
  else L=items(f.list).map(r=>({v:r.id,l:itemName(r),s:(r.ar||'')+' '+(r.en||'')}));
  if(f.t==='acct'&&!w){L.sort((a,b)=>byCc(a.v,b.v)||a.l.localeCompare(b.l));for(const o of L){o.g=ccShort(data.get('acct',o.v)?.country);o.cc=1}}
  const hit=L.filter(o=>!w||norm(o.l+' '+(o.d||'')+' '+o.s).includes(w));
  if(w)hit.sort((a,b)=>norm(b.l).startsWith(w)-norm(a.l).startsWith(w));
  /* الأشخاص لحالهم والجهات لحالهم. مع بحث: قسم أقرب نتيجة أول */
  if(f.t==='person'){const O=w?[...new Set(hit.map(o=>o.tp))]:Object.keys(TP);if(hit.some(o=>o.tp!=='p')){for(const o of hit){o.g=pick(TP[o.tp][2]);if(o.tp!=='p')o.i=TP[o.tp][0]}hit.sort((a,b)=>O.indexOf(a.tp)-O.indexOf(b.tp))}}
  return hit;
}
/* مربع ملوّن لحالة السجل (stc بتعريف النوع): أسود للوفاة، أحمر للطلاق */
export const stBox=(k,r)=>{const s=KINDS[k].stc,v=s&&r[s.f];return v?`<span class="stx ${s[v]||''}">${esc(labelOf({t:'select',k,f:s.f},v))}</span>`:''};
/* سطر الدفعة كامل: التاريخ والرقم والمبلغ والبيان */
export const txLine=r=>[r.date&&dateText(r.date),r.nn,titleOf('tx',r)].filter(Boolean).join(' · ');
export const labelOf=(f,v)=>!v?'':f.t==='country'?dn('region',v):f.t==='coin'?v:f.t==='person'?titleOf('person',data.get('person',v)):f.t==='acct'?titleOf('acct',data.get('acct',v)):f.t==='rec'?f.of==='tx'&&data.get('tx',v)?txLine(data.get('tx',v)):titleOf(f.of,data.get(f.of,v)):f.t==='flags'?(fieldsOf('person').roles.o.filter(o=>v.includes(o[0])).map(o=>pick(o[1])).join(t('comma'))):f.t==='select'?pick(fieldsOf(f.k)[f.f].o.find(o=>o[0]===v)?.[1]||['?','?']):itemName(item(v));
export const canAdd=f=>f.t==='pick'||f.t==='tags'||f.t==='person';
export async function addItem(list,name,id){const x=west(name).trim().replace(/\s+/g,' ');await data.save('list',id,{list,[/[\u0600-\u06FF]/.test(x)?'ar':'en']:x});return id}

const inp=(id,f,v,a='')=>`<input id="${id}" value="${esc(v)}" ${a}>`,id0=x=>x;
const combo=(id,f,v)=>`<div class="combo"><input id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}_l" aria-autocomplete="list" autocomplete="off" spellcheck="false" value="${esc(labelOf(f,v))}" placeholder="${esc(t(canAdd(f)?'pickOrAdd':'pickSearch'))}"><ul id="${id}_l" role="listbox" hidden></ul></div>`;
const text={raw:v=>v??'',value:r=>west(r).trim(),show:id0};
export const TYPES={
  files:{raw:v=>(v||[]).map(x=>({...x})),html:filesField,value:r=>r.length?r.map(x=>({...x,n:west(x.n).trim()})):'',show:v=>t('nFiles',{n:v.length})+(v.some(x=>x.n)?': '+v.filter(x=>x.n).map(x=>x.n).join(t('comma')):'')},
  text:{...text,html:(id,f,v)=>inp(id,f,v,'autocomplete="off" dir="auto"'+(f.opts?` class="hop" placeholder="${esc(t('pickOrAdd'))}"`:''))},
  long:{...text,html:(id,f,v)=>`<textarea id="${id}" rows="3" dir="auto">${esc(v)}</textarea>`},
  email:{...text,html:(id,f,v)=>inp(id,f,v,'type="email" dir="ltr" autocomplete="off" inputmode="email"'),value:r=>{const s=r.trim();if(s&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s))throw new Bad('badEmail');return s}},
  phone:{...text,html:(id,f,v)=>inp(id,f,v,'type="tel" dir="ltr" autocomplete="off" placeholder="+962…"'),value:r=>{const s=west(r).replace(/[\s()\-.]/g,'').replace(/^00/,'+');if(s&&!/^\+?\d{6,15}$/.test(s))throw new Bad('badPhone');return s}},
  number:{raw:v=>v==null||v===''?'':String(v),html:(id,f,v)=>inp(id,f,v,'inputmode="decimal" dir="ltr" autocomplete="off"'),value:r=>{const s=west(r).replace(/[,\s]/g,'');if(!s)return '';if(!/^-?\d+(\.\d+)?$/.test(s))throw new Bad('badNumber');return Number(s)},show:v=>v.toLocaleString('en',{maximumFractionDigits:6})},
  money:{raw:v=>v?{a:moneyText(v),c:v.c}:{a:'',c:data.lastCoin()},html:(id,f,v)=>`<div class="money">${inp(id,f,v.a,'inputmode="decimal" dir="ltr" autocomplete="off"')}${combo(id+'_c',{t:'coin'},v.c)}</div>`,value:r=>parseMoney(r.a,r.c)??'',show:v=>moneyText(v)+' '+v.c},
  date:{raw:v=>v??'',html:(id,f,v)=>inp(id,f,v,'type="date" min="1900-01-01" max="2099-12-31" min="1800-01-01" max="2200-12-31"'),value:r=>r,show:dateText},
  time:{raw:v=>v??'',html:(id,f,v)=>inp(id,f,v,'type="time"'),value:r=>r,show:id0},
  yes:{raw:v=>!!v,html:(id,f,v)=>`<button type="button" class="sw" id="${id}" role="switch" aria-checked="${v}" aria-labelledby="${id}_n"><span></span></button>`,value:id0,show:v=>t(v?'yes':'no')},
  select:{raw:v=>v??'',html:(id,f,v)=>`<div class="seg" id="${id}" role="group" aria-labelledby="${id}_n">${f.o.filter(o=>!o[2]||o[0]===v).map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${k===v}">${esc(pick(n))}</button>`).join('')}</div>`,value:id0,show:(v,f)=>pick(f.o.find(o=>o[0]===v)?.[1]||['?','?'])},
  pick:{raw:v=>v??'',html:combo,value:id0,show:(v,f)=>labelOf(f,v)},
  person:{raw:v=>v??'',html:combo,value:id0,show:(v,f)=>labelOf(f,v)},
  flags:{raw:v=>[...(v||[])],html:(id,f,v)=>`<div class="seg" id="${id}" role="group" aria-labelledby="${id}_n">${f.o.filter(o=>!o[2]||v.includes(o[0])).map(([k,n])=>`<button type="button" data-flag="${k}" aria-pressed="${v.includes(k)}">${esc(pick(n))}</button>`).join('')}</div>`,value:(r,f)=>r.length?(K=>[...K.filter(k=>r.includes(k)),...r.filter(k=>!K.includes(k))])(f.o.map(o=>o[0])):'',show:(v,f)=>f.o.filter(o=>v.includes(o[0])).map(o=>pick(o[1])).join(t('comma'))},
  int:{raw:v=>v==null||v===''?'':String(v),html:(id,f,v)=>inp(id,f,v,'inputmode="numeric" dir="ltr" autocomplete="off"'),value:r=>{const s=west(r).trim();if(!s)return '';if(!/^\d{1,6}$/.test(s))throw new Bad('badNumber');return Number(s)},show:String},
  year:{raw:v=>v?String(v):'',html:(id,f,v)=>inp(id,f,v,'inputmode="numeric" dir="ltr" autocomplete="off" maxlength="4" placeholder="1950"'),value:r=>{const s=west(r).trim();if(!s)return '';if(!/^(1[6-9]|20|21)\d\d$/.test(s)||+s>new Date().getFullYear())throw new Bad('badYear');return Number(s)},show:String},
  url:{...text,html:(id,f,v)=>inp(id,f,v,'type="url" dir="ltr" autocomplete="off" inputmode="url" placeholder="https://"'),value:r=>{let s=r.trim();if(!s)return '';if(!/^[a-z]+:/i.test(s))s='https://'+s;try{const u=new URL(s);if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))throw 0;return u.href}catch{throw new Bad('badUrl')}}},
  acct:{raw:v=>v??'',html:combo,value:id0,show:(v,f)=>labelOf(f,v)},
  rec:{raw:v=>v??'',html:combo,value:id0,show:(v,f)=>labelOf(f,v)},
  coin:{raw:v=>v??'',html:combo,value:id0,show:v=>v},
  country:{raw:v=>v??'',html:combo,value:id0,show:(v,f)=>flag(v)+' '+labelOf(f,v)},
  tags:{raw:v=>[...(v||[])],html:(id,f,v)=>`<div class="tags" id="${id}_t">${chips(id,f,v)}</div>${combo(id,{...f,t:'tags'},'')}`,value:r=>r.length?[...r].sort():'',show:(v,f)=>v.map(x=>itemName(item(x))).join(t('comma'))}
};
export const chips=(id,f,v)=>v.map(x=>`<span class="tag">${esc(itemName(item(x)))}<button type="button" data-untag="${esc(x)}" aria-label="${esc(t('untag',{x:itemName(item(x))}))}">✕</button></span>`).join('');
export const isEmpty=v=>v==null||v===''||v===false||(Array.isArray(v)&&!v.length);
export const showField=(f,v)=>{if(isEmpty(v))return '—';try{return TYPES[f.t].show(v,f)}catch{return '?'}};
