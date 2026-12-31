/* الصناديق نفسها: البيت، المكتب، فلسطين، الأردن، واللي بتنضاف. cbox = صندوق جديد أو اسم معدّل {name, cc, off}.
   حساب الكاش بيتبع صندوق بـ bx، وإذا ما إله bx بيتوزّع حسب دولته */
import {KINDS} from './kinds.js';
import * as data from './data.js';
import {prefs} from './prefs.js';
import {HOME} from './money.js';
import {pic,boxLogo} from './records.js';
import {esc} from './ui.js';
const T=(a,e)=>prefs.lang==='en'?e:a;
KINDS.cbox={g:'main',icon:'💵',one:['صندوق كاش','Cash box'],name:r=>r.name||boxInfo(r.id)?.name||'?'};
const DEF=[['home','🏠','AE','صندوق البيت','Home box'],['office','🏢','AE','صندوق المكتب','Office box'],['ps','🇵🇸','PS','صندوق فلسطين','Palestine box'],['jo','🇯🇴','JO','صندوق الأردن','Jordan box']];
const rec=id=>{const r=data.get('cbox',id);return r&&!r._del?r:null};
export function boxInfo(id){const d=DEF.find(x=>x[0]===id),r=rec(id);if(!d&&!r)return null;return {id,icon:d?.[1]||'💰',cc:r?.cc||d?.[2]||'AE',name:r?.name||nat(id,r?.cc||d?.[2]||'AE')||(d?T(d[3],d[4]):'?'),off:!!r?.off,own:!d}}
export const boxOf=a=>a.bx&&(DEF.some(d=>d[0]===a.bx)||rec(a.bx))?a.bx:a.country==='PS'?'ps':a.country==='JO'?'jo':/مكتب|office/i.test(a.name||'')?'office':'home';
/* اسم انكتب لحاله: «صندوق كذا – العملة» */
const cnOf=(c,l)=>{try{return new Intl.DisplayNames(l,{type:'currency'}).of(c)}catch{return c}};
export const isAuto=a=>a.type==='cash'&&['ar','en',prefs.lang].some(l=>String(a.name||'').endsWith(' – '+cnOf(a.coin,l)));
/* الصندوق اللي ما إله اسم مكتوب بياخذ اسم حساب الكاش الأصلي تبعه بعملة الدولة، زي البنك */
function nat(id,cc){const L=data.list('acct').filter(a=>a.type==='cash'&&!a.owner&&!a._arc&&!a._del&&a.coin===HOME[cc]&&a.name&&!isAuto(a)&&boxOf(a)===id);return L.length===1?L[0].name:''}
/* اسم الحساب للعرض: العملة تحت اسم صندوقها الحالي */
export const cashName=a=>isAuto(a)&&!a.owner?boxInfo(boxOf(a)).name+' – '+cnOf(a.coin,prefs.lang):a.name||'?';
/* صورة الصندوق: شعاره من «الشعارات والأعلام» باسم الصندوق، وإلا الرمز */
const boxImg=I=>I&&boxLogo([I.name,...(DEF.find(d=>d[0]===I.id)?.slice(3)||[])]);
export const boxPic=I=>{const L=boxImg(I);return L?pic('logo',{logo:[L]}):`<span class="ic">${esc(I.icon)}</span>`};
KINDS.cbox.logo=a=>a.owner?null:boxImg(boxInfo(boxOf(a)));
/* كل الصناديق. المشيول بيرجع يطلع إذا صار فيه عملات */
export const boxAll=()=>{const U=new Set(data.list('acct').filter(a=>a.type==='cash'&&!a._arc&&!a._del).map(boxOf));return [...DEF.map(d=>d[0]),...data.list('cbox').filter(r=>!r._del&&!DEF.some(d=>d[0]===r.id)).map(r=>r.id)].map(boxInfo).filter(b=>!b.off||U.has(b.id))};
/* الصندوق المفتوح هلأ، أو فاضي على صفحة كل الصناديق */
export const here=()=>{const m=/^#\/accounts\/box\/([^/?]+)/.exec(location.hash);return m&&boxInfo(m[1])?m[1]:''};
export const boxHref=id=>'#/accounts/box'+(id?'/'+id:'');
