/* كتابة الوقت */
import {prefs} from './prefs.js';
const loc=()=>prefs.lang==='ar'?'ar-JO-u-nu-latn':'en-GB';
export const when=x=>x?new Intl.DateTimeFormat(loc(),{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(x)):'—';
export function ago(x){const m=Math.max(1,Math.round((Date.now()-x)/60000)),r=new Intl.RelativeTimeFormat(loc(),{numeric:'auto'});return m<60?r.format(-m,'minute'):m<1440?r.format(-Math.round(m/60),'hour'):r.format(-Math.round(m/1440),'day')}
