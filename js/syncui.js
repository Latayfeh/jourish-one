/* الإعدادات ← الربط والنسخ الاحتياطية */
import * as data from './data.js';
import * as dbx from './dbx.js';
import * as V from './vault.js';
import db from './db.js';
import {day} from './sync.js';
import {t,pick} from './i18n.js';
import {when} from './fmt.js';
import {KINDS,fieldsOf} from './kinds.js';
import {valueText} from './records.js';
import {titleOf} from './fields.js';
import {join,paintUp} from './viewer.js';
import {$,esc,toast,ask,actions} from './ui.js';
import {form,Say,val,define,reasons} from './auth.js';
const TXT={local:'stLocal',busy:'stBusy',ok:'stOk',wait:'stWait',offline:'stOffline'};
export const stKey=()=>{const s=data.status();return s==='err'?reasons({kind:data.engine()?.err,message:data.engine()?.err}):TXT[s]};
let bks=[],said='';
const line=()=>{const s=data.status(),E=data.engine();return `<span class="dot s-${s}" aria-hidden="true"></span><b>${t(stKey())}</b>${s==='local'?'':`<span class="mut">${t('lastSync',{x:when(E?.last)})}${data.pending()?' · '+t('pendingN',{n:data.pending()}):''}</span>`}`};
export function paint(){const e=$('#syncStat');if(e)e.innerHTML=line();for(const d of document.querySelectorAll('[data-dot]')){d.className='dot s-'+data.status();d.title=t(stKey())}paintUp()}
/* only = سجل واحد، أو فاضي = الكل */
export function conflictBox(only){
  const C=data.conflicts().map((c,i)=>({...c,i})).filter(c=>!only||c.k===only);if(!C.length)return '';
  return `<section class="panel warn"><h2>${t('confTitle')}</h2><p>${t('confText')}</p>${C.map(c=>{const k=c.k.split('/')[0],F=KINDS[k].sections&&fieldsOf(k),r=F&&data.get(k,c.k.slice(k.length+1));return `<div class="conf"><p>${F?`${KINDS[k].icon} <a href="${KINDS[k].home}/${esc(r.id)}">${esc(titleOf(k,r))}</a> · `:''}${esc(c.f==='_del'?t('fDel'):c.f==='_arc'?t('fArc'):F?.[c.f]?pick(F[c.f].n):c.f==='photo'?t('photo'):c.f)}</p>${c.heads.map((h,j)=>`<button class="btn" data-act="pickOne" data-v="${c.i}:${j}"><b>${esc(valueText(k,c.f,h.v))}</b><small>${esc(data.deviceName(h.d))} · ${when(h.t)}</small></button>`).join('')}${F?.[c.f]?.t==='files'?`<button class="btn p" data-act="joinFiles" data-v="${c.i}">📎 ${t('joinFiles')}</button>`:''}</div>`}).join('')}</section>`;
}
export function syncBody(){
  const E=data.engine(),L=dbx.linked(),dev=data.list('dev').sort((a,b)=>a.name.localeCompare(b.name));
  db.get('bks').then(x=>{const n=(x||[]).sort().reverse();if(n.join()!==bks.join()){bks=n;const e=$('#bks');if(e)e.innerHTML=backups()}});
  return {key:'sync',live:true,html:
    `<section class="panel"><div class="stat" id="syncStat" role="status">${line()}</div><p class="fprog" data-fup></p>${E?.bad.size?`<p class="err">${t('badFiles',{n:E.bad.size})}</p>`:''}${
      !dbx.ready()?`<p class="mut">${t('noKey')}</p>`:
      !L?`<p>${t('linkText')}</p><button class="btn p" data-act="dbxLink">${t('link')}</button>`:
      E?.err==='other'?`<p>${t('otherText')}</p>${form('useRemote',`<div class="f"><label for="ur">${t('wipeLabel',{w:t('wipeWord')})}</label><input id="ur" autocomplete="off"></div>`,'useRemote')}<div class="row"><button class="btn" data-act="dbxUnlink">${t('unlink')}</button></div>`:
      E?.err==='auth'?`<div class="row start"><button class="btn p" data-act="dbxLink">${t('relink')}</button></div>`:
      `<div class="row start"><button class="btn p" data-act="syncNow">${t('syncNow')}</button><button class="btn" data-act="dbxUnlink">${t('unlink')}</button></div>`}</section>`+
    conflictBox()+
    `<p><a href="#/settings/try">🧪 ${t('tryGo')}</a></p>`+
    `<section class="panel"><h2>${t('devices')}</h2><ul class="devs">${dev.map(d=>`<li>${/iPhone|Android/.test(d.name)?'📱':'💻'} ${esc(d.name)} ${d.id===E?.dev?`<small class="mut">${t('thisDev')}</small>`:''}</li>`).join('')}</ul></section>`+
    `<section class="panel"><h2>${t('bkTitle')}</h2><p class="mut">${t('bkText')}</p><div class="row start">${L?`<button class="btn" data-act="bkNow">${t('bkNow')}</button>`:''}<button class="btn" data-act="bkFile">${t('bkFile')}</button></div><p id="bkSay" role="status">${said}</p><ul id="bks" class="devs">${backups()}</ul></section>`};
}
const backups=()=>dbx.linked()?bks.map(d=>`<li><span dir="ltr">${d}</span><button class="btn" data-act="bkCheck" data-v="${d}">${t('bkCheck')}</button></li>`).join(''):'';
const guard=f=>async(v,b)=>{if(b?.disabled)return;if(b)b.disabled=true;try{await f(v,b)}catch(e){toast(t(reasons(e)));console.warn('sync:',e?.message)}finally{if(b)b.disabled=false}};
const say=m=>{said=m;const e=$('#bkSay');if(e)e.textContent=m};
actions.dbxLink=guard(()=>dbx.connect());
actions.syncNow=guard(async()=>{await data.engine()?.sync();toast(t(stKey()))});
actions.dbxUnlink=guard(async()=>{const n=data.pending();if(!await ask(t(n?'unlinkAskN':'unlinkAsk',{n}),t('unlink'),t('cancel')))return;await dbx.unlink();bks=[];location.reload()});
actions.pickOne=guard(async v=>{const [i,j]=v.split(':'),c=data.conflicts()[i];if(c)await data.keepOne(c.k,c.f,c.heads[j].v)});
actions.joinFiles=guard(async i=>{const c=data.conflicts()[i];if(c)await data.keepOne(c.k,c.f,join(c.heads))});
actions.bkNow=guard(async()=>{const E=data.engine();await E.sync();if(E.err)return toast(t(stKey()));await E.backup(true);bks=(await db.get('bks')).sort().reverse();$('#bks').innerHTML=backups();toast(t('bkDone'))});
actions.bkCheck=guard(async d=>{say(t('wait'));try{const r=await data.engine().check(d);say(t('bkOk',{d,n:r.recs}))}catch(e){say(t(e?.kind?reasons(e):'bkBad'))}});
actions.bkFile=guard(async()=>{const u=URL.createObjectURL(new Blob([await data.engine().bundle()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`Jourish-One-${day()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000)});
define('useRemote',async()=>{if(val('ur').trim().toUpperCase()!==t('wipeWord').toUpperCase())throw new Say('wipeWrong','ur');data.stop();await V.useRemote()});
