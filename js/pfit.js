/* جداول التقارير ما بتطلع عن إطار الورقة: أول شي خط وهوامش أصغر وعناوين بسطرين، بعدها أصغر، وبالآخر تصغير الجدول كله على قد الورقة.
   على الموبايل بيوقف عند أول تصغير والباقي بالسحب، حتى يضل الخط مقروء. بالطباعة: إذا التصغير كبير بتنقلب الورقة بالعرض */
const room=(t,p)=>{const x=t.parentElement,s=getComputedStyle(x),m=getComputedStyle(t);return x.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-(x===p?(parseFloat(m.marginLeft)||0)+(parseFloat(m.marginRight)||0):0)};
export function fitPaper(p,print){
  let min=1;
  for(const t of p.querySelectorAll('table')){
    if(t.parentElement.closest('td,th'))continue;t.classList.remove('tfit1','tfit2');t.style.zoom='';t.style.width='';if(!t.offsetWidth)continue;
    const w=room(t,p),over=()=>w>0&&t.offsetWidth>w+1;
    if(over())t.classList.add('tfit1');if(!over())continue;
    if(!print&&innerWidth<=700)continue;
    t.classList.add('tfit2');if(!over())continue;
    const n=t.offsetWidth,z=Math.floor(w/n*1000)/1000;min=Math.min(min,z);t.style.width=n+'px';t.style.zoom=z}
  return min}
/* نسخة الطباعة بتنقاس بعرض ورقة A4 الحقيقي قبل ما تنطبع */
export function fitPrint(box){const p=box.querySelector('.paper');if(!p)return;box.classList.add('ms');
  if(fitPaper(p,true)<.85&&!p.classList.contains('land')){p.classList.add('land');fitPaper(p,true)}
  box.classList.remove('ms')}
