/* رسالة شرح قصيرة لما يقرّب الماوس من أي خانة أو خيار بشاشات الإدخال. ما بتمسك الكبسة وبتروح لحالها.
   الترتيب: شرح الخيار، وإلا شرح الخانة، وإلا شرح عام حسب نوع الخانة. */
import {fieldsOf} from './kinds.js';
import {GROUPS} from './map.js';
import {prefs} from './prefs.js';
const TYPE={
  text:['اكتبها بإيدك. إذا كتبت زيها قبل، بتطلعلك تحتها لتختارها.','Type it. Earlier entries are suggested.'],
  long:['اكتب أي تفاصيل بدك تتذكرها بعدين.','Any details you want to remember.'],
  person:['اكتب أول الاسم واختاره من القائمة. إذا مش موجود بتقدر تضيفه من هون.','Type the first letters and pick the name, or add it here.'],
  acct:['اختار الحساب أو الصندوق من القائمة.','Pick the account or box.'],
  money:['اكتب الرقم، وتأكد من العملة اللي جنبه.','Enter the amount and check the currency beside it.'],
  date:['تاريخ الحدث الحقيقي، حتى لو قديم.','The real date, even if it is old.'],
  pick:['اختار من القائمة، أو اكتب اسم جديد لتضيفه.','Pick from the list or type a new one.'],
  tags:['بتقدر تختار أكثر من واحد.','You can choose more than one.'],
  rec:['اربطها بسجل موجود عندك. ابحث باسمه.','Link it to an existing record.'],
  country:['اختار الدولة.','Pick the country.'],coin:['اختار العملة.','Pick the currency.'],
  int:['اكتب رقم صحيح.','Enter a whole number.'],
  yes:['اكبس لتبدّل بين «نعم» و«لا».','Press to switch between yes and no.'],
  select:['اكبس على الخيار المناسب.','Press the option that fits.'],flags:['اكبس على كل اللي بينطبق.','Press all that apply.'],
  files:['حط صورة أو ملف: من الجهاز، أو لصق، أو اسحبه لهون.','Add a photo or file: browse, paste or drop.']
};
/* نوع.خانة أو نوع.خانة.خيار */
const F={
  'tx.type.out':['مصاري طلعت من حسابك: مصروف أو مشتريات. رصيد الحساب بينقص.','Money you spent. The account goes down.'],
  'tx.type.in':['مصاري دخلت على حسابك: راتب أو إيجار. رصيد الحساب بيزيد.','Money you received. The account goes up.'],
  'tx.type.move':['نقلت مصاري من حساب إلك لحساب ثاني إلك. مش مصروف.','Between your own accounts. Not spending.'],
  'tx.type.ppl':['دين أو سلفة مع شخص: بيبيّن مين إله عند مين.','A debt or advance with a person: who owes whom.'],
  'tx.person':['الشخص الثاني، مش إنت. اكتب أول اسمه واختاره.','The other person, not you.'],
  'tx.dir.give':['إنت أعطيته أو دفعت عنه. بيصير عليه هالمبلغ إلك.','You gave or paid for them. They owe you.'],
  'tx.dir.take':['هو أعطاك أو دفع عنك، أو رجّعلك مصاري. بينقص من اللي عليه.','They gave or paid for you, or paid you back.'],
  'tx.via':['اتركها فاضية، إلا إذا حدا ثالث سلّم أو استلم المصاري عنك. ما بتغيّر الرصيد.','Leave empty unless a third person handled the money.'],
  'tx.moved':['لا = للتسجيل بس، ورصيد حساباتك ما بيتغيّر (للحركات القديمة). نعم = بينخصم أو بينزاد على الحساب اللي بتختاره.','No: record only, balances stay (for old entries). Yes: the chosen account changes.'],
  'tx.date':['يوم ما صارت الحركة فعلاً، حتى لو قديم.','The day it really happened.'],
  'tx.amount':['المبلغ زي ما طلع أو دخل، بعملته الأصلية.','The amount in its original currency.'],
  'tx.from':['الحساب اللي طلعت منه المصاري. رصيده بينقص بهالمبلغ.','The account the money left.'],
  'tx.to':['الحساب اللي دخلت عليه المصاري. رصيده بيزيد بهالمبلغ.','The account the money entered.'],
  'tx.got':['إذا الحسابين بعملتين مختلفتين: اكتب قديش وصل للحساب الثاني.','If the currencies differ: what arrived.'],
  'tx.item':['على شو المصروف أو القبض؟ منه بتطلع التقارير.','What it was for. Reports use it.'],
  'tx.who':['اختياري: لمين دفعت أو من مين قبضت. للعلم، ومش دين.','Optional: who you paid or got it from. Not a debt.'],
  'tx.memo':['جملة قصيرة تذكّرك شو كانت، زي «سلفة كاش». بتطلع بالكشف.','A short reminder. It shows on statements.'],
  'tx.project':['بس إذا الحركة لمشروع معيّن، لأنها بتنحسب عليه. غير هيك اتركها فاضية.','Only if it belongs to a project. Otherwise leave empty.'],
  'tx.prop':['بس إذا الحركة عن شقة أو محل أو أرض، وبتطلع بحساب العقار.','Only if it concerns a property.'],
  'tx.mem':['بس إذا المصروف على فرد من العائلة، وبيطلع بتقريره.','Only if spent on a family member.'],
  'tx.car':['بس إذا المصروف على سيارة، وبينحسب من كلفتها.','Only if spent on a car.'],
  'tx.trip':['بس إذا الحركة تابعة لسفرة.','Only if it belongs to a trip.'],
  'tx.recur':['بس إذا هاي دفعة من الدفعات المتكررة المسجّلة عندك.','Only if it is one of your recurring payments.'],
  'tx.chq':['رقم الشيك أو رقم المرجع من البنك.','Cheque or bank reference number.'],
  'jd.acct':['الحساب بينخصم منه أو بيزيد لما ترحّل المسودة، مش هلأ.','The account changes when you post the draft, not now.']
};
const W={xfer:['المصاري طلعت من البنك: تحويل أو صرّاف.','From the bank.'],card:['دفعت بالبطاقة.','Paid by card.'],cash:['دفعت كاش من صندوق.','Paid in cash from a box.'],chq:['شيك مكتوب من حساب البنك.','A cheque from the bank account.'],cus:['من مصاري إلك مع حدا.','From your money held by someone.'],wallet:['من محفظة إلكترونية.','From an e-wallet.']};
const AP={cc:['دولة الحساب.','The account’s country.'],b:['أي بنك؟','Which bank?'],a:['اكبس لتختار هالحساب. الرقم هو رصيده هلأ.','Press to pick this account. The figure is its balance now.'],open:['غيّر الحساب المختار.','Change the account.']};
const A={
  fSave:['بيحفظ الحركة ويسكّر الشاشة.','Saves and closes.'],fSaveNew:['بيحفظ ويفتحلك شاشة فاضية لحركة ثانية.','Saves and opens an empty form.'],fClear:['بيفضّي كل الخانات. ما بيحذف شي محفوظ.','Empties the form. Saved data is untouched.'],
  fDrop:['بيتجاهل اللي كتبته وما حفظته.','Drops what you typed and did not save.'],fOpen:['بيفتح ملفه لتعدّله، وبترجع لهون.','Opens the record to edit, then returns.'],fCc:['دولة الحركة: بتطلع حساباتها وعملتها.','Shows that country’s accounts and currency.'],
  fDraft:['بيحفظ الأسطر مسودات. الأرصدة ما بتتغيّر لحد ما ترحّلها.','Keeps the lines as drafts; balances wait.'],pEye:['بيظهر المبلغ أو بيخفيه.','Shows or hides the amount.'],
  jdLine:['اكتب الحركة بجملة، زي «بنزين 120 كاش»، والموقع بيفهمها.','Type it as a sentence.'],jdMode:['فوري: بينزل على الحساب فوراً. يدوي: بيضل مسودة لحد ما ترحّله.','Instant posts at once. Manual keeps drafts.'],jdDef:['الحساب اللي بيطلع مختار لحاله لكل دولة.','The account picked automatically per country.'],
  jdPostAll:['بينزّل المسودات الجاهزة على الحسابات، والأرصدة بتتغيّر.','Posts the ready drafts. Balances change.'],jcC:['بدّل الدولة: حساباتها وعملتها.','Switch country.'],jmClear:['بيفضّي السطور.','Empties the lines.'],jmDel:['بيشيل هالسطر.','Removes this line.'],
  txrNew:['بيفتح سطر لحركة ثانية بنفس الحساب، وبتغيّر تاريخها ومبلغها.','A new line with the same account.'],txrDel:['بيشيل هالسطر.','Removes this line.'],txrF:['حط فاتورة أو صورة لهالسطر.','Attach a receipt to this line.']
};
const Q={out:['مصروف من حسابك.','Spending from your account.'],in:['مصاري دخلت على حسابك.','Money into your account.'],pay:['أعطيت شخص مصاري هلأ من حسابك، وبتصير إلك عنده. للحركات القديمة استعمل «إضافة حركة» تحت.','You gave someone money now from your account. For old entries use “New” below.'],
  recv:['شخص أعطاك مصاري هلأ ودخلت على حسابك.','Someone gave you money now.'],move:['من حساب إلك لحساب ثاني إلك.','Between your own accounts.'],'move:me:atm':['من البنك لصندوق الكاش.','From the bank to your cash box.'],'move:me:dep':['من صندوق الكاش للبنك.','From your cash box to the bank.'],'move:me:pay':['سداد البطاقة من البنك. مش مصروف جديد.','Pay the card from the bank. Not new spending.'],'pay:hb':['دفعة وحدة بتنزل بالحساب وبكشف المعلم وبالمرحلة.','One payment: account, statement and stage.']};
