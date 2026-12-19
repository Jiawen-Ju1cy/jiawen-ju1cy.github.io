const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const menu=$('.menu'),nav=$('nav'),dlg=$('dialog');
function toggleMenu(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
 menu.querySelector('path').setAttribute('d',open?'M5 5l14 14M5 19 19 5':'M3 7h18M3 16h18')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const links=all('nav a');
function highlight(){
 let active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=120).pop()||links[0];
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)active=links.at(-1);
 for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
}
window.addEventListener('scroll',highlight,{passive:true});window.addEventListener('resize',highlight);highlight();
const projects=[
 ['中国海洋大学 · 分子分析研究','分子分析软件对输入文件的格式有不同要求。我的工作是让研究数据从原始文件顺利进入下一步分析。','我用 C++ 维护数据处理程序，把 Open Babel 的格式转换功能整合到同一套流程里，再重构代码，方便课题组重复使用。项目结束后，课题组仍在沿用这套流程。'],
 ['2025 · 第一作者','有机太阳能板能否在利用光能的同时，帮助减少光污染？我围绕这个问题查阅了有机光伏材料、能源利用和环境应用方面的文献。','我将文献研究整理成论文《有机太阳能板在光污染防治中的潜在应用》。稿件获会议选中，尚未正式发表。'],
 ['团队项目 · 玩法编程与关卡设计','弹簧能把角色弹起来，但如果碰撞判定的范围和画面不一致，玩家就可能在本该弹起的位置意外失败。','我和团队一起设计关卡，编写弹簧交互逻辑，通过反复试玩排查角色移动和碰撞问题，并调整判定范围与关卡机制。游戏尚未公开发布。']
];
function openPanel(html){
 $('#panel').innerHTML=html;dlg.showModal();dlg.scrollTop=0
}
$('.close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}};
all('[data-filter]').forEach(f=>f.onclick=()=>{
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===f));
 all('.card').forEach(card=>card.hidden=f.dataset.filter!=='all'&&!card.dataset.groups.split(' ').includes(f.dataset.filter))
});
all('.card').forEach(card=>card.onclick=()=>{
 const [tag,a,b]=projects[card.dataset.id];
 openPanel('<div class="'+card.firstElementChild.className+'"></div><div class="detail"><h2 id="dialog-title">'+card.querySelector('strong').textContent+'</h2><small>'+tag+'</small><p>'+a+'</p><p>'+b+'</p></div>')
});
$('[data-contact]').onclick=()=>{
 openPanel('<div class="detail"><h2 id="dialog-title">联系我</h2><p>欢迎联系我，聊聊科研合作、实习机会或编程项目。</p><a class="email" href="mailto:deric.zjw@gmail.com">deric.zjw@gmail.com</a><div class="actions"><a class="btn primary" href="mailto:deric.zjw@gmail.com"><svg><use href="#mail"/></svg>写邮件</a><button class="btn copy" aria-live="polite"><svg><use href="#copy"/></svg>复制邮箱</button></div></div>');
 $('.copy').onclick=async()=>{
  const button=$('.copy'),email=$('.email');
  try{await navigator.clipboard.writeText(email.textContent);button.textContent='已复制'}
  catch{const range=document.createRange();range.selectNodeContents(email);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent=document.execCommand('copy')?'已复制':'请手动复制'}
 }
}
