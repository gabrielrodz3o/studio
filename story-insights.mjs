import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

// Poll active stories on existing calendar ticks. Never delay or retry publication.
export function storyInsights(marketing,state,request=fetch,clock=Date.now){
 const checked=new Map();
 let busy=false;
 return async function collect(){
  if(busy)return;
  busy=true;
  try{
   const now=clock(),hour=3600000;
   for(const [id,at] of checked)if(now-at>=24*hour)checked.delete(id);
   const stories=marketing.data.deliveries.filter(d=>{
    if(d.brand_id!=='gcode'||d.status!=='published'||d.channel!=='instagram'||!/^\d+$/.test(d.post_id))return false;
    const age=now-Date.parse(d.published_at||d.confirmed_at);
    return age>=hour/4&&age<24*hour&&(!checked.has(d.id)||now-checked.get(d.id)>=(age>=23*hour?hour/3:2*hour))&&
     marketing.data.pieces.some(p=>p.id===d.piece_id&&p.kind==='historia_social');
   });
   if(!stories.length)return;
   const token=JSON.parse(await readFile(join(state,'ads','credentials.json'),'utf8')).STUDIO_META_ADS_TOKEN;
   if(!token)return;
   for(const d of stories){
    checked.set(d.id,now);
    const row={delivery_id:d.id,source:'Instagram Stories API'};
    const res=await request('https://graph.facebook.com/v24.0/'+d.post_id+'/insights?metric=reach,views,replies',{
     headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(12000),redirect:'error'
    });
    const result=await res.json();
    if(!res.ok){
     console.warn('Instagram stories',d.id,res.status,result.error?.code, /not enough viewers/i.test(result.error?.message||'')?'audiencia insuficiente':'consulta pendiente');
     continue;
    }
    for(const entry of result.data||[]){
     const v=entry.values?.[0]?.value??entry.total_value?.value;
     if(['reach','views','replies'].includes(entry.name)&&Number.isSafeInteger(v)&&v>=0)row[entry.name]=v;
    }
    if(row.reach!=null||row.views!=null||row.replies!=null)await marketing.addMetrics(row,'studio-story-insights');
   }
  }finally{busy=false}
 };
}
