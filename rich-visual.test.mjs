import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';import {join} from 'node:path';import {tmpdir} from 'node:os';
import sharp from 'sharp';
import {prepareRichPiece,richPages,richPrompt,wantsRichVisual} from './rich-visual.mjs';
import {renderRichVisual,validateRichVisual} from './rich-render.mjs';
import {freezeImageRuntime} from './image-runtime.mjs';
import {ImageLines} from './image-lines.mjs';
import {Marketing} from './marketing.mjs';
import {execFile} from 'node:child_process';import {promisify} from 'node:util';
const run=promisify(execFile),script=JSON.parse(await readFile(new URL('./docs/carrusel-compras-contenido.json',import.meta.url),'utf8'));
const id=i=>`00000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`;
test('provider receives contextual direction and original references; completed scenes survive restart',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-rich-provider-'));t.after(()=>rm(root,{recursive:true,force:true}));const marketing=await new Marketing(root).init();
 const bytes=await sharp({create:{width:1024,height:1024,channels:3,background:'cyan'}}).png().toBuffer();
 const asset=await marketing.upload({brand_id:'gcode',filename:'logo.png',rights_confirmed:true},bytes,'test');await marketing.saveBrand({...marketing.brand('gcode'),logo_resource_id:asset.id},'test');
 let calls=0;const opts={marketing,budget:{reserve:async()=>{},usage:async()=>{}},preflight:async()=>{},provider:async({job,inputs})=>{calls++;assert.equal(job.line.size,'1024x1024');assert.equal(job.rich_visual.version,9);assert.ok(job.prompt.includes('ergonomic office chairs'));assert.equal(inputs[0].bytes.toString('base64'),bytes.toString('base64'));return {bytes,request_id:'test',usage:{}}}};
 let engine=await new ImageLines(root,opts).init();await engine.saveLine({id:'gcode-contexto-3d-v9',name:'3D',instructions:'Original reference',reference_asset_ids:[asset.id],provider:'openai',model:'gpt-image-2.5-sunburst-2026-09-08',size:'1024x1024',quality:'high',output_format:'png'},'test');
 const s={...script,tipo:'imagen',slides:[]};delete s.carousel_design;
 await assert.rejects(engine.preparePiece(s,'same-request','test'),e=>e.code==='WAITING_RESOURCE');await engine.running;const result=await engine.preparePiece(s,'same-request','test');assert.equal(calls,1);assert.ok(result.rich_visual.generations[0].sha256);
 engine=await new ImageLines(root,opts).init();const again=await engine.preparePiece(s,'same-request','test');assert.equal(calls,1);assert.deepEqual(again.rich_visual,result.rich_visual);
});
test('each page has a separate contextual scene; uncertain results never trigger another purchase',async()=>{
 const requests=new Map();let calls=0,status='queued';
 const engine={settings:{default_line_id:'line'},marketing:{brand:()=>({name:'GCODE'})},create:async(input,key)=>{if(!requests.has(key)){calls++;requests.set(key,input)}return {id:key,status,asset_id:id([...requests.keys()].indexOf(key)),provider_result:{original_sha256:key,executed_model:'test'}}}};
 assert.equal(wantsRichVisual(script),true);assert.equal(wantsRichVisual({...script,brand_id:'comandpos'}),false);
 await assert.rejects(prepareRichPiece(engine,script,'example','test'),e=>e.code==='WAITING_RESOURCE');assert.equal(calls,5);
 const prompts=[...requests.values()].map(v=>richPrompt(v.rich_visual.page));assert.equal(new Set(prompts).size,5);assert.ok(prompts[0].includes('ergonomic office chairs'));assert.ok(prompts[1].includes('ONLY this stage'));
 status='succeeded';const result=await prepareRichPiece(engine,script,'example','test');assert.equal(calls,5);validateRichVisual(result);assert.equal(new Set(result.slides.map(p=>p.resource_id)).size,5);
 assert.throws(()=>validateRichVisual({...result,slides:result.slides.map(p=>({...p,resource_id:id(0)}))}),/repetidas/);
 status='uncertain';await assert.rejects(prepareRichPiece(engine,script,'example','test'),/no se volvió a comprar/);assert.equal(calls,5);
});
test('rich feed and story export from frozen runtime with original logo and Instagram margins',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-rich-render-'));t.after(()=>rm(root,{recursive:true,force:true}));
 for(const kind of ['carrusel','historia_social']){
  const dir=join(root,kind);await mkdir(join(dir,'artifacts'),{recursive:true});
  const pages=kind==='carrusel'?script.slides:[],ids=Array.from({length:pages.length||1},(_,i)=>id(i));
  const s={...script,tipo:kind,slides:pages.map((p,i)=>({...p,resource_id:ids[i]})),resource_id:ids[0],rich_visual:{version:9,resources:ids}};delete s.carousel_design;
  await writeFile(join(dir,'brand-profile.json'),JSON.stringify({name:'GCODE',website:'gcoderd.com'}));await sharp({create:{width:260,height:70,channels:3,background:'cyan'}}).png().toFile(join(dir,'brand-logo'));
  for(let i=0;i<ids.length;i++)await sharp({create:{width:1024,height:1024,channels:3,background:['#224466','#335577','#446688','#557799','#6688aa'][i]}}).png().toFile(join(dir,kind==='carrusel'?'brand-photo-'+i:'brand-photo'));
  await writeFile(join(dir,'script.json'),JSON.stringify(s));await writeFile(join(dir,'job.json'),JSON.stringify({kind}));
  const hashes=await freezeImageRuntime(process.cwd(),dir);assert.ok(hashes['rich-render.mjs']);assert.ok(hashes['editorial.mjs']);
  await run(process.execPath,[join(dir,'image-source/run.mjs'),dir]);
  const result=JSON.parse(await readFile(join(dir,'image-result.json'),'utf8'));assert.equal(result.images.length,ids.length);
  assert.equal(result.height,kind==='carrusel'?1350:1920);const manifest=JSON.parse(await readFile(join(dir,'artifacts/manifest.json'),'utf8'));assert.equal(manifest.visual_direction,'gcode-meaningful-3d-v9');assert.equal(manifest.review,'pending');
  if(kind==='historia_social')for(const box of [{left:0,top:0,width:1080,height:180},{left:0,top:1640,width:1080,height:280}]){const stats=await sharp(await sharp(join(dir,'artifacts/pagina-1.jpg')).extract(box).toBuffer()).stats();assert.ok(stats.channels.every(c=>c.stdev<1))}
 }
});
