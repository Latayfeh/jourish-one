/* ملخص بسهم فوق القوائم: مسكّر سطر واحد، ومفتوح أرقام ورسمة وحدة وتنبيهات.
   بياخذ نفس سطور القائمة بعد الفلتر، وكل عملة لحالها. */
import {KINDS,fieldsOf,today} from './kinds.js';
import * as data from './data.js';
import {decimals,titleOf,showField,isEmpty} from './fields.js';
import {balances,totals,flag,here,SAVING,netBal} from './money.js';
import {costsOf,kids} from './build.js';
import {supBals} from './supbal.js';
import {dueAll} from './daily.js';
import {columns,groupsOf,sums} from './repwin.js';
import {prefs} from './prefs.js';
import {t,pick} from './i18n.js';
import {esc,actions} from './ui.js';
const live=k=>data.list(k).filter(r=>!r._del),cur={},mon={},last={};
const num=(n,c)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(n/10**decimals(c))||0)+' '+c;
const loc=()=>prefs.lang==='ar'?'ar-JO-u-nu-latn':'en-GB';
const mName=ym=>new Intl.DateTimeFormat(loc(),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(ym+'-15T00:00:00Z'));
const ccN=cc=>flag(cc)+(cc==='AE'?t('ccAE'):new Intl.DisplayNames(prefs.lang,{type:'region'}).of(cc));
const back=(ym,n)=>{const [y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m-1-n,1)).toISOString().slice(0,7)};
const add=(M,k,n)=>M.set(k,(M.get(k)||0)+n),top=(M,n)=>[...M].filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,n);
const person=id=>{const p=id&&data.get('person',id);return p?{l:titleOf('person',p),h:KINDS.person.home+'/'+id}:{l:'—'}};
/* العملات بالسطور، والأكثر استعمالاً أول */
const coins=L=>{const M=new Map();for(const c of L)if(c)add(M,c,1);return [...M].sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
const pickC=(k,C)=>C.includes(cur[k])?cur[k]:C[0];
/* كل شاشة بترجّع {C العملات، c المختارة، tag، figs [[اسم، رقم، عملة]]، title، bars أو cols، warn، note} */
export const SUM={
  tx(R,f){
    const L=R.filter(x=>(x.type==='out'||x.type==='in')&&x.amount?.n&&x.date),C=coins(L.map(x=>x.amount.c));if(!C.length)return null;
    const c=pickC('tx',C),A=L.filter(x=>x.amount.c===c),now=today().slice(0,7),ds=A.map(x=>x.date.slice(0,7)).filter(m=>f||m<=now).sort(),end=ds.at(-1)||now,
      P=f?A:A.filter(x=>x.date.startsWith(end)),s=(L,ty)=>L.reduce((n,x)=>n+(x.type===ty?x.amount.n:0),0),o=s(P,'out'),i=s(P,'in'),noItem=P.filter(x=>x.type==='out'&&!x.item).length,due=dueAll().length;
    return {C,c,tag:f?t('smFilt'):mName(end),figs:[[t('smOut'),o,c],[t('smIn'),i,c],[t('smDiff'),i-o,c]],title:t('smSix'),cols:[5,4,3,2,1,0].map(n=>back(end,n)).map(m=>{const M=A.filter(x=>x.date.startsWith(m));return {m,o:s(M,'out'),i:s(M,'in')}}),
      warn:[noItem&&[t('smNoItem',{n:noItem})],due&&[t('rcDueN',{n:due}),'#/daily/recurring']],note:t('smTxNote')};
  },
  acct(R){
    const T=totals('').filter(x=>x.cc);if(!T.length)return null;const cc=here()||T[0].cc,x=T.find(y=>y.cc===cc)||T[0],B=balances(),
      neg=R.filter(a=>(a.type==='bank'||a.type==='cash')&&(B.get(a.id)||0)<0).length;
    return {C:[],figs:T.map(y=>[ccN(y.cc),y.n,y.cur]),title:t('smTypes',{x:ccN(x.cc)}),
      bars:[['bank','🏦','tBanks'],['card','💳','tCards'],['cash','💵','tCash'],['cus','💼','tCus'],['wallet','👛','tWallet']].map(([ty,ic,n])=>({l:ic+' '+t(n),n:totals(ty).find(y=>y.cc===x.cc)?.n||0,c:x.cur})).filter(b=>b.n),
      warn:[neg&&[t('smNeg',{n:neg})],T.some(y=>y.miss)&&[t('totNoRate'),'#/accounts/rates']],note:t('totNote'),sign:1};
  },
  person(R){
    const sv=SAVING.ids(),I=new Set(R.map(r=>r.id).filter(i=>!sv.has(i))),M=new Map();
    const BW=new Set(['vbill','cost','deal','mtot'].flatMap(k=>live(k).map(x=>x.who)).filter(i=>i&&I.has(i)));for(const i of BW)for(const [c,n] of netBal(i))add(M.get(c)||M.set(c,new Map()).get(c),i,n);
    for(const x of live('tx'))if(x.type==='ppl'&&x.amount?.n&&I.has(x.person)&&!BW.has(x.person)){const c=x.amount.c;add(M.get(c)||M.set(c,new Map()).get(c),x.person,(x.dir==='give'?1:-1)*x.amount.n)}
    const open=[...M].map(([c,P])=>[c,[...P].filter(y=>y[1])]).filter(y=>y[1].length).sort((a,b)=>b[1].length-a[1].length);if(!open.length)return null;
    const C=open.map(y=>y[0]),c=pickC('person',C),P=open.find(y=>y[0]===c)[1],s=g=>P.filter(y=>g*y[1]>0).reduce((n,y)=>n+Math.abs(y[1]),0);
    return {C,c,figs:[[t('smMe'),s(1),c],[t('smThem'),s(-1),c],[t('smDiff'),s(1)-s(-1),c]],title:t('smTop5'),bars:top(new Map(P),5).map(([p,n])=>({...person(p),n,c})),note:t('smPplNote'),sign:1};
  },
  stage(R,f){
    const ids=new Set(R.flatMap(r=>kids(r.id))),all=live('cost').filter(x=>x.amount?.n&&(!f||ids.has(x.stage))),C=coins(all.map(x=>x.amount.c));if(!C.length)return null;
    const c=pickC('stage',C),sum=L=>L.reduce((n,x)=>n+(x.amount?.c===c?x.amount.n:0),0),T=sum(all),own=new Set(R.map(r=>r.id)),tops=R.filter(r=>!own.has(r.parent)),
      W=tops.map(r=>({r,n:sum(costsOf(r.id)),b:r.budget?.c===c?r.budget.n:0})),withB=W.filter(w=>w.b),bud=withB.reduce((n,w)=>n+w.b,0),over=withB.filter(w=>w.n>w.b),dated=R.filter(r=>!r.gen),lost=f?0:all.filter(x=>!data.get('stage',x.stage)||data.get('stage',x.stage)._del).length;
    const ic=r=>r.gen?'📂':!r.from?'⏳':r.to?'✅':'🟠';
    return {C,c,figs:[[t('stSpent'),T,c],...(bud?[[t('stBudget'),bud,c],[t('stLeft'),bud-withB.reduce((n,w)=>n+w.n,0),c]]:[]),[t('smDone'),null,`${dated.filter(r=>r.to).length} / ${dated.length}`]],title:t('smStages'),
      bars:W.filter(w=>w.n).sort((a,b)=>b.n-a.n).slice(0,7).map(w=>({l:ic(w.r)+' '+titleOf('stage',w.r),h:KINDS.stage.home+'/'+w.r.id,n:w.n,c,x:w.b?t('smOfB',{n:Math.round(w.n/w.b*100)}):''})),
      warn:[over.length&&[t('smOver',{x:over.map(w=>titleOf('stage',w.r)).join(' · ')})],lost&&[t('smLost',{n:lost})]],note:(bud&&withB.length<W.length?t('smBudNote')+' ':'')+t('smStNote')};
  },
  cost(R){
    const L=R.filter(x=>x.amount?.n),C=coins(L.map(x=>x.amount.c));if(!C.length)return null;const c=pickC('cost',C),A=L.filter(x=>x.amount.c===c),M=new Map(),ym=today().slice(0,7);
    for(const x of A){const s=data.get('stage',x.stage);add(M,s?.parent||s?.id||'',x.amount.n)}const T=A.reduce((n,x)=>n+x.amount.n,0);
    return {C,c,figs:[[t('stSpent'),T,c],[t('smMonth'),A.filter(x=>x.date?.startsWith(ym)).reduce((n,x)=>n+x.amount.n,0),c],[t('stCount'),null,String(A.length)]],title:t('smByStage'),
      bars:top(M,6).map(([s,n])=>({l:s?titleOf('stage',data.get('stage',s)):'—',h:s&&KINDS.stage.home+'/'+s,n,c,x:Math.round(n/T*100)+'%'}))};
  },
  vbill(R){
    const L=R.flatMap(x=>[x.owed?.n&&{w:x.who,c:x.owed.c,o:x.owed.n,d:0},x.paid?.n&&{w:x.who,c:x.paid.c,o:x.ret?-x.paid.n:0,d:x.ret?0:x.paid.n}]).filter(Boolean),C=coins(L.map(x=>x.c));if(!C.length)return null;
    const c=pickC('vbill',C),M=new Map();let o=0,d=0;if(c==='ILS'&&R.length===data.list('vbill').filter(x=>!x._arc).length)for(const x of supBals()){o+=x.o;d+=x.d;add(M,x.w,x.l)}else for(const x of L)if(x.c===c){o+=x.o;d+=x.d;add(M,x.w,x.o-x.d)}
    return {C,c,figs:[[t('vbOwed'),o,c],[t('vbPaid'),d,c],[t('vbLeft'),o-d,c]],title:t('smLeft5'),bars:top(M,5).map(([p,n])=>({...person(p),n,c})),sign:1,swap:1};
  },
  deal(R){
    const e=x=>(+x.qE||0)*(+x.pE||0)*100,a=x=>(+x.qA||0)*(+x.pA||0)*100,M=new Map();for(const x of R)add(M,x.who,a(x)||e(x));if(!top(M,1).length)return null;
    const s=f=>R.reduce((n,x)=>n+f(x),0);
    return {C:[],figs:[[t('dlEst'),s(e),'ILS'],[t('dlAct'),s(a),'ILS'],[t('stCount'),null,String(R.length)]],title:t('smDeal5'),bars:top(M,5).map(([p,n])=>({...person(p),n,c:'ILS'}))};
  }};
/* أي قائمة ما إلها ملخص خاص: مجموع كل خانة مبلغ، والتوزيع حسب أول تصنيف فيها */
function auto(k,R){if(!R.length)return null;const F=fieldsOf(k),M=columns(k,R).filter(c=>c.m&&!c.no).slice(0,3),S=M.map(m=>({m,s:sums(R,m)})),C=coins(S.flatMap(x=>x.s.map(y=>y[0]))),c=pickC(k,C),
    gs=groupsOf(k,R).filter(g=>g[0][0]!=='@'),g=gs.find(x=>x[0]===KINDS[k].filter)||gs[0],G=new Map(),m=M[0];
  if(g)for(const r of R){const v=isEmpty(r[g[0]])?'':String(r[g[0]]),a=m?m.m(r):null;add(G,v,m?(a?.c===c?a.n:0):1)}
  const nm=v=>v?showField(F[g[0]],v):'—',figs=[[t('stCount'),null,String(R.length)],...S.map(x=>[x.m.l,x.s.find(y=>y[0]===c)?.[1]||0,c]).filter(x=>x[1])];
  if(!m&&g)for(const [v,n] of top(G,3))figs.push([nm(v),null,String(n)]);
  return {C,c,figs,title:g?g[1]:'',bars:m&&g?top(G,7).map(([v,n])=>({l:nm(v),n,c})):[]}}
/* ---- الرسم: SVG بنسب مئوية، لأن الحماية بتمنع الستايل جوّا الصفحة ---- */
const rtl=()=>prefs.lang==='ar';
function bars(B,X){const mx=Math.max(...B.map(b=>Math.abs(b.n)));
  return `<ul class="smbars">${B.map(b=>{const w=Math.max(1,Math.abs(b.n)/mx*100).toFixed(1),v=num(b.n,b.c),neg=b.n<0!==!!X.swap&&X.sign;return `<li title="${esc(b.l+': '+v+(b.x?' · '+b.x:''))}"><span class="sml">${b.h?`<a href="${esc(b.h)}">${esc(b.l)}</a>`:esc(b.l)}${b.x?` <small>${esc(b.x)}</small>`:''}</span><b class="num" dir="ltr">${esc(v)}</b><svg width="100%" height="12" aria-hidden="true"><rect class="${neg?'s2':'s1'}" x="${rtl()?(100-w).toFixed(1):0}%" width="${w}%" height="12" rx="4"/></svg></li>`}).join('')}</ul>`}
function cols(k,X){const mx=Math.max(1,...X.cols.flatMap(m=>[m.o,m.i])),H=96,sel=X.cols.find(m=>m.m===mon[k])||X.cols.at(-1),h=n=>n?Math.max(2,Math.round(n/mx*H)):0;
  const rc=(n,cl,dx)=>n?`<rect class="${cl}" x="50%" y="${H-h(n)}" width="14" height="${h(n)}" rx="${Math.min(4,h(n)/2)}" transform="translate(${dx},0)"/>`:'';
  return `<div class="smcols">${X.cols.map(m=>{const l=`${mName(m.m)}: ${t('smOut')} ${num(m.o,X.c)} · ${t('smIn')} ${num(m.i,X.c)}`;return `<button type="button" data-act="smM" data-v="${k}:${m.m}" aria-pressed="${m===sel}" title="${esc(l)}" aria-label="${esc(l)}"><svg width="100%" height="${H+1}" aria-hidden="true">${rc(m.o,'s2',-15)}${rc(m.i,'s1',1)}<line x1="0" x2="100%" y1="${H+.5}" y2="${H+.5}"/></svg><bdi dir="ltr">${m.m.slice(5)}/${m.m.slice(2,4)}</bdi></button>`}).join('')}</div>
   <p class="smsel"><b>${esc(mName(sel.m))}</b> <span><i class="k2"></i>${t('smOut')} <bdi>${esc(num(sel.o,X.c))}</bdi></span> <span><i class="k1"></i>${t('smIn')} <bdi>${esc(num(sel.i,X.c))}</bdi></span></p>`}
const fig=([l,n,c])=>`<small>${esc(l)}</small> <b dir="ltr">${esc(n===null?c:num(n,c))}</b>`;
const isOpen=k=>localStorage.getItem('j1.sum.'+k)==='1';
function inner(k){
  const {R,f,own}=last[k],X=SUM[k]?SUM[k](R,f):own?null:auto(k,R);if(!X)return '';const big=!own,more=X.cols||X.bars?.length||X.note||(X.warn||[]).some(Boolean)||X.C.length>1,op=isOpen(k)&&!!more,W=(X.warn||[]).filter(Boolean),others=X.C.length-1;
  const kp=big?`<div class="k kpis">${X.figs.slice(0,5).map(([l,n,c],i)=>`<div class="${i?'':'main'}"><small>${esc(l)}</small><b dir="ltr">${esc(n===null?c:num(n,c))}</b></div>`).join('')}</div>`:'';if(!more)return kp;
  const a=kp+`<button type="button" class="smh" data-act="smT" data-v="${k}" aria-expanded="${op}"><span class="smt">📊 ${t('smTitle')}${X.tag?` <small>${esc(X.tag)}</small>`:''}</span>${op?'':`<span class="smf">${big?'':X.figs.slice(0,3).map(x=>`<span>${fig(x)}</span>`).join('')}${others>0?`<small>${t('smMore',{n:others})}</small>`:''}${W.length?`<span title="${esc(W[0][0])}">⚠ ${W.length}</span>`:''}</span>`}<b class="chev" aria-hidden="true"></b></button>`;
  if(!op)return a;
  return a+`<div class="smb2">${others>0?`<div class="seg smc" role="group" aria-label="${esc(t('rpCoin'))}">${X.C.map(c=>`<button type="button" data-act="smC" data-v="${k}:${esc(c)}" aria-pressed="${c===X.c}">${esc(c)}</button>`).join('')}</div>`:''}
   ${big&&X.figs.length<6?'':`<div class="smk">${X.figs.map(x=>`<div>${fig(x)}</div>`).join('')}</div>`}
   ${X.cols||X.bars?.length?`<h3>${esc(X.title)}</h3>${X.cols?cols(k,X):bars(X.bars,X)}`:''}
   ${X.sign&&X.bars?.some(b=>b.n<0)?`<p class="smsel">${k==='person'?`<span><i class="k1"></i>${t('smMe')}</span> <span><i class="k2"></i>${t('smThem')}</span>`:k==='vbill'?`<span><i class="k2"></i>${t('vbLeft')}</span> <span><i class="k1"></i>${t('smPlus')}</span>`:`<span><i class="k1"></i>${t('smPos')}</span> <span><i class="k2"></i>${t('smMinus')}</span>`}</p>`:''}
   ${W.map(([x,h])=>`<p class="info warnbox">⚠ ${h?`<a href="${h}">${esc(x)}</a>`:esc(x)}</p>`).join('')}${X.note?`<p class="mut">${esc(X.note)}</p>`:''}</div>`;
}
/* R = سطور القائمة، f = في فلتر شغّال */
export function sumBox(k,R,f,arc,own=last[k]?.own){if(arc)return '';last[k]={R,f,own:!!own};let h='';try{h=inner(k)}catch(e){console.error('summary',k,e)}return `<section class="panel smb np ${own?'':'big'}" id="sm" ${h?'':'hidden'}>${h}</section>`}
const again=(k,sel)=>{const e=document.querySelector('#sm');if(!e||!last[k])return;e.innerHTML=inner(k);if(sel)e.querySelector(sel)?.focus({preventScroll:true})};
actions.smT=k=>{localStorage.setItem('j1.sum.'+k,isOpen(k)?'0':'1');again(k,'.smh')};
actions.smC=v=>{const [k,c]=v.split(':');cur[k]=c;again(k,`[data-v="${v}"]`)};
actions.smM=v=>{const [k,m]=v.split(':');mon[k]=m;again(k,`[data-v="${v}"]`)};
