import test from 'node:test';
import assert from 'node:assert/strict';
import {programCalendar,programScript,selectProgram,programPolicy} from './content-program.mjs';
test('shared profile has one feed and two paired stories each day on the right accounts',()=>{
 const history={gcode:[],comandpos:[]};
 assert.equal(programPolicy.feed.gcode,4);
 for(let i=0;i<364;i++){
 const d=new Date(Date.UTC(2026,11,15+i)),date=d.toISOString().slice(0,10),w=d.getUTCDay(),slots=[];
 for(const brand of Object.keys(history)){
 for(const s of programCalendar(date,brand)){
 const plan=selectProgram(s,history[brand],brand);history[brand].push({...s,editorial:plan});
 const p=programScript(plan,s.kind,s.id).editorial;
 assert.equal(p.signature,(s.hour?[0,4,6]:[0,2,4]).includes(w)?'ComandPOS':'GCODE');
 assert.deepEqual(s.targets.map(t=>t.channel),s.hour?['instagram','facebook']:['instagram','facebook','tiktok']);
 assert.ok(s.targets.every(t=>t.at===date+'T'+({13:'17:00',18:'22:00'}[s.hour]||'14:30')+':00.000Z'));
 slots.push({...s,caseKey:p.case_key});
 }}
 slots.sort((a,b)=>a.deadline.localeCompare(b.deadline));
 assert.deepEqual(slots.map(s=>s.key),[[1,4,6].includes(w)?'video':'feed','story-13','story-18']);
 assert.equal(slots[1].caseKey,slots[2].caseKey);
 assert.equal(slots[0].kind,['imagen','video','carrusel','imagen','video','carrusel','video'][w]);
 }
});
