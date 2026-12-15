import {sendLinkedIn} from './linkedin-send.mjs'
import {connection} from './linkedin-buffer.mjs'
import {LinkedIn,demo} from './linkedin.mjs'
import {artwork,exportFiles} from './linkedin-export.mjs'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
export function linkedinRoutes(root,weekly){
 const checkBuffer=connection()
 const writes=process.env.STUDIO_LINKEDIN_WRITES==='1'
 let db,busy=false
 return async function handle({req,res,url,body,json,actor,access}){
  db??=new LinkedIn(root)
  const path=url.pathname.slice('/api/linkedin'.length),q=url.searchParams
  if(req.method==='POST'&&path==='/verify'){
   access.sameOrigin(req);access.require(req,['admin'])
   return json(200,await checkBuffer(true)??{connected:false,status:'Sin clave de LinkedIn en Studio'})
  }
  if(req.method==='POST'&&!path){
   access.sameOrigin(req);access.require(req,['admin','editor'])
   const input=await body(req)
   if(['publishNow','scheduleRemote','syncRemote'].includes(input.action)){
    access.require(req,['admin'])
    if(!writes)return json(403,{error:'El envío por Buffer no está habilitado'})
    const key=readFileSync('/run/secrets/studio-linkedin','utf8').trim()
    return json(200,await sendLinkedIn(db,root,input,actor,{key}))
   }
   if(['review','approve','queue'].includes(input.action)){
    const row=db.state.rows.find(x=>x.id===input.id)
    if(row&&['pdf','video','imagen'].includes(row.format))for(let i=0;i<(row.format==='pdf'?row.lines.length:1);i++)artwork(root,row,i)
   }
   const result=db.change(input,actor)
   return json(200,result)
  }
  if(req.method!=='GET')return json(405,{error:'Método no admitido'})
  if(!path){
   const file=join(root,'.studio-state/linkedin/buffer.json')
   const check=await checkBuffer()??(existsSync(file)?JSON.parse(readFileSync(file)):{})
   return json(200,{...db.snapshot(weekly()),role:actor.role,writes:writes&&check.connected===true&&!check.queuePaused,connected:check.connected===true,buffer:{checked:check.checked,status:check.status||'Sin verificar'}})
  }
  const send=(mime,b,filename)=>{
   res.writeHead(200,{'Content-Type':mime,'Cache-Control':'private, no-store','Content-Security-Policy':"default-src 'none'",...(filename?{'Content-Disposition':'attachment; filename="'+filename+'"'}:{})})
   return res.end(b)
  }
  if(path==='/demo'){
   const row=db.state.rows.find(r=>r.id===q.get('id'))
   const day=row&&demo(row)
   if(!day)return json(404,{error:'Simulación no disponible'})
   return send('video/mp4',readFileSync(join(root,'linkedin-media',day+'.mp4')))
  }
  if(path==='/art'){
   const x=db.state.rows.find(r=>r.id===q.get('id')),n=Number(q.get('n')||0)
   if(!x||!Number.isInteger(n)||n<0||!x.lines[n])return json(404,{error:'Recurso no disponible'})
   return send('image/svg+xml',artwork(root,x,n))
  }
  const ext=path.slice(1),types={zip:'application/zip',csv:'text/csv; charset=utf-8',json:'application/json',ics:'text/calendar; charset=utf-8'}
  const month=q.get('month')||'2027'
  if(!Object.hasOwn(types,ext)||!/^2027(?:-(?:0[1-9]|1[012]))?$/.test(month))return json(404,{error:'Exportación inválida'})
  if(busy)return json(429,{error:'Espera a que termine la exportación'})
  busy=true
  try{
   const data=db.snapshot().rows.filter(x=>x.rd.startsWith(month))
   return send(types[ext],await exportFiles(root,data,ext),'LinkedIn-GCODE-'+month+'.'+ext)
  }finally{busy=false}
 }
}
