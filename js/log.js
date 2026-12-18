/* سجل التعديلات: كل تعديل = {i:رقمه, t:وقته, d:الجهاز, u:المستخدم, g:المجموعة, k:'نوع/رقم', f:{حقل:قيمة}, b:{حقل:[التعديلات اللي شافها قبله]}}
   النتيجة نفسها مهما كان ترتيب وصول التعديلات. إذا جهازين عدّلوا نفس الحقل وما شافوا بعض = تضارب، والاتنين بيضلوا. */
const later=(a,b)=>b.t-a.t||(a.i<b.i?1:-1);
export class Log{
  constructor(){this.seen=new Set();this.recs=new Map();this.by=new Map();this.memo=null;this.ops=new Map();this.clock=0}
  tick(){return this.clock=Math.max(Date.now(),this.clock+1)}
  add(o){
    if(!o||this.seen.has(o.i)||typeof o.k!=='string'||!o.f)return false;
    this.seen.add(o.i);this.ops.set(o.i,o);this.clock=Math.max(this.clock,o.t);
    let r=this.recs.get(o.k);
    if(!r){this.recs.set(o.k,r={g:o.g,f:new Map(),ops:[],o:null});const c=o.k.slice(0,o.k.indexOf('/'));(this.by.get(c)||this.by.set(c,new Map()).get(c)).set(o.k,r)}
    r.ops.push(o);r.o=null;this.memo=null;
    for(const f of Object.keys(o.f)){
      const F=r.f.get(f)||r.f.set(f,{heads:[],dead:new Set()}).get(f);
      for(const x of o.b?.[f]||[])F.dead.add(x);
      F.heads=[...F.heads,{i:o.i,t:o.t,d:o.d,u:o.u,v:o.f[f]}].filter(h=>!F.dead.has(h.i)).sort(later);
    }
    return true;
  }
  heads(k,f){return (this.recs.get(k)?.f.get(f)?.heads||[])}
  /* السجل الجاهز بيضل محفوظ (r.o) لحد ما ينضاف عليه تعديل. بيرجع نسخة، فاللي بيغيّرها ما بيأثر على غيره */
  make(k,r){const o={id:k.slice(k.indexOf('/')+1)};let t=0;for(const [f,F] of r.f){const h=F.heads[0];if(h){o[f]=h.v;t=Math.max(t,h.t)}}o._t=t;return r.o=o}
  get(k){const r=this.recs.get(k);return r?{...(r.o||this.make(k,r))}:null}
  /* نفس القائمة بتنطلب مئات المرات برسمة وحدة: بتنبنى مرة وبتنعاد لحد ما تخلص الرسمة أو ينضاف تعديل */
  list(c,deleted=false){
    if(!this.memo){this.memo=new Map();queueMicrotask(()=>{this.memo=null})}
    const q=c+(deleted?'|x':'');let L=this.memo.get(q);
    if(!L){L=[];const M=this.by.get(c);if(M)for(const [k,r] of M){const o=r.o||this.make(k,r);if(!!o._del===deleted)L.push({...o})}this.memo.set(q,L)}
    return L.slice();
  }
  history(k){return (this.recs.get(k)?.ops||[]).sort((a,b)=>a.t-b.t)}
  /* شو كانت قيمة الحقل قبل هالتعديل (undefined = ما كان إله قيمة) */
  before(o,f){const L=(o.b?.[f]||[]).map(i=>this.ops.get(i)).filter(Boolean).sort(later);return L[0]?.f[f]}
  conflicts(){const L=[];for(const [k,r] of this.recs)for(const [f,F] of r.f)if(F.heads.length>1&&new Set(F.heads.map(h=>JSON.stringify(h.v))).size>1)L.push({k,f,heads:F.heads});return L}
}
