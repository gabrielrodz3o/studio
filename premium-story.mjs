import './fontconfig.mjs';
import {renderCleanPremium} from './clean-premium.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function width(s,size){return (await sharp({text:{text:esc(s),font:'GcodeDisplay 800 '+size,rgba:true}}).metadata()).width}
async function fit(value,maxWidth,maxLines,start,min){for(let size=start;size>=min;size-=2){const lines=[];for(const paragraph of value.split('\n')){let first=true;for(const word of paragraph.split(/\s+/)){if(first){lines.push(word);first=false;}else if(await width(lines.at(-1)+' '+word,size)<=maxWidth)lines[lines.length-1]+=' '+word;else lines.push(word)}}if(lines.length<=maxLines&&(await Promise.all(lines.map(s=>width(s,size)))).every(w=>w<=maxWidth))return {lines,size};}throw Error('Acorta el texto para conservar la legibilidad: '+value)}
const titles={cotizaciones:'Cotizaste.\n¿Y el seguimiento?','equipo-proceso':'Primero el proceso.\nDespués el software.',respaldo:'Una copia no basta.\nPrueba recuperarla.','datos-definicion':'Misma cifra. ¿Mismo significado?','app-conexion':'Sin señal. ¿Qué hace tu app?','web-servicios':'Te buscan. ¿Entienden qué haces?','erp-compra':'Lo recibido, ¿es lo que pediste?','seguridad-acceso':'Cada acceso debe tener un responsable.'};
export const premiumStoryPolicy={version:6,layouts:['flow','checklist','focus'],safe_top:180,safe_bottom:280,generated_hero_assets:true,recurring_image_generation:false};
export async function renderPremiumStory(s,dir){return renderCleanPremium(s,dir);
 const p=s.editorial,b=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8')),light=p.layout==='checklist',ink=light?'#08233d':'#f6f9fc',accent=s.brand_id==='comandpos'?'#ef682f':light?'#006c70':'#12d4e6',muted=light?'#4d6472':'#b7cad9';
 const title=await fit(p.semantic_visual?s.titular:(titles[p.topic]||s.titular),908,3,72,54),support=await fit(p.semantic_visual?s.subtitulo:p.points[p.hour===18?2:0],908,p.semantic_visual?2:1,30,24);
 const keyword=s.brand_id==='comandpos'?'DEMO':p.topic==='cotizaciones'?'SEGUIMIENTO':p.category==='app'?'APP':p.category==='web'?'WEB':p.category==='erp'?'SISTEMA':'PROCESO';
 const ctaText=p.hour===13?s.cta:`Escríbenos «${keyword}»`,cta=await fit(ctaText,830,2,40,32);
 const image=await readFile(join(dir,'editorial-assets',p.asset?p.asset+'.webp':'premium-hero.png')),sha=createHash('sha256').update(image).digest('hex');
 const img=await sharp(image).resize(1040,740,{fit:'inside'}).png().toBuffer();
 const txt=(t,x,y,size,color=ink,weight=700)=>`<text x="${x}" y="${y}" font-family="Montserrat" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(t)}</text>`;
 const block=(f,x,y,color)=>f.lines.map((t,i)=>txt(t,x,y+i*f.size*1.23,f.size,color)).join('');
 let brand=txt(s.brand_id==='gcode'?'GCODE':'ComandPOS',86,226,43);try{const logo=await sharp(await readFile(join(dir,'brand-logo'))).resize(280,64,{fit:'inside'}).png().toBuffer();brand=`<image href="data:image/png;base64,${logo.toString('base64')}" x="86" y="180" width="280" height="64" preserveAspectRatio="xMinYMid meet"/>`;}catch(e){if(e.code!=='ENOENT')throw e}
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><radialGradient id="light" cx="72%" cy="52%" r="72%"><stop stop-color="${light?'#ffffff':'#143f55'}"/><stop offset="1" stop-color="${light?'#f2ebe2':'#06172a'}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#light)"/>`+brand+txt(s.brand_id==='gcode'?'SOFTWARE PARA EMPRESAS':'COMANDPOS · BY GCODE',86,272,20,muted);
 svg+=title.lines.map((t,i)=>txt(t,86,372+i*title.size*1.23,title.size,i===title.lines.length-1?accent:ink)).join('');if(p.layout!=='flow'||p.asset||p.semantic_visual)svg+=block(support,86,625,muted);
 svg+=`<image href="data:image/png;base64,${img.toString('base64')}" x="${p.layout==='flow'&&!p.asset&&!p.semantic_visual?-120:20}" y="${p.layout==='flow'&&!p.asset&&!p.semantic_visual?620:680}" width="${p.layout==='flow'&&!p.asset&&!p.semantic_visual?1320:1040}" height="${p.layout==='flow'&&!p.asset&&!p.semantic_visual?800:700}" preserveAspectRatio="xMidYMid meet"/>`;
 if(p.layout==='flow'&&!p.asset&&!p.semantic_visual){const label=await fit(p.points[p.hour===18?2:0],290,2,32,26);svg+=block(label,465,1010,'#09283e');}
 svg+=txt(p.asset?'Captura de referencia · Según configuración':(p.semantic_visual?'Prototipo ilustrativo · No es una captura de producto':'Concepto ilustrativo'),86,1418,20,muted,500);
 svg+=`<path d="M86 1460 H994" stroke="${accent}" stroke-opacity=".25"/>`+block(cta,86,1530,accent);
 svg+=txt((b.website||'https://gcoderd.com').replace(/^https:\/\//,''),86,1640,29,ink);
 svg+='</svg>';
 const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename='pagina-1.jpg';await writeFile(join(dir,'artifacts',filename),bytes);
 const images=[{index:1,filename,width:1080,height:1920,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}];
 const checks={...premiumStoryPolicy,layout:p.layout,hero_sha256:sha,title_size:title.size,title_lines:title.lines.length,cta_lines:cta.lines.length};
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,caption:s.caption,images,visual_direction:'gcode-premium-v6',checks,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1920,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Texto medido','Margen inferior 280 px','Recurso visual congelado','Una llamada a la acción']}};
}

export {fit as fitPremiumText};
