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
