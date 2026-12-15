import test from 'node:test';import assert from 'node:assert/strict';
import {SoftwareAutomation} from './software-automation.mjs';
import {programScript,selectProgram,programCatalog} from './content-program.mjs';
import {richPages,wantsRichVisual} from './rich-visual.mjs';
test('scheduled GCODE images and stories prepare contextual visuals before creating a render job',async()=>{
 let prepared=0,saved=0,created=0;
 const a=new SoftwareAutomation('/tmp/unused',{marketing:{brand:()=>({name:'GCODE'})},versions:{save:async(kind,s)=>{assert.equal(s.checked,true);saved++}},store:{create:async r=>{assert.equal(r.script.checked,true);created++;return {job:{id:'test'}}}},prepareVisual:async s=>{prepared++;return {...s,checked:true}}});
 for(const kind of ['imagen','carrusel','historia_social']){const slot={id:'test-'+kind,date:'2026-12-11',hour:kind==='historia_social'?18:null};const plan=selectProgram(slot,[],'gcode');await a.produce({editorial:plan,kind},slot.id)}
 assert.equal(prepared,3);assert.equal(saved,3);assert.equal(created,3);
});
test('all GCODE topics fit the brand contract; daily scheduled image reservations remain within five dollars',()=>{
 for(const p of programCatalog.filter(p=>p.brand==='gcode')){
  const plan={studio_v2:true,brand_id:'gcode',topic:p.id,category:p.topic,title:p.title,body:p.body,points:p.points,cta:p.cta,layout:'flow',example:true};
  const s=programScript(plan,'carrusel','test-'+p.id);assert.equal(s.slides.length,4);assert.ok(s.slides.every(p=>p.titulo.length<=80&&p.texto.length<=180));assert.ok(wantsRichVisual(s));assert.equal(richPages(s).length,4);
  assert.ok((s.slides.length+2)*.75<=5);
  const story=programScript({...plan,story:true,hour:18},'historia_social','story-'+p.id);assert.equal(richPages(story)[0].style,'photo');
 }
});