const I={jm_who:['الشخص الثاني، مش إنت. اكتب أول اسمه واختاره.','The other person, not you.'],jm_acct:F['tx.from'],jm_to:F['tx.to'],jm_cur:TYPE.coin,jm_date:F['tx.date'],jm_mem:F['tx.mem'],jm_trip:F['tx.trip'],jm_chq:F['tx.chq'],
  cp_who:['المعلم أو المورّد اللي دفعتله.','The contractor you paid.'],cp_amt:F['tx.amount'],cp_date:F['tx.date'],cp_stage:['مرحلة البناء اللي الدفعة إلها.','The building stage.'],cp_ils:['قيمة الدفعة بالشيكل، لأن حساب البناء بالشيكل.','Its value in ILS.'],cp_item:['شو الشغل اللي دفعت عنه.','The work it was for.'],cp_memo:F['tx.memo']};
const J={jma:F['tx.amount'],jmi:F['tx.item'],jmm:F['tx.memo'],jmt:F['tx.date']};
const kind=()=>{const m=/^#\/([a-z]+)\/([a-z]+)/.exec(location.hash);return m&&GROUPS.find(g=>g.id===m[1])?.items.find(x=>x.id===m[2])?.kind};
/* العنصر اللي تحت الماوس، وشرحه */
export function tipOf(e){
  if(!e?.closest||e.closest('[title],.sug,[role=listbox],.err'))return null;
  const b=e.closest('button,a');
  if(b){const a=b.dataset.act,v=b.dataset.v||'';
    if(a==='apS'){const p=v.split('~'),x=p.at(-2)==='m'?W[p.at(-1)]:AP[p.at(-2)];return x?[b,x]:null}
    if(a==='jqGo'||a==='jdNew'){const x=Q[v]||Q[v.split(':')[0]];return x?[b,x]:null}
    if(A[a])return [b,A[a]]}
  const f=e.closest('#rec [data-f]');
  if(f){const k=kind(),n=f.dataset.f,x=k&&fieldsOf(k)?.[n];if(!x)return null;const o=b?.dataset.k&&F[`${k}.${n}.${b.dataset.k}`];if(o)return [b,o];const d=F[k+'.'+n]||TYPE[x.t];return d?[f,d,x.req]:null}
  for(const c in J){const x=e.closest('#jmf .'+c);if(x)return [x,J[c]]}
  const l=e.closest('#jmf label,#cpf label'),i=l?.querySelector('[id]');return i&&I[i.id]?[l,I[i.id]]:null;
}
let B=null,on=null,tm=0;
const hide=()=>{clearTimeout(tm);on=null;if(B?.matches(':popover-open'))B.hidePopover()};
function show([el,d,req]){
  if(!el.isConnected)return;if(!B){B=document.createElement('div');B.id='tip';B.popover='manual';B.setAttribute('role','tooltip')}
  /* جوّا النافذة المفتوحة حتى تطلع فوقها */
  document.body.append(B);B.textContent=(prefs.lang==='en'?d[1]:d[0])+(req?prefs.lang==='en'?' Required.':' لازم تتعبّى.':'');B.showPopover();
  const r=el.getBoundingClientRect(),w=B.offsetWidth,h=B.offsetHeight,x=prefs.lang==='en'?r.left:r.right-w;
  B.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px';B.style.top=(r.top-h-6>=8?r.top-h-6:Math.min(innerHeight-h-8,r.bottom+6))+'px';
}
document.addEventListener('mouseover',ev=>{
  if(!matchMedia('(hover:hover)').matches)return;const x=tipOf(ev.target);if(!x){if(on)hide();return}if(x[0]===on)return;
  hide();on=x[0];tm=setTimeout(()=>{if(on===x[0])show(x)},450);
});
for(const n of ['scroll','pointerdown','keydown','hashchange','blur'])addEventListener(n,hide,{passive:true,capture:n==='scroll'});
document.addEventListener('mouseleave',hide);
