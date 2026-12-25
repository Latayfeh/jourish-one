/* توقّع الكتابة: أي خانة نص بشاشات الإدخال بتعرض تحتها اللي انكتب فيها قبل (الأكثر استعمالاً أول).
   الجنسية إلها قائمة جاهزة (opts:'nat') وبتنفتح أول ما تكبس عليها، واللي مش بالقائمة بينكتب عادي.
   ما بتقترح الأرقام الطويلة (هويات، حسابات)، ولا الأسماء اللي ما لازم تتكرر. */
import {fieldsOf,isOrg,tpOf,TP} from './kinds.js';
import * as data from './data.js';
import {titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {esc,norm} from './ui.js';
const NATS='JO|أردني|أردنية|Jordanian;PS|فلسطيني|فلسطينية|Palestinian;AE|إماراتي|إماراتية|Emirati;SA|سعودي|سعودية|Saudi;SY|سوري|سورية|Syrian;LB|لبناني|لبنانية|Lebanese;EG|مصري|مصرية|Egyptian;IQ|عراقي|عراقية|Iraqi;KW|كويتي|كويتية|Kuwaiti;QA|قطري|قطرية|Qatari;BH|بحريني|بحرينية|Bahraini;OM|عُماني|عُمانية|Omani;YE|يمني|يمنية|Yemeni;SD|سوداني|سودانية|Sudanese;LY|ليبي|ليبية|Libyan;TN|تونسي|تونسية|Tunisian;DZ|جزائري|جزائرية|Algerian;MA|مغربي|مغربية|Moroccan;MR|موريتاني|موريتانية|Mauritanian;SO|صومالي|صومالية|Somali;TR|تركي|تركية|Turkish;IN|هندي|هندية|Indian;PK|باكستاني|باكستانية|Pakistani;BD|بنغلادشي|بنغلادشية|Bangladeshi;PH|فلبيني|فلبينية|Filipino;NP|نيبالي|نيبالية|Nepali;LK|سريلانكي|سريلانكية|Sri Lankan;AF|أفغاني|أفغانية|Afghan;IR|إيراني|إيرانية|Iranian;ID|إندونيسي|إندونيسية|Indonesian;MY|ماليزي|ماليزية|Malaysian;CN|صيني|صينية|Chinese;JP|ياباني|يابانية|Japanese;KR|كوري|كورية|Korean;UZ|أوزبكي|أوزبكية|Uzbek;KZ|كازاخستاني|كازاخستانية|Kazakh;RU|روسي|روسية|Russian;UA|أوكراني|أوكرانية|Ukrainian;US|أمريكي|أمريكية|American;CA|كندي|كندية|Canadian;GB|بريطاني|بريطانية|British;DE|ألماني|ألمانية|German;FR|فرنسي|فرنسية|French;IT|إيطالي|إيطالية|Italian;ES|إسباني|إسبانية|Spanish;PT|برتغالي|برتغالية|Portuguese;NL|هولندي|هولندية|Dutch;BE|بلجيكي|بلجيكية|Belgian;CH|سويسري|سويسرية|Swiss;AT|نمساوي|نمساوية|Austrian;SE|سويدي|سويدية|Swedish;NO|نرويجي|نرويجية|Norwegian;DK|دنماركي|دنماركية|Danish;FI|فنلندي|فنلندية|Finnish;PL|بولندي|بولندية|Polish;RO|روماني|رومانية|Romanian;GR|يوناني|يونانية|Greek;CY|قبرصي|قبرصية|Cypriot;AM|أرمني|أرمنية|Armenian;GE|جورجي|جورجية|Georgian;AZ|أذربيجاني|أذربيجانية|Azerbaijani;ET|إثيوبي|إثيوبية|Ethiopian;KE|كيني|كينية|Kenyan;UG|أوغندي|أوغندية|Ugandan;NG|نيجيري|نيجيرية|Nigerian;GH|غاني|غانية|Ghanaian;ZA|جنوب أفريقي|جنوب أفريقية|South African;BR|برازيلي|برازيلية|Brazilian;AR|أرجنتيني|أرجنتينية|Argentinian;MX|مكسيكي|مكسيكية|Mexican;AU|أسترالي|أسترالية|Australian;NZ|نيوزيلندي|نيوزيلندية|New Zealander'.split(';').map(x=>x.split('|'));
const fl=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)));
/* خانات بتتشارك نفس الذاكرة */
const POOL=[['tx.memo','jd.memo'],['person.nat','heir.nat','semp.nat'],['person.job','semp.job'],['acct.bank','dep.bank']];
const live=k=>data.list(k).filter(r=>!r._del);
export function past(key){const M=new Map();for(const x of POOL.find(p=>p.includes(key))||[key]){const [k,f]=x.split('.');for(const r of live(k)){const v=String(r[f]||'').trim();if(!v||v.length>60||/\n/.test(v)||(v.match(/\d/g)||[]).length>4)continue;const n=norm(v),o=M.get(n)||M.set(n,{v,n:0}).get(n);o.n++}}
  return [...M.values()].sort((a,b)=>b.n-a.n)}
