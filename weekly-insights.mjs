import {feedCases} from './business-feed.mjs';
import {season} from './seasonal.mjs';
const DAY=86400000;
export function reporting(m,calendars,now=Date.now()){
 const local=new Date(now-14400000),today=local.toISOString().slice(0,10);
 const start=Date.parse(today+'T04:00Z')-((local.getUTCDay()+6)%7)*DAY;
 const rows=new Map(),pieces=new Map(m.pieces.map(p=>[p.id,p])),alerts=[];
 const stamp=d=>Date.parse(d.published_at||d.confirmed_at);
 for(const d of m.deliveries){
  const at=Date.parse(d.scheduled_at||d.at);
  if(['failed','uncertain','blocked'].includes(d.status)&&at>now-14*DAY&&!m.deliveries.some(x=>x.piece_id===d.piece_id&&x.status==='published'))alerts.push({date:(d.scheduled_at||d.at).slice(0,10),title:pieces.get(d.piece_id)?.title||d.channel,reason:d.status==='uncertain'?d.channel+' · comprobar antes de reenviar':d.channel+' · entrega detenida'});
  if((d.status==='scheduled'||d.status==='claimed')&&at<now-25*60000&&at>now-3*DAY)alerts.push({date:today,title:d.channel,reason:'Entrega demorada. Verificar proveedor.'});
  if(d.status==='published'&&stamp(d)>=start-7*DAY)rows.set(d.id,{d,measured:false});
 }
 for(const c of calendars){
  if(c.config?.enabled&&now-Date.parse(c.last_tick)>15*60000)alerts.push({date:today,title:c.config.brand_id,reason:'Calendario sin revisión en 15 minutos'});
  for(const s of c.slots){
   if(s.date<new Date(now-7*DAY).toISOString().slice(0,10))continue;
   const pending=['waiting_resources','awaiting_approval','producing'].includes(s.status)&&Date.parse(s.deadline)-now<45*60000;
   if(!pending&&!['needs_attention','delivery_attention','missed','missed_approval','visual_review','replacement_attention'].includes(s.status))continue;
   alerts.push({date:s.date,title:s.editorial?.title||s.key,reason:s.status==='delivery_attention'?(s.error||'Revisar entrega'):pending?'Menos de 45 minutos para publicar':s.status==='missed_approval'?'Venció la aprobación':/audio|voz/i.test(s.error||'')?'Revisar locución':'Revisar producción'});
  }
 }
 for(const x of m.metrics.filter(a=>rows.has(a.delivery_id)).sort((a,b)=>a.at.localeCompare(b.at))){
  const r=rows.get(x.delivery_id);Object.assign(r,x);
  if(['reach','views','likes','comments','shares','saves'].some(k=>x[k]!=null))r.measured=true;
 }
 const weeks=[start,start-7*DAY].map(from=>{
  const items=[...rows.values()].filter(r=>stamp(r.d)>=from&&stamp(r.d)<from+7*DAY);
  const byChannel=['instagram','facebook','tiktok'].map(channel=>{
   const set=items.filter(r=>r.d.channel===channel),total=key=>set.some(r=>r[key]!=null)?set.reduce((n,r)=>n+(r[key]||0),0):null;
   return {channel,count:set.length,measured:set.filter(r=>r.measured).length,views:total('views'),reach:total('reach'),replies:total('replies'),wa:total('crm_whatsapp'),ig:total('crm_instagram'),qualified:total('crm_qualified'),meetings:total('crm_meetings'),proposals:total('crm_proposals'),sales:total('crm_sales')};
  });
  const best=items.filter(r=>r.reach>=20&&r.saves!=null&&r.shares!=null).sort((a,b)=>(b.saves+b.shares)/b.reach-(a.saves+a.shares)/a.reach)[0];
  const recommendation=best&&best.saves+best.shares>0?'Prueba otro ángulo de «'+(pieces.get(best.d.piece_id)?.title||'la pieza más compartida')+'» y compara guardados y compartidos por alcance.':'Aún no hay señal suficiente. Compara dos ejemplos del mismo formato y registra las consultas recibidas.';
  return {from:new Date(from).toISOString().slice(0,10),byChannel,recommendation};
 });
 const week=Math.floor(start/(7*DAY));
 const drafts=[0,1].map(i=>{
  const c=feedCases[(week*2+i)%feedCases.length];
  return [c.title,c.problem,'Prueba estos tres pasos con tu equipo.',...c.steps.map(([,v],n)=>(n+1)+'. '+v),c.service,'¿Qué parte de este proceso revisarías primero en tu empresa?','#GCODE #SoftwareEmpresarial #RepúblicaDominicana'].join('\n\n').replace(/GCode/g,'GCODE');
 });
 const events=Array.from({length:45},(_,i)=>new Date(Date.parse(today)+i*DAY).toISOString().slice(0,10)).filter(d=>season(d)).map(d=>({date:d,name:season(d)[0],idea:season(d)[1]}));
 return {weeks,alerts:alerts.sort((a,b)=>b.date.localeCompare(a.date)),drafts,events,today};
}
