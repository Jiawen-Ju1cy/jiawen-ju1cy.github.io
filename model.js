(()=>{
const el=document.querySelector('canvas'),ctx=el.getContext('2d'),reset=document.querySelector('.rotate');
const {sin,cos,sqrt,PI,exp,min,max}=Math;
const atoms=[],bonds=[];
function add(type,x,y,z=0,parent=-1,order=1){
  const i=atoms.push({type,x,y,z})-1;
  if(parent>=0)bonds.push([parent,i,order]);return i
}
// Aspirin connectivity, idealized aromatic ring and tetrahedral methyl group.
for(let i=0;i<6;i++){
 const angle=PI/6+i*PI/3;add('C',-1.32+1.39*cos(angle),1.39*sin(angle));
 bonds.push([i,(i+1)%6,i%2?1:2]);
}
for(let i=1;i<=4;i++){
 const angle=PI/6+i*PI/3;add('H',-1.32+2.47*cos(angle),2.47*sin(angle),0,i)
}
const acid=add('C',1.18,-1.44,0,5);
add('O',2.23,-.88,-.34,acid,2);
const oh=add('O',1.16,-2.74,.33,acid);
add('H',2.07,-3.1,.31,oh);
const ether=add('O',1.07,1.37,0,0);
const acetyl=add('C',2.16,.92,.7,ether);
add('O',2.18,-.01,1.5,acetyl,2);
const methyl=add('C',3.41,1.74,.44,acetyl);
add('H',4.28,1.28,.92,methyl);add('H',3.54,1.81,-.64,methyl);add('H',3.32,2.75,.84,methyl);
const colors={C:[54,71,86],O:[12,215,170],H:[198,213,226]};
const radii={C:.565,O:.546,H:.34};
function sphere(type){
 const texture=document.createElement('canvas'),size=200;
 texture.width=texture.height=size;
 const t=texture.getContext('2d'),im=t.createImageData(size,size),px=im.data,base=colors[type];
 for(let i=0;i<size*size;i++){
   const x=(i%size+.5)/100-1,y=(Math.floor(i/size)+.5)/100-1,r=x*x+y*y;
   if(r>1)continue;
   const z=sqrt(1-r),rx=2*z*x,ry=2*z*y,rz=2*z*z-1;
   const diffuse=.12+.84*max(0,-.42*x-.77*y+.48*z)+.14*z;
   const rim=(1-z)**2,hot=exp(-((x+.32)**2+(y+.50)**2)*49);
   const box=exp(-(((rx+.46)*2.7)**6+((ry+.79)*6.8)**4))*max(0,rz+.58);
   const soft=exp(-((x+.34)**2+(y+.54)**2)*7);
   const side=exp(-((rx-.82)**2*110+(ry+.24)**2*2.5))*max(0,-rz+.07);
   const edge=exp(-((z-.22)**2)*60);
   const top=exp(-((y+.83)**2)*40)*max(0,1-x);
   const bounce=max(0,y+.32)**2*(1-z*.82);
   for(let k=0;k<3;k++){
     const tint=[.35,1,.89][k],white=[.91,.98,1][k];
     let v=base[k]*diffuse+white*(hot*139+box*100+soft*48+top*24+rim*88);
     v+=tint*(edge*(30+max(0,x)*113)+side*162+bounce*47);
     if(type==='O')v+=tint*(max(0,y)*63+rim*66+soft*41);
     px[i*4+k]=v
   }
   px[i*4+3]=min(255,(1-r)*12000)
 }
 t.putImageData(im,0,0);return texture
}
const skins={C:sphere('C'),O:sphere('O'),H:sphere('H')};
let W,H,ax=.53,ay=.48,az=-.2,drag=null;
const start=[ax,ay,az];
function resize(){
 const d=min(window.devicePixelRatio||1,2.5);
 W=el.width=Math.round(el.clientWidth*d);H=el.height=Math.round(el.clientHeight*d);paint()
}
function project(a){
 let x=a.x-.35,y=a.y+.12,z=a.z-.25;
 [y,z]=[y*cos(ax)-z*sin(ax),y*sin(ax)+z*cos(ax)];
 [x,z]=[x*cos(ay)+z*sin(ay),z*cos(ay)-x*sin(ay)];
 [x,y]=[x*cos(az)-y*sin(az),y*cos(az)+x*sin(az)];
 const f=17/(17-z);return {x:x*f,y:y*f,z,r:radii[a.type]*f,type:a.type}
}
function orbit(w,h,tilt,dots,dashed=false){
 ctx.save();ctx.rotate(tilt);ctx.scale(w,h);
 ctx.lineWidth=.012/w;ctx.strokeStyle=dashed?'#82ded553':'#72e1d139';
 if(dashed)ctx.setLineDash([.009,.029]);ctx.beginPath();ctx.arc(0,0,1,0,PI*2);ctx.stroke();
 ctx.restore();
 for(const [a,r] of dots){
  let x=cos(a)*w,y=sin(a)*h;
  ctx.save();ctx.rotate(tilt);ctx.shadowColor='#54ffce';ctx.shadowBlur=W*.016;
  ctx.fillStyle='#84f6da';ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill();ctx.restore()
 }
}
function rod(a,b,n){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));
 const rad=n===2?.063:.105;
 for(let i=0;i<n;i++){
   const off=(i-(n-1)/2)*.235;
   const g=ctx.createLinearGradient(0,off-rad,0,off+rad);
   let slope=cos(Math.atan2(dy,dx))-.45*sin(Math.atan2(dy,dx));
   const vals=['#4a676c','#d3eeef','#829498','#3d5157','#192730','#587879'];
   if(slope<0)vals.reverse();
   vals.forEach((v,j)=>g.addColorStop(j/5,v));
   ctx.fillStyle=g;ctx.fillRect(0,off-rad,len,rad*2);
   const shade=ctx.createLinearGradient(0,0,len||.01,0);
   shade.addColorStop(0,'#010509e8');shade.addColorStop(.48,'#01050924');shade.addColorStop(1,'#010509e8');
   ctx.fillStyle=shade;ctx.fillRect(0,off-rad,len,rad*2);
 }
 ctx.restore()
}
function paint(){
 if(!W||!H)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.translate(W/2,H*.51);
 const s=min(W/10.75,H/7.6);ctx.scale(s,s);
 orbit(5.16,2.14,-.38,[[.32,.045],[3.1,.048],[4.76,.032]]);
 orbit(4.65,2.68,.49,[[3.46,.036],[.11,.038]],true);
 const points=atoms.map(project);
 const lo=k=>min(...points.map(p=>p[k]-p.r)),hi=k=>max(...points.map(p=>p[k]+p.r));
 const zoom=min(1.07,9.3/(hi('x')-lo('x')),6.7/(hi('y')-lo('y')));
 ctx.scale(zoom,zoom);ctx.translate(-(hi('x')+lo('x'))/2,-(hi('y')+lo('y'))/2);
 const items=points.map(p=>({z:p.z+.15,draw:()=>{
   const {x,y,r,type}=p;
   if(type==='O'){
    const light=ctx.createRadialGradient(x,y,.23,x,y,r*2.05);
    light.addColorStop(0,'#17efbc40');light.addColorStop(1,'#17efbc00');ctx.fillStyle=light;
    ctx.fillRect(x-1.2,y-1.2,2.4,2.4)
   }
   ctx.drawImage(skins[type],x-r,y-r,r*2,r*2)
 }}));
 for(const [i,j,n] of bonds){
  const a=points[i],b=points[j];
  items.push({z:min(a.z,b.z)-.02,draw:()=>rod(a,b,n)})
 }
 items.sort((a,b)=>a.z-b.z).forEach(item=>item.draw())
}
function restore(){[ax,ay,az]=start;paint();reset.querySelector('span').textContent='拖动旋转'}
function moved(){reset.querySelector('span').textContent='重置视角';paint()}
reset.onclick=restore;el.ondblclick=restore;
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,ax,ay]};
el.onpointermove=e=>{if(!drag)return;ay=drag[3]+(e.clientX-drag[0])*.011;ax=drag[2]-(e.clientY-drag[1])*.011;moved()};
el.onlostpointercapture=()=>drag=null;
el.onkeydown=e=>{
 if(e.key==='Home'){e.preventDefault();restore();return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();ax+=(Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown'))*.17;ay+=(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*.17;moved()
};
new ResizeObserver(resize).observe(el);resize()
})();
