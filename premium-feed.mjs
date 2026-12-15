import sharp from 'sharp';
import {renderCleanPremium} from './clean-premium.mjs';
import {readFile,writeFile} from 'node:fs/promises';import {join} from 'node:path';import {createHash} from 'node:crypto';
import {fitPremiumText as fit} from './premium-story.mjs';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function renderPremiumFeed(s,dir){return renderCleanPremium(s,dir);
 const p=s.editorial,b=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),light=p.layout==='checklist',ink=light?'#08233d':'#f6f9fc',accent=s.brand_id==='comandpos'?'#df5b24':light?'#006c70':'#12d4e6',muted=light?'#4d6472':'#b7cad9';
 const capture=!!p.asset,hero=await readFile(join(dir,'editorial-assets',capture?p.asset+'.webp':'premium-hero.png')),heroHash=createHash('sha256').update(hero).digest('hex');
 const img=await sharp(hero).resize(1320,900,{fit:'inside'}).png().toBuffer(),imageUri='data:image/png;base64,'+img.toString('base64');
 const keyword=s.brand_id==='comandpos'?'DEMO':p.topic==='cotizaciones'?'SEGUIMIENTO':p.category==='app'?'APP':p.category==='web'?'WEB':p.category==='erp'?'SISTEMA':'PROCESO';
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}],images=[],checks=[];
 const txt=(t,x,y,size,color=ink,weight=700)=>`<text x="${x}" y="${y}" font-family="Montserrat" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(t)}</text>`;
 const block=(f,x,y,color)=>f.lines.map((t,i)=>txt(t,x,y+i*f.size*1.23,f.size,color)).join('');
 let logo='';try{const bytes=await sharp(await readFile(join(dir,'brand-logo'))).resize(240,60,{fit:'inside'}).png().toBuffer();logo=`<image href="data:image/png;base64,${bytes.toString('base64')}" x="86" y="64" width="240" height="60" preserveAspectRatio="xMinYMid meet"/>`;}catch(e){if(e.code!=='ENOENT')throw e}
 for(const [i,page] of pages.entries()){
  const detail=pages.length>1&&i>0&&i<pages.length-1,last=pages.length>1&&i===pages.length-1;
  const title=await fit(page.titulo,908,3,detail?72:68,48),body=await fit(page.texto,908,3,30,25);
  const footerText=pages.length===1||last?`Escríbenos «${keyword}»`:i===0?'Desliza: tres pasos para revisar':'Sigue con el próximo paso';
  const cta=await fit(footerText,880,2,36,30);
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><radialGradient id="bg" cx="75%" cy="58%" r="80%"><stop stop-color="${light?'#ffffff':'#153f54'}"/><stop offset="1" stop-color="${light?'#f2ebe2':'#06172a'}"/></radialGradient></defs><rect width="1080" height="1350" fill="url(#bg)"/>`+(logo||txt(s.brand_id==='gcode'?'GCODE':'ComandPOS',86,110,36))+txt(s.brand_id==='gcode'?'SOFTWARE PARA EMPRESAS':'COMANDPOS · BY GCODE',86,151,18,muted);
  if(detail)svg+=txt('PASO '+String(i).padStart(2,'0')+' / 03',86,221,24,accent);
  const y=detail?317:249;
  svg+=title.lines.map((t,n)=>txt(t,86,y+n*title.size*1.23,title.size,n===title.lines.length-1?accent:ink)).join('');
  const bodyY=Math.max(detail?525:474,y+(title.lines.length-1)*title.size*1.23+68);svg+=block(body,86,bodyY,muted);
  const top=Math.max(detail?655:560,bodyY+(body.lines.length-1)*body.size*1.23+55),height=1045-top;
  if(height<350)throw Error('El texto deja poco espacio para el recurso visual');
  if(detail&&!p.semantic_visual){svg+=txt(String(i).padStart(2,'0'),86,top+270,190,accent)+`<image href="${imageUri}" x="410" y="${top}" width="610" height="${height}" preserveAspectRatio="xMidYMid meet"/>`;}
  else {svg+=`<image href="${imageUri}" x="${p.layout==='flow'&&!capture&&!p.semantic_visual?-120:40}" y="${top}" width="${p.layout==='flow'&&!capture&&!p.semantic_visual?1320:1000}" height="${height}" preserveAspectRatio="xMidYMid meet"/>`;}
  if(!detail&&p.layout==='flow'&&!capture&&!p.semantic_visual){const label=await fit(({app:'Tu app',web:'Tu web',erp:'Tu sistema',automation:'Tu proceso'})[p.category]||'Tu proceso',190,1,26,22);svg+=block(label,490,top+height*.53,'#09283e');}
  svg+=txt(capture?'Captura de referencia · Según configuración':(p.semantic_visual?'Prototipo ilustrativo · No es una captura de producto':'Concepto ilustrativo'),86,1086,18,muted,500)+`<path d="M86 1110 H994" stroke="${accent}" stroke-opacity=".3"/>`+block(cta,86,1170,accent)+txt((b.website||'https://gcoderd.com').replace(/^https:\/\//,''),86,1270,26);
  if(pages.length>1)svg+=txt(`${i+1} / ${pages.length}`,895,1270,23,muted);
  svg+='</svg>';const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename=`pagina-${i+1}.jpg`;await writeFile(join(dir,'artifacts',filename),bytes);
  images.push({index:i+1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});checks.push({title_size:title.size,title_lines:title.lines.length,body_size:body.size,hero_height:height,page_role:detail?'step':last?'closing':'cover'});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,visual_direction:'gcode-premium-feed-v6',hero_sha256:heroHash,checks,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1350,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Formato 4:5','Texto medido','Una idea por diapositiva','Recursos visuales congelados']}};
}
