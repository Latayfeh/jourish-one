/* الصورة الرمزية لأي سطر بالأشرطة والرسوم: صورة الشخص، شعار البنك أو الجهة، صورة العقار أو السيارة.
   بند البناء النصي بياخد صورة المعلم اللي معظم مصاريف البند إله. إذا ما في ولا صورة بالقائمة، ما بينزاد إشي. */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {pic,logoOf} from './records.js';
import {byName,HOOKW} from './faces.js';
import {PICS} from './rank.js';
import {esc} from './ui.js';
const live=k=>data.list(k).filter(r=>!r._del),P=id=>{const p=id&&data.get('person',id);return p&&!p._del?p:null};
let M=null;
/* البند ← الشخص، إذا إله 60% أو أكثر من مبالغه المعروف صاحبها */
export function itemWho(item){if(!M){const G=new Map();for(const x of live('cost')){if(!x.item||!x.amount?.n)continue;const w=x.who||(x.tx&&(data.get('tx',x.tx)?.person||data.get('tx',x.tx)?.who));if(!P(w))continue;const g=G.get(x.item)||G.set(x.item,new Map()).get(x.item);g.set(w,(g.get(w)||0)+Math.abs(x.amount.n))}
    M=new Map();for(const [i,g] of G){const [w,n]=[...g].sort((a,b)=>b[1]-a[1])[0];if(n>=[...g.values()].reduce((a,b)=>a+b,0)*.6)M.set(i,w)}setTimeout(()=>{M=null},400)}
  return P(M.get(item))||byName(item)}
const KS=['person','acct','prop','car','scar','semp','spart','stage'];
const real=h=>/<img/.test(h)?h:'';
export function picOf(l,h=''){
  for(const k of KS){const H=KINDS[k]?.home+'/';if(h.startsWith(H)){const r=data.get(k,h.slice(H.length).split(/[/?]/)[0]);const g=r&&real(pic(k,r));if(g)return g}}
  const c=/^cost\|q\|([^|]+)/.exec(h),w=c?itemWho(c[1]):byName(l);if(w){const g=real(pic('person',w));if(g)return g}
  const L=logoOf('org',c?c[1]:l);return L?real(pic('logo',{logo:[L]})):''}
/* لقائمة كاملة: اللي ما إله صورة بياخد دائرة بأول حرف، حتى الأسماء تضل على خط واحد */
PICS.of=L=>{const A=L.map(r=>r.r==='…'?'':picOf(r.l,r.h||''));return A.some(Boolean)?A.map((a,i)=>a||`<span class="av" aria-hidden="true">${esc([...L[i].l.replace(/[^\p{L}\p{N}]/gu,'')][0]||'•')}</span>`):A};
HOOKW.of=itemWho;
