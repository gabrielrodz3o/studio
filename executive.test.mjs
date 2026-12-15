import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commercial,executive} from './executive.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('latest observations count once and missing reach is unknown',async()=>{
const d={id:1,at:'2026-12-15T05:00Z',channel:'instagram',status:'published'},a={level:'ad',since:'2026-12-15',until:'2026-12-15',currency:'USD',values:{spend:'4.00'}};
const r=await executive({deliveries:[d,{...d,id:2}],metrics:[{delivery_id:1,reach:30,at:d.at},{delivery_id:1,at:'2026-12-15T06:00Z',reach:33}]},[],'/missing',[a,a],Date.parse('2026-12-15T07:00Z'));
assert.equal(r.ad[0].total,4);assert.equal(r.channels[0].reach,33);assert.equal(r.channels[0].coverage,1);assert.equal(r.channels[0].sales,null);assert.equal(r.stale,true)
});
test('CRM rejects invalid counters and excludes additional fields',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'crm-'));
try{const d={at:new Date().toISOString(),private:'hidden',contacts:2,qualified:1,meetings:0,upcoming:0,quotes:0,sales:0,dop:0,usd:0,overdue:0,priority:0,pos:0,web:0,software:0,other:0};
await assert.rejects(commercial(dir,{...d,contacts:-2}));await commercial(dir,d);const x=await executive({deliveries:[],metrics:[]},[],dir,[]);assert.equal(x.crm.private,undefined);assert.equal(x.crm.contacts,2)}finally{await rm(dir,{recursive:true})}
});
