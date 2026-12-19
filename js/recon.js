/* مطابقة كشف البنك: بترفع الكشف (إكسل أو CSV)، وكل سطر بيتطابق مع حركات الحساب بالمبلغ والتاريخ (± 4 أيام) */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {moneyText,dateText,decimals} from './fields.js';
import {t} from './i18n.js';
import {esc,actions,changes,toast,ask} from './ui.js';
import {OLD} from './templates.js';
import {effect,balances,isShut} from './money.js';
import {read,serial} from './xlsx.js';
import {newId} from './crypto.js';
const S=new Map();
/* رقم من الكشف: «2,100.000-» أو «1,092.378 C» أو «(50)» */
export function num(v){if(typeof v==='number')return v;let s=String(v??'').trim();if(!s)return null;let neg=/-\s*$|^\s*-|^\(.*\)$|\bD[Rr]?\s*$/.test(s);s=s.replace(/[^\d.,]/g,'');if(!s)return null;
  if(/,\d{1,2}$/.test(s)&&!/\./.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');const n=parseFloat(s);return isNaN(n)?null:neg?-n:n}
/* تاريخ من الكشف: رقم إكسل أو 29/01/26 أو 29/01/2026 أو 2026-01-29 */
export function day(v,p1904){if(typeof v==='number')return serial(v,p1904);const s=String(v??'').trim();let m=s.match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return m[0];
  m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);if(!m)return '';const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
/* من صفوف الجدول (كل صف مصفوفة خلايا): بيلاقي سطر العناوين وبيطلّع {date,desc,amt,bal} */
export function rowsOf(T,p1904){
  const X=OLD.bankCols,hit=(c,rx)=>rx.test(String(c??''));let h=-1,C={};
  for(let i=0;i<Math.min(T.length,40)&&h<0;i++){const r=T[i];const d=r.findIndex(c=>hit(c,X.date)&&!hit(c,X.value)),a=r.findIndex(c=>hit(c,X.amt)),dr=r.findIndex(c=>hit(c,X.debit)),cr=r.findIndex(c=>hit(c,X.credit));
    if(d>=0&&(a>=0||dr>=0||cr>=0)){h=i;C={d,a,dr,cr,p:r.findIndex(c=>hit(c,X.desc)),b:r.findIndex(c=>hit(c,X.bal))}}}
  if(h<0)return null;const out=[];let last=null;
  for(const r of T.slice(h+1)){const date=day(r[C.d],p1904);let amt=C.a>=0?num(r[C.a]):null;if(amt===null&&(C.dr>=0||C.cr>=0)){const d=num(r[C.dr]),c=num(r[C.cr]);amt=c?Math.abs(c):d?-Math.abs(d):null}
    const desc=C.p>=0?String(r[C.p]??'').trim():'';
    if(date&&amt){last={date,desc,amt,bal:C.b>=0?num(r[C.b]):null};out.push(last)}else if(last&&desc&&!date&&!amt)last.desc+=' '+desc}
  return out;
}
async function tablesOf(file){
  if(/\.csv$|\.txt$/i.test(file.name)){const txt=await file.text(),sp=txt.includes(';')&&!txt.includes(',')?';':txt.includes('\t')?'\t':',';
    return [{T:txt.split(/\r?\n/).map(l=>{const o=[];let c='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===sp&&!q){o.push(c);c=''}else c+=ch}o.push(c);return o}),p1904:false}]}
  return (await read(file)).map(s=>{const R=[...s.rows.values()],n=Math.max(0,...R.flatMap(o=>Object.keys(o).map(k=>[...k].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0))));return {T:R.map(o=>Array.from({length:n},(_,i)=>{let s='';for(let x=i+1;x>0;x=Math.floor((x-1)/26))s=String.fromCharCode(65+(x-1)%26)+s;return o[s]})),p1904:s.p1904}})}
/* المطابقة: كل سطر بالكشف بيدوّر على حركة بنفس المبلغ بالضبط وأقرب تاريخ (± 4 أيام)، وكل حركة بتنستعمل مرة وحدة */
export function match(aid,rows){
  const a=data.get('acct',aid),k=10**decimals(a.coin),from=rows.reduce((m,r)=>r.date<m?r.date:m,'9999'),to=rows.reduce((m,r)=>r.date>m?r.date:m,''),dd=(x,y)=>Math.abs(Date.parse(x)-Date.parse(y))/864e5;
  const M=data.list('tx').filter(x=>!x._del).flatMap(x=>effect(x).filter(e=>e[0]===aid).map(e=>({x,n:e[1]}))).filter(m=>dd(m.x.date,from)<=4||(m.x.date>=from&&m.x.date<=to)||dd(m.x.date,to)<=4),used=new Set(),ok=[],miss=[];
  for(const r of rows){const n=Math.round(r.amt*k);let best=null;for(const m of M)if(!used.has(m)&&m.n===n&&dd(m.x.date,r.date)<=4&&(!best||dd(m.x.date,r.date)<dd(best.x.date,r.date)))best=m;if(best){used.add(best);ok.push({r,m:best})}else miss.push(r)}
  const extra=M.filter(m=>!used.has(m)&&m.x.date>=from&&m.x.date<=to),lastBal=[...rows].reverse().find(r=>r.bal!==null)?.bal;
  return {ok,miss,extra,k,from,to,lastBal,now:(balances().get(aid)||0)/k};
}
const mt=(n,c)=>moneyText({n:Math.round(n*10**decimals(c)),c})+' '+c;
function box(a){
  const s=S.get(a.id);let h=`<section class="panel rc"><h2>🧾 ${t('rcTitle')}</h2><p class="mut">${t('rcNote')}</p><label class="btn">📂 ${t('rcPick')}<input type="file" class="vh" accept=".xlsx,.csv,.txt" data-change="rcFile" data-id="${esc(a.id)}"></label>`;
  if(!s)return h+'</section>';if(s.err)return h+`<p class="info warnbox">${esc(s.err)}</p></section>`;const R=s.res,c=a.coin;
  h+=`<p><b>${esc(s.name)}</b> · ${esc(dateText(R.from))} – ${esc(dateText(R.to))} · ${s.rows.length} ${t('rcLines')}</p><div class="kpis"><div><b>✅ ${R.ok.length}</b><small>${t('rcOk')}</small></div><div><b>⚠️ ${R.miss.length}</b><small>${t('rcMiss')}</small></div><div><b>❓ ${R.extra.length}</b><small>${t('rcExtra')}</small></div>${R.lastBal!=null?`<div><b dir="ltr">${esc(mt(R.lastBal,c))}</b><small>${t('rcBank')} · ${t('rcSite')}: <span dir="ltr">${esc(mt(R.now,c))}</span> ${Math.abs(R.lastBal-R.now)<0.005?'✅':'⚠️'}</small></div>`:''}</div>`;
  if(R.miss.length)h+=`<h3>⚠️ ${t('rcMiss')}</h3><p class="mut">${t('rcMissNote')}</p><ul class="plain cl">${R.miss.map((r,i)=>`<li><span>${esc(dateText(r.date))} · <b dir="ltr">${esc(mt(r.amt,c))}</b> · <small>${esc(r.desc)}</small></span><span class="row"><button class="btn sm" data-act="rcAdd" data-v="${esc(a.id)}:${i}">＋ ${t('rcAdd')}</button></span></li>`).join('')}</ul><p><button class="btn sm" data-act="rcAddAll" data-v="${esc(a.id)}">＋ ${t('rcAddAll')} (${R.miss.length})</button></p>`;
  if(R.extra.length)h+=`<h3>❓ ${t('rcExtra')}</h3><p class="mut">${t('rcExtraNote')}</p><ul class="plain">${R.extra.map(({x,n})=>`<li><a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · <b dir="ltr">${esc(moneyText({n,c}))+' '+c}</b> · <small>${esc(x.memo||'')}</small></li>`).join('')}</ul>`;
  return h+'</section>';
}
const aTop=KINDS.acct.top;
KINDS.acct.top=r=>(aTop?aTop(r):'')+(r.type==='bank'||r.type==='card'||!r.type?box(r):'');
changes.rcFile=async i=>{const id=i.dataset.id,f=i.files[0];i.value='';if(!f)return;
  try{let rows=null;for(const {T,p1904} of await tablesOf(f)){rows=rowsOf(T,p1904);if(rows?.length)break}
    S.set(id,rows?.length?{name:f.name,rows,res:match(id,rows)}:{err:t('rcNoCols')})}catch(e){S.set(id,{err:e.key?t(e.key):t('rcNoCols')})}data.redraw()};
const add=async(id,r)=>{const a=data.get('acct',id),k=10**decimals(a.coin),n=Math.round(Math.abs(r.amt)*k),tx=r.amt>0?{type:'in',to:id}:{type:'out',from:id};
  await data.save('tx',newId(),{...tx,date:r.date,amount:{n,c:a.coin},memo:r.desc+' · '+t('rcFrom')})};
actions.rcAdd=async v=>{const [id,i]=v.split(':'),s=S.get(id),r=s?.res.miss[+i];if(!r)return;if(isShut(r.date))return toast(t('mLocked'));await add(id,r);s.res=match(id,s.rows);toast(t('rcAdded'));data.redraw()};
actions.rcAddAll=async id=>{const s=S.get(id);if(!s||!await ask(t('rcAddAllAsk',{n:s.res.miss.length}),'＋ '+t('rcAddAll'),t('cancel')))return;const shut=s.res.miss.filter(r=>isShut(r.date)).length;for(const r of s.res.miss)if(!isShut(r.date))await add(id,r);s.res=match(id,s.rows);toast(t(shut?'mLocked':'rcAdded'));data.redraw()};
