import {planArt,checkArt,posCopy} from './art-direction.mjs';
import {challenges} from './business-feed.mjs';
import {exampleFor,focus} from './examples.mjs';
import sharp from 'sharp';
import opentype from 'opentype.js';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {checkBusinessPlan} from './business-program.mjs';

const asset=name=>new URL('./assets/'+name,import.meta.url);
const navy='#0E2A47',blue='#2E4FE0',orange='#FF6B35',action='#AD350D',cream='#FFF5EF',ice='#EFF3FA',white='#FFFFFF';
const hash=b=>createHash('sha256').update(b).digest('hex');
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const img=(b,x,y,w,h)=>`<image href="data:image/png;base64,${b.toString('base64')}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMinYMid meet"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
let fonts;
async function type(){
 if(!fonts)fonts=Promise.all([400,600,700].map(async w=>{const b=await readFile(asset('Inter'+w+'.ttf'));const font=opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));font.tables.gsub=undefined;return font}));
 return fonts;
}
export async function inspectPhoto(bytes){
 const meta=await sharp(bytes).metadata();
 if(Math.min(meta.width,meta.height)<512)throw Error('Resolución insuficiente para historia');
 const stats=await sharp(bytes).resize(360).removeAlpha().greyscale().png().toBuffer().then(b=>sharp(b).stats());
 if(stats.entropy<2||stats.sharpness<1||stats.channels[0].stdev<12)throw Error('La foto tiene poco detalle o contraste. Requiere revisión.');
 const pixels=await sharp(bytes).resize(9,8,{fit:'fill'}).greyscale().raw().toBuffer();
 const fingerprint=Array.from({length:64},(_,i)=>i+Math.floor(i/8)).reduce((n,i)=>(n<<1n)|BigInt(pixels[i]>pixels[i+1]),0n).toString(16).padStart(16,'0');
 return {entropy:stats.entropy,sharpness:stats.sharpness,fingerprint};
}
export async function renderIdentity(s,dir){
 const p=s.editorial,story=s.tipo==='historia_social',slides=s.tipo==='carrusel',product=p.signature==='ComandPOS',H=story?1920:1350;
 if(p.content_revision===10)checkBusinessPlan(p);
 const library=JSON.parse(await readFile(asset('photos14.json'),'utf8'));
 const font=await type(),images=[],checks=[];
 if(!Array.isArray(p.step_details)||p.step_details.length!==3||new Set(p.step_details).size!==3||p.step_details.some((v,j)=>!v||v.trim().length<12||v.trim()===p.points[j]))throw Error('Revisa las explicaciones de la pieza');
 const pages=slides?s.slides:[{titulo:s.titular,texto:s.subtitulo}];
 const demo=p.asset&&['mesas','cocina','cuenta','cuentaxcobrar','reporteBI'].includes(p.asset);
 const photo=p.visual==='context';
 const raw=photo?await readFile(join(dir,'brand-photo')):demo?await readFile(join(dir,'editorial-assets',p.asset+'.webp')):null;
 const initialReport=photo?await inspectPhoto(raw):null;
 if(demo){
  const hashes=JSON.parse(await readFile(asset('v2-demos.json'),'utf8'));
  if(hashes[p.asset]!==hash(raw))throw Error('Cambió la captura. Verifica los datos visibles antes de publicar.');
 }
 for(const [i,page] of pages.entries()){
  const last=i===pages.length-1,close=slides&&last,feature=slides&&i===1,flow=slides&&i===2,proof=slides&&i===3;
  const dark=!product&&(close||(!i&&[0,2,3].includes(p.art?.layout??0))||flow),bg=dark?navy:product?cream:ice,ink=dark?white:navy,accent=product?action:dark?white:blue;
  const top=story?228:73,bottom=story?1586:1260,main=bottom-151;
  let v=rect(0,0,1080,H,bg);
  const logoName=product?'ComandPOS-'+(i===0?'respaldo':'horizontal'):'GCODE-horizontal';
  const logo=await readFile(asset('v2-'+logoName+'-'+(dark?'blanco':'color')+'.png'));
  const logoW=product?460:332;
  v+=img(logo,76,top,logoW,104);
  const text=(str,x,y,w,h,size,color=ink,weight=700,min=24,center=false)=>{
   const f=font[weight===700?2:weight===600?1:0];
   const value=String(str).replace(/GCode/g,'GCODE').replace(/\s+/g,' ').trim();
   for(let z=size;z>=min;z--){
    const lines=[];let row='';
    for(const word of value.split(' ')){
     const next=row?row+' '+word:word;
     if(row&&f.getAdvanceWidth(next,z)>w){lines.push(row);row=word}else row=next;
    }
    lines.push(row);
    if(lines.length*z*1.21>h||lines.some(l=>f.getAdvanceWidth(l,z)>w))continue;
    for(const [k,line] of lines.entries()){
     const path=f.getPath(line,x+(center?(w-f.getAdvanceWidth(line,z))/2:0),y+(center?(h-lines.length*z*1.21)/2:0)+z*(.95+1.21*k),z);path.fill=color;
     const bounds=path.getBoundingBox();
     if(bounds.x2>1012||bounds.y2>bottom+8||bounds.y1<top-6)throw Error('Texto fuera del área segura');
     v+=path.toSVG(2);
    }
    return y+lines.length*z*1.21;
   }
   throw Error('Texto ilegible en '+s.tipo+': '+value);
  };
  const art=p.art||planArt(p).art;
  checkArt({...p,art});
  const ex=exampleFor(p),steps=p.step_details;
  const pen=product?action:blue,variant=art.layout;
  const left=variant%2===0;
  let kind='portrait';
  let photoReport=initialReport; const shot=async(path,x,y,w,h,r=32,position='centre')=>{
   const bytes=path==='context'?raw:await readFile(asset(path.slice(7)));
   if(path!=='context'&&hash(bytes)!==library[path.slice(7)])throw Error('Escena sin verificar');if(path!=='context')photoReport=await inspectPhoto(bytes);
   const pic=await sharp(bytes).resize(Math.round(w),Math.round(h),{fit:'cover',position}).png().toBuffer();
   const id='photo'+Math.round(x)+'_'+Math.round(y);
   v+='<defs><clipPath id="'+id+'">'+rect(x,y,w,h,white,r)+'</clipPath></defs><g clip-path="url(#'+id+')">'+img(pic,x,y,w,h)+'</g>';
  };
  const label=(str,x,y,w,col=ink)=>text(str,x,y,w,42,28,col,700,23);
  const note=(str,y,h,fill=pen)=>{
   v+=rect(76,y,928,h,fill,26);
   text(str,110,y+10,860,h-20,39,white,600,28,true);
  };
  const picture=async(idx,x,y,w,h)=>{
   const m=await sharp(raw).metadata();
   const [fx,fy,fw,fh]=({mesas:[.029,.16,.38,.37],cocina:[.01,.08,.49,.49],cuenta:[.01,.1,.46,.34],reporteBI:[.01,.01,.59,.46],cuentaxcobrar:[.01,.01,.66,.42]})[p.asset];
   const buf=await sharp(raw).extract({left:Math.floor(m.width*fx),top:Math.floor(m.height*fy),width:Math.floor(m.width*fw),height:Math.floor(m.height*fh)}).resize(w-30,h-28,{fit:'contain',background:white}).png().toBuffer();
   v+=rect(x,y,w,h,navy,29)+rect(x+12,y+12,w-24,h-24,white,20)+img(buf,x+15,y+14,w-30,h-28);
  };
  const pos=p.pos_index==null?null:posCopy[p.pos_index];
  const discussion={
   0:['Una mesa espera la carta y otra ya pidió la cuenta. Define quién atiende a cada grupo.','¿Cómo detectan una mesa que lleva tiempo sin atención?'],
   1:['Prueba con un plato sin cebolla y verifica si cocina recibió la indicación.','¿Cómo se entera cocina cuando el cliente cambia un plato?'],
   2:['Si la mesa pidió dos jugos y aparecen tres, aclara la diferencia antes de cobrar.','¿Cómo comprueban que cada consumo esté en la mesa correcta?'],
   4:['Si el cliente ya abonó una parte, comprueba que el saldo refleje ese pago.','¿Quién confirma el último abono antes de llamar al cliente?'],
   5:['Una mesa espera el postre. El próximo camarero debe saber qué falta por servir.','¿Qué información recibe el camarero cuando cambia el turno?'],
   6:['Si la mesa pidió tres platos, confirma que los tres aparezcan en cocina.','¿En qué momento verifican las cantidades con el cliente?']
  }[p.pos_index];
  const heading=page.titulo;
  const overline=slides?'0'+(i+1)+'   /   0'+pages.length:product?(p.season||({mesas:'Salón',cocina:'Cocina',cuenta:'Caja',reporteBI:'Ventas',cuentaxcobrar:'Cobros'})[p.asset]):(p.sector==='Equipo GCode'?'Software':p.sector);
  text(String(overline).toUpperCase(),658,top+31,344,52,28,accent,600,22,true);
  const head=top+142;
  const title=(value=heading)=>text(value,74,head,931,story?273:206,story?81:72,ink,700,43)+28;
  const mainEnd=bottom-144;
  if(close){
   kind='conversation';
   const y=title(product?'¿Lo probamos en tu restaurante?':'¿Cómo funciona en tu empresa?');
   const message=discussion?.[1]||(challenges[p.case_key]!==p.body&&challenges[p.case_key])||pos?.[2]||steps[2];
   await shot(art.alternate,76,y,389,390,195);
   label('HABLEMOS DE TU CASO',502,y+26,500);
   text(message,502,y+89,489,300,38,ink,500,26);
   note('Mensaje directo  →  '+(p.contact_word||p.case_key),mainEnd-152,148);
  }else if(story&&p.hour===13){
   kind=photo?'photo':'opening';
   let y=title();
   y=text(page.texto,76,y,925,185,44,ink,400,31)+33;
   await shot(photo?'context':art.hero,76,y,928,mainEnd-y-54,36,'north');
   text('Escena ilustrativa',79,mainEnd-44,899,42,28,ink,400);
  }else if(story){
   const y=title();
   const h=mainEnd-y;
   const picH=Math.min(423,Math.floor(h*.45));
   kind=['column','briefing','photo-strip','sidebar','field-guide'][variant];
   const x=left?76:1004-picH;
   if(product&&[0,2,4].includes(variant))await picture(0,x,y,picH,picH);
   else await shot(art.hero,x,y,picH,picH,variant===3?picH/2:30);
   const tx=left?x+picH+39:76;
   const tw=889-picH;
   label(product&&[0,2,4].includes(variant)?'DATOS DE PRUEBA':'EN LA PRÁCTICA',tx,y+20,tw);
   text(page.texto,tx,y+85,tw,picH-86,38,ink,400,27);
   const start=y+picH+30,r=(mainEnd-start)/3;
   for(let j=0;j<3;j++){
    const yy=start+j*r;
    v+=rect(76,yy,928,2,dark?'#566B84':'#E9BAA4');
    if(variant===2||variant===3){
     text(p.points[j],78,yy+14,920,46,35,accent,700,25);
     text(steps[j],78,yy+65,918,r-73,34,ink,400,25);
    }else{
     text(p.points[j],77,yy+15,324,r-24,34,accent,700,24);
     text(steps[j],431,yy+15,574,r-24,33,ink,400,24);
    }
   }
  }else if(slides&&i>0){
   const y=title(),h=mainEnd-y;
   const body=ex?.[i-1]||(proof&&discussion?.[0])||pos?.[2]||steps[i-1];
   kind=feature?'walkthrough':proof?'proof':'decision';
   if(product&&feature){
    await picture(0,76,y,928,Math.floor(h-216));
    label('COMANDPOS   /   DATOS DE PRUEBA',80,mainEnd-207,910,pen);
    text(page.texto,78,mainEnd-148,922,146,45,ink,600,28);
   }else if(flow){
    v+=rect(76,y,928,h-4,product?action:blue,38);
    label('EN QUÉ FIJARTE',127,y+50,826,white);
    const yy=text(body,125,y+125,816,h*.43,57,white,700,31);
    v+=rect(128,yy+31,120,6,white,3);
    text(page.texto,125,yy+73,809,h-(yy-y)-96,39,white,400,25);
   }else{
    const pic=feature?art.alternate:art.hero;
    await shot(pic,feature?76:566,y,438,464,feature?32:219);
    const x=feature?549:76;
    label(feature?'EL EJEMPLO':'LA PRUEBA',x,y+27,444,pen);
    text(body,x,y+101,446,344,42,ink,600,26);
    note(page.texto,mainEnd-151,148);
   }
  }else{
   const isProject=p.case_key==='PROYECTO';
   kind=isProject?'consultation':(slides?'cover-':'post-')+['split','portrait','editorial','profile','spread'][variant];
   const y=title(),h=mainEnd-y;
   const example=isProject?'Ventas copia pedidos del chat a una hoja. Si falta un dato, almacén tiene que llamar.':ex?ex[0]+' '+ex[1]:p.body;
   const answer=isProject?'Probamos con tu equipo que cada pedido llegue completo al almacén.':ex?ex[2]:pos?.[2]||steps[1];
   const blurb=slides?p.body:example;
   const takeaway=slides?(product?focus[p.asset]:p.service):answer;
   const picH=Math.min(528,Math.floor(h-179));
   const w=variant===3?picH:variant===4?515:470;
   const px=left?76:1004-w,tx=left?px+w+37:76,tw=891-w;
   if([2,4].includes(variant)){
    kind=isProject?'consultation':(slides?'cover-':'post-')+(variant===2?'panorama':'banner');
    const photoH=Math.round(h-337);
    await shot(art.hero,76,y,928,photoH,21,art.hero.includes('pos142')?'south':'north');
    text(blurb,76,y+photoH+22,927,143,38,ink,400,28);
   }else{
   await shot(art.hero,px,y,w,picH,variant===3?picH/2:variant===1?8:32);
   const kicker=slides?'EL RETO':product?'EN TU RESTAURANTE':'UN CASO PRÁCTICO';
   v+=rect(tx,y+21,78,7,product?orange:dark?white:blue,3);
   label(kicker,tx,y+55,tw);
   text(blurb,tx,y+122,tw,picH-127,41,ink,400,26);
   }
   if(variant===1||variant===4){
    v+=rect(76,mainEnd-139,10,132,product?orange:dark?white:blue,4);
    text(takeaway,112,mainEnd-147,889,145,42,ink,600,28);
   }else note(takeaway,mainEnd-151,150);
  }
  const prompt=close?(product?'Solicita una demostración':'Conversemos sobre tu proyecto'):last?s.cta:'Desliza para continuar  →';
  v+=rect(76,bottom-98,669,105,product?action:dark?white:blue,52);
  text(prompt,100,bottom-88,621,86,34,product?white:dark?navy:white,600,24,true);
  text(product?'comandpos.com':'gcoderd.com',767,bottom-69,237,55,30,ink,700,21);
  const bytes=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${H}">${v}</svg>`)).jpeg({quality:95}).toBuffer();
  const proofImage=sharp(bytes,{failOn:'warning'});
  const info=await proofImage.metadata();
  const review=await sharp(await proofImage.resize(360).greyscale().png().toBuffer()).stats();
  if(info.width!==1080||info.height!==H||review.entropy<1||review.channels[0].stdev<18||images.some(item=>item.sha256===hash(bytes)))
   throw Error('Revisar la imagen final: dimensiones, contraste o página duplicada');
  const filename='pagina-'+(i+1)+'.jpg';
  await writeFile(join(dir,'artifacts',filename),bytes);
  images.push({index:i+1,filename,width:1080,height:H,bytes:bytes.length,sha256:hash(bytes)});
  checks.push({page:i+1,kind,mobileContrast:review.channels[0].stdev,scene:photo?"context":art.hero,variant,signature:logoName,logo_sha256:hash(logo),photoReport,top,bottom});
 }
 await writeFile(join(dir,'artifacts/manifest.json'),JSON.stringify({guion:s,images,caption:s.caption,checks,review:'pending',visual_direction:'identity-editorial-14'}));
 return {manifest_filename:'manifest.json',images,width:1080,height:H,caption:s.caption,content_type:'image/jpeg',quality:{status:'passed',warnings:photo?['Revisar los rótulos dentro de la ilustración generada antes de aprobar.']:[],checks:['Inter','Márgenes y logotipo v2','JPG final revisado a 360 px','Ejemplos y explicaciones','Texto medido','Integridad de recursos']}};
}
