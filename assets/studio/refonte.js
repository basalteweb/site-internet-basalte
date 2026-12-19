(() => {
 'use strict';
 const form = document.getElementById('rf-request');
 const address = form.elements.namedItem('site');
 address.addEventListener('input', () => address.setCustomValidity(''));
 form.addEventListener('submit', event => {
   let valid = false;
   try {
     const raw = address.value.trim();
     const site = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
     valid = !/^(?!https?:)[a-z]+:\/\//i.test(raw) && /^[^.]+(?:\.[^.]+)+$/.test(site.hostname) && !site.username && !site.password;
   } catch {}
   if (!valid) {
     event.preventDefault();
     event.stopImmediatePropagation();
     address.setCustomValidity('Précisez l’adresse de votre site, par exemple www.votre-site.fr.');
     address.reportValidity();
   }
 },true);
 // Include the site in the message understood by the existing contact service.
 form.addEventListener('formdata', ({formData}) => {
   formData.set('message', 'Demande de refonte — ' + address.value.trim() + '\n\n' + formData.get('message').trim());
 });
 const views = Array.from(document.querySelectorAll('.rf-sample .rf-window'));
 function fit(box) {
   box.style.setProperty('--rf-scale', String(box.getBoundingClientRect().width / 390));
 }
 const resize = new ResizeObserver(items => items.forEach(item => fit(item.target)));
 views.forEach(box => {fit(box);resize.observe(box)});
 const openLinks = document.querySelectorAll('.rf-sample .rf-open');
 const openSite = document.getElementById('rf-open');
 const lightbox = document.getElementById('rf-dialog');
 const stage = document.getElementById('rf-large');
 const tabs = Array.from(lightbox.querySelectorAll('[data-choice]'));
 function show(index) {
   openSite.href = openLinks[index].href;
   openSite.firstElementChild.textContent = openLinks[index].getAttribute('aria-label');
   tabs.forEach((tab,i) => tab.setAttribute('aria-pressed',String(i===index)));
   if (stage.firstElementChild) resize.unobserve(stage.firstElementChild);
   const screen = views[index].cloneNode(true);
   const old = index === 0;
   stage.toggleAttribute('inert', !old);
   stage.setAttribute('aria-hidden', String(!old));
   if (old) {
     screen.removeAttribute('inert');
     screen.removeAttribute('aria-hidden');
   }
   stage.replaceChildren(screen);
   fit(screen);
   resize.observe(screen);
 }
 if (typeof lightbox.showModal === 'function') {
   stage.addEventListener('click', event => {
     const next = event.target.closest('button[data-old]');
     if (!next) return;
     const page = next.dataset.old;
     openSite.hash = page === 'debut' ? '' : page;
     for (const panel of stage.querySelectorAll('[data-old-page]')) {
       panel.hidden = panel.dataset.oldPage !== page;
     }
     for (const link of stage.querySelectorAll('.az-menu button')) {
       const active = link.dataset.old === page;
       link.setAttribute('aria-pressed', String(active));
       if (active && next.classList.contains('az-link')) link.focus({preventScroll:true});
     }
   });
   document.querySelectorAll('.rf-zoom').forEach(button => {
     button.hidden = false;
     button.addEventListener('click', () => {
       lightbox.showModal();
       show(Number(button.dataset.view));
       lightbox.scrollTop = 0;
     });
   });
   tabs.forEach((tab,i)=>tab.addEventListener('click',()=>show(i)));
   lightbox.querySelector('.rf-close').addEventListener('click',()=>lightbox.close());
   lightbox.addEventListener('click',e=>{
     if(e.target!==lightbox)return;
     const r=lightbox.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lightbox.close();
   });
   lightbox.addEventListener('close',()=>{
     if(stage.firstElementChild)resize.unobserve(stage.firstElementChild);
     stage.replaceChildren();
   });
 }
})();
