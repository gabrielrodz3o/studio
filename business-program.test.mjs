import test from 'node:test';
import assert from 'node:assert/strict';
import {businessLayout} from './business-render.mjs';
import {programCalendar,selectProgram,programScript} from './content-program.mjs';
import {validateBrandFeed} from './brand-feed.mjs';
import {validar} from './validar.mjs';
import {creativeIssues} from './content-policy.mjs';
import {richPages} from './rich-visual.mjs';
import {feedCases,performance} from './business-feed.mjs';
import {cases} from './business-program.mjs';
test('GCode full schedule, paired stories and 30-day exclusion across year boundary',async()=>{
 const history=[],seen=new Set(),failures=[];
 for(let day=0;day<180;day++){
  const date=new Date(Date.UTC(2026,11,15+day)).toISOString().slice(0,10);
  for(const slot of programCalendar(date,'gcode')){
   const plan=selectProgram(slot,history,'gcode');
   assert(!history.some(s=>Date.parse(date)-Date.parse(s.date)<30*86400000&&(s.editorial.body===plan.body||s.editorial.title===plan.title||s.editorial.cta===plan.cta)));
   if(slot.hour===18)assert.equal(plan.case_key,history.at(-1).editorial.case_key);
   history.push({...slot,editorial:plan});
   const key=slot.kind+plan.topic+plan.cta;
   if(seen.has(key+plan.angle))continue;
   seen.add(key+plan.angle);
   try{
    const s=programScript(plan,slot.kind,slot.id);
    assert.deepEqual(creativeIssues(s),[]);
    if(slot.kind==='video'){validar(s);assert.equal(s.escenas.length,6);assert(s.escenas.every(e=>e.voz.split(/\s+/).length/e.dur<3.8));}
    else{
     validateBrandFeed(s,slot.kind);if(slot.kind==='carrusel')assert.equal(s.slides.length,5);
     await businessLayout(s);
     if(slot.hour===13){const [page]=richPages(s);assert.equal(page.style,'photo');assert(page.example.length>55&&page.example.length<=250);}
    }
   }catch(e){failures.push([key,e.message])}
  }
 }
 assert.deepEqual(failures,[]);
 assert.equal(new Set(history.map(s=>s.editorial.case_key)).size,cases.length+feedCases.filter(c=>!c.asset).length);
});
test('ComandPOS remains on its own schedule and invalid case text is rejected',()=>{
 const slot=programCalendar('2026-12-17','comandpos')[0];
 assert.equal(selectProgram(slot,[],'comandpos').brand_id,'comandpos');
 const plan=selectProgram(programCalendar('2026-12-15','gcode').find(x=>x.hour===18),[],'gcode');
 assert.throws(()=>programScript({...plan,title:'Sin relación'},'historia_social','bad'),/caso/);
});

test('rank only comparable published work with measured outcomes, ignore future observations',()=>{
 const entries=Array.from({length:6},(_,i)=>({kind:'carrusel',job_id:'j'+i,editorial:{category:i<3?'erp':'app'}}));
 const ledger={deliveries:entries.map((s,i)=>({id:i,job_id:s.job_id,channel:'instagram',brand_id:'gcode',status:'published',published_at:'2026-11-25'})),
  metrics:entries.map((s,i)=>({delivery_id:i,at:'2026-12-01',reach:50,saves:0,shares:i<3?0:4}))};
 const slot={...programCalendar('2026-12-18','gcode')[0],date:'2026-12-15',sharedWeek:undefined};
 assert.equal(selectProgram(slot,entries,'gcode',ledger).category,'app');
 assert.equal(performance(entries,{...slot,kind:'video'},ledger).size,0);
 for(const row of ledger.metrics)row.qualified=row.delivery_id<3?1:0;
 ledger.metrics.push({delivery_id:5,at:'2026-12-26',qualified:99});
 assert.equal(performance(entries,slot,ledger).get('app').rate,0);
 assert.equal(selectProgram(slot,entries,'gcode',ledger).category,'erp');
});
test('all case variants are valid for video and post even if analytics changes order', async()=>{
 const errors=[];
 for(let i=0;i<feedCases.length;i++){
  for(let r=0;r<4;r++){
   const c=feedCases[i],history=[];
   for(const item of feedCases)for(let j=0;j<(item===c?r:6);j++)history.push({date:'2026-01-01',editorial:{case_key:item.key}});
   const slot={...programCalendar('2026-12-18','gcode')[0],date:'2026-12-15',sharedWeek:undefined};
   const p=selectProgram(slot,history,'gcode');
   try{
    assert.equal(p.case_key,c.key);
    const v=programScript(p,'video','test');
    validar(v);
    assert.deepEqual(creativeIssues(v),[]);
    for(const kind of ['imagen','carrusel']){
     const s=programScript(p,kind,'test');validateBrandFeed(s,kind);await businessLayout(s);
    }
   }catch(e){errors.push([c.key,r,e.message])}
  }
 }
 assert.deepEqual(errors,[]);
});
