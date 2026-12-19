(()=>{const root=document.querySelector('.bwTop');if(!root)return;
const panels=Array.from(root.querySelectorAll('details'));
function hide(e){for(const d of panels)if(d.open&&!d.contains(e.target))d.open=false}
document.addEventListener('click',hide);document.addEventListener('focusin',hide);
document.addEventListener('keydown',e=>{if(e.key==='Escape')panels.forEach(d=>{if(d.open){d.open=false;d.querySelector('summary').focus()}})});
root.addEventListener('click',e=>{if(e.target.closest('a'))panels.forEach(d=>d.open=false)});
window.addEventListener('pageshow',()=>panels.forEach(d=>d.open=false));
matchMedia('(max-width:1110px)').addEventListener('change',()=>panels.forEach(d=>d.open=false));
})();
