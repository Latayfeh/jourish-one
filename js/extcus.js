/* العُهد الخارجية (مصاري مع أمين بيصرف عن العيلة) بالتقارير وبصفحة أمينها. البيانات نفسها بشاشة القديم (S.custx).
   للعلم بس: ما بتدخل بأي رصيد ولا مصروف ولا ثروة. القسمة نفس cxSum بـ lg_core.js، والفحص بيقارنهم */
import * as data from './data.js';
import {S,loadS,save} from './lg_shim.js';
import {lgHas} from './lg.js';
import {held} from './seclock.js';
import {KINDS} from './kinds.js';
import {decimals,moneyText,titleOf,dateText} from './fields.js';
import {prefs} from './prefs.js';
import {esc,norm,changes,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,EXT='#/daily/custody/ext',cur=c=>c.cur||'ILS';
const m=(v,c)=>{const n=Math.round(v*10**decimals(c));return moneyText({n:n||0,c})+' '+c},td=(v,c,k='')=>`<td class="n ${k}" dir="ltr">${v?esc(m(v,c)):''}</td>`;
const tb=(H,L,F='')=>`<div class="tblw"><table class="mt"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${L.join('')}</tbody>${F?`<tfoot>${F}</tfoot>`:''}</table></div>`;
export const extAll=()=>{if(!lgHas('custx')||held('daily','custody'))return [];try{loadS();return S.custx.filter(c=>c&&c.name)}catch{return []}};
/* الأمين: المربوط باليد، وإلا الاسم نفسه بالضبط إذا في واحد بس */
export function whoOfExt(c){const p=c.who&&data.get('person',c.who);if(p&&!p._del)return c.who;const n=norm(c.name),L=data.list('person').filter(p=>!p._del&&norm(p.name||'')===n);return L.length===1?L[0].id:''}
export const extOf=pid=>extAll().filter(c=>whoOfExt(c)===pid);
export const extIds=()=>new Set(extAll().map(whoOfExt).filter(Boolean));
export function extSum(c,to=''){
  const A=(c.rows||[]).filter(r=>!to||r.d<=to),sum=t=>A.filter(r=>r.t===t).reduce((a,r)=>a+r.a,0),W=[...new Set((c.rows||[]).filter(r=>r.t==='in'&&r.who).map(r=>r.who))],sh=c.shares||{},all=W.reduce((a,w)=>a+(+sh[w]||0),0),P=W.map(w=>({w,k:+sh[w]||0,paid:0,share:0}));
  for(const r of A)for(const p of P){if(r.t==='in'){if(r.who===p.w)p.paid+=r.a}else p.share+=!c.splitUntil||r.d<=c.splitUntil||!all?r.a/W.length:r.a*p.k/all}
  const i=sum('in'),o=sum('out');return {i,o,left:i-o,P,all}}
/* نفس صيغة «كشف عهدة» القديم (A.repCx): الحركات، ثم الباقي، ثم جدول الحصص */
function one(c,f,t){
  const k=cur(c),L=(c.rows||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)),s=extSum(c,t),rows=[],n=v=>m(v,k).replace(' '+k,''),d=(v,z)=>`<td class="n ${v<0?'neg':''}" dir="ltr">${v||z?esc(n(v)):''}</td>`;let b=0;
  for(const r of L){if(t&&r.d>t)continue;const v=r.t==='in'?r.a:-r.a;if(f&&r.d<f){b+=v;continue}if(!rows.length&&f&&b)rows.push(`<tr><td></td><td>${T('رصيد من قبل','Balance before')}</td><td></td><td></td>${d(b,1)}</tr>`);b+=v;
    rows.push(`<tr><td>${esc(dateText(r.d))}</td><td>${esc(r.s||'')}${r.hist?` (${T('سجل','record')})`:''}</td>${d(r.t==='in'?r.a:0)}${d(r.t==='out'?r.a:0)}${d(b,1)}</tr>`)}
  return `<p class="mut">${esc([c.for,k].filter(Boolean).join(' · '))}</p>${tb([T('التاريخ','Date'),T('البيان','Memo'),T('استلام','In'),T('صرف','Out'),T('الرصيد','Balance')],rows)}
  <h3>${T('الباقي','Left')}: <span dir="ltr">${esc(m(s.left,k))}</span></h3>${s.P.length?tb([T('الاسم','Name'),T('دفع','Paid'),T('حصته','Share'),T('إله','Due')],s.P.map(p=>`<tr><td>${esc(p.w)}</td>${d(p.paid,1)}${d(p.share,1)}${d(p.paid-p.share,1)}</tr>`)):''}`}
/* أقسام الكشف بمركز التقارير: عهدة = قسم */
export const extSecs=(pid,R={})=>extOf(pid).map((c,i)=>['cx'+i,'🤝 '+esc(T('عهدة خارجية','External custody')+(c.for?': '+c.for:'')),one(c,R.from||'',R.to||'')]);
/* بلا اختيار شخص: كل العُهد، واللي ما انربطت باسم بتنربط من هون */
export function extList(R={}){const L=extAll();if(!L.length)return `<p>${T('ما في عُهد خارجية.','No external custody.')} <a class="np" href="${EXT}">${T('افتح الصفحة','Open the page')}</a></p>`;
  const P=data.list('person').filter(p=>!p._del&&!p._arc).map(p=>[p.id,titleOf('person',p)]).sort((a,b)=>a[1].localeCompare(b[1],'ar'));
  return tb([T('مع مين','Held by'),T('لشو','For'),T('استلم','Received'),T('صرف','Spent'),T('الباقي معه','Still holds')],L.map(c=>{const s=extSum(c,R.to||''),w=whoOfExt(c),k=cur(c);return `<tr><td>${w?`<button class="btn sm" data-act="openRep" data-v="cxr:${esc(w)}">${esc(titleOf('person',data.get('person',w)))}</button>`:`${esc(c.name)}<label class="fld np"><span>${T('مين هاد بالأشخاص؟','Who is this in People?')}</span><select data-change="cxLink" data-id="${esc(c.id)}"><option value="">—</option>${P.map(([i,n])=>`<option value="${esc(i)}">${esc(n)}</option>`).join('')}</select></label>`}</td><td>${esc(c.for||'')}</td>${td(s.i,k)}${td(s.o,k)}${td(s.left,k,s.left<0?'neg':'')}</tr>`}))}
changes.cxLink=i=>{const c=extAll().find(c=>c.id===i.dataset.id);if(!c||!i.value)return;c.who=i.value;save();toast(T('✓ انربطت العهدة بالاسم','✓ Linked'));data.redraw()};
/* صفحة الشخص */
{const o=KINDS.person.top;KINDS.person.top=r=>{const L=extOf(r.id);return (L.length?`<section class="panel" data-op="1" id="extcus"><h2>🤝 ${T('عهدة خارجية معه','External custody held')}</h2>${L.map(c=>{const s=extSum(c);return `<p>${esc(c.for||'')} · ${s.left<0?T('دافع من جيبه','Paid from own pocket'):T('الباقي معه','Still holds')} <b dir="ltr">${esc(m(Math.abs(s.left),cur(c)))}</b></p>`}).join('')}<p class="np"><button class="btn p" data-act="openRep" data-v="cxr:${esc(r.id)}">📄 ${T('كشف العهدة','Custody statement')}</button> <a class="btn" href="${EXT}">✏️ ${T('الحركات والحصص','Moves & shares')}</a></p></section>`:'')+(o?o(r):'')}}
