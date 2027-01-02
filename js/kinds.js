/* قوائم جاهزة: بتظهر لحالها، وبتنحفظ أول ما تتعدّل. الرقم ثابت فما بتتكرر بين جهازين. */
const seed=(list,L)=>L.map(([k,ar,en])=>({id:list+'-'+k,list,ar,en,seed:true})),codes=(list,p,L)=>L.map(c=>({id:p+'-'+c,list,code:c,seed:true}));
/* «أمانة عندي»: بيعبّيها amana.js */
export const AM={is:()=>false};
export const SEEDS=[
  ...seed('rel',[['self','أنا','Me'],['father','أب','Father'],['mother','أم','Mother'],['wife','زوجة','Wife'],['husband','زوج','Husband'],['son','ابن','Son'],['daughter','ابنة','Daughter'],['brother','أخ','Brother'],['sister','أخت','Sister'],['gfather','جد','Grandfather'],['gmother','جدة','Grandmother'],['gson','حفيد','Grandson'],['gdaughter','حفيدة','Granddaughter'],['uncle','عم','Paternal uncle'],['aunt','عمة','Paternal aunt'],['muncle','خال','Maternal uncle'],['maunt','خالة','Maternal aunt'],['cousin','ابن أو بنت عم/خال','Cousin'],['inlaw','نسيب','In-law']]),
  ...seed('trade',[['elec','كهرباء','Electrical'],['plumb','مواسير','Plumbing'],['tile','بلاط','Tiling'],['plaster','قصارة','Plastering'],['alum','ألمنيوم','Aluminium'],['steel','حديد','Steel'],['dig','حفر','Excavation'],['build','بناء','Masonry'],['ac','تكييف','Air conditioning'],['marble','شايش','Marble'],['supply','مواد بناء','Building materials'],['paint','دهان','Painting'],['wood','نجارة','Carpentry']]),
  ...seed('noteTag',[['me','شخصي','Personal'],['family','عائلة','Family'],['build','بناء','Building'],['custody','عهد','Custody funds']]),
  ...seed('project',[['build','البناء','Building'],['home','البيت','Home'],['shop','المحل','Shop']]),
  ...codes('country','cc',['AE','JO','PS','SA']),...codes('coin','cm',['AED','JOD','ILS','USD','EUR','SAR'])];
/* وصف كل نوع سجل. الشاشات (القائمة، العرض، الإدخال، المحذوفات) بتنبني من هون لحالها.
   g = مجموعة التشفير. الحقل: t نوعه · n اسمه · req إجباري · def قيمة البداية · when متى بيظهر · list قائمته · dup نبّه إذا مكرر · ar بيتحوّل لعربي إذا الكيبورد غلط */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export {today};
/* نوع السجل: شخص، جهة، خدمة، أمانة. نفس السجل بكل الموقع، والنوع بيحدد وين بيطلع. org علامة قديمة لـ«مش شخص» */
export const tpOf=r=>!r?'p':(r.roles||[]).includes('am')?'am':TP[r.tp]?r.tp:r.tp||r.org?'org':'p';
export const isOrg=r=>tpOf(r)!=='p';
const isP=v=>!isOrg(v);
export const TP={p:['👤',['شخص','Person'],['الأشخاص','People']],org:['🏢',['جهة','Organisation'],['الجهات','Organisations']],svc:['🧾',['خدمة أو اشتراك','Service'],['الخدمات والاشتراكات','Services']],am:['🔐',['أمانة','Trust'],['الأمانات','Trusts']]};
const SHC={out:{buy:['مشتريات (مزادات وسوق محلي)','Purchases (auctions & local)'],bfee:['مصاريف المشتريات (نقل وعمولات)','Purchase costs (transport, fees)'],fix:['تصليح وصيانة سيارات','Vehicle repairs'],cexp:['مصاريف الحاويات (تخليص وتنزيل)','Container costs'],sell:['مصاريف بيع وتسويق','Selling & marketing'],sal:['رواتب','Salaries'],staff:['إقامات وتأشيرات وتذاكر','Residency, visas & tickets'],rent:['إيجار المحل','Shop rent'],rtax:['ضريبة عقد الإيجار (البلدية)','Rent contract tax'],lic:['رسوم ترخيص ومعاملات حكومية','Licenses & government fees'],agent:['وكيل خدمات','Service agent'],util:['كهرباء وماء','Electricity & water'],tel:['اتصالات وإنترنت','Telecom & internet'],shop:['صيانة المحل','Shop maintenance'],equip:['عدة وتجهيزات','Tools & fit-out'],mach:['سيارة المحل والآليات','Shop vehicle & machinery'],bank:['رسوم بنك','Bank charges'],gen:['مصاريف عامة ونثرية','General & misc'],dep:['تأمينات مستردة (مش مصروف)','Refundable deposits (asset)'],jrep:['سداد لشريك / مبالغ مارّة','Partner repayment / pass-through'],wo:['شطب عهد وديون (خسارة)','Write-offs (loss)']},
  in:{local:['مبيعات محلية','Local sales'],cars:['بيع سيارات','Car sales'],svc:['صيانة','Service'],cont:['مبيعات حاويات','Container sales'],liq:['تصفية البضاعة','Stock liquidation'],rent:['إيجار من المستأجرين','Rent from tenants'],licin:['رسوم ترخيص من المستأجر','License fees from tenant'],other:['إيرادات أخرى','Other income'],ret:['مردودات (بالسالب)','Returns (negative)']}};
