/* الكيبورد الغلط: «hgsghl» ← «السلام» وبالعكس (لوحة عربي 101) */
const EN="qwertyuiop[]asdfghjkl;'zxcvnm,./`HYNK?",AR='ضصثقفغعهخحجدشسيبلاتنمكطئءؤرىةوزظذأإآ،؟';
const A=new Map([...EN].map((c,i)=>[c,[...AR][i]])),E=new Map([...EN.slice(0,-5)].map((c,i)=>[[...AR][i],c]));
A.set('b','لا').set('G','لأ').set('T','لإ').set('B','لآ');
const letter=/[a-z]/i;
/* lang = لغة الحقل، on = آخر حرف انقلب (عشان الفاصلة والنقطة ما ينقلبوا بالغلط) */
export function flip(ch,lang,on){
  const m=lang==='ar'?A:E;if(!m.has(ch))return null;
  return letter.test(lang==='ar'?ch:m.get(ch))||on?m.get(ch):null;
}
