/* خريطة الموقع: المجموعات والأقسام. stage = بأي مرحلة بينفتح. القسم الجديد بينضاف هون وبس. */
const s=(id,icon,ar,en,stage,kind)=>({id,icon,name:[ar,en],stage,kind});
/* قسم بالإعدادات: p مجموعته، d سطر شرح تحت اسمه. hid: ما بيطلع بالقوائم، بينفتح من رابط أو بحث */
const d=(id,icon,ar,en,stage,p,da,de,kind)=>({...s(id,icon,ar,en,stage,kind),p,d:[da,de]});
export const SETG=[['look','🎨',['الشكل والقوائم','Look & lists']],['sec','🔒',['الأمان والخصوصية','Security & privacy']],['data','☁️',['النسخ والاستيراد','Backup & import']],['fix','🧰',['الصيانة','Maintenance']]];
export const shownOf=g=>g.items.filter(x=>!x.hid);
export const GROUPS=[
 {id:'daily',icon:'💸',name:['اليومية','Daily'],items:[
  s('moves','📥','الحركات','Transactions',2,'tx'),{...s('journal','📒','المسودات والمرحّل','Drafts & posted',2,'jd'),hid:1},s('transfers','🔀','التحويلات','Transfers',2),s('custody','💼','العُهد والأمانات','Custody & trusts',2),s('recurring','🔁','المتكررة','Recurring',2,'recur'),s('trips','✈️','السفرات','Trips',4,'trip'),s('notes','📝','المفكرة','Notebook',1,'note')]},
 {id:'accounts',icon:'🏦',name:['الحسابات','Accounts'],items:[
  s('banks','🏦','الحسابات والبنوك','Accounts & banks',2,'acct'),s('box','💵','صناديق الكاش','Cash boxes',2),s('rates','💱','أسعار الصرف','Exchange rates',2),s('remits','📨','الحوالات','Remittances',2,'remit'),s('zakat','🌙','الزكاة والصدقات','Zakat & charity',3,'zakat'),s('ss','🏛','الضمان والتقاعد','Social security',2),s('cheques','🧾','الشيكات المؤجلة','Post-dated cheques',2,'pdc'),s('rentsec','🛡','تأمينات الشقق','Rent deposits',2,'secd'),s('deposits','📈','الودائع','Deposits',2,'dep'),s('stocks','📊','الأسهم','Stocks',2,'stock'),s('wallets','👛','المحافظ والعملات','Wallets & currencies',2,'crypto'),s('valuables','💍','المقتنيات والذهب','Valuables & gold',2,'val'),s('safe','🔐','الخزنة','Safe',2),s('safemoves','🔐','حركات الخزنة','Safe moves',2,'smove'),s('safepages','🔐','صفحات الخزنة','Safe pages',2,'spage')]},
 {id:'property',icon:'🏘️',name:['الأملاك','Property'],items:[
  s('units','🏢','العقارات','Properties',3,'prop'),s('leases','📜','العقود والإيجارات','Leases & rent',3,'lease'),s('rents','💰','الإيجارات المحصّلة','Rent collected',3),s('pcosts','📌','مبالغ قديمة للعقارات','Old property amounts',3,'pcost'),s('rentp','💵','دفعات إيجار الحبايل','Building rent payments',3,'rentp'),s('pvals','📐','تقييم العقارات','Property valuations',3,'pval'),s('guarantees','🧾','الضمانات والشيكات','Guarantees & cheques',3,'gua'),s('mine','🗺️','أراضيي من الإرث','My inherited land',3),s('inherit','🌳','قسمة الإرث','Inheritance division',3),s('hlands','🗺️','أراضي الإرث','Inherited plots',3,'hland'),s('hdeeds','📜','الحجج','Deeds',3,'hdeed'),s('heirs','👨‍👩‍👧','أفراد القسمة','Family in division',3,'heir'),s('hextra','🧭','أراضي الأقارب','Relatives land',3,'hext'),s('cars','🚗','السيارات','Cars',3,'car'),s('carx','🔧','مصاريف السيارات','Car expenses',3,'cexp')]},
 {id:'shop',icon:'🏪',name:['المحل','Shop'],items:[
  s('main','🏪','المحل التجاري','Shop',3),s('moves','📥','حركات المحل','Shop moves',3,'shop'),s('report','📊','تقرير المحل','Shop report',3),s('conts','🚢','الحاويات','Containers',3,'scont'),s('boxes','🗃️','صناديق وحسابات المحل','Shop boxes',3,'sbox'),s('cars','🚗','السيارات','Cars',3,'scar'),s('staff','👷','الموظفين','Staff',3,'semp'),s('partners','🤝','الشركاء','Partners',3,'spart')]},
 {id:'building',icon:'🏗️',name:['البناء','Building'],items:[
  s('main','🏗️','ملخص البناء','Building summary',4),s('stages','🧱','المراحل','Stages',4,'stage'),s('costs','🧾','مصاريف البناء','Building costs',4,'cost'),s('workers','👷','المعلمين والموردين','Contractors & suppliers',4,'vbill'),s('deals','🤝','الاتفاقيات','Agreements',4,'deal'),s('materials','📦','كشوف المواد','Materials statements',4,'mat'),s('estimates','📐','البنود التقديرية','Estimate lines',4,'est'),s('land','🌱','ثمن الأرض','Land price',4,'landp')]},
 {id:'people',icon:'👥',name:['الأشخاص والعائلة','People & family'],short:['الأشخاص','People'],items:[
  s('all','👤','الأشخاص','People',1,'person'),s('orgs','🏢','الجهات والخدمات','Organisations & services',1),s('parties','🤝','التعاملات والكشوف','Dealings & statements',4),{...s('types','🗂','تصنيف الأسماء','Sort names',1),hid:1},s('match','🔄','مطابقة مع القديم','Match with old site',1),s('marriages','💍','الزواج','Marriages',1,'marriage'),s('tree','🌲','شجرة العائلة','Family tree',4),s('edu','🎓','التعليم','Education',4,'edu'),s('diwan','🏛️','ديوان العائلة','Family diwan',4,'diwan'),s('events','🎉','المناسبات','Occasions',4,'event'),s('deaths','🕊️','سجل الوفيات','Memorial record',4)]},
 {id:'docs',icon:'📄',name:['الوثائق','Documents'],items:[
  s('papers','🪪','الوثائق الشخصية','Personal papers',4,'doc'),s('archive','🗄️','الأرشيف','Archive',4),s('will','🖋️','الوصية والطوارئ','Will & emergency',4,'will')]},
 {id:'reports',icon:'📊',name:['التقارير','Reports'],items:[
  s('center','🖨','مركز التقارير','Report centre',5),s('income','📉','كشف الدخل','Income statement',5),s('balance','⚖️','صافي الثروة','Net worth',5),s('month','🗓','روتين الشهر والميزانية','Month routine & budget',5),s('stats','📊','الإحصائيات','Statistics',5),s('checks','🔎','النواقص والتكرار','Gaps & duplicates',5)]},
 {id:'settings',icon:'⚙️',name:['الإعدادات','Settings'],items:[
  d('look','🎨','الشكل واللغة','Look & language',0,'look','اللغة، الوضع الليلي، حجم الخط، والنسخة','Language, dark mode, text size, version'),
  d('letter','🖨','راس التقارير والتوقيع','Report header & signature',1,'look','الاسم والتواصل والتوقيع على كل تقرير','Name, contact and signature on reports'),
  d('lists','🗂️','خياراتي والقوائم','My choices & lists',1,'look','الصفات والأنواع والبنود والدول والعملات','Roles, types, items, countries, currencies'),
  d('logos','🖼️','الشعارات والأعلام','Logos & flags',1,'look','شعارات البنوك والمحل والجهات','Logos of banks, shop and parties','logo'),
  d('users','🔑','الحساب وكلمة السر','Account & password',1,'sec','اسمك وصورتك، البصمة، كلمة السر، مفتاح الاسترجاع','Name, photo, biometrics, password, recovery key'),
  d('privacy','🙈','إخفاء الأرقام وأقفال الأقسام','Hide numbers & section locks',1,'sec','تغطية المبالغ، ورقم سري لأي قسم','Cover amounts, PIN for any section'),
  d('sync','☁️','ربط الأجهزة والنسخ الاحتياطية','Sync & backups',1,'data','Dropbox، ونسخة احتياطية على جهازك','Dropbox and backup files'),
  d('import','⬇️','استيراد البيانات','Import data',1,'data','من إكسل أو من المواقع القديمة','From Excel or the old sites'),
  d('trash','🗑','المحذوفات وسجل التعديلات','Trash & change log',1,'data','رجّع اللي انحذف، وشوف شو تعدّل','Restore deleted items, see changes'),
  d('rewind','🕘','رجوع لوقت معيّن','Go back in time',1,'fix','إذا خربط إشي: رجّع البيانات زي ما كانت بأي ساعة','If something went wrong: restore data as it was at any time'),
  d('clean','🧹','تنظيف البيانات','Data clean-up',1,'fix','دمج الأشخاص والحسابات المكررة','Merge duplicate people and accounts'),
  d('cmp','🔄','مقارنة القديم بالجديد','Compare old & new',1,'fix','شو الفرق بين الشاشات القديمة والقوائم الجديدة','What differs between old screens and new lists'),
  d('fresh','✨','بداية نظيفة','Fresh start',1,'fix','بتفضّي الموقع كله. بس إذا بدك تبلّش من جديد','Empties the whole site. Only to start over'),
  {...s('try','🧪','تجربة شاشة الإدخال','Try the entry screen',1,'test'),hid:1}]}
];
export const groupOf=id=>GROUPS.find(g=>g.id===id);
export const sectionOf=(g,id)=>groupOf(g)?.items.find(x=>x.id===id);
/* ترتيب بطاقات الرئيسية: المحفوظ أول، وأي مجموعة جديدة بتنضاف بالآخر */
export function ordered(order){const all=GROUPS.map(g=>g.id),keep=order.filter(x=>all.includes(x));return [...keep,...all.filter(x=>!keep.includes(x))].map(groupOf)}
