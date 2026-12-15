import {readFile,writeFile,rename} from 'node:fs/promises';
import {insights} from './direction-insights.mjs';
import {randomUUID} from 'node:crypto';
const fields=['contacts','qualified','meetings','upcoming','quotes','sales','dop','usd','overdue','priority','pos','web','software','other'];
export async function commercial(dir,d){
 const at=Date.parse(d.at);
 if(!Number.isFinite(at)||Math.abs(Date.now()-at)>600000||fields.some(k=>!Number.isSafeInteger(d[k])||d[k]<0))throw Object.assign(Error('Resumen inválido'),{status:400});
 const temp=dir+'/commercial-'+randomUUID();
 await writeFile(temp,JSON.stringify({at:new Date(at).toISOString(),...Object.fromEntries(fields.map(k=>[k,d[k]]))}),{mode:0o600});
 await rename(temp,dir+'/commercial.json');return {ok:true}
}
async function read(path){try{return JSON.parse(await readFile(path,'utf8'))}catch{return null}}
const day=t=>new Date(t-14400000).toISOString().slice(0,10);
function sum(rows,k){let a=rows.map(r=>r[k]).filter(Number.isFinite);return a.length?a.reduce((v,n)=>v+n,0):null}
export async function executive(data,programs,dir,ads,now=Date.now()){
 const start=day(now-29*86400000),end=day(now),within=s=>s>=start&&s<=end;
 const crm=await read(dir+'/commercial.json'),budget=await read(dir+'/budget.json');
 const posts=data.deliveries.filter(d=>{let t=Date.parse(d.published_at||d.confirmed_at||d.scheduled_at||d.at);return Number.isFinite(t)&&within(day(t))});
 const pub=posts.filter(d=>d.status==='published'),metrics=new Map(pub.map(d=>[d.id,{}]));
 for(const m of [...data.metrics].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))){
 const row=metrics.get(m.delivery_id);if(row)for(const k of ['reach','views','crm_sales','crm_meetings','crm_qualified','saves','shares'])if(Number.isFinite(m[k]))row[k]=m[k]}
 const channels=[...new Set(posts.map(d=>d.channel))].map(channel=>{
 const rows=posts.filter(d=>d.channel===channel),m=rows.map(r=>metrics.get(r.id)).filter(Boolean);
 const last=status=>rows.filter(d=>d.status===status).map(d=>d.published_at||d.confirmed_at||d.at).filter(Boolean).sort().at(-1)??null;
 return {channel,lastPublished:last('published'),lastFailed:last('failed'),views:sum(m,'views'),viewCount:m.filter(r=>Number.isFinite(r.views)).length,published:m.length,failed:rows.filter(r=>r.status==='failed').length,uncertain:rows.filter(r=>r.status==='uncertain').length,reach:sum(m,'reach'),coverage:m.filter(r=>Number.isFinite(r.reach)).length,sales:sum(m,'crm_sales'),meetings:sum(m,'crm_meetings'),qualified:sum(m,'crm_qualified')}});
 const slots=programs.flatMap(p=>p.slots||[]).filter(s=>within(s.date));
 const pieces=new Map((data.pieces||[]).map(p=>[p.id,p]));
 const pending=posts.filter(d=>d.status==='uncertain').map(d=>({
   at:d.scheduled_at||d.at,channel:d.channel,kind:pieces.get(d.piece_id)?.kind||'—',
   title:String(pieces.get(d.piece_id)?.title||'Sin título').slice(0,100)
 })).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const agenda=slots.filter(s=>s.date===end&&s.deadline).map(s=>({
   deadline:s.deadline,kind:s.kind,status:s.status,
   urgent:!['published','cancelled','skipped'].includes(s.status)&&Date.parse(s.deadline)-now<=3600000
 })).sort((a,b)=>Date.parse(a.deadline)-Date.parse(b.deadline));
 const tests=[];
 for(const arm of ['A','B'])for(const channel of channels.map(c=>c.channel)){
 const selected=new Set(slots.filter(s=>s.job_id&&s.editorial?.art?.experiment===arm).map(s=>s.job_id));
 const m=pub.filter(d=>selected.has(d.job_id)&&d.channel===channel).map(d=>metrics.get(d.id)).filter(r=>r.reach>0&&Number.isFinite(r.saves)&&Number.isFinite(r.shares));
 tests.push({arm,channel,n:m.length,rate:m.length>=3&&sum(m,'reach')>=100?100*(sum(m,'saves')+sum(m,'shares'))/sum(m,'reach'):null})}
 const count=v=>/^\d+$/.test(String(v))&&Number.isSafeInteger(Number(v))?Number(v):null;
 const spend=new Map();
 for(const r of [...ads||[]].sort((a,b)=>Date.parse(a.fetched_at)-Date.parse(b.fetched_at)))if(r.level==='ad'&&r.since===r.until&&within(r.since)&&(typeof r.values?.spend==='number'||/^\d+(?:\.\d+)?$/.test(r.values?.spend))&&Number.isFinite(+r.values.spend))spend.set([r.platform,r.account_id,r.ad_id,r.since,r.currency].join('|'),{currency:r.currency,day:r.since,spend:+r.values.spend,campaign:r.campaign_id,platform:r.platform,account:r.account_id,clicks:count(r.values.clicks),impressions:count(r.values.impressions)});
 const ad=[...spend.values()],entries=budget?.entries?.filter(e=>within(e.day))||[];
 const groups=new Map();
 for(const row of ad){
   const key=JSON.stringify([row.platform,row.account,row.campaign,row.currency]);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
 }
 const campaigns=[...groups.values()].map(rows=>{
   const first=rows[0],complete=k=>rows.every(x=>Number.isFinite(x[k]))?sum(rows,k):null;
   const cost=sum(rows,'spend'),clicks=complete('clicks'),impressions=complete('impressions');
   return {platform:first.platform,ref:first.campaign?String(first.campaign).slice(-6):'Sin campaña',
     currency:first.currency,cost,clicks,impressions,cpc:clicks>0?cost/clicks:null,
     ctr:impressions>0&&clicks!==null?100*clicks/impressions:null,last:rows.map(x=>x.day).sort().at(-1)};
 });
 return {direction:insights(data,now),start,end,channels,tests,crm,agenda,pending,campaigns,stale:!crm||now-Date.parse(crm.at)>8*3600000,slots:slots.reduce((a,s)=>({...a,[s.status]:(a[s.status]||0)+1}),{}),cost:sum(entries,'actual_usd'),unknown:entries.filter(e=>e.state==='completed'&&!Number.isFinite(e.actual_usd)).length,ad:[...new Set(ad.map(a=>a.currency))].map(currency=>{const group=ad.filter(a=>a.currency===currency);return {currency,total:sum(group,'spend'),last:group.map(a=>a.day).sort().at(-1),campaigns:new Set(group.map(a=>a.campaign)).size}})}
}
