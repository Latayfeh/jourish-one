import {GROUPS} from './map.js';
import {t,pick} from './i18n.js';
import {$,esc,norm,actions} from './ui.js';
export function find(q){
  const w=norm(q),all=GROUPS.flatMap(g=>[{href:'#/'+g.id,icon:g.icon,name:g.name,sub:null},...g.items.map(s=>({href:`#/${g.id}/${s.id}`,icon:s.icon,name:s.name,sub:g.name}))]);
  return w?all.filter(x=>norm(x.name.join(' ')).includes(w)):all.filter(x=>!x.sub);
}
let cur=0;
function draw(){
  const q=$('#q').value,L=find(q);cur=Math.min(cur,Math.max(0,L.length-1));
  $('#ql').innerHTML=L.map((x,i)=>`<li><a href="${x.href}" data-act="closeDlgGo" data-v="${x.href}" class="${i===cur?'on':''}"><i>${x.icon}</i><span>${esc(pick(x.name))}</span>${x.sub?`<small>${esc(pick(x.sub))}</small>`:''}</a></li>`).join('')||`<li class="none">${esc(t('searchNone',{q}))}</li>`;
  $('#ql .on')?.scrollIntoView({block:'nearest'});
}
export function openSearch(){
  const d=$('#dlg');cur=0;d.className='find';d.setAttribute('aria-label',t('search'));
  d.innerHTML=`<div class="dh"><input id="q" type="search" autocomplete="off" placeholder="${esc(t('searchHint'))}" aria-label="${esc(t('search'))}"><button class="ib" data-act="closeDlg" aria-label="${esc(t('close'))}">✕</button></div><ul id="ql"></ul>`;
  if(!d.open)d.showModal();
  const q=$('#q');
  q.addEventListener('input',()=>{cur=0;draw()});
  q.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=Math.max(0,cur+(e.key==='ArrowDown'?1:-1));draw()}
    else if(e.key==='Enter'){e.preventDefault();$('#ql .on')?.click()}
  });
  draw();q.focus();
}
actions.search=openSearch;
actions.closeDlg=()=>$('#dlg').close();
actions.closeDlgGo=v=>{$('#dlg').close();location.hash=v};
