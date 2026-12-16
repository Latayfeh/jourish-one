/* شاشات الأمان: إنشاء الحساب، الدخول، الاسترجاع، وصفحة «المستخدمين والأمان» */
import * as V from './vault.js';
import {supported} from './passkey.js';
import {cleanRecovery} from './crypto.js';
import {t} from './i18n.js';
import {$,esc,toast,ask,actions,forms} from './ui.js';
export const IDLE=5*60000;
let mode='in',draft=null,quiz=null,uid=null,bio=false,redraw=()=>{},last=Date.now();
const FP='<svg class="fp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.6A9.2 9.2 0 0 1 12 3c2.5 0 4.800 1 6.500 2.600"/><path d="M3.200 10.500C4.700 7.300 8 5.700 12 5.700s7.300 1.600 8.800 4.800"/><path d="M5.200 17.500c.600-1.500.700-2.900.700-4.500A6.100 6.100 0 0 1 12 8.400a6.100 6.100 0 0 1 6.100 6.100c0 1-.050 2-.200 3"/><path d="M8 20c.700-1.900 1-3.900 1-6a3 3 0 0 1 6 0c0 2.500-.300 4.800-1 7"/><path d="M12 14c0 2.600-.400 5-1.200 7.200"/></svg><svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.700"/></svg>';
const G=c=>c.split('-');
const field=(id,label,type='password',auto='current-password',hint='')=>`<div class="f"><label for="${id}">${t(label)}</label><div class="in"><input id="${id}" type="${type}" autocomplete="${auto}" required ${type==='password'?'dir="auto"':''} ${hint?`aria-describedby="${id}_h"`:''}>${type==='password'?`<button type="button" class="ib" data-act="peek" data-v="${id}" aria-pressed="false">${t('peek')}</button>`:''}</div>${hint?`<p class="mut" id="${id}_h">${t(hint)}</p>`:''}</div>`;
const codeField=id=>`<div class="f"><label for="${id}">${t('rkLabel')}</label><input id="${id}" class="mono" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" required></div>`;
const form=(name,body,btn)=>`<form data-form="${name}" novalidate>${body}<p class="err" role="alert"></p><button class="btn p wide">${t(btn)}</button></form>`;
const gate=(icon,title,text,body)=>`<section class="panel gate">${icon?`<i class="gi" aria-hidden="true">${icon}</i>`:''}<h1>${title}</h1>${text?`<p class="mut">${text}</p>`:''}${body}</section>`;
const newPw=()=>field('pw1','pwNew','password','new-password','pwRule')+field('pw2','pwAgain','password','new-password');

