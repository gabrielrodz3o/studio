import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const median=a=>{a.sort((a,b)=>a-b);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2}
export function insights(data,now=Date.now()){
 const pieces=new Map((data.pieces||[]).map(p=>[p.id,p])), views=new Map(), groups=new Map()
 for(const m of data.metrics||[]){
   const at=Date.parse(m.at)
   if(Number.isFinite(at)&&at<=now&&Number.isFinite(m.views)&&m.views>=0&&at>=(views.get(m.delivery_id)?.at??0))
     views.set(m.delivery_id,{at,n:m.views})
 }
 for(const d of data.deliveries||[]){
   const p=pieces.get(d.piece_id), at=Date.parse(d.published_at||d.confirmed_at||d.at)
   if(!p||d.status!=='published'||!(at>=now-30*86400000&&at<=now))continue
   const brand=d.brand_id||p.brand_id||'sin marca',kind=p.kind||'otro',channel=d.channel
   const key=JSON.stringify([brand,channel,kind])
   if(!groups.has(key))groups.set(key,{brand,channel,kind,all:0,eligible:0,windows:new Map(),titles:new Map()})
   const g=groups.get(key);g.all++
   const title=norm(p.title)
   if(title.length>=12)g.titles.set(title,(g.titles.get(title)||0)+1)
   if(now-at<48*3600000)continue
   g.eligible++
   const v=views.get(d.id)
   if(!v||v.at<at)continue
   const hour=new Date(at-14400000).getUTCHours()
   const band=hour<6?'00–06':hour<12?'06–12':hour<18?'12–18':'18–24'
   if(!g.windows.has(band))g.windows.set(band,[])
   g.windows.get(band).push(v.n)
 }
 return [...groups.values()].map(g=>{
   const bands=[...g.windows].map(([time,a])=>({time,n:a.length,median:median(a)}))
   const valid=bands.filter(b=>b.n>=3).sort((a,b)=>b.median-a.median), measured=bands.reduce((n,b)=>n+b.n,0)
   const best=measured>=g.eligible*.6&&valid.length>=2&&valid[0].median>valid[1].median?valid[0]:null
   const repeats=[...g.titles.values()].reduce((n,k)=>n+k-1,0)
   return {brand:g.brand,channel:g.channel,kind:g.kind,repeats,eligible:g.eligible,measured,bands,best}
 })
}
export async function creativeGuide(root,brand,kind){
 const base='Abre con una situación concreta de trabajo. Muestra una decisión, su consecuencia y una comprobación observable. Cierra con una sola acción. Evita encabezados vacíos y pasos numerados sin explicación.'
 try{
  const data=JSON.parse(await readFile(join(root,'.studio-state','marketing','state.json'),'utf8'))
  const rows=insights(data).filter(x=>x.brand===brand&&x.kind===kind)
  if(rows.some(x=>x.repeats>0))return base+' Se repitieron títulos en este formato. Cambia el punto de vista y plantea una pregunta específica del usuario final. No menciones métricas internas.'
 }catch{}
 return base
}
