/* شاشة «استيراد من إكسل»: اختار الملف ← معاينة ← حفظ ← تراجع إذا بدك */
import * as data from './data.js';
import {read} from './xlsx.js';
import {rowsOf,plan,inverse,fieldOf,brief,dupPeople} from './plan.js';
import {isOld,openOld,oldRows,later as oldLater,oldPics} from './oldsite.js';
import {isAtt,importAtts,relinkAtts} from './attimport.js';
import {balances,stockCoin,stockVal} from './money.js';
import {decimals} from './fields.js';
import {titleOf,peopleSub} from './fields.js';
import {TEXT,t,pick} from './i18n.js';
import {$,esc,toast,ask,actions,changes,forms} from './ui.js';
const PAGE=60,ST=[['ask','❓'],['bad','⛔'],['new','➕'],['upd','✏️'],['same','✓'],['skip','🚫']],SECS=[['people','👤','iPeople'],['marriages','💍','iMarriages'],['categories','🗂️','lCats'],['notes','📝','iNotes'],['memo','📝','iMemo'],['accts','🏦','aAccts'],['txs','💸','aTxs'],['deps','📈','aDeps'],['stks','📊','aStks'],['props','🏢','aProps'],['leases','📜','aLeases'],['cars','🚗','aCars'],['carx','🔧','aCarx'],['docs','🪪','aDocs'],['trips','✈️','aTrips'],['tripl','🧳','aTripL'],['stg','🧱','aStg'],['cost','🧾','aCost'],['deal','🤝','aDeal'],['vbill','👷','aVbill'],['remit','📨','aRemit'],['events','🎉','iEvents'],['edu','🎓','iEdu'],['diwan','🏛️','iDiwan'],['crypto','🪙','iCrypto'],['hland','🗺️','iHland'],['hdeed','📜','iHdeed'],['heir','👨‍👩‍👧','iHeir'],['hext','🧭','iHext'],['jd','📒','iJd'],['spage','🔐','iSpage'],['smove','🔐','iSmove'],['lgcy','🗝','iLgcy'],['sbox','🗃️','iSbox'],['scont','🚢','iScont'],['scar','🚗','iScar'],['semp','👷','iSemp'],['spart','🤝','iSpart'],['shop','🏪','iShop'],['mat','📦','iMat'],['est','📐','iEst'],['recs','🔁','iRecs'],['vals','💍','iVals'],['rentp','💵','iRentp'],['landp','🌱','iLandp'],['will','📜','iWill'],['zakat','🌙','iZakat']];
let S=null,D=null,W=null,busy=false,run=0;
export const reset=()=>{S=D=W=null;busy=false;run++};
const nameOf=id=>{const r=data.get('person',id),x=peopleSub(r||{});return titleOf('person',r)+(x?' ('+x+')':'')};
const label=(o,f)=>f==='type'?t('itemType'):f==='roles'?t('iRole'):(fieldOf(o.k,f)?pick(fieldOf(o.k,f).n):f);
const msg=(o,[k,v={}])=>t(k,{...v,...(v.f?{f:label(o,v.f)}:{}),...(v.fs?{f:v.fs.map(f=>label(o,f)).join(t('comma'))}:{}),...(v.id?{x:nameOf(v.id)}:{})});
const OPT={new:['iOptNew','iOptOther'],upd:['iOptUpd','iOptSame'],skip:['iOptSkip','iOptSkip'],m:['iOptM','iOptM'],f:['iOptF','iOptF'],join:['aOptJoin','aOptJoin'],sep:['aOptSep','aOptSep'],old:['aOptOld','aOptOld']};
function line(o){
  const unsure=o.opts.length>2||o.auto===''||o.opts.includes('new')&&o.auto==='skip',sub=brief(o);
  return `<li class="im i-${o.st}"><span class="tx"><b><bdi>${esc(o.title)}</bdi></b><small>${t('iRow',{n:o.n})}${sub?' · '+esc(sub):''}</small>${o.msgs.map(m=>`<small class="im-m">${esc(msg(o,m))}</small>`).join('')}</span><span class="badge b-${o.st}">${ST.find(s=>s[0]===o.st)[1]} ${t('iS_'+o.st)}</span>${o.opts.length>1?`<span class="seg" role="group" aria-label="${esc(o.title)}">${o.opts.map(k=>`<button data-act="iPick" data-v="${o.pk||o.key}:${k}" aria-pressed="${o.act===k}">${t(OPT[k][unsure?1:0])}</button>`).join('')}</span>`:''}</li>`;
}
/* تقرير المطابقة: رصيد كل حساب بالقديم مقابل الجديد */
function recon(L){const M=new Map();for(const o of L)if(o.k==='accts'&&o.to&&o.st!=='skip'&&o.st!=='bad'){const x=M.get(o.to)||M.set(o.to,{id:o.to,coin:o.coin,old:[]}).get(o.to);x.old.push({src:o.src,bal:o.oldBal||0})}
  /* الحركة المكررة اللي انتركت كانت محسوبة بالموقعين: بتنطرح مرة */
  for(const o of L)if(o.dup&&o.st==='skip')for(const [a,n] of o.dup){const x=M.get(a);if(x)x.less=(x.less||0)+n}
  /* الودائع والأسهم: المجموع بكل عملة */
  for(const [k,lbl] of [['deps','rcDeps'],['stks','rcStks']]){const G=new Map();for(const o of L)if(o.k===k&&o.st!=='bad'&&o.st!=='skip')G.set(o.cur,(G.get(o.cur)||0)+o.amt);for(const [c,v] of G)M.set(k+c,{hold:k,lbl,coin:c,old:[{src:'',bal:Math.round(v*1000)/1000}]})}
  for(const [k,kind,lbl] of [['leases','lease','rcLeases'],['cars','car','rcCars'],['docs','doc','rcDocs'],['trips','trip','rcTrips']]){const n=L.filter(o=>o.k===k&&o.st!=='skip').length;if(n)M.set(k,{cnt:kind,lbl,coin:'',old:[{src:'',bal:n}]})}
  /* مجموع كل مرحلة: القديم مقابل الجديد */
  for(const o of L)if(o.k==='stg'&&o.total!==undefined&&o.st!=='skip'&&o.st!=='bad')M.set('stg'+o.soid,{stg:o.soid,name:o.title,coin:'ILS',old:[{src:'',bal:o.total}]});
  return [...M.values()]}
