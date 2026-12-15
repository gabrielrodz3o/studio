import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm,cp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import sharp from 'sharp';
import {assertStoryContent,composeContentStory} from './story-content.mjs';
import {executeBrandFeed,validateBrandFeed} from './brand-feed.mjs';
import {ImageLines} from './image-lines.mjs';
import {Creative} from './creative.mjs';
import {Marketing} from './marketing.mjs';
const scripts=JSON.parse(await readFile(new URL('./docs/historias-compras-contenido.json',import.meta.url),'utf8'));
const brand={name:'GCODE',primary:'#14244c',accent:'#008dbb',contact:'+1 849 540 6093'};
test('stories reject vague copy, repeated explanations, oversized examples and overflow',async()=>{
 for(const s of scripts)assertStoryContent(s);
 assert.throws(()=>assertStoryContent({...scripts[0],subtitulo:'Define responsables.'}),/superficial/);
 assert.throws(()=>assertStoryContent({...scripts[0],ejemplo:'a'.repeat(121)}),/120/);
 assert.throws(()=>assertStoryContent({...scripts[0],ejemplo:'a\nb\nc\nd'}),/tres/);
 const body='Revisa el producto y la cantidad antes de aprobar esta solicitud.';
 assert.throws(()=>assertStoryContent({...scripts[0],subtitulo:body,ejemplo:body}),/repite/);
 await assert.rejects(composeContentStory({...scripts[0],titular:'Palabra '.repeat(40)},brand),/no cabe/);
});
test('story production exports 9:16 in safe areas and bypasses generic images',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-content-story-'));t.after(()=>rm(root,{recursive:true,force:true}));const hashes=[];
 for(const s of scripts){
  validateBrandFeed(s,'historia_social');const dir=join(root,s.nombre);await mkdir(join(dir,'artifacts'),{recursive:true});
  await writeFile(join(dir,'script.json'),JSON.stringify({...s,visual_style:{id:'tecnologica'}}));await writeFile(join(dir,'brand-profile.json'),JSON.stringify(brand));
  const result=await executeBrandFeed({kind:'historia_social'},dir);assert.equal(result.images.length,1);hashes.push(result.images[0].sha256);
  const bytes=await readFile(join(dir,'artifacts/pagina-1.jpg')),m=await sharp(bytes).metadata();assert.equal(m.width,1080);assert.equal(m.height,1920);
  // The top and bottom reserved for Instagram contain background only.
  for(const box of [{left:0,top:0,width:1080,height:180},{left:0,top:1640,width:1080,height:280}]){const stats=await sharp(await sharp(bytes).extract(box).toBuffer()).stats();assert.ok(stats.channels.every(c=>c.stdev<1))}
  assert.equal(await ImageLines.prototype.prepareStory.call({},s),s);
 }
 assert.equal(new Set(hashes).size,3);
});
test('creative story schema carries a concrete example through generation and cache',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-story-creative-'));t.after(()=>rm(root,{recursive:true,force:true}));await new Marketing(root).init();await cp(new URL('./feed/templates',import.meta.url),join(root,'feed/templates'),{recursive:true});await cp(new URL('./feed/topics.json',import.meta.url),join(root,'feed/topics.json'));
 const old=process.env.OPENAI_API_KEY;process.env.OPENAI_API_KEY='fixture';t.after(()=>{if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old});let calls=0;const s=scripts[0];
 const c=new Creative(root,{fetcher:async(url,request)=>{calls++;const sent=JSON.parse(request.body);assert.ok(sent.instructions.includes('UNA idea por historia'));assert.ok(sent.text.format.schema.required.includes('ejemplo'));return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({name:s.nombre,headline:s.titular,subline:s.subtitulo,ejemplo:s.ejemplo,caption:s.caption,cta:s.cta,slides:[],edits:[],claim_ids:['fact-1'],warnings:[]})}]}]})}});
 c.budget={reserve:async()=>{},usage:async()=>{}};
 const input={kind:'historia_social',brand_id:'gcode',idea:'Explica qué datos revisar antes de aprobar una compra.',style:'comercial',allow_paid:true};
 const a=await c.create(input,'story-useful','test');assert.equal(a.script.content_story_design,'content-first-v1');assert.equal(a.script.ejemplo,s.ejemplo);assert.equal(a.script.resource_id,undefined);
 await c.create(input,'story-useful','test');assert.equal(calls,1);
});
