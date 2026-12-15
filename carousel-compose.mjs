import opentype from 'opentype.js';
import './fontconfig.mjs';
import sharp from 'sharp';
import {writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {assertCarouselContent} from './carousel-content.mjs';
let fonts;
export async function loadFonts(){
 if(!fonts)fonts=Promise.all(['Montserrat.ttf','Montserrat-Black.ttf'].map(async name=>{const b=await readFile(new URL('./feed/brand/'+name,import.meta.url));const font=opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));if(name==='Montserrat.ttf'&&font.variation)font.variation.set({wght:550});return font})).catch(e=>{fonts=null;throw e});
 return fonts;
}
export async function wrap(text,size,width,max){
 const [,font]=await loadFonts(),lines=[];
 for(const paragraph of text.split('\n')){
  let line='';
  for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const next=line?line+' '+word:word;
   if(font.getAdvanceWidth(next,size)>width){if(!line)throw Error('Palabra demasiado ancha');lines.push(line);line=word}else line=next;
  }
  if(line)lines.push(line);
 }
 if(lines.length>max||lines.some(line=>font.getAdvanceWidth(line,size)>width))throw Error('El contenido no cabe: revisa el texto sin cortarlo');
 return lines;
}
export async function composeCarouselPage({page,index,total,brand,logo}){
 const dark=index%2===1,navy=/^#[a-f0-9]{6}$/i.test(brand.primary)?brand.primary:'#13244c',accent=/^#[a-f0-9]{6}$/i.test(brand.accent)?brand.accent:'#0088b8',bg=dark?navy:'#f7f9fc',ink=dark?'#ffffff':navy;
 const title=await wrap(page.titulo,65,920,3),body=await wrap(page.texto,34,920,4),example=await wrap(page.ejemplo,38,810,6);
 const [regular,bold]=await loadFonts();
 const tx=(lines,x,y,size,color,weight=700)=>lines.map((line,i)=>{const path=(weight>=700?bold:regular).getPath(line,x,y+i*(size+15),size);path.fill=color;return path.toSVG(2)}).join('');
 const titleY=190,bodyY=titleY+title.length*80+35,cardY=Math.max(590,bodyY+body.length*49+45);
 if(cardY+example.length*53+120>1135)throw Error('El ejemplo invade el pie; acorta la explicación');
 const logoMarkup=logo?`<image href="data:image/png;base64,${(await sharp(logo).resize(260,75,{fit:'inside'}).png().toBuffer()).toString('base64')}" x="90" y="1205" width="260" height="75" preserveAspectRatio="xMinYMid meet"/>`:tx([brand.name],90,1255,38,navy);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="${bg}"/>${tx(['GUÍA DE PROCESO'],80,90,24,ink)}${tx([`${index+1} / ${total}`],900,90,24,ink)}${tx(title,80,titleY,65,ink)}${tx(body,80,bodyY,34,ink,500)}<rect x="80" y="${cardY}" width="920" height="${example.length*53+120}" rx="28" fill="${dark?'#ffffff':'#e7eff7'}"/><rect x="80" y="${cardY+28}" width="7" height="${example.length*53+64}" fill="${accent}"/>${tx(['EJEMPLO ILUSTRATIVO'],120,cardY+50,21,'#3d5369')}${tx(example,120,cardY+112,38,navy)}<rect y="1180" width="1080" height="170" fill="white"/>${logoMarkup}${tx([(brand.website||'').replace(/^https?:\/\//,'')],680,1250,24,navy,500)}<rect x="80" y="1150" width="${920*(index+1)/total}" height="5" fill="${accent}"/></svg>`;
 return sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer();
}
export async function executeContentCarousel(s,dir){
 assertCarouselContent(s.slides);
 const brand=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),logo=brand.logo_resource_id?await readFile(join(dir,'brand-logo')):null,images=[];
 for(const [index,page] of s.slides.entries()){
  const bytes=await composeCarouselPage({page,index,total:s.slides.length,brand,logo}),filename=`pagina-${index+1}.jpg`;
  await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:index+1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,brand,images,caption:s.caption,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1350,caption:s.caption,content_type:'image/jpeg'};
}
