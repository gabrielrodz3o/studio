import {feedArtwork} from './business-art.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {wrap,loadFonts} from './carousel-compose.mjs';
import {checkBusinessPlan} from './business-program.mjs';

async function fit(value,width,lines,start,min){
 for(let size=start;size>=min;size-=2){
  try{return {lines:await wrap(value,size,width,lines),size}}catch(e){if(size===min)throw e}
 }
 throw Error('Texto fuera de margen');
}
export async function businessLayout(s){
 const p=s.editorial,story=p.story;
 checkBusinessPlan(p);
 if(s.titular!==p.title||s.subtitulo!==p.body||s.cta!==p.cta||s.brand_id!=='gcode')throw Error('Revisa el texto antes de publicar');
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}];
 const out=[];
 for(const [i,page] of pages.entries()){
  if(i===4&&p.business_feed){if(page.titulo!==p.cta||page.texto!==p.service)throw Error('Cierre fuera de secuencia')}else if(page.titulo!==(i?p.points[i-1]:p.title)||page.texto!==(i?p.step_details[i-1]:p.body))throw Error('Paso fuera de secuencia');
  const title=await fit(page.titulo,920,3,story?70:62,44);
  const body=await fit(page.texto,920,3,story?38:34,28);
  const action=await fit(p.cta,920,2,story?40:34,30);
  const rows=await Promise.all(p.points.map(v=>fit(v,730,1,40,30)));
  const details=story?await Promise.all(p.step_details.map(v=>fit(v,730,2,32,26))):[];
  const bodyEnd=(story?240:92)+100+(title.lines.length-1)*(title.size+10)+body.size+38+(body.lines.length-1)*(body.size+10);
  if((story?1330:1015)-bodyEnd-54<370)throw Error('Diagrama fuera de margen');
  out.push({title,body,rows,action,details});
 }
 return out;
}
export async function renderBusiness(s,dir){
 const p=s.editorial,story=p.story,H=story?1920:1350,photo=p.visual==='context';
 const layouts=await businessLayout(s);
 if(p.business_feed===11)return feedArtwork(s,dir,layouts);
 const [regular,bold]=await loadFonts();
 const ink='#122549',cyan='#4ae5ef',white='#ffffff',light='#cfdfef';
 const text=(v,x,y,size,color=white,strong=true)=>{
  const path=(strong?bold:regular).getPath(v,x,y,size);
  path.fill=color;return path.toSVG(2);
 };
 const lines=(a,y,color,strong=true)=>a.lines.map((v,i)=>text(v,80,y+i*(a.size+10),a.size,color,strong)).join('');
 const box=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const image=(buf,x,y,w,h)=>`<image href="data:image/png;base64,${buf.toString('base64')}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMinYMid meet"/>`;
 const logo=await sharp(join(dir,'editorial-assets/gcode-logo-white.png')).resize(225,68,{fit:'inside'}).png().toBuffer();
 const images=[],checks=[];
 for(const [i,{title,body,rows,action,details}] of layouts.entries()){
  const y=story?240:92,ty=y+100;
  const by=ty+(title.lines.length-1)*(title.size+10)+body.size+38;
  const top=by+(body.lines.length-1)*(body.size+10)+54;
  const end=story?1330:1015, bottom=story?1615:1290;
  if(end-top<370)throw Error('La demostración no cabe en el área segura');
  let svg=box(0,0,1080,H,ink)+box(80,y-23,40,23,cyan,6)+text(p.sector.toUpperCase(),138,y,28,cyan);
  svg+=text(story?(photo?'01 / 02':'02 / 02'):s.tipo==='carrusel'?'0'+(i+1)+' / 04':'GUÍA',850,y,26,light);
  svg+=lines(title,ty,white)+lines(body,by,light,false);
  if(photo){
   const hero=await sharp(join(dir,'brand-photo')).resize(920,end-top,{fit:'cover',position:'attention'}).png().toBuffer();
   svg+=image(hero,80,top,920,end-top);
  }else{
   const rowH=Math.floor((end-top-16)/3);
   for(let j=0;j<3;j++){
    const active=i?j===i-1:j===2,ry=top+j*(rowH+8),mid=ry+rowH/2;
    svg+=box(80,ry,920,rowH,active?cyan:'#20395e',24);
    svg+=text('0'+(j+1),126,mid+13,34,active?ink:cyan);
    const labelY=mid+(story?-30:14);
    svg+=text(p.points[j],230,labelY,rows[j].size,active?ink:white);
    if(story)svg+=details[j].lines.map((v,k)=>text(v,230,labelY+46+k*38,details[j].size,active?ink:light,false)).join('');
   }
  }
  const final=i===layouts.length-1;
  svg+=text('Ejemplo ilustrativo',80,end+38,24,light,false);
  svg+=final?lines(action,end+100,cyan):text('Desliza para ver el siguiente paso',80,end+103,35,cyan);
  svg+=image(logo,80,bottom-68,225,68)+text('gcoderd.com',770,bottom-22,28,white,false);
  const bytes=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${H}">${svg}</svg>`)).jpeg({quality:94}).toBuffer();
  const filename='pagina-'+(i+1)+'.jpg';
  await writeFile(join(dir,'artifacts',filename),bytes);
  images.push({index:i+1,filename,width:1080,height:H,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
  checks.push({page:i+1,case_key:p.case_key,visual:p.visual,top,end,title_lines:title.lines.length,body_lines:body.lines.length});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,checks,review:'pending',visual_direction:'gcode-business-v10'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:H,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:photo?['Revisar los rótulos dentro de la ilustración generada antes de aprobar.']:[],checks:['Caso y pasos verificados','Texto medido','Logo original','Márgenes de Instagram']}};
}
