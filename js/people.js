/* الأشخاص: الروابط العائلية، والصورة، وبطاقة الشخص. كل شخص سجل واحد، والأب والأم والزوج روابط. */
import * as data from './data.js';
import {titleOf,dateText,labelOf,stBox} from './fields.js';
import {today,KINDS,isOrg,tpOf,TP} from './kinds.js';
import {t,pick} from './i18n.js';
import {esc} from './ui.js';
import {WORDS} from './templates.js';
const P=id=>id?data.get('person',id):null,live=r=>r&&!r._del;
export const HOME='#/people/all';
const byAge=(a,b)=>(a.ord||99)-(b.ord||99)||(a.dob||String(a.doby||9999)).localeCompare(b.dob||String(b.doby||9999));
export const children=id=>data.list('person').filter(r=>r.fa===id||r.mo===id).sort(byAge);
export const siblings=r=>data.list('person').filter(x=>x.id!==r.id&&((r.fa&&x.fa===r.fa)||(r.mo&&x.mo===r.mo))).sort(byAge);
export const marriages=id=>data.list('marriage').filter(m=>m.h===id||m.w===id).sort((a,b)=>(a.st==='cur'?0:1)-(b.st==='cur'?0:1)||(b.date||'').localeCompare(a.date||''));
/* هل a من أجداد b (أو هو نفسه)؟ */
export function isAncestor(a,b){const seen=new Set(),Q=[b];while(Q.length){const x=Q.pop();if(x===a)return true;if(!x||seen.has(x))continue;seen.add(x);const r=P(x);if(r)Q.push(r.fa,r.mo)}return false}
export function age(r){
  const dead=(r.roles||[]).includes('dead');if(dead&&!r.dod)return null;const e=dead?r.dod:today();
  if(r.dob){const [y,m,d]=r.dob.split('-').map(Number),[Y,M,D]=e.split('-').map(Number),n=Y-y-(M<m||(M===m&&D<d)?1:0);return n>=0?{n}:null}
  return r.doby&&+e.slice(0,4)>=r.doby?{n:+e.slice(0,4)-r.doby,about:true}:null;
}
export const ageText=r=>{const a=age(r);return a?t(a.about?'ageAbout':'ageN',{n:a.n}):''};
export const isDead=r=>(r?.roles||[]).includes('dead');
/* البوكس الأسود: متوفي + التاريخ إذا معروف (أو السنة التقريبية من الاستيراد) */
export const deadBox=r=>{if(!isDead(r))return '';const m=String(r.memo||''),i=m.indexOf(WORDS.dodAbout),y=r.dod?dateText(r.dod):i<0?'':t('deadAb',{y:m.slice(i+WORDS.dodAbout.length).slice(0,4)});return `<span class="stx blk ddb">${t(r.g==='f'?'dead2':'dead1')}${y?` · <bdi dir="${r.dod?'ltr':'auto'}">${esc(y)}</bdi>`:''}</span>`};
export const face=(r,cls='')=>{const p=r?.photo?.[0],n=r?titleOf('person',r):'?',u=p&&data.files()?.urls.get(p.i+'.t')?.now;return `<span class="av pv ${cls}" aria-hidden="true">${p?`<img alt="" class="r${p.r||0}" data-th="${esc(p.i)}" data-g="${esc(p.g)}" ${u?`src="${u}"`:''}>`:esc([...n][0]||'?')}</span>`};
/* شارة لغير الأشخاص: جهة، خدمة، أمانة */
export const tyBox=r=>{const x=tpOf(r);const c=x==='org'&&r.tp&&!TP[r.tp]&&KINDS.person.sections[0].f.tp.o.find(o=>o[0]===r.tp);return x==='p'?'':`<span class="tyb t-${x}">${c?esc(pick(c[1])):`${TP[x][0]} ${esc(pick(TP[x][1]))}`}</span>`};
/* فحص قبل الحفظ: {حقل: رسالة} */
export function check(kind,v,id){
  const e={};
  if(kind==='person'){
    for(const f of ['fa','mo'])if(v[f]&&id&&isAncestor(id,v[f]))e[f]='cycle';
    if(v.fa&&v.fa===v.mo)e.mo='samePerson';
    if(v.dob&&v.dob>today())e.dob='futureDate';
    if((v.roles||[]).includes('dead')&&v.dod){if(v.dod>today())e.dod='futureDate';else if((v.dob&&v.dod<v.dob)||(v.doby&&+v.dod.slice(0,4)<v.doby))e.dod='endBefore'}
  }
  if(kind==='marriage'){
    const H=v.h&&data.get('person',v.h),W=v.w&&data.get('person',v.w);
    if(H&&H.g==='f')e.h='marHisF';if(W&&W.g==='m')e.w='marWisM';if(isOrg(H))e.h='marOrg';if(isOrg(W))e.w='marOrg';
    if(H&&W&&!e.h&&!e.w&&v.st==='cur'){const oth=data.list('marriage').find(m=>m.id!==id&&!m._del&&m.st==='cur'&&m.w===v.w&&m.h!==v.h);if(oth)e.w='marWifeTaken'}
    if(v.h&&v.h===v.w)e.w='samePerson';
    else if(v.st==='cur'&&data.list('marriage').some(m=>m.id!==id&&m.st==='cur'&&m.h===v.h&&m.w===v.w))e.w='marExists';
    if(v.st!=='cur'&&v.date&&v.end&&v.end<v.date)e.end='endBefore';
  }
  return e;
}
/* الحالة الاجتماعية بتتبع سجلات الزواج */
export function marOf(M){const last=M.filter(m=>m.st!=='cur').sort((a,b)=>(b.end||'').localeCompare(a.end||''))[0];return M.some(m=>m.st==='cur')?'m':last?(last.st==='div'?'d':'w'):''}
async function status(id){
  const r=P(id);if(!live(r))return;const s=marOf(marriages(id));
  if(s&&r.mar!==s&&!(isDead(r)&&s==='w'))await data.save('person',id,{mar:s});
}
/* بعد الحفظ. بيرجّع {say: رسالة, go: خطوة ثانية} */
export async function after(kind,id,vals,isNew){
  if(kind==='marriage'){const m=data.get('marriage',id);for(const p of [m.h,m.w])await status(p);return {}}
  if(kind!=='person')return {};
  const r=P(id);let say='';
  if(isDead(r)&&(vals.roles||vals.dod))for(const m of marriages(id).filter(m=>m.st==='cur')){await data.save('marriage',m.id,{st:'dead',...(r.dod?{end:r.dod}:{})});await status(m.h===id?m.w:m.h);say='marEnded'}
  return {say,go:vals.mar==='m'&&r.g&&!marriages(id).length?marryLink(r):'',ask:r.g==='f'?'marAskF':'marAskM'};
}
KINDS.marriage.top=r=>`<div class="prss duob">${[r.h,r.w].map(P).filter(Boolean).map(x=>person(x,t(x.id===r.h?'hus':'wif'))).join('')}</div>`;
const marryLink=r=>`#/people/marriages/new/${r.g==='f'?'w':'h'}:${r.id}`;
const childLink=r=>{const me=r.g==='f'?'mo':'fa',C=marriages(r.id).filter(m=>m.st==='cur'),o=C.length===1&&(C[0].h===r.id?C[0].w:C[0].h);return `${HOME}/new/${me}:${r.id}${o?`,${me==='fa'?'mo':'fa'}:${o}`:''}`};
const person=(r,sub='',href,tag='')=>`<a class="prs ${isDead(r)?'gone':''}" href="${href||HOME+'/'+esc(r.id)}">${face(r)}<span class="tx"><b>${esc(titleOf('person',r))}</b>${deadBox(r)}${tag}${sub?`<small>${esc(sub)}</small>`:''}</span></a>`;
/* stmt.js بيعبّي هاد (رصيد الشخص بأول البطاقة)، عشان ما نستورده من هون */
export const HOOK={};
/* رأس البطاقة */
export function head(r){
  const tel=(r.phone||'').replace(/[^\d+]/g,''),intl=tel.startsWith('+'),roles=labelOf({t:'flags',list:'role'},r.roles),a=ageText(r);
  return `<section class="panel pcard">${r.photo?.[0]?`<button class="pbtn" data-act="fileView" data-v="person/${esc(r.id)}/photo/0" aria-label="${esc(t('openX',{x:t('photo')}))}">${face(r,'xl')}</button>`:face(r,'xl')}<div class="tx">${r.nick?`<h2><bdi>${esc(r.nick)}</bdi></h2>`:''}<p class="mut">${[roles,a].filter(Boolean).map(esc).join(' · ')}</p>${tyBox(r)}${deadBox(r)}</div>
   ${HOOK.full?.(r)||''}${HOOK.bal?.(r)||''}${HOOK.lg?.(r)||''}
   ${tel?`<div class="row start np"><a class="btn" href="tel:${esc(tel)}">📞 ${t('callIt')}</a>${intl?`<a class="btn" href="https://wa.me/${esc(tel.slice(1))}" target="_blank" rel="noopener noreferrer">💬 ${t('whats')}</a>`:''}</div>`:''}</section>`;
}
/* العائلة + الناقص + المربوط فيه */
export function family(r){
  const fa=P(r.fa),mo=P(r.mo),M=marriages(r.id),K=children(r.id),B=siblings(r),id=esc(r.id),fam=(r.roles||[]).includes('fam');
  const box=(n,L)=>L.length?`<div class="rel"><h3>${t(n)}${L.length>1?` <small>${L.length}</small>`:''}</h3><div class="prss">${L.join('')}</div></div>`:'';
  const miss=[];if(!r.g&&!isOrg(r))miss.push('mG');if(fam){if(!r.dob&&!r.doby)miss.push('mDob');if(!r.fa)miss.push('mFa');if(!r.mo)miss.push('mMo')}if(r.mar==='m'&&!M.length)miss.push('mSpouse');if(isDead(r)&&!r.dod)miss.push('mDod');
  const N=data.list('note').filter(n=>n.person===r.id&&!n._arc).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  return `${miss.length?`<p class="info np">${t('missing')}: ${miss.map(k=>t(k)).join(t('comma'))}</p>`:''}${!fam&&!fa&&!mo&&!M.length&&!K.length?'':`<section class="panel"><h2>👪 ${t('family')}</h2>${box('parents',[fa,mo].filter(Boolean).map(x=>person(x,t(x===fa?'father':'mother'))))}${box('spouses',M.map(m=>{const o=P(m.h===r.id?m.w:m.h);return person(o,[m.date&&dateText(m.date),m.st!=='cur'&&m.end&&dateText(m.end)].filter(Boolean).join(' ← '),`#/people/marriages/${esc(m.id)}`,stBox('marriage',m))}))}${box('children',K.map(x=>person(x,ageText(x))))}${box('sibs',B.map(x=>person(x,ageText(x))))}${fa||mo||M.length||K.length?'':`<p class="mut np">${t('noFamily')}</p>`}
   <div class="row start np"><a class="btn" href="${childLink(r)}">＋ ${t('addChild')}</a>${r.g?`<a class="btn" href="${marryLink(r)}">💍 ${t('addMarriage')}</a>`:''}<a class="btn" href="#/daily/notes/new/person:${id}">📝 ${t('addNote')}</a></div></section>`}
   ${N.length?`<section class="panel"><h2>📝 ${t('hisNotes')}</h2><ul class="links">${N.slice(0,10).map(n=>`<li><a href="#/daily/notes/${esc(n.id)}">${esc(n.title)}</a> <small class="mut">${dateText(n.date)}</small></li>`).join('')}</ul></section>`:''}`;
}
/* الاسم الكامل من أول اسم واسم الأب */
export const fullName=(name,fa)=>{const r=P(fa),n=name.trim();return r&&n&&!/\s/.test(n)?n+' '+r.name:''};

KINDS.person.cols=['phone','roles','dob','cty'];
