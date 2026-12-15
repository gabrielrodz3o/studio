import {mkdir,writeFile,symlink,readFile,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
import {configureRichVisual} from './configure-rich-visual.mjs';
import {programScript,selectProgram} from '../content-program.mjs';
import {prepareBrandFeed,executeBrandFeed} from '../brand-feed.mjs';
import {freezeImageRuntime} from '../image-runtime.mjs';
import {execFile} from 'node:child_process';import {promisify} from 'node:util';
const run=promisify(execFile),root='/review';
await mkdir(root,{recursive:true});
for(const folder of ['assets','feed'])await symlink('/app/'+folder,join(root,folder),'dir').catch(e=>{if(e.code!=='EEXIST')throw e});
const {marketing,engine}=await configureRichVisual({root,sourceState:'/live-state',budgetState:'/live-state'});
for(const [style,kind,hour] of [['3d','imagen',null],['photo','historia_social',18]]){
 const plan={studio_v2:true,brand_id:'gcode',topic:'compras',category:'automation',story:!!hour,hour,layout:'flow',title:'¿Quién aprobó esta compra?',body:'Solicitud, responsable y decisión en un mismo registro.',points:['Solicitud','Revisión','Decisión'],cta:'Cuéntanos tu proceso',example:true,source:'Ejemplo ilustrativo'};
 let script=programScript(plan,kind,'visual-review-v9-'+style,marketing.brand('gcode'));script.visual_scene_style=style;
 const key='visual-review-v9-'+style;
 try{script=await engine.preparePiece(script,key,'visual-review')}catch(e){if(e.code!=='WAITING_RESOURCE')throw e;await engine.running;script=await engine.preparePiece(script,key,'visual-review')}
 const dir=join(root,style);await mkdir(join(dir,'artifacts'),{recursive:true});await prepareBrandFeed(script,dir,root);await writeFile(join(dir,'script.json'),JSON.stringify(script,null,2));await writeFile(join(dir,'job.json'),JSON.stringify({kind}));
 await freezeImageRuntime('/app',dir);await run(process.execPath,[join(dir,'image-source/run.mjs'),dir]);
 const result=JSON.parse(await readFile(join(dir,'image-result.json'),'utf8'));console.log(JSON.stringify({style,kind,images:result.images.map(i=>({file:i.filename,sha256:i.sha256})),generations:script.rich_visual.generations}));
}
