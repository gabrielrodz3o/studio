import './fontconfig.mjs';
import sharp from 'sharp';import {readFile,writeFile} from 'node:fs/promises';import{join}from'node:path';import{createHash}from'node:crypto';import{dgiiContent,DGII_CHECKLIST,DGII_REQUIREMENTS}from'./dgii-content.mjs';
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateDgii(s){if(!s.dgii)return;const p=dgiiContent(s.dgii.date);if(s.dgii_cover&&(!['calendar','visual-line'].includes(s.dgii_cover.kind)||s.dgii_cover.deadline!==p.deadline||s.dgii_cover.asset_id!==s.resource_id))throw Error('Portada DGII fuera de contexto');if(s.tipo!=='carrusel'||s.brand_id!=='comandpos'||JSON.stringify(p)!==JSON.stringify(s.dgii)||s.slides.length!==3)throw Error('Contenido DGII alterado o fuera de vigencia')}
// Measure actual font widths; long daily topics must fail visibly, never run off the image.
export async function dgiiText(value,x,y,{size=32,width=920,color='#14233b',weight=600,maxLines=3}={}){
 const lines=[];for(const word of String(value).split(/\s+/)){const candidate=lines.length?lines.at(-1)+' '+word:word;const m=await sharp({text:{text:e(candidate),font:`Montserrat Bold ${size}`,rgba:true}}).metadata();if(m.width>width&&lines.length)lines.push(word);else if(lines.length)lines[lines.length-1]=candidate;else lines.push(word)}
 if(lines.length>maxLines)throw Error('Texto DGII excede su espacio: '+value);
 for(const line of lines){const m=await sharp({text:{text:e(line),font:`Montserrat Bold ${size}`,rgba:true}}).metadata();if(m.width>width)throw Error('Texto DGII demasiado ancho')}
 return lines.map((line,i)=>`<text x="${x}" y="${y+i*(size+12)}" font-family="Montserrat" font-size="${size}" font-weight="${weight}" fill="${color}">${e(line)}</text>`).join('');
}
export async function executeDgii(s,dir){
 validateDgii(s);const b=JSON.parse(await readFile(join(dir,'brand-profile.json'))),p=s.dgii,images=[],navy=b.primary,orange=b.accent,visible=[];
 const photo=await sharp(await readFile(join(dir,'brand-photo'))).resize(920,470,{fit:'cover',position:'centre'}).png().toBuffer(),logo=await sharp(await readFile(join(dir,'brand-logo'))).resize(300,80,{fit:'inside'}).png().toBuffer();
 const text=async(value,x,y,opts={})=>{visible.push(value);return dgiiText(value,x,y,{color:navy,...opts})};
 const count=p.days_left===0?'Hoy vence el plazo':p.days_left===1?'Falta 1 día':`Faltan ${p.days_left} días`;
 for(let i=0;i<3;i++){
 let body='';visible.length=0;
 if(s.dgii_design_version>=6&&s.dgii_cover?.kind==='visual-line'){const out=await visualDgiiPage(s,b,await readFile(join(dir,'brand-photo')),logo,i);const filename='pagina-'+(i+1)+'.jpg';await writeFile(join(dir,'artifacts',filename),out.bytes);images.push({index:i+1,filename,width:1080,height:1350,bytes:out.bytes.length,sha256:createHash('sha256').update(out.bytes).digest('hex'),visible_text:out.visible_text,composition:out.composition});continue;}
 if(i===0&&['calendar','visual-line'].includes(s.dgii_cover?.kind)){const out=await calendarCover(s,b,await readFile(join(dir,'brand-photo')),logo);const bytes=out.bytes,filename='pagina-1.jpg';await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),visible_text:out.visible_text});continue;}
 if(i===0){
 body=await text('FACTURACIÓN',80,242,{size:72,weight:900,maxLines:1})+await text('ELECTRÓNICA',80,325,{size:72,weight:900,color:orange,maxLines:1});
 body+=`<rect x="80" y="370" width="920" height="270" rx="24" fill="${navy}"/>`;
 body+=await text(p.days_left===0?'HOY VENCE':p.days_left===1?'FALTA':'FALTAN',112,416,{size:28,color:'white',maxLines:1});
 body+=await text(String(p.days_left),105,602,{size:176,color:'white',weight:900,width:370,maxLines:1});
 body+=await text(p.days_left===1?'DÍA':'DÍAS',485,510,{size:61,color:'white',weight:900,width:420,maxLines:1});
 body+=await text('15 NOVIEMBRE 2026',485,567,{size:27,color:'white',width:445,maxLines:1});
 body+=await text('Plazo para pequeños, micros y no clasificados.',80,692,{size:29,maxLines:1});
 body+=`<image href="data:image/png;base64,${photo.toString('base64')}" x="80" y="725" width="920" height="300" preserveAspectRatio="xMidYMid meet"/>`;
 body+=await text('Prepara tu negocio para facturar electrónicamente.',80,1080,{size:30,weight:800,maxLines:1})+await text('Desliza: requisitos clave y una acción para hoy.',80,1140,{size:29,maxLines:1});
 }
 if(i===1){
 body=await text('Cómo emitir facturas electrónicas',80,238,{size:43,weight:900,maxLines:1})+await text('Puntos clave para la facturación electrónica',80,295,{size:29,maxLines:1});
 for(const [k,step]of DGII_CHECKLIST.entries()){const y=345+k*177;body+=`<rect x="80" y="${y}" width="920" height="156" rx="20" fill="#f4f6f9"/><circle cx="126" cy="${y+45}" r="23" fill="${orange}"/>`+await text(String(k+1),118,y+53,{size:22,color:'white',width:32,maxLines:1})+await text(step.title,172,y+46,{size:32,weight:800,width:785,maxLines:1})+await text(step.body,172,y+89,{size:25,weight:500,width:775,maxLines:2});}
 body+=await text('Consulta el procedimiento completo en dgii.gov.do',80,1119,{size:28,maxLines:1})+await text('Confirma tu caso con la DGII y tu contador.',80,1164,{size:27,maxLines:1});
 }
 if(i===2){
 body=await text('FACTURACIÓN ELECTRÓNICA',80,213,{size:26,color:orange,weight:800,maxLines:1})+await text('La preparación también es operativa.',80,276,{size:39,weight:800,maxLines:1})+await text(p.title,80,350,{size:43,weight:900,maxLines:2});
 for(const [k,point]of p.points.entries()){const y=468+k*110;body+=`<circle cx="110" cy="${y-8}" r="20" fill="${orange}"/>`+await text(String(k+1),103,y,{size:20,color:'white',width:30,maxLines:1})+await text(point,154,y,{size:32,width:820,maxLines:2});}
 body+=`<rect x="80" y="810" width="920" height="353" rx="24" fill="${navy}"/>`+await text('Organiza pedidos, mesas y cuentas',112,871,{size:35,color:'white',width:850,weight:800,maxLines:1})+await text('con ComandPOS.',112,920,{size:35,color:'white',maxLines:1})+await text('Solicita una demo de estas funciones.',112,983,{size:28,color:'white',width:850,maxLines:1})+`<rect x="112" y="1020" width="856" height="69" rx="16" fill="${orange}"/>`+await text('+1 849 540 6093 · comandpos.com',145,1065,{size:28,color:'white',width:790,maxLines:1})+await text('La demo no sustituye la autorización fiscal de la DGII.',112,1131,{size:22,color:'white',width:850,maxLines:1});
 }
 const footer=await text(i===0?'DGII · Aviso 06-26 · Verifica tu clasificación.':i===1?'Fuente: DGII · Autorización para ser Emisor Electrónico.':'Guía informativa · Revisa tu proceso fiscal con tu contador.',80,1244,{size:21,width:920,maxLines:1})+await text('GCODE · Contenido informativo; no es una comunicación oficial de DGII.',80,1282,{size:19,width:920,maxLines:1});
 const decor=s.visual_style?.id==='papel-editorial'?`<path d="M20 180L52 230L25 300L52 380L22 460L50 600L25 780L50 940L25 1110L50 1280" stroke="${orange}" stroke-width="16" fill="none"/>`:s.visual_style?.id==='tecnologica'?`<path d="M1035 170V1190H1010" stroke="${orange}" stroke-width="8" fill="none"/>`:s.visual_style?.id==='editorial-impacto'?`<rect x="0" y="170" width="28" height="1010" fill="${orange}"/>`:'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="${s.visual_style?.id==='papel-editorial'||s.visual_style?.id==='restaurante-3d'?'#f8f3e9':'white'}"/>${decor}<rect x="70" y="40" width="360" height="100" rx="18" fill="${navy}"/><image href="data:image/png;base64,${logo.toString('base64')}" x="100" y="50" width="300" height="80"/><text x="1000" y="99" text-anchor="end" font-family="Montserrat" font-size="22" font-weight="700" fill="${navy}">GUÍA PARA TU NEGOCIO · RD</text>${body}<rect x="80" y="1203" width="920" height="3" fill="${orange}"/>${footer}<text x="1000" y="1320" text-anchor="end" font-family="Montserrat" font-size="20" fill="${navy}">${i+1}/3</text></svg>`;
 const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename='pagina-'+(i+1)+'.jpg';await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:i+1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),visible_text:[...visible]});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,caption:s.caption,images,sources:[p.source,DGII_REQUIREMENTS],design_version:s.dgii_design_version||2,visual_line:s.visual_line||null,visual_style:s.visual_style||null,review:'pending'}));return{manifest_filename:'manifest.json',images,width:1080,height:1350,caption:s.caption,content_type:'image/jpeg'};
}

