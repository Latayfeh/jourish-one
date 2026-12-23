/* المرحلة 2ب: حسابات وحركات الموقعين القديمين ← أسطر بالشكل الموحّد (دفتر واحد).
   ما بنحسب ولا بنحفظ هون، بس بنترجم. الرصيد القديم بينحسب بنفس طريقة الموقع القديم للمطابقة. */
import {OLD} from './templates.js';
const s=x=>x==null?'':String(x).trim(),n=x=>+x||0;
const CC={UAE:'AE',Jordan:'JO',Palestine:'PS',Kuwait:'KW',USA:'US',KSA:'SA',Saudi:'SA',Qatar:'QA',Egypt:'EG',Turkey:'TR'};
const r2=x=>Math.round(x*1000)/1000;
/* آخر ملف محل انقرا بالاستيراد: بيضل بالذاكرة بس، عشان شاشة المطابقة */
export const lastShop={s:null},lastSafe={s:null};
/* كل مفتاح ما إله سجل لحاله بينحفظ زي ما هو (للقراءة من الأرشيف)، عدا الخزنة وأي شي فيه كلمة سر أو مفتاح */
const DONE=new Set('shop,her,will,people,tree,atts,reg,mort,docs,props,accounts,leases,tx,cars,trips,occ,rates,pseq,ss,custx,settings,safe,vault,fresh,legacyHome'.split(',')),SECRET=/pass|pin|secret|token|dbx|key|vault|safe|crypt(?!o)/i;
function keepAll(S,site,pre,add){for(const k of Object.keys(S)){const v=S[k];if((site==='life'&&DONE.has(k))||SECRET.test(k)||k[0]==='_'||k==='atts'||k==='settings'||v==null||v===''||(typeof v==='object'&&!Object.keys(v).length))continue;
  add('lgcy',{oid:site+':lg:'+pre+k,name:pre+k,json:JSON.stringify(v,(q,x)=>typeof x==='string'&&x.startsWith('data:')&&x.length>2000?'':x)})}}