const HXO=[['ok',['✅ على حاله','✅ As is']],['sold',['⛔ مباعة','⛔ Sold']],['bought',['🛒 انشرت من قبل','🛒 Bought earlier']],['swap',['🔄 تبديل مع','🔄 Swapped']],['ceded',['🤝 تنازل لـ','🤝 Ceded to']],['mort',['🔒 مرهونة','🔒 Mortgaged']],['use',['🌱 انتفاع','🌱 Usufruct']],['waqf',['🕌 صدقة جارية','🕌 Endowment']]];
export const KINDS={
  dev:{g:'main'},user:{g:'main'},list:{g:'main'},fx:{g:'main'},
  note:{g:'main',home:'#/daily/notes',icon:'📝',one:['مذكرة','Note'],title:'title',person:'person',sort:'date',filter:'tags',dates:'date',sections:[
    {icon:'📝',n:['المذكرة','Note'],f:{
      title:{t:'text',n:['العنوان','Title'],req:1,ar:1,wide:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      tags:{t:'tags',n:['الوسوم','Tags'],list:'noteTag'},
      person:{t:'person',n:['بتخص مين؟','About whom?']},
      body:{t:'long',n:['النص','Text'],ar:1,wide:1}}},
    {icon:'⏰',n:['التذكير','Reminder'],f:{
      remind:{t:'yes',n:['ذكّرني','Remind me']},
      due:{t:'date',n:['يوم التذكير','Remind on'],req:1,def:today,when:v=>v.remind},
      time:{t:'time',n:['الساعة','Time'],when:v=>v.remind},
      bef:{t:'number',n:['نبّهني قبل كم يوم','Alert how many days before'],when:v=>v.remind},
      repeat:{t:'select',n:['التكرار','Repeat'],when:v=>v.remind,o:[['',['مرة وحدة','Once']],['d',['كل يوم','Daily']],['w',['كل أسبوع','Weekly']],['m',['كل شهر','Monthly']]]},
      done:{t:'yes',n:['تم','Done'],when:v=>v.remind}}},
    {icon:'📎',n:['المرفقات','Attachments'],f:{files:{t:'files',n:['صور وملفات','Photos and files'],wide:1}}}]},
  person:{g:'main',home:'#/people/all',icon:'👤',one:['شخص','Person'],title:'name',titleEn:'en',sort:'name',asc:1,filter:'roles',find:['name','nick','aka','en','phone','subno'],sections:[
    {icon:'👤',n:['الأساسيات','Basics'],f:{
      tp:{t:'select',wide:1,n:['شخص ولا جهة؟','Person or organisation?'],def:()=>'p',from:r=>{const x=tpOf(r);return x==='am'?'org':r?.tp||x},when:v=>!v.roles?.includes('am'),o:['p','org','svc'].map(k=>[k,TP[k][1].map(n=>TP[k][0]+' '+n)])},
      name:{t:'text',n:['الاسم الكامل','Full name'],req:1,ar:1,dup:1},
      nick:{t:'text',n:['الاسم الشائع أو الكنية','Known as'],ar:1},
      aka:{t:'text',n:['معروف كمان بـ','Also known as'],h:['أي لقب ثاني بينكتب فيه. أكثر من واحد: بينهم فاصلة','Other names used for them, separated by commas'],ar:1},
      en:{t:'text',n:['الاسم بالإنجليزي','Name in English'],en:1},
      g:{t:'select',n:['الجنس','Gender'],req:1,when:isP,o:[['m',['ذكر','Male']],['f',['أنثى','Female']]]},
      roles:{t:'flags',n:['الصفة','Role'],wide:1,o:[['fam',['👪 عائلة','👪 Family']],['friend',['🙂 صديق','🙂 Friend']],['party',['📇 جهة تعامل','📇 Contact']],['worker',['👷 معلم','👷 Contractor']],['sup',['📦 مورّد','📦 Supplier']],['ten',['🔑 مستأجر','🔑 Tenant']],['cus',['💼 معه عهدة','💼 Holds custody']],['am',['🔐 أمانة عندي (مش شخص)','🔐 Trust with me (not a person)']],['dead',['🕊 متوفى','🕊 Deceased']]]},
      rel:{t:'pick',n:['صلة القرابة','Relationship'],list:'rel',when:v=>v.roles?.includes('fam')},
      trade:{t:'pick',n:['الشغل أو المهنة','Trade'],list:'trade',when:v=>v.roles?.some(x=>x==='worker'||x==='sup'||x==='party')},
      job:{t:'text',n:['المهنة','Occupation'],ar:1,when:v=>!v.trade&&isP(v)},
      code:{t:'text',n:['الكود','Code'],h:['رقم قصير بتلاقيه فيه بأي خانة. اتركه فاضي وبياخذ رقم لحاله','A short number to find them by. Leave empty to get one automatically'],when:v=>!!v.code||v.roles?.some(x=>x==='worker'||x==='sup')},
      nat:{t:'text',opts:'nat',n:['الجنسية','Nationality'],ar:1,when:isP},
      recOnly:{t:'yes',n:['للتسجيل بس؟ (رصيده مش دين)','For the record only? (not a debt)'],h:['حركاته بتضل بكشفه، بس ما بتنحسب بالديون ولا بصافي الثروة','Moves stay in the statement but are not counted as debts or net worth'],when:v=>!isP(v)||!!v.recOnly},
      subno:{t:'text',n:['رقم الاشتراك أو الحساب عندهم','Subscription / customer no.'],when:v=>!isP(v)}}},
    {icon:'👪',n:['العائلة والميلاد','Family & birth'],fold:v=>!v.roles?.includes('fam'),f:{
      fa:{t:'person',g:'m',n:['الأب','Father'],when:isP},
      mo:{t:'person',g:'f',n:['الأم','Mother'],when:isP},
      moN:{t:'text',n:['اسم الأم (إذا مش مسجّلة كشخص)','Mother’s name (if not recorded)'],ar:1,when:v=>!v.mo&&isP(v)},
      ord:{t:'int',n:['ترتيبه بين إخوته','Birth order'],when:isP},
      dob:{t:'date',n:['تاريخ الميلاد','Date of birth'],when:isP},
      doby:{t:'year',n:['سنة الميلاد إذا مش متذكر التاريخ','Birth year, if the date is unknown'],when:v=>!v.dob&&isP(v)},
      pob:{t:'text',n:['مكان الميلاد','Birthplace'],ar:1,when:isP},
      mar:{t:'select',n:['الحالة الاجتماعية','Marital status'],wide:1,when:isP,o:[['',['مش محدد','Not set']],['s',['أعزب/عزباء','Single']],['m',['متزوج/ة','Married']],['d',['مطلق/ة','Divorced']],['w',['أرمل/ة','Widowed']]]}}},
    {icon:'🕊',n:['الوفاة','Death'],fold:v=>!v.roles?.includes('dead'),f:{
      dod:{t:'date',n:['تاريخ الوفاة','Date of death'],when:v=>v.roles?.includes('dead')},
      dplace:{t:'text',n:['مكان الوفاة','Place of death'],ar:1,when:v=>v.roles?.includes('dead')},
      dcause:{t:'text',n:['السبب','Cause'],ar:1,when:v=>v.roles?.includes('dead')},
      burial:{t:'text',n:['مكان الدفن','Burial place'],ar:1,when:v=>v.roles?.includes('dead')},
      obit:{t:'url',n:['رابط النعي','Obituary link'],when:v=>v.roles?.includes('dead')}}},
    {icon:'📞',n:['التواصل','Contact'],fold:v=>isP(v)&&!!v.roles?.includes('fam'),f:{
      phone:{t:'phone',n:['الهاتف','Phone']},
      phone2:{t:'phone',n:['هاتف ثاني','Second phone']},
      email:{t:'email',n:['الإيميل','Email']},
      country:{t:'country',n:['الدولة','Country']},
      addr:{t:'text',n:['العنوان','Address'],ar:1}}},
    {icon:'📷',n:['الصورة والملاحظات','Photo & notes'],f:{
      photo:{t:'files',one:1,n:['الصورة أو الشعار','Photo or logo']},
      owner:{t:'person',n:['تابع لـ (حسابه بيطلع بكشفه الشامل)','Belongs to (shows in their full statement)']},
      bio:{t:'long',n:['نبذة للعائلة','Short biography'],ar:1,wide:1,when:v=>v.roles?.includes('fam')},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['مرفقات','Attachments'],wide:1}}}]},
  marriage:{stc:{f:'st',cur:'ok',div:'red',dead:'blk'},g:'main',home:'#/people/marriages',icon:'💍',one:['زواج','Marriage'],pair:['h','w'],title:'h',sort:'date',split:'st',sections:[
    {icon:'💍',n:['الزواج','Marriage'],f:{
      h:{t:'person',g:'m',n:['الزوج','Husband'],req:1},
      w:{t:'person',g:'f',n:['الزوجة','Wife'],req:1},
      st:{t:'select',n:['الحالة','Status'],def:()=>'cur',o:[['cur',['قائم','Current']],['div',['طلاق','Divorced']],['dead',['انتهى بالوفاة','Ended by death']]]},
      date:{t:'date',n:['تاريخ الزواج','Marriage date']},
      end:{t:'date',n:['تاريخ الانتهاء','End date'],when:v=>v.st!=='cur'},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  acct:{g:'main',home:'#/accounts/banks',icon:'🏦',one:['حساب','Account'],title:'name',sort:'name',asc:1,filter:'type',find:['name','bank','bankEn','no','code'],sections:[
    {icon:'🏦',n:['الحساب','Account'],f:{
      country:{t:'country',n:['الدولة','Country'],req:1},
      name:{t:'text',n:['اسم الحساب','Account name'],req:1,ar:1,dup:1},
      type:{t:'select',n:['النوع','Type'],def:()=>'bank',o:[['bank',['🏦 بنك','🏦 Bank']],['cash',['💵 كاش','💵 Cash']],['card',['💳 بطاقة','💳 Card']],['cus',['💼 عهدة','💼 Custody']],['wallet',['👛 محفظة','👛 Wallet']]]},
      coin:{t:'coin',n:['العملة','Currency'],req:1},
      bank:{t:'text',n:['البنك','Bank'],h:['اكتبه نفس الكتابة لكل حسابات البنك، حتى يطلعوا سوا','Same spelling for every account of the bank, so they group'],ar:1,when:v=>v.type==='bank'||v.type==='card'},
      bankEn:{t:'text',n:['اسم البنك بالإنجليزي','Bank name in English'],h:['مرة وحدة بتكفي لكل حسابات نفس البنك','Once is enough for all its accounts'],en:1,when:v=>v.type==='bank'||v.type==='card'},
      sub:{t:'select',n:['نوع الحساب','Account kind'],when:v=>v.type==='bank'||v.type==='card',o:[['save',['توفير','Savings']],['cur',['جاري','Current']],['credit',['ائتمان','Credit']],['prepaid',['مدفوع مسبقاً','Prepaid']],['other',['غير','Other']]]},
      rank:{t:'select',n:['رئيسية أو فرعية؟','Main or supplementary?'],h:['الفرعية بتنزل على كشف الرئيسية وبتتسدد معها','A supplementary card is billed and paid with its main card'],def:()=>'main',from:r=>r.main?'sub':'main',when:v=>v.sub==='credit',o:[['main',['💳 رئيسية','💳 Main']],['sub',['↲ فرعية','↳ Supplementary']]]},
      main:{t:'acct',req:1,wipe:1,only:r=>r.sub==='credit'&&!r.main,n:['تابعة لأي بطاقة؟','Which main card?'],when:v=>v.sub==='credit'&&(v.rank==='sub'||!!v.main)},
      by:{t:'person',wipe:1,n:['باسم مين؟','Whose name is on it?'],h:['حتى يطلع كم صرف كل واحد على بطاقته','So you see how much each person spent'],when:v=>v.sub==='credit'&&(v.rank==='sub'||!!v.main)},
      limit:{t:'money',n:['حد البطاقة','Card limit'],h:['السقف من البنك (مش رصيد)، وبينحسب منه المتاح','The bank’s ceiling, not a balance'],when:v=>v.sub==='credit'},
      stDay:{t:'int',n:['يوم إغلاق الكشف (1–31)','Statement day (1–31)'],h:['اليوم اللي بيسكّر فيه البنك الكشف كل شهر','The day the bank closes the statement'],when:v=>v.sub==='credit'&&!v.main&&v.rank!=='sub'},
      dueDay:{t:'int',n:['يوم السداد (1–31)','Payment due day (1–31)'],h:['آخر يوم للدفع بلا فوائد. التذكير قبله بأسبوع','Last day to pay. Reminder a week before'],when:v=>v.sub==='credit'&&!v.main&&v.rank!=='sub'},
      no:{t:'text',n:['آخر 4 أرقام من البطاقة، أو رقم الحساب','Last 4 digits of the card, or account no.'],when:v=>v.type==='bank'||v.type==='card'},
      logo:{t:'files',n:['شعار البنك (بيطلع لكل حسابات نفس البنك)','Bank logo (used for all accounts of this bank)'],max:1,when:v=>(v.type==='bank'||v.type==='card')&&(!!v.logo?.length||!KINDS.acct.known?.(v))},
      holder:{t:'person',n:['مع مين؟','Held by'],req:1,when:v=>v.type==='cus'},
      open:{t:'money',n:['الرصيد الافتتاحي','Opening balance'],h:['اللي بالحساب بالبداية. بطاقة الائتمان: 0 إذا مسددة، أو اللي عليك بالسالب مثل -500','What was in it at the start. Credit card: 0 if cleared, or what you owe as a minus, e.g. -500']},
      keep:{t:'person',n:['مين ماسك هالصندوق؟ (للتتبع بس)','Who keeps this box? (for tracking only)'],when:v=>v.type==='cash'},
      openD:{t:'date',n:['تاريخ الرصيد الافتتاحي','Opening balance date'],when:v=>v.type==='cash'},
      openAed:{t:'money',n:['كان يساوي بالدرهم','Was worth (AED)'],when:v=>v.type==='cash'},
      trust:{t:'yes',n:['🔐 حساب مخصص لمصاري الناس (الأمانات)؟','🔐 Only for other people’s money?'],h:['بيقارن لحاله: كم للناس عندك بهالعملة، وكم الموجود بالحساب','Compares what you hold for people in this currency with the balance'],when:v=>(v.type==='bank'||v.type==='cash'||v.type==='wallet')&&!v.owner},
      owner:{t:'person',n:['أمانة لـ (مصاري غيرك عندك: ما بتنحسب بمجموعك، وبتطلع بكشفه الشامل)','Held for (someone else\'s money: not in your totals, shows in their full statement)']},
      sbox:{t:'rec',of:'sbox',n:['كان حساب للمحل','Was the shop account'],when:v=>!!v.sbox},
      code:{t:'text',n:['رقم الحساب بالشجرة (اختياري)','Account code (optional)'],h:['دولة – بنك – نوع وتسلسل. بيتعبّى بكبسة من شاشة الحسابات','Country – bank – type. Filled from the accounts page']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  tx:{g:'main',home:'#/daily/moves',icon:'💸',one:['حركة','Transaction'],title:'amount',sort:'date',filter:'type',dates:'date',find:['memo','nn','chq'],sections:[
    {icon:'💸',n:['الحركة','Transaction'],f:{
      nn:{t:'text',quiet:1,n:['رقم القيد','Entry no.']},
      type:{t:'select',n:['شو صار؟','What happened?'],def:()=>'out',wide:1,when:v=>!v.adj,o:[['out',['💸 صرفت','💸 Spent']],['in',['💰 قبضت','💰 Received']],['move',['🔁 حوّلت بين حساباتي','🔁 Moved between my accounts']],['ppl',['🤝 مع شخص أو جهة','🤝 With a person or organisation']]]},
      person:{t:'person',n:['مع مين؟','With whom?'],req:1,when:v=>v.type==='ppl'},
      dir:{t:'select',n:['مين صار إله عند مين؟','Who owes whom?'],def:()=>'give',wide:1,when:v=>v.type==='ppl',o:[['give',['🟢 أنا إلي عنده (أعطيته أو صرفت عنه)','🟢 They owe me (I gave or paid for them)']],['take',['🔴 هو إله عندي (أعطاني أو دفع عني)','🔴 I owe them (they gave or paid for me)']]]},
      via:{t:'person',n:['مين دفعها أو استلمها فعلياً؟ (للعلم، ما بتأثر على رصيده)','Handled on behalf by (for info, no balance effect)'],when:v=>v.type==='ppl'},
      fund:{t:'text',n:['الحصة (اختياري: لمين هالمبلغ من حصص الأمانة)','Share (optional)'],ar:1,when:v=>v.type==='ppl'&&!!v.person&&AM.is(v.person)},
      moved:{t:'yes',n:['تحرّكت مصاري من حساباتي هلأ؟','Did money move in my accounts now?'],when:v=>v.type==='ppl'},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      amount:{t:'money',n:['المبلغ','Amount'],h:['المبلغ وعملته زي ما طلع أو دخل فعلياً','Amount and currency as they really moved'],req:1},
      from:{t:'acct',n:['من حساب','From account'],req:1,when:v=>!(v.adj&&!v.from)&&(v.type==='out'||v.type==='move'||(v.type==='ppl'&&v.moved&&v.dir==='give'))},
      to:{t:'acct',n:['لحساب','To account'],req:1,when:v=>!(v.adj&&!v.to)&&(v.type==='in'||v.type==='move'||(v.type==='ppl'&&v.moved&&v.dir==='take'))},
      pm:{t:'select',quiet:1,n:['طريقة الدفع','Method'],o:[['chq',['🧾 شيك','🧾 Cheque']]]},
      pmx:{t:'pick',quiet:1,list:'pay',n:['طريقة دفع من قائمتي','My payment method']},
      chq:{t:'text',n:['رقم الشيك أو المرجع','Cheque / reference no.'],when:v=>v.pm==='chq'||!!v.pmx},
      got:{t:'money',n:['اللي وصل للحساب الثاني (إذا العملة غير)','Amount received (if another currency)'],when:v=>v.type==='move'&&!v.adj},
      adj:{t:'yes',n:['⚖️ تسوية جرد (بتغيّر الرصيد بس، مش مصروف ولا دخل)','⚖️ Count adjustment (balance only)'],when:v=>!!v.adj},
      item:{t:'pick',n:['البند','Item'],list:'item',when:v=>v.type==='out'||v.type==='in'},
      lease:{t:'rec',of:'lease',n:['عقد الإيجار (اختياري)','Lease (optional)'],when:v=>v.type==='in'},
      rl:{t:'rec',of:'lease',n:['إيجار عن عقد','Rent for lease'],when:v=>!!v.rl},
      who:{t:'person',n:['لمين أو من مين؟ (اختياري)','Paid to / received from (optional)'],when:v=>v.type==='out'||v.type==='in'},
      memo:{t:'long',n:['البيان','Description'],ar:1,wide:1}}},
    {icon:'🧩',n:['تفاصيل زيادة (إذا بدك)','More details (optional)'],fold:()=>true,f:{
      project:{t:'pick',n:['المشروع (اختياري)','Project (optional)'],list:'project'},
      prop:{t:'rec',of:'prop',n:['على أي عقار؟ (اختياري)','Property (optional)'],when:v=>v.type==='out'||v.type==='ppl'},
      mem:{t:'person',n:['على مين من العائلة؟ (اختياري)','For which family member? (optional)'],when:v=>v.type==='out'},
      car:{t:'rec',of:'car',n:['السيارة (اختياري)','Car (optional)'],when:v=>v.type==='out'},
      trip:{t:'rec',of:'trip',n:['السفرة (اختياري)','Trip (optional)'],when:v=>v.type==='out'||v.type==='in'||v.type==='ppl'},
      recur:{t:'rec',of:'recur',n:['من الدفعات المتكررة','From recurring payment']},
      zk:{t:'select',n:['زكاة أو صدقة؟ (اختياري)','Zakat or charity? (optional)'],when:v=>v.type==='out',o:[['mal',['🌙 زكاة مال','🌙 Zakat']],['fitr',['🌾 زكاة فطر','🌾 Zakat al-Fitr']],['sad',['🤲 صدقة','🤲 Charity']],['jar',['🕌 صدقة جارية','🕌 Ongoing charity']],['kaf',['⚖️ كفارة','⚖️ Expiation']],['nadr',['📿 نذر','📿 Vow']]]},
      zi:{t:'rec',of:'zinv',n:['عن جرد الزكاة','For zakat count'],when:v=>v.type==='out'&&v.zk==='mal'}}},
    {icon:'📎',n:['الفاتورة والمرفقات','Invoice & attachments'],f:{files:{t:'files',n:['صور وملفات','Photos and files'],wide:1}}}]},
  dep:{g:'main',home:'#/accounts/deposits',icon:'📈',one:['وديعة','Deposit'],title:'bank',sort:'end',asc:1,filter:'pay',dates:'end',find:['bank','no','memo'],sections:[
    {icon:'📈',n:['الوديعة','Deposit'],f:{
      country:{t:'country',n:['الدولة','Country'],req:1,def:()=>'AE'},
      bank:{t:'text',n:['البنك','Bank'],req:1,ar:1},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      rate:{t:'number',n:['الفائدة السنوية %','Annual interest %']},
      start:{t:'date',n:['تاريخ الفتح','Opened on'],def:today},
      end:{t:'date',n:['تاريخ الاستحقاق','Matures on']},
      pay:{t:'select',n:['الفائدة بتنزل','Interest paid'],def:()=>'end',o:[['end',['مع الاستحقاق','At maturity']],['m',['شهري','Monthly']],['q',['كل 3 شهور','Quarterly']],['y',['سنوي','Yearly']]]},
      renew:{t:'yes',n:['بتتجدد لحالها','Renews automatically']},
      from:{t:'acct',n:['انفتحت من حساب','Opened from account']},
      intAcc:{t:'acct',n:['الفائدة بتنزل على حساب','Interest goes to account']},
      no:{t:'text',n:['رقم الوديعة','Deposit no.']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['العقد والمرفقات','Contract & attachments'],wide:1}}}]},
  prop:{g:'main',home:'#/property/units',icon:'🏢',one:['عقار','Property'],title:'name',sort:'name',asc:1,filter:'kind',find:['name','location'],sections:[
    {icon:'🏢',n:['العقار','Property'],f:{
      country:{t:'country',n:['الدولة','Country'],req:1},
      name:{t:'text',n:['اسم العقار','Property name'],req:1,ar:1,dup:1},
      kind:{t:'select',n:['النوع','Type'],def:()=>'flat',o:[['flat',['🏢 شقة','🏢 Flat']],['house',['🏠 بيت','🏠 House']],['land',['🌱 أرض','🌱 Land']],['shop',['🏪 محل','🏪 Shop']],['office',['💼 مكتب','💼 Office']],['store',['📦 مستودع','📦 Warehouse']],['bld',['🏗️ عمارة','🏗️ Building']],['other',['🔖 غير','🔖 Other']]]},
      location:{t:'text',n:['الموقع','Location'],ar:1},
      value:{t:'money',n:['القيمة التقديرية','Estimated value']},
      buyDate:{t:'date',n:['تاريخ الشراء','Bought on']},
      buyPrice:{t:'money',n:['سعر الشراء','Purchase price']},
      how:{t:'select',n:['كيف إجا؟','How acquired?'],o:[['buy',['💰 شراء','💰 Bought']],['inh',['🌳 ورثة','🌳 Inherited']],['mix',['➗ قسم شراء وقسم ورثة','➗ Part bought, part inherited']],['gift',['🎁 هبة','🎁 Gift']]]},
      area:{t:'number',n:['المساحة الكلية (م²)','Total area (m²)']},
      areaB:{t:'number',n:['منها شراء (م²)','Of which bought (m²)'],when:v=>v.how==='mix'},
      areaI:{t:'number',n:['منها ورثة (م²)','Of which inherited (m²)'],when:v=>v.how==='mix'},
      from:{t:'text',n:['من مين (البايع أو المورّث)','From whom (seller or deceased)'],ar:1},
      has:{t:'long',n:['شو فيه (شجر، بناء، بير…)','What is on it'],ar:1,wide:1},
      owner:{t:'text',n:['باسم مين','Registered owner'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['الطابو والمخططات والصور','Deeds, plans & photos'],wide:1}}}]},
  lease:{g:'main',home:'#/property/leases',icon:'📜',one:['عقد إيجار','Lease'],title:'unit',sort:'end',asc:1,filter:'status',dates:'end',find:['unit','memo'],sections:[
    {icon:'📜',n:['العقد','Lease'],f:{
      prop:{t:'rec',of:'prop',n:['العقار','Property'],req:1},
      unit:{t:'text',n:['الوحدة (اختياري)','Unit (optional)'],ar:1},
      tenant:{t:'person',n:['المستأجر','Tenant'],req:1},
      status:{t:'select',n:['الحالة','Status'],def:()=>'on',o:[['on',['🟢 ساري','🟢 Active']],['off',['⚪ منتهي','⚪ Ended']]]},
      start:{t:'date',n:['من تاريخ','Starts'],def:today},
      end:{t:'date',n:['لتاريخ','Ends']},
      renew:{t:'yes',n:['بيتجدد لحاله كل سنة؟','Renews itself every year?'],h:['لما يخلص، تاريخ النهاية بيتقدّم سنة لحاله','When it ends, the end date moves on by a year'],when:v=>v.status!=='off'&&!v.left},
      rent:{t:'money',n:['الدفعة الوحدة','Each payment'],req:1},
      every:{t:'select',n:['بتنقبض كل','Paid every'],def:()=>'12',o:[['1',['شهر','Month']],['2',['شهرين','2 months']],['3',['3 شهور','3 months']],['6',['6 شهور','6 months']],['12',['سنة','Year']]]},
      paid:{t:'date',n:['مدفوع لغاية','Paid until']},
      acct:{t:'acct',n:['بقبضه على حساب','Collected into account']},
      left:{t:'date',n:['طلع بتاريخ (إذا قبل نهاية العقد)','Left on (if before the end)'],when:v=>v.status==='off'||!!v.left},
      bad:{t:'select',n:['ضل عليه إيجار وما دفع؟','Left without paying?'],o:[['yes',['🚫 نعم، طلع وما دفع الباقي','🚫 Yes, never paid the rest']]],when:v=>v.status==='off'||!!v.bad}}},
    {icon:'🧩',n:['تفاصيل زيادة (إذا بدك)','More details (optional)'],fold:()=>true,f:{
      area:{t:'number',n:['المساحة حسب العقد (م²)','Area in the contract (m²)']},
      no:{t:'text',n:['رقم العقد','Contract no.']},
      use:{t:'text',n:['النشاط أو الاستعمال','Activity or use'],ar:1},
      deposit:{t:'money',n:['التأمين','Security deposit']},
      prev:{t:'rec',of:'lease',n:['العقد اللي قبله','Previous contract']}}},
    {icon:'📎',n:['الملاحظات والمرفقات','Notes & attachments'],f:{
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['العقد والمرفقات','Contract & attachments'],wide:1}}}]},
  car:{g:'main',home:'#/property/cars',icon:'🚗',one:['سيارة','Car'],title:'name',sort:'name',asc:1,filter:'status',find:['name','plate','model'],sections:[
    {icon:'🚗',n:['السيارة','Car'],f:{
      country:{t:'country',n:['الدولة','Country'],req:1},
      name:{t:'text',n:['اسم السيارة','Car name'],req:1,ar:1,dup:1},
      status:{t:'select',n:['الحالة','Status'],def:()=>'use',o:[['use',['🟢 عندي','🟢 In use']],['sold',['💰 انباعت','💰 Sold']],['off',['⚪ متوقفة','⚪ Off the road']]]},
      model:{t:'text',n:['الموديل والنوع','Make & model']},
      year:{t:'year',n:['سنة الصنع','Year']},
      color:{t:'text',n:['اللون','Colour'],ar:1},
      plate:{t:'text',n:['رقم اللوحة','Plate no.']},
      km:{t:'number',n:['الكيلومترات','Mileage (km)']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}},
    {icon:'🧩',n:['تفاصيل زيادة (إذا بدك)','More details (optional)'],fold:()=>true,f:{
      cls:{t:'text',n:['الفئة','Class'],ar:1},
      plateSrc:{t:'text',n:['جهة اللوحة','Plate source'],ar:1},
      vin:{t:'text',n:['رقم الشاصي','VIN']},
      engineNo:{t:'text',n:['رقم المحرك','Engine no.']}}},
    {icon:'🔁',n:['التجديدات','Renewals'],fold:()=>true,f:{
      regNo:{t:'text',n:['رقم الملكية أو الرخصة','Registration no.']},
      regExp:{t:'date',n:['انتهاء الترخيص / الملكية','Registration expires']},
      insCo:{t:'text',n:['شركة التأمين','Insurer'],ar:1},
      insPolicy:{t:'text',n:['رقم البوليصة','Policy no.']},
      insType:{t:'text',n:['نوع التأمين','Insurance type'],ar:1},
      insExp:{t:'date',n:['انتهاء التأمين','Insurance expires']},
      parkName:{t:'text',n:['المواقف','Parking'],ar:1},
      parkExp:{t:'date',n:['انتهاء المواقف','Parking expires']},
      otherName:{t:'text',n:['تجديد ثاني','Other renewal'],ar:1},
      otherExp:{t:'date',n:['انتهاؤه','Expires']}}},
    {icon:'🧾',n:['الشراء والبيع','Bought & sold'],fold:v=>v.status!=='sold',f:{
      buyDate:{t:'date',n:['تاريخ الشراء','Bought on']},
      buyPrice:{t:'money',n:['سعر الشراء','Price paid']},
      seller:{t:'text',n:['من مين','Bought from'],ar:1},
      saleDate:{t:'date',n:['تاريخ البيع','Sold on'],when:v=>v.status==='sold'},
      salePrice:{t:'money',n:['سعر البيع','Sale price'],when:v=>v.status==='sold'},
      buyer:{t:'text',n:['لمين','Sold to'],ar:1,when:v=>v.status==='sold'}}},
    {icon:'📎',n:['الصور والأوراق','Photos & papers'],f:{files:{t:'files',n:['صور وملفات','Photos and files'],wide:1}}}]},
  cexp:{g:'main',home:'#/property/carx',icon:'🔧',one:['مصروف سيارة','Car expense'],title:'desc',sort:'date',dates:'date',pickf:['car','item'],find:['item','desc','memo'],sections:[
    {icon:'🔧',n:['المصروف','Expense'],f:{
      car:{t:'rec',of:'car',n:['السيارة','Car'],req:1},
      date:{t:'date',n:['التاريخ','Date'],def:today},
      item:{t:'text',n:['البند (صيانة، بنزين، مخالفة…)','Item (service, fuel, fine…)'],ar:1},
      amount:{t:'money',n:['المبلغ (ما بيأثر على أي حساب)','Amount (no account is affected)'],req:1},
      desc:{t:'text',n:['البيان','Description'],ar:1,wide:1},
      by:{t:'text',n:['مين دفع','Paid by'],ar:1},
      files:{t:'files',n:['الفاتورة','Invoice'],wide:1}}}]},
  doc:{g:'main',home:'#/docs/papers',icon:'🪪',one:['وثيقة','Document'],title:'type',sort:'exp',asc:1,filter:'type',dates:'exp',find:['num','issuer','memo'],sections:[
    {icon:'🪪',n:['الوثيقة','Document'],f:{
      country:{t:'country',n:['الدولة','Country']},
      person:{t:'person',n:['صاحب الوثيقة','Holder']},
      prop:{t:'rec',of:'prop',n:['العقار (إذا الوثيقة لعقار)','Property (if it is for a property)']},
      type:{t:'select',n:['النوع','Type'],def:()=>'passport',o:[['passport',['🛂 جواز سفر','🛂 Passport']],['id',['🪪 هوية','🪪 ID card']],['res',['🏷️ إقامة','🏷️ Residence permit']],['drive',['🚘 رخصة سواقة','🚘 Driving licence']],['visa',['✈️ فيزا','✈️ Visa']],['birth',['👶 شهادة ميلاد','👶 Birth certificate']],['other',['📄 غير','📄 Other']]]},
      num:{t:'text',n:['الرقم','Number']},
      issue:{t:'date',n:['تاريخ الإصدار','Issued on']},
      exp:{t:'date',n:['تاريخ الانتهاء','Expires on']},
      issuer:{t:'text',n:['جهة الإصدار','Issued by'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['صورة الوثيقة','Scan / photo'],wide:1}}}]},
  stage:{g:'main',home:'#/building/stages',icon:'🧱',one:['مرحلة','Stage'],title:'name',sort:'from',asc:1,filter:'part',find:['name','memo'],sections:[
    {icon:'🧱',n:['المرحلة','Stage'],f:{
      name:{t:'text',n:['اسم المرحلة','Stage name'],req:1,ar:1},
      parent:{t:'rec',of:'stage',n:['قسم من مرحلة (اختياري)','Part of a stage (optional)']},
      part:{t:'select',n:['لمين؟','For which part?'],o:[['shops',['🏪 المحلات','🏪 Shops']],['apts',['🏠 الشقق','🏠 Apartments']],['roof',['🔝 الروف','🔝 Roof']],['all',['🧩 مشترك','🧩 Shared']]]},
      gen:{t:'yes',n:['بدون تواريخ (مصاريف عامة على طول المشروع)','No dates (general costs across the project)']},
      from:{t:'date',n:['بلّشت','Started'],when:v=>!v.gen},
      to:{t:'date',n:['خلصت','Finished'],when:v=>!v.gen},
      budget:{t:'money',n:['المقدّر (الميزانية)','Estimate (budget)']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['صور ومخططات','Photos & plans'],wide:1}}}]},
  cost:{g:'main',home:'#/building/costs',icon:'🧾',one:['مصروف بناء','Building cost'],title:'item',sort:'date',dates:'date',filter:'part',find:['nn','item','memo'],sections:[
    {icon:'🧾',n:['المصروف','Cost'],f:{
      nn:{t:'text',quiet:1,n:['رقم القيد','Entry no.']},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:()=>today()},
      stage:{t:'rec',of:'stage',n:['المرحلة','Stage'],req:1},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      item:{t:'text',n:['البند','Item'],ar:1},
      who:{t:'person',n:['المعلم أو المورّد (اختياري)','Contractor or supplier (optional)']},
      part:{t:'select',n:['لمين؟ (إذا غير المرحلة)','For which part? (if not the stage’s)'],o:[['shops',['🏪 المحلات','🏪 Shops']],['apts',['🏠 الشقق','🏠 Apartments']],['roof',['🔝 الروف','🔝 Roof']],['all',['🧩 مشترك','🧩 Shared']]]},
      tx:{t:'rec',of:'tx',free:1,n:['الدفعة (من البنك أو العهدة)','The payment (bank or custody)']},
      memo:{t:'long',n:['البيان','Description'],ar:1,wide:1},
      files:{t:'files',n:['الفاتورة','Invoice'],wide:1}}}]},
  deal:{g:'main',home:'#/building/deals',icon:'🤝',one:['بند اتفاق','Agreement line'],title:'name',sort:'name',asc:1,find:['name','memo'],sections:[
    {icon:'🤝',n:['الاتفاق','Agreement'],f:{
      who:{t:'person',n:['مع مين؟','With whom?'],req:1},
      stage:{t:'rec',of:'stage',n:['المرحلة','Stage']},
      date:{t:'date',n:['تاريخ الاتفاق','Agreed on']},
      name:{t:'text',n:['الشغل','Work'],req:1,ar:1},
      unit:{t:'text',n:['الوحدة','Unit'],ar:1},
      qE:{t:'number',n:['الكمية المتفق عليها','Agreed quantity']},
      pE:{t:'number',n:['سعر الوحدة المتفق عليه ₪','Agreed unit price ₪']},
      qA:{t:'number',n:['الكمية الفعلية','Actual quantity']},
      pA:{t:'number',n:['سعر الوحدة الفعلي ₪','Actual unit price ₪']},
      disc:{t:'number',n:['خصم على هالبند ₪','Discount on this line ₪']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  remit:{g:'main',home:'#/accounts/remits',icon:'📨',one:['حوالة','Remittance'],title:'toWho',sort:'date',dates:'date',filter:'status',find:['toWho','fromBank','toBank','ref','memo'],sections:[
    {icon:'📨',n:['الحوالة','Remittance'],f:{
      date:{t:'date',n:['التاريخ','Date'],req:1,def:()=>today()},
      fromAcc:{t:'acct',n:['من أي حساب من حساباتك؟ (اختياري)','From which of your accounts? (optional)'],h:['بيعبّي الدولة والبنك والعملة لحاله','Fills the country, bank and currency']},
      fromCc:{t:'country',n:['من دولة','From country']},
      fromBank:{t:'text',opts:'bank',cc:'fromCc',n:['البنك المرسل','Sending bank'],ar:1},
      toAcc:{t:'acct',n:['لأي حساب من حساباتك؟ (إذا الحوالة إلك)','To which of your accounts? (if it is yours)'],h:['اتركه فاضي إذا الحوالة لشخص ثاني','Leave empty if it goes to someone else']},
      toCc:{t:'country',n:['إلى دولة','To country']},
      toBank:{t:'text',opts:'bank',cc:'toCc',n:['البنك المستلم','Receiving bank'],ar:1},
      toWho:{t:'text',n:['المستلم أو الحساب','Recipient or account'],ar:1},
      toP:{t:'person',n:['المستلم من الأشخاص (بيطلع بملفه)','Recipient as a person (shows in their file)']},
      sent:{t:'money',n:['المبلغ المرسل','Amount sent'],req:1},
      rate:{t:'number',n:['السعر (شيقل لكل وحدة)','Rate (ILS per unit)']},
      got:{t:'money',n:['المبلغ المستلم','Amount received']},
      fee:{t:'money',n:['العمولة','Fee']},
      status:{t:'select',n:['الحالة','Status'],def:()=>'done',o:[['done',['✅ تم','✅ Done']],['doing',['⏳ قيد التنفيذ','⏳ In progress']],['held',['⏸ معلّق','⏸ On hold']],['void',['✖ ملغي','✖ Cancelled']]]},
      ref:{t:'text',n:['رقم المرجع','Reference']},
      mv:{t:'rec',of:'tx',n:['انسجلت حركة بالحسابات','Recorded in accounts'],when:v=>!!v.mv},
      tx:{t:'rec',of:'tx',n:['الإيداع بالبنك (إذا وصلت)','Bank deposit (if received)']},
      memo:{t:'long',n:['التفاصيل','Details'],ar:1,wide:1}}}]},
  vbill:{g:'main',home:'#/building/workers',icon:'👷',one:['سطر كشف معلم','Contractor statement line'],title:'memo',sort:'date',dates:'date',find:['nn','memo'],sections:[
    {icon:'👷',n:['الكشف','Statement'],f:{
      nn:{t:'text',quiet:1,n:['رقم القيد','Entry no.']},
      who:{t:'person',n:['المعلم أو المورّد','Contractor or supplier'],req:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:()=>today()},
      owed:{t:'money',n:['إله (فاتورة أو مستحق)','Owed to them (bill)']},
      paid:{t:'money',n:['دفعتله','Paid to them']},
      ret:{t:'yes',n:['مواد رجعت (مرتجع، مش دفعة)','Returned goods (not a payment)'],when:v=>!!v.paid},
      disc:{t:'money',n:['خصم سامحك فيه','Discount given'],h:['بينقص من اللي إله، وما بينحسب دفعة','Lowers what you owe, not a payment']},
      stage:{t:'rec',of:'stage',n:['المرحلة (اختياري)','Stage (optional)']},
      tx:{t:'rec',of:'tx',free:1,n:['الدفعة','The payment'],h:['اكتب المبلغ أو التاريخ أو رقم القيد. اللي انربطت قبل ما بتطلع','Type amount, date or entry no. Linked ones are hidden']},
      memo:{t:'long',n:['البيان','Description'],ar:1,wide:1}}}]},
  trip:{g:'main',home:'#/daily/trips',icon:'✈️',one:['سفرة','Trip'],title:'name',sort:'from',filter:'country',dates:'from',find:['name','city','memo'],sections:[
    {icon:'✈️',n:['السفرة','Trip'],f:{
      country:{t:'country',n:['الدولة','Country'],req:1},
      name:{t:'text',n:['اسم السفرة','Trip name'],req:1,ar:1},
      city:{t:'text',n:['المدينة','City'],ar:1},
      from:{t:'date',n:['من','From'],req:1},
      to:{t:'date',n:['لـ','To']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['تذاكر وحجوزات وصور','Tickets, bookings & photos'],wide:1}}}]},
  stock:{g:'main',home:'#/accounts/stocks',icon:'📊',one:['سهم','Stock'],title:'company',sort:'company',asc:1,filter:'market',find:['company','sym','market'],sections:[
    {icon:'📊',n:['السهم','Stock'],f:{
      company:{t:'text',n:['الشركة','Company'],req:1,ar:1,dup:1},
      sym:{t:'text',n:['الرمز','Symbol']},
      market:{t:'pick',n:['السوق','Market'],list:'market'},
      shares:{t:'number',n:['عدد الأسهم','Shares'],req:1},
      price:{t:'number',n:['سعر السهم الحالي','Current share price'],req:1},
      coin:{t:'coin',n:['العملة','Currency'],req:1,def:()=>'AED'},
      date:{t:'date',n:['تاريخ الشراء أو الاكتتاب','Bought on']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  recur:{g:'main',home:'#/daily/recurring',icon:'🔁',one:['دفعة متكررة','Recurring payment'],title:'name',sort:'name',asc:1,filter:'type',find:['memo'],sections:[
    {icon:'🔁',n:['الدفعة','Payment'],f:{
      name:{t:'text',n:['الاسم','Name'],req:1,ar:1,dup:1},
      type:{t:'select',n:['النوع','Type'],def:()=>'out',wide:1,o:[['out',['💸 بصرفها','💸 I pay']],['in',['💰 بقبضها','💰 I receive']],['ppl',['🤝 لشخص (على حسابه)','🤝 To a person (on account)']]]},
      amount:{t:'money',n:['مبلغ كل دفعة','Amount each time'],req:1},
      every:{t:'select',n:['بتتكرر كل','Repeats every'],def:()=>'1',o:[['1',['شهر','Month']],['2',['شهرين','2 months']],['3',['3 شهور','3 months']],['6',['6 شهور','6 months']],['12',['سنة','Year']]]},
      day:{t:'int',n:['يوم بالشهر (1–28)','Day of month (1–28)'],def:()=>1},
      start:{t:'date',n:['من تاريخ','From'],req:1,def:today},
      end:{t:'date',n:['لتاريخ (اختياري)','Until (optional)']},
      acct:{t:'acct',n:['من أو لحساب','From / to account']},
      person:{t:'person',n:['الشخص أو الجهة','Person or party']},
      item:{t:'pick',n:['البند','Item'],list:'item',when:v=>v.type!=='ppl'},
      lease:{t:'rec',of:'lease',n:['عقد الإيجار (اختياري)','Lease (optional)'],when:v=>v.type==='in'},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  pdc:{g:'main',home:'#/accounts/cheques',icon:'🧾',one:['شيك مؤجل','Post-dated cheque'],title:'person',sort:'due',asc:1,filter:'dir',dates:'due',find:['no','memo'],sections:[
    {icon:'🧾',n:['الشيك','Cheque'],f:{
      dir:{t:'select',n:['الشيك','The cheque'],def:()=>'out',wide:1,o:[['out',['🔴 مني لغيري','🔴 From me']],['in',['🟢 إلي من غيري','🟢 To me']]]},
      person:{t:'person',n:['لمين أو من مين؟','With whom?'],req:1},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      due:{t:'date',n:['تاريخ الاستحقاق','Due date'],req:1},
      pm:{t:'select',quiet:1,n:['طريقة الدفع','Method'],o:[['cash',['💵 نقدي','💵 Cash']],['bank',['🏦 تحويل بنكي','🏦 Bank transfer']]]},
      no:{t:'text',n:['رقم الشيك','Cheque number']},
      acct:{t:'acct',n:['على أي حساب بنك؟','Bank account']},
      item:{t:'pick',n:['البند','Item'],list:'item'},
      prop:{t:'rec',of:'prop',n:['عن أي عقار؟ (اختياري)','Property (optional)'],when:v=>v.dir!=='in'},
      lease:{t:'rec',of:'lease',n:['عقد الإيجار (اختياري)','Lease (optional)'],when:v=>v.dir==='in'},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      doc:{t:'files',n:['نسخة العقد','The contract'],wide:1},
      files:{t:'files',n:['صورة الشيك','Cheque picture'],wide:1}}}]},
  secd:{g:'main',home:'#/accounts/rentsec',icon:'🛡',one:['تأمين شقة','Rent deposit'],title:'person',sort:'date',filter:'dir',dates:'date',find:['memo','why'],sections:[
    {icon:'🛡',n:['التأمين','Deposit'],f:{
      dir:{t:'select',n:['التأمين','The deposit'],def:()=>'out',wide:1,o:[['out',['🔴 أنا دفعته للمالك','🔴 I paid it to the owner']],['in',['🟢 المستأجر دفعه إلي','🟢 The tenant paid me']]]},
      person:{t:'person',n:['لمين أو من مين؟','With whom?'],req:1},
      amount:{t:'money',n:['مبلغ التأمين','Amount'],req:1},
      date:{t:'date',n:['تاريخ دفعه','Paid on'],req:1},
      acct:{t:'acct',n:['على أي حساب؟','Account']},
      prop:{t:'rec',of:'prop',n:['عن أي عقار؟ (اختياري)','Property (optional)']},
      lease:{t:'rec',of:'lease',n:['عقد الإيجار (اختياري)','Lease (optional)'],when:v=>v.dir==='in'},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      doc:{t:'files',n:['نسخة العقد','The contract'],wide:1},
      files:{t:'files',n:['وصل التأمين وفواتير الصيانة','Receipt and repair bills'],wide:1}}}]},
  event:{g:'main',home:'#/people/events',icon:'🎉',one:['مناسبة','Occasion'],title:'title',sort:'date',dates:'date',filter:'dir',find:['type','gift','memo'],sections:[
    {icon:'🎉',n:['المناسبة','Occasion'],f:{
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      type:{t:'text',n:['نوعها (عرس، عزا، مولود، نجاح…)','Type (wedding, condolence, birth…)'],ar:1},
      title:{t:'text',n:['العنوان','Title'],ar:1},
      person:{t:'person',n:['صاحب المناسبة','Whose occasion']},
      role:{t:'text',n:['صلته (قريب، صديق، جار…)','Relation'],ar:1},
      dir:{t:'select',n:['الواجب','Duty'],def:()=>'gave',o:[['gave',['🎁 أنا قدّمت','🎁 I gave']],['got',['📥 قدّموا إلي','📥 I received']],['none',['📅 للعلم','📅 For info']]]},
      gift:{t:'text',n:['الهدية أو الواجب','Gift'],ar:1},
      amount:{t:'money',n:['المبلغ','Amount']},
      place:{t:'text',n:['المكان','Place'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  edu:{g:'main',home:'#/people/edu',icon:'🎓',one:['قسط أو مصروف تعليم','Education cost'],title:'school',sort:'date',dates:'date',pickf:['school','person','cat','year'],find:['school','grade','memo'],sections:[
    {icon:'🎓',n:['التعليم','Education'],f:{
      person:{t:'person',n:['الطالب','Student'],req:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      school:{t:'text',n:['المدرسة أو الجامعة','School'],ar:1},
      grade:{t:'text',n:['الصف','Grade'],ar:1},
      year:{t:'text',n:['السنة الدراسية','School year']},
      cat:{t:'text',n:['البند (أقساط، كتب، باص…)','Item (fees, books, bus…)'],ar:1},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  diwan:{g:'main',home:'#/people/diwan',icon:'🏛️',one:['دفعة ديوان','Diwan payment'],title:'kind',sort:'date',dates:'date',filter:'year',find:['memo'],sections:[
    {icon:'🏛️',n:['الدفعة','Payment'],f:{
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      kind:{t:'text',n:['النوع (اشتراك، تبرع…)','Type (subscription, donation…)'],ar:1},
      year:{t:'text',n:['عن سنة','For year']},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  crypto:{g:'main',home:'#/accounts/wallets',icon:'🪙',one:['عملة رقمية','Crypto'],title:'sym',sort:'date',filter:'kind',find:['memo'],sections:[
    {icon:'🪙',n:['العملة الرقمية','Crypto'],f:{
      kind:{t:'select',n:['شو هاد؟','What is it?'],def:()=>'coin',wide:1,o:[['coin',['🪙 عملة','🪙 Coin']],['dep',['📥 إيداع بالمنصة','📥 Deposit']],['bal',['💼 رصيد المحفظة','💼 Wallet balance']]]},
      sym:{t:'text',n:['الرمز (BTC، ETH…)','Symbol'],when:v=>v.kind==='coin'},
      date:{t:'date',n:['التاريخ','Date'],def:today},
      bq:{t:'number',n:['الكمية المشتراة','Bought qty'],when:v=>v.kind==='coin'},
      bu:{t:'money',n:['قيمة الشراء','Bought for'],when:v=>v.kind==='coin'},
      sq:{t:'number',n:['الكمية المباعة','Sold qty'],when:v=>v.kind==='coin'},
      su:{t:'money',n:['قيمة البيع','Sold for'],when:v=>v.kind==='coin'},
      amount:{t:'money',n:['المبلغ','Amount'],when:v=>v.kind!=='coin'},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  will:{g:'main',home:'#/docs/will',icon:'📜',one:['بند وصية أو طوارئ','Will / emergency item'],title:'title',sort:'part',asc:1,filter:'part',find:['text','rel'],sections:[
    {icon:'📜',n:['البند','Item'],f:{
      part:{t:'select',n:['القسم','Section'],def:()=>'emerg',wide:1,o:[['me',['🪪 بياناتي بالوصية','🪪 My details']],['heir',['👪 وارث وحصته','👪 Heir and share']],['asset',['🏠 ملك بالوصية','🏠 Asset in the will']],['cond',['📌 شرط أو تعليمات','📌 Condition']],['role',['⚖️ منفّذ، ناظر، وصي','⚖️ Executor, guardian']],['emerg',['🆘 ملف الطوارئ','🆘 Emergency file']]]},
      cat:{t:'select',n:['قسم الطوارئ','Emergency section'],when:v=>v.part==='emerg',o:[['med',['🩺 معلومات طبية','🩺 Medical']],['tel',['📞 أرقام مهمة','📞 Important numbers']],['ins',['🛡 التأمينات','🛡 Insurance']],['debt',['🤝 أمانات وديون مو مسجّلة','🤝 Unrecorded debts']],['inst',['📜 وصية وتعليمات','📜 Instructions']],['where',['🗂 أماكن الوثائق والمفاتيح','🗂 Where documents are']],['online',['💻 حسابات إلكترونية (بدون كلمات سر)','💻 Online accounts (no passwords)']]]},
      title:{t:'text',n:['العنوان','Title'],req:1,ar:1},
      person:{t:'person',n:['الشخص','Person'],when:v=>v.part!=='cond'},
      rel:{t:'text',n:['الصلة أو الدور','Relation or role'],ar:1,when:v=>v.part==='heir'||v.part==='role'},
      shares:{t:'text',n:['الحصص أو النصيب','Shares'],when:v=>v.part==='heir'||v.part==='asset'},
      loc:{t:'text',n:['الموقع','Location'],ar:1,when:v=>v.part==='asset'},
      text:{t:'long',n:['التفاصيل','Details'],ar:1,wide:1}}}]},
  val:{g:'main',home:'#/accounts/valuables',icon:'💍',one:['قطعة','Item'],title:'desc',sort:'date',dates:'date',pickf:['own','kar','place'],find:['desc','inv','place','owner','memo'],sections:[
    {icon:'💍',n:['القطعة','Item'],f:{
      desc:{t:'text',n:['الصنف أو الوصف','Description'],req:1,ar:1},
      qty:{t:'number',n:['العدد','Quantity'],def:()=>1},
      wt:{t:'number',n:['الوزن (غرام)','Weight (g)']},
      kar:{t:'select',n:['العيار','Karat'],def:()=>'21',o:[['24',['عيار 24','24k']],['22',['عيار 22','22k']],['21',['عيار 21','21k']],['18',['عيار 18','18k']],['0',['مش ذهب','Not gold']]]},
      date:{t:'date',n:['تاريخ الشراء','Bought on']},
      inv:{t:'text',n:['رقم الفاتورة','Invoice no.']},
      cost:{t:'money',n:['سعر الشراء (الإجمالي)','Purchase price (total)']},
      place:{t:'text',n:['مكان الحفظ','Kept at'],ar:1},
      own:{t:'person',n:['لمين','Belongs to']},
      owner:{t:'text',n:['لمين (المكتوب من قبل)','Belongs to (as typed before)'],ar:1,when:v=>!!v.owner&&!v.own},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['الفاتورة والصور','Invoice & photos'],wide:1}}}]},
  pcost:{g:'main',home:'#/property/pcosts',icon:'📌',one:['مبلغ قديم لعقار','Old property amount'],title:'memo',sort:'date',dates:'date',filter:'dir',find:['memo'],sections:[
    {icon:'📌',n:['المبلغ','Amount'],f:{
      prop:{t:'rec',of:'prop',n:['العقار','Property'],req:1},
      dir:{t:'select',n:['شو هو؟','What is it?'],def:()=>'out',o:[['out',['🧾 مصروف على العقار','🧾 Expense']],['in',['💰 إيراد من العقار','💰 Income']]]},
      date:{t:'date',n:['التاريخ (أو آخر الفترة)','Date (or end of period)'],req:1,def:today},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      lease:{t:'rec',of:'lease',n:['المستأجر (عقد الإيجار)','Tenant (lease)'],when:v=>v.dir==='in'},
      cat:{t:'text',n:['البند (صيانة، مسقفات، إيجار…)','Item (repairs, taxes, rent…)'],ar:1},
      memo:{t:'long',n:['البيان','Details'],ar:1,wide:1},
      files:{t:'files',n:['الإيصالات','Receipts'],wide:1}}}]},
  pval:{g:'main',home:'#/property/pvals',icon:'📐',one:['تقييم','Valuation'],title:'prop',sort:'date',dates:'date',find:['by','memo'],sections:[
    {icon:'📐',n:['التقييم','Valuation'],f:{
      prop:{t:'rec',of:'prop',n:['العقار','Property'],req:1},
      date:{t:'date',n:['بتاريخ','As of'],req:1,def:today},
      amount:{t:'money',n:['كم بيسوى','Value'],req:1},
      by:{t:'text',n:['مين قيّمه أو من وين السعر','Valued by / source'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['تقرير التقييم','Valuation report'],wide:1}}}]},
  gua:{g:'main',home:'#/property/guarantees',icon:'🧾',one:['ضمان أو شيك','Guarantee or cheque'],title:'title',sort:'due',asc:1,filter:'type',dates:'due',find:['title','no','bank','place','memo'],sections:[
    {icon:'🧾',n:['الورقة','The paper'],f:{
      type:{t:'select',n:['شو هي؟','What is it?'],def:()=>'note',wide:1,o:[['note',['📜 كمبيالة','📜 Promissory note']],['chq',['🏦 شيك','🏦 Cheque']],['gua',['🛡 كفالة أو ضمان','🛡 Guarantee']],['inv',['🧾 فاتورة مهمة','🧾 Key invoice']],['war',['🔧 ضمان جهاز','🔧 Warranty']],['dep',['💰 تأمين مسترد','💰 Refundable deposit']],['oth',['🔖 غير','🔖 Other']]]},
      side:{t:'select',n:['لمين؟','Whose side?'],def:()=>'me',o:[['me',['🟢 معي على غيري','🟢 I hold it']],['they',['🔴 عليّ لغيري','🔴 Given by me']]]},
      status:{t:'select',n:['وضعها','Status'],def:()=>'on',o:[['on',['🟠 سارية','🟠 Active']],['done',['✅ انقبضت أو انردّت','✅ Settled or returned']],['bad',['⛔ رجعت أو متأخرة','⛔ Bounced or overdue']],['off',['⚪ ملغية','⚪ Cancelled']]]},
      title:{t:'text',n:['البيان','Description'],req:1,ar:1,wide:1},
      person:{t:'person',n:['الشخص أو الجهة','Person or party']},
      amount:{t:'money',n:['المبلغ','Amount']},
      no:{t:'text',n:['رقمها','Number']},
      bank:{t:'text',n:['البنك أو المحل','Bank or shop'],ar:1},
      date:{t:'date',n:['تاريخها','Issued on'],def:today},
      due:{t:'date',n:['بتستحق أو بتنتهي','Due or expires']},
      place:{t:'text',n:['وين الورقة الأصلية','Where the original is'],ar:1},
      memo:{t:'long',n:['التفاصيل','Details'],ar:1,wide:1},
      files:{t:'files',n:['صورتها','Scans'],wide:1}}}]},
  rentp:{g:'main',home:'#/property/rentp',icon:'💵',one:['دفعة إيجار (سجل الحبايل)','Rent payment (log)'],title:'by',sort:'date',dates:'date',find:['how','ref','by','memo'],sections:[
    {icon:'💵',n:['الدفعة','Payment'],f:{
      lease:{t:'rec',of:'lease',n:['العقد','Lease'],req:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      how:{t:'text',n:['طريقة الدفع','Method'],ar:1},
      ref:{t:'text',n:['رقم الشيك أو المرجع','Cheque / reference']},
      by:{t:'text',n:['مين استلمها','Received by'],ar:1},
      byP:{t:'person',n:['اللي استلمها من الأشخاص (بيطلع بملفه)','Received by, as a person'],when:v=>!!v.byP||!!v.by},
      tx:{t:'rec',of:'tx',n:['الحركة المربوطة','Linked move']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  landp:{g:'main',home:'#/building/land',icon:'🌱',one:['دفعة من ثمن الأرض','Land payment'],title:'desc',sort:'date',dates:'date',find:['desc','src','cat','memo'],sections:[
    {icon:'🌱',n:['الدفعة','Payment'],f:{
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      desc:{t:'text',n:['التفاصيل','Details'],req:1,ar:1},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      src:{t:'text',n:['مسحوب من','Paid from'],ar:1},
      cat:{t:'text',n:['التصنيف','Category'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  zakat:{g:'main',home:'#/accounts/zakat',icon:'🌙',one:['دفعة زكاة','Zakat payment'],title:'hawl',sort:'date',dates:'date',filter:'hawl',find:['memo'],sections:[
    {icon:'🌙',n:['الدفعة','Payment'],f:{
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      zk:{t:'select',n:['النوع','Kind'],def:()=>'mal',o:[['mal',['🌙 زكاة مال','🌙 Zakat']],['fitr',['🌾 زكاة فطر','🌾 Zakat al-Fitr']],['sad',['🤲 صدقة','🤲 Charity']],['jar',['🕌 صدقة جارية','🕌 Ongoing charity']],['kaf',['⚖️ كفارة','⚖️ Expiation']],['nadr',['📿 نذر','📿 Vow']]]},
      zi:{t:'rec',of:'zinv',n:['عن جرد الزكاة','For zakat count']},
      hawl:{t:'text',n:['عن حول (سنة)','For year (hawl)']},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      to:{t:'text',n:['لمين','Paid to'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  mat:{g:'main',home:'#/building/materials',icon:'📦',one:['سطر كشف مواد','Materials statement line'],title:'inv',sort:'date',dates:'date',filter:'ty',find:['inv','items','memo'],sections:[
    {icon:'📦',n:['السطر','Line'],f:{
      ty:{t:'select',n:['شو هو؟','What is it?'],def:()=>'inv',wide:1,o:[['inv',['🧾 فاتورة مواد','🧾 Invoice']],['rcv',['💵 دفعة للمورّد (سند قبض)','💵 Payment to supplier']],['ret',['↩️ مرتجع','↩️ Return']],['pay',['📥 رجّعلي مصاري (سند دفع)','📥 Refund from supplier']]]},
      who:{t:'person',n:['المورّد','Supplier'],req:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      inv:{t:'text',n:['رقم الفاتورة أو البيان','Invoice no. or note']},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      stage:{t:'rec',of:'stage',n:['المرحلة','Stage']},
      items:{t:'long',n:['المواد','Items'],ar:1,wide:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},
      files:{t:'files',n:['صورة الفاتورة','Invoice photo'],wide:1}}}]},
  lgcy:{g:'main',home:'#/property/inherit',icon:'🗝',one:['بيانات الإرث والوصية (من القديم)','Legacy heritage/will data'],title:'name',sort:'name',locked:()=>true,sections:[{icon:'🗝',n:['البيانات','Data'],f:{name:{t:'text',n:['القسم','Part']},at:{t:'text',n:['آخر تعديل','Updated']},json:{t:'long',n:['البيانات','Data'],wide:1},files:{t:'files',n:['المرفقات','Files'],wide:1}}}]},
  mtot:{g:'main',home:'#/building/materials',icon:'📄',one:['آخر كشف مورّد','Latest supplier statement'],title:'at',sort:'at',sections:[
    {icon:'📄',n:['الكشف','Statement'],f:{
      who:{t:'person',n:['المورّد','Supplier'],req:1},at:{t:'date',n:['تاريخ الاستيراد','Imported on']},from:{t:'date',n:['أول حركة بالكشف','First move']},
      open:{t:'money',n:['الرصيد المدوّر','Carried balance']},dr:{t:'money',n:['مجموع المدين','Total debit']},cr:{t:'money',n:['مجموع الدائن','Total credit']},bal:{t:'money',n:['رصيد آخر الكشف','Closing balance']},
      ids:{t:'long',n:['أرقام أسطر الكشف','Statement line ids'],wide:1}}}]},
  est:{g:'main',home:'#/building/estimates',icon:'📐',one:['بند تقديري','Estimate line'],title:'item',sort:'stage',find:['item','memo'],sections:[
    {icon:'📐',n:['البند','Line'],f:{
      stage:{t:'rec',of:'stage',n:['المرحلة','Stage']},
      item:{t:'text',n:['البند','Item'],req:1,ar:1},
      amount:{t:'money',n:['المقدّر','Estimate'],req:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  jd:{g:'main',home:'#/daily/journal',icon:'📒',one:['قيد مؤقت','Draft entry'],title:'memo',sort:'date',dates:'date',filter:'dir',find:['memo','item'],sections:[
    {icon:'📒',n:['القيد','Entry'],f:{
      dir:{t:'select',n:['شو هو؟','What is it?'],def:()=>'out',wide:1,o:[['out',['🧾 صرفت','🧾 Spent']],['in',['💰 قبضت','💰 Received']],['pay',['💸 دفعت لشخص','💸 Paid a person']],['recv',['📥 استلمت من شخص','📥 Got from a person']],['move',['🔁 حوّلت بين حساباتي','🔁 Moved between accounts']]]},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      who:{t:'person',n:['مع مين؟','With whom?'],when:v=>v.dir!=='move'},
      acct:{t:'acct',n:['الحساب','Account']},
      to:{t:'acct',n:['لحساب','To account'],when:v=>v.dir==='move'},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      pm:{t:'select',quiet:1,n:['طريقة الدفع','Method'],o:[['chq',['🧾 شيك','🧾 Cheque']]]},
      pmx:{t:'pick',quiet:1,list:'pay',n:['طريقة دفع من قائمتي','My payment method']},
      chq:{t:'text',n:['رقم الشيك أو المرجع','Cheque / reference no.'],when:v=>v.pm==='chq'||!!v.pmx},
      it:{t:'pick',n:['البند','Item'],list:'item',when:v=>v.dir==='out'||v.dir==='in'},
      item:{t:'text',n:['البند من القديم','Item from the old site'],ar:1,when:v=>!!v.item},
      mem:{t:'person',n:['على مين من العائلة؟ (اختياري)','For which family member? (optional)'],when:v=>v.dir==='out'},
      trip:{t:'rec',of:'trip',n:['السفرة (اختياري)','Trip (optional)'],when:v=>v.dir!=='move'},
      project:{t:'pick',n:['المشروع (اختياري)','Project (optional)'],list:'project'},
      memo:{t:'long',n:['التفاصيل','Details'],ar:1,wide:1},
      files:{t:'files',n:['الفاتورة','Invoice'],wide:1},
      tx:{t:'rec',of:'tx',n:['انرحّل لحركة','Posted as move'],when:v=>!!v.tx}}}]},
  hland:{g:'main',home:'#/property/hlands',icon:'🗺️',one:['قطعة إرث','Inherited plot'],title:'loc',sort:'no',asc:1,find:['loc','status','s1','s2','s3','s4','s5','t1','t2','t3','t4','t5'],sections:[
    {icon:'🗺️',n:['القطعة','Plot'],f:{
      no:{t:'int',n:['الرقم','No.']},loc:{t:'text',n:['الموقع','Location'],req:1,ar:1},area:{t:'int',n:['المساحة (م²)','Area (m²)']},olive:{t:'int',n:['عدد الزيتون','Olive trees']},rows:{t:'int',n:['عدد الأسراب','Rows']}}},
    {icon:'👪',n:['الحصص (الأساسي والحالي)','Shares (original and now)'],f:{s1:{t:'text',n:['الحصة 1 (الأساسي)','Share 1 (original)']},x1:{t:'select',n:['الحصة 1: وضعها هلأ','Share 1: now'],o:HXO},t1:{t:'text',n:['الحصة 1: صارت لـ / المنتفع','Share 1: now with'],when:v=>v.x1&&v.x1!=='ok'},s2:{t:'text',n:['الحصة 2 (الأساسي)','Share 2 (original)']},x2:{t:'select',n:['الحصة 2: وضعها هلأ','Share 2: now'],o:HXO},t2:{t:'text',n:['الحصة 2: صارت لـ / المنتفع','Share 2: now with'],when:v=>v.x2&&v.x2!=='ok'},s3:{t:'text',n:['الحصة 3 (الأساسي)','Share 3 (original)']},x3:{t:'select',n:['الحصة 3: وضعها هلأ','Share 3: now'],o:HXO},t3:{t:'text',n:['الحصة 3: صارت لـ / المنتفع','Share 3: now with'],when:v=>v.x3&&v.x3!=='ok'},s4:{t:'text',n:['الحصة 4 (الأساسي)','Share 4 (original)']},x4:{t:'select',n:['الحصة 4: وضعها هلأ','Share 4: now'],o:HXO},t4:{t:'text',n:['الحصة 4: صارت لـ / المنتفع','Share 4: now with'],when:v=>v.x4&&v.x4!=='ok'},s5:{t:'text',n:['الحصة 5 (الأساسي)','Share 5 (original)']},x5:{t:'select',n:['الحصة 5: وضعها هلأ','Share 5: now'],o:HXO},t5:{t:'text',n:['الحصة 5: صارت لـ / المنتفع','Share 5: now with'],when:v=>v.x5&&v.x5!=='ok'},
      status:{t:'long',n:['الحالة والتفاصيل','Status and details'],ar:1,wide:1},files:{t:'files',n:['صور ومخططات','Photos & maps'],wide:1}}}]},
  hdeed:{g:'main',home:'#/property/hdeeds',icon:'📜',one:['حجة','Deed'],title:'title',sort:'no',asc:1,find:['title','loc','rel','holder'],sections:[
    {icon:'📜',n:['الحجة','Deed'],f:{
      no:{t:'int',n:['الرقم','No.']},title:{t:'text',n:['تفاصيل الحجة','Deed details'],req:1,ar:1,wide:1},loc:{t:'text',n:['الموقع','Location'],ar:1},dateTxt:{t:'text',n:['التاريخ','Date']},
      rel:{t:'text',n:['صاحب العلاقة','Concerned'],ar:1},holder:{t:'text',n:['موجودة لدى','Held by'],ar:1},memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},files:{t:'files',n:['صورة الحجة','Deed scan'],wide:1}}}]},
  heir:{g:'main',home:'#/property/heirs',icon:'👨‍👩‍👧',one:['فرد بالقسمة','Family member in division'],title:'short',sort:'order',asc:1,find:['short','name','nameEn'],sections:[
    {icon:'👨‍👩‍👧',n:['الفرد','Member'],f:{
      short:{t:'text',n:['الاسم المختصر (بالقسمة)','Short name (in division)'],req:1,ar:1},role:{t:'text',n:['الصفة','Relation'],ar:1},person:{t:'person',n:['الشخص','Person']},order:{t:'int',n:['الترتيب','Order']},
      name:{t:'text',n:['الاسم حسب الجواز','Name per passport'],ar:1},nameEn:{t:'text',n:['الاسم بالإنجليزي','English name']},nameP:{t:'text',n:['الاسم حسب الهوية الفلسطينية','Name per Palestinian ID'],ar:1},nat:{t:'text',opts:'nat',n:['الجنسية','Nationality'],ar:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  hext:{g:'main',home:'#/property/hextra',icon:'🧭',one:['أرض لقريب','Relative land'],title:'loc',sort:'owner',asc:1,find:['owner','loc','partners'],sections:[
    {icon:'🧭',n:['الأرض','Land'],f:{
      owner:{t:'text',n:['المالك','Owner'],req:1,ar:1},loc:{t:'text',n:['الموقع','Location'],ar:1},area:{t:'int',n:['المساحة (م²)','Area (m²)']},olive:{t:'int',n:['عدد الزيتون','Olive trees']},
      partners:{t:'text',n:['الشركاء','Partners'],ar:1,wide:1},memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  spage:{g:'main',home:'#/accounts/safepages',icon:'🔐',one:['صفحة خزنة','Safe page'],title:'name',sort:'name',asc:1,find:['name','memo'],sections:[
    {icon:'🔐',n:['الصفحة','Page'],f:{
      name:{t:'text',n:['اسم الصفحة','Page name'],req:1,ar:1},open:{t:'money',n:['الرصيد الافتتاحي (وعملة الصفحة)','Opening balance (page currency)'],req:1},openDate:{t:'date',n:['تاريخ الافتتاحي','Opening date']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  smove:{g:'main',home:'#/accounts/safemoves',icon:'🔐',one:['حركة خزنة','Safe move'],title:'desc',sort:'date',dates:'date',find:['desc','party','cat','memo'],sections:[
    {icon:'🔐',n:['الحركة','Move'],f:{
      page:{t:'rec',of:'spage',n:['الصفحة','Page'],req:1},
      type:{t:'select',n:['نوع الحركة','Type'],def:()=>'in',wide:1,o:[['in',['📥 إيداع (داخل)','📥 Deposit']],['out',['📤 صرف (خارج)','📤 Withdrawal']]]},
      date:{t:'date',n:['التاريخ','Date'],def:today},amount:{t:'money',n:['المبلغ (بعملة الصفحة)','Amount (page currency)'],req:1},
      party:{t:'text',n:['المصدر / الجهة','Source / party'],ar:1},cat:{t:'text',n:['التصنيف','Category'],ar:1},
      desc:{t:'text',n:['البيان','Description'],ar:1,wide:1},memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},files:{t:'files',n:['صورة','Photo'],wide:1}}}]},
  shop:{g:'main',noTags:1,home:'#/shop/moves',icon:'🏪',one:['حركة محل','Shop move'],title:'memo',sort:'date',dates:'date',filter:'type',find:['memo','party'],sections:[
    {icon:'🏪',n:['الحركة','Move'],f:{
      type:{t:'select',n:['شو صار؟','What happened?'],def:()=>'out',wide:1,o:[['in',['💰 دخل','💰 Income']],['out',['💸 مصروف','💸 Expense']],['tr',['🔁 تحويل بين صناديق المحل','🔁 Between shop boxes']],['sal',['👷 راتب موظف','👷 Salary']],['cap',['🤝 رأس مال (إيداع)','🤝 Capital in']],['draw',['🤝 سحب','🤝 Withdrawal']],['set',['📌 تثبيت رصيد','📌 Set balance']],['bkin',['🏦 كشف بنك: إيداع','🏦 Bank line: in']],['bkout',['🏦 كشف بنك: سحب','🏦 Bank line: out']]]},
      us:{t:'yes',n:['حساب أمريكا (ما بيدخل بأرقام الإمارات)','USA account (not in UAE figures)']},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      box:{t:'rec',of:'sbox',n:['من صندوق / حساب المحل','Shop box / account'],when:v=>v.type!=='bkin'&&v.type!=='bkout'},
      to:{t:'rec',of:'sbox',n:['لصندوق','To box'],when:v=>v.type==='tr'},
      cin:{t:'select',n:['التصنيف','Category'],when:v=>v.type==='in',o:Object.entries(SHC.in)},
      cout:{t:'select',n:['التصنيف','Category'],when:v=>v.type==='out',o:Object.entries(SHC.out)},
      emp:{t:'rec',of:'semp',n:['الموظف','Employee'],when:v=>v.type==='sal'},
      amount:{t:'money',n:['المبلغ','Amount'],req:1},
      usd:{t:'text',n:['بالدولار (إذا في)','In USD (if any)']},
      car:{t:'rec',of:'scar',n:['السيارة','Car']},
      cont:{t:'text',n:['الحاوية','Container']},
      party:{t:'text',n:['الجهة','Party'],ar:1},
      pt:{t:'rec',of:'spart',n:['الشريك','Partner'],when:v=>v.type==='cap'||v.type==='draw'},
      memo:{t:'long',n:['البيان','Description'],ar:1,wide:1},
      files:{t:'files',n:['فاتورة أو صورة','Invoice or photo'],wide:1}}}]},
  sbox:{g:'main',home:'#/shop/boxes',icon:'🗃️',one:['صندوق أو حساب محل','Shop box or account'],title:'name',sort:'name',asc:1,find:['name','memo'],sections:[
    {icon:'🗃️',n:['الصندوق','Box'],f:{
      name:{t:'text',n:['الاسم','Name'],req:1,ar:1},
      kind:{t:'select',n:['النوع','Type'],def:()=>'cash',o:[['bank',['🏦 بنك','🏦 Bank']],['cash',['💵 كاش','💵 Cash']],['rcv',['🧾 ديون على العملاء','🧾 Customer debts']],['held',['💼 عهدة','💼 Held']],['cap',['🤝 رأس مال شريك','🤝 Partner capital']],['usa',['🌎 حساب أمريكا','🌎 USA account']]]},
      open:{t:'money',n:['الرصيد الافتتاحي','Opening balance']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  scar:{g:'main',home:'#/shop/cars',icon:'🚗',one:['سيارة بالمحل','Shop car'],title:'name',sort:'name',asc:1,pickf:['st','cont','buyer'],find:['name','plate','no','memo'],sections:[
    {icon:'🚗',n:['السيارة','Car'],f:{
      name:{t:'text',n:['السيارة','Car'],req:1},
      no:{t:'text',n:['الرقم','No.']},lot:{t:'text',n:['رقم اللوت','Lot']},vin:{t:'text',n:['رقم الشاصي','VIN']},plate:{t:'text',n:['اللوحة','Plate']},yr:{t:'text',n:['السنة','Year']},cont:{t:'text',n:['الحاوية','Container']},pd:{t:'date',n:['تاريخ الشراء','Purchase date']},
      st:{t:'text',n:['الحالة','Status']},usd:{t:'text',n:['السعر بالدولار','Price in USD']},
      photo:{t:'files',n:['صور السيارة','Car photos'],wide:1},pic:{t:'text',n:['اسم ملف الصورة','Photo file name']},
      cost:{t:'money',n:['الكلفة','Cost']},sold:{t:'money',n:['سعر البيع','Sold for']},sd:{t:'date',n:['تاريخ البيع','Sale date']},buyer:{t:'text',n:['المشتري','Buyer'],ar:1},parts:{t:'long',n:['القطع','Parts'],ar:1,wide:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},photo:{t:'files',n:['صور','Photos'],wide:1}}},
    {icon:'📚',fold:()=>true,n:['بيع السيارة كمرجع (للعلم فقط، غير محسوب بالمبيعات)','Sale for reference (not counted in sales)'],f:{
      rse:{t:'money',n:['بيع الماكينة','Engine sale']},rso:{t:'money',n:['باقي القطع أو السيارة كاملة','Other parts or whole car']},rst:{t:'money',n:['مجموع البيع','Total sale']},rsl:{t:'long',n:['تفصيل البيع','Sale details'],ar:1,wide:1}}}]},
  scont:{g:'main',home:'#/shop/conts',icon:'🚢',one:['حاوية','Container'],title:'code',sort:'d',dates:'d',find:['code','name','no'],sections:[
    {icon:'🚢',n:['الحاوية','Container'],f:{
      code:{t:'text',n:['الرمز','Code'],req:1},name:{t:'text',n:['الاسم','Name']},no:{t:'text',n:['رقم الحاوية','Container no.']},d:{t:'date',n:['تاريخ الشحن','Ship date']},st:{t:'text',n:['الحالة','Status']},shp:{t:'money',n:['شحن وتخليص الحاوية كامل (للعلم فقط، بيحلّ محل المسجّل بالحركات)','Full shipping & clearance (reference only, used instead of the recorded moves)']},memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  semp:{g:'main',home:'#/shop/staff',icon:'👷',one:['موظف بالمحل','Shop employee'],title:'name',sort:'name',asc:1,find:['name','memo'],sections:[
    {icon:'👷',n:['الموظف','Employee'],f:{
      name:{t:'text',n:['الاسم','Name'],req:1,ar:1},photo:{t:'files',one:1,n:['الصورة','Photo']},who:{t:'person',n:['نفسه بصفحة الأشخاص (إذا موجود)','Same person in People (if any)']},job:{t:'text',n:['الوظيفة','Job'],ar:1},nat:{t:'text',opts:'nat',n:['الجنسية','Nationality'],ar:1},sal:{t:'money',n:['الراتب','Salary']},from:{t:'date',n:['بلّش','Started']},to:{t:'date',n:['ترك','Left']},iq:{t:'date',n:['انتهاء الإقامة','Residency expiry']},pp:{t:'date',n:['انتهاء الجواز','Passport expiry']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1},files:{t:'files',n:['إقامة وأوراق','Residency & papers'],wide:1}}}]},
  spart:{g:'main',home:'#/shop/partners',icon:'🤝',one:['شريك بالمحل','Shop partner'],title:'name',sort:'name',asc:1,find:['name','memo'],sections:[
    {icon:'🤝',n:['الشريك','Partner'],f:{
      name:{t:'text',n:['الاسم','Name'],req:1,ar:1},loc:{t:'text',n:['المكان','Where'],ar:1},share:{t:'text',n:['النسبة %','Share %']},cap:{t:'money',n:['رأس المال','Capital']},debt:{t:'money',n:['دين عليه','Debt owed']},box:{t:'rec',of:'sbox',n:['حساب رأس ماله','Capital account']},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}}]},
  logo:{g:'main',home:'#/settings/logos',icon:'🖼️',one:['شعار','Logo'],title:'name',sort:'name',asc:1,filter:'what',sections:[
    {icon:'🖼️',n:['الشعار','Logo'],f:{
      what:{t:'select',n:['شعار لـ','Logo for'],def:()=>'bank',o:[['bank',['🏦 بنك','🏦 Bank']],['org',['🏢 شركة أو جهة','🏢 Company']],['box',['💵 صندوق كاش','💵 Cash box']],['country',['🏳️ دولة','🏳️ Country']]]},
      country:{t:'country',n:['الدولة','Country'],when:r=>r.what==='country'},
      name:{t:'text',n:['الاسم متل ما هو مكتوب بالحسابات أو الأشخاص','Name as written in accounts or people'],ar:1,dup:1,when:r=>r.what!=='country'},
      logo:{t:'files',one:1,n:['الصورة','Image']}}}]},
  test:{g:'main',home:'#/settings/try',icon:'🧪',one:['تجربة','Test entry'],title:'text',filter:'cat',sections:[
    {icon:'⚙️',n:['الأساسيات','Basics'],f:{
      text:{t:'text',n:['الاسم','Name'],req:1,ar:1,dup:1},
      type:{t:'select',n:['النوع','Type'],o:[['p',['شخص','Person']],['c',['شركة','Company']]],def:()=>'p'},
      reg:{t:'text',n:['رقم السجل التجاري','Trade licence no.'],when:v=>v.type==='c'},
      born:{t:'date',n:['تاريخ الميلاد','Date of birth'],when:v=>v.type==='p'},
      cat:{t:'pick',n:['البند','Item'],list:'testCat'},
      tags:{t:'tags',n:['الوسوم','Tags'],list:'testTag'}}},
    {icon:'💰',n:['الأرقام','Numbers'],f:{
      amount:{t:'money',n:['المبلغ','Amount']},
      count:{t:'number',n:['العدد','Count']},
      vip:{t:'yes',n:['مهم','Important']}}},
    {icon:'📞',n:['التواصل','Contact'],f:{
      country:{t:'country',n:['الدولة','Country']},
      phone:{t:'phone',n:['الهاتف','Phone']},
      email:{t:'email',n:['الإيميل','Email']},
      en:{t:'text',n:['الاسم بالإنجليزي','Name in English'],en:1},
      memo:{t:'long',n:['ملاحظات','Notes'],ar:1,wide:1}}},
    {icon:'📎',n:['المرفقات','Attachments'],f:{files:{t:'files',n:['صور وملفات','Photos and files'],wide:1}}}]}
};
/* أزرار الاختيار اللي بتتعدّل من الإعدادات (opts.js): القائمة ← [النوع، الخانة]. «أمانة» مش معها لأنها بتتعبّى لحالها */
export const OPT={oRole:['person','roles'],oType:['person','tp'],oProp:['prop','kind'],oDoc:['doc','type'],oPm:['pdc','pm'],oZk:['tx','zk']};
for(const [list,[k,f]] of Object.entries(OPT))for(const s of KINDS[k].sections)if(s.f[f])s.f[f].o.forEach(([key,[ar,en]],o)=>{if(list==='oRole'&&key==='am')return;const i=ar.indexOf(' ');SEEDS.push({id:list+'-'+key,list,k:key,o,ic:ar.slice(0,i),ar:ar.slice(i+1),en:en.slice(en.indexOf(' ')+1),seed:true,...(list==='oType'&&key==='p'?{lock:true}:{})})});
export const fieldsOf=k=>Object.assign({},...(KINDS[k].sections||[]).map(s=>s.f));
/* الموعد الجاي بعد «تم» لتذكير متكرر */
export function nextDue(d,rep,now=today()){
  const [y,m,dd]=d.split('-').map(Number),iso=x=>x.toISOString().slice(0,10);
  for(let i=1;i<20000;i++){
    let x;if(rep==='m'){const e=new Date(Date.UTC(y,m+i,0)).getUTCDate();x=new Date(Date.UTC(y,m-1+i,Math.min(dd,e)))}else x=new Date(Date.UTC(y,m-1,dd+i*(rep==='w'?7:1)));
    if(iso(x)>now)return iso(x);
  }
  return d;
}
