// AI-Connect V2. Node 22+, no dependencies. Single process, volatile drafts only.
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const spec=JSON.parse(readFileSync(new URL('../ai-connect.json',import.meta.url),'utf8')).action.parameters;
const SITE='https://www.basalte-web.fr';
const TTL=30*60*1000;
const textLimits={nom:120,entreprise:160,email:254,telephone:40,message:2500};
const own=(o,k)=>Object.hasOwn(o,k);
const hash=t=>createHash('sha256').update(t).digest('hex');
function validate(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('invalid_draft');
 const out={};
 for(const [k,v] of Object.entries(input)){
  if(own(textLimits,k)){
   if(typeof v!=='string'||v.length>textLimits[k]||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v))throw Error('invalid_'+k);
   const t=v.trim(); if(!t)continue;
   if(k==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t))throw Error('invalid_email');
   if(k==='telephone'&&(!/^[+0-9().\s-]+$/.test(t)||t.replace(/\D/g,'').length<6||t.replace(/\D/g,'').length>20))throw Error('invalid_telephone');
   out[k]=t;continue;
  }
  if(!own(spec,k))throw Error('unknown_field');
  const s=spec[k], values=s.allowed_values;
  const list=s.type==='array'?v:[v];
  if(!Array.isArray(list)||list.length>Object.keys(values).length||list.some(x=>typeof x!=='string'||!own(values,x)))throw Error('invalid_'+k);
  if(list.length)out[k]=s.type==='array'?[...new Set(list)]:list[0];
 }
 if(!Object.keys(out).length)throw Error('empty_draft');
 return out;
}
async function readJson(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw Error('json_required');
 let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>8192)throw Error('body_too_large');chunks.push(chunk);}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function createApp({now=Date.now,ttl=TTL,maxDrafts=500,maxPerMinute=40}={}){
 const drafts=new Map();let windowStart=now(), count=0;
 const purge=()=>{for(const [k,v] of drafts)if(v.expiresAt<=now())drafts.delete(k);};
 const timer=setInterval(purge,15000);timer.unref();
 const server=createServer(async(req,res)=>{
  const origin=req.headers.origin;
  const permitted=!origin||origin===SITE||origin==='https://basalte-web.fr';
  const headers={'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin'};
  if(origin&&permitted)headers['Access-Control-Allow-Origin']=origin;
  const reply=(status,body)=>{res.writeHead(status,headers);res.end(JSON.stringify(body));};
  if(!permitted)return reply(403,{error:'origin_not_allowed'});
  if(req.method==='OPTIONS'){res.writeHead(204,{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();}
  if(req.method!=='POST')return reply(405,{error:'post_required'});
  if(!['/ai-connect/v2/prepare','/ai-connect/v2/redeem'].includes(req.url))return reply(404,{error:'not_found'});
  try{
   const body=await readJson(req);
   if(!body||typeof body!=='object'||Array.isArray(body))throw Error('invalid_request');
   purge();
   if(req.url.endsWith('/prepare')){
    if(body.consent!==true)return reply(400,{error:'explicit_consent_required'});
    if(now()-windowStart>=60000){windowStart=now();count=0;}
    if(count>=maxPerMinute||drafts.size>=maxDrafts)return reply(429,{error:'try_later'});
    count++;
    const draft=validate(body.draft);
    const token=randomBytes(32).toString('base64url'), expiresAt=now()+ttl;
    drafts.set(hash(token),{draft,expiresAt});
    return reply(201,{reviewUrl:SITE+'/devis.html#ai-connect-v2='+token,expiresAt:new Date(expiresAt).toISOString(),transmitted:false});
   }
   if(typeof body.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(body.token))return reply(400,{error:'invalid_token'});
   const id=hash(body.token), found=drafts.get(id);
   if(!found)return reply(410,{error:'expired_or_used'});
   drafts.delete(id);
   return reply(200,{draft:found.draft,transmitted:false});
  }catch(e){return reply(400,{error:'invalid_request'});}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;
 server.on('close',()=>clearInterval(timer));
 return server;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])createApp().listen(Number(process.env.PORT||8787),'127.0.0.1');