export function moneyRows(S,site,add){
  const P=new Map((S.people||[]).map(p=>[p.id,s(p.name)])),pn=id=>P.get(id)||'',bal=new Map();
  if(site==='life'){
    const A=S.accounts||[];
    for(const a of A){let b=n(a.open);for(const t of S.tx||[]){if(t.to?.kind==='acct'&&t.to.id===a.id)b+=n(t.to.amt);if(t.frm?.kind==='acct'&&t.frm.id===a.id)b-=n(t.frm.amt)+n(t.fee)}
      const bank=s(a.bank),name=s(a.name),cash=bank.includes(OLD.cash)||a.kind==='cash',type=a.kind==='card'?'card':cash?'cash':'bank';
      add('accts',{oid:'life:'+a.id,name:bank&&!cash&&!name.includes(bank)?bank+' – '+name:name||bank,type,cc:CC[a.country]||(/^[A-Z]{2}$/.test(a.country)?a.country:''),coin:s(a.cur),bank:cash?'':bank,no:s(a.last4),open:n(a.open),memo:s(a.note),oldBal:r2(b),src:'life'})}
    for(const t of S.tx||[]){
      const f=t.frm||null,to=t.to||null,base={date:s(t.date).slice(0,10),memo:[s(t.desc),s(t.note)].filter(Boolean).join(' · '),item:s(t.cat),project:t.hb?'build':'',...(s(t.fund)?{fund:s(t.fund)}:{}),...(t.lease?{lease:'life:'+t.lease}:{}),...(t.car?{car:'life:'+t.car}:{}),...(t.trip?{trip:'life:'+t.trip}:{}),...(t.prop?{prop:'life:'+t.prop}:{}),...(t.mem&&pn(t.mem)?{mem:pn(t.mem)}:{})},oid='life:'+t.id;
      const acc=x=>x&&x.kind==='acct'?'life:'+x.id:'',pp=x=>x&&x.kind==='party'?pn(x.id)||'?':'';
      const fa=acc(f),ta=acc(to),fp=pp(f),tp=pp(to),vv=(to?.kind==='party'&&to.via?pn(to.via):'')||(f?.kind==='party'&&f.via?pn(f.via):'');if(vv)base.via=vv;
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
    for(const p of (S.props||[]).filter(x=>x&&typeof x==='object'))add('props',{oid:'life:'+p.id,name:s(p.name)||'?',kind:(KIND.find(([a])=>s(p.kind).includes(a))||[0,'other'])[1],cc:CC[p.country]||'',location:s(p.location),value:n(p.value),cur:s(p.cur),buyDate:s(p.buyDate).slice(0,10),buyPrice:n(p.buyAmt),owner:s(p.owner),memo:s(p.note)});
    for(const l of (S.leases||[]).filter(x=>x&&typeof x==='object')){const ev=EV[s(l.every)]||+l.every||12,amt=n(l.amount)||(n(l.yearly)?Math.round(n(l.yearly)*ev/12*1000)/1000:0),ac=s(l.collect).replace(/^acct:/,'');
      add('leases',{oid:'life:'+l.id,prop:l.prop?'life:'+l.prop:'',unit:s(l.unit),tenant:pn(l.tenant),start:s(l.start).slice(0,10),end:s(l.end).slice(0,10),rent:amt,cur:s(l.cur),every:String(ev),paid:s(l.paidUntil).slice(0,10),acct:ac?'life:'+ac:'',deposit:n(l.deposit),status:s(l.status)===OLD.ended?'off':'on',memo:s(l.note)})}
    for(const c of (S.cars||[]).filter(x=>x&&typeof x==='object')){const sold=!!(n(c.salePrice)||c.saleDate)||c.status===OLD.carSold;const x={oid:'life:'+c.id,name:s(c.name)||'?',cc:CC[c.country]||'',status:sold?'sold':OLD.carOff.test(s(c.status))?'off':'use',cur:s(c.cur)||'AED',buyPrice:n(c.buyPrice),salePrice:n(c.salePrice)};
      if(s(c.note))x.memo=s(c.note);for(const k of ['cls','plateSrc','vin','regNo','engineNo','insPolicy','insType','model','color','plate','insCo','parkName','otherName','seller','buyer'])if(s(c[k]))x[k]=s(c[k]);for(const k of ['regExp','insExp','parkExp','otherExp','buyDate','saleDate'])if(s(c[k]))x[k]=s(c[k]).slice(0,10);if(+c.year)x.year=+c.year;if(+c.km)x.km=+c.km;
      add('cars',x);for(const i of Array.isArray(c.items)?c.items:[])if(i&&i.id&&n(i.amt))add('carx',{oid:'life:ci:'+c.id+':'+i.id,car:'life:'+c.id,date:s(i.date).slice(0,10),item:s(i.cat),desc:s(i.desc),by:s(i.by),amt:n(i.amt),cur:s(i.cur)||s(c.cur)||'AED'})}
    /* الشخص القديم: برقمه بالشجرة أو بجهات التعامل، وباسمه */
    const TN=new Map(((S.tree||{}).p||[]).filter(x=>x.pid).map(x=>[x.pid,x.id])),who=id=>id?{oids:[...(TN.get(id)?['life:t:'+TN.get(id)]:[]),'life:p:'+id],name:pn(id)}:null;
    for(const d of (S.docs||[]).filter(x=>x&&typeof x==='object')){const ty=s(d.type);add('docs',{oid:'life:'+d.id,who:who(d.person),type:(OLD.docTypes.find(([a])=>ty.includes(a))||[0,'other'])[1],tyName:ty,cc:CC[d.country]||'',num:s(d.num),issue:s(d.issue).slice(0,10),exp:s(d.exp).slice(0,10),issuer:s(d.issuer),memo:s(d.note)})}
    {const po=id=>id?{name:s((S.people||[]).find(p=>p.id===id)?.name)||s(((S.tree||{}).p||[]).find(p=>p.id===id)?.full),oids:['life:p:'+id,'life:t:'+id]}:null;
     for(const o of S.occ||[])if(o&&o.id)add('events',{oid:'life:oc:'+o.id,date:s(o.date).slice(0,10),type:s(o.type),title:s(o.title),who:po(o.person),role:s(o.role),dir:o.dir==='in'||o.dir==='got'?'got':'gave',gift:s(o.gift),amt:n(o.amt),cur:s(o.cur),place:s(o.place),memo:s(o.note)});
     for(const e of S.edu||[])if(e&&e.id)add('edu',{oid:'life:ed:'+e.id,who:po(e.pid),date:s(e.date).slice(0,10),school:s(e.school),grade:s(e.grade),year:s(e.year),cat:s(e.cat),amt:n(e.amt),cur:s(e.cur)||'AED',memo:s(e.note)});
     const CATS=['med','tel','ins','debt','inst','where','online'],em=S.emerg;if(em)for(const x of em.items||[])if(x&&x.id){const ci=(OLD.emCats||[]).indexOf(s(x.cat));add('will',{oid:'life:em:'+x.id,part:'emerg',cat:CATS[ci]||'inst',title:s(x.title)||'?',who:po(x.person),text:s(x.detail)})}
     const wl=S.will;if(wl&&typeof wl==='object'){const me=wl.me||{};if(s(me.name))add('will',{oid:'life:wm',part:'me',title:s(me.name),text:[me.origin,me.res,me.idNo,me.pass,wl.date].map(s).filter(Boolean).join(' · ')});
      for(const h of wl.heirs||[])if(h&&h.id)add('will',{oid:'life:wh:'+h.id,part:'heir',title:s(h.name)||'?',who:po(h.pid),rel:s(h.rel),shares:s(h.shares)});
      for(const a of wl.assets||[])if(a&&a.id)add('will',{oid:'life:wa:'+a.id,part:'asset',title:s(a.name)||'?',loc:s(a.loc),shares:s(a.total),text:[s(a.note),...Object.entries(a.own||{}).map(([k,v])=>s((wl.heirs||[]).find(h=>h.id===k)?.name)+': '+s(v))].filter(Boolean).join(' · ')});
      for(const c of wl.conds||[])if(c&&c.id)add('will',{oid:'life:wc:'+c.id,part:'cond',title:s(c.title)||'?',text:s(c.text)});
      for(const [k,v] of Object.entries(wl.roles||{}))if(s(v))add('will',{oid:'life:wr:'+k,part:'role',title:OLD.wlRoles?.[k]||k,rel:k,text:s(v),who:po(s(v))})}
     for(const d of S.daily||[])if(d&&d.id&&d.st!=='p'&&n(d.amt)){const T=d.tpl||{},fa=T.frm?.kind==='acct'?T.frm.id:'',ta=T.to?.kind==='acct'?T.to.id:'';add('jd',{oid:'life:dy:'+d.id,dir:ta&&!fa?'in':'out',date:s(d.date).slice(0,10),acct:fa||ta?'life:'+(fa||ta):'',amt:n(d.amt),cur:s(d.cur)||'AED',item:s(d.cat),memo:[s(d.desc),s(d.note)].filter(Boolean).join(' · ')})}
     /* الإرث والوصية زي ما هم (للشاشة المنقولة حرفياً من القديم) + نسخة قراءة من اللي بيحتاجوه */
     /* أقسام القديم زي ما هي (الإرث، الوصية، الوفيات، الوثائق، السيارات، الأشخاص ومرفقاتهم) للشاشات المنقولة حرفياً؛ كل مفتاح بسجل */
     {const cut=o=>JSON.stringify(o,(k,v)=>typeof v==='string'&&v.length>300000?'':v);
      for(const k of ['shop','her','will','people','tree','atts','reg','mort','docs','props','accounts','leases','tx','cars','trips','occ','recur','rates','pseq','ss','custx'])if(S[k]!==undefined&&S[k]!==null)add('lgcy',{oid:'life:lg:'+k,name:k,json:cut(S[k])});
      add('lgcy',{oid:'life:lg:settings',name:'settings',json:cut(S.settings||{})});}
     keepAll(S,'life','o:',add);
     for(const r of S.recur||[])if(r&&r.id&&r.tpl){const f=r.tpl.frm,o=r.tpl.to,leg=f||o;if(!leg||!n(leg.amt))continue;const ev=EV[s(r.every)],party=o?.kind==='party'?o.id:f?.kind==='party'?f.id:'',ac=f?.kind==='acct'?f.id:o?.kind==='acct'?o.id:'';
      add('recs',{oid:'life:rc:'+r.id,name:s(r.title)||'?',type:o?.kind==='party'?'ppl':f?.kind==='acct'?'out':'in',amt:n(leg.amt),cur:s(leg.cur),every:String(ev||1),day:+s(r.next).slice(8,10)||1,start:s(r.next).slice(0,10),end:s(r.end).slice(0,10),acct:ac?'life:'+ac:'',person:party?pn(party):'',item:s(r.tpl.cat),lease:r.tpl.lease?'life:'+r.tpl.lease:'',off:r.active===false,memo:[ev||!s(r.every)?'':s(r.every),s(r.tpl.desc)===s(r.title)?'':s(r.tpl.desc),s(r.tpl.note)].filter(Boolean).join(' · ')})}
     for(const v of S.vals||[])if(v&&v.id)add('vals',{oid:'life:vl:'+v.id,desc:s(v.desc)||'?',qty:n(v.qty),wt:n(v.wt),kar:s(v.kar),date:s(v.date).slice(0,10),cost:n(v.cost),cur:s(v.cur)||'AED',place:s(v.place),owner:s(v.owner),memo:s(v.note)});
     /* المفكرة القديمة ← المفكرة */
     for(const m of S.memo||[])if(m&&m.id&&(s(m.title)||s(m.text)))add('memo',{oid:'life:mm:'+m.id,date:s(m.date).slice(0,10),title:s(m.title)||s(m.text).split('\n')[0].slice(0,80),body:[s(m.text),s(m.place)].filter(Boolean).join('\n')});
     const HR=S.her;if(HR&&typeof HR==='object'){
      for(const l of HR.lands||[])if(l&&l.id){const o={oid:'life:hl:'+l.id,no:n(l.no)||'',loc:s(l.loc)||'?',area:n(l.area)||'',olive:n(l.olive)||'',rows:n(l.rows)||'',status:s(l.status)};for(const i of [1,2,3,4,5]){o['s'+i]=s(l['s'+i]);o['x'+i]=s(l['x'+i]);o['t'+i]=s(l['t'+i])}add('hland',o)}
      for(const d of HR.deeds||[])if(d&&d.id)add('hdeed',{oid:'life:hd:'+d.id,no:n(d.no)||'',title:s(d.title)||'?',loc:s(d.loc),dateTxt:s(d.dateTxt),rel:s(d.rel),holder:s(d.holder),memo:s(d.note)});
      for(const f of HR.fam||[])if(f&&f.id)add('heir',{oid:'life:hf:'+f.id,short:s(f.short||f.name)||'?',role:s(f.role),who:f.pid?po(f.pid):null,order:n(f.order)||'',name:s(f.name),nameEn:s(f.nameEn),nameP:s(f.nameP),nat:s(f.nat),memo:[s(f.note),f.dob?'🎂 '+s(f.dob):'',f.dod?'🕊 '+s(f.dod):''].filter(Boolean).join(' · ')});
      for(const x of HR.extra||[])if(x&&x.id)add('hext',{oid:'life:hx:'+x.id,owner:s(x.owner)||'?',loc:s(x.loc),area:n(x.area)||'',olive:n(x.olive)||'',partners:(x.partners||[]).map(s).join(', ')})}
     const SF=S.safe;if(SF&&typeof SF==='object'){lastSafe.s=SF;const P=new Map((SF.pages||[]).map(p=>[p.id,p]));for(const p of SF.pages||[])if(p&&p.id)add('spage',{oid:'life:fp:'+p.id,name:s(p.name)||'?',amt:n(p.open),cur:s(p.cur)||'AED',openDate:s(p.openDate).slice(0,10)});
      for(const m of SF.moves||[])if(m&&m.id&&n(m.amt)&&P.has(m.page))add('smove',{oid:'life:fm:'+m.id,page:'life:fp:'+m.page,type:m.type==='out'?'out':'in',date:s(m.date).slice(0,10),amt:n(m.amt),cur:s(P.get(m.page).cur)||'AED',party:s(m.party),cat:s(m.cat),desc:s(m.desc),memo:s(m.note)})}
     const SH=S.shop;if(SH&&typeof SH==='object'){lastShop.s=SH;const sc=s(SH.cur)||'AED',A=new Map((SH.acc||[]).map(a=>[a.id,a]));
      for(const a of SH.acc||[])if(a&&a.id)add('sbox',{oid:'life:sa:'+a.id,name:s(a.ar||a.nm||a.en||a.id),kind:['bank','cash','rcv','held','cap','usa'].includes(a.k)?a.k:'held',amt:0,cur:sc,memo:s(a.note)});
      for(const c of SH.cars||[])if(c&&c.id)add('scar',{oid:'life:sc:'+c.id,pic:s(c.pic),name:s(c.nm||c.no||c.plate)||'?',no:s(c.ser??c.no),lot:s(c.lot),vin:s(c.vin),plate:s(c.plate),yr:s(c.yr),cont:s(c.ct),pd:s(c.pd).slice(0,10),st:s(c.st),usd:c.usd?String(c.usd):'',cost:n(c.aed)+n(c.cost),sold:n(c.sold&&typeof c.sold==='object'?c.sold.p:c.sold),sd:s(c.sold?.d).slice(0,10),buyer:s(c.sold?.b),parts:(Array.isArray(c.parts)?c.parts:[]).map(p=>Array.isArray(p)&&p[0]?s(p[0])+(n(p[4])?' ('+n(p[4])+')':''):'').filter(Boolean).join('\n'),cur:sc,memo:s(c.note)});
      for(const e of SH.emp||[])if(e&&e.id)add('semp',{oid:'life:se:'+e.id,name:s(e.nm)||'?',job:s(e.job),from:s(e.from).slice(0,10),to:s(e.to).slice(0,10),iq:s(e.iq).slice(0,10),pp:s(e.pp).slice(0,10),nat:s(e.nat),amt:n(e.sal),cur:sc,memo:s(e.note)});
      for(const p of SH.pt||[])if(p&&p.id)add('spart',{oid:'life:sp:'+p.id,name:s(p.ar||p.nm||p.en)||'?',loc:s(p.loc),share:s(p.sh),debt:n(p.debt),box:p.cap&&A.has(p.cap)?'life:sa:'+p.cap:'',amt:0,cur:s(p.cur)||sc,memo:s(p.note)});
      for(const c of SH.cont||[])if(c&&c.id)add('scont',{oid:'life:sk:'+c.id,code:s(c.id),name:s(c.nm),no:s(c.no),d:s(c.d).slice(0,10),st:s(c.st)});const CN=new Map();
      const TI=new Set((SH.tx||[]).map(t=>t.id));for(const b of SH.bank||[])if(b&&!(b.x&&TI.has(b.x))&&n(b.v))add('shop',{oid:'life:sb:'+(b.id||b.d+':'+b.v),type:n(b.v)>0?'bkin':'bkout',date:s(b.d).slice(0,10),amt:Math.abs(n(b.v)),cur:sc,memo:s(b.ds||b.n)});
      for(const x of SH.tx||[])if(x&&x.id&&(n(x.a)||x.k==='set')){const k=['in','out','tr','sal','cap','draw','set'].includes(x.k)?x.k:'out';add('shop',{oid:'life:st:'+x.id,type:k,date:s(x.d||x.date).slice(0,10),box:x.acc&&A.has(x.acc)?'life:sa:'+x.acc:'',to:(T=>T&&A.has(T)?'life:sa:'+T:'')(typeof x.to==='object'&&x.to?x.to.id||x.to.acc:x.to),cin:k==='in'?s(x.c):'',cout:k==='out'?s(x.c):'',emp:x.em?'life:se:'+x.em:'',car:x.car?'life:sc:'+x.car:'',amt:n(x.a),cur:sc,usd:x.usd?String(x.usd)+(x.rate?' @ '+x.rate:''):'',cont:CN.get(x.ct)||s(x.ct),party:s(x.pa),pt:x.pt?'life:sp:'+x.pt:'',us:x.us?1:'',memo:s(x.ds||x.desc||x.note)})}}
     const zk=S.zakat;if(zk)for(const [i,p] of (zk.paid||[]).entries())if(p&&n(p.amt))add('zakat',{oid:'life:zk:'+(p.id||i+':'+p.date),date:s(p.date).slice(0,10),hawl:s(p.hawl).slice(0,10),amt:n(p.amt),cur:s(p.cur)||'AED',to:s(p.to),memo:s(p.note)});
     const dw=S.diwan;if(dw)for(const p of dw.pays||[])if(p&&p.id)add('diwan',{oid:'life:dw:'+p.id,date:s(p.date).slice(0,10),kind:s(p.kind),year:s(p.year),amt:n(p.amt),cur:s(p.cur)||s(dw.cur)||'JOD',memo:s(p.note)});
     const cr=S.crypto;if(cr){for(const c of cr.coins||[])if(c&&c.sym)add('crypto',{oid:'life:cc:'+c.sym,kind:'coin',sym:s(c.sym),date:s(c.from).slice(0,10),bq:n(c.bq),bu:n(c.bu),sq:n(c.sq),su:n(c.su),memo:s(c.to)?'→ '+s(c.to).slice(0,10):''});
      for(const d of cr.deps||[])if(d&&d.id)add('crypto',{oid:'life:cd:'+d.id,kind:'dep',date:s(d.date).slice(0,10),amt:n(d.amt),memo:s(d.note)});
      if(n(cr.bal))add('crypto',{oid:'life:cb',kind:'bal',date:s(cr.balDate).slice(0,10),amt:n(cr.bal),memo:s(cr.src)})}}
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
  const LO=new Map(),pair=(oid,fr,frAmt,frCur,to,toAmt,toCur,x)=>add('txs',{oid,type:'move',date:date(x),amt:frAmt,cur:frCur,from:fr,to,...(frCur!==toCur||frAmt!==toAmt?{got:toAmt,gotCur:toCur}:{}),memo:memo(x),project:'build'});
  /* سحب من البنك لعهدة (bkLink) */
  for(const c of C)if(c.bkLink&&bid.get(c.bkLink)&&c.type==='in'){const m=bid.get(c.bkLink);pair('home:x:'+c.id,acc(m),n(m.amt),accCur(m),cid(s(c.custodian)),n(c.amt),baseCur,m);used.add(m.id);used.add(c.id)}
  function accCur(m){return s(A.find(a=>a.id===m.acc)?.cur)}
  for(const [L,xs] of byLink){
    const outs=xs.filter(([w,x])=>!used.has(x.id)&&x.type==='out'),ins=xs.filter(([w,x])=>!used.has(x.id)&&x.type==='in');
    if(outs.length!==1||ins.length!==1)continue;const [[wa,a]]=outs,[[wb,b]]=ins;
    LO.set(L,'home:l:'+L);pair('home:l:'+L,wa==='b'?acc(a):cid(s(a.custodian)),n(a.amt),wa==='b'?accCur(a):baseCur,wb==='b'?acc(b):cid(s(b.custodian)),n(b.amt),wb==='b'?accCur(b):baseCur,a);used.add(a.id);used.add(b.id);
  }
  for(const m of B){if(used.has(m.id))continue;if(m.link&&!LO.has(m.link))LO.set(m.link,'home:b:'+m.id);const base={oid:'home:b:'+m.id,date:date(m),memo:memo(m),project:'build',cur:accCur(m),amt:n(m.amt)};
    if(m.type==='xfer')add('txs',{...base,type:'move',from:acc(m),to:'home:'+m.toAcc,...(accCur(m)!==s(A.find(a=>a.id===m.toAcc)?.cur)||n(m.amt)!==n(m.toAmt)?{got:n(m.toAmt),gotCur:s(A.find(a=>a.id===m.toAcc)?.cur)}:{})});
    else add('txs',{...base,type:m.type==='in'?'in':'out',[m.type==='in'?'to':'from']:acc(m),who:s(m.party)})}
  for(const c of C){if(used.has(c.id)){if(c.link&&!LO.has(c.link))LO.set(c.link,'home:x:'+c.id);continue}if(c.link&&!LO.has(c.link))LO.set(c.link,'home:c:'+c.id);add('txs',{oid:'home:c:'+c.id,date:date(c),memo:memo(c),project:'build',cur:baseCur,amt:n(c.amt),type:c.type==='in'?'in':'out',[c.type==='in'?'to':'from']:cid(s(c.custodian)),item:s(c.cat),who:s(c.type==='in'?c.from:c.to)})}
  /* الحوالات القديمة: سجل بس، ما بتأثر على رصيد؛ اللي انسجّلت كإيداع بتنربط بحركة البنك */
  {const TF=new Map();for(const m of B)if(m.tf)TF.set(m.tf,'home:b:'+m.id);const ST=OLD.remitSt;
   for(const x of S.transfers||[])if(x&&n(x.sent))add('remit',{oid:'home:tf:'+x.id,date:s(x.date).slice(0,10),fromCc:CC[x.fromCountry]||'',fromBank:s(x.fromBank),toCc:CC[x.toCountry]||'',toBank:s(x.toBank),toWho:s(x.toPerson),sent:n(x.sent),sentCur:s(x.sentCur),rate:n(x.rate),got:n(x.recv),gotCur:s(x.recvCur),fee:n(x.fee),status:ST[s(x.status)]||'done',ref:s(x.ref),memo:[s(x.desc),s(x.note),s(x.custodian)].filter(Boolean).join(' · '),tx:TF.get(x.id)||''})}
  keepAll(S,'home','h:',add);
  /* إيجارات المحلات: عقار واحد، عقد لكل مستأجر، وسجل دفعات ما بيلمس الأرصدة (المصاري داخلة أصلاً بالعُهد أو البنك) */
  {const RN=(S.rent||[]).filter(x=>x&&x.id),RP=(S.rentPays||[]).filter(x=>x&&n(x.amt)),ids=new Set(RN.map(x=>x.id));if(RN.length)add('props',{oid:'home:rent',name:OLD.rentProp,kind:'shop',cc:'PS',location:'',value:0,cur:baseCur});
   for(const r of RN){const pd=RP.filter(p=>p.tenant===r.id).reduce((a,p)=>a+n(p.amt),0);add('leases',{oid:'home:rn:'+r.id,prop:'home:rent',unit:s(r.shop)?OLD.rentUnit+s(r.shop):'',tenant:s(r.name),start:s(r.start).slice(0,10),end:s(r.end).slice(0,10),rent:n(r.rent),cur:baseCur,every:'12',paid:n(r.rent)-pd<=0.5?s(r.end).slice(0,10):'',acct:'',deposit:0,status:s(r.status)===OLD.ended?'off':'on',memo:s(r.activity)})}
   for(const p of RP)if(ids.has(p.tenant))add('rentp',{oid:'home:rp:'+p.id,lease:'home:rn:'+p.tenant,date:date(p),amt:n(p.amt),cur:baseCur,how:s(p.how),ref:s(p.ref),by:s(p.by),memo:s(p.note),tx:p.link?LO.get(p.link)||'':''});
   for(const x of S.land||[])if(x&&n(x.amt))add('landp',{oid:'home:ln:'+x.id,date:date(x),desc:s(x.desc)||'?',amt:n(x.amt),cur:baseCur,src:s(x.src),cat:s(x.cat),memo:[s(x.cur)&&s(x.cur)!==baseCur&&n(x.orig)?x.orig+' '+x.cur:'',s(x.note)].filter(Boolean).join(' · ')})}
  /* المرحلة 5: المراحل بتواريخها وأقسامها، وكل مصروف موزّع عليها بنفس حساب الموقع القديم (_sg من v107) */
  const G=S._sg;if(!G)return;const E=new Map((S.expenses||[]).map(e=>[e.id,e])),VN=new Map((S.vendors||[]).map(v=>[v.id,s(v.name)])),LV=new Map((S.vledger||[]).filter(x=>x.link).map(x=>[x.link,x.vendor])),VW=id=>id?{name:VN.get(id)||'',vid:id}:null,nz=x=>s(x).replace(/\s+/g,' ').trim(),VB=new Map((S.vendors||[]).map(v=>[nz(v.name),v.id]));
  const partOf=nm=>{if(!nm)return '';const h=OLD.parts.filter(([,w])=>w.some(x=>nm.includes(x)));return h.length===1?h[0][0]:''};
  const tot=new Map();for(const [,sid,a,sub] of G.alloc)if(!sub)tot.set(sid,(tot.get(sid)||0)+n(a));
  for(const x of G.stages){add('stg',{oid:'home:sg:'+x.id,name:s(x.name)||'?',part:x.gen?'all':partOf(s(x.name)),gen:!!x.gen,from:s(x.from).slice(0,10),to:s(x.to).slice(0,10),memo:s(x.note),total:Math.round((tot.get(x.id)||0)*100)/100});
    for(const p of x.parts||[])add('stg',{oid:'home:sg:'+p.id,name:s(p.name)||'?',parent:'home:sg:'+x.id,part:partOf(s(p.name)),from:s(p.from).slice(0,10),to:s(p.to).slice(0,10),memo:s(p.note)})}
  const sub=new Map();for(const [eid,pid,a,isSub] of G.alloc)if(isSub)sub.set(eid,pid);
  for(const [eid,sid,a,isSub] of G.alloc){if(isSub)continue;const e=E.get(eid);if(!e)continue;const p=sub.get(eid),par=G.stages.find(x=>x.id===sid);
    add('cost',{oid:'home:e:'+eid+':'+sid,top:'home:sg:'+sid,stage:'home:sg:'+(p&&(par?.parts||[]).some(q=>q.id===p)?p:sid),date:s(e.date).slice(0,10),amt:n(a),cur:baseCur,item:s(e.cat),memo:[s(e.desc),s(e.note)].filter(Boolean).join(' · '),who:VW(LV.get(e.link)),tx:e.link?LO.get(e.link)||'':''})}
  for(const x of S.sgItems||[])if(x&&s(x.name))add('deal',{oid:'home:gi:'+x.id,who:VB.has(nz(x.who))?VW(VB.get(nz(x.who))):{name:s(x.who)},stage:x.sg?'home:sg:'+x.sg:'',name:s(x.name),unit:s(x.unit),qE:n(x.qE),pE:n(x.pE),qA:n(x.qA),pA:n(x.pA),memo:s(x.note)});
  for(const x of S.matInv||[])if(x&&n(x.amt))add('mat',{oid:'home:mi:'+(x.id||x.date)+':'+s(x.sup),ty:['inv','pay','ret','rcv'].includes(x.ty)?x.ty:'inv',who:s(x.sup)?{name:s(x.sup)}:null,date:s(x.date).slice(0,10),amt:n(x.amt),cur:baseCur,inv:s(x.no||x.ref||x.id),items:(x.items||[]).map(i=>s(i.n)).filter(Boolean).join(', '),memo:s(x.note)});
  for(const b of S.budget||[])if(b&&n(b.est)){const ok=G.stages.some(x=>x.id===b.phase||(x.parts||[]).some(p=>p.id===b.phase)),ph=(set.phases||[]).find(p=>p.id===b.phase);/* المرحلة القديمة (أولى/ثانية) مش من مراحل البناء: البند بيدخل بلا مرحلة واسمها بالملاحظات */
    add('est',{oid:'home:bg:'+b.id,stage:ok?'home:sg:'+b.phase:'',item:s(b.cat)||'?',amt:n(b.est),cur:baseCur,memo:[ok||!ph?'':[ph.name,ph.desc].map(s).filter(Boolean).join(' – '),s(b.note)].filter(Boolean).join(' · ')})}
  for(const x of S.vledger||[])if(x&&(n(x.owed)||n(x.paid)))add('vbill',{oid:'home:v:'+x.id,who:VW(x.vendor),date:s(x.date).slice(0,10),owed:n(x.owed),paid:n(x.paid),cur:baseCur,memo:s(x.desc),tx:x.link?LO.get(x.link)||'':''});
}