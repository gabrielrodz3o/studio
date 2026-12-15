import test from 'node:test'
import assert from 'node:assert/strict'
import { executive } from './executive.mjs'
test('A newer success does not resolve an uncertain delivery or turn views into reach',async()=>{
 const at='2026-12-15T14:00:00Z',channel='facebook'
 const d={at,channel,piece_id:'p'},today={date:'2026-12-15',deadline:'2026-12-15T15:00:00Z'}
 const r=await executive({pieces:[{id:'p',title:'Prueba',kind:'video'}],deliveries:[{...d,id:1,status:'uncertain'},{...d,id:2,status:'published'}],metrics:[{delivery_id:2,views:152,at}]},[{slots:[{...today,status:'published'},{...today,status:'pending'}]}],'/missing',null,Date.parse(at))
 assert.equal(r.pending.length,1);assert.equal(r.pending[0].title,'Prueba');assert.equal(r.channels[0].views,152);assert.equal(r.channels[0].reach,null)
 assert.deepEqual(r.agenda.map(x=>x.urgent),[false,true])
})
test('Partial campaign data and zero denominators do not yield false rates',async()=>{
 const row={platform:'meta',ad_id:1,campaign_id:'123456789',level:'ad',currency:'USD',since:'2026-12-15',until:'2026-12-15',values:{spend:'4.50',impressions:'100',clicks:'3'}}
 const report=ads=>executive({deliveries:[],metrics:[]},[],'/missing',ads,Date.parse('2026-12-15T14:00Z'))
 const t=(await report([row,row])).campaigns[0]
 assert.equal(t.cost,4.5);assert.equal(t.cpc,1.5);assert.equal(t.ctr,3);assert.equal(t.ref,'456789')
 const u=(await report([row,{...row,ad_id:2,values:{spend:1}}])).campaigns[0]
 assert.equal(u.cpc,null);assert.equal(u.ctr,null)
 const z=(await report([{...row,values:{spend:1,clicks:'0',impressions:'0'}}])).campaigns[0]
 assert.equal(z.cpc,null);assert.equal(z.ctr,null)
})
