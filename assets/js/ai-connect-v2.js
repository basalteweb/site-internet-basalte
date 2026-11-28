/* AI-Connect V2. Charger avant toute balise d'analyse. Aucun stockage local ni envoi automatique. */
(function(){
"use strict";
const match=/^#ai-connect-v2=([A-Za-z0-9_-]{43})$/.exec(location.hash);
if(!match)return;
const token=match[1];
try{history.replaceState(history.state,"",location.pathname+location.search+"#formulaire-devis");}catch(_){return;}
const endpoint="https://api.basalte-web.fr/ai-connect/v2/redeem";
async function apply(){
 const form=document.getElementById("bw-devis-form");if(!form)return;
 const status=document.createElement("p");status.setAttribute("role","status");
 status.textContent="Chargement de votre brouillon sécurisé…";form.prepend(status);
 const section=document.getElementById("formulaire-devis");if(section)section.scrollIntoView();
 // Ne pas écraser une saisie effectuée par le visiteur pendant le chargement.
 try{
  const result=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token}),cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
  if(!result.ok)throw Error("unavailable");
  const {draft}=await result.json();if(!draft||typeof draft!=="object")throw Error("invalid");
  const config=await fetch("/ai-connect.json",{cache:"no-cache",credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("invalid");return r.json();});
  const specs=config.action.parameters;
  let count=0;const message=[];
  for(const key of ["nom","entreprise","email","telephone"]){
   const el=form.querySelector("#"+key);if(el&&!el.value&&typeof draft[key]==="string"){el.value=draft[key];count++;}
  }
  for(const [key,s] of Object.entries(specs)){
   if(!Object.hasOwn(draft,key))continue;
   const values=(Array.isArray(draft[key])?draft[key]:[draft[key]]).filter(v=>Object.hasOwn(s.allowed_values,v)).map(v=>s.allowed_values[v]);
   if(!values.length)continue;
   if(["ville","secteur","budget","delai"].includes(key)){
    const el=form.querySelector("#"+s.form_target);if(el&&!el.value&&Array.from(el.options).some(o=>o.value===values[0])){el.value=values[0];count++;}
   }else if(key==="offre"){
    const radios=Array.from(form.querySelectorAll('input[type="radio"]')).filter(e=>e.name===s.form_target);
    const current=radios.find(e=>e.checked), target=radios.find(e=>e.value===values[0]);
    if(target&&(!current||current.value==="Je ne sais pas encore")){target.checked=true;count++;}
   }else if(key==="elements"){
    for(const el of form.querySelectorAll('input[type="checkbox"]'))if(el.name===s.form_target&&values.includes(el.value)&&!el.checked){el.checked=true;count++;}
   }else if(s.form_target==="Description du projet"){
    const labels={metier:"Métier",projet:"Situation",objectifs:"Objectifs",fonctionnalites:"Fonctionnalités souhaitées"};
    message.push((labels[key]||key)+" : "+values.join(", "));
   }
  }
  const msg=form.querySelector("#message");if(msg&&!msg.value.trim()){
   const text=[typeof draft.message==="string"?draft.message:"",...message].filter(Boolean).join("\n");
   if(text){msg.value=text;count++;}
  }
  status.textContent=count?"Votre brouillon a été prérempli. Relisez et complétez les champs manquants avant d'envoyer votre demande. Rien n'a été envoyé.":"Votre brouillon n'a ajouté aucun champ. Vérifiez vos informations avant l'envoi.";
 }catch(_){status.textContent="Impossible de charger ce brouillon. Le lien a peut-être expiré ou a déjà été utilisé. Vous pouvez remplir le formulaire manuellement ou demander un nouveau lien à votre assistant.";}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply,{once:true});else apply();
})();