export async function calendarCover(s,b,background,logo){
 const p=s.dgii,navy=b.primary||'#14233b',orange=b.accent||'#ff6b35',visible=[];
 const photo=await sharp(background).resize(1080,1350,{fit:'cover'}).png().toBuffer();
 const t=async(value,x,y,size,color='white',weight=700)=>{visible.push(value);return dgiiText(value,x,y,{size,color,weight,width:940,maxLines:1})};
 const title=await t('FACTURACIÓN ELECTRÓNICA',74,195,37,'white',800);
 const lead=await t(p.days_left===0?'El plazo vence':p.days_left===1?'Te queda':'Te quedan',74,294,57);
 const days=await t(p.days_left===0?'HOY':p.days_left+' '+(p.days_left===1?'día':'días'),64,461,p.days_left===0?160:150,orange,900);
 const support=await t('para preparar tu negocio.',74,529,38,'white',500)+await t('Pequeños, micros y no clasificados.',74,588,27,'white',600);
 const bottom=await t('Desliza para conocer los pasos →',74,1264,29,'white',800)+await t('DGII · Aviso 06-26 · Verifica tu clasificación.',74,1309,19,'white',500);
 const deadline=s.dgii_cover?.kind==='visual-line'?`<rect x="64" y="1015" width="952" height="175" rx="24" fill="${navy}" fill-opacity=".94"/>`+await t('FECHA LÍMITE',92,1062,24,'white',600)+await t('15 NOVIEMBRE 2026',92,1133,48,'white',900):'';
 if(!deadline)visible.push('15 NOVIEMBRE 2026','Fecha límite');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="${navy}" stop-opacity=".6"/><stop offset=".49" stop-color="${navy}" stop-opacity=".1"/><stop offset=".82" stop-color="${navy}" stop-opacity="0"/><stop offset="1" stop-color="${navy}" stop-opacity=".9"/></linearGradient></defs><image href="data:image/png;base64,${photo.toString('base64')}" width="1080" height="1350"/><rect width="1080" height="1350" fill="url(#shade)"/><image href="data:image/png;base64,${logo.toString('base64')}" x="74" y="45" width="300" height="80"/>${title}${lead}${days}${support}${deadline}${bottom}</svg>`;
 return {bytes:await sharp(Buffer.from(svg)).jpeg({quality:96}).toBuffer(),visible_text:visible};
}

// Complete campaign layouts: the selected direction applies to all pages, not only the photo.
export async function visualDgiiPage(s,b,background,logo,index){
 const style=s.visual_style?.id;
 if(!['cinematografica','papel-editorial','tecnologica','restaurante-3d','editorial-impacto'].includes(style))throw Error('Estilo DGII no disponible');
 const dark=['cinematografica','tecnologica'].includes(style),paper=style==='papel-editorial',impact=style==='editorial-impacto',mini=style==='restaurante-3d';
 const navy=b.primary||'#14233b',accent=b.accent||'#ff6b35',cream='#f8f1e5',fg=dark?'#ffffff':navy,bg=dark?navy:cream,visible=[];
 const photo=await sharp(background).resize(1080,1350,{fit:'cover'}).png().toBuffer();
 const mark=await sharp(logo).resize(370,98,{fit:'inside'}).png().toBuffer();
 const text=async(value,x,y,size=30,color=fg,weight=700,width=944,maxLines=1)=>{visible.push(value);return dgiiText(value,x,y,{size,color,weight,width,maxLines})};
 const panel=(x,y,w,h,color=bg,opacity=.96)=>paper?`<path d="M${x} ${y+12}L${x+w*.24} ${y}L${x+w*.53} ${y+8}L${x+w*.77} ${y+1}L${x+w} ${y+13}L${x+w-4} ${y+h-8}L${x+w*.72} ${y+h}L${x+w*.42} ${y+h-10}L${x+5} ${y+h}Z" fill="${color}" fill-opacity="${opacity}"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${impact?0:mini?30:16}" fill="${color}" fill-opacity="${opacity}"/>`;
 let body=`<image href="data:image/png;base64,${photo.toString('base64')}" width="1080" height="1350"/>`;
 if(index===0){
 body+=`<rect width="1080" height="730" fill="url(#top)"/>`;
 if(paper)body+=panel(34,150,1010,524,cream,.97);
 if(impact)body+=`<path d="M0 146H1080V370L0 716Z" fill="${cream}"/><path d="M0 256H1035V352H0Z" fill="${accent}"/>`;
 if(mini)body+=`<rect y="145" width="1080" height="505" fill="url(#top)"/>`;
 body+=await text('FACTURACIÓN',64,234,78,fg,900)+await text('ELECTRÓNICA',64,327,78,impact?'white':fg,900);
 body+=`<rect x="66" y="355" width="150" height="7" fill="${accent}"/>`;
 body+=await text(s.dgii.days_left===0?'EL PLAZO VENCE':'TE '+(s.dgii.days_left===1?'QUEDA':'QUEDAN'),68,412,25,fg,800);
 body+=await text(s.dgii.days_left===0?'HOY':String(s.dgii.days_left),58,605,s.dgii.days_left===0?172:210,accent,900,430);
 if(s.dgii.days_left>0)body+=await text(s.dgii.days_left===1?'DÍA':'DÍAS',445,504,65,fg,900,550);
 body+=await text('15 NOVIEMBRE 2026',445,555,29,fg,800,550)+await text('Fecha límite',445,594,24,fg,500,550);
 body+=await text('Pequeños, micros y no clasificados.',445,638,23,fg,600,540,2);
 body+=panel(0,1124,1080,226,navy,.97)+panel(64,1150,952,72,accent,1)+await text('Prepara tu negocio. Desliza →',93,1198,34,'white',800);
 body+=await text('comandpos.com · Guía de facturación electrónica',64,1266,24,'white',600);
 }else if(index===1){
 body+=`<rect width="1080" height="1350" fill="${bg}" fill-opacity=".75"/>`;
 body+=await text('PREPARA TU',64,230,65,fg,900)+await text('PRÓXIMO PASO.',64,307,65,fg,900);
 body+=await text('Facturación electrónica · Requisitos clave',67,364,26,fg,600);
 for(const [k,step]of DGII_CHECKLIST.entries()){
 const y=403+k*180;
 body+=panel(52,y,976,160,bg,.96)+`<rect x="${paper?64:52}" y="${y+12}" width="7" height="133" fill="${accent}"/>`;
 body+=await text('0'+(k+1),76,y+65,43,accent,900,105)+await text(step.title,190,y+48,31,fg,800,795)+await text(step.body,190,y+92,24,fg,500,777,2);
 }
 body+=panel(52,1152,976,98,navy,1)+await text('Confirma tu caso con la DGII y tu contador.',77,1191,27,'white',700)+await text('Procedimiento completo: dgii.gov.do',77,1230,25,'white',500);
 }else{
 body+=`<rect width="1080" height="1350" fill="${bg}" fill-opacity=".66"/>`;
 body+=panel(42,165,996,260,bg,.96)+await text('UNA ACCIÓN PARA HOY',67,210,24,accent,800)+await text(s.dgii.title,65,282,56,fg,900,946,2);
 for(const [k,point]of s.dgii.points.entries()){
 const y=453+k*125;
 body+=panel(52,y,976,108,bg,.96)+`<circle cx="103" cy="${y+52}" r="25" fill="${accent}"/>`+await text(String(k+1),94,y+61,25,'white',800,40)+await text(point,158,y+44,29,fg,650,810,2);
 }
 body+=panel(42,857,996,370,navy,.97)+await text('DEL PEDIDO',72,928,52,'white',900)+await text('AL CONTROL.',72,991,52,'white',900)+await text('Organiza pedidos, mesas y cuentas con ComandPOS.',75,1039,26,'white',500);
 body+=panel(72,1073,936,77,accent,1)+await text('Solicita tu demo →',99,1124,37,'white',800)+await text('+1 849 540 6093 · comandpos.com',75,1201,27,'white',650);
 body+=await text('La demo no sustituye la autorización fiscal de la DGII.',64,1265,21,fg,500);
 }
 // Authentic logo is composited after the scene. Never copied from the generated reference.
 body+=panel(0,0,1080,144,navy,.97)+`<image href="data:image/png;base64,${mark.toString('base64')}" x="60" y="25" width="370" height="98"/>`+await text('GUÍA DGII / '+String(index+1).padStart(2,'0'),770,81,22,'white',700,270);
 if(style==='tecnologica')body+=`<path d="M1050 170V1100H1028" stroke="${accent}" stroke-width="5" fill="none"/>`;
 if(impact&&index>0)body+=`<rect x="0" y="170" width="20" height="1000" fill="${accent}"/>`;
 body+=await text(index===0?'DGII · Aviso 06-26 · Verifica tu clasificación.':index===1?'Fuente: DGII · Autorización para ser Emisor Electrónico.':'Guía informativa · No es una comunicación oficial de DGII.',64,1318,19,index===0?'white':fg,500);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${bg}" stop-opacity="1"/><stop offset=".8" stop-color="${bg}" stop-opacity=".96"/><stop offset="1" stop-color="${bg}" stop-opacity=".1"/></linearGradient></defs>${body}</svg>`;
 return {bytes:await sharp(Buffer.from(svg)).jpeg({quality:96}).toBuffer(),visible_text:visible,composition:{version:6,style,full_campaign:true}};
}
