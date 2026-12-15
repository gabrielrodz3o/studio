// Only the LinkedIn Page selected in Buffer is eligible. No write operations here.
import {readFileSync,existsSync} from 'node:fs'
export const channelId='6b217048b77058c040d4031d'
export async function verifyBuffer(key,request=fetch){
 const result={checked:new Date().toISOString(),connected:false,enabled:false}
 const finish=status=>({...result,status})
 if(!key)return finish('Sin clave de LinkedIn en Studio')
 try{
  const query='query($input:ChannelInput!){channel(input:$input){id name service organizationId externalLink isDisconnected isLocked isQueuePaused}}'
  const response=await request('https://api.buffer.com',{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{input:{id:channelId}}})})
  if(response.status===429)return finish('Límite temporal de Buffer')
  if(!response.ok)return finish('Buffer rechazó la consulta · HTTP '+response.status)
  const {data,errors}=await response.json()
  const c=data?.channel
  if(errors?.length||!c)return finish('Verifica los permisos de la clave en Buffer')
  const name=String(c.name||'').trim().toUpperCase()
  const verifiedHandle=name==='GCODERD'&&/^https:\/\/(www\.)?linkedin\.com\/company\/146541963\/?$/i.test(c.externalLink||'')
  if(c.id!==channelId||c.service!=='linkedin'||(name!=='GCODE'&&!verifiedHandle)||!/^https:\/\/(www\.)?linkedin\.com\/company\/(gcoderd|146541963)\/?$/i.test(c.externalLink||''))return finish('Destino distinto de GCODE · bloqueado')
  if(c.isDisconnected!==false||c.isLocked!==false)return finish('Reconectar la página en Buffer')
  result.organizationId=c.organizationId
  result.queuePaused=c.isQueuePaused!==false
  result.connected=true
  return finish(c.isQueuePaused?'GCODE conectada · Buffer en pausa':'GCODE conectada · LinkedIn Page')
 }catch{return finish('Error al verificar la página de GCODE')}
}
export function connection(){
 const file='/run/secrets/studio-linkedin'
 let active=null,last=null
 return async function check(force=false){
  if(!existsSync(file))return null
  if(active)return active
  if(last&&Date.now()-Date.parse(last.checked)<(force?60000:3600000))return last
  try{
   active=verifyBuffer(readFileSync(file,'utf8').trim())
   last=await active
   return last
  }catch{return {connected:false,enabled:false,status:'Revisar configuración de LinkedIn'}}
  finally{active=null}
 }
}
