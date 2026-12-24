'use strict';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const storage='shortlist-v1-'+document.body.classList[0];
let saved=new Set(), limited=false;
try{saved=new Set(JSON.parse(localStorage.getItem(storage)||'[]'))}catch{limited=true}
const field=$('input'), genre=$('select'), time=$('#length'), done=$('#done'), mine=$('#mine');
const tiles=all('#discover .card');
const on=el=>el.getAttribute('aria-pressed')==='true';
function filter(){
 if(!field)return;
 const q=field.value.trim().toLowerCase().replace(/[：:《》\s]/g,'');
 let count=0;
 for(const card of tiles){
  const [m,s]=card.dataset.length.split(':').map(Number);
  const sec=m*60+s, band=sec<=360?'1':sec<=600?'2':'3';
  const desc=(card.textContent+card.dataset.search+card.dataset.tags).toLowerCase().replace(/[：:《》\s]/g,'');
  card.hidden=!desc.includes(q)||(genre.value&&!card.dataset.tags.split(' ').includes(genre.value))||(time.value&&time.value!==band)||(on(mine)&&!saved.has(card.dataset.key))||(on(done)&&card.dataset.done!=='完结');
  if(!card.hidden)count++;
 }
 $('#empty').hidden=count!==0;
 $('#result').textContent=count===tiles.length?'':'找到 '+count+' 部';
}
function reset(){
 if(!field)return;
 field.value=genre.value=time.value='';
 for(const b of [mine,done])b.setAttribute('aria-pressed','false');
 filter();
}
function sync(){
 $('#num').textContent=saved.size;
 all('.save').forEach(b=>{
  const had=saved.has(b.dataset.id);
  b.setAttribute('aria-pressed',String(had));
  b.querySelector('span').textContent=had?'已收藏':'收藏';
  b.setAttribute('aria-label',(had?'取消收藏':'收藏')+b.dataset.name);
 });
 filter();
}
let timer;
all('.save').forEach(b=>b.addEventListener('click',()=>{
 const k=b.dataset.id;
 if(saved.has(k))saved.delete(k);else saved.add(k);
 try{localStorage.setItem(storage,JSON.stringify([...saved]));limited=false}catch{limited=true}
 sync();
 const n=$('#notice');
 n.textContent=(saved.has(k)?'已加入片单':'已移出片单')+(limited?' · 仅当前页面有效':'');
 clearTimeout(timer);timer=setTimeout(()=>{n.textContent=''},2000);
}));
if(field){
 field.oninput=filter; genre.onchange=filter;time.onchange=filter;
 for(const b of [done,mine])b.onclick=()=>{b.setAttribute('aria-pressed',String(!on(b)));filter()};
 $('#reset').onclick=$('#clear').onclick=reset;
 all('[data-time]').forEach(a=>a.onclick=()=>{reset();time.value=a.dataset.time;filter()});
 function shortlist(){reset();mine.setAttribute('aria-pressed','true');filter()}
 $('.saved').onclick=shortlist;
 if(location.hash==='#mylist')shortlist();
 window.addEventListener('hashchange',()=>{if(location.hash==='#mylist')shortlist()});
 $('nav a').onclick=reset;
}
function refresh(){try{saved=new Set(JSON.parse(localStorage.getItem(storage)||'[]'));sync()}catch{}}
window.addEventListener('storage',refresh);window.addEventListener('pageshow',e=>{if(e.persisted&&!limited)refresh()});
sync();document.documentElement.classList.remove('static');
