import test from 'node:test'
import assert from 'node:assert/strict'
import {insights} from './direction-insights.mjs'
const now=Date.parse('2026-12-15T12:00Z')
function sample(){
 const data={pieces:[],deliveries:[],metrics:[]}
 for(let i=0;i<6;i++){
 const t=now-(3+i)*86400000+(i%2?10:2)*3600000
 data.pieces.push({id:i,title:i%2?'¿CÓMO cobras hoy?':'como cobras hoy',brand_id:'gcode',kind:'video'})
 data.deliveries.push({id:i,piece_id:i,channel:'ig',status:'published',published_at:new Date(t).toISOString()})
 data.metrics.push({delivery_id:i,at:new Date(now-1).toISOString(),views:i%2?10:0})
 }
 return data
}
test('hora RD, ceros, títulos y mediana por franja',()=>{
 const d=sample();d.metrics.push({delivery_id:1,at:new Date(now-100).toISOString(),views:234})
 const [r]=insights(d,now);assert.equal(r.repeats,5);assert.deepEqual(r.best,{time:'18–24',n:3,median:10})
})
test('separa marcas y descarta muestras escasas o sin confirmar',()=>{
 const d=sample();d.pieces[0].brand_id='comandpos';d.deliveries[1].status='uncertain'
 const r=insights(d,now);assert.equal(r.length,2);assert.ok(r.every(x=>!x.best));assert.equal(r[1].eligible,4)
})
test('sin ganador con empate, publicaciones recientes o datos incompletos',()=>{
 const d=sample();d.metrics.forEach(x=>x.views=4);assert.equal(insights(d,now)[0].best,null)
 d.metrics=[];d.deliveries[1].published_at=new Date(now).toISOString()
 const [r]=insights(d,now);assert.equal(r.measured,0);assert.equal(r.eligible,5);assert.equal(r.best,null)
})
