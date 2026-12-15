import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {loadFonts,wrap} from './carousel-compose.mjs';
import {similarity} from './editorial.mjs';

export const storyInstructions=`Para historia_social: UNA idea por historia, no un carrusel comprimido. Headline de hasta 65 caracteres; subline de 10 a 22 palabras y hasta 150 caracteres que indique una acción y qué datos o criterio revisar. Devuelve ejemplo como campo raíz: hasta 120 caracteres, máximo tres líneas de campos y valores concretos. El ejemplo aporta contexto distinto al subtítulo; no lo repitas ni dibujes una ventana con rayas grises. Usa situaciones hipotéticas claramente ilustrativas, nunca testimonios, funciones instaladas ni resultados inventados. Un único CTA de hasta 45 caracteres relacionado con el problema. Studio compone la ficha con texto legible en 9:16 y zonas seguras; no necesita comprar una imagen decorativa. Devuelve slides vacío.`;

export function assertStoryContent(s){
 if(typeof s.subtitulo!=='string'||s.subtitulo.trim().split(/\s+/).length<10)throw Error('Historia superficial: explica una acción y qué revisar');
 if(typeof s.ejemplo!=='string'||!s.ejemplo.trim()||s.ejemplo.length>120||s.ejemplo.split('\n').length>3)throw Error('La historia necesita un ejemplo de hasta 120 caracteres y tres líneas');
 if(similarity(s.subtitulo,s.ejemplo)>.8)throw Error('El ejemplo de la historia repite la explicación');
}

export async function composeContentStory(s,brand,logo){
 assertStoryContent(s);
 const navy=/^#[a-f0-9]{6}$/i.test(brand.primary)?brand.primary:'#14244c',accent=/^#[a-f0-9]{6}$/i.test(brand.accent)?brand.accent:'#008dbb';
 const title=await wrap(s.titular,70,920,3),body=await wrap(s.subtitulo,38,920,4),example=await wrap(s.ejemplo,42,810,5),action=await wrap(s.cta,34,840,2);
 const [regular,bold]=await loadFonts();
 const tx=(lines,x,y,size,color,weight=700)=>lines.map((line,i)=>{const path=(weight>=700?bold:regular).getPath(line,x,y+i*(size+15),size);path.fill=color;return path.toSVG(2)}).join('');
 const bodyY=350+title.length*85+40,cardY=Math.max(800,bodyY+body.length*53+50),cardBottom=cardY+example.length*57+130;
 if(cardBottom>1390)throw Error('La historia invade el cierre: acorta el ejemplo');
 const mark=logo?`<image href="data:image/png;base64,${(await sharp(logo).resize(260,72,{fit:'inside'}).png().toBuffer()).toString('base64')}" x="80" y="1560" width="260" height="72" preserveAspectRatio="xMinYMid meet"/>`:tx(await wrap(brand.name,32,400,1),80,1610,32,navy);
 const contact=await wrap((brand.contact||brand.website||'').replace(/^https?:\/\//,''),24,520,1);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#f7f9fc"/>${tx(['UNA DECISIÓN CON CONTEXTO'],80,240,25,navy)}<rect x="80" y="275" width="120" height="7" fill="${accent}"/>${tx(title,80,350,70,navy)}${tx(body,80,bodyY,38,navy,500)}<rect x="80" y="${cardY}" width="920" height="${cardBottom-cardY}" rx="30" fill="${navy}"/>${tx(['EJEMPLO ILUSTRATIVO'],120,cardY+52,23,'#ffffff')}${example.map((line,i)=>`<rect x="115" y="${cardY+76+i*57}" width="6" height="36" fill="${accent}"/>`+tx([line],140,cardY+110+i*57,42,'#ffffff')).join('')}<rect x="80" y="1430" width="920" height="${action.length*49+28}" rx="20" fill="${navy}"/>${tx(action,120,1476,34,'#ffffff')}${mark}${tx(contact,480,1610,24,navy,500)}</svg>`;
 return sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer();
}

export async function executeContentStory(s,dir){
 const brand=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),logo=brand.logo_resource_id?await readFile(join(dir,'brand-logo')):null;
 const bytes=await composeContentStory(s,brand,logo),filename='pagina-1.jpg',images=[{index:1,filename,width:1080,height:1920,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}];
 await writeFile(join(dir,'artifacts',filename),bytes);
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,brand,images,caption:s.caption,review:'pending',story_design:{version:'content-first-v1',safe_top:180,safe_bottom:280}}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1920,caption:s.caption,content_type:'image/jpeg'};
}
