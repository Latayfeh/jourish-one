/* نفس المصاري مسجّلة مرتين على شخص وسيط: طلعت من حساب «إلي عنده»، ورجعت لصندوق ثاني «إله عندي» (غالباً بعملة ثانية).
   الصح: تحويل واحد بين حساباتي عن طريقه. الأرصدة ما بتتغيّر، والشخص ما بيضل عليه ولا إله. باقتراح وتأكيد، ومعه تراجع */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {isShut,BLD} from './money.js';
import {convert} from './fx.js';
import {moneyText,dateText,titleOf} from './fields.js';
import {prefs} from './prefs.js';
import {esc,actions,toast,ask} from './ui.js';
import {t} from './i18n.js';
const T=(a,e)=>prefs.lang==='en'?e:a,mt=m=>moneyText(m)+' '+m.c,an=i=>titleOf('acct',data.get('acct',i)),pn=i=>titleOf('person',data.get('person',i));
const digits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،٬]/g,''),says=(x,y)=>{const n=digits(moneyText(y.amount)).replace(/\.0+$/,'');return n.length>2&&new RegExp('(^|\\D)'+n.replace('.','\\.')+'(\\D|$)').test(digits(x.memo))};
/* [[طلعت، رجعت]]: كل حركة بتدخل بزوج واحد، والأقرب أول */
export function swaps(pid){if(BLD.has(pid))return [];
  const P=data.list('tx').filter(x=>x.type==='ppl'&&x.person===pid&&x.moved&&x.amount?.n&&!x.chb),C=[],used=new Set(),out=[];
  for(const x of P)if(x.dir==='give'&&x.from)for(const y of P)if(y.dir==='take'&&y.to&&y.to!==x.from){
    const d=(Date.parse(y.date)-Date.parse(x.date))/864e5;if(!(d>=0&&d<=10))continue;
    const v=x.amount.c===y.amount.c?x.amount.n:convert(x.amount.n,x.amount.c,y.amount.c,x.date),p=v?Math.abs(v-y.amount.n)/y.amount.n:1,s=says(x,y)||says(y,x);
    if(p<=.06||(s&&p<=.25)||(s&&!v))C.push([(s?0:100)+p*100+d,x,y])}
  for(const [,x,y] of C.sort((a,b)=>a[0]-b[0]))if(!used.has(x.id)&&!used.has(y.id)){used.add(x.id);used.add(y.id);out.push([x,y])}
  return out}
const box=id=>{const L=swaps(id);if(!L.length)return '';const n=pn(id);
  return `<section class="panel" data-op="1" id="swp"><h2>🔁 ${T('يمكن هاي نفس المصاري','Possibly the same money')} <span class="badge">${L.length}</span></h2><p class="mut">${T('طلعت من حساب ورجعت لحساب ثاني عن طريقه، ومسجلة كأنها دين. إذا هي نفسها، بتصير تحويل واحد بين حساباتك، والأرصدة ما بتتغيّر.','Left one account and came back to another through this person, recorded as debt. If it is the same money it becomes one transfer; balances do not change.')}</p>
   ${L.map(([x,y])=>`<div class="hld swp"><p><span>↑ <a href="${KINDS.tx.home}/${esc(x.id)}">${esc(dateText(x.date))}</a> · ${esc(an(x.from))}</span><b class="num" dir="ltr">${esc(mt(x.amount))}</b></p><p><span>↓ <a href="${KINDS.tx.home}/${esc(y.id)}">${esc(dateText(y.date))}</a> · ${esc(an(y.to))}</span><b class="num" dir="ltr">${esc(mt(y.amount))}</b></p>${x.memo||y.memo?`<p class="mut">${esc([x.memo,y.memo].filter(Boolean).join(' · '))}</p>`:''}<p class="np"><button class="btn p" data-act="swJoin" data-v="${esc(x.id)}:${esc(y.id)}">🔁 ${T('نعم، نفس المصاري','Yes, same money')}</button></p></div>`).join('')}</section>`};
export function joinOps(x,y){const by=T('عن طريق ','Through ')+pn(x.person),W=[],U=[],put=(k,r,f)=>{W.push([k,r.id,f]);U.push([k,r.id,Object.fromEntries(Object.keys(f).map(a=>[a,r[a]??(a[0]==='_'?false:'')]))])};
  const same=x.amount.c===y.amount.c&&x.amount.n===y.amount.n;
  put('tx',x,{type:'move',to:y.to,got:same?'':y.amount,person:'',dir:'',moved:false,memo:[...new Set([x.memo,y.memo,by].filter(Boolean))].join(' · '),oids:[...(x.oids||[]),...(y.oid?[y.oid]:[]),...(y.oids||[])]});put('tx',y,{_del:true,mergedInto:x.id});
  for(const j of data.list('jd'))if(j.tx===x.id)put('jd',j,{dir:'move',to:y.to,who:''});else if(j.tx===y.id)put('jd',j,{_del:true});
  for(const k of ['remit','rentp','cost'])for(const r of data.list(k))if(r.tx===y.id)put(k,r,{tx:x.id});
  return [W,U]}
actions.swJoin=async v=>{const [a,b]=v.split(':'),x=data.get('tx',a),y=data.get('tx',b);if(!x||!y)return;if(isShut(x.date)||isShut(y.date))return toast(t('mLocked'));
  if(!await ask(T(`${mt(x.amount)} من ${an(x.from)}، صاروا ${mt(y.amount)} بـ${an(y.to)}. بيصيروا تحويل واحد، وبينشالوا من حساب ${pn(x.person)}. أكمل؟`,`${mt(x.amount)} from ${an(x.from)} became ${mt(y.amount)} in ${an(y.to)}. Record as one transfer and take it off ${pn(x.person)}?`),T('نعم، تحويل واحد','Yes, one transfer'),t('cancel')))return;
  const [W,U]=joinOps(x,y);await data.saveAll(W);data.redraw();toast(T('✓ صار تحويل واحد، والأرصدة زي ما هي','✓ One transfer; balances unchanged'),{label:t('undo'),fn:async()=>{await data.saveAll(U);data.redraw()}})};
{const o=KINDS.person.top;KINDS.person.top=r=>box(r.id)+(o?o(r):'')}
