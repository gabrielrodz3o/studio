import './fontconfig.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function wrap(text,size,width){
 const lines=[];for(const word of text.split(/\s+/)){const next=lines.length?lines.at(-1)+' '+word:word;const m=await sharp({text:{text:esc(next),font:'Montserrat Bold '+size,rgba:true}}).metadata();if(m.width>width&&lines.length)lines.push(word);else if(lines.length)lines[lines.length-1]=next;else lines.push(word)}
 for(const line of lines){const m=await sharp({text:{text:esc(line),font:'Montserrat Bold '+size,rgba:true}}).metadata();if(m.width>width)throw Error('Texto semanal demasiado ancho')}
 return lines;
}
export async function executeWeeklyFeed(s,dir){
 const plan=s.editorial,images=[],pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}];
 if(!plan.weekly_feed||!['imagen','carrusel'].includes(s.tipo)||plan.commercial&&!['mesas','cocina','cuenta','reporteBI'].includes(plan.asset))throw Error('Plan semanal inválido');
 const logo=await sharp(await readFile(join(dir,'editorial-assets/logo.png'))).resize(300,80,{fit:'inside'}).png().toBuffer();
 let capture='';if(plan.commercial){const bytes=await sharp(await readFile(join(dir,'editorial-assets',plan.asset+'.webp'))).resize(940,500,{fit:'inside',withoutEnlargement:true}).png().toBuffer();capture=`<rect x="50" y="510" width="980" height="530" rx="24" fill="white"/><image href="data:image/png;base64,${bytes.toString('base64')}" x="70" y="525" width="940" height="500" preserveAspectRatio="xMidYMid meet"/>`;}
 for(const [i,p] of pages.entries()){
  const title=await wrap(p.titulo,64,920),body=await wrap(p.texto,plan.commercial?34:52,900);if(title.length>3||body.length>4)throw Error('Acorta el texto del post semanal');
  const bodyY=plan.commercial?390:650;if(plan.commercial&&(body.length>3||title.length>2))throw Error('Acorta el texto de demostración');
  const text=(lines,y,size,step,color)=>lines.map((l,n)=>`<text x="80" y="${y+n*step}" font-size="${size}" font-family="Montserrat" font-weight="700" fill="${color}">${esc(l)}</text>`).join('');
  const footer=plan.commercial?'WhatsApp +1 849 540 6093':'ComandPOS · Gestión de restaurantes';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#102c29"/><circle cx="1040" cy="160" r="210" fill="#183f38"/><rect x="80" y="74" width="320" height="94" rx="18" fill="#183f38"/><image href="data:image/png;base64,${logo.toString('base64')}" x="90" y="80" width="300" height="80" preserveAspectRatio="xMidYMid meet"/><text x="1000" y="130" text-anchor="end" font-family="Montserrat" font-size="24" fill="#bcdbcc">${plan.commercial?'EN PANTALLA':'GUÍA PRÁCTICA'}</text>${text(title,270,64,76,'#ffffff')}${capture}${text(body,bodyY,plan.commercial?34:52,plan.commercial?44:68,'#dbece3')}${!plan.commercial?`<text x="80" y="550" font-family="Montserrat" font-size="80" font-weight="900" fill="#b4e061">${i===0?'→':i===pages.length-1?'LISTO':String(i).padStart(2,'0')}</text>`:''}<rect x="80" y="1110" width="920" height="4" fill="#b4e061"/><text x="80" y="1178" font-family="Montserrat" font-size="34" font-weight="700" fill="#b4e061">${esc(s.cta)}</text><text x="80" y="1230" font-family="Montserrat" font-size="25" fill="#ffffff">${esc(footer)}</text><text x="1000" y="1230" text-anchor="end" font-family="Montserrat" font-size="24" fill="#bcdbcc">${i+1}/${pages.length}</text>${plan.commercial?'<text x="80" y="1280" font-family="Montserrat" font-size="18" fill="#bcdbcc">Captura de referencia · Funciones según plan y configuración</text>':''}</svg>`;
  const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename=`pagina-${i+1}.jpg`;await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:i+1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,weekly_feed:{version:1,source:plan.source},review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1350,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Ancho de texto medido','Límites de líneas','Captura original sin recorte']}};
}
