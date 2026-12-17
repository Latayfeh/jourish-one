/* قارئ ملفات xlsx داخل المتصفح، بلا مكتبات: الملف ما بيطلع من الجهاز.
   read(file) ← [{name, rows: Map(رقم السطر ← {حرف العمود: نص أو رقم})}] */
const MAX=20e6,MAXOUT=80e6,bad=k=>Object.assign(new Error(k),{key:k});
async function unzip(buf){
  const d=new DataView(buf),B=new Uint8Array(buf),dec=new TextDecoder();let e=-1,left=MAXOUT;
  if(B.length<22||d.getUint32(0,true)!==0x04034b50)throw bad(B[0]===0xD0&&B[1]===0xCF?'xOld':'xBad');
  for(let i=B.length-22;i>=0&&i>B.length-65600;i--)if(d.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw bad('xBad');
  const M=new Map();let p=d.getUint32(e+16,true);
  for(let n=d.getUint16(e+10,true);n--;){
    if(d.getUint32(p,true)!==0x02014b50)throw bad('xBad');
    const m=d.getUint16(p+10,true),size=d.getUint32(p+20,true),l=d.getUint16(p+28,true),at=d.getUint32(p+42,true);
    M.set(dec.decode(B.subarray(p+46,p+46+l)).replace(/^\//,''),{m,size,at});p+=46+l+d.getUint16(p+30,true)+d.getUint16(p+32,true);
  }
  return async name=>{
    const x=M.get(name);if(!x)return null;const s=x.at+30+d.getUint16(x.at+26,true)+d.getUint16(x.at+28,true),raw=B.subarray(s,s+x.size);
    if(x.m===0)return dec.decode(raw);if(x.m!==8)throw bad('xBad');
    const r=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),L=[];
    for(;;){const {done,value}=await r.read();if(done)break;if((left-=value.length)<0){r.cancel();throw bad('xBig')}L.push(value)}
    return new Blob(L).text();
  };
}
const xml=s=>{const x=new DOMParser().parseFromString(s,'application/xml');if(x.getElementsByTagName('parsererror').length)throw bad('xBad');return x};
const all=(e,n)=>[...e.getElementsByTagNameNS('*',n)];
/* نص الخلية، بلا اللفظ الياباني المرفق */
const str=e=>all(e,'t').filter(x=>x.parentNode.localName!=='rPh').map(x=>x.textContent).join('');
export async function read(file){
  if(file.size>MAX)throw bad('xBig');
  try{
    const get=await unzip(await file.arrayBuffer()),wb=await get('xl/workbook.xml'),rl=await get('xl/_rels/workbook.xml.rels');if(!wb||!rl)throw bad('xBad');
    const W=xml(wb),R=new Map(all(xml(rl),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')])),ss=await get('xl/sharedStrings.xml'),S=ss?all(xml(ss),'si').map(str):[];
    const p1904=all(W,'workbookPr').some(x=>/^(1|true)$/.test(x.getAttribute('date1904')||'')),out=[];
    for(const s of all(W,'sheet')){
      const id=[...s.attributes].find(a=>a.localName==='id'&&a.prefix)?.value,to=R.get(id)||'',x=await get(to[0]==='/'?to.slice(1):'xl/'+to);if(!x)continue;
      const rows=new Map();let rn=0;
      for(const r of all(xml(x),'row')){
        rn=+r.getAttribute('r')||rn+1;const o={};let cn=0;
        for(const c of all(r,'c')){
          const ref=c.getAttribute('r'),col=ref?ref.replace(/\d+/g,''):name(cn);cn=number(col)+1;
          const t=c.getAttribute('t'),v=all(c,'v')[0]?.textContent;
          const y=t==='s'?S[+v]:t==='inlineStr'?str(c):t==='e'?'':t==='str'||t==='d'?v:t==='b'?(v==='1'?'yes':'no'):v===undefined||v===''?'':Number(v);
          if(y!==undefined&&y!=='')o[col]=y;
        }
        if(Object.keys(o).length)rows.set(rn,o);
      }
      out.push({name:s.getAttribute('name'),rows,p1904});
    }
    return out;
  }catch(e){throw e.key?e:(console.warn('xlsx:',e),bad('xBad'))}
}
const name=n=>{let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s},number=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
/* رقم التاريخ بالإكسل ← 2026-12-25 */
export const serial=(n,p1904)=>{const x=Math.floor(n)+(p1904?1462:0);return x<1||x>109500?'':new Date(Date.UTC(1899,11,x<60?31:30)+x*864e5).toISOString().slice(0,10)};
