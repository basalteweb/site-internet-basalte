(()=>{
const faq=document.querySelector('[data-bh-faq]');
if(faq){
const $=s=>faq.querySelector(s),field=$('.bh-search input'),clear=$('.bh-search button'),empty=$('.bh-empty'),count=$('.bh-count'),filters=faq.querySelectorAll('[data-bh-group]');
let current='all';
const norm=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-’']/g,' ');
const render=()=>{
const terms=norm(field.value).trim().split(/\s+/).filter(Boolean);
let n=0;
clear.hidden=!field.value;
filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bhGroup===current)));
faq.querySelectorAll('.bh-group').forEach(section=>{
let active=false;
section.querySelectorAll('details').forEach(row=>{
const value=norm(row.textContent+' '+section.querySelector('h2').textContent+' '+(section.id==='tarifs'?'tarif prix budget cout':''));
row.hidden=(current!=='all'&&section.id!==current)||!terms.every(t=>value.includes(t));
if(!row.hidden){n++;active=true}
});
section.hidden=!active;
});
empty.hidden=n!==0;count.textContent=!terms.length&&current==='all'?'':n===0?'Aucune réponse trouvée':n+' réponse'+(n>1?'s':'');
};
$('.bh-search').hidden=false;$('.bh-filters').hidden=false;
filters.forEach(b=>b.onclick=()=>{current=b.dataset.bhGroup;render()});
field.oninput=render;clear.onclick=()=>{field.value='';render();field.focus()};
empty.querySelector('button').onclick=()=>{current='all';clear.click()};
const reveal=()=>{const el=document.getElementById(location.hash.slice(1));if(!el||!faq.contains(el))return;current='all';field.value='';render();if(el.tagName==='DETAILS')el.open=true};
window.addEventListener('hashchange',reveal);reveal();
}
const demo=document.querySelector('.bh-demo');
if(!demo)return;
const examples=[['Quel plombier intervient à Riom pour une fuite d’eau ?','Plombier','Réparation de fuites','Riom'],['Où faire un balayage à Clermont-Ferrand ?','Coiffeur','Balayage','Clermont-Ferrand'],['Qui peut remplacer une gouttière à Thiers ?','Couvreur','Remplacement de gouttières','Thiers']];
const controls=demo.querySelectorAll('button');
demo.querySelector('.bh-demoswitch').hidden=false;
controls.forEach((b,i)=>b.onclick=()=>{controls.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));demo.querySelector('blockquote').textContent='« '+examples[i][0]+' »';demo.querySelectorAll('dd').forEach((el,j)=>el.textContent=examples[i][j+1])})
})();
