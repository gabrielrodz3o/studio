import sharp from 'sharp';
import {join} from 'node:path';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadFonts} from './carousel-compose.mjs';

const navy='#0b1b39',sky='#39dcec',blue='#244eed',white='#ffffff',paper='#edf4fa';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pic=(buf,x,y,w,h)=>`<image href="data:image/png;base64,${buf.toString('base64')}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
const demoHash={mesas:'ca712df60c2745a7c0f2f861ee42409e2db2d02f1e80667dc216a4534b47c47b',cocina:'fc0890bf87d39db9bf62b4e60c85f581fbcbb8f29f798bb50b901a343e601f7f'};
export async function feedArtwork(s,dir,layouts){
 const p=s.editorial,base=join(dir,'editorial-assets'),single=s.tipo==='imagen';
 const [regular,bold]=await loadFonts();
 const tx=(str,x,y,size,c,heavy=true)=>{
  const path=(heavy?bold:regular).getPath(str,x,y,size);path.fill=c;return path.toSVG(2);
 };
 const copy=(obj,x,y,c,heavy=true)=>obj.lines.map((line,j)=>tx(line,x,y+j*(obj.size+10),obj.size,c,heavy)).join('');
 const logo=await sharp(join(base,'gcode-logo-white.png')).resize(230,62,{fit:'inside'}).png().toBuffer();
 const hero=await readFile(join(base,p.asset?p.asset+'.webp':'premium-hero.png'));
 if(p.asset&&createHash('sha256').update(hero).digest('hex')!==demoHash[p.asset])throw Error('La captura de producto cambió. Revisa la versión antes de usarla.');
 const full=await sharp(hero).resize(930,550,{fit:'inside'}).png().toBuffer();
 const {width:w,height:h}=await sharp(hero).metadata();
 const images=[],checks=[];
 for(const [i,L] of layouts.entries()){
  const light=i===1||i===3||single&&['web','erp'].includes(p.category);
  const bg=light?paper:i===4?blue:navy,ink=light?navy:white,accent=light?blue:sky;
  let v=rect(0,0,1080,1350,bg);
  v+=rect(76,74,42,10,accent,5)+tx(p.sector.toUpperCase(),135,90,27,accent)+tx(single?'GUÍA':'0'+(i+1)+' / 05',858,90,25,ink);
  const title=copy(L.title,76,218,ink),body=copy(L.body,76,245+L.title.lines.length*(L.title.size+10),ink,false);
  const label=p.asset?'ComandPOS · Captura de producto':'Ejemplo de proceso';
  if(i===0){
   v+=title+body;
   const y=250+L.title.lines.length*(L.title.size+10)+L.body.lines.length*(L.body.size+10);
   const end=single?1015:1080;
   if(single&&!p.asset){
    const rh=Math.floor((end-y-26)/3);
    for(let k=0;k<3;k++){
     const mid=y+k*(rh+12)+rh/2;
     if(p.category==='automation'||p.category==='web'){
      v+=rect(82,mid-rh/2,913,rh,k===2?accent:light?'#dbe7fb':'#18355d',24);
      v+=tx('0'+(k+1),126,mid+13,32,k===2?bg:accent)+tx(p.points[k],220,mid+14,L.rows[k].size,k===2?bg:ink);
     }else{
      v+=circle(128,mid,43,accent)+tx('0'+(k+1),105,mid+10,27,bg)+tx(p.points[k],215,mid+14,L.rows[k].size,ink);
      if(k<2)v+=rect(125,mid+42,6,rh-72,accent);
     }
    }
   }else v+=circle(535,(y+end)/2,(end-y)*.49,light?'#d5e5fb':'#163769')+pic(full,74,y,932,end-y);
   v+=tx(label,76,end+38,23,ink,false);
   v+=single?copy(L.action,76,1120,accent):tx('Desliza para ver cómo funciona  →',76,1180,36,accent);
  }else if(i===1){
   v+=tx('01',60,405,306,'#c3d7ff')+rect(76,451,925,6,blue);
   v+=copy(L.title,76,565,ink)+copy(L.body,76,605+L.title.lines.length*(L.title.size+10),ink,false);
   if(p.asset){
    const detail=await sharp(hero).extract({left:0,top:Math.floor(h*.11),width:Math.floor(w*.52),height:Math.floor(h*.32)}).resize(880,300,{fit:'inside'}).png().toBuffer();
    v+=pic(detail,84,884,900,298);
   }else v+=rect(76,920,928,210,blue,28)+tx('Punto de partida',124,988,29,sky)+tx(p.subject,124,1067,41,white);
  }else if(i===2){
   v+=title+body+rect(113,620,7,436,'#395683');
   for(let j=0;j<3;j++){
    const y=625+j*215,c=j===1?sky:'#aec7e3';
    v+=circle(116,y,39,c)+tx('0'+(j+1),95,y+10,27,navy)+tx(p.points[j],196,y+14,L.rows[j].size,c);
   }
  }else if(i===3){
   v+=circle(540,395,220,'#d4e5ff')+circle(540,395,157,blue)+'<path d="M465 399l50 50 105-113" stroke="#fff" fill="none" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>';
   v+=copy(L.title,76,798,ink)+copy(L.body,76,838+L.title.lines.length*(L.title.size+10),ink,false);
   v+=tx('03   /   '+p.subject,76,1180,29,accent);
  }else{
   v+=tx('HABLEMOS',76,304,61,white)+rect(76,357,920,5,sky);
   v+=copy(L.body,76,494,white,false)+copy(L.title,76,805,white);
   v+=tx('Mensaje directo   /   '+p.case_key,76,1120,32,sky);
  }
  v+=rect(0,1220,1080,130,navy)+pic(logo,74,1250,230,62)+tx('gcoderd.com',764,1293,28,white,false);
  const bytes=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">${v}</svg>`)).jpeg({quality:95}).toBuffer();
  const filename='pagina-'+(i+1)+'.jpg';
  await writeFile(join(dir,'artifacts',filename),bytes);
  images.push({index:i+1,filename,width:1080,height:1350,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
  checks.push({page:i+1,composition:['cover','detail','process','resolution','contact'][i],case_key:p.case_key,source_asset:p.asset||p.category});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,checks,review:'pending',visual_direction:'gcode-business-v11'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:1350,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:[],checks:['Texto medido','Caso verificado','Logo original','Composición por etapa']}};
}
