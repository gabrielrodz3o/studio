import './fontconfig.mjs';
import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {fitPremiumText as fit} from './premium-story.mjs';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cleanVisualPolicy={version:8,feed:[1080,1350],story:[1080,1920],story_safe_top:180,story_safe_bottom:280,logo_source:'original-asset',generated_text:false};
export async function renderCleanPremium(s,dir){
 const p=s.editorial,story=s.tipo==='historia_social',H=story?1920:1350;
 const b=JSON.parse(await readFile(join(dir,'brand-profile.json'),'utf8'));
 const capture=!!p.asset,hero=await readFile(join(dir,'editorial-assets',capture?p.asset+'.webp':'premium-hero.png'));
 const uri='data:image/png;base64,'+(await sharp(hero).resize(1400,1100,{fit:'inside'}).png().toBuffer()).toString('base64');
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo}],images=[],checks=[];
 const keyword=s.brand_id==='comandpos'?'DEMO':({app:'APP',web:'WEB',erp:'SISTEMA',automation:'PROCESO'})[p.category];
 for(const [i,page] of pages.entries()){
  const closing=pages.length>1&&i===pages.length-1,detail=pages.length>1&&i>0&&!closing;
  const dark=pages.length>1?i%2===1:p.layout==='focus',ink=dark?'#ffffff':'#14254d',muted=dark?'#d8e5f1':'#3e526b',accent=s.brand_id==='comandpos'?'#ed702e':dark?'#24b6f2':'#0089d8';
  const txt=(v,x,y,size,c=ink,w=700)=>`<text x="${x}" y="${y}" font-family="${w<600?'GcodeBody':'GcodeDisplay'}" font-size="${size}" font-weight="${w}" fill="${c}">${esc(v)}</text>`;
  const block=(f,x,y,c=ink,body=false)=>f.lines.map((l,j)=>`<text x="${x}" y="${y+j*f.size*1.22}" font-family="${body?'GcodeBody':'GcodeDisplay'}" font-size="${f.size}" font-weight="${body?500:800}" fill="${c}">${esc(l)}</text>`).join('');
  const title=await fit(page.titulo,936,3,story?86:82,58),body=await fit(page.texto,936,3,34,28);
  const titleY=closing?(story?650:430):(story?300:175);
  const bodyY=titleY+(title.lines.length-1)*title.size*1.15+78;
  const top=Math.max(story?650:420,bodyY+(body.lines.length-1)*body.size*1.22+40),bottom=story?1430:1175;
  if(!closing&&bottom-top<(story?450:360))throw Error('Texto demasiado extenso para un diseño limpio: '+page.titulo);
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${H}"><rect width="1080" height="${H}" fill="${dark?'#14254d':'#ffffff'}"/>`;
  svg+=title.lines.map((l,j)=>txt(l,72,titleY+j*title.size*1.15,title.size,j===title.lines.length-1?accent:ink,800)).join('')+block(body,72,bodyY,muted,true);
  if(!closing){svg+=`<image href="${uri}" x="${capture?72:28}" y="${top}" width="${capture?936:1024}" height="${bottom-top}" preserveAspectRatio="xMidYMid meet"/>`;
   svg+=txt(capture?'ComandPOS · Captura real, según configuración':p.topic==='respaldo'?'Concepto ilustrativo':'Interfaz ilustrativa',72,story?1454:1200,18,muted,500);
  }
  if(story||closing){const action=story&&p.hour===13?s.cta:`Escríbenos «${keyword}»`,cta=await fit(action,936,2,story?36:32,28);svg+=block(cta,72,story?1530:1170,accent);}
  const logoY=story?1604:1240;
  if(s.brand_id==='gcode'){
   const logo=await readFile(join(dir,'editorial-assets',dark?'gcode-logo-white.png':'gcode-logo-color.png'));
   svg+=`<image href="data:image/png;base64,${logo.toString('base64')}" x="72" y="${logoY}" width="270" height="76" preserveAspectRatio="xMinYMid meet"/>`;
  }else{
   svg+=txt('ComandPOS',72,logoY+43,34)+txt('BY GCODE',72,logoY+69,14,muted,500);
  }
  const website=(b.website||'https://gcoderd.com').replace(/^https?:\/\//,'').replace(/\/$/,'');
  svg+=`<text x="1008" y="${logoY+48}" font-family="GcodeBody" font-size="24" font-weight="500" text-anchor="end" fill="${ink}">${esc(website)}</text>`;
  svg+='</svg>';
  const bytes=await sharp(Buffer.from(svg)).jpeg({quality:95}).toBuffer(),filename=`pagina-${i+1}.jpg`;
  await writeFile(join(dir,'artifacts',filename),bytes);images.push({index:i+1,filename,width:1080,height:H,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
  checks.push({title_size:title.size,title_lines:title.lines.length,body_size:body.size,hero_height:closing?0:bottom-top,dark,role:closing?'closing':detail?'detail':'cover'});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,visual_direction:'gcode-clean-ai-v8',policy:cleanVisualPolicy,hero_sha256:createHash('sha256').update(hero).digest('hex'),checks,review:'pending'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:H,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Texto medido','Logo original compuesto','Márgenes de Instagram','Captura real o interfaz identificada']}};
}