function source(i){
  const s=i.dataset.sug;if(s==='people'||s==='fam')return {all:live('person').filter(p=>!p._arc&&(s==='people'||!isOrg(p))).filter(p=>s==='people'||(p.roles||[]).includes('fam')).map(p=>({v:titleOf('person',p),s:[p.nick,p.en].join(' '),ic:isOrg(p)?TP[tpOf(p)][0]:'',o:isOrg(p)?1:0})).sort((a,b)=>a.o-b.o||a.v.localeCompare(b.v)),open:true};
  if(s)return {all:past(s)};
  const box=i.closest('#rec [data-f]');if(!box||!i.matches('input:not([type]),textarea')||i.matches('[role=combobox],[data-ft]'))return null;
  const m=/^#\/([a-z]+\/[a-z]+)/.exec(location.hash),k=m&&kindOf(m[1]);if(!k)return null;const f=box.dataset.f,x=fieldsOf(k)[f];if(!x||!['text','long'].includes(x.t)||x.dup)return null;
  if(x.opts==='bank'){const cc=peek()[x.cc],K=banksIn(cc),kn=new Set(K.map(b=>norm(b.v)));return {all:[...K.map(b=>({v:b.v,s:[...b.coins].join(' '),ic:fl(b.cc||'')||'🏦',d:[...b.coins].join(' · ')})),...past(k+'.'+f).filter(p=>!kn.has(norm(p.v))&&(!cc||live(k).some(r=>r[x.cc]===cc&&norm(r[f])===norm(p.v))))],open:true}}
  if(x.opts!=='nat')return {all:past(k+'.'+f),area:x.t==='long'};
  const g=document.querySelector('[data-f=g] [data-k=f][aria-pressed=true]')?2:1,en=prefs.lang==='en',P=past(k+'.'+f),U=new Map(P.map(p=>[norm(p.v),p.n])),hit=n=>n.slice(1).reduce((a,w)=>a+(U.get(norm(w))||0),0);
  const L=NATS.map((n,i)=>({v:en?n[3]:n[g],s:n.slice(1).join(' '),ic:fl(n[0]),n:hit(n),i})).sort((a,b)=>b.n-a.n||a.i-b.i),known=new Set(NATS.flatMap(n=>n.slice(1)).map(norm));
  return {all:[...L,...P.filter(p=>!known.has(norm(p.v)))],open:true,nat:true};
}
import {GROUPS} from './map.js';
import {banksIn} from './money.js';
import {peek} from './form.js';
const kindOf=p=>{const [g,s]=p.split('/');return GROUPS.find(x=>x.id===g)?.items.find(x=>x.id===s)?.kind};
let I=null,S=null,ul=null,L=[],cur=-1;
export function shut(){ul?.remove();ul=null;cur=-1;I?.removeAttribute('aria-expanded')}
function draw(all){
  if(!I||!S)return;const w=norm(I.value),H=S.all.map(o=>({o,n:norm(o.v)})).filter(x=>all||!w||x.n.includes(w)||x.o.s&&norm(x.o.s).includes(w)).filter(x=>S.open||x.n!==w);
  if(w&&!all)H.sort((a,b)=>b.n.startsWith(w)-a.n.startsWith(w));L=H.slice(0,S.open?80:7).map(x=>x.o);
  if(!L.length||!S.open&&!w&&!all)return shut();
  if(!ul){ul=document.createElement('ul');ul.className='sug';ul.setAttribute('role','listbox');I.after(ul);I.parentElement.classList.add('sugw');I.setAttribute('aria-expanded','true')}
  cur=Math.min(cur,L.length-1);ul.innerHTML=L.map((o,n)=>`<li role="option" data-sg="${n}" aria-selected="${n===cur}">${o.ic?o.ic+' ':''}<bdi>${esc(o.v)}</bdi>${o.d?` <small>${esc(o.d)}</small>`:''}</li>`).join('');
  ul.style.top=I.offsetTop+I.offsetHeight+4+'px';ul.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});
}
function pick(n){const i=I,o=L[n];if(!i||!o)return;shut();i.value=o.v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));shut()}
document.addEventListener('focusin',e=>{if(ul&&!ul.contains(e.target))shut();I=null;S=null;const i=e.target;if(!i.matches?.('input,textarea')||!data.ready())return;S=source(i);if(!S)return;I=i;if(S.open)draw(true)});
/* الجنسية: «اردني» بتصير «أردني» لحالها */
document.addEventListener('focusout',e=>{if(e.target!==I)return;const s=S,i=I;shut();I=null;S=null;if(!s.nat||!i.value.trim())return;const w=norm(i.value),x=NATS.flatMap(n=>n.slice(1)).find(v=>norm(v)===w);if(x&&x!==i.value){i.value=x;i.dispatchEvent(new Event('input',{bubbles:true}))}},true);
document.addEventListener('input',e=>{if(e.target===I&&e.isTrusted!==false||e.target===I&&document.activeElement===I){cur=-1;draw(false)}});
document.addEventListener('pointerdown',e=>{const o=e.target.closest?.('[data-sg]');if(e.target.closest?.('.sug'))e.preventDefault();if(!o&&ul&&e.target!==I&&!e.target.closest?.('.sug'))shut()});
document.addEventListener('click',e=>{const o=e.target.closest?.('[data-sg]');if(o){e.preventDefault();e.stopPropagation();return pick(+o.dataset.sg)}if(e.target===I&&!ul&&S?.open)draw(true)},true);
document.addEventListener('keydown',e=>{if(e.target!==I||e.isComposing)return;
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&(ul||!S.area)){if(!ul)draw(true);if(!ul)return;e.preventDefault();cur=Math.max(0,Math.min(L.length-1,cur+(e.key==='ArrowDown'?1:-1)));return draw(S.open&&!I.value)}
  if(!ul)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return shut()}
  if(e.key==='Enter'&&(cur>=0||S.nat&&I.value.trim()&&L.length&&norm(L[0].v).startsWith(norm(I.value)))){e.preventDefault();e.stopImmediatePropagation();pick(Math.max(0,cur))}},true);
