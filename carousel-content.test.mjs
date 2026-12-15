import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import sharp from 'sharp';
import {assertCarouselContent} from './carousel-content.mjs';
import {validateBrandFeed,executeBrandFeed} from './brand-feed.mjs';
import {Creative} from './creative.mjs';
import {Marketing} from './marketing.mjs';
import {ImageLines} from './image-lines.mjs';
const script=JSON.parse(await readFile(new URL('./docs/carrusel-compras-contenido.json',import.meta.url),'utf8'));
test('rejects superficial copy, repeated pages and missing examples',()=>{
 assertCarouselContent(script.slides);
 assert.throws(()=>assertCarouselContent([{...script.slides[0],texto:'Define quién puede aprobar cada tipo de compra.'},script.slides[1]]),/superficial/);
 assert.throws(()=>assertCarouselContent([script.slides[0],script.slides[0]]),/repite/);
 assert.throws(()=>assertCarouselContent([{...script.slides[0],ejemplo:''},script.slides[1]]),/ejemplo/);
});
test('brand generation requests useful examples, preserves them and reuses the saved result',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-carousel-generation-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await new Marketing(root).init();await cp(new URL('./feed/templates',import.meta.url),join(root,'feed/templates'),{recursive:true});await cp(new URL('./feed/topics.json',import.meta.url),join(root,'feed/topics.json'));
 const old=process.env.OPENAI_API_KEY;process.env.OPENAI_API_KEY='test-no-network';t.after(()=>{if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old});let calls=0;
 const creative=new Creative(root,{fetcher:async(url,request)=>{
  calls++;const sent=JSON.parse(request.body);assert.ok(sent.instructions.includes('no necesita ventanas genéricas'));assert.ok(sent.text.format.schema.properties.slides.items.required.includes('ejemplo'));
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({name:script.nombre,headline:script.titular,subline:script.subtitulo,caption:script.caption,cta:script.cta,edits:[],slides:script.slides.map(p=>({...p,claim_ids:['fact-1']})),claim_ids:['fact-1'],warnings:[]})}]}]});
 }});
 // Budget locking is covered separately; this test does not acquire OS locks or spend money.
 creative.budget={reserve:async()=>{},usage:async()=>{}};
 const input={brand_id:'gcode',kind:'carrusel',style:'comercial',idea:'Explica cómo revisar y registrar una aprobación de compra.',allow_paid:true};
 const result=await creative.create(input,'useful-carousel','test');assert.equal(result.script.carousel_design,'content-first-v1');assert.equal(result.script.slides[3].ejemplo,script.slides[3].ejemplo);
 await creative.create(input,'useful-carousel','test');assert.equal(calls,1);
 // This path must return before inspecting settings or purchasing a background.
 assert.equal(await ImageLines.prototype.prepareStory.call({},result.script),result.script);
});
test('production renderer exports five distinct readable pages without a generic stock image',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'studio-content-carousel-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 validateBrandFeed(script,'carrusel');await mkdir(join(dir,'artifacts'));
 await writeFile(join(dir,'script.json'),JSON.stringify({...script,visual_style:{id:'tecnologica'}}));
 await writeFile(join(dir,'brand-profile.json'),JSON.stringify({name:'GCODE',primary:'#13244c',accent:'#0088b8',website:'gcoderd.com'}));
 const result=await executeBrandFeed({kind:'carrusel'},dir);
 assert.equal(result.images.length,5);assert.equal(new Set(result.images.map(i=>i.sha256)).size,5);
 for(const page of result.images){const m=await sharp(await readFile(join(dir,'artifacts',page.filename))).metadata();assert.equal(m.width,1080);assert.equal(m.height,1350)}
 const manifest=JSON.parse(await readFile(join(dir,'artifacts/manifest.json'),'utf8'));assert.equal(manifest.review,'pending');assert.equal(manifest.guion.slides[3].ejemplo,script.slides[3].ejemplo);
});
