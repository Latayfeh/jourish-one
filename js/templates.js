/* قاموس نماذج الإكسل: الأعمدة والكلمات اللي بتنكتب فيها ← قيمها بالموقع */
export const SHEETS={people:['full'],marriages:['h','w'],categories:['cat','item']};
/* أوراق النماذج 2 لـ 5: بتنفتح بمراحلها */
export const LATER={accounts:2,deposits:2,moves:2,properties:3,leases:3,workers:4,agreements:4,payments:4};
export const ROLES={'عائلة':'fam','معلم':'worker','مورد':'sup','مورّد':'sup','مستأجر':'ten','عهدة':'cus','معه عهدة':'cus','جهة تعامل':'party','صديق':'friend','متوفى':'dead','متوفي':'dead','أخرى':'','family':'fam','worker':'worker','contractor':'worker','supplier':'sup','tenant':'ten','contact':'party','friend':'friend','other':''};
export const CC={'فلسطين':'PS','السعودية':'SA','الإمارات':'AE','أمريكا':'US','الولايات المتحدة الأمريكية':'US','بريطانيا':'GB','انجلترا':'GB','سوريا':'SY','uae':'AE','ksa':'SA','uk':'GB','usa':'US','palestine':'PS'};
export const YES=['نعم','اه','yes','y','true'],NO=['لا','no','n','false'];
/* سطر المثال (سطر 5) ما بينسحب. إذا انكتب فوقه بنّبه */
export const EXAMPLE={people:['full','سامي نبيل المثال'],marriages:['w','هند المثال'],categories:['item','بنزين']};
/* ملف «شجرة-العائلة.xlsx» من موقع Life: العناوين بالسطر 1، والروابط بعمود «الرقم» */
export const TREE={no:'الرقم',name:'الاسم',full:'الاسم الكامل',g:'الجنس',fa:'رقم الأب',mo:'رقم الأم',sp:'أرقام الأزواج',dob:'الميلاد',dobA:'الميلاد تقريبي',dod:'الوفاة',dodA:'الوفاة تقريبية',pob:'مكان الميلاد',burial:'مكان الدفن',note:'ملاحظات'};
export const WORDS={fam:'عائلة',yes:'نعم',no:'لا',cur:'قائم',female:'أنثى',dodAbout:'الوفاة تقريباً سنة '};
/* ملف التصدير من الموقعين القديمين */
export const OLD={male:'ذكر',female:'أنثى',fam:'عائلة',worker:'معلم',no:'لا',cur:'قائم',div:'طلاق',exp:'مصروف',inc:'دخل',dodAbout:'الوفاة تقريباً سنة ',
  tags:{'عائلة':'عائلة','قرابة':'عائلة','صديق':'صديق','متعامل':'جهة تعامل','عمل':'جهة تعامل','أمانة / عهدة':'عهدة'},notPerson:['بنك','جهة / شركة','بند / مشروع'],
  later:[['accounts',2],['tx',2],['deposits',2],['stocks',2],['bank',2],['transfers',2],['custody',2],['expenses',4],['props',3],['leases',3],['cars',3],['docs',4],['trips',4],['mort',4],['reg',4]],
  names:{accounts:'الحسابات',tx:'الحركات',deposits:'الودائع',stocks:'الأسهم',bank:'حركات البنك',transfers:'التحويلات',custody:'العُهد',expenses:'مصاريف البناء',props:'العقارات',leases:'العقود',cars:'السيارات',docs:'الوثائق',trips:'السفرات',mort:'سجل الوفيات',reg:'السجل'}};
