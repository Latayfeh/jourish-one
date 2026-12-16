/* وصف كل نوع سجل. الشاشات (القائمة، العرض، الإدخال، المحذوفات) بتنبني من هون لحالها.
   g = مجموعة التشفير. الحقل: t نوعه · n اسمه · req إجباري · def قيمة البداية · when متى بيظهر · list قائمته · dup نبّه إذا مكرر · ar بيتحوّل لعربي إذا الكيبورد غلط */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export {today};
export const KINDS={
  dev:{g:'main'},user:{g:'main'},list:{g:'main'},
  note:{g:'main',home:'#/daily/notes',icon:'📝',one:['مذكرة','Note'],title:'title',sort:'date',filter:'tags',dates:'date',sections:[
    {icon:'📝',n:['المذكرة','Note'],f:{
      title:{t:'text',n:['العنوان','Title'],req:1,ar:1,wide:1},
      date:{t:'date',n:['التاريخ','Date'],req:1,def:today},
      tags:{t:'tags',n:['الوسوم','Tags'],list:'noteTag'},
      body:{t:'long',n:['النص','Text'],ar:1,wide:1}}},
    {icon:'⏰',n:['التذكير','Reminder'],f:{
      remind:{t:'yes',n:['ذكّرني','Remind me']},
      due:{t:'date',n:['يوم التذكير','Remind on'],req:1,def:today,when:v=>v.remind},
      time:{t:'time',n:['الساعة','Time'],when:v=>v.remind},
      repeat:{t:'select',n:['التكرار','Repeat'],when:v=>v.remind,o:[['',['مرة وحدة','Once']],['d',['كل يوم','Daily']],['w',['كل أسبوع','Weekly']],['m',['كل شهر','Monthly']]]},
      done:{t:'yes',n:['تم','Done'],when:v=>v.remind}}},
    {icon:'📎',n:['المرفقات','Attachments'],f:{files:{t:'files',n:['صور وملفات','Photos and files'],wide:1}}}]},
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
