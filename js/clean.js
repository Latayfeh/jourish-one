/* تنظيف البيانات بعد النقل: أشخاص بلا جنس، وأسماء متشابهة (نفسه ← دمج، غيره ← ما بيرجع يسأل) */
import {KINDS,fieldsOf,isOrg} from './kinds.js';
import * as data from './data.js';
import {titleOf,dateText} from './fields.js';
import {t} from './i18n.js';
import {OLD} from './templates.js';
import {balances} from './money.js';
import {esc,toast,ask,actions,norm} from './ui.js';
const people=()=>data.list('person').filter(r=>!r._del&&!r._arc);
export const noG=()=>people().filter(r=>!r.g&&!isOrg(r));
/* مجموعات نفس الاسم، إلا اللي انقال عنها «غيره» */
/* ما بيكونوا نفس الشخص إذا اختلف الأب أو الميلاد أو الجنس، أو انقال «غيره» */
const dif=(x,y)=>x&&y&&x!==y,yr=r=>r.dob?r.dob.slice(0,4):r.doby?String(r.doby):'';
/* كلمات الاسم بلا فروق الكتابة: «عبد الجليل» = «عبدالجليل»، وأل التعريف والهمزات ما بتفرق */
export const parts=n=>norm(n).replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/(^|\s)(عبد|ابو|ام|بن|ابن)\s+(?=\S)/g,'$1$2').replace(/[ؤئء]/g,'').split(/\s+/).filter(Boolean).map(w=>w.length>4?w.replace(/^ال/,''):w);
/* الأب المسجّل مرتين مش أب مختلف: منقارن اسمه كمان */
const two=id=>{const r=data.get('person',id);return r?parts(r.name||'').slice(0,2).join(' '):id},par=(x,y)=>dif(x,y)&&two(x)!==two(y);
const may=(a,b)=>!par(a.fa,b.fa)&&!par(a.mo,b.mo)&&!dif(a.g,b.g)&&!dif(yr(a),yr(b))&&!(a.notDup||[]).includes(b.id)&&!(b.notDup||[]).includes(a.id);
/* نفس الاسم، أو نفس رقم التلفون، أو لقب واحد هو اسم الثاني */
export function twins(){
  const M=new Map(),N=new Map(),put=(k,r)=>{const L=M.get(k)||M.set(k,[]).get(k);if(!L.includes(r))L.push(r)},P=people();
  for(const r of P){const k=norm(r.name||'');if(k){put(k,r);N.set(k,r)}}
  for(const r of P)for(const x of String(r.aka||'').split(/[,،]/)){const n=norm(x);if(n&&N.has(n)&&N.get(n)!==r)put(n,r)}
  for(const r of P){const n=norm(r.nick||''),f=String(r.phone||'').replace(/\D/g,'').slice(-9);if(n&&N.has(n)&&n!==norm(r.name||''))put(n,r);if(f.length>7)put('#'+f,r)}
  /* أول ثلاث أسماء نفسها (الاسم والأب والجد)، والباقي مكتوب غير */
  for(const r of P){if(isOrg(r))continue;for(const k of new Set([r.name,r.nick].map(n=>parts(n||'')).filter(L=>L.length>2).map(L=>'3:'+L.slice(0,3).join(' '))))put(k,r)}
  const seen=new Set();return [...M.values()].filter(G=>G.length>1).map(G=>G.filter(a=>G.some(b=>a!==b&&may(a,b)))).filter(G=>{const k=G.map(r=>r.id).sort().join();if(G.length<2||seen.has(k))return false;seen.add(k);return true});
}
/* رقم الشخص ← اسم اللي بيشبهه */
export const twinMap=()=>{const M=new Map();for(const G of twins())for(const a of G){const b=G.find(x=>x!==a&&may(a,x));if(b&&!M.has(a.id))M.set(a.id,titleOf('person',b))}return M};
const info=r=>[r.g==='m'?'♂':r.g==='f'?'♀':'',r.dob?dateText(r.dob):r.doby||'',r.fa?t('clFa',{x:titleOf('person',data.get('person',r.fa))}):'',r.phone||'',(r.roles||[]).includes('dead')?'🕊':'',r.oid?.startsWith('life:t:')?'🌳':''].filter(Boolean).join(' · ');
/* الدمج: كل اللي بيأشّر على الثاني بيصير يأشّر على الأول، والفاضي بالأول بيتعبّى من الثاني، والثاني بينحذف */
const srcTo=(m,keep,gone)=>data.list('prop').filter(p=>p.src?.some(s=>s.replace(/!$/,'').slice(2)===gone)).map(p=>['prop',p.id,{src:[...new Set(p.src.map(s=>s.replace(new RegExp('^('+m+'):'+gone+'(!?)$'),(_,k,f)=>k+':'+keep+f)))]}]);
export async function merge(keep,gone){
  const A=data.get('person',keep),B=data.get('person',gone);if(!A||!B||keep===gone)return;const W=[];
  for(const k in KINDS){if(!KINDS[k].sections)continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='person').map(([n])=>n);if(!F.length)continue;
    for(const r of data.list(k)){if(r._del)continue;const p={};for(const f of F)if(r[f]===gone)p[f]=keep;if(Object.keys(p).length)W.push([k,r.id,p])}}
  const fill={};for(const f in fieldsOf('person'))if((A[f]===undefined||A[f]===''||(Array.isArray(A[f])&&!A[f].length))&&B[f]!==undefined&&B[f]!=='')fill[f]=B[f];
  if(B.memo&&A.memo&&B.memo!==A.memo)fill.memo=A.memo+'\n'+B.memo;{const has=norm([A.name,A.nick,A.aka].join(' | ')),X=[B.name,B.nick].filter(x=>x&&!has.includes(norm(x)));if(X.length)fill.aka=[A.aka||fill.aka,...X].filter(Boolean).join('، ')}if(B.roles?.length)fill.roles=[...new Set([...(A.roles||[]),...B.roles])];
  if(B.oid){if(!A.oid)fill.oid=B.oid;fill.oids=[...new Set([...(A.oids||[]),...(B.oids||[]),B.oid])]}
  W.push(...srcTo('p',keep,gone));W.push(['person',keep,fill],['person',gone,{_del:true,mergedInto:keep}]);
  const un=W.map(([k,id,p])=>{const x=data.get(k,id);return [k,id,Object.fromEntries(Object.keys(p).map(f=>[f,x[f]??(f[0]==='_'?false:Array.isArray(p[f])?[]:'')]))]}).reverse();await data.saveAll(W);return un;
}
const accts=()=>data.list('acct').filter(r=>!r._del&&!r._arc);
/* اقتراح ترتيب لكل حساب: النوع، والبنك من أول الاسم، ونوع الحساب */
export function acFix(){
  const X=OLD.acRx,out=[],known=new Map();for(const a of accts())if(a.bank)known.set((a.country||'')+'|'+norm(a.bank),a.bank);
  for(const a of accts()){if(a.type==='cus'||a.type==='wallet')continue;const nm=a.name||'',p={};let type=a.type||'bank';
    if(type==='bank'&&X.card.test(nm))type='card';else if(type==='bank'&&X.cash.test(nm))type='cash';if(type!==(a.type||'bank'))p.type=type;
    if(type==='bank'||type==='card'){
      if(!a.bank||X.bankPre.test(a.bank)){const seg=(a.bank||nm.split(/\s+[–-]\s+/)[0]).replace(X.bankPre,'').trim();if(seg){const b=known.get((a.country||'')+'|'+norm(seg))||seg;if(b!==a.bank)p.bank=b}}
      if(!a.sub){const sub=type==='card'?(X.pre.test(nm)?'prepaid':'credit'):X.save.test(nm)?'save':X.cur.test(nm)?'cur':'';if(sub)p.sub=sub}}
    if(Object.keys(p).length)out.push({a,p})}
  return out;
}
export function acArc(){const B=balances();return accts().filter(a=>Math.abs(B.get(a.id)||0)<0.005||(a.oid?.startsWith('home:')&&a.type==='bank')).map(a=>({a,why:a.oid?.startsWith('home:')&&a.type==='bank'?t('acHome'):t('acZero')}))}
/* حسابات مكررة: نفس الدولة والعملة والاسم بعد شيل «البنك» والشرطات، إلا اللي انقال عنها «غيره» */
const akey=a=>(a.country||'')+'|'+(a.coin||'')+'|'+norm((a.name||'').replace(OLD.acRx.bankPre,'').replace(/[–\-_.]/g,' ').replace(/\s+/g,' ').trim())+(a.type==='card'&&a.no?'|'+String(a.no).replace(/\D/g,'').slice(-4):'');
export function acTwins(){const M=new Map();for(const a of accts()){const k=akey(a);(M.get(k)||M.set(k,[]).get(k)).push(a)}
  return [...M.values()].map(G=>G.filter(a=>G.some(b=>a!==b&&!(a.notDup||[]).includes(b.id)&&!(b.notDup||[]).includes(a.id)))).filter(G=>G.length>1)}
