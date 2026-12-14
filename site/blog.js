const header=$('header'),archive=$('#archive');
document.body.prepend(header);
const icons={day:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',dusk:'M2 18h20M4 22h16M7 18a5 5 0 0 1 10 0M12 2v7m-3-3 3 3 3-3M3 11l2 2m14 0 2-2',night:'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.004.803.401',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6'};
function control(icon,label,action){
 const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);
 b.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[icon]}"/></svg>`;
 b.onclick=action;return b;
}
const phases=['day','dusk','night'],roman=['Ⅰ','Ⅱ','Ⅲ'],sceneNames=['DAYLIGHT','AFTERGLOW','MOONRISE'];
const modes=document.createElement('div');modes.className='modes';
function sceneUI(){
 const i=Math.max(0,phases.indexOf(phase));
 modes.querySelectorAll('button[data-phase]').forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
 $('#sceneNum').textContent=roman[i];$('#sceneTotal').textContent=roman[2];
 $('#sceneFill').style.width=(i+1)*100/3+'%';$('#sceneName').textContent=sceneNames[i];
 document.body.dataset.phase=phase;
}
function setPhase(id){
 if(id===phase)return;
 phase=id;try{localStorage.setItem('moloTime',id)}catch{}
 sceneUI();paint();if(motion)land.animate([{opacity:.55},{opacity:1}],{duration:520});
}
for(const [id,label] of Object.entries({day:'白天',dusk:'傍晚',night:'夜晚'})){
 const b=control(id,label,()=>setPhase(id));b.dataset.phase=id;b.setAttribute('aria-pressed',phase===id);modes.append(b);
}
$('.base').append(modes);
// 2D / 3D 画面切换（3D 不可用时自动隐藏）
if(can3d){
 const swap=document.createElement('button');
 swap.textContent=flatCanvas?'2D':'3D';
 swap.title=flatCanvas?'切换到 3D 立体湖畔':'切换到 2D 手绘湖畔';
 swap.setAttribute('aria-pressed',String(flatCanvas));
 swap.onclick=()=>{
  const url=new URL(location.href);
  if(flatCanvas)url.searchParams.delete('scene');else url.searchParams.set('scene','2d');
  location.href=url.href;
 };
 modes.append(swap);
}
$('.pre').textContent='MOLO  /  DEVELOPER JOURNAL';
$('.base span').firstChild.textContent='星落湖畔　·　';
$('.row small').textContent=`ARCHIVES　/　${String(posts.length).padStart(2,'0')}`;
sceneUI();
icons.full='M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3';
const full=control('full','进入全屏',()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()});
document.addEventListener('fullscreenchange',()=>{
 const active=!!document.fullscreenElement;
 full.title=active?'退出全屏':'进入全屏';full.setAttribute('aria-label',full.title);
 full.querySelector('path').setAttribute('d',active?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':icons.full);
});

full.id='fullscreen';full.hidden=!document.fullscreenEnabled;header.insertBefore(full,$('#music'));
const grid=document.createElement('div');grid.className='grid';archive.append(grid);
const reader=document.createElement('article');archive.before(reader);
const postIndex=new Map(posts.map((p,i)=>[p,i]));
function element(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function entry(p,compact=false){
 const a=element('a','');a.href='#post/'+encodeURIComponent(p.id);a.onclick=()=>d.close();
 if(p.cover){const img=new Image();img.alt='';img.loading='lazy';img.src=p.cover;a.append(img)}
 const label=element('div','');
 label.append(element('small',[p.date,...p.tags].filter(Boolean).join('　·　')),element('h3',p.title));
 if(!compact && !p.cover){const index=element('span',String(postIndex.get(p)+1).padStart(2,'0'));index.className='folio';a.append(index)}
 a.append(label,element('span','↗'));return a;
}
$('.empty').hidden=posts.length>0;posts.forEach(p=>grid.append(entry(p)));
const profile=element('article','');profile.id='profile';profile.innerHTML=aboutHTML;
profile.prepend(element('small','✦　关于我　 /　 ABOUT'));
const tagLink=element('a','标签');tagLink.href='#tags';$('nav button').replaceWith(tagLink);
const tagsPage=element('section','');tagsPage.id='tags';archive.before(tagsPage);
const tags=[...new Set(posts.flatMap(p=>p.tags))];
function renderTags(){
 const selected=tags.find(t=>location.hash==='#tags/'+encodeURIComponent(t));
 const filters=element('div',''),list=element('div','');list.className='grid';filters.className='filters';
 for(const tag of [undefined,...tags]){
  const items=tag?posts.filter(p=>p.tags.includes(tag)):posts;
  const link=element('a',`${tag||'全部'}　${items.length}`);link.href=tag?'#tags/'+encodeURIComponent(tag):'#tags';
  if(selected===tag){link.setAttribute('aria-current','page');items.forEach(p=>list.append(entry(p)))}
  filters.append(link);
 }
 tagsPage.replaceChildren(element('small','MOLO　/　TAGS'),element('h1','标签索引'),filters,list);
 document.title=(selected||'标签')+' · Molo';
}
const meter=element('div','');meter.id='progress';header.append(meter);
function updateNav(){
 const reading=document.body.classList.contains('reading');
 const current=!tagsPage.hidden?'tags':location.hash==='#about'?'about':reading||archive.getBoundingClientRect().top<innerHeight*.45?'archive':'home';
 header.classList.toggle('solid',scrollY>30||reading||!tagsPage.hidden);
 for(const a of document.querySelectorAll('nav a'))a.classList.toggle('active',a.hash==='#'+current);
 meter.style.transform=`scaleX(${reading?scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight):0})`;
}
addEventListener('scroll',updateNav,{passive:true});
archive.before(profile);
function route(){
 const about=location.hash==='#about';
 document.body.classList.toggle('reading',posts.some(p=>'#post/'+encodeURIComponent(p.id)===location.hash));
 requestAnimationFrame(updateNav);
 profile.hidden=!about;archive.hidden=about;
 document.body.classList.toggle('about',about);
 if(d.open)d.close();
 tagsPage.hidden=!/^#tags(?:\/|$)/.test(location.hash);
 document.body.classList.toggle('tag-view',!tagsPage.hidden);
 if(!tagsPage.hidden){reader.hidden=archive.hidden=true;renderTags();window.scrollTo({top:0,behavior:'instant'});return}
 if(about){reader.hidden=true;document.title='关于 · Molo';window.scrollTo({top:0,behavior:'instant'});return}
 const post=posts.find(p=>'#post/'+encodeURIComponent(p.id)===location.hash);
 reader.hidden=!post;document.title=post?post.title+' · Molo':'星落手记 · Molo';
 if(post){
  const back=element('a','← 技术手记');back.href='#archive';
  const body=element('div','');body.innerHTML=post.html;
  const next=posts[(posts.indexOf(post)+1)%posts.length];
  reader.replaceChildren(back,element('h1',post.title),element('small',[post.date,...post.tags,`${Math.ceil(post.text.length/450)} 分钟阅读`].join('　')),body);
  if(next!==post){const link=element('a','下一篇　'+next.title+' →');link.href='#post/'+encodeURIComponent(next.id);reader.append(link)}
  window.scrollTo({top:0,behavior:'instant'});
 }else if(location.hash==='#archive')archive.scrollIntoView();
 else if(location.hash==='#home')window.scrollTo({top:0,behavior:'instant'});
}
onhashchange=route;route();
function panel(){
 d.querySelectorAll('.dynamic').forEach(node=>node.remove());$('dialog p').hidden=false;
 $('dialog h2').textContent='搜索手记';$('dialog p').hidden=true;
 const wrap=element('div',''),results=element('div','');wrap.className='dynamic';results.className='results';d.append(wrap);
 function show(list){results.replaceChildren(...list.map(p=>entry(p,true)));if(!list.length)results.textContent=posts.length?'没有匹配的手记':'手记尚未落笔'}
  const input=document.createElement('input');input.type='search';input.placeholder='搜索标题、标签或正文';input.setAttribute('aria-label','搜索手记');
  input.oninput=()=>show(posts.filter(p=>[p.title,...p.tags,p.text].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())));
  wrap.append(input);show(posts);
 wrap.append(results);d.showModal();wrap.querySelector('input')?.focus();
};
$('nav').append(control('search','搜索',()=>panel()));
document.addEventListener('keydown',e=>{
 if(d.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,textarea,select'))return;
 if(e.key==='/'){e.preventDefault();panel()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();const i=Math.max(0,phases.indexOf(phase));
  setPhase(phases[(i+(e.key==='ArrowRight'?1:2))%3]);
 }
});
