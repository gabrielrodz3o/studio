import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fitPremiumText as fit} from './premium-story.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Native interface diagrams: explanatory prototypes, never fabricated product captures.
export async function prepareSemanticVisual(p,dir){
 const ink='#16374a',muted='#526e7d',cyan='#007e88';
 const t=(s,x,y,size=25,color=ink)=>`<text x="${x}" y="${y}" font-family="Montserrat" font-size="${size}" font-weight="600" fill="${color}">${esc(s)}</text>`;
 const block=async(s,x,y,w,size=28)=>{const f=await fit(s,w,2,size,22);return f.lines.map((l,i)=>t(l,x,y+i*f.size*1.2,f.size)).join('')};
 const rect=(x,y,w,h,r,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="620"><defs><linearGradient id="shell" x2=".8" y2="1"><stop stop-color="#f8ffff"/><stop offset="1" stop-color="#d7edf0"/></linearGradient></defs>';
 const label=p.topic==='respaldo'?'PRUEBA DE RECUPERACIÓN':p.topic==='prototipo'?'PRUEBA DE PROTOTIPO':p.topic==='equipo-proceso'?'MAPA DEL PROCESO':({app:'RECORRIDO DE LA APP',web:'ESTRUCTURA DE TU WEB',erp:'CONTROL DEL PROCESO',automation:'FLUJO DE TRABAJO'})[p.category];
 if(p.category==='app'){
  svg+=rect(45,20,325,580,46,'#0c283b','#3a6070')+rect(61,38,293,544,34,'url(#shell)')+rect(155,50,102,16,8,'#0c283b')+t('TU APP',91,120,24,cyan);
  for(let i=0;i<3;i++){svg+=rect(80,153+i*117,255,98,16,'#fff')+t('0'+(i+1),98,184+i*117,18,cyan)+await block(p.points[i],98,215+i*117,217,24);}
  svg+=rect(404,38,552,544,28,'url(#shell)');
  for(let i=0;i<3;i++){svg+=t('0'+(i+1),430,113+i*166,26,cyan)+await block(p.points[i],485,113+i*166,440,30)+rect(430,170+i*166,480,4,2,'#27bdc5');}
 }else if(p.category==='web'&&p.topic!=='prototipo'){
  svg+=rect(30,28,940,563,26,'url(#shell)','#73c2ca')+rect(30,28,940,64,26,'#d0e5e9');
  for(let i=0;i<3;i++)svg+=`<circle cx="${65+i*23}" cy="60" r="6" fill="#56828f"/>`;
  svg+=t('PROTOTIPO / VISTA DE ESCRITORIO',155,68,20,muted)+t('TU EMPRESA',72,143,23,cyan)+rect(751,113,170,40,16,'#007e88')+t('CONTACTO',777,140,19,'#fff');
  svg+=await block(p.points[0],72,231,510,42)+t('01 / MENSAJE PRINCIPAL',72,332,20,muted)+rect(72,370,510,155,18,'#fff')+await block(p.points[1],95,417,460,30)+t('02 / CONTENIDO',95,494,18,cyan);
  svg+=rect(630,184,292,341,22,'#113c50')+t('03 / ACCIÓN',660,237,20,'#58e0e3')+await (async()=>{const f=await fit(p.points[2],230,3,30,24);return f.lines.map((l,i)=>t(l,660,302+i*38,f.size,'#fff')).join('')})()+rect(660,433,230,55,16,'#32d2d8')+t('CONTINUAR →',681,469,23,'#10394a');
 }else{
  svg+=rect(30,35,940,545,30,'url(#shell)','#73c2ca')+t(label,70,102,26,cyan)+t(p.topic==='respaldo'?'ENTORNO DE PRUEBA · SIN DATOS SENSIBLES':'UN RESPONSABLE · UN ESTADO · UN SIGUIENTE PASO',70,143,18,muted);
  for(let i=0;i<3;i++){
   const y=183+i*119;svg+=rect(65,y,870,99,18,'#fff')+rect(84,y+18,61,61,16,i===2?'#007e88':'#e1f3f3')+t('0'+(i+1),96,y+58,27,i===2?'#fff':cyan)+await block(p.points[i],172,y+56,660,31);
   if(i<2)svg+=t('↓',108,y+119,25,cyan);
  }
 }
 svg+='</svg>';
 await writeFile(join(dir,'editorial-assets/premium-hero.png'),await sharp(Buffer.from(svg)).png().toBuffer());
}