/* دمج حسابين: كل اللي بيأشّر على الثاني بيأشّر على الأول، والرصيد الافتتاحي بينجمع إذا نفس العملة، والثاني بينحذف */
export async function acMerge(keep,gone){
  const A=data.get('acct',keep),B=data.get('acct',gone);if(!A||!B||keep===gone)return;const W=[];
  for(const k in KINDS){if(!KINDS[k].sections)continue;const F=Object.entries(fieldsOf(k)).filter(([,f])=>f.t==='acct'||(f.t==='rec'&&f.of==='acct')).map(([n])=>n);if(!F.length)continue;
    for(const r of data.list(k)){if(r._del)continue;const p={};for(const f of F)if(r[f]===gone)p[f]=keep;if(Object.keys(p).length)W.push([k,r.id,p])}}
  const fill={};for(const f in fieldsOf('acct'))if((A[f]===undefined||A[f]==='')&&B[f]!==undefined&&B[f]!=='')fill[f]=B[f];
  if(B.open?.n&&(!A.open||A.open.c===B.open.c))fill.open={n:(A.open?.n||0)+B.open.n,c:A.open?.c||B.open.c};
  if(B.memo&&A.memo&&B.memo!==A.memo)fill.memo=A.memo+'\n'+B.memo;
  W.push(...srcTo('[am]',keep,gone));W.push(['acct',keep,fill],['acct',gone,{_del:true,mergedInto:keep}]);await data.saveAll(W);
}
const sel=(f,v)=>{const o=(fieldsOf('acct')[f]?.o||[]).find(x=>x[0]===v);return o?(o[1][document.documentElement.lang==='en'?1:0]):v};
const chg=p=>Object.entries(p).map(([f,v])=>`<span class="chip">${esc(sel(f,v))}</span>`).join(' ');
/* حذف من جنب كل بند: نفس حذف القوائم (للمحذوفات مع تراجع، واللي عليه حركات بتنعرض أرشفته) */
const del=(k,r)=>`<button class="btn sm" data-act="rDelL" data-v="${k}/${esc(r.id)}" aria-label="${esc(t('del')+' '+titleOf(k,r))}">🗑 ${t('del')}</button>`;
export function cleanBody(){
  const N=noG(),T=twins(),F=acFix(),D=acTwins(),Z=acArc(),B=balances(),bal=a=>(Math.round((B.get(a.id)||0)*100)/100).toLocaleString('en')+' '+(a.coin||'');
  return {live:true,html:`<section class="panel"><h2>🏦 ${t('acFix')} (${F.length})</h2>${F.length?`<p class="mut">${t('acFixNote')}</p><p><button class="btn sm" data-act="acAll">✓ ${t('acApplyAll')}</button></p><ul class="plain cl">${F.map(({a,p})=>`<li><span><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(titleOf('acct',a))}</a> <small class="mut">← ${chg(p)}</small></span><span class="row"><a class="btn sm" href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️</a><button class="btn sm" data-act="acOne" data-v="${esc(a.id)}">✓ ${t('acApply')}</button>${del('acct',a)}</span></li>`).join('')}</ul>`:`<p>✅ ${t('clNone')}</p>`}</section>
  <section class="panel"><h2>👯 ${t('acTwins')} (${D.length})</h2>${D.length?`<p class="mut">${t('acTwinsNote')}</p>${D.map(G=>`<div class="clg">${G.map((a,i)=>`<div class="row sp"><span><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(titleOf('acct',a))}</a> <small class="mut" dir="auto">${esc(bal(a))}${a.oid?' · '+esc(a.oid.split(':')[0]):''}</small></span><span class="row"><a class="btn sm" href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️</a>${i?`<button class="btn sm" data-act="acSame" data-v="${esc(G[0].id)}:${esc(a.id)}">🔗 ${t('clSame')}</button><button class="btn sm" data-act="acDiff" data-v="${esc(G[0].id)}:${esc(a.id)}">↔ ${t('clDiff')}</button>`:`<small class="mut">${t('clKeep')}</small>`}${del('acct',a)}</span></div>`).join('')}</div>`).join('')}`:`<p>✅ ${t('clNone')}</p>`}</section>
  <section class="panel"><h2>🗄️ ${t('acArc')} (${Z.length})</h2>${Z.length?`<p class="mut">${t('acArcNote')}</p><p><button class="btn sm" data-act="acArcAll">🗄️ ${t('acArcAll')}</button></p><ul class="plain cl">${Z.map(({a,why})=>`<li><span><a href="${KINDS.acct.home}/${esc(a.id)}">${esc(titleOf('acct',a))}</a> <small class="mut" dir="auto">${esc(bal(a))} · ${esc(why)}</small></span><span class="row"><a class="btn sm" href="${KINDS.acct.home}/${esc(a.id)}/edit">✏️</a><button class="btn sm" data-act="acArc1" data-v="${esc(a.id)}">🗄️ ${t('archive')}</button>${del('acct',a)}</span></li>`).join('')}</ul>`:`<p>✅ ${t('clNone')}</p>`}</section>
  <section class="panel"><h2>⚧ ${t('clNoG')} (${N.length})</h2>${N.length?`<p class="mut">${t('clNoGNote')}</p><ul class="plain cl">${N.slice(0,60).map(r=>`<li><span><a href="${KINDS.person.home}/${esc(r.id)}">${esc(titleOf('person',r))}</a> <small class="mut">${esc(info(r))}</small></span><span class="row"><button class="btn sm" data-act="clG" data-v="${esc(r.id)}:m">♂ ${t('clM')}</button><button class="btn sm" data-act="clG" data-v="${esc(r.id)}:f">♀ ${t('clF')}</button><button class="btn sm" data-act="clOrg" data-v="${esc(r.id)}">🏢 ${t('clOrg')}</button>${del('person',r)}</span></li>`).join('')}</ul>`:`<p>✅ ${t('clNone')}</p>`}</section>
  <section class="panel"><h2>👥 ${t('clTwins')} (${T.length})</h2>${T.length?`<p class="mut">${t('clTwinsNote')}</p>${T.slice(0,40).map(G=>`<div class="clg">${G.map((r,i)=>`<div class="row sp"><span><a href="${KINDS.person.home}/${esc(r.id)}">${esc(titleOf('person',r))}</a> <small class="mut">${esc(info(r))}</small></span><span class="row">${i?`<button class="btn sm" data-act="clSame" data-v="${esc(G[0].id)}:${esc(r.id)}">🔗 ${t('clSame')}</button><button class="btn sm" data-act="clDiff" data-v="${esc(G[0].id)}:${esc(r.id)}">↔ ${t('clDiff')}</button>`:`<small class="mut">${t('clKeep')}</small>`}${del('person',r)}</span></div>`).join('')}</div>`).join('')}`:`<p>✅ ${t('clNone')}</p>`}</section>`};
}
actions.clG=async v=>{const [id,g]=v.split(':');await data.save('person',id,{g});data.redraw()};
actions.clOrg=async v=>{await data.save('person',v,{org:true,tp:'org'});data.redraw()};
actions.clDiff=async v=>{const [a,b]=v.split(':'),A=data.get('person',a),B=data.get('person',b);await data.saveAll([['person',a,{notDup:[...new Set([...(A.notDup||[]),b])]}],['person',b,{notDup:[...new Set([...(B.notDup||[]),a])]}]]);data.redraw()};
actions.clSame=async v=>{const [a,b]=v.split(':');if(!await ask(t('clSameAsk',{a:titleOf('person',data.get('person',a)),b:titleOf('person',data.get('person',b))}),'🔗 '+t('clSame'),t('cancel')))return;await merge(a,b);toast(t('clMerged'));data.redraw()};
actions.acOne=async v=>{const x=acFix().find(y=>y.a.id===v);if(x){await data.save('acct',v,x.p);toast(t('acDone'))}data.redraw()};
actions.acAll=async()=>{const F=acFix();if(F.length)await data.saveAll(F.map(({a,p})=>['acct',a.id,p]));toast(t('acDone'));data.redraw()};
actions.acArc1=async v=>{await data.save('acct',v,{_arc:true});data.redraw()};
actions.acArcAll=async()=>{const Z=acArc();if(!Z.length||!await ask(t('acArcAll')+' ('+Z.length+')','🗄️ '+t('acArcAll'),t('cancel')))return;await data.saveAll(Z.map(({a})=>['acct',a.id,{_arc:true}]));toast(t('acDone'));data.redraw()};
actions.acDiff=async v=>{const [a,b]=v.split(':'),A=data.get('acct',a),B=data.get('acct',b);await data.saveAll([['acct',a,{notDup:[...new Set([...(A.notDup||[]),b])]}],['acct',b,{notDup:[...new Set([...(B.notDup||[]),a])]}]]);data.redraw()};
actions.acSame=async v=>{const [a,b]=v.split(':');if(!await ask(t('acSameAsk',{a:data.get('acct',a).name,b:data.get('acct',b).name}),'🔗 '+t('clSame'),t('cancel')))return;await acMerge(a,b);toast(t('clMerged'));data.redraw()};
