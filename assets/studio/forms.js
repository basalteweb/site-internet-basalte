(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const preset = params.get("offre");
  const direct = document.querySelector('form[data-bw-source="contact"]');
  if (direct && preset === 'starter') {
    const intro = document.getElementById('starter-candidature');
    if (intro) intro.hidden = false;
    const type = direct.elements.namedItem('type_projet');
    if (type) type.value = 'Site One Page';
    const msg = direct.elements.namedItem('message');
    if (msg) {
      msg.rows = 7;
      if (!msg.value.trim()) msg.value = "Candidature BASALTE STARTER\nSIRET : \nDate de création : \nActivité : \nPrésentation du projet : ";
      msg.setAttribute('aria-describedby', 'starter-candidature');
    }
    const submit = direct.querySelector('[type=submit]');
    if (submit) submit.textContent = 'Envoyer ma candidature';
    const title = document.getElementById('contact-start-title');
    if (title) title.textContent = 'Votre candidature';
  }
  const form = document.getElementById('bw-devis-form');
  if (!form) return;
  const steps = [...form.querySelectorAll('[data-bf-step]')];
  const trail = [...form.querySelectorAll('.bf-trail li')];
  if (steps.length !== 3 || trail.length !== 3) return;
  const offer = new Map([['one-page','Site One Page'],['premium','Site Premium'],['signature','Site Signature']]);
  if (offer.has(preset)) {
    const choice = [...form.querySelectorAll('[type=radio]')].find(el => el.value === offer.get(preset));
    if (choice) choice.checked = true;
  }
  if (preset === 'association' && !form.querySelector('#activite').value) form.querySelector('#activite').value = 'Association';
  let index = 0;
  let editing = false;
  function refreshReview(){
    const val = id => form.querySelector('#' + id).value.trim();
    const set = (key, text) => {form.querySelector('[data-bf-' + key + ']').textContent = text;};
    const chosen = form.querySelector('[type=radio]:checked');
    const assets = [...form.querySelectorAll('[type=checkbox]:checked')].map(e => e.value).join(', ');
    set('place', [val('activite'), val('ville')].join(' · '));
    set('description', val('message'));
    set('offer', chosen ? chosen.value : 'À définir ensemble');
    set('options', [val('budget'), val('delai'), assets].filter(Boolean).join(' · '));
  }
  function show(next){
    if (!steps[next]) return;
    index = next;
    if (index === 2) {editing = false;refreshReview();}
    steps.forEach((s,i) => {
      s.hidden = i !== index;
      if (i===index) trail[i].setAttribute('aria-current','step');
      else trail[i].removeAttribute('aria-current');
      trail[i].classList.toggle('bf-done',i<index);
      const forward = s.querySelector('[data-bf-next]');
      if (forward) forward.textContent = editing ? 'Valider les modifications' : 'Continuer';
    });
    const pane = document.getElementById('formulaire-devis');
    steps[index].querySelector('h2').focus({preventScroll:true});
    if (pane) pane.scrollIntoView({block:'start',behavior:'instant'});
  }
  function advance(){
    const controls = [...steps[index].querySelectorAll('input,textarea,select')];
    const bad = controls.find(el => !el.validity.valid);
    if (bad) {bad.reportValidity();return;}
    show(editing ? 2 : index+1);
  }
  form.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-bf-edit')) {editing = true;show(+btn.dataset.bfEdit);}
    else if (btn.hasAttribute('data-bf-back')) {show(editing ? 2 : index-1);}
    else if (btn.hasAttribute('data-bf-next')) advance();
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.target.matches('input:not([type=radio]):not([type=checkbox])')) {
      event.preventDefault();
      if(index<2) advance();
      else if(form.reportValidity()) form.querySelector('[type=submit]').focus();
    }
  });
  form.addEventListener('invalid', event => {
    const target = steps.findIndex(step => step.contains(event.target));
    if(target>=0 && target !== index) show(target);
  },true);
  form.addEventListener('submit', event => {
    if(index!==2) {event.preventDefault();event.stopImmediatePropagation();advance();}
  },true);
  window.addEventListener('hashchange',()=>{if(index===2)refreshReview();});
})();
