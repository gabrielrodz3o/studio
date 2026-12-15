import {renderIdentity} from './identity-v2.mjs';
import {renderBusiness} from './business-render.mjs';
import {renderPremiumFeed} from './premium-feed.mjs';
import {renderPremiumStory} from './premium-story.mjs';
import './fontconfig.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const measure=async(t,size)=> (await sharp({text:{text:esc(t),font:'Montserrat Bold '+size,rgba:true}}).metadata()).width;
async function fit(value,maxWidth,maxLines,start,min=26){
 for(let size=start;size>=min;size-=2){const lines=[];for(const word of String(value).split(/\s+/)){const next=lines.length?lines.at(-1)+' '+word:word;if(lines.length&&await measure(next,size)>maxWidth)lines.push(word);else if(lines.length)lines[lines.length-1]=next;else lines.push(word)}if(lines.length<=maxLines&&(await Promise.all(lines.map(t=>measure(t,size)))).every(w=>w<=maxWidth))return {lines,size};}
 throw Error('Texto fuera del espacio legible: '+value);
}
export function validateProgram(s){
 const p=s.editorial;if(!p?.studio_v2)return;
 if(!['gcode','comandpos'].includes(s.brand_id)||p.brand_id!==s.brand_id||!['flow','checklist','focus'].includes(p.layout)||!Array.isArray(p.points)||p.points.length!==3||p.points.some(v=>typeof v!=='string'||v.length>60))throw Error('Programa editorial inválido');
 if(p.story&&(![13,18].includes(p.hour)||s.tipo!=='historia_social'))throw Error('Historia del programa inválida');
 if(p.asset&&!['mesas','cocina','cuenta','cuentaxcobrar','reporteBI'].includes(p.asset))throw Error('Captura no aprobada');
}
export async function renderProgram(s,dir){
 validateProgram(s);if(s.editorial?.identity_version===2)return renderIdentity(s,dir);if(s.brand_id==='gcode'&&s.editorial?.content_revision===10)return renderBusiness(s,dir);if(s.tipo==='historia_social')return renderPremiumStory(s,dir);if(['imagen','carrusel'].includes(s.tipo))return renderPremiumFeed(s,dir);const p=s.editorial,b=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),h=s.tipo==='historia_social'?1920:1350,story=h===1920;
 const dark=p.layout==='flow',bg=dark?'#0b1930':'#f3f6fb',ink=dark?'#f8fafc':'#101d36',muted=dark?'#b9c7da':'#4c5a70',accent=s.brand_id==='gcode'?(dark?'#18c9e8':'#2e4fe0'):'#ff6b35',card=dark?'#182e50':'#ffffff';
 const top=story?180:72,footer=story?1510:1100,images=[],checks=[];
 const rect=(x,y,w,hh,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${c}"/>`;
 const txt=(value,x,y,size,c=ink,weight=700)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Montserrat" font-size="${size}" font-weight="${weight}">${esc(value)}</text>`;
 const block=(f,x,y,c=ink)=>f.lines.map((t,i)=>txt(t,x,y+i*f.size*1.25,f.size,c)).join('');
 let logo='';try{const data=await sharp(await readFile(join(dir,'brand-logo'))).resize(260,65,{fit:'inside'}).png().toBuffer();logo=`<image href="data:image/png;base64,${data.toString('base64')}" x="76" y="${top}" width="260" height="65" preserveAspectRatio="xMinYMid meet"/>`;}catch(e){if(e.code!=='ENOENT')throw e;}
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}];
 for(const [index,page] of pages.entries()){
  const title=await fit(page.titulo,928,3,story?76:68,44),body=await fit(page.texto,928,3,34,30),cta=await fit(s.cta,900,2,34,28);
  const titleY=top+174,bodyY=titleY+title.lines.length*title.size*1.25+28,contentY=Math.max(story?700:550,bodyY+body.lines.length*body.size*1.25+48);
  let svg=rect(0,0,1080,h,bg)+(logo||txt(s.brand_id==='gcode'?'GCODE':'ComandPOS by GCODE',76,top+42,36))+txt(s.brand_id==='gcode'?'SOFTWARE PARA EMPRESAS':'OPERACIÓN DE RESTAURANTES',76,top+97,18,muted)+block(title,76,titleY)+block(body,76,bodyY,muted);
  let capture=null;if(p.asset){capture=await readFile(join(dir,'editorial-assets',p.asset+'.webp'));}
  if(capture){
   const area=footer-contentY-175;if(area<250)throw Error('La captura necesita más espacio');
   const buf=await sharp(capture).resize(900,Math.floor(area),{fit:'inside'}).png().toBuffer();
   svg+=rect(76,contentY,928,area+24,card,22)+`<image href="data:image/png;base64,${buf.toString('base64')}" x="90" y="${contentY+12}" width="900" height="${area}" preserveAspectRatio="xMidYMid meet"/>`;
   svg+=block(await fit(p.points[index%3],900,2,32,28),90,contentY+area+82,muted);
  }else{
   const available=footer-contentY-100,cell=Math.floor(available/3),gap=18;
   if(cell<110)throw Error('El contenido necesita más espacio');
   for(let i=0;i<3;i++){
    const y=contentY+i*cell,f=await fit(p.points[i],730,2,36,30);
    svg+=rect(76,y,928,cell-gap,card,20)+rect(100,y+22,58,58,accent,p.layout==='focus'?29:14)+(p.layout==='checklist'?`<path d="M114 ${y+51} l10 10 l21 -23" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:txt(String(i+1).padStart(2,'0'),111,y+62,27,dark?'#07162d':'#fff'))+block(f,185,y+58+(cell>180?20:0));
   }
  }
  const note=p.asset?'Captura de referencia · Funciones según configuración':p.example?'Ejemplo de proceso · Alcance por definir':'Guía para revisar con tu equipo';
  svg+=txt(note,76,footer-42,19,muted)+rect(76,footer-10,928,4,accent)+block(cta,76,footer+48,accent)+txt((b.website||'https://gcoderd.com').replace('https://',''),76,footer+150,25)+txt(s.tipo==='carrusel'?`${index+1} / ${pages.length}`:'',900,footer+150,22,muted);
  const bytes=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}">${svg}</svg>`)).jpeg({quality:95}).toBuffer(),filename=`pagina-${index+1}.jpg`;
  await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:index+1,filename,width:1080,height:h,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});checks.push({title_size:title.size,body_size:body.size,title_lines:title.lines.length,layout:p.layout,safe_top:top,safe_bottom:h-footer-150});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,program_version:2,checks,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:h,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Texto medido','Margen de historias','Captura sin deformar','Marca y fuente registradas']}};
}
