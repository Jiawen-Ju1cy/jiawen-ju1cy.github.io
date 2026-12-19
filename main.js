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
 ['Ocean University of China · Research','The molecular files our group worked with came in different formats. Before the analysis could begin, each file had to match the format expected by the next program.','I integrated Open Babel into our C++ workflow to handle that conversion and reorganized the code so the group could reuse it.'],
 ['First author · 2025','I reviewed research on organic photovoltaics, energy use and environmental applications to explore whether organic solar panels could help control light pollution.','A conference selected my manuscript, “Potential Application of Organic Solar Panels in the Prevention and Control of Light Pollution.” It has not been formally published.']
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
all('button.card').forEach(card=>card.onclick=()=>{
 const [tag,a,b]=projects[card.dataset.id];
 openPanel('<div class="'+card.firstElementChild.className+'"></div><div class="detail"><h2 id="dialog-title">'+card.querySelector('strong').textContent+'</h2><small>'+tag+'</small><p>'+a+'</p><p>'+b+'</p></div>')
});
$('[data-contact]').onclick=()=>{
 openPanel('<div class="detail"><h2 id="dialog-title">Get in touch</h2><p>I’d love to hear about research, internships or projects we could work on together.</p><a class="email" href="mailto:deric.zjw@gmail.com">deric.zjw@gmail.com</a><div class="actions"><a class="btn primary" href="mailto:deric.zjw@gmail.com"><svg><use href="#mail"/></svg>Email me</a><button class="btn copy" aria-live="polite"><svg><use href="#copy"/></svg>Copy email</button></div></div>');
 $('.copy').onclick=async()=>{
  const button=$('.copy'),email=$('.email');
  try{await navigator.clipboard.writeText(email.textContent);button.textContent='Copied!'}
  catch{const range=document.createRange();range.selectNodeContents(email);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent=document.execCommand('copy')?'Copied!':'Select and copy'}
 }
}
