import test from 'node:test'
import assert from 'node:assert/strict'
import {deepenPlan} from './content-depth.mjs'
import {programCalendar,selectProgram,programScript} from './content-program.mjs'
test('All restaurant cases carry distinct concrete instructions',()=>{
 const steps=new Set()
 for(let pos_index=0;pos_index<16;pos_index++){
  const p=deepenPlan({pos_index,date:'2027-01-01',brand_id:'comandpos'})
  assert.equal(p.points.length,3)
  for(const step of p.step_details){assert.ok(step.length>32);steps.add(step)}
 }
 assert.equal(steps.size,48)
})
test('Restaurant reels narrate actual operations and omit numbered placeholders',()=>{
 const slot=programCalendar('2027-01-07','comandpos')[0]
 const script=programScript(selectProgram(slot,[],'comandpos'),slot.kind,slot.id)
 assert.doesNotMatch(script.caption,/Siguiente acción|1\. /)
 const scenes=Object.values(script).find(a=>Array.isArray(a)&&a.some(s=>s.software_beat==='detail'))
 assert.deepEqual(scenes.filter(s=>s.software_beat==='detail').map(s=>s.voz),script.editorial.step_details)
})
