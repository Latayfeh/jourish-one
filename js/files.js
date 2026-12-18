/* المرفقات. كل ملف مشفّر لحاله: على الجهاز (files + fmeta) وعلى Dropbox بـ /files/<رقم>.bin، ومصغّرته <رقم>.t.bin
   up: -1 = لسا بمسودة (ما بينرفع) · 0 = بيستنى الرفع · 1 = مرفوع. الملف ما بيتغيّر بعد ما ينعمل، فما في تضارب.
   بالسجل بينحفظ بس الوصف: {i:رقمه, g:المجموعة, t:'image'|'pdf'|'file', n:العنوان, e:الامتداد, s:الحجم, r:التدوير} */
import {rand} from './crypto.js';
const S=crypto.subtle,te=new TextEncoder(),FP=/^\/files\/([a-z0-9]{24}(?:\.t)?)\.bin$/,pathOf=k=>'/files/'+k+'.bin';
export const MAX=40*1048576,ROOM=[400*1048576,300*1048576];
const newFileId=()=>[...rand(24)].map(x=>'abcdefghijklmnopqrstuvwxyz012345'[x&31]).join('');
const aad=k=>te.encode('j1|file|'+k);
async function sealB(key,bytes,k){const iv=rand(12),ct=new Uint8Array(await S.encrypt({name:'AES-GCM',iv,additionalData:aad(k)},key,bytes)),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return o}
const openB=(key,b,k)=>S.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:aad(k)},key,b.subarray(12));
/* ---- تجهيز الصورة: بتتصغّر، وبتنشال منها معلومات المكان ---- */
async function open(blob){
  try{const b=await createImageBitmap(blob,{imageOrientation:'from-image'});return {src:b,w:b.width,h:b.height,end:()=>b.close()}}catch{}
  const u=URL.createObjectURL(blob),i=new Image();i.src=u;
  try{await i.decode();if(!i.naturalWidth)throw new Error('empty');return {src:i,w:i.naturalWidth,h:i.naturalHeight,end:()=>URL.revokeObjectURL(u)}}catch(e){URL.revokeObjectURL(u);throw e}
}
/* الحد بالمساحة مش بالطول، حتى تضل لقطات الشاشة الطويلة مقروءة */
export const fit=(w,h,area,side)=>Math.min(1,Math.sqrt(area/(w*h)),side/Math.max(w,h));
async function draw(o,k,q,turn=0){
  const w=Math.max(1,Math.round(o.w*k)),h=Math.max(1,Math.round(o.h*k)),c=document.createElement('canvas'),odd=turn%2;c.width=odd?h:w;c.height=odd?w:h;
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.translate(c.width/2,c.height/2);x.rotate(turn*Math.PI/2);x.drawImage(o.src,-w/2,-h/2,w,h);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));c.width=c.height=0;if(!b)throw new Error('canvas');return b;
}
export async function turned(blob,r){const o=await open(blob);try{return await draw(o,1,.9,r)}finally{o.end()}}
const bytes=async b=>new Uint8Array(await b.arrayBuffer());
/* نوع الملف من أول حروفه (مش من اسمه) */
const SIG=[['application/pdf','pdf',/^%PDF-/],['image/jpeg','jpg',/^\xff\xd8\xff/],['image/png','png',/^\x89PNG/],['image/gif','gif',/^GIF8/],['image/webp','webp',/^RIFF[^]{4}WEBP/],['audio/wav','wav',/^RIFF[^]{4}WAVE/],['audio/ogg','ogg',/^OggS/],['audio/mpeg','mp3',/^(ID3|\xff[\xfb\xf3\xf2])/],['image/heic','heic',/^[^]{4}ftyp(hei|mif1|msf1)/],['audio/mp4','m4a',/^[^]{4}ftypM4A/],['video/mp4','mp4',/^[^]{4}ftyp/],['application/zip','zip',/^PK\x03\x04/]];
export const sniff=b=>{const h=String.fromCharCode(...b.subarray(0,16)),x=SIG.find(s=>s[2].test(h));return x?{mime:x[0],ext:x[1]}:null};
/* ملفات انرفعت من الشاشات القديمة قبل 1.62.3 قدّامها 12 حرف زيادة: بنشيلهم وقت القراءة */
const bare=b=>!sniff(b)&&b.length>28&&sniff(b.subarray(12))?b.slice(12):b;
const PIC=/^(jpe?g|png|webp|gif|bmp|avif|heic|heif|svg|tiff?|jfif)$/;
export async function prepare(f){
  const m=/^(.*?)\.([A-Za-z0-9]{1,8})$/.exec(f.name||''),e=(m?.[2]||'').toLowerCase(),name=(m?.[1]||f.name||'').trim().slice(0,120);
  if(!f.size)throw Object.assign(new Error('empty'),{kind:'fileEmpty'});
  if(f.type.startsWith('image/')||PIC.test(e)){
    let o;try{o=await open(f)}catch{}
    if(o)try{const full=await draw(o,fit(o.w,o.h,4.5e6,8000),.85);return {t:'image',n:'',e:'jpg',full:await bytes(full),thumb:await bytes(await draw(o,fit(o.w,o.h,1e9,360),.72))}}finally{o.end()}
  }
  if(f.size>MAX)throw Object.assign(new Error('big'),{kind:'fileBig'});
  const full=await bytes(f),pdf=String.fromCharCode(...full.subarray(0,5))==='%PDF-';
  return {t:pdf?'pdf':'file',n:name,e:pdf?'pdf':e||'bin',full};
}
export class Files{
  constructor({db,dbx,keys,on=()=>{}}){Object.assign(this,{db,dbx,keys:{...keys},on});this.urls=new Map();this.kinds=new Map();this.left=this.total=this.running=0;this.wait=[];this.busy=this.stopped=false;this.err=null}
  async start(used=new Set()){
    /* ملفات مسودات انلغت: بتنمسح بعد يوم */
    const M=await this.db.all('fmeta'),old=M.filter(([k,m])=>m.up===-1&&!used.has(k.slice(0,24))&&Date.now()-m.at>864e5).map(([k])=>k);
    if(old.length)await this.drop(old);this.left=M.filter(([k,m])=>m.up===0&&k.length===24).length;
  }
  stop(){this.stopped=true;this.keys={};this.on=()=>{};for(const p of this.urls.values())p.then(u=>URL.revokeObjectURL(u),()=>{});this.urls.clear()}
  drop(L){return this.db.tx('readwrite',s=>{for(const k of L){s('files').delete(k);s('fmeta').delete(k)}})}
  async add(file,g){
    const key=this.keys[g];if(!key)throw new Error('no key');
    const p=await prepare(file),i=newFileId(),full=await sealB(key,p.full,i),th=p.thumb&&await sealB(key,p.thumb,i+'.t'),at=Date.now();
    await this.db.tx('readwrite',s=>{s('files').put(full,i);s('fmeta').put({g,up:-1,z:full.length,at},i);if(th){s('files').put(th,i+'.t');s('fmeta').put({g,up:-1,z:th.length,at},i+'.t')}});
    return {i,g,t:p.t,n:p.n,e:p.e,s:p.full.length};
  }
  async flag(L,from,to){const M=new Map(await this.db.all('fmeta')),ks=L.filter(k=>M.get(k)?.up===from);if(ks.length)await this.db.tx('readwrite',s=>{for(const k of ks)s('fmeta').put({...M.get(k),up:to},k)});return ks}
  /* السجل انحفظ: ملفاته بتصير جاهزة للرفع */
  async keep(ids){const L=await this.flag(ids.flatMap(i=>[i,i+'.t']),-1,0);this.left+=L.filter(k=>k.length===24).length}
  /* انمسح من Dropbox وموجود هون: بينرفع من جديد */
  async reconcile(entries,all){
    const here=new Set(),gone=new Set();for(const e of entries){const m=FP.exec(e.path);if(m)(e.gone?(here.delete(m[1]),gone):(gone.delete(m[1]),here)).add(m[1])}
    if(all)for(const [k] of await this.db.all('fmeta'))if(!here.has(k))gone.add(k);
    if(gone.size)this.left+=(await this.flag([...gone],1,0)).filter(k=>k.length===24).length;
  }
  async push(){
    if(this.stopped||!this.dbx.linked())return;
    return navigator.locks.request('j1-files-'+this.db.name,{ifAvailable:true},async l=>{
      if(!l)return;
      const Q=(await this.db.all('fmeta')).filter(([,m])=>m.up===0).sort((a,b)=>b[0].length-a[0].length||a[1].at-b[1].at),n=()=>Q.filter(([k,m])=>k.length===24&&m.up===0).length;
      this.left=this.total=n();if(!Q.length){this.err=null;return}
      this.busy=true;this.on('status');
      try{
        for(const x of Q){
          if(this.stopped)return;const b=await this.db.tx('readonly',s=>s('files').get(x[0]));
          if(b){await this.dbx.upload(pathOf(x[0]),b);await this.db.tx('readwrite',s=>{s('fmeta').put({...x[1],up:1},x[0])})}else await this.drop([x[0]]);
          x[1]={...x[1],up:1};this.left=n();this.on('status');
        }
        this.err=null;await this.evict();
      }catch(e){this.err=e?.kind||'fail';console.warn('files:',e?.message)}
      finally{this.busy=false;this.on('status')}
    });
  }
  /* تخفيف عن الجهاز: الأقدم بينشال من هون بس، وبيضل على Dropbox */
  async evict([max,to]=ROOM){const M=(await this.db.all('fmeta')).filter(([k,m])=>m.up===1&&k.length===24).sort((a,b)=>a[1].at-b[1].at);let z=M.reduce((a,[,m])=>a+m.z,0);if(z<=max)return 0;const L=[];for(const [k,m] of M){if(z<=to)break;L.push(k);z-=m.z}await this.drop(L);return L.length}
  async slot(f){if(this.running>=4)await new Promise(r=>this.wait.push(r));this.running++;try{return await f()}finally{this.running--;this.wait.shift()?.()}}
  async read(it,thumb){
    const k=it.i+(thumb?'.t':''),key=this.keys[it.g];if(!key)throw Object.assign(new Error('no key'),{kind:'missing'});
    let b=await this.db.tx('readonly',s=>s('files').get(k));
    if(!b){
      b=await this.slot(()=>this.dbx.downloadBin(pathOf(k)));
      const p=await openB(key,b,k);if(!this.stopped)await this.db.tx('readwrite',s=>{s('files').put(b,k);s('fmeta').put({g:it.g,up:1,z:b.length,at:Date.now()},k)}).catch(e=>console.warn('files:',e?.name));return p;
    }
    return openB(key,b,k);
  }
  async blob(it,thumb){let b=await this.read(it,thumb),k=null;if(!thumb&&it.t==='file'){b=bare(new Uint8Array(b));k=sniff(b);if(k)this.kinds.set(it.i,k)}return new Blob([b],{type:k&&k.ext!=='zip'&&!/^hei/.test(k.ext)?k.mime:it.t==='image'||thumb?'image/jpeg':it.t==='pdf'?'application/pdf':/^hei[cf]$/.test(it.e)?'image/'+it.e:'application/octet-stream'})}
  url(it,thumb){
    const k=it.i+(thumb?'.t':'');if(this.urls.has(k))return this.urls.get(k);
    const p=this.blob(it,thumb).then(b=>{const u=URL.createObjectURL(b);p.now=u;if(this.stopped)URL.revokeObjectURL(u);return u});
    this.urls.set(k,p);p.catch(()=>this.urls.delete(k));return p;
  }
}
