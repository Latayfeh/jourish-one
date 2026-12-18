/* أسعار السوق: العملات الرقمية من النت مرة كل يوم وبزر، والأسهم بتحديث جماعي.
   كل يوم بينحفظ مع أسعار الصرف (cp = سعر كل عملة بالدولار، sp = سعر كل سهم). الطلب بيجيب كل السوق، فما بيبيّن شو عندك */
import {KINDS,today} from './kinds.js';
import * as data from './data.js';
import {west,moneyText,dateText} from './fields.js';
import {convert} from './fx.js';
import {stockCoin,stockVal} from './money.js';
import {prefs} from './prefs.js';
import {esc,actions,changes,forms,toast} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a,live=k=>data.list(k).filter(r=>!r._del&&!r._arc),URL_='https://data-api.binance.vision/api/v3/ticker/price';
const usd=n=>esc(n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})),px=n=>esc(n.toLocaleString('en-US',{maximumFractionDigits:n<1?6:2}));
const sg=n=>`<span class="num ${n<0?'late':'pos'}" dir="ltr">${n>0?'+':''}${usd(n)}</span>`,pc=(a,b)=>b?`<span class="num ${a<b?'late':'pos'}" dir="ltr">${a>=b?'+':''}${((a/b-1)*100).toFixed(1)}%</span>`:'—';
/* الكمية اللي باقية من كل عملة */
export function holds(){const M=new Map();for(const r of live('crypto'))if(r.kind==='coin'&&r.sym){const k=String(r.sym).trim().toUpperCase();M.set(k,(M.get(k)||0)+(+r.bq||0)-(+r.sq||0))}return [...M].filter(x=>x[1]>1e-9)}
const days=f=>data.list('fx').filter(r=>r[f]&&Object.keys(r[f]).length).sort((a,b)=>a.date.localeCompare(b.date));
let busy=false;
export async function getCrypto(force){
  const H=holds();if(busy||!H.length)return;const d=today(),id='d-'+d;if(!force&&data.get('fx',id)?.cp)return;busy=true;
  try{const r=await fetch(URL_,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;const P=new Map((await r.json()).map(x=>[x.symbol,+x.price])),cp={};
    for(const [s] of H){const v=s==='USDT'||s==='USD'?1:P.get(s+'USDT')||P.get(s+'USDC');if(v)cp[s]=v}
    if(!Object.keys(cp).length)throw 0;await data.save('fx',id,{date:d,cp});
    if(force){const no=H.filter(x=>!cp[x[0]]).map(x=>x[0]);toast(no.length?T('انجابت الأسعار، إلا: ','Updated, except: ')+no.join('، '):T('✓ انجابت الأسعار الحالية','✓ Prices updated'))}
  }catch{if(force)toast(T('ما انجابت الأسعار. تأكد من النت وجرّب كمان مرة','Could not get prices'))}finally{busy=false}
}
data.onStart.push(()=>{getCrypto()});
actions.cpNow=async()=>{await getCrypto(true);data.redraw()};
let MO='',CUR='USD';changes.cpMo=i=>{MO=i.value;data.redraw()};
const tot=(H,cp)=>H.reduce((s,[k,q])=>s+q*(cp[k]||0),0);
/* قيمة المحفظة اليوم بالدولار (سنت)، لصافي الثروة */
export const cryptoNow=()=>{const D=days('cp').at(-1);return D?{n:Math.round(tot(holds(),D.cp)*100),c:'USD',date:D.date}:null};
KINDS.crypto.head=()=>{const H=holds();if(!H.length)return '';const D=days('cp'),L=D.at(-1),pv=D.at(-2);
  const ms=[...new Set(D.map(r=>r.date.slice(0,7)))].reverse(),m=ms.includes(MO)?MO:ms[0],M=D.filter(r=>r.date.startsWith(m)),a=M[0],z=M.at(-1),t1=L?tot(H,L.cp):0,aed=L&&convert(Math.round(t1*100),'USD','AED');
  return `<section class="panel"><h2>🪙 ${T('قيمة المحفظة هلأ','Portfolio now')}${L?`: <span class="num" dir="ltr">${usd(t1)} USD</span>`:''}</h2>
  <p class="mut">${L?T('أسعار ','Prices of ')+esc(dateText(L.date))+(aed!=null?' · <bdi>'+esc(moneyText({n:aed,c:'AED'}))+' AED</bdi>':''):T('لسا ما في أسعار محفوظة.','No prices yet.')}</p>
  <p class="np"><button class="btn p" data-act="cpNow">🔄 ${T('جيب الأسعار الحالية','Get current prices')}</button></p>
  ${L?`<div class="tw"><table class="stmt"><thead><tr><th>${T('العملة','Coin')}</th><th class="num">${T('الكمية','Quantity')}</th><th class="num">${T('السعر $','Price $')}</th><th class="num">${T('القيمة $','Value $')}</th><th class="num">${T('عن آخر يوم محفوظ','Since last saved day')}</th></tr></thead><tbody>${H.map(([k,q])=>[k,q,L.cp[k]]).sort((x,y)=>y[1]*(y[2]||0)-x[1]*(x[2]||0)).map(([k,q,p])=>`<tr><td><b>${esc(k)}</b></td><td class="num" dir="ltr">${px(q)}</td><td class="num" dir="ltr">${p?px(p):'—'}</td><td class="num" dir="ltr">${p?usd(p*q):'—'}</td><td class="num">${p&&pv?.cp[k]?pc(p,pv.cp[k]):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}</section>
  ${a?`<section class="panel"><h2>📅 ${T('التقرير الشهري للتغيّرات','Monthly changes')} <bdi>${esc(m.slice(5)+'/'+m.slice(0,4))}</bdi></h2><p class="np"><label>${T('الشهر','Month')} <select data-change="cpMo">${ms.map(x=>`<option value="${x}" ${x===m?'selected':''}>${x.slice(5)}/${x.slice(0,4)}</option>`).join('')}</select></label></p>
  <p>${T('أول يوم محفوظ','First saved day')} <b dir="ltr">${usd(tot(H,a.cp))}</b> ← ${T('آخر يوم','last day')} <b dir="ltr">${usd(tot(H,z.cp))}</b> · ${T('التغيّر','Change')} ${sg(tot(H,z.cp)-tot(H,a.cp))} ${pc(tot(H,z.cp),tot(H,a.cp))}</p>
  <div class="tw"><table class="stmt"><thead><tr><th>${T('اليوم','Day')}</th><th class="num">${T('قيمة المحفظة $','Portfolio $')}</th><th class="num">${T('التغيّر','Change')}</th></tr></thead><tbody>${M.map((r,i)=>{const v=tot(H,r.cp),b=i?tot(H,M[i-1].cp):null;return `<tr><td>${esc(dateText(r.date))}</td><td class="num" dir="ltr">${usd(v)}</td><td class="num">${b==null?'—':sg(v-b)}</td></tr>`}).reverse().join('')}</tbody></table></div><p class="mut">${T('محسوبة على الكميات اللي معك اليوم. السعر بينحفظ أول ما تفتح الموقع كل يوم، واليوم اللي ما بتفتحه ما إله سعر.','Uses today’s quantities. A price is saved on each day you open the site.')}</p></section>`:''}`};
/* ---- الأسهم ---- */
const sHead=KINDS.stock.head;
KINDS.stock.head=()=>{const L=live('stock'),D=days('sp');if(!L.length)return sHead();const old=r=>{for(const d of [...D].reverse())if(d.date<today()&&+d.sp[r.id])return +d.sp[r.id];return 0},p=r=>typeof r.price==='object'?0:+r.price||0;
  return sHead()+`<section class="panel np"><h2>🔄 ${T('تحديث أسعار الأسهم','Update share prices')}</h2><p class="mut">${T('اكتب السعر الحالي لكل سهم واحفظ مرة وحدة. كل تحديث بينحفظ بتاريخه وبيطلع الفرق.','Type each current price and save once.')} ${T('أسواق الإمارات ما بتعطي أسعارها مجاناً لمواقع ثانية، فافتحها من هون:','UAE markets have no free price feed; open them here:')} <a href="https://www.adx.ae" target="_blank" rel="noopener noreferrer">ADX</a> · <a href="https://www.dfm.ae" target="_blank" rel="noopener noreferrer">DFM</a></p>
  <form data-form="spSave" novalidate><div class="tw"><table class="stmt"><thead><tr><th>${T('السهم','Stock')}</th><th>${T('السعر الحالي','Current price')}</th><th class="num">${T('التغيّر','Change')}</th><th class="num">${T('القيمة','Value')}</th></tr></thead><tbody>${L.map(r=>`<tr><td><b>${esc(r.company||'?')}</b> <small>${esc(r.sym||'')}</small></td><td><input data-sp="${esc(r.id)}" inputmode="decimal" dir="ltr" autocomplete="off" value="${p(r)||''}" aria-label="${esc(r.company||'')}"></td><td class="num">${old(r)&&p(r)?pc(p(r),old(r)):'—'}</td><td class="num" dir="ltr">${esc(moneyText({n:stockVal(r),c:stockCoin(r)}))}</td></tr>`).join('')}</tbody></table></div><button class="btn p">💾 ${T('احفظ الأسعار','Save prices')}</button></form></section>`};
forms.spSave=async()=>{const d=today(),sp={},W=[];for(const i of document.querySelectorAll('[data-sp]')){const v=+west(i.value).replace(/[,\s]/g,''),r=data.get('stock',i.dataset.sp);if(!(v>0)||!r)continue;sp[r.id]=v;if(v!==+r.price)W.push(['stock',r.id,{price:v,coin:stockCoin(r)}])}
  if(!Object.keys(sp).length)return toast(T('ما في أسعار مكتوبة','No prices typed'));await data.saveAll([...W,['fx','d-'+d,{date:d,sp}]]);toast(T('✓ انحفظت الأسعار','✓ Saved'));data.redraw()};
