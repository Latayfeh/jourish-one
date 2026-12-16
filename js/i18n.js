/* كل نصوص الواجهة هون وبس: [عربي، English]. الاختبار بيوقف النشر إذا نص ناقصه لغة. */
import {prefs} from './prefs.js';
export const TEXT={
  skip:['روح للمحتوى','Skip to content'],
  home:['الرئيسية','Home'],more:['المزيد','More'],close:['إغلاق','Close'],
  search:['ابحث عن أي شي','Search anything'],searchHint:['اكتب اسم القسم…','Type a section name…'],
  searchNone:['ما في نتيجة لـ «{q}». جرّب كلمة أقصر.','Nothing found for “{q}”. Try a shorter word.'],
  otherLang:['English','العربية'],toDark:['الوضع الليلي','Dark mode'],toLight:['الوضع النهاري','Light mode'],
  mainMenu:['القائمة الرئيسية','Main menu'],quickMenu:['تنقّل سريع','Quick menu'],allGroups:['كل المجموعات','All groups'],
  welcome:['أهلاً وسهلاً','Welcome'],
  stageNow:['الموقع لسا بمرحلة الأساس. الأقسام بتنفتح وحدة وحدة، والموقعين الحاليين بيضلوا شغّالين.','This site is still being built. Sections open one by one, and your current sites keep working.'],
  sectionCount:['{n} أقسام','{n} sections'],
  arrange:['ترتيب البطاقات','Arrange cards'],arrangeDone:['خلصت الترتيب','Done arranging'],
  up:['لفوق: {x}','Move up: {x}'],down:['لتحت: {x}','Move down: {x}'],hide:['إخفاء','Hide'],show:['إظهار','Show'],
  hiddenNow:['مخفية','Hidden'],
  soonTitle:['هالقسم لسا ما انفتح','This section is not open yet'],
  soonText:['بييجي بالمرحلة {n}. لحد ما يجهز، كمّل شغلك على الموقع الحالي.','It arrives in stage {n}. Until then, keep using your current site.'],
  stageOf:['المرحلة {n} من 5','Stage {n} of 5'],
  notFound:['الصفحة مش موجودة','Page not found'],notFoundText:['يمكن الرابط قديم. ارجع للرئيسية.','The link may be old. Go back to Home.'],
  lang:['اللغة','Language'],theme:['الألوان','Colours'],
  themeAuto:['حسب الجهاز','Match device'],themeLight:['نهاري','Light'],themeDark:['ليلي','Dark'],
  size:['حجم الخط','Text size'],sizeS:['عادي','Normal'],sizeM:['كبير','Large'],sizeL:['أكبر','Larger'],
  lookNote:['هالإعدادات بتنحفظ على هالجهاز بس.','These settings are saved on this device only.'],
  about:['عن الموقع','About'],version:['النسخة','Version'],offlineOk:['جاهز للفتح بدون نت','Ready to open offline'],offlineNo:['لسا ما انحفظ للفتح بدون نت','Not yet saved for offline use'],
  checkUpdate:['شيّك على نسخة جديدة','Check for a new version'],upToDate:['عندك آخر نسخة','You have the latest version'],checkFail:['ما قدرت أشيّك. تأكد من النت وجرّب كمان مرة.','Could not check. Check your connection and try again.'],
  newVersion:['في نسخة جديدة جاهزة.','A new version is ready.'],updateNow:['حدّث هلأ','Update now'],
  offline:['إنت بدون نت','You are offline']
};
export const pick=pair=>pair[prefs.lang==='en'?1:0];
export function t(key,vars){const p=TEXT[key];if(!p)throw new Error('missing text: '+key);let s=pick(p);for(const k in vars||{})s=s.replaceAll('{'+k+'}',vars[k]);return s}
