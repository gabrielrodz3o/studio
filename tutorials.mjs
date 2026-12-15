// Curated product evidence. Never enable an unreviewed tutorial automatically.
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {teachingKey} from './content-policy.mjs';
const file=root=>join(root,'.studio-state/editorial/tutorials.json');
const fail=m=>Object.assign(Error(m),{status:422});
export async function loadTutorials(root){try{return JSON.parse(await readFile(file(root),'utf8'))}catch(e){if(e.code==='ENOENT')return {version:1,enabled:false,topics:[]};throw e}}
export function validateTutorials(config,assets){
 if(config.version!==1||typeof config.enabled!=='boolean'||typeof config.daily_enabled!=='boolean'||!Array.isArray(config.topics)||config.topics.length>100)throw fail('Catálogo de tutoriales inválido');
 const ids=new Set();
 for(const t of config.topics){
  if(!/^tutorial-[a-z0-9-]+$/.test(t.id)||ids.has(t.id)||t.brand_id!=='comandpos'||!['POS','Inventario','Ventas','Contabilidad','Nomina'].includes(t.module))throw fail('Tema o marca de tutorial inválido');ids.add(t.id);
  if(!t.reviewed_at||!Number.isFinite(Date.parse(t.reviewed_at))||!t.reviewed_by||t.privacy_review!=='passed')throw fail('El tutorial necesita revisión visual y de privacidad');
  for(const k of ['title','hook','hook_voice','takeaway'])if(typeof t[k]!=='string'||!t[k].trim()||t[k].length>240)throw fail('Falta el guion revisado del tutorial');
  if(!Array.isArray(t.shots)||t.shots.length<2||t.shots.length>4)throw fail('Selecciona de dos a cuatro fragmentos');
  for(const s of t.shots){
   const a=assets.find(a=>a.id===s.resource_id&&a.brand_id===t.brand_id&&a.type==='video');
   if(!a||a.hash!==s.clip_sha256||a.expires_at&&Date.parse(a.expires_at)<=Date.now())throw fail('Fragmento ausente, modificado o vencido');
   if(!Number.isFinite(s.duration)||s.duration<2||s.duration>15||Math.abs(a.duration-s.duration)>.1)throw fail('Duración de fragmento inválida');
   if(!/^[a-f0-9]{64}$/.test(s.source_sha256)||typeof s.source!=='string'||!s.source.startsWith(t.module+'/')||s.source.includes('..'))throw fail('Procedencia del tutorial inválida');
   if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<0||s.end<=s.start||Math.abs(s.end-s.start-s.duration)>.1)throw fail('Intervalo del tutorial inválido');
   if(!Number.isInteger(s.source_width)||!Number.isInteger(s.source_height)||s.source_width<1||s.source_height<1)throw fail('Dimensiones del original inválidas');
   if(!Array.isArray(s.crop)||s.crop.length!==4||s.crop.some(x=>!Number.isInteger(x)||x<0)||!s.crop[2]||!s.crop[3]||s.crop[0]+s.crop[2]>s.source_width||s.crop[1]+s.crop[3]>s.source_height)throw fail('Recorte del tutorial inválido');
   for(const rect of [...(s.panels||[]),...(s.redactions||[])])if(!Array.isArray(rect)||rect.length!==4||rect.some(x=>!Number.isInteger(x)||x<0)||!rect[2]||!rect[3])throw fail('Panel o máscara inválidos');
   for(const rect of s.panels||[])if(rect[0]+rect[2]>s.source_width||rect[1]+rect[3]>s.source_height)throw fail('Panel fuera del original');
   for(const k of ['title','voice','claim'])if(typeof s[k]!=='string'||!s[k].trim()||s[k].length>240)throw fail('Cada fragmento necesita acción y narración revisadas');
  }
 }
 return config;
}
export async function saveTutorials(root,config,assets,actor){validateTutorials(config,assets);const value={...structuredClone(config),updated_at:new Date().toISOString(),updated_by:actor};await mkdir(join(root,'.studio-state/editorial'),{recursive:true});const tmp=file(root)+'.'+randomUUID();await writeFile(tmp,JSON.stringify(value,null,2),{mode:0o600});await rename(tmp,file(root));return value}
export function chooseTutorial(config,day,history=[]){
 if(!config.enabled||!config.daily_enabled)return null;
 const recent=history.filter(h=>h.date<=day&&!h.story&&(!h.brand_id||h.brand_id==='comandpos')).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const eligible=config.topics.filter(t=>!recent.some(h=>(h.topic===t.id||h.asset==='tutorial:'+t.id)&&(Date.parse(day)-Date.parse(h.date))/86400000<7));
 const priorModule=recent.find(h=>String(h.asset||'').startsWith('tutorial:'))?.system_name;
 eligible.sort((a,b)=>(a.module===priorModule)-(b.module===priorModule)||recent.filter(h=>h.topic===a.id).length-recent.filter(h=>h.topic===b.id).length);
 const t=eligible[0];if(!t)return null;
 const points=t.shots.map(s=>s.claim);
 return {version:4,brand_id:t.brand_id,date:day,topic:t.id,tutorial_id:t.id,asset:'tutorial:'+t.id,system_id:'tutorial-'+t.module,system_name:t.module,type:'product_demo',title:t.title,body:t.hook,points,teaching_key:teachingKey(points),cta:'Conoce ComandPOS',commercial:true,source:t.shots.map(s=>s.source+' ['+s.start+'–'+s.end+' s]').join('; '),repeat:false};
}
export async function tutorialVideo(plan,root,{style='tutorial',brandId='comandpos'}={}){
 const config=await loadTutorials(root),marketing=JSON.parse(await readFile(join(root,'.studio-state/marketing/state.json'),'utf8'));
 const t=config.topics.find(t=>t.id===plan.tutorial_id&&t.brand_id===brandId);if(!config.enabled||!t)throw fail('Tutorial no habilitado para esta marca');
 validateTutorials({...config,topics:[t]},marketing.assets);
 const family=style==='historia'?'paper':'editorial',claims=t.shots.map((s,i)=>({id:'tutorial-'+i,text:s.claim,source:s.source+' ['+s.start+'–'+s.end+' s]',source_sha256:s.source_sha256}));
 const scene=(title,voice,role)=>({tipo:'media',family,layout:'steps',role,dur:4,titulo:title,texto:'',voz:voice,voz_inicio:.15,cta:'Demostración del sistema'});
 const script={nombre:t.id,brand_id:t.brand_id,formato:style,perfil_voz:'n8n',voz:true,subtitulos:true,cover_time:1,editorial:plan,evidence_claims:claims,tutorial_evidence:{id:t.id,reviewed_at:t.reviewed_at,reviewed_by:t.reviewed_by,shots:structuredClone(t.shots)},escenas:[
 {...scene(t.hook,t.hook_voice,'hook'),layout:'question',texto:'',resource_id:t.shots[0].resource_id,media_kind:'video',fit:'contain',clip_start:0,clip_duration:2,clip_sync:true},
 ...t.shots.map((s,i)=>({...scene(s.title,s.voice,'explanation'),dur:s.duration,step:i+1,steps:t.shots.length,resource_id:s.resource_id,media_kind:'video',fit:'contain',clip_start:0,clip_duration:s.duration,clip_sync:true,tutorial_shot:true,claim_ids:[claims[i].id],texto:''})),
 {tipo:'cierre',rol:'cierre',dur:4,voz:t.takeaway,voz_inicio:.15,cta:'Conoce ComandPOS',whatsapp:'+1 849 540 6093',web:'comandpos.com'}]};
 return script;
}
