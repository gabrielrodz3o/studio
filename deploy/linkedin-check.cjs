'use strict'
// Solo lectura. Ejecutar en n8n con la misma configuración de organización que usa Publisher.
const fs=require('node:fs')
async function inspect(config,request=fetch){
 const result={checked:new Date().toISOString(),enabled:false,status:'Verificación pendiente'}
 try{
  const response=await request('https://api.buffer.com',{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{Authorization:'Bearer '+config.apiKey,'Content-Type':'application/json'},
   body:JSON.stringify({query:'query($input:ChannelsInput!){channels(input:$input){service externalLink organizationId isDisconnected isLocked isQueuePaused}}',variables:{input:{organizationId:config.organizationId}}})})
  const body=await response.json()
  if(!response.ok||body.errors?.length||!Array.isArray(body.data?.channels))return result
  const channels=body.data.channels.filter(x=>x.service==='linkedin')
  const pages=channels.filter(c=>c.organizationId===config.organizationId&&/^https:\/\/(www\.)?linkedin\.com\/company\/(gcoderd|146541963)\/?$/i.test(c.externalLink||''))
  if(!channels.length)result.status='LinkedIn ausente en Buffer'
  else if(pages.length!==1)result.status='Página incorrecta o ambigua'
  else if(['isDisconnected','isLocked','isQueuePaused'].some(k=>pages[0][k]!==false))result.status='Canal pausado o restringido'
  else result.status='Página localizada · verificar ID y permisos'
 }catch{result.status='No se pudo consultar Buffer'}
 return result
}
module.exports={inspect}
if(require.main===module)inspect(JSON.parse(fs.readFileSync('/home/node/.n8n/gcode-social/private/config.json','utf8'))).then(v=>console.log(JSON.stringify(v)))
