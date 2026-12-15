import {feedCases} from './business-feed.mjs';
import {cases,businessStart} from './business-program.mjs';
import {PROGRAM_START,programCalendar,programPolicy,programCatalog,selectProgram,programScript} from './content-program.mjs';
import {Automation,dayInRD,calendar} from './automation.mjs';
import {selectScenario,scenarioStoryboard,scenarios} from './software-editorial.mjs';
import {createHash} from 'node:crypto';
export function softwareCalendar(day){
 if(day>=PROGRAM_START)return programCalendar(day,'gcode');
 calendar(day);if(![1,3,5].includes(new Date(day+'T12:00:00Z').getUTCDay()))return [];
 const at=new Date(day+'T10:30:00-04:00').toISOString();return [{id:'gcode-software:'+day,date:day,key:'video',kind:'video',series_id:'gcode-software',production_at:new Date(day+'T06:30:00-04:00').toISOString(),deadline:at,request_key:'gcode-software:'+day,targets:['instagram','facebook','tiktok'].map(channel=>({channel,at}))}];
}
export class SoftwareAutomation extends Automation{
 constructor(root,{marketing,store,versions,clock,prepareVisual}={}){
  super(root,{marketing,store,clock,namespace:'software-automation',brandId:'gcode',calendarPlan:softwareCalendar});
  this.versions=versions;
  this.editorial={holidays:async()=>({days:[]}),plan:async(slot,history)=>{if(slot.date>=PROGRAM_START)return selectProgram(slot,history,'gcode',marketing.data);const s=selectScenario(history,slot.id);return {...s,scenario_id:s.id,script:scenarioStoryboard(s,slot.date,marketing.brand('gcode'))}}};
  this.produce=async(input,key)=>{
   const kind=input.editorial.studio_v2?(input.kind||(input.editorial.story?'historia_social':'imagen')):'video';
   let script=input.editorial.studio_v2?programScript(input.editorial,kind,key,marketing.brand('gcode')):input.editorial.script;if(kind!=='video'&&prepareVisual&&input.editorial.visual!=='diagram')script=await prepareVisual(script,key);await versions.save(kind,script,'software-automation');
   return store.create({brand_id:'gcode',campaign_id:input.campaign_id,kind,script,concept_id:input.editorial.scenario_id,creative_id:createHash('sha256').update(key).digest('hex'),caption:script.caption,...(kind==='video'?{voice:true,subtitles:true,allow_paid_voice:true,aspect:'vertical',max_budget_usd:2}:{})},key,'software-automation');
  };
 }
 async init(){await super.init();if(this.data.config.brand_id!=='gcode')throw Error('Marca incorrecta en la serie de software');return this}
 snapshot(){const result=super.snapshot();return {...result,attention:result.slots.filter(s=>['needs_attention','delivery_attention','missed','missed_approval'].includes(s.status)).map(s=>({id:s.id,status:s.status,message:s.error||s.notice||'Requiere revisión'})),series_id:'gcode-software',program:programPolicy,catalog:(dayInRD(this.clock())>=businessStart?[...cases,...feedCases].map(c=>({id:c.key,topic:c.category,title:c.question||c.title})):dayInRD(this.clock())>=PROGRAM_START?programCatalog.filter(p=>p.brand==='gcode'):scenarios).map(({id,topic,title})=>({id,topic,title})),schedule:{weekdays:dayInRD(this.clock())>=PROGRAM_START?[1,2,3,5,6]:[1,3,5],production_time:'06:30',publish_time:'10:30',timezone:'America/Santo_Domingo'}}}
 async cycle(generate){
  // A job can outlive a lost response, including an episode prepared before its date.
  for(const slot of this.data.slots){if(slot.job_id)continue;const hash=createHash('sha256').update(slot.request_key).digest('hex');const job=this.store.list().find(j=>j.creative_id===hash&&j.brand_id==='gcode'&&j.campaign_id===this.data.config.campaign_id&&j.kind===slot.kind);if(job){slot.job_id=job.id;slot.status='adopted';await this.save();await this.prepare(slot)}}
  return super.cycle(generate);
 }
 prepareNext(actor,{key}={}){return this.exclusive(async()=>{
  if(key!=null&&!['feed','video','story-13','story-18'].includes(key))throw Error('Horario inválido');
  const now=new Date(this.clock()),cfg=this.data.config;
  if(!cfg.enabled||this.marketing.data.campaigns.find(c=>c.id===cfg.campaign_id)?.status!=='active')throw Error('Activa la serie y su campaña');
  const today=dayInRD(now),plan=Array.from({length:8},(_,i)=>softwareCalendar(new Date(Date.parse(today+'T12:00:00Z')+i*86400000).toISOString().slice(0,10))).flat().find(p=>p.date>=cfg.start_date&&p.deadline>now.toISOString()&&(!key||p.key===key));
  if(!plan)throw Error('No hay fecha de producción en los próximos siete días');
  let slot=this.data.slots.find(s=>s.id===plan.id);
  if(slot?.job_id)return {id:slot.id,job_id:slot.job_id,reused:true};
  if(slot&&slot.status!=='pending')throw Error('La solicitud ya existe; revisa su estado antes de repetirla');
  if(!slot){slot={...plan,status:'pending',prepared_early_by:actor};this.data.slots.push(slot)}
  slot.status='requesting';await this.save();
  try{slot.editorial=await this.editorial.plan(slot,this.data.slots);await this.save();const result=await this.produce({editorial:slot.editorial,kind:slot.kind,campaign_id:cfg.campaign_id},slot.request_key);slot.job_id=result.job.id;slot.status='producing';await this.save();await this.prepare(slot);return {id:slot.id,job_id:slot.job_id,reused:false}}catch(e){slot.status=e.code==='WAITING_RESOURCE'?'waiting_resources':'needs_attention';slot.error=e.message;await this.save();throw e}
 })}
 requestVideoNow(){throw Error('Esta serie conserva su horario; crea un ejemplo manual para revisar')}
 configure(d,actor){if(d.daily_video_schedule)throw Error('El calendario coordinado conserva las 10:30 y las historias de 13:00 y 18:00');return super.configure(d,actor)}
 async authorizeAutomatic(slot,piece,job){if(!slot.id.startsWith('gcode-software:')||!slot.editorial?.scenario_id)throw Error('Pieza fuera de la serie de software');return super.authorizeAutomatic(slot,piece,job)}
}