function reconBox(R){
  if(!R?.length)return '';const B=balances(),f=(n,c)=>n.toLocaleString('en',{minimumFractionDigits:decimals(c),maximumFractionDigits:decimals(c)});let bad=0;
  const hold=(k,c)=>data.list(k==='deps'?'dep':'stock').filter(r=>!r._del).reduce((t,r)=>t+(k==='deps'?(r.amount?.c===c?r.amount.n:0):(stockCoin(r)===c?stockVal(r):0)),0);
  const kids=id=>[id,...data.list('stage').filter(s=>s.parent===id&&!s._del).map(s=>s.id)],stgNow=oid=>{const s=data.list('stage').find(r=>r.oid===oid);if(!s)return 0;const I=kids(s.id);return data.list('cost').filter(c=>!c._del&&I.includes(c.stage)).reduce((t,c)=>t+(c.amount?.n||0),0)/100};
  const rows=R.map(x=>{if(x.stg){const now=stgNow(x.stg),okk=Math.abs(now-x.old[0].bal)<0.05;if(!okk)bad++;return `<tr class="${okk?'':'late'}"><td>🧱 ${esc(x.name)}</td><td dir="ltr">${esc(f(x.old[0].bal,'ILS'))}</td><td dir="ltr">${esc(f(now,'ILS'))}</td><td>${okk?'✅':'⚠️'}</td><td>ILS</td></tr>`}if(x.cnt){const now=data.list(x.cnt).filter(r=>r.oid&&!r._del).length,okk=now>=x.old[0].bal;if(!okk)bad++;return `<tr class="${okk?'':'late'}"><td>${t(x.lbl)}</td><td>${x.old[0].bal}</td><td>${now}</td><td>${okk?'✅':'⚠️'}</td><td></td></tr>`}
    if(x.hold){const now=hold(x.hold,x.coin)/10**decimals(x.coin),okk=Math.abs(now-x.old[0].bal)<0.005;if(!okk)bad++;return `<tr class="${okk?'':'late'}"><td>${t(x.lbl)}</td><td dir="ltr">${esc(f(x.old[0].bal,x.coin))}</td><td dir="ltr">${esc(f(now,x.coin))}</td><td>${okk?'✅':'⚠️'}</td><td>${x.coin}</td></tr>`}
    const a=data.get('acct',x.id);if(!a)return '';const now=(B.get(x.id)||0)/10**decimals(a.coin),sum=x.old.reduce((t,y)=>t+y.bal,0)-(x.less||0)/10**decimals(a.coin),okk=x.old.some(y=>Math.abs(y.bal-now)<0.005)||Math.abs(sum-now)<0.005;if(!okk)bad++;
    return `<tr class="${okk?'':'late'}"><td>${esc(titleOf('acct',a))}</td><td dir="ltr">${x.old.map(y=>esc(f(y.bal,a.coin))+(x.old.length>1?' ('+y.src+')':'')).join('<br>')}</td><td dir="ltr">${esc(f(now,a.coin))}</td><td>${okk?'✅':'⚠️ '+esc(f(now-(x.old.length>1?sum:x.old[0].bal),a.coin))}</td><td>${a.coin}</td></tr>`}).join('');
  return `<section class="panel recon"><h2>🧮 ${t('rcTitle')}</h2><p class="${bad?'info warnbox':'mut'}">${bad?t('rcBad',{n:bad}):t('rcOk',{n:R.length})}</p><div class="tw"><table><thead><tr><th>${t('rcAcct')}</th><th>${t('rcOld')}</th><th>${t('rcNew')}</th><th>${t('rcDiff')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
const pickBox=()=>`<section class="panel" id="drop"><h2>⬇️ ${t('iPickTitle')}</h2><p>${t('iPickText')}</p><label class="btn p">📄 ${t('iPickBtn')}<input type="file" id="ifile" class="vh" multiple accept=".xlsx,.j1x,.j1a,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" data-change="iFile"></label><p class="mut">${t('iPickNote')}</p></section>`;
export function importBody(){
  const r=(html,live=true)=>({key:'import',live,html});
  if(busy)return r(`<p class="none" role="status" id="ibusy">${t('wait')}</p>`);
  if(D?.atts){const a=D.atts;return r(`<section class="panel empty"><h2>✅ ${t('attDone',{n:a.n})}</h2><p>${t('attLinked',{a:a.linked,b:a.loose,c:a.same})}</p>${a.loose?`<p><a class="btn" href="#/daily/notes">📝 ${t('attLoose')}</a></p>`:''}${a.bad.length?`<p class="late">⚠️ ${t('attBad',{n:a.bad.length})} <bdi>${esc(a.bad.slice(0,15).join(' · '))}</bdi></p>`:''}<p class="mut">${t('attKeep')}</p><div class="row"><a class="btn p" href="#/docs/papers">📄 ${t('aDocs')}</a><button class="btn" data-act="iAgain">⬇️ ${t('iAgain')}</button></div></section>`)}
  if(D)return r(`<section class="panel empty"><h2>✅ ${t(D.undone?'iUndone':'iDone')}</h2>${D.undone?'':`<p>${t('iDoneText',{a:D.a,b:D.b})}</p>${D.pics?`<p>📷 ${t('iPics',{n:D.pics})}</p>`:''}<p class="mut">${t('iMoveFile')}</p>${reconBox(D.recon)}${(n=>n?`<p class="info">🧹 ${t('dupFound',{n})} <button class="btn sm" data-act="dupClean">${t('dupClean')}</button></p>`:'')(dupPeople().length)}`}<div class="row">${D.undone?'':`${D.people?`<a class="btn p" href="#/people/all">👤 ${t('iPeople')}</a>`:''}${D.cats?`<a class="btn p" href="#/settings/lists">🗂️ ${t('lCats')}</a>`:''}`}<button class="btn" data-act="iAgain">⬇️ ${t('iAgain')}</button>${D.undone?'':`<button class="btn" data-act="iUndo">↩ ${t('iUndo')}</button>`}</div></section>`);
  if(W)return r(`<section class="panel"><h2>🔐 ${t(W.atts?'attTitle':'oldTitle')}</h2><p>${t('oldText',{x:esc(W.olds.map(x=>x.name).join(' · '))})}</p><form data-form="iPw" novalidate><div class="f"><label for="ipw">${t('oldPw')}</label><input id="ipw" type="password" autocomplete="off" dir="ltr"></div><p class="err" id="ipw_e" role="alert">${W.err?t(W.err):''}</p><div class="row start"><button class="btn p">🔓 ${t('oldOpen')}</button><button class="btn" type="button" data-act="iCancel">${t('cancel')}</button></div></form></section>`);
  if(!S)return r(pickBox());
  const p=plan(S),c=p.count,n=c.new+c.upd+(S.add?p.missing.length:0),f=S.f;
  const secs=SECS.map(([k,i,name])=>{
    const L=p.lines.filter(o=>o.k===k),V=(f?L.filter(o=>o.st===f):L).map((o,j)=>[o,j]).sort((a,b)=>ST.findIndex(s=>s[0]===a[0].st)-ST.findIndex(s=>s[0]===b[0].st)||a[1]-b[1]).map(x=>x[0]),m=S.more[k]||PAGE;
    return V.length?`<section class="panel"><h2>${i} ${t(name)} <small class="mut">${V.length}</small></h2><ul class="lst">${V.slice(0,m).map(line).join('')}</ul>${V.length>m?`<button class="btn" data-act="iMore" data-v="${k}">${t('iMore',{n:V.length-m})}</button>`:''}</section>`:'';
  }).join('');
  return r(`<section class="panel"><p class="mut"><bdi>📄 ${esc(S.files.join(' · '))}</bdi></p>
    ${S.later.map(x=>`<p class="info">${esc(x.c?t('oldLater',{x:x.name,c:x.c,n:x.n}):t('iLater',{x:x.name,n:x.n}))}</p>`).join('')}${S.notes.map(x=>`<p class="info">${esc(t('iExample',{x:x.name}))}</p>`).join('')}
    <div class="seg ltabs" role="group" aria-label="${esc(t('iPreview'))}"><button data-act="iFilter" data-v="" aria-pressed="${!f}">${t('iAll')} ${p.lines.length}</button>${ST.filter(([k])=>c[k]).map(([k,i])=>`<button data-act="iFilter" data-v="${k}" aria-pressed="${f===k}">${i} ${t('iS_'+k)} ${c[k]}</button>`).join('')}</div>
    ${c.ask?`<p class="info">${t('iAskText',{n:c.ask})}</p>`:''}<p class="mut">${t('iRule')}</p></section>
    ${p.missing.length?`<section class="panel"><div class="set"><b id="l_iadd">${t('iAddMissing',{n:p.missing.length})}</b><button type="button" class="sw" role="switch" aria-checked="${S.add}" aria-labelledby="l_iadd" data-act="iAdd"><span></span></button></div><details id="imiss"><summary>▾ ${t('iNames')}</summary><ul class="links">${p.missing.map(m=>`<li><bdi>${esc(m.name)}</bdi>${m.near?` <small class="late">${esc(t('iNearName',{x:m.near}))}</small>`:''}</li>`).join('')}</ul></details></section>`:''}
    ${secs||`<p class="none">${t('iEmpty')}</p>`}
    <div class="ibar"><span aria-live="polite">${t('iWill',{a:c.new+(S.add?p.missing.length:0),b:c.upd})}${c.ask+c.bad?' · '+t('iLeft',{n:c.ask+c.bad}):''}</span><button class="btn" data-act="iCancel">${t('cancel')}</button><button class="btn p" data-act="iSave" ${n?'':'disabled'}>💾 ${t('iSave',{n})}</button></div>`);
}
/* صور الموقع القديم: بتنحط للشخص اللي ما إله صورة بس */
export async function pics(P){let n=0;const O=new Map();for(const r of data.list('person'))if(!r._del)for(const o of [r.oid,...(r.oids||[])])if(o)O.set(o,r);
  for(const [oids,u] of P){const r=oids.map(o=>O.get(o)).find(Boolean);if(!r||r.photo?.length)continue;
    try{const [h,d]=u.split(','),ty=h.slice(5).split(';')[0],bin=atob(d),A=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)A[i]=bin.charCodeAt(i);const b=new Blob([A],{type:ty}),it=await data.addFile('person',new File([b],'photo.'+(b.type.split('/')[1]||'jpg'),{type:b.type}));await data.files().keep([it.i]);await data.save('person',r.id,{photo:[it]});r.photo=[it];n++}catch(e){console.warn('pic:',e)}}
  return n}
async function open(files){
  if(busy||!files.length)return;const me=++run;busy=true;data.redraw();
  const N={rows:[],later:[],notes:[],files:[],ch:{},extra:{},add:false,f:'',more:{},types:[['out',TEXT.tOut],['in',TEXT.tIn],['both',TEXT.tBoth]]};let err='';
  const olds=[],atts=[];
  for(const f of files)try{
    if(await isAtt(f)){atts.push(f);continue}
    if(/\.j1x$/i.test(f.name)||f.size<4e7&&(await f.slice(0,1).text())==='{'){let o;try{o=JSON.parse(await f.text())}catch{}if(!isOld(o))throw Object.assign(new Error(),{key:'xNotOurs'});olds.push({name:f.name,o});continue}
    const x=rowsOf(await read(f));if(!x.known&&!x.later.length)throw Object.assign(new Error(),{key:'xNotOurs'});
    N.files.push(f.name);for(const r of x.rows)N.rows.push({...r,key:'r'+N.rows.length});N.later.push(...x.later);N.notes.push(...x.notes);
  }catch(e){if(!e.key)console.error(e);err=t(e.key||'xBad',{x:f.name})}
  if(me!==run)return;
  busy=false;if(atts.length&&(olds.length||N.files.length))err=t('attFirst');if(atts.length&&!olds.length&&!N.files.length){W={atts,olds:atts};D=null;S=null}else if(olds.length){W={N,olds};D=null;S=null}else if(N.files.length){S=N;D=null}data.redraw();if(err)toast(err);
  if(W)setTimeout(()=>$('#ipw')?.focus(),50);
}
forms.iPw=async()=>{
  if(!W||busy)return;const pw=$('#ipw').value,w=W,me=++run;if(!pw)return;busy=true;data.redraw();
  if(w.atts){try{const r=await importAtts(w.atts,pw,(d,n)=>{const e=$('#ibusy');if(e)e.textContent=t('attGo',{p:Math.round(d*100),n})});W=null;D={atts:r,back:[]}}catch(e){if(!e.key)console.error(e);w.err=e.key||'saveFail'}busy=false;data.redraw();return}
  try{for(const x of w.olds){const old=await openOld(x.o,pw);for(const r of oldRows(old,x.o.site))w.N.rows.push({...r,key:'r'+w.N.rows.length});(w.N.pics||(w.N.pics=[])).push(...oldPics(old));w.N.later.push(...oldLater(old));w.N.files.push(x.name)}
    if(me!==run)return;W=null;S=w.N;if(w.N.pics?.length){const n=await pics(w.N.pics);if(n)toast('📷 '+t('iPics',{n}))}}
  catch(e){if(me!==run)return;if(!e.key)console.error(e);w.err=e.key||'xBad';w.N.rows=w.N.rows.filter(r=>!r.old);w.N.later=w.N.later.filter(x=>!x.c);w.N.files=w.N.files.filter(f=>!w.olds.some(o=>o.name===f))}
  busy=false;data.redraw();if(W)setTimeout(()=>$('#ipw')?.focus(),50);
};
changes.iFile=i=>{const L=[...i.files];i.value='';return open(L)};
actions.iPick=v=>{const i=v.lastIndexOf(':');S.ch[v.slice(0,i)]=v.slice(i+1);data.redraw()};
actions.iFilter=v=>{S.f=v;data.redraw()};
actions.iMore=k=>{S.more[k]=(S.more[k]||PAGE)+200;data.redraw()};
actions.iAdd=()=>{S.add=!S.add;data.redraw()};
actions.iCancel=async()=>{if(W){W=null;return data.redraw()}if(!Object.keys(S.ch).length||await ask(t('iCancelAsk'),t('iCancelYes'),t('back'))){S=null;data.redraw()}};
actions.iAgain=()=>{D=null;data.redraw()};
actions.dupClean=async()=>{const L=dupPeople();if(!L.length)return;if(!await ask(t('dupAsk',{n:L.length}),'🧹 '+t('dupClean'),t('cancel')))return;await data.saveAll(L.map(id=>['person',id,{_del:true}]));toast(t('dupDone',{n:L.length}));data.redraw()};
actions.iSave=async()=>{
  if(busy||!S)return;const p=plan(S);if(!p.writes.length)return;const back=inverse(p.writes);busy=true;const me=++run;
  try{await data.saveAll(p.writes);if(me!==run)return;const L=p.lines.filter(o=>o.st==='new'||o.st==='upd');D={back,a:p.count.new+(S.add?p.missing.length:0),b:p.count.upd,people:L.some(o=>o.k!=='categories'),cats:L.some(o=>o.k==='categories'),recon:recon(p.lines)};const P=S.pics;S=null;if(P?.length)D.pics=await pics(P);await relinkAtts()}
  catch(e){console.error(e);toast(t('saveFail'))}
  if(me===run){busy=false;data.redraw();scrollTo(0,0)}
};
actions.iUndo=async()=>{if(busy||!D||!await ask(t('iUndoAsk'),t('iUndo'),t('back'))||!D)return;busy=true;try{await data.saveAll(D.back);D={undone:true}}catch(e){console.error(e);toast(t('saveFail'))}busy=false;data.redraw()};
/* السحب لهون */
const here=e=>$('#drop')&&[...e.dataTransfer?.types||[]].includes('Files');
document.addEventListener('dragover',e=>{if(here(e))e.preventDefault()});
document.addEventListener('drop',e=>{if(here(e)){e.preventDefault();open([...e.dataTransfer.files])}});
