/* AI-Connect v1 — remplissage local uniquement, aucun envoi ni stockage. */
(function(){
"use strict";
const fields={
  "ville": {
    "id": "ville",
    "values": {
      "clermont-ferrand": "Clermont-Ferrand",
      "riom": "Riom",
      "thiers": "Thiers",
      "chamalieres": "Chamalières",
      "aubiere": "Aubière",
      "cournon": "Cournon-d'Auvergne",
      "autre": "Autre ville du Puy-de-Dôme"
    }
  },
  "secteur": {
    "id": "activite",
    "values": {
      "batiment": "Artisan du bâtiment",
      "commerce": "Commerçant",
      "restaurant": "Restaurant",
      "garage": "Garage automobile",
      "coiffure": "Coiffeur / institut",
      "liberal": "Profession libérale",
      "association": "Association",
      "autre": "Autre activité"
    }
  },
  "offre": {
    "name": "Type de site souhaité",
    "values": {
      "one-page": "Site One Page",
      "premium": "Site Premium",
      "signature": "Site Signature",
      "conseil": "Je ne sais pas encore"
    }
  },
  "budget": {
    "id": "budget",
    "values": {
      "moins-500": "Moins de 500 €",
      "500-1000": "500 € à 1000 €",
      "1000-2000": "1000 € à 2000 €",
      "plus-2000": "Plus de 2000 €",
      "conseil": "Je souhaite être conseillé"
    }
  },
  "delai": {
    "id": "delai",
    "values": {
      "urgent": "Dès que possible",
      "1-mois": "Dans le mois",
      "2-3-mois": "Dans les 2 à 3 mois",
      "flexible": "Pas d’urgence"
    }
  },
  "elements": {
    "name": "Éléments disponibles",
    "multiple": true,
    "values": {
      "logo": "Logo",
      "photos": "Photos",
      "domaine": "Nom de domaine",
      "site": "Ancien site"
    }
  },
  "metier": {
    "messageLabel": "Métier",
    "values": {
      "macon": "Maçonnerie",
      "plombier": "Plomberie",
      "couvreur": "Couverture",
      "electricien": "Électricité",
      "menuisier": "Menuiserie",
      "peintre": "Peinture",
      "carreleur": "Carrelage",
      "chauffagiste": "Chauffage",
      "paysagiste": "Paysagisme",
      "fleuriste": "Fleuriste",
      "coiffeur": "Coiffure",
      "garagiste": "Garage automobile",
      "restaurateur": "Restauration",
      "photographe": "Photographie"
    }
  },
  "projet": {
    "messageLabel": "Situation",
    "values": {
      "creation": "Création d’un premier site",
      "refonte": "Refonte d’un site existant"
    }
  },
  "objectifs": {
    "messageLabel": "Objectifs",
    "multiple": true,
    "values": {
      "seo": "Référencement naturel Google",
      "local": "Visibilité locale",
      "ai-ready": "Compréhension par les assistants IA (standard AI-Ready)",
      "devis": "Recevoir des demandes de devis",
      "image": "Valoriser l’image de l’entreprise",
      "contact": "Faciliter la prise de contact"
    }
  },
  "fonctionnalites": {
    "messageLabel": "Fonctionnalités souhaitées (à confirmer au devis)",
    "multiple": true,
    "values": {
      "services": "Présentation des prestations",
      "galerie": "Galerie de réalisations",
      "contact": "Formulaire de contact",
      "devis": "Formulaire de demande de devis",
      "carte": "Carte et zone d’intervention",
      "horaires": "Horaires et coordonnées",
      "avis": "Présentation des avis clients",
      "reservation": "Lien de réservation",
      "faq": "Questions fréquentes"
    }
  }
};
function prefill(fragment, form, fields){
 if(typeof fragment!=="string"||!fragment.startsWith("#ai-connect?")||fragment.length>2048)return 0;
 const values=Object.create(null), allowed=Object.prototype.hasOwnProperty;
 for(const part of fragment.slice("#ai-connect?".length).split("&")){
  const i=part.indexOf("=");if(i<1)continue;
  let k,v;try{k=decodeURIComponent(part.slice(0,i));v=decodeURIComponent(part.slice(i+1));}catch(_){continue;}
  if(!allowed.call(fields,k)||allowed.call(values,k))continue;
  const spec=fields[k]; const tokens=spec.multiple?v.split(","): [v];
  const clean=[...new Set(tokens.filter(t=>allowed.call(spec.values,t)))].map(t=>spec.values[t]);
  if(clean.length)values[k]=clean;
 }
 let count=0;const message=[];
 for(const k of Object.keys(fields)){
  if(!allowed.call(values,k))continue;
  const spec=fields[k], v=values[k];
  if(spec.id){const el=form.querySelector("#"+spec.id);if(el&&(!el.value)&&Array.from(el.options).some(o=>o.value===v[0])){el.value=v[0];count++;}}
  else if(spec.name){const controls=Array.from(form.querySelectorAll("input")).filter(e=>e.name===spec.name);if(spec.multiple){for(const el of controls){if(v.includes(el.value)&&!el.checked){el.checked=true;count++;}}}else{const selected=controls.find(e=>e.checked);if(!selected||selected.value==="Je ne sais pas encore"){const el=controls.find(e=>e.value===v[0]);if(el){el.checked=true;count++;}}}}
  else if(spec.messageLabel){message.push(spec.messageLabel+" : "+v.join(", "));}
 }
 const box=form.querySelector("#message");if(box&&!box.value.trim()&&message.length){box.value=message.join("\n");count++;}
 return count;
}
const form=document.getElementById("bw-devis-form");
if(!form)return;
const fragment=window.location.hash;
if(!fragment.startsWith("#ai-connect?"))return;
const count=prefill(fragment,form,fields);
if(count>0){try{history.replaceState(history.state,"",window.location.pathname+window.location.search+"#formulaire-devis");}catch(_){}const section=document.getElementById("formulaire-devis");if(section)requestAnimationFrame(()=>section.scrollIntoView({block:"start",behavior:"instant"}));}
})();
