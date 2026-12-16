/* الإعدادات ← الربط والنسخ الاحتياطية */
import * as data from './data.js';
import * as dbx from './dbx.js';
import * as V from './vault.js';
import db from './db.js';
import {newId} from './crypto.js';
import {day} from './sync.js';
import {t} from './i18n.js';
import {prefs} from './prefs.js';
import {$,esc,toast,ask,actions} from './ui.js';
import {field,form,Say,val,define,reasons} from './auth.js';
export const when=x=>x?new Intl.DateTimeFormat(prefs.lang==='ar'?'ar-JO-u-nu-latn':'en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(x)):'—';
const TXT={local:'stLocal',busy:'stBusy',ok:'stOk',wait:'stWait',offline:'stOffline'};
export const stKey=()=>{const s=data.status();return s==='err'?reasons({kind:data.engine()?.err,message:data.engine()?.err}):TXT[s]};
let bks=[],said='';
const line=()=>{const s=data.status(),E=data.engine();return `<span class="dot s-${s}" aria-hidden="true"></span><b>${t(stKey())}</b>${s==='local'?'':`<span class="mut">${t('lastSync',{x:when(E?.last)})}${E?.pending?' · '+t('pendingN',{n:E.pending}):''}</span>`}`};
export function paint(){const e=$('#syncStat');if(e)e.innerHTML=line();for(const d of document.querySelectorAll('[data-dot]')){d.className='dot s-'+data.status();d.title=t(stKey())}}
const show=v=>v===true?t('yes'):v===false||v===''||v==null?t('empty'):String(v).startsWith('data:')?t('photo'):String(v);
export function syncBody(){
  const E=data.engine(),L=dbx.linked(),C=data.conflicts(),dev=data.list('dev').sort((a,b)=>a.name.localeCompare(b.name));
  db.get('bks').then(x=>{const n=(x||[]).sort().reverse();if(n.join()!==bks.join()){bks=n;const e=$('#bks');if(e)e.innerHTML=backups()}});
  return {key:'sync',live:true,html:
    `<section class="panel"><div class="stat" id="syncStat" role="status">${line()}</div>${E?.bad.size?`<p class="err">${t('badFiles',{n:E.bad.size})}</p>`:''}${
      !dbx.ready()?`<p class="mut">${t('noKey')}</p>`:
      !L?`<p>${t('linkText')}</p><button class="btn p" data-act="dbxLink">${t('link')}</button>`:
      E?.err==='other'?`<p>${t('otherText')}</p>${form('useRemote',`<div class="f"><label for="ur">${t('wipeLabel',{w:t('wipeWord')})}</label><input id="ur" autocomplete="off"></div>`,'useRemote')}<div class="row"><button class="btn" data-act="dbxUnlink">${t('unlink')}</button></div>`:
      E?.err==='auth'?`<div class="row start"><button class="btn p" data-act="dbxLink">${t('relink')}</button></div>`:
      `<div class="row start"><button class="btn p" data-act="syncNow">${t('syncNow')}</button><button class="btn" data-act="dbxUnlink">${t('unlink')}</button></div>`}</section>`+
    (C.length?`<section class="panel warn"><h2>${t('confTitle')}</h2><p>${t('confText')}</p>${C.map((c,i)=>`<div class="conf">${c.heads.map((h,j)=>`<button class="btn" data-act="pickOne" data-v="${i}:${j}"><b>${esc(show(h.v))}</b><small>${esc(data.deviceName(h.d))} · ${when(h.t)}</small></button>`).join('')}</div>`).join('')}</section>`:'')+
    `<section class="panel"><h2>${t('tryTitle')}</h2><p class="mut">${t('tryText')}</p>${form('tAdd',field('tx','tryNew','text','off'),'add')}<ul class="tries">${data.list('test').sort((a,b)=>b._t-a._t).map(r=>`<li><form data-form="tSave" data-id="${esc(r.id)}" novalidate><input id="t_${esc(r.id)}" value="${esc(r.text)}" aria-label="${esc(t('tryNew'))}"><button class="btn">${t('save')}</button><button type="button" class="ib" data-act="tDel" data-v="${esc(r.id)}" aria-label="${esc(t('del'))}">🗑</button><p class="err" role="alert"></p></form></li>`).join('')}</ul></section>`+
    `<section class="panel"><h2>${t('devices')}</h2><ul class="devs">${dev.map(d=>`<li>${/iPhone|Android/.test(d.name)?'📱':'💻'} ${esc(d.name)} ${d.id===E?.dev?`<small class="mut">${t('thisDev')}</small>`:''}</li>`).join('')}</ul></section>`+
    `<section class="panel"><h2>${t('bkTitle')}</h2><p class="mut">${t('bkText')}</p><div class="row start">${L?`<button class="btn" data-act="bkNow">${t('bkNow')}</button>`:''}<button class="btn" data-act="bkFile">${t('bkFile')}</button></div><p id="bkSay" role="status">${said}</p><ul id="bks" class="devs">${backups()}</ul></section>`};
}
const backups=()=>dbx.linked()?bks.map(d=>`<li><span dir="ltr">${d}</span><button class="btn" data-act="bkCheck" data-v="${d}">${t('bkCheck')}</button></li>`).join(''):'';
const guard=f=>async(v,b)=>{if(b?.disabled)return;if(b)b.disabled=true;try{await f(v,b)}catch(e){toast(t(reasons(e)));console.warn('sync:',e?.message)}finally{if(b)b.disabled=false}};
const say=m=>{said=m;const e=$('#bkSay');if(e)e.textContent=m};
actions.dbxLink=guard(()=>dbx.connect());
actions.syncNow=guard(async()=>{await data.engine()?.sync();toast(t(stKey()))});
actions.dbxUnlink=guard(async()=>{const n=data.engine()?.pending;if(!await ask(t(n?'unlinkAskN':'unlinkAsk',{n}),t('unlink'),t('cancel')))return;await dbx.unlink();bks=[];location.reload()});
actions.pickOne=guard(async v=>{const [i,j]=v.split(':'),c=data.conflicts()[i];if(c)await data.keepOne(c.k,c.f,c.heads[j].v)});
actions.tDel=guard(id=>data.remove('test',id));
actions.bkNow=guard(async()=>{const E=data.engine();await E.sync();if(E.err)return toast(t(stKey()));await E.backup(true);bks=(await db.get('bks')).sort().reverse();$('#bks').innerHTML=backups();toast(t('bkDone'))});
actions.bkCheck=guard(async d=>{say(t('wait'));try{const r=await data.engine().check(d);say(t('bkOk',{d,n:r.recs}))}catch(e){say(t(e?.kind?reasons(e):'bkBad'))}});
actions.bkFile=guard(async()=>{const u=URL.createObjectURL(new Blob([await data.engine().bundle()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`Jourish-One-${day()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000)});
define('tAdd',async()=>{const x=val('tx').trim();if(!x)throw new Say('tryEmpty','tx');$('#tx').value='';await data.save('test',newId(),{text:x})});
define('tSave',async f=>{const i=$('input',f);i.defaultValue=i.value;await data.save('test',f.dataset.id,{text:i.value.trim()})});
define('useRemote',async()=>{if(val('ur').trim().toUpperCase()!==t('wipeWord').toUpperCase())throw new Say('wipeWrong','ur');data.stop();await V.useRemote()});
