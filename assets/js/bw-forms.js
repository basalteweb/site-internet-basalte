/* BASALTE-WEB — formulaire commun, confirmation après sauvegarde. */
(function(){
"use strict";
const endpoint="https://nbaurjdoyfgpqunllkwk.supabase.co/functions/v1/basalte-web-forms";
const names={
 accueil:{nom:"nom",email:"email",telephone:"telephone",activite:"activite",message:"message"},
 contact:{nom:"nom",email:"email",entreprise:"entreprise",offre:"type_projet",ville:"secteur",message:"message"},
 demo:{nom:"Nom et prénom",entreprise:"Entreprise ou enseigne",email:"E-mail",telephone:"Téléphone",activite:"Secteur d’activité ou métier",ville:"Ville principale",offre:"Type de demande",budget:"Budget envisagé",inspiration:"Site actuel ou liens d’inspiration",services:"Services principaux",message:"Univers recherché et détails du projet",accord:"Accord de contact"},
 devis:{nom:"Nom et prénom",entreprise:"Entreprise",email:"Email",telephone:"Téléphone",ville:"Ville principale ciblée",activite:"Secteur d'activité",offre:"Type de site souhaité",budget:"Budget estimé",delai:"Délai souhaité",elements:"Éléments disponibles",message:"Description du projet"}
};
function referral(){
 const platforms={chatgpt:["chatgpt.com","chat.openai.com"],gemini:["gemini.google.com"],perplexity:["perplexity.ai","www.perplexity.ai"],claude:["claude.ai"],copilot:["copilot.microsoft.com"],google:["google.com","www.google.com","google.fr","www.google.fr"],bing:["bing.com","www.bing.com"]};
 let host="";try{host=new URL(document.referrer).hostname.toLowerCase();}catch(_){}
 const match=Object.keys(platforms).find(k=>platforms[k].includes(host));
 if(match)return match;
 const source=(new URLSearchParams(location.search).get("utm_source")||"").toLowerCase();
 return Object.keys(platforms).find(k=>k===source||platforms[k].includes(source))||undefined;
}
const visitReferral=referral();
for(const form of document.querySelectorAll("form[data-bw-source]")){
 const source=form.dataset.bwSource, map=names[source];if(!map)continue;
 const button=form.querySelector('button[type="submit"]');if(!button)continue;
 const label=button.textContent, status=document.createElement("p");
 status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.style.cssText="grid-column:1/-1;font-size:.95rem;margin:.75rem 0;color:inherit";
 form.append(status);
 let busy=false, requestId=null, lastPayload=null;
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy||!form.reportValidity())return;
  const fd=new FormData(form), fields={};
  for(const [key,name] of Object.entries(map)){const values=fd.getAll(name).map(String).filter(Boolean);if(values.length)fields[key]=values.join(", ");}
  const fingerprint=JSON.stringify(fields);
  if(lastPayload!==fingerprint||!requestId){requestId=crypto.randomUUID();lastPayload=fingerprint;}
  busy=true;button.disabled=true;button.textContent="Envoi en cours…";status.textContent="Enregistrement de votre demande…";
  try{
   const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({source,requestId,fields,assisted:form.dataset.bwAssisted,referral:visitReferral,honey:String(fd.get("_honey")||""),...(form.dataset.bwDraftToken?{draftToken:form.dataset.bwDraftToken}:{})}),cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(25000)});
   const result=await response.json();
   if(!response.ok||result.ok!==true||typeof result.reference!=="string")throw new Error(response.status===429?"rate":result.error==="draft_expired_or_sent"?"draft_expired":"not_saved");
   status.textContent="Votre demande a bien été enregistrée.";
   window.location.assign("/merci.html");
  }catch(err){
   status.textContent=err.message==="draft_expired"?"Ce brouillon a expiré ou a déjà été envoyé. Si vous avez déjà reçu une confirmation, ne renvoyez pas la demande. Sinon, ouvrez un nouveau formulaire de devis.":err.message==="rate"?"Trop de tentatives. Veuillez réessayer un peu plus tard.":"La confirmation d’enregistrement n’a pas pu être obtenue. Vos informations restent dans le formulaire. Réessayez ou contactez-nous directement à basalteweb@gmail.com.";
   busy=false;button.disabled=false;button.textContent=label;
  }
 });
 button.disabled=false;
}
})();