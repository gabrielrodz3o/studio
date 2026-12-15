import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {validateTutorials,saveTutorials,loadTutorials,chooseTutorial,tutorialVideo} from './tutorials.mjs';
import {chooseFeed} from './editorial-calendar.mjs';import {Creative} from './creative.mjs';import {validar} from './validar.mjs';
const resource='11111111-1111-4111-8111-111111111111',hash='a'.repeat(64);
const asset={id:resource,brand_id:'comandpos',type:'video',hash,duration:7};
const shot={resource_id:resource,clip_sha256:hash,source_sha256:hash,source:'POS/dividir/sin_intro.mp4',source_width:1920,source_height:1080,crop:[0,80,680,500],start:10,end:17,duration:7,title:'Selecciona dos bebidas',voice:'Selecciona solamente las dos bebidas que quieres mover.',claim:'Permite seleccionar la cantidad.'};
const topic={id:'tutorial-dividir',brand_id:'comandpos',module:'POS',reviewed_at:'2026-10-12T12:00:00Z',reviewed_by:'reviewer',privacy_review:'passed',title:'Dividir la cuenta',hook:'¿Cada quien paga lo suyo?',hook_voice:'Separa las bebidas del resto de la cuenta.',takeaway:'Conoce ComandPOS para tu restaurante.',shots:[shot,{...shot,title:'Mueve las bebidas',voice:'Las dos bebidas aparecen en una nueva cuenta.',claim:'La pantalla muestra la segunda cuenta.'}]};
const config=()=>({version:1,enabled:true,daily_enabled:true,topics:[structuredClone(topic)]});
test('curation enforces brand, provenance, source bounds, rights and exact clip hash',()=>{
 assert.equal(validateTutorials(config(),[asset]).topics.length,1);
 for(const change of [t=>t.privacy_review='pending',t=>t.shots[0].crop=[1900,0,680,500],t=>t.shots[0].duration=99,t=>t.shots[0].source='../secret',t=>t.shots[0].source_sha256='bad',t=>t.reviewed_at='invalid']){const c=config();change(c.topics[0]);assert.throws(()=>validateTutorials(c,[asset]));}
 for(const bad of [{...asset,brand_id:'other'},{...asset,hash:'b'.repeat(64)},{...asset,expires_at:'2020-01-01'}])assert.throws(()=>validateTutorials(config(),[bad]));
});
test('rotation excludes recent topics and rotates modules',()=>{
 const c=config();c.topics.push({...structuredClone(topic),id:'tutorial-merma',module:'Inventario'});
 const day='2026-10-12',first=chooseTutorial(c,day);assert.equal(first.topic,topic.id);
 const next=chooseTutorial(c,day,[first]);assert.equal(next.topic,'tutorial-merma');
 assert.equal(chooseTutorial(c,day,[first,next]),null);assert.equal(chooseTutorial({...c,enabled:false},day),null);
 assert.equal(chooseTutorial(c,'2026-10-19',[{...first,date:'2026-10-11'},next]).topic,topic.id);
});
test('legacy video chooses another module instead of repeating a recent topic',()=>{
 const c=[{id:1,name:'A',weight:90,topics:[{id:'one',tipo:'educativo',titulo:'Una cuenta',consejos:['Consulta la cuenta'],asset:'cuenta'}]},{id:2,name:'B',weight:10,topics:[{id:'two',tipo:'educativo',titulo:'En cocina',consejos:['Consulta los pedidos'],asset:'cocina'}]}];
 const first=chooseFeed(c,'2026-10-11',[],null,{video:true});assert.equal(first.topic,'one');
 const next=chooseFeed(c,'2026-10-12',[first],null,{video:true});assert.equal(next.topic,'two');
 assert.throws(()=>chooseFeed(c,'2026-10-12',[first,next],null,{video:true}),/agotados/);
});
test('reviewed narration is idempotent and never sent to an LLM to rewrite',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-tutorial-test-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(join(root,'.studio-state/marketing'),{recursive:true});
 await writeFile(join(root,'.studio-state/marketing/state.json'),JSON.stringify({brands:[{id:'comandpos'}],assets:[asset],campaigns:[]}));await saveTutorials(root,config(),[asset],'reviewer');assert.equal((await loadTutorials(root)).updated_by,'reviewer');
 const plan=chooseTutorial(config(),'2026-10-12');for(const style of ['comercial','historia','tutorial']){const s=await tutorialVideo(plan,root,{style});validar(s);assert.equal(s.escenas[1].voz,shot.voice);assert.equal(s.escenas[1].clip_duration,7);assert.equal(s.tutorial_evidence.shots[0].source_sha256,hash)}
 await assert.rejects(tutorialVideo(plan,root,{brandId:'other'}),/marca/);
 const c=new Creative(root,{fetcher:()=>{throw Error('Must not buy a script')}}),input={auto:true,kind:'video',style:'auto',brand_id:'comandpos',allow_paid:true,editorial:plan};const a=await c.create(input,'tutorial-test','reviewer'),b=await c.create(input,'tutorial-test','reviewer');assert.equal(a.id,b.id);assert.equal(b.reused,true);assert.equal(a.script.escenas[1].voz,shot.voice);
 await assert.rejects(c.create({...input,idea:'changed'},'tutorial-test','reviewer'),/Clave reutilizada/);
});

test('read and publisher credentials cannot import assets or change tutorial curation',async()=>{
 const {authorizeApi}=await import('./api-scopes.mjs'),{createHash}=await import('node:crypto');
 const client=(id,scopes)=>({id,scopes,sha256:createHash('sha256').update(id).digest('hex')});
 const clients={legacy_scopes:['read','produce'],clients:[client('reader',['read']),client('publisher',['read','publish']),client('automation',['read','automation'])]};
 for(const path of ['/api/v1/tutorials','/api/v1/assets']){for(const id of ['reader','publisher','automation'])assert.equal(authorizeApi('Bearer '+id,path,'POST','master',clients),false);assert.equal(authorizeApi('Bearer master',path,'POST','master',clients),true)}
});
