/* AI-Connect v1.1 — choix prédéfinis, aucun envoi ni stockage. */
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
function parseLink(search,hash,fields){
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const result=Object.create(null);
 function read(raw,query){
  if(typeof raw!=="string"||raw.length>2048)return;
  const pairs=[];
  for(const part of raw.split("&")){
   const i=part.indexOf("=");if(i<1)continue;
   try{pairs.push([decodeURIComponent(part.slice(0,i).replace(/\+/g," ")),decodeURIComponent(part.slice(i+1).replace(/\+/g," "))]);}catch(_){}
  }
  if(query&&!pairs.some(([k,v])=>k==="ai_connect"&&v==="1"))return;
  for(const [k,v] of pairs){
   if(!own(fields,k)||own(result,k))continue;
   const spec=fields[k];
   const clean=[...new Set((spec.multiple?v.split(","):[v]).filter(t=>own(spec.values,t)))].map(t=>spec.values[t]);
   if(clean.length)result[k]=clean;
  }
 }
 if(typeof hash==="string"&&hash.startsWith("#ai-connect?"))read(hash.slice(12),false);
 if(typeof search==="string"&&search.startsWith("?"))read(search.slice(1),true);
 return result;
}
function applyValues(values,form,fields){
 let count=0;const message=[];
 for(const k of Object.keys(fields)){
  if(!Object.prototype.hasOwnProperty.call(values,k))continue;
  const spec=fields[k],v=values[k];
  if(spec.id){
   const el=form.querySelector("#"+spec.id);
   if(el&&(!el.value)&&Array.from(el.options).some(o=>o.value===v[0])){el.value=v[0];count++;}
  }else if(spec.name){
   const controls=Array.from(form.querySelectorAll("input")).filter(e=>e.name===spec.name);
   if(spec.multiple){for(const el of controls){if(v.includes(el.value)&&!el.checked){el.checked=true;count++;}}}
   else{const selected=controls.find(e=>e.checked);if(!selected||selected.value==="Je ne sais pas encore"){const el=controls.find(e=>e.value===v[0]);if(el){el.checked=true;count++;}}}
  }else if(spec.messageLabel){message.push(spec.messageLabel+" : "+v.join(", "));}
 }
 const box=form.querySelector("#message");if(box&&!box.value.trim()&&message.length){box.value=message.join("\n");count++;}
 return count;
}
function run(){
 const form=document.getElementById("bw-devis-form")||document.querySelector('form[data-bw-source="devis"]');
 if(!form)return;
 const values=parseLink(window.location.search,window.location.hash,fields);
 if(!Object.keys(values).length)return;
 if(applyValues(values,form,fields)>0)form.dataset.bwAssisted='v1';
 const section=document.getElementById("formulaire-devis");
 if(section)requestAnimationFrame(()=>section.scrollIntoView({block:"start",behavior:"auto"}));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});else run();
window.addEventListener("hashchange",run);
})();
