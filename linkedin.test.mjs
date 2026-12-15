import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {LinkedIn,calendar,page,utc,holidays,digest} from './linkedin.mjs'
import {exportFiles,artwork} from './linkedin-export.mjs'
import check from './deploy/linkedin-check.cjs'
const admin={role:'admin',username:'qa'},now=new Date('2026-12-01')
function make(){
 const root=mkdtempSync(join(tmpdir(),'gcode-li-'))
 const db=new LinkedIn(root)
 const change=(action,args={},actor=admin)=>db.change({id:'li-2027-01-04',version:1,action,...args},actor,now)
 return {db,change,root}
}
test('2027 RD · 157 espacios, rotación, feriados y meses extremos',()=>{
 const r=calendar()
 assert.deepEqual(r,calendar());assert.equal(new Set(r.map(x=>x.id)).size,157)
 assert.equal(new Set(r.map(x=>x.title)).size,157)
 assert.equal(r.filter(x=>x.product==='ComandPOS').length,52)
 assert.equal(r.filter(x=>x.text).length,13)
 assert.equal(r[0].utc,'2027-01-01T13:00:00.000Z')
 assert.equal(r.at(-1).rd,'2027-12-31T09:00')
 assert.equal(r[2].utc,'2027-01-06T14:00:00.000Z')
 assert.ok(holidays['01-01']);assert.throws(()=>utc('2027-02-29T11:00'))
 assert.throws(()=>utc('2028-01-01T00:00'))
 assert.ok(r.every(x=>x.brand==='GCODE'&&x.page===page))
})
test('permisos, fecha en el pasado, límites, cancelación e invalidación',()=>{
 const {db,change,root}=make(),v=db.state.rows[1]
 assert.throws(()=>change('review',{}, {role:'viewer'}))
 assert.throws(()=>change('save',{values:{...v,text:'a'.repeat(3001)}}))
 assert.throws(()=>change('save',{values:{...v,rd:db.state.rows[2].rd}}))
 assert.throws(()=>db.change({id:v.id,action:'save',version:1,values:{...v,rd:'2027-01-06T11:00'}},admin,new Date('2027-02-01')))
 change('review')
 assert.throws(()=>change('approve',{}, {role:'editor'}))
 change('approve')
 assert.equal(db.state.rows[1].approval.hash,digest(v))
 assert.throws(()=>change('queue'))
 change('save',{values:{...v,text:'Un cambio manual'}})
 assert.equal(db.state.rows[1].approval,null)
 assert.throws(()=>change('approve'))
 change('cancel',{version:2})
 assert.equal(new LinkedIn(root).state.rows[1].status,'cancelado')
})
test('cola exclusivamente local, página equivocada, idempotencia de lotes y cambios manuales',()=>{
 const {db,change}=make()
 db.state.rows[1].page='otra'
 assert.throws(()=>change('review'))
 db.state.rows[1].page=page
 change('review');change('approve');change('resume');change('queue')
 assert.throws(()=>change('queue'));assert.equal(db.state.rows[1].remoteId,null)
 const x=db.state.rows[13]
 change('save',{id:x.id,values:{...x,text:'Edición propia'}})
 change('batch',{month:'2027-02'})
 const old=db.snapshot().rows
 change('batch',{month:'2027-02'})
 assert.deepEqual(db.snapshot().rows,old);assert.equal(old[13].text,'Edición propia')
 assert.throws(()=>change('save',{id:x.id,version:2,values:{...x,format:'encuesta'}}))
})
test('Buffer consulta sin mutaciones, ignora perfiles, planes bloqueados y fallos',async()=>{
 const run=async c=>check.inspect({organizationId:'org'},async(_,o)=>{
  assert.match(JSON.parse(o.body).query,/^query/);return {ok:true,json:async()=>({data:{channels:[{organizationId:'org',service:'linkedin',...c}]}})}
 })
 assert.match((await run({externalLink:'https://linkedin.com/in/gcoderd'})).status,/incorrecta/)
 assert.match((await run({externalLink:'https://www.linkedin.com/company/gcoderd/',isLocked:true})).status,/restringido/)
 assert.equal((await check.inspect({},async()=>{throw Error('offline')})).enabled,false)
})
test('calendario anual, borradores, exportación y arte de cada mes',async()=>{
 const {db,change}=make()
 const rows=db.snapshot(['Semanal']).rows
 assert.equal(db.snapshot(['Semanal']).drafts.length,4)
 const ics=await exportFiles('.',rows,'ics')
 assert.equal(ics.toString().split('BEGIN:VEVENT').length,158)
 assert.ok((await exportFiles('.',rows,'csv')).toString().includes('2027-12-31'))
 if(!existsSync('assets/Inter700.ttf'))return
 for(let i=2;i<=12;i++)change('batch',{month:'2027-'+String(i).padStart(2,'0')})
 const all=db.snapshot().rows
 assert.equal(new Set(all.map(x=>x.text)).size,157)
 for(const x of all)for(let n=0;n<(x.format==='pdf'?x.lines.length:x.lines.length?1:0);n++)assert.ok(artwork('.',x,n).includes('GCODE'))
 const zip=await exportFiles('.',rows.slice(0,13),'zip')
 assert.ok(zip.includes('documento.pdf')&&zip.includes('simulacion.mp4')&&zip.includes('subtitulos.srt')&&zip.includes('guion.txt')&&zip.includes('imagen.png'))
})
import {verifyBuffer,channelId} from './linkedin-buffer.mjs'
test('LinkedIn · verificación de un canal único sin publicar ni revelar secretos',async()=>{
 const run=patch=>verifyBuffer('fixture',async(url,options)=>{
  const payload=JSON.parse(options.body)
  assert.match(payload.query,/^query/);assert.equal(payload.variables.input.id,channelId)
  return {ok:true,json:async()=>({data:{channel:{id:channelId,name:'GCODE',service:'linkedin',externalLink:'https://www.linkedin.com/company/gcoderd/',isDisconnected:false,isLocked:false,isQueuePaused:false,...patch}}})}
 })
 assert.equal((await run({})).connected,true)
 assert.equal((await run({name:'gcoderd',externalLink:'https://www.linkedin.com/company/146541963'})).connected,true)
 assert.equal((await run({name:'gcoderd',externalLink:'https://www.linkedin.com/company/146541964'})).connected,false)
 assert.equal((await run({name:'gcoderd',externalLink:'https://www.linkedin.com/in/146541963'})).connected,false)
 for(const patch of [{service:'facebook'},{externalLink:'https://linkedin.com/in/gcoderd'},{isDisconnected:true},{id:'otro'},{isLocked:true}])assert.equal((await run(patch)).connected,false)
 assert.equal((await run({})).enabled,false)
 const error=await verifyBuffer('fixture',async()=>{throw Error('fixture')})
 assert.ok(!JSON.stringify(error).includes('fixture'))
})
import {sendLinkedIn} from './linkedin-send.mjs'
test('el envío requiere aprobación, usuario administrador, cola activa y una sola petición por versión',async()=>{
 const {db,change,root}=make()
 const input={id:'li-2027-01-04',version:1,action:'scheduleRemote',confirm:true}
 let count=0
 const request=async(url,o)=>{
  const {query,variables}=JSON.parse(o.body)
  if(query.startsWith('query'))return Response.json({data:{channel:{id:channelId,organizationId:'org',service:'linkedin',name:'GCODE',externalLink:'https://linkedin.com/company/gcoderd',isLocked:false,isDisconnected:false,isQueuePaused:false}}})
  count++
  assert.equal(variables.input.dueAt,'2027-01-04T13:00:00.000Z')
  assert.equal(variables.input.mode,'customScheduled')
  return Response.json({data:{createPost:{post:{id:'remote',channelId,channelService:'linkedin',status:'scheduled'}}}})
 }
 const send=(actor=admin)=>sendLinkedIn(db,root,input,actor,{key:'test',request,now:()=>now.getTime()})
 await assert.rejects(send())
 change('review');change('approve')
 input.hash=db.state.rows[1].approval.hash
 await assert.rejects(send());change('resume')
 await assert.rejects(send({role:'editor'}))
 const first=send()
 await assert.rejects(send())
 assert.equal((await first).status,'programado en Buffer')
 assert.equal(count,1)
 assert.equal(new LinkedIn(root).state.rows[1].remoteId,'remote')
 assert.throws(()=>change('cancel'))
})
test('fallo ambiguo al enviar imagen impide un segundo envío',async t=>{
 if(!existsSync('assets/Inter700.ttf'))return t.skip('Faltan archivos de marca')
 const {db,root,change}=make()
 const id='li-2027-01-08'
 change('review',{id});change('approve',{id});change('resume')
 const input={action:'publishNow',confirm:true,version:1,id,hash:db.state.rows[3].approval.hash}
 let calls=0,posted
 const request=async(url,o)=>{
  calls++
  if(url.includes('uploads.buffer.com'))return Response.json({id:'asset',type:'image',status:'ready'},{status:201})
  if(JSON.parse(o.body).query.startsWith('query'))return Response.json({data:{channel:{id:channelId,name:'gcoderd',organizationId:'org',service:'linkedin',externalLink:'https://www.linkedin.com/company/146541963',isDisconnected:false,isLocked:false,isQueuePaused:false}}})
  posted=JSON.parse(o.body).variables.input
  throw Error('timeout')
 }
 const send=()=>sendLinkedIn(db,'.',input,admin,{key:'test',request})
 assert.equal((await send()).status,'pendiente de verificación')
 assert.equal(posted.assets[0].image.id,'asset')
 assert.equal(posted.mode,'shareNow')
 await assert.rejects(send())
 assert.equal(calls,3)
 assert.ok(new LinkedIn(root).state.rows[3].attempt)
})
