/* تفضيلات الجهاز (شكل ولغة بس، ولا أي بيانات شخصية) */
const KEY='j1.prefs',DEF={lang:'ar',theme:'auto',size:'s',open:['daily'],order:[],hidden:[]};
const OK={lang:['ar','en'],theme:['auto','light','dark'],size:['s','m','l']};
export function clean(o){
  const r={...DEF};
  if(!o||typeof o!=='object')return r;
  for(const k in OK)if(OK[k].includes(o[k]))r[k]=o[k];
  for(const k of ['open','order','hidden'])if(Array.isArray(o[k]))r[k]=[...new Set(o[k].filter(x=>typeof x==='string'))];
  return r;
}
function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return {...DEF}}}
export const prefs=read();
export function setPref(k,v){prefs[k]=v;try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
const dark=matchMedia('(prefers-color-scheme: dark)');
export const isDark=()=>prefs.theme==='dark'||(prefs.theme==='auto'&&dark.matches);
export function applyPrefs(){const h=document.documentElement;h.lang=prefs.lang;h.dir=prefs.lang==='ar'?'rtl':'ltr';h.dataset.theme=isDark()?'dark':'light';h.dataset.size=prefs.size}
export const onSystemTheme=f=>dark.addEventListener('change',()=>{if(prefs.theme==='auto')f()});
