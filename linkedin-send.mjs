import {channelId,verifyBuffer} from './linkedin-buffer.mjs'
import {digest,demo,page} from './linkedin.mjs'
import {artwork,document} from './linkedin-export.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'

const ensure=(ok,msg)=>{if(!ok)throw Error(msg)}
const enc=s=>Buffer.from(s).toString('base64')
const fields='id status channelId channelService dueAt externalLink sentAt'
const validPost=p=>p?.id&&p.channelId===channelId&&p.channelService==='linkedin'
function receipt(p){
 const status=String(p.status).toLowerCase()
 return {remoteId:p.id,provider:'Buffer',remoteStatus:status,remoteDueAt:p.dueAt,sentAt:p.sentAt,
  remoteLink:/^https:\/\/(www\.)?linkedin\.com\//.test(p.externalLink||'')?p.externalLink:null,
  status:status==='sent'&&p.sentAt?'publicado':status==='scheduled'?'programado en Buffer':status==='error'?'error en Buffer':'pendiente de verificación'}
}
async function asset(root,x){
 if(['texto','enlace'].includes(x.format))return null
 if(x.format==='imagen')return ['image','png',await sharp(Buffer.from(artwork(root,x))).png().toBuffer()]
 if(x.format==='video'&&demo(x))return ['video','mp4',readFileSync(join(root,'linkedin-media',demo(x)+'.mp4'))]
 if(x.format==='pdf'){
  const images=[]
  for(let i=0;i<x.lines.length;i++)images.push(await sharp(Buffer.from(artwork(root,x,i))).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer())
  return ['document','pdf',document(images)]
 }
 throw Error('Falta el recurso final aprobado')
}
export async function sendLinkedIn(db,root,input,actor,{key,request=fetch,now=()=>Date.now()}={}){
 ensure(actor.role==='admin'&&key,'Solo el administrador con Buffer habilitado puede enviar')
 const {id,version,action}=input
 const x=db.state.rows.find(r=>r.id===id)
 ensure(x&&x.version===version&&x.page===page&&x.brand==='GCODE'&&x.channel==='linkedin','Revisa la página y versión')
 const headers={Authorization:'Bearer '+key}
 async function gql(query,variables){
  const r=await request('https://api.buffer.com',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({query,variables}),redirect:'error',signal:AbortSignal.timeout(30000)})
  ensure(r.ok,'Respuesta de Buffer no confirmada')
  const j=await r.json()
  ensure(!j.errors?.length&&j.data,'Verifica el resultado en Buffer')
  return j.data
 }
 if(action==='syncRemote'){
  ensure(x.remoteId,'Falta el identificador remoto')
  const {post}=await gql('query($input:PostInput!){post(input:$input){'+fields+'}}',{input:{id:x.remoteId}})
  ensure(validPost(post)&&post.id===x.remoteId,'La respuesta no corresponde al canal')
  return db.remote(x,receipt(post),actor)
 }
 ensure(['publishNow','scheduleRemote'].includes(action)&&input.confirm===true,'Confirma la operación')
 ensure(!db.state.paused&&['aprobado','en cola local'].includes(x.status)&&!x.remoteId&&!x.attempt,'Activa la cola y comprueba el estado')
 ensure(x.approval?.hash===digest(x)&&input.hash===x.approval.hash,'La aprobación no coincide')
 const scheduled=action==='scheduleRemote'
 if(scheduled)ensure(Date.parse(x.utc)>now()+60000,'Elige una fecha futura')
 const attempt={action,hash:digest(x),at:new Date(now()).toISOString()}
 const prior=x.status
 db.remote(x,{attempt,status:'verificando envío'},actor)
 let dispatched=false
 try{
  const result=await verifyBuffer(key,request)
  ensure(result.connected&&!result.queuePaused&&result.organizationId,'Revisa la conexión o la pausa de Buffer')
  const media=await asset(root,x)
  const body={text:x.text,channelId,schedulingType:'automatic',mode:scheduled?'customScheduled':'shareNow',...(scheduled?{dueAt:x.utc}:{})}
  ensure(!db.state.paused,'Cola en pausa')
  if(media){
   const [kind,ext,bytes]=media
   const upload=await request('https://uploads.buffer.com/uploads',{method:'POST',headers:{...headers,'Content-Type':'application/offset+octet-stream','Tus-Resumable':'1.0.0','Upload-Length':String(bytes.length),'Upload-Metadata':'filename '+enc(id+'.'+ext)+',organizationId '+enc(result.organizationId)},body:bytes,redirect:'error',signal:AbortSignal.timeout(90000)})
   ensure(upload.status===201,'Carga de archivo rechazada')
   const file=await upload.json()
   ensure(file.status==='ready'&&file.id&&file.type===kind,'Archivo no disponible en Buffer')
   body.assets=[{[kind]:{id:file.id,...(kind==='document'?{title:x.title}:{})}}]
  }
  ensure(!db.state.paused&&(!scheduled||Date.parse(x.utc)>now()),'Revisa la fecha y la pausa de la cola')
  dispatched=true
  const {createPost}=await gql('mutation($input:CreatePostInput!){createPost(input:$input){... on PostActionSuccess{post{'+fields+'}} ... on MutationError{message}}}',{input:body})
  ensure(validPost(createPost?.post),'Sin confirmación')
  return db.remote(x,receipt(createPost.post),actor)
 }catch{
  if(dispatched)return db.remote(x,{status:'pendiente de verificación'},actor)
  db.remote(x,{status:prior,attempt:null},actor)
  throw Error('No se solicitó la publicación. Revisa la conexión, la pausa y el archivo.')
 }
}
