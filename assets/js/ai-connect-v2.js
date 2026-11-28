/* AI-Connect V2. Charger avant toute balise d'analyse. Aucun stockage local ni envoi automatique. */
(function(){
"use strict";
const token=new URLSearchParams(location.search).get("draft")||(/^#draft=([A-Za-z0-9_-]{43})$/.exec(location.hash)||[])[1]||"";
try{history.replaceState(history.state,"",location.pathname+(/^[A-Za-z0-9_-]{43}$/.test(token)?"#draft="+token:"#formulaire-devis"));}catch(_){return;}
const endpoint="https://nbaurjdoyfgpqunllkwk.supabase.co/functions/v1/basalte-ai-connect/redeem";
async function apply(){
 const form=document.getElementById("bw-devis-form");if(!form)return;
 const status=document.createElement("p");status.setAttribute("role","status");
 status.style.cssText="grid-column:1/-1;padding:14px 16px;border:1px solid #79934a;border-radius:12px;background:#1f2c19;color:#d4edaf;font-size:.95rem;margin:0 0 10px";form.prepend(status);
 if(!/^[A-Za-z0-9_-]{43}$/.test(token)){status.textContent="Aucun lien de brouillon valide. Vous pouvez remplir votre demande manuellement.";return;}
 form.dataset.bwDraftToken=token;
 status.textContent="Chargement de votre brouillon sécurisé…";
 const section=document.getElementById("formulaire-devis");if(section)requestAnimationFrame(()=>{section.style.scrollMarginTop="100px";section.scrollIntoView({block:"start"});});
 // Ne pas écraser une saisie effectuée par le visiteur pendant le chargement.
 try{
  const config=await fetch("/ai-connect.json",{cache:"no-cache",credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("invalid");return r.json();});
  const result=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token}),cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
  if(!result.ok)throw Error("unavailable");
  const {draft}=await result.json();if(!draft||typeof draft!=="object")throw Error("invalid");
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
   const original=typeof draft.message==="string"?draft.message:"";
   const combined=[original,...message].filter(Boolean).join("\n");
   const text=combined.length<=3000?combined:original;
   if(text){msg.value=text;count++;}
  }
  status.textContent=count?"Votre brouillon a été prérempli. Relisez et complétez les champs manquants avant d'envoyer votre demande. Rien n'a été envoyé. Vous pouvez rouvrir votre lien jusqu’à son expiration.":"Votre brouillon n'a ajouté aucun champ. Vérifiez vos informations avant l'envoi.";
 }catch(_){status.textContent="Impossible de charger ce brouillon. Le lien a peut-être expiré ou la demande a déjà été envoyée. Demandez un nouveau lien à votre assistant ou ouvrez le formulaire de devis classique.";}
}
function visible(){if(document.visibilityState==="visible"&&!document.prerendering){document.removeEventListener("visibilitychange",visible);document.removeEventListener("prerenderingchange",visible);apply();}else{document.addEventListener("visibilitychange",visible);document.addEventListener("prerenderingchange",visible);}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",visible,{once:true});else visible();
})();