function codeScreen(){
  const c=draft.recovery;
  if(!quiz)return gate('🗝️',t('rkTitle'),t('rkText'),`<div class="keycard"><b>Jourish One · ${t('rkLabel')}</b><p>${esc(draft.name)}</p><ol class="code" dir="ltr">${G(c).map(x=>`<li>${x}</li>`).join('')}</ol><p class="pr"><span dir="ltr">${esc(location.host+location.pathname)}</span><br>${t('rkPaper')}</p></div>
    <p class="info">${t('rkWarn')}</p><div class="row"><button class="btn" data-act="rkPrint">${t('print')}</button><button class="btn p" data-act="rkNext">${t('rkSaved')}</button></div>`);
  return gate('✍️',t('rkCheckTitle'),t('rkCheckText'),form('rkConfirm',quiz.map((n,i)=>`<div class="f"><label for="q${i}">${t('rkPart',{n:n+1})}</label><input id="q${i}" class="mono" dir="ltr" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" required></div>`).join(''),'rkConfirm')+`<button class="lk" data-act="rkBack">${t('rkShowAgain')}</button>`);
}
/* الشاشة اللي قبل الدخول */
export function gatePage(){
  if(draft)return {key:quiz?'quiz':'code',title:t('rkLabel'),html:codeScreen()};
  if(!V.exists())return {key:'setup',title:t('setupTitle'),html:gate('🔐',t('setupTitle'),t('setupText'),`<p class="info">${t('setupOne')}</p>`+form('setup',field('name','yourName','text','username')+newPw(),'next'))};
  const U=V.users();if(!U.some(u=>u.id===uid))uid=U[0].id;
  if(mode==='forgot')return {key:'forgot',title:t('forgot'),html:gate('🗝️',t('forgot'),t('forgotText'),form('recover',codeField('rk')+newPw(),'next')+`<button class="lk" data-act="gateMode" data-v="in">${t('backToLogin')}</button>
    <details><summary>${t('lostBoth')}</summary><p>${t('lostBothText')}</p>${form('wipe',`<div class="f"><label for="wp">${t('wipeLabel',{w:t('wipeWord')})}</label><input id="wp" autocomplete="off" required></div>`,'wipeBtn')}</details>`)};
  const me=U.find(u=>u.id===uid),fast=V.bioFor(uid),pw=form('login',`<input class="vh" tabindex="-1" aria-hidden="true" readonly autocomplete="username" value="${esc(me.name)}">`+field('pw','password'),'login')+`<button class="lk" data-act="gateMode" data-v="forgot">${t('forgot')}</button>`;
  return {key:'in',title:t('login'),html:gate(fast?'':'🔒',t('hello',{x:esc(me.name)}),'',
    (U.length>1?`<div class="seg">${U.map(u=>`<button data-act="pickUser" data-v="${u.id}" aria-pressed="${u.id===uid}">${esc(u.name)}</button>`).join('')}</div>`:'')+
    (fast?`<button class="bio" id="bioBtn" data-act="bioIn" aria-label="${esc(t('bioIn'))}" aria-describedby="bioSay"><span class="ring">${FP}</span></button><p class="biosay" id="bioSay" role="status">${t('bioIn')}</p><details id="dLogin"><summary>${t('byPassword')}</summary>${pw}</details>`:pw))};
}
/* الإعدادات ← المستخدمين والأمان */
export function securityBody(){
  if(draft)return {key:quiz?'quiz':'code',html:codeScreen()};
  const me=V.me(),k=V.bioFor(me.id),box=(id,icon,title,body)=>`<details class="panel" id="${id}"><summary><i>${icon}</i><b>${title}</b><span class="chev" aria-hidden="true"></span></summary>${body}</details>`;
  return {key:'sec',html:`<section class="panel"><div class="set"><b>${esc(me.name)}</b><span>${t('roleOwner')}</span><span class="sp"></span><button class="btn" data-act="lock">${t('lockNow')}</button></div><p class="mut">${t('autoLock')}</p></section>`+
    box('dBio',`<span class="fpi ${k?'on':''}">${FP}</span>`,t(k?'bioOn':'bioTitle'),k?`<p>${t(k==='prf'?'bioStrong':'bioSoft')}</p><button class="btn" data-act="bioOff">${t('bioOff')}</button>`:bio?`<p class="mut">${t('bioText')}</p>`+form('bio',field('bpw','password'),'bioEnable'):`<p>${t('bioNone')}</p>`)+
    box('dPw','🔑',t('pwChange'),form('pwChange',field('old','pwOld')+newPw(),'save'))+
    box('dTry','🧪',t('rkTry'),`<p class="mut">${t('rkTryText')}</p>`+form('rkTry',codeField('rt'),'rkTryBtn'))+
    box('dNew','🗝️',t('rkRenew'),`<p class="mut">${t('rkRenewText')}</p>`+form('rkRenew',field('npw','password'),'next'))+
    `<p class="mut">${t('usersLater')}</p>`};
}
/* ---- الأفعال ---- */
class Say extends Error{constructor(m,id){super(m);this.id=id}}
const val=id=>$('#'+id).value;
function two(){
  const a=val('pw1');
  if([...a].length<10||new Set(a).size<5||/^[\d\u0660-\u0669\s]+$/.test(a))throw new Say('pwWeak','pw1');
  if(a!==val('pw2'))throw new Say('pwDiffer','pw2');
  return a;
}
const full=id=>{const c=val(id);if(cleanRecovery(c).length!==24)throw new Say('rkShort',id);return c};
const wrong=(p,id,m)=>p.catch(e=>{throw e instanceof V.Wrong?new Say(m,id):e});
const start=d=>{draft=d;quiz=null;redraw(true)};
const reasons=e=>e instanceof Say?e.message:e?.name==='NotAllowedError'||e?.name==='AbortError'?'bioCancelled':e?.message==='tampered'?'tampered':e?.message==='exists'?'already':'failed';
async function submit(f){
  const b=$('button.btn',f),er=$('.err',f),was=b.textContent;if(b.disabled)return;
  er.textContent='';b.disabled=true;b.textContent=t('wait');
  try{await run[f.dataset.form](f)}
  catch(e){if(f.isConnected){er.textContent=t(reasons(e));if(e.id)$('#'+e.id)?.focus()}if(!(e instanceof Say))console.warn('auth:',e?.name,e?.message)}
  finally{b.disabled=false;b.textContent=was}
}
const run={
  async setup(){const n=val('name').trim();if(!n)throw new Say('nameNeeded','name');start(await V.draftNew(n,two()))},
  async login(){if(!val('pw'))throw new Say('pwNeeded','pw');await wrong(V.unlock(uid,val('pw')),'pw','pwWrong');opened()},
  async recover(){const c=full('rk'),p=two();start(await wrong(V.draftRecover(uid,c,p),'rk','rkWrong'))},
  async rkConfirm(){
    const g=G(draft.recovery),i=quiz.findIndex((n,i)=>cleanRecovery(val('q'+i))!==g[n]);if(i>=0)throw new Say('rkPartWrong','q'+i);
    const inside=V.isOpen();await V.commit(draft);draft=quiz=null;if(inside)redraw(true);else opened();toast(t('rkDone'));
  },
  async wipe(){if(val('wp').trim().toUpperCase()!==t('wipeWord').toUpperCase())throw new Say('wipeWrong','wp');mode='in';await V.wipe();redraw(true)},
  async pwChange(){const o=val('old'),p=two();await wrong(V.changePassword(o,p),'old','pwWrong');redraw(true);toast(t('pwChanged'))},
  async rkTry(){await wrong(V.checkRecovery(V.me().id,full('rt')),'rt','rkWrong');$('#rt').value='';toast(t('rkRight'))},
  async rkRenew(){start(await wrong(V.draftRecovery(val('npw')),'npw','pwWrong'))},
  async bio(){const ok=await wrong(V.enableBio(val('bpw'),()=>ask(t('bioSoftAsk'),t('bioEnable'),t('cancel'))),'bpw','pwWrong');if(!V.isOpen())return;redraw();if(ok)toast(t('bioDone'))}
};
for(const k in run)forms[k]=submit;
function opened(){mode='in';last=Date.now();redraw(true)}
actions.peek=(id,b)=>{const i=$('#'+id),on=i.type==='password';i.type=on?'text':'password';b.setAttribute('aria-pressed',on)};
actions.rkPrint=()=>print();
actions.rkNext=()=>{const a=Math.floor(Math.random()*6),b=(a+1+Math.floor(Math.random()*5))%6;quiz=[a,b].sort();redraw(true)};
actions.rkBack=()=>{quiz=null;redraw(true)};
actions.gateMode=m=>{mode=m;redraw(true)};
actions.pickUser=v=>{uid=v;redraw()};
actions.lock=()=>V.lock();
actions.bioOff=async()=>{await V.disableBio();redraw();toast(t('bioGone'))};
actions.bioIn=async(_,b)=>{
  if(b.dataset.s==='wait'||b.dataset.s==='ok')return;
  const say=(s,k)=>{b.dataset.s=s;const x=$('#bioSay');if(x){x.textContent=t(k);x.classList.toggle('bad',s==='bad')}};
  say('wait','bioWait');
  try{await V.unlockBio(uid)}catch(e){say('bad',reasons(e));console.warn('auth:',e?.name,e?.message);return}
  say('ok','bioOpen');setTimeout(opened,matchMedia('(prefers-reduced-motion: reduce)').matches?0:450);
};
/* ترك الصفحة بنص تجديد المفتاح = إلغاء، والمفتاح القديم بيضل شغّال */
export function leave(){if(V.isOpen())draft=quiz=null}
export const idleCheck=(now=Date.now())=>{if(V.isOpen()&&now-last>=IDLE)V.lock(true)};
export async function startAuth(cb){
  redraw=cb;
  await V.load(()=>{if(!V.isOpen()){draft=quiz=null;if($('#dlg').open)$('#dlg').close()}redraw(true)});
  supported().then(x=>{bio=x;if(V.isOpen())redraw()});
  for(const e of ['pointerdown','keydown','wheel','touchmove'])addEventListener(e,()=>{idleCheck();last=Date.now()},{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)idleCheck()});
  setInterval(()=>idleCheck(),5000);
}
