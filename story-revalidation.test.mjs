import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Marketing} from './marketing.mjs'

async function fixture(t,actor='automation-policy-v1'){
 const root=await mkdtemp(join(tmpdir(),'story-test-'))
 t.after(()=>rm(root,{force:true,recursive:true}))
 const m=await new Marketing(root).init()
 const brand=await m.saveBrand(m.brand('gcode'),'owner')
 const campaign=await m.saveCampaign({brand_id:'gcode',name:'Stories',objective:'Calendario de historias',status:'active'},'owner')
 const j={id:'job-test',brand_id:'gcode',kind:'historia_social',status:'succeeded',review:{status:'approved'},artifact:{images:[{index:1,sha256:'a'.repeat(64)}]}}
 const store={get:()=>j}
 const p=await m.savePiece({campaign_id:campaign.id,title:'Historia',kind:j.kind,job_id:j.id,channel:'instagram',caption:'Consulta',scheduled_at:new Date(Date.now()+3600000).toISOString()},'owner',store)
 m.data.pieces.find(x=>x.id===p.id).automation_slot='gcode-software:2026-12-15:story-13'
 m.data.assets.push({id:'logo',type:'image',brand_id:'gcode'})
 const preview=m.releasePreview(p.id,store)
 await m.approveRelease({piece_id:p.id,hash:preview.hash},actor,store)
 const d=await m.schedule({piece_id:p.id},actor,store)
 return {m,brand,j,d,check:()=>m.validateDelivery(d.id,store)}
}
test('Actualizar logo conserva archivo, cuenta y una sola entrega',async t=>{
 const {m,brand,d,check,j}=await fixture(t)
 const first=check().release
 await m.saveBrand({...brand,logo_resource_id:'logo'},'owner')
 const next=check().release
 assert.equal(next.previous_release_id,d.release_id)
 assert.equal(first.status,'revoked')
 assert.equal(m.data.deliveries.length,1)
 assert.deepEqual({...next.bundle,brand_hash:first.bundle.brand_hash},first.bundle)
 j.artifact.images[0].sha256='b'.repeat(64)
 assert.throws(check)
})
for(const scenario of ['manual','restrictions','claimed','comment','account','blocked']){
 test('Protege la entrega ante '+scenario,async t=>{
  const {m,brand,check,j}=await fixture(t,scenario==='manual'?'owner':undefined)
  if(['claimed','blocked'].includes(scenario))m.data.deliveries[0].status=scenario
  if(scenario==='comment')m.data.comments.push({job_id:j.id,resolved:false})
  if(scenario==='account')m.data.accounts.find(x=>x.channel==='instagram').label='Cambiada'
  await m.saveBrand({...brand,logo_resource_id:'logo',...(scenario==='restrictions'?{restrictions:'Nueva política'}:{})},'owner')
  assert.throws(check)
  assert.equal(m.data.deliveries.length,1)
  if(scenario!=='account')assert.equal(m.data.releases.length,1)
 })
}
