(()=>{
const btns=[...document.querySelectorAll('[data-show]')],target=document.querySelector('#tryDemo'),open=document.querySelector('#openShow'),name=document.querySelector('#sector');
const names=['Salon de coiffure','Bar à tapas','Couvreur','Paysagiste','Garage automobile'];
const slots=[...target.querySelectorAll('.glass')];let i=0;
function size(){
 slots.forEach((s,j)=>{
 const w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;
 const width=j===0?1440:390, scale=w/width;
 for(let f of s.children){f.width=width;f.height=Math.ceil(h/scale);f.style.transform='scale('+scale+')'}
 });
}
const observer=new ResizeObserver(size);slots.forEach(s=>observer.observe(s));
function show(index,user=false){
 i=(index+btns.length)%btns.length;
 btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 let id=btns[i].dataset.show,url='demos/'+id+'.html';
 target.href=open.href=url;name.textContent=names[i];target.setAttribute('aria-label','Ouvrir la démo · '+names[i]);
 slots.forEach((slot,n)=>{
 const f=document.createElement('iframe');f.title=names[i]+(n?' sur mobile':' sur ordinateur');f.setAttribute('scrolling','no');f.tabIndex=-1;f.style.opacity='0';f.src=url;slot.pending=f;
 f.onload=()=>{if(slot.pending!==f){f.remove();return}size();f.style.opacity='1';for(let older of [...slot.children])if(older!==f)older.remove()};
 slot.append(f);
 });size();
 if(user&&target.getBoundingClientRect().top<65)target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
btns.forEach((b,j)=>b.addEventListener('click',()=>show(j,true)));
document.getElementById('prev').onclick=()=>show(i-1,true);document.getElementById('next').onclick=()=>show(i+1,true);
let startX=0,startY=0;target.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY};
target.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){if(e.cancelable)e.preventDefault();show(i+(dx<0?1:-1),true)}};
show(0);
})();
