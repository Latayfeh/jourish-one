/* قاموس نماذج الإكسل: الأعمدة والكلمات اللي بتنكتب فيها ← قيمها بالموقع */
export const SHEETS={people:['full'],marriages:['h','w'],categories:['cat','item']};
/* أوراق النماذج 2 لـ 5: بتنفتح بمراحلها */
export const LATER={accounts:2,deposits:2,moves:2,properties:3,leases:3,workers:4,agreements:4,payments:4};
export const ROLES={'عائلة':'fam','معلم':'worker','مورد':'sup','مورّد':'sup','مستأجر':'ten','عهدة':'cus','معه عهدة':'cus','أمانة عندي':'am','جهة تعامل':'party','صديق':'friend','متوفى':'dead','متوفي':'dead','أخرى':'','family':'fam','worker':'worker','contractor':'worker','supplier':'sup','tenant':'ten','contact':'party','friend':'friend','other':''};
export const CC={'فلسطين':'PS','السعودية':'SA','الإمارات':'AE','أمريكا':'US','الولايات المتحدة الأمريكية':'US','بريطانيا':'GB','انجلترا':'GB','سوريا':'SY','uae':'AE','ksa':'SA','uk':'GB','usa':'US','palestine':'PS'};
export const YES=['نعم','اه','yes','y','true'],NO=['لا','no','n','false'];
/* سطر المثال (سطر 5) ما بينسحب. إذا انكتب فوقه بنّبه */
export const EXAMPLE={people:['full','سامي نبيل المثال'],marriages:['w','هند المثال'],categories:['item','بنزين']};
/* ملف «شجرة-العائلة.xlsx» من موقع Life: العناوين بالسطر 1، والروابط بعمود «الرقم» */
export const TREE={no:'الرقم',name:'الاسم',full:'الاسم الكامل',g:'الجنس',fa:'رقم الأب',mo:'رقم الأم',sp:'أرقام الأزواج',dob:'الميلاد',dobA:'الميلاد تقريبي',dod:'الوفاة',dodA:'الوفاة تقريبية',pob:'مكان الميلاد',burial:'مكان الدفن',note:'ملاحظات'};
export const WORDS={fam:'عائلة',yes:'نعم',no:'لا',cur:'قائم',female:'أنثى',dodAbout:'الوفاة تقريباً سنة '};
/* ملف التصدير من الموقعين القديمين */
export const OLD={mar:{'أعزب / عزباء':'s','متزوج/ة':'m','مطلق/ة':'d','أرمل/ة':'w'},emCats:['🩺 معلومات طبية','📞 أرقام مهمة','🛡 التأمينات','🤝 أمانات وديون مو مسجّلة','📜 وصية وتعليمات','🗂 أماكن الوثائق والمفاتيح','💻 حسابات إلكترونية (بدون كلمات سر)'],wlRoles:{exec:'المنفّذ',exec2:'المنفّذ الاحتياطي',nazir:'الناظر',nazir2:'الناظر الاحتياطي',guard:'الوصي على القاصرين',guard2:'الوصي الاحتياطي',special:'تعليمات خاصة',copies:'أماكن النسخ'},orgW:/^(ال)?(بنك|شركة|شركه|مؤسسة|مؤسسه)$/,alW:/^ال(?=..)/,bankCols:{date:/^\s*(date|posting date|transaction date|التاريخ|تاريخ الحركة)\b|^\s*التاريخ/i,value:/value|الحق|valeur/i,amt:/^\s*(entry|amount|الحركة|المبلغ)/i,debit:/debit|withdraw|مدين|سحب|مسحوب/i,credit:/credit|deposit|دائن|إيداع|ايداع|مودع/i,desc:/particular|description|details|narrative|التفاصيل|البيان|الوصف/i,bal:/balance|الرصيد/i},remitSt:{'تم':'done','قيد التنفيذ':'doing','معلّق':'held','ملغي':'void'},acRx:{card:/بطاق|ائتمان|ائتماني/,cash:/صندوق|نقد|كاش/,save:/توفير/,cur:/جاري/,credit:/ائتمان|ائتماني/,pre:/مسبق/,bankPre:/^(ال)?بنك\s+/},male:'ذكر',female:'أنثى',fam:'عائلة',worker:'معلم',no:'لا',cur:'قائم',div:'طلاق',exp:'مصروف',inc:'دخل',dodAbout:'الوفاة تقريباً سنة ',
  tags:{'عائلة':'عائلة','قرابة':'عائلة','صديق':'صديق','متعامل':'جهة تعامل','عمل':'جهة تعامل','أمانة / عهدة':'أمانة عندي'},notPerson:['بنك','جهة / شركة','بند / مشروع'],
  fee:'عمولة',cusOf:'عهدة ',cash:'نقد',
  kinds:[['شقة','flat'],['بيت','house'],['منزل','house'],['فيلا','house'],['أرض','land'],['ارض','land'],['محل','shop'],['مكتب','office'],['مستودع','store'],['عمارة','bld']],every:{'شهري':1,'كل شهرين':2,'ربع سنوي':3,'نصف سنوي':6,'سنوي':12},ended:'منتهي',
  tripBox:'🧳 صندوق السفرات القديمة',docTypes:[['جواز','passport'],['هوية','id'],['إقامة','res'],['اقامة','res'],['رخصة','drive'],['فيزا','visa'],['تأشيرة','visa'],['ميلاد','birth']],
  /* «لمين» من اسم المرحلة القديمة */
  parts:[['shops',['محل','الارضي','الأرضي']],['apts',['شق']],['roof',['روف']]],
  cardW:/بطاق|كردت|ائتمان|\bcard\b|visa|فيزا/i,later:[],rentProp:'محلات الحبايل',rentUnit:'محل ',
  names:{her:'الإرث',will:'الوصية',emerg:'الطوارئ',zakat:'الزكاة',shop:'المحل',archive:'الأرشيف',sheets:'أوراق الإكسل',reviews:'المراجعات',mBud:'ميزانيات الشهور',safe:'الخزنة',matInv:'مخزون المواد',budget:'الميزانية',land:'الأرض',accounts:'الحسابات',tx:'الحركات',deposits:'الودائع',stocks:'الأسهم',bank:'حركات البنك',transfers:'التحويلات',custody:'العُهد',expenses:'مصاريف البناء',props:'العقارات',leases:'العقود',cars:'السيارات',docs:'الوثائق',trips:'السفرات',mort:'سجل الوفيات',reg:'السجل'}};
