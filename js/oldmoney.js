/* المرحلة 2ب: حسابات وحركات الموقعين القديمين ← أسطر بالشكل الموحّد (دفتر واحد).
   ما بنحسب ولا بنحفظ هون، بس بنترجم. الرصيد القديم بينحسب بنفس طريقة الموقع القديم للمطابقة. */
import {OLD} from './templates.js';
const s=x=>x==null?'':String(x).trim(),n=x=>+x||0;
const CC={UAE:'AE',Jordan:'JO',Palestine:'PS',Kuwait:'KW',USA:'US',KSA:'SA',Saudi:'SA',Qatar:'QA',Egypt:'EG',Turkey:'TR'};
const r2=x=>Math.round(x*1000)/1000;
export function moneyRows(S,site,add){
  const P=new Map((S.people||[]).map(p=>[p.id,s(p.name)])),pn=id=>P.get(id)||'',bal=new Map();
  if(site==='life'){
    const A=S.accounts||[];
    for(const a of A){let b=n(a.open);for(const t of S.tx||[]){if(t.to?.kind==='acct'&&t.to.id===a.id)b+=n(t.to.amt);if(t.frm?.kind==='acct'&&t.frm.id===a.id)b-=n(t.frm.amt)+n(t.fee)}
      const bank=s(a.bank),name=s(a.name),cash=bank.includes(OLD.cash)||a.kind==='cash',type=a.kind==='card'?'card':cash?'cash':'bank';
      add('accts',{oid:'life:'+a.id,name:bank&&!cash&&!name.includes(bank)?bank+' – '+name:name||bank,type,cc:CC[a.country]||(/^[A-Z]{2}$/.test(a.country)?a.country:''),coin:s(a.cur),bank:cash?'':bank,no:s(a.last4),open:n(a.open),memo:s(a.note),oldBal:r2(b),src:'life'})}
    for(const t of S.tx||[]){
      const f=t.frm||null,to=t.to||null,base={date:s(t.date).slice(0,10),memo:[s(t.desc),s(t.note)].filter(Boolean).join(' · '),item:s(t.cat),project:t.hb?'build':'',...(t.lease?{lease:'life:'+t.lease}:{}),...(t.car?{car:'life:'+t.car}:{}),...(t.trip?{trip:'life:'+t.trip}:{})},oid='life:'+t.id;
      const acc=x=>x&&x.kind==='acct'?'life:'+x.id:'',pp=x=>x&&x.kind==='party'?pn(x.id)||'?':'';
      const fa=acc(f),ta=acc(to),fp=pp(f),tp=pp(to);
      if(fa&&n(t.fee))add('txs',{...base,oid:oid+':fee',type:'out',amt:n(t.fee),cur:s(f.cur),from:fa,item:'',memo:OLD.fee+(base.memo?' · '+base.memo:'')});
      if(fa&&ta)add('txs',{...base,oid,type:'move',amt:n(f.amt),cur:s(f.cur),from:fa,to:ta,...(s(f.cur)!==s(to.cur)||n(f.amt)!==n(to.amt)?{got:n(to.amt),gotCur:s(to.cur)}:{})});
      else if(fa&&tp){if(s(f.cur)===s(to.cur))add('txs',{...base,oid,type:'ppl',dir:'give',moved:true,person:tp,amt:n(to.amt),cur:s(to.cur),from:fa});else{add('txs',{...base,oid,type:'ppl',dir:'give',person:tp,amt:n(to.amt),cur:s(to.cur)});add('txs',{...base,oid:oid+':acc',type:'out',amt:n(f.amt),cur:s(f.cur),from:fa,who:tp})}}
      else if(fp&&ta){if(s(f.cur)===s(to.cur))add('txs',{...base,oid,type:'ppl',dir:'take',moved:true,person:fp,amt:n(f.amt),cur:s(f.cur),to:ta});else{add('txs',{...base,oid,type:'ppl',dir:'take',person:fp,amt:n(f.amt),cur:s(f.cur)});add('txs',{...base,oid:oid+':acc',type:'in',amt:n(to.amt),cur:s(to.cur),to:ta,who:fp})}}
      else if(fa)add('txs',{...base,oid,type:'out',amt:n(f.amt),cur:s(f.cur),from:fa});
      else if(ta)add('txs',{...base,oid,type:'in',amt:n(to.amt),cur:s(to.cur),to:ta});
      else if(fp&&tp){add('txs',{...base,oid,type:'ppl',dir:'take',person:fp,amt:n(f.amt),cur:s(f.cur)});add('txs',{...base,oid:oid+':2',type:'ppl',dir:'give',person:tp,amt:n(to.amt),cur:s(to.cur)})}
      else if(tp)add('txs',{...base,oid,type:'ppl',dir:'give',person:tp,amt:n(to.amt),cur:s(to.cur)});
      else if(fp)add('txs',{...base,oid,type:'ppl',dir:'take',person:fp,amt:n(f.amt),cur:s(f.cur)});
    }
    /* الأملاك (المرحلة 3) */
    const KIND=OLD.kinds,EV=OLD.every;
    for(const p of (S.props||[]).filter(x=>x&&typeof x==='object'))add('props',{oid:'life:'+p.id,name:s(p.name)||'?',kind:(KIND.find(([a])=>s(p.kind).includes(a))||[0,'other'])[1],cc:CC[p.country]||'',location:s(p.location),value:n(p.value),cur:s(p.cur)});
    for(const l of (S.leases||[]).filter(x=>x&&typeof x==='object')){const ev=EV[s(l.every)]||+l.every||12,amt=n(l.amount)||(n(l.yearly)?Math.round(n(l.yearly)*ev/12*1000)/1000:0),ac=s(l.collect).replace(/^acct:/,'');
      add('leases',{oid:'life:'+l.id,prop:l.prop?'life:'+l.prop:'',unit:s(l.unit),tenant:pn(l.tenant),start:s(l.start).slice(0,10),end:s(l.end).slice(0,10),rent:amt,cur:s(l.cur),every:String(ev),paid:s(l.paidUntil).slice(0,10),acct:ac?'life:'+ac:'',deposit:n(l.deposit),status:s(l.status)===OLD.ended?'off':'on'})}
    for(const c of (S.cars||[]).filter(x=>x&&typeof x==='object')){const sold=!!(n(c.salePrice)||c.saleDate);const x={oid:'life:'+c.id,name:s(c.name)||'?',cc:CC[c.country]||'',status:sold?'sold':'use',cur:s(c.cur)||'AED',buyPrice:n(c.buyPrice),salePrice:n(c.salePrice)};
      for(const k of ['model','color','plate','insCo','parkName','otherName','seller','buyer'])if(s(c[k]))x[k]=s(c[k]);for(const k of ['regExp','insExp','parkExp','otherExp','buyDate','saleDate'])if(s(c[k]))x[k]=s(c[k]).slice(0,10);if(+c.year)x.year=+c.year;if(+c.km)x.km=+c.km;
      add('cars',x)}
    /* الشخص القديم: برقمه بالشجرة أو بجهات التعامل، وباسمه */
    const TN=new Map(((S.tree||{}).p||[]).filter(x=>x.pid).map(x=>[x.pid,x.id])),who=id=>id?{oids:[...(TN.get(id)?['life:t:'+TN.get(id)]:[]),'life:p:'+id],name:pn(id)}:null;
    for(const d of (S.docs||[]).filter(x=>x&&typeof x==='object')){const ty=s(d.type);add('docs',{oid:'life:'+d.id,who:who(d.person),type:(OLD.docTypes.find(([a])=>ty.includes(a))||[0,'other'])[1],tyName:ty,cc:CC[d.country]||'',num:s(d.num),issue:s(d.issue).slice(0,10),exp:s(d.exp).slice(0,10),issuer:s(d.issuer),memo:s(d.note)})}
    for(const p of (S.trips||[]).filter(x=>x&&typeof x==='object')){add('trips',{oid:'life:'+p.id,name:s(p.name)||s(p.dest)||'?',cc:CC[p.country]||'',city:s(p.dest),from:s(p.from).slice(0,10),to:s(p.to).slice(0,10),memo:s(p.note)});
      (p.items||[]).forEach((it,i)=>{if(!it||!n(it.amt))return;add('tripl',{oid:'life:tr:'+p.id+':'+(it.id||i),trip:'life:'+p.id,date:s(it.date).slice(0,10)||s(p.from).slice(0,10),amt:n(it.amt),cur:s(it.cur)||'AED',kind:it.pid?'ppl':it.dir==='in'?'in':'out',who:it.pid?who(it.pid):null,memo:[s(it.cat),s(it.desc),s(it.by)].filter(Boolean).join(' · ')})})}
    for(const d of S.deposits||[])add('deps',{oid:'life:'+d.id,bank:s(d.bank)||'?',cc:CC[d.country]||'',amt:n(d.amt),cur:s(d.cur),rate:n(d.rate),start:s(d.start),end:s(d.end),pay:s(d.pay)||'end',renew:!!d.renew&&d.renew!=='no',from:d.fromAcc?'life:'+d.fromAcc:'',intAcc:d.intAcc?'life:'+d.intAcc:'',no:s(d.no||d.num),memo:[s(d.desc),s(d.note)].filter(Boolean).join(' · ')});
    for(const x of S.stocks||[])add('stks',{oid:'life:'+x.id,company:s(x.company)||'?',sym:s(x.sym),market:s(x.market),shares:n(x.shares),price:n(x.price),cur:'AED',date:s(x.date).slice(0,10)});
    return;
  }
  /* Home: حسابات البنك + العُهد (كل صاحب عهدة حساب). الحركات المربوطة ببعض (link / bkLink) بتصير تحويل وحد */
  const set=S.settings||{},R=set.rates||{},baseCur=Object.keys(R).find(k=>+R[k]===1)||'ILS',A=set.accounts||[],B=S.bank||[],C=S.custody||[];
  for(const a of A){let b=n(a.open);for(const m of B){if(m.acc===a.id)b+=m.type==='in'?n(m.amt):-n(m.amt);if(m.type==='xfer'&&m.toAcc===a.id&&m.acc!==a.id)b+=n(m.toAmt)}
    add('accts',{oid:'home:'+a.id,name:s(a.name),type:'bank',cc:'PS',coin:s(a.cur),open:n(a.open),oldBal:r2(b),src:'home'})}
  const cus=[...new Set(C.map(x=>s(x.custodian)).filter(Boolean))],cid=x=>'home:cus:'+x;
  for(const c of cus){const b=C.filter(x=>s(x.custodian)===c).reduce((t,x)=>t+(x.type==='in'?n(x.amt):-n(x.amt)),0);add('accts',{oid:cid(c),name:OLD.cusOf+c,type:'cus',cc:'PS',coin:baseCur,hold:c,open:0,oldBal:r2(b),src:'home'})}
  const used=new Set(),byLink=new Map(),bid=new Map(B.map(m=>[m.id,m]));
  for(const x of [...B.map(m=>['b',m]),...C.map(m=>['c',m])])if(x[1].link)(byLink.get(x[1].link)||byLink.set(x[1].link,[]).get(x[1].link)).push(x);
  const date=x=>s(x.date).slice(0,10),memo=x=>[s(x.desc),s(x.note)].filter(Boolean).join(' · '),acc=m=>'home:'+m.acc;
  const pair=(oid,fr,frAmt,frCur,to,toAmt,toCur,x)=>add('txs',{oid,type:'move',date:date(x),amt:frAmt,cur:frCur,from:fr,to,...(frCur!==toCur||frAmt!==toAmt?{got:toAmt,gotCur:toCur}:{}),memo:memo(x),project:'build'});
  /* سحب من البنك لعهدة (bkLink) */
  for(const c of C)if(c.bkLink&&bid.get(c.bkLink)&&c.type==='in'){const m=bid.get(c.bkLink);pair('home:x:'+c.id,acc(m),n(m.amt),accCur(m),cid(s(c.custodian)),n(c.amt),baseCur,m);used.add(m.id);used.add(c.id)}
  function accCur(m){return s(A.find(a=>a.id===m.acc)?.cur)}
  for(const [L,xs] of byLink){
    const outs=xs.filter(([w,x])=>!used.has(x.id)&&x.type==='out'),ins=xs.filter(([w,x])=>!used.has(x.id)&&x.type==='in');
    if(outs.length!==1||ins.length!==1)continue;const [[wa,a]]=outs,[[wb,b]]=ins;
    pair('home:l:'+L,wa==='b'?acc(a):cid(s(a.custodian)),n(a.amt),wa==='b'?accCur(a):baseCur,wb==='b'?acc(b):cid(s(b.custodian)),n(b.amt),wb==='b'?accCur(b):baseCur,a);used.add(a.id);used.add(b.id);
  }
  for(const m of B){if(used.has(m.id))continue;const base={oid:'home:b:'+m.id,date:date(m),memo:memo(m),project:'build',cur:accCur(m),amt:n(m.amt)};
    if(m.type==='xfer')add('txs',{...base,type:'move',from:acc(m),to:'home:'+m.toAcc,...(accCur(m)!==s(A.find(a=>a.id===m.toAcc)?.cur)||n(m.amt)!==n(m.toAmt)?{got:n(m.toAmt),gotCur:s(A.find(a=>a.id===m.toAcc)?.cur)}:{})});
    else add('txs',{...base,type:m.type==='in'?'in':'out',[m.type==='in'?'to':'from']:acc(m),who:s(m.party)})}
  for(const c of C){if(used.has(c.id))continue;add('txs',{oid:'home:c:'+c.id,date:date(c),memo:memo(c),project:'build',cur:baseCur,amt:n(c.amt),type:c.type==='in'?'in':'out',[c.type==='in'?'to':'from']:cid(s(c.custodian)),item:s(c.cat),who:s(c.type==='in'?c.from:c.to)})}
}
