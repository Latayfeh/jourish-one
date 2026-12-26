/* أشرطة مرتبة: رقم الترتيب، شريط فيه الاسم، والقيمة. كل سطر كبسة بتودي لصفحته.
   سطر: {l الاسم، h رابط أو «goList»، أو «@كبسة:قيمة»، v القيمة المكتوبة، n طول الشريط، x ملاحظة صغيرة، neg لون ثاني} */
import {prefs} from './prefs.js';
import {esc} from './ui.js';
/* الصور بيعبّيها pics.js */
export const PICS={of:L=>L.map(()=>'')};
/* رابط عادي، أو كبسة بتفتح قائمة مفلترة */
export const tapTag=(h,cls,html,title='')=>{const t=title?` title="${esc(title)}"`:'';return !h?`<div class="${cls}"${t}>${html}</div>`:h[0]==='#'?`<a class="${cls}" href="${esc(h)}"${t}>${html}</a>`:`<button type="button" class="${cls}" data-act="${h[0]==='@'?esc(h.slice(1,h.indexOf(':'))):'goList'}" data-v="${esc(h[0]==='@'?h.slice(h.indexOf(':')+1):h)}"${t}>${html}</button>`};
export function ranks(L,{max=0,from=1}={}){
  if(!L.length)return '';const mx=max||Math.max(1,...L.map(r=>Math.abs(r.n))),ar=prefs.lang==='ar',G=PICS.of(L);
  return `<ol class="rk">${L.map((r,i)=>{const w=Math.min(100,Math.max(r.n?2:0,Math.abs(r.n)/mx*100)).toFixed(1);
    return `<li>${tapTag(r.h,'rkr',`<span class="rkn">${r.r??i+from}</span><span class="rkb"><svg width="100%" height="100%" aria-hidden="true"><rect class="${r.neg?'n':''}" x="${ar?(100-w).toFixed(1):0}%" width="${w}%" height="100%" rx="11"/></svg>${G[i]?`<span class="rkp">${G[i]}</span>`:''}<span class="rkl">${esc(r.l)}${r.x?` <small>${esc(r.x)}</small>`:''}</span></span><b class="rkv" dir="ltr">${esc(r.v)}</b>`,r.l+': '+r.v+(r.x?' · '+r.x:''))}</li>`}).join('')}</ol>`}
