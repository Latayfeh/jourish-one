/* سجل التعديلات: كل تعديل = {i:رقمه, t:وقته, d:الجهاز, u:المستخدم, g:المجموعة, k:'نوع/رقم', f:{حقل:قيمة}, b:{حقل:[التعديلات اللي شافها قبله]}}
   النتيجة نفسها مهما كان ترتيب وصول التعديلات. إذا جهازين عدّلوا نفس الحقل وما شافوا بعض = تضارب، والاتنين بيضلوا. */
const later=(a,b)=>b.t-a.t||(a.i<b.i?1:-1);
export class Log{
  constructor(){this.seen=new Set();this.recs=new Map();this.ops=new Map();this.clock=0}
  tick(){return this.clock=Math.max(Date.now(),this.clock+1)}
  add(o){
    if(!o||this.seen.has(o.i)||typeof o.k!=='string'||!o.f)return false;
    this.seen.add(o.i);this.ops.set(o.i,o);this.clock=Math.max(this.clock,o.t);
    const r=this.recs.get(o.k)||this.recs.set(o.k,{g:o.g,f:new Map(),ops:[]}).get(o.k);
    r.ops.push(o);
    for(const f of Object.keys(o.f)){
      const F=r.f.get(f)||r.f.set(f,{heads:[],dead:new Set()}).get(f);
      for(const x of o.b?.[f]||[])F.dead.add(x);
      F.heads=[...F.heads,{i:o.i,t:o.t,d:o.d,u:o.u,v:o.f[f]}].filter(h=>!F.dead.has(h.i)).sort(later);
    }
    return true;
  }
  heads(k,f){return (this.recs.get(k)?.f.get(f)?.heads||[])}
  get(k){const r=this.recs.get(k);if(!r)return null;const o={id:k.slice(k.indexOf('/')+1)};let t=0;for(const [f,F] of r.f){const h=F.heads[0];if(h){o[f]=h.v;t=Math.max(t,h.t)}}o._t=t;return o}
  list(c,deleted=false){const L=[];for(const k of this.recs.keys())if(k.startsWith(c+'/')){const o=this.get(k);if(!!o._del===deleted)L.push(o)}return L}
  history(k){return (this.recs.get(k)?.ops||[]).sort((a,b)=>a.t-b.t)}
  /* شو كانت قيمة الحقل قبل هالتعديل (undefined = ما كان إله قيمة) */
  before(o,f){const L=(o.b?.[f]||[]).map(i=>this.ops.get(i)).filter(Boolean).sort(later);return L[0]?.f[f]}
  conflicts(){const L=[];for(const [k,r] of this.recs)for(const [f,F] of r.f)if(new Set(F.heads.map(h=>JSON.stringify(h.v))).size>1)L.push({k,f,heads:F.heads});return L}
}
