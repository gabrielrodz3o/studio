import {renderIdentity} from './identity-v2.mjs';
import {renderBusiness} from './business-render.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {wrap,loadFonts} from './carousel-compose.mjs';
import {richVisualPolicy} from './rich-visual.mjs';

export function validateRichVisual(s){
 if(!s.rich_visual)return;
 const n=s.tipo==='carrusel'?s.slides.length:1,r=s.rich_visual;
 if(s.brand_id!=='gcode'||r.version!==9||!Array.isArray(r.resources)||r.resources.length!==n||new Set(r.resources).size!==n||r.resources.some(id=>!/^[a-f0-9-]{36}$/.test(id))||s.resource_id!==r.resources[0]||(s.tipo==='carrusel'&&s.slides.some((p,i)=>p.resource_id!==r.resources[i])))throw Error('Escenas de la pieza incompletas o repetidas');
}
export async function renderRichVisual(s,dir){
 validateRichVisual(s);
 if(s.editorial?.identity_version===2)return renderIdentity(s,dir);
 if(s.editorial?.content_revision===10)return renderBusiness(s,dir);
 const b=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),story=s.tipo==='historia_social',H=story?1920:1350,navy='#14244c',accent='#06b6df',images=[],checks=[];
 let whiteLogo=false,logoSource;try{logoSource=await readFile(join(dir,'editorial-assets/gcode-logo-white.png'));whiteLogo=true}catch(e){if(e.code!=='ENOENT')throw e;logoSource=await readFile(join(dir,'brand-logo'))}const logo=await sharp(logoSource).resize(260,72,{fit:'inside'}).png().toBuffer();
 const [regular,bold]=await loadFonts(),tx=(lines,x,y,size,color,weight=700)=>lines.map((line,i)=>{const p=(weight>=700?bold:regular).getPath(line,x,y+i*(size+13),size);p.fill=color;return p.toSVG(2)}).join('');
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}],titleY=story?280:130,footer=story?1460:1105;
 for(const [i,page] of pages.entries()){
  const title=await wrap(page.titulo,62,920,3),body=await wrap(page.texto,30,920,4),bodyY=titleY+title.length*75+14,artY=bodyY+body.length*43+26,artH=footer-artY-30;
  if(artH<(story?500:350))throw Error('Acorta el texto para mantener la ilustración protagonista');
  const hero=await readFile(join(dir,s.tipo==='carrusel'?'brand-photo-'+i:'brand-photo'));
  const art=await sharp(hero).resize(1000,Math.round(artH),{fit:'contain',background:navy}).png().toBuffer();
  const action=await wrap(s.cta,30,860,2),logoY=story?1550:1220;
  const uri=logo.toString('base64');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${H}"><rect width="1080" height="${H}" fill="${navy}"/>${title.map((t,n)=>tx([t],80,titleY+n*75,62,n===title.length-1?accent:'#ffffff')).join('')}${tx(body,80,bodyY,30,'#d8e5f1',500)}<image href="data:image/png;base64,${art.toString('base64')}" x="40" y="${artY}" width="1000" height="${artH}"/>${tx(['Ejemplo ilustrativo'],80,footer-8,18,'#d8e5f1',500)}<rect x="80" y="${footer+12}" width="920" height="${action.length*43+20}" rx="25" fill="${accent}"/>${tx(action,110,footer+48,30,navy)}${whiteLogo?'':`<rect x="70" y="${logoY-4}" width="290" height="82" rx="10" fill="#ffffff"/>`}<image href="data:image/png;base64,${uri}" x="85" y="${logoY}" width="260" height="72" preserveAspectRatio="xMinYMid meet"/>${tx(await wrap((b.website||'gcoderd.com').replace(/^https?:\/\//,'').replace(/\/$/,''),23,500,1),560,logoY+45,23,'#ffffff',500)}</svg>`;
  const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename=`pagina-${i+1}.jpg`;await writeFile(join(dir,'artifacts',filename),bytes);
  images.push({index:i+1,filename,width:1080,height:H,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});checks.push({page:i+1,hero_height:artH,hero_sha256:createHash('sha256').update(hero).digest('hex'),title_lines:title.length,body_lines:body.length});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,visual_direction:'gcode-meaningful-3d-v9',policy:richVisualPolicy,checks,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:H,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:['Revisar los rótulos dentro de la ilustración generada antes de aprobar.'],checks:['Escena distinta por página','Texto principal medido','Logo original','Márgenes de Instagram']}};
}
