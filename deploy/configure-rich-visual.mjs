import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {Marketing} from '../marketing.mjs';
import {ImageLines} from '../image-lines.mjs';
import {Budget} from '../budget.mjs';

// Run only with the Studio process stopped, or against an isolated review root.
export async function configureRichVisual({root='/app',assetRoot='/app/assets',sourceState=join(root,'.studio-state'),budgetState=join(root,'.studio-state')}={}){
 const marketing=await new Marketing(root).init();
 const original=JSON.parse(await readFile(join(sourceState,'marketing/state.json'),'utf8')).brands.find(b=>b.id==='gcode');
 const logo=await marketing.upload({brand_id:'gcode',name:'Logotipo original GCODE',filename:'gcode-logo-color.png',rights_confirmed:true,rights:'Identidad original existente de GCODE'},await readFile(join(assetRoot,'gcode-logo-color.png')),'visual-upgrade-v9');
 await marketing.saveBrand({...original,logo_resource_id:logo.id},'visual-upgrade-v9');
 const settings=JSON.parse(await readFile(join(sourceState,'image-lines/settings.json'),'utf8')),lines=JSON.parse(await readFile(join(sourceState,'image-lines/lines.json'),'utf8')),base=lines.find(l=>l.id===settings.default_line_id);
 if(!base)throw Error('Falta una configuración de proveedor existente');
 const engine=await new ImageLines(root,{marketing,budget:new Budget(budgetState)}).init();
 for(const style of ['3d','photo']){
  const asset=await marketing.upload({brand_id:'gcode',name:'Referencia visual aprobada · '+style,filename:`gcode-${style}-reference-v9.png`,rights_confirmed:true,rights:'Imagen generada y revisada en la conversación de mejora visual de Studio'},await readFile(join(assetRoot,`gcode-${style}-reference-v9.png`)),'visual-upgrade-v9');
  const id=`gcode-contexto-${style}-v9`,prior=engine.lines.find(l=>l.id===id);
  await engine.saveLine({...base,id,name:style==='3d'?'GCODE · procesos 3D con contexto':'GCODE · fotografía comercial',version:prior?.version,instructions:'Escena específica para cada tema. Referencia de calidad visual; no copiar encabezados, logotipos ni CTA.',reference_asset_ids:[asset.id],size:'1024x1024',quality:'high'},'visual-upgrade-v9');
 }
 return {marketing,engine};
}
