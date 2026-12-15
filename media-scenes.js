// Brand composition: deterministic, responsive scenes with distinct narrative roles.
(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const previousSeek=window.seek,previousPrepare=window.preparar;let story={},players=new Map();
const measure=document.createElement('canvas').getContext('2d');
function wrap(text,width,size,weight=800){measure.font=`${weight} ${size}px "${story.editorial?.identity_version===2?"InterStudio":window.studioDesign(story.brand).font}"`;const rows=[];let row='';for(const word of String(text||'').split(/\s+/)){if(!word)continue;if(measure.measureText(row?row+' '+word:word).width<=width){row=row?row+' '+word:word;continue}if(row)rows.push(row);row=word}if(row)rows.push(row);return rows}
function diagram(topic,x,y,w,h,accent,ink,t,paper){const subject=/cocin|comanda/i.test(topic)?'cocina':/pedido|modificador/i.test(topic)?'pedido':/reporte|venta/i.test(topic)?'reporte':/mesa|cuenta/i.test(topic)?'mesa':'marca';const fill=paper?'#ffffff':'#20354e',fade=Math.min(1,t/.8);let out=`<g opacity="${fade}" transform="translate(${x},${y+(1-fade)*24})"><rect width="${w}" height="${h}" rx="26" fill="${fill}" stroke="${accent}" stroke-opacity=".22"/>`;out+=block(subject==='marca'?'Una idea, bien explicada':subject==='reporte'?'Consulta de reportes':subject==='mesa'?'Gestión de mesas':subject==='cocina'?'Comanda a cocina':'Registro de pedidos',30,22,w-60,65,30,ink);if(subject==='mesa'){for(let i=0;i<4;i++){const px=30+(i%2)*(w-45)/2,py=110+Math.floor(i/2)*Math.max(60,(h-175)/2);out+=`<rect x="${px}" y="${py}" width="${(w-90)/2}" height="${Math.max(45,(h-220)/2)}" rx="14" fill="${accent}" opacity="${.12+.08*Math.sin(t+i)}"/>`+block('Mesa '+(i+1),px+18,py+5,(w-120)/2,55,24,ink)}}else{const labels=subject==='pedido'?['Pedido','Modificadores','Consulta']:subject==='cocina'?['Comanda','Detalle del pedido','Cocina']:subject==='reporte'?['Ventas','Canales','Información del negocio']:['Mensaje','Diseño','Revisión'];for(let i=0;i<3;i++){const py=85+i*Math.max(32,(h-140)/3);out+=`<rect x="30" y="${py}" width="${w-60}" height="${Math.max(28,(h-165)/3)}" rx="12" fill="${accent}" opacity="${.08+Math.max(0,Math.sin(t*1.7-i))*.13}"/><circle cx="55" cy="${py+17}" r="7" fill="${accent}"/>`+block(labels[i],78,py,w-115,35,22,ink)}}out+=block('ESQUEMA ILUSTRATIVO',30,h-47,w-60,35,17,ink,600);return out+'</g>'}
function block(text,x,y,width,height,size,color,weight=800){let rows;do{rows=wrap(text,width,size,weight);if(rows.length*size*1.22<=height)break;size-=2}while(size>24);return rows.map((row,i)=>`<text data-role="content" x="${x}" y="${y+size+i*size*1.22}" fill="${esc(color)}" font-family="${window.studioDesign(story.brand).font}" font-size="${size}" font-weight="${weight}">${esc(row)}</text>`).join('')}
// One voice clock for movement, word-triggered actions and sound effects.
function factoryTiming(scene){
 const words=scene.palabras||[],first=words[0]?.start||0,entry=scene.voz_inicio??.15;
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const cue=(word,fallback=0)=>{const found=words.find(w=>norm(w.word)===norm(word));return found?Math.max(0,found.start-first):fallback};
 return {onset:entry+first,cue};
}
window.factoryTiming=factoryTiming;
// The original action progresses across the spoken scene; no looping or silent original audio.
window.studioClipTime=(scene,elapsed,duration)=>{
 const onset=scene.clip_sync?(scene.voz_inicio??.15)+(scene.palabras?.[0]?.start||0):0;
 const clock=scene.clip_sync?Math.max(0,elapsed-onset)*scene.clip_duration/Math.max(.1,scene.dur-onset):elapsed;
 return Math.max(0,Math.min((scene.clip_start||0)+clock,duration-.04));
};


// Original illustrated factory simulation, with camera motion and actions tied to scene time.
function factoryStory(scene,t,W,H){
 const sceneTime=t,{onset,cue}=factoryTiming(scene);t=Math.max(0,sceneTime-onset);
 const b=story.brand||{},blue=b.primary||'#2e4fe0',cyan=b.accent||'#18c9e8',ink='#172540',cream='#f6f1e7',green='#178f77',red='#dc6959';
 const phase=scene.factory_scene,dark=['connect','closing'].includes(phase),fg=dark?'#fff':ink,bg=dark?ink:cream;
 const p=Math.min(1,t/Math.max(1,scene.dur-.4)),ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),e=(delay=0)=>ease((t-delay)/.65);
 const text=(s,x,y,size=30,color=ink,weight=800)=>`<text data-role="content" x="${x}" y="${y}" fill="${color}" font-family="Montserrat" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
 const panel=(x,y,w,h,color='#fff',r=22)=>`<rect x="${x+7}" y="${y+10}" width="${w}" height="${h}" rx="${r}" fill="#14233b" opacity=".09"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
 const arrow=(x1,y1,x2,y2,color=cyan)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="10 14" stroke-dashoffset="${-t*35}"/>`;
 const parcel=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 25L65 0L132 25L65 53Z" fill="#e5b373"/><path d="M0 25V107L65 135V53Z" fill="#c58a47"/><path d="M65 53L132 25V107L65 135Z" fill="#dba260"/><path d="M43 9L110 34V68L91 77V42L23 16Z" fill="#f7dab0"/></g>`;
 const table=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L130 -45L280 0L150 50Z" fill="#d79b58"/><path d="M0 0V20L150 71L280 21V0L150 50Z" fill="#ae6e37"/><path d="M18 23V170M145 70V223M263 27V162" stroke="#8f572f" stroke-width="22"/></g>`;
 const person=(x,y,s=1,color=blue,happy=true,arm=false)=>`<g transform="translate(${x} ${y+Math.sin(t*2)*3}) scale(${s})"><path d="M-52 165L-55 270M52 165L55 270" stroke="#263449" stroke-width="34" stroke-linecap="round"/><path d="M-77 42Q0 4 77 42L90 174H-90Z" fill="${color}"/><rect x="-17" y="-12" width="34" height="43" rx="10" fill="#cc8a61"/><ellipse cy="-53" rx="54" ry="64" fill="#e6ad80"/><path d="M-54 -65Q-66 -128 5 -123Q62 -116 54 -57L27 -90Q-5 -66 -42 -92Z" fill="#233249"/><circle cx="-18" cy="-53" r="4" fill="${ink}"/><circle cx="19" cy="-53" r="4" fill="${ink}"/><path d="${happy?'M-17 -25Q0 -9 17 -25':'M-17 -15Q0 -28 17 -15'}" fill="none" stroke="${ink}" stroke-width="4"/><path d="M-72 55L-116 137M72 55L${arm?130:116} ${arm?78+Math.sin(t*5)*22:137}" fill="none" stroke="#e6ad80" stroke-width="26" stroke-linecap="round"/></g>`;
 const ticket=(x,y,s=1,label='PEDIDO')=>`<g transform="translate(${x} ${y}) scale(${s})">${panel(0,0,225,185,'#fff',14)}${text(label,22,44,label.length>12?18:23,blue)}<rect x="22" y="67" width="180" height="10" rx="5" fill="#dce5ef"/><rect x="22" y="90" width="137" height="10" rx="5" fill="#dce5ef"/><rect x="22" y="115" width="160" height="10" rx="5" fill="#dce5ef"/><circle cx="180" cy="150" r="17" fill="${cyan}"/>${text('✓',168,161,26)}</g>`;
 const truck=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect width="330" height="165" rx="12" fill="${blue}"/><path d="M330 40H420L475 110V175H330Z" fill="${cyan}"/><path d="M355 59H406L444 106H355Z" fill="#d9eff2"/>${text('GCODE',64,99,38,'#fff')}<rect x="-8" y="163" width="490" height="20" rx="8" fill="${ink}"/>${[88,385].map(x=>`<g transform="translate(${x} 190) rotate(${t*180})"><circle r="39" fill="${ink}"/><circle r="17" fill="#d3dae3"/><path d="M-13 0H13M0 -13V13" stroke="#6e7a8b" stroke-width="5"/></g>`).join('')}</g>`;
 let body='';
 if(phase==='arrival'){
  body+=`<path d="M80 935L265 825L265 935L450 825L450 935L635 825L635 935H990V1300H80Z" fill="#dce5ef"/><path d="M80 935H990" stroke="${blue}" stroke-width="15"/><rect x="700" y="630" width="65" height="305" fill="#a4b5c9"/><circle cx="${740+Math.sin(t)*20}" cy="${605-t*7}" r="35" fill="#d8e4e7" opacity=".5"/>`;
  for(let i=0;i<5;i++)body+=`<rect x="${120+i*170}" y="975" width="125" height="70" rx="5" fill="${i%2?cyan:blue}" opacity=".7"/>`;
  body+=`<rect x="410" y="1110" width="265" height="190" fill="${ink}"/><path d="M80 1330H1000" stroke="#b8c5d2" stroke-width="10"/>`+text('FÁBRICA DE MUEBLES',175,1087,31)+truck(90+e(cue('pedido',.3))*180,1270,.7)+`<g opacity="${e(cue('pedido',.3))}">`+ticket(695,710+Math.sin(t*3)*8,.92,'NUEVO PEDIDO')+'</g>';
  body+=`<g opacity="${e(.6)}">`+panel(127,735,475,95,blue)+text('Un pedido. Todo el equipo.',157,795,29,'#fff')+'</g>';
 }else if(phase==='chaos'){
  const people=[{x:200,y:920,c:blue,n:'VENTAS'},{x:760,y:900,c:'#dc9754',n:'PRODUCCIÓN'},{x:540,y:1290,c:green,n:'ALMACÉN'}];
  body+=arrow(285,930,663,926,red)+arrow(720,1050,600,1200,red)+arrow(445,1260,228,1100,red);
  people.forEach(({x,y,c,n},i)=>{body+=person(x,y,.65,c,false,true)+panel(x-118,y+185,265,62,'#fff',12)+text(n,x-99,y+225,21)});
  const messages=[['¿Cuál es el pedido?',90,697],['Me falta ese dato',586,681],['¿Ya lo fabricaron?',355,1130]];
  messages.forEach(([s,x,y],i)=>{body+=`<g opacity="${e(cue('mensajes',.3)+i*.25)}" transform="translate(${Math.sin(t*3+i)*9} ${Math.cos(t*2+i)*5}) rotate(${Math.sin(t+i)*2} ${x} ${y})">`+panel(x,y,350,92,'#fff3d9',14)+text(s,x+20,y+55,25)+'</g>'});
  body+=ticket(395,870,.75,'OTRA COPIA');
 }else if(phase==='connect'){
  const track=[{x:150,y:880,n:'VENTAS'},{x:620,y:880,n:'PRODUCCIÓN'},{x:385,y:1200,n:'ALMACÉN'}];
  body+=arrow(355,974,640,974)+arrow(740,1040,565,1230)+arrow(475,1230,263,1035);
  track.forEach(({x,y,n},i)=>{body+=`<g opacity="${e(i*.18)}">`+panel(x,y,310,150,'#273b55',20)+text(n,x+24,y+51,23,'#fff')+text(i===0?'Registra':i===1?'Produce':'Despacha',x+24,y+105,31,cyan)+'</g>'});
  const q=Math.min(1,Math.max(0,t-cue('entra',1.5))/1.2);body+=ticket(210+490*q,685,.74,'UN SOLO PEDIDO')+`<circle cx="${350+280*q}" cy="974" r="15" fill="${cyan}"/>`;
  body+=text('UN SISTEMA A TU MEDIDA',183,1470,40,'#fff');
 }else if(phase==='stock'){
  body+=panel(78,790,570,585,'#e0e8ef')+`<path d="M110 960H610M110 1135H610M110 1310H610M130 817V1350M590 817V1350" stroke="#7f96af" stroke-width="18"/>`;
  for(let i=0;i<6;i++)body+=parcel(160+(i%2)*230,828+Math.floor(i/2)*170,.72);
  body+=`<rect x="115" y="${850+(t%3)*144}" width="510" height="8" fill="${cyan}" opacity=".85"/>`;
  body+=person(845,1145,.8,blue,true,true)+panel(686,742,310,278,'#fff')+text('MATERIALES',710,787,25,blue);
  ['Madera','Herrajes','Acabado'].forEach((s,i)=>{body+=text(s,710,854+i*62,26)+`<g opacity="${e(cue('materiales',.5)+i*.4)}"><circle cx="952" cy="${844+i*62}" r="17" fill="${green}"/>`+text('✓',940,854+i*62,25,'#fff')+'</g>'});
  body+=panel(95,1440,890,82,blue)+text('Consulta antes de fabricar.',150,1495,35,'#fff');
 }else if(phase==='approval'){
  body+=person(237,1060,1,blue,true,true)+panel(417,749,563,663,ink,34)+`<rect x="439" y="775" width="519" height="610" rx="18" fill="#fff"/>`+text('ORDEN DE PRODUCCIÓN',474,843,25,blue)+table(533,1041,.9)+text('Revisión del encargado',474,914,26);
  body+=`<rect x="478" y="1260" width="440" height="77" rx="15" fill="${t>=cue('aprueba',1.3)?green:blue}"/>`+text(t>=cue('aprueba',1.3)?'APROBADA ✓':'REVISAR',550,1312,32,'#fff');
  body+=`<circle cx="${895-e(cue('revisa',.5))*110}" cy="${1430-e(cue('revisa',.5))*124}" r="30" fill="${cyan}" opacity=".8"/>`;
  if(t>=cue('aprueba',1.3))body+=`<g opacity="${e(cue('aprueba',1.3))}" transform="rotate(-9 690 1110)"><rect x="485" y="1085" width="420" height="96" rx="12" fill="${green}"/>`+text('LISTA PARA PRODUCIR',515,1147,27,'#fff')+'</g>';
 }else if(phase==='production'){
  body+=panel(76,759,930,185,'#fff')+text('AVANCE DEL PEDIDO',110,804,24,blue);
  ['Preparación','Armado','Revisión'].forEach((s,i)=>{const x=111+i*295;body+=`<circle cx="${x+20}" cy="856" r="18" fill="${p>(i+1)*.22?green:'#d2dceb'}"/>`+text(s,x+50,867,24)});
  body+=`<rect x="62" y="1325" width="960" height="115" rx="42" fill="#9bb0c7"/>`;
  for(let i=0;i<11;i++)body+=`<g transform="translate(${91+i*88} 1382) rotate(${t*145})"><circle r="29" fill="#e7eef4"/><path d="M-22 0H22" stroke="#718aa3" stroke-width="7"/></g>`;
  body+=table(110+p*480,1130,.9)+person(870,1050,.75,'#dc9754',true,true);
  body+=`<g opacity="${e(cue('actualiza',1.2))}">`+panel(105,994,355,85,green)+text('Estado actualizado ✓',125,1049,27,'#fff')+'</g>';
 }else if(phase==='dispatch'){
  body+=`<rect x="95" y="803" width="445" height="440" rx="12" fill="#d4dfeb"/><rect x="148" y="883" width="335" height="360" fill="${ink}"/>`+text('DESPACHO',196,860,32);
  body+=parcel(177,1115,.9)+parcel(314,1115,.9)+truck(465+ease((t-cue('despacho',2))/1.2)*120,1105,.95);
  body+=`<g opacity="${e(cue('Ventas',3))}">`+panel(85,700,645,92,green)+text('Ventas ve el mismo avance ✓',113,762,30,'#fff')+'</g>';
  body+=person(275,1350,.6,blue,true,true)+panel(438,1420,550,95,'#fff')+text('Listo para entregar',478,1480,35,green);
 }else{
  body+=`<circle cx="540" cy="1050" r="${300+Math.sin(t*2)*10}" fill="${blue}" opacity=".6"/><path d="M170 1050L315 940V1050L460 940V1050L605 940V1050H870V1310H170Z" fill="#dbe7f3"/>`;
  body+=text('GCODE',288,1194,102,blue,900)+`<path d="M190 1277H850" stroke="${cyan}" stroke-width="8" stroke-dasharray="22 18" stroke-dashoffset="${-t*28}"/>`;
  body+=panel(115,765,850,125,'#fff')+text('TU PROCESO. TU SOLUCIÓN.',155,845,42,ink,900)+text('gcoderd.com',365,1433,43,cyan)+`<g data-role="whatsapp-contact"><rect x="198" y="1455" width="690" height="103" rx="27" fill="#213b42"/><g transform="translate(222 1467)"><circle cx="38" cy="38" r="37" fill="#25d366"/><path d="M21 54L24 45A24 24 0 1 1 34 57Z" fill="none" stroke="#fff" stroke-width="3.8" stroke-linejoin="round"/><path d="M30 22Q25 24 27 33Q30 46 44 50Q52 52 54 44L45 39L41 43Q34 40 32 33L36 29Z" fill="#fff"/></g>`+text(b.contact||'+1 849 540 6093',316,1523,43,'#fff')+'</g>';
 }
 const zoom=1+(phase==='chaos'?.006:.014)*p,pan=(phase==='arrival'?12:phase==='dispatch'?-12:0)*p;
 const title=block(scene.titulo,78,356,925,220,phase==='closing'?80:76,fg,900);
 const v=`<defs><pattern id="factory-grid" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0H0V55" fill="none" stroke="${dark?'#fff':'#172540'}" opacity=".045"/></pattern></defs><rect width="1080" height="1920" fill="${bg}"/><rect width="1080" height="1920" fill="url(#factory-grid)"/><circle cx="${930+Math.sin(t)*8}" cy="480" r="290" fill="${cyan}" opacity=".09"/>${text('GCODE',80,210,37,dark?'#fff':blue,900)}${text('CASO SIMULADO · FÁBRICA DE MUEBLES',80,263,22,dark?'#c9d9e8':'#526276',600)}<rect x="80" y="306" width="${140+e()*775}" height="7" rx="3" fill="${cyan}"/>${title}${block(scene.texto,80,590,920,85,31,dark?'#c9d9e8':'#526276',600)}<g transform="translate(${540*(1-zoom)+pan} ${1100*(1-zoom)}) scale(${zoom})">${body}</g>${text('SOFTWARE A MEDIDA · EL ALCANCE SE DEFINE CONTIGO',80,1790,19,dark?'#c9d9e8':'#526276',600)}`;
 const z=Math.min(W/1080,H/1920);let out=`<rect width="${W}" height="${H}" fill="${bg}"/><g transform="translate(${(W-1080*z)/2} ${(H-1920*z)/2}) scale(${z})">${v}</g>`;
 if(story.subtitulos)out+=window.studioCaption(scene.palabras||[],sceneTime-(scene.voz_inicio??.35),story,W,H,1650*z);
 return out;
}

// GCODE software stories: illustrated business scenarios, never product screenshots.
function businessMotion(scene,t,W,H){
 const p=story.editorial, beat=scene.software_beat,j=scene.studio_step??0;
 const product=p.signature==='ComandPOS',dark='#0E2A47',paper=product?'#FFF5EF':'#EFF3FA',cyan=product?'#FF6B35':'#EFF3FA',blue=product?'#AD350D':'#2E4FE0',white='#ffffff';
 const z=Math.min(W/1080,H/1920),x=(W-1080*z)/2,y=(H-1920*z)/2;
 const light=product||beat==='solution'||beat==='detail'&&j===1;
 const ink=light?dark:white,accent=light?blue:cyan,bg=light?paper:beat==='closing'?blue:dark;
 const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>1-(1-clamp(n))**3;
 const progress=clamp(t/Math.max(1,scene.dur)),enter=ease(t/.52),phase=ease((t-.2)/1.3);
 const rect=(a,b,w,h,c,r=0)=>`<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const dot=(a,b,r,c)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`;
 const group=(v,dx=0,dy=0,opacity=1)=>`<g transform="translate(${dx} ${dy})" opacity="${opacity}">${v}</g>`;
 const txt=(str,a,b,w,h,size,c=ink)=>block(str,a,b,w,h,size,c,size>=45?700:600).replace(/font-family="[^"]+"/g,'font-family="InterStudio"');
 const img=(src,a,b,w,h)=>`<image href="${esc(src)}" x="${a}" y="${b}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
 const demo=p.asset&&['mesas','cocina','cuenta','cuentaxcobrar','reporteBI'].includes(p.asset)&&story.demo_file==='assets/gcode-'+p.asset+'.webp';
 const stage=beat==='problem'?0:beat==='solution'?1:beat==='closing'?5:j+2;
 let v=rect(0,0,1080,1920,bg)+dot(940,0,180+60*progress,product?'#FFE0D3':light?'#dfeaff':beat==='closing'?'#325ef0':'#152d55');
 const logo=product?(stage===0?'assets/v2-ComandPOS-respaldo-color.png':'assets/v2-ComandPOS-horizontal-color.png'):light?'assets/v2-GCODE-horizontal-color.png':'assets/v2-GCODE-horizontal-blanco.png';
 v+=img(logo,78,172,product?438:315,95)+txt(p.sector.toUpperCase(),569,202,354,58,24,accent);
 for(let k=0;k<6;k++)v+=rect(80+k*145,305,131,8,k<stage?accent:light?'#bacde6':'#516998',4);
 v+=rect(80+stage*145,305,131*progress,8,accent,4);
 const panel=(content)=>group(content,0,(1-enter)*42,.55+.45*enter);
 const examples=p.caseExample||p.step_details;
 const diagram=(active,top)=>{
  const value=examples[active];
  return group(rect(80,top,850,411,white,32)+rect(80,top+39,12,325,blue,6)+
    txt(p.caseExample?'EJEMPLO':'EN LA PRÁCTICA',123,top+48,760,60,32,blue)+
    txt(value,123,top+140,755,237,48,dark),0,(1-phase)*30,.45+.55*phase);
 };
 const screenshot=(zoom,step)=>{
  const cx=zoom?1.67+.24*phase:1;
  const left=zoom?80-(step===1?365:step===2?190:0):80;
  const label=beat==='detail'&&p.caseExample?p.caseExample[step]:beat==='solution'?({mesas:'Fíjate en el estado de cada mesa en el mapa del salón.',cocina:'Busca el número que identifica la orden de cada mesa.',cuenta:'Consulta los productos que aparecen en la cuenta.',reporteBI:'Revisa el período seleccionado para el reporte.',cuentaxcobrar:'Localiza el saldo pendiente de la cuenta.'})[p.asset]:'';
  return '<defs><clipPath id="productFrame"><rect x="80" y="834" width="850" height="435" rx="23"/></clipPath></defs>'+rect(80,834,850,435,white,23)+
   '<g clip-path="url(#productFrame)">'+img(story.demo_file,left,zoom?739:834,850*cx,435*cx)+'</g>'+
   txt('ComandPOS  /  Datos de prueba',80,1284,840,48,28)+
   (label?rect(80,1350,850,161,blue,25)+txt(label,110,1364,786,136,35,white):'');
 };
 if(p.art){
  const photo=(src,top,height)=>{
   const width=845,dy=top+(1-enter)*28;
   const drift=0.5-0.5*Math.cos(progress*Math.PI), k=1+.075*(j%2?1-drift:drift);
   const ox=80-(width*(k-1))*(j%2?.68:.32),oy=dy-height*(k-1)*.32;
   return '<defs><clipPath id="casePhoto"><rect x="80" y="'+dy+'" width="845" height="'+height+'" rx="35"/></clipPath></defs><g clip-path="url(#casePhoto)"><image href="'+esc(src)+'" x="'+ox+'" y="'+oy+'" width="'+(width*k)+'" height="'+(height*k)+'" preserveAspectRatio="xMidYMin slice"/></g>';
  };
  if(beat==='problem'){
   v+=panel(txt(scene.titulo,80,374,850,339,85))+photo(p.art.hero,751,743);
  }else if(beat==='solution'){
   v+=panel(txt(scene.texto,80,378,850,390,59));
   if(demo)v+=screenshot(false,0);
   else v+=photo(p.art.alternate,802,677);
  }else if(beat==='detail'){
   v+=panel(txt(['EL CASO','QUÉ REVISAR','LA PRUEBA'][j],80,378,850,56,32,accent)+txt(scene.titulo,80,457,850,184,68)+txt(scene.texto,80,655,845,186,45));
   if(demo&&j===1)v+=group(screenshot(true,j),0,33);
   else if(j===1)v+=diagram(j,930);
   else{
    v+=photo(j===2?p.art.alternate:p.art.hero,889,p.caseExample?414:588);
    if(p.caseExample)v+=txt(p.caseExample[j],80,1333,841,190,38);
   }
  }else{
   v+=panel(txt(scene.texto,80,388,848,322,53));
   v+=photo(p.art.hero,746,425)+rect(80,1224,845,8,accent,4)+txt(scene.titulo,80,1261,845,210,58)+txt(product?'comandpos.com':'gcoderd.com',80,1490,820,70,34,accent);
  }
 }else if(beat==='problem'){
  v+=panel(txt(scene.titulo,78,388,854,356,89));
  if(demo)v+=screenshot(false,0);
  else {
   v+=dot(500,1050,255+20*progress,'#152e5a')+dot(500,1050,198+18*progress,'#204ba9');
   v+=group(txt('?',421,855,300,350,274,cyan),0,18*Math.sin(t*2.5));
   v+=txt(p.subject,80,1380,845,95,45);
  }
 }else if(beat==='solution'){
  v+=panel(txt(scene.texto,80,387,844,364,60));
  if(demo)v+=screenshot(true,0);
  else {
   const labels=[p.points[0],p.points[2]];
   for(let k=0;k<2;k++){
    const yy=855+k*333;
    v+=rect(80,yy,847,151,white,24)+dot(155,yy+75,21,k?blue:'#00aaae')+txt(labels[k],215,yy+25,682,105,41);
   }
   v+=rect(151,1006,8,182,'#b7cbe6')+rect(151,1006,8,182*phase,blue)+dot(155,1006+182*phase,17,blue);
   v+=txt(p.points[1],219,1041,682,100,36,blue);
  }
 }else if(beat==='detail'){
  v+=panel(txt(['EL CASO','QUÉ REVISAR','LA PRUEBA'][j],80,387,835,60,31,accent)+txt(scene.titulo,78,478,846,195,72)+txt(scene.texto,80,690,848,178,41));
  if(demo)v+=group(screenshot(true,j),0,42);
  else if(p.caseExample)v+=diagram(j,946);
  else if(j===2){
   v+=dot(493,1120,153+24*phase,'#143668')+`<path d="M399 1120 l65 65 132-147" fill="none" stroke="${accent}" stroke-width="34" stroke-dasharray="320" stroke-dashoffset="${320*(1-phase)}" stroke-linecap="round" stroke-linejoin="round"/>`;
   v+=txt(p.subject,80,1385,850,84,40);
  }else if(j===1){
   const left=100,right=890,yy=1125;
   v+=txt(p.points[0],86,936,790,83,39)+rect(left,yy,790,11,'#bdcde4',5);
   v+=rect(left,yy,790*phase,11,blue,5)+dot(left,yy+5,22,blue)+dot(right,yy+5,22,blue);
   const cx=144+690*ease((t-.2)/2.1);
   v+=group(rect(-55,-71,110,142,white,16)+rect(-36,-42,72,11,blue,4)+rect(-36,-11,44,11,blue,4)+rect(-36,20,62,11,blue,4),cx,yy+5);
   v+=txt(p.points[2],86,1270,802,102,41,blue);
  }else v+=diagram(j,926);
 }else{
  v+=panel(txt(scene.texto,80,422,850,360,56)+rect(82,870,840*phase,8,product?cyan:white,4)+txt(scene.titulo,80,980,845,284,69)+txt(product?'comandpos.com':'gcoderd.com',80,1380,820,85,43,accent));
 }
 if(story.subtitulos!==false&&typeof window.subtitulosCineticos==='function')v+=window.subtitulosCineticos(scene,t,1590);
 if(t<.25)v+=rect(0,0,1080*(1-ease(t/.25)),1920,accent);
 return `<g transform="translate(${x},${y}) scale(${z})">${v}</g>`;
}
function softwareStory(scene,t,W,H){
 if((story.editorial?.identity_version===2||story.editorial?.business_feed===11)&&scene.studio_v2)return businessMotion(scene,t,W,H);
 const sceneTime=t,{onset,cue}=factoryTiming(scene);t=Math.max(0,sceneTime-onset);
 const b=story.brand||{},a=b.accent||'#18c9e8',blue=b.primary||'#2e4fe0',ink='#172540',paper='#f6f1e7';
 const k=scene.software_story,phase=scene.software_beat||'problem',z=Math.min(W/1080,H/1920),ox=(W-1080*z)/2,oy=(H-1920*z)/2;
 const enter=(delay=0)=>1-Math.pow(1-Math.min(1,Math.max(0,(t-delay)/.7)),3);
 const txt=(s,x,y,size=36,c=ink,weight=800)=>`<text data-role="content" x="${x}" y="${y}" font-family="Montserrat" font-size="${size}" font-weight="${weight}" fill="${esc(c)}">${esc(s)}</text>`;
 const card=(x,y,w,h,c='#fff',r=24)=>`<rect x="${x+7}" y="${y+10}" width="${w}" height="${h}" rx="${r}" fill="#172540" opacity=".08"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const person=(x,y,happy=false)=>`<g transform="translate(${x},${y+Math.sin(t*2)*5})"><path d="M-110 350 Q-130 175 0 160 Q130 175 110 350Z" fill="${blue}"/><rect x="-22" y="122" width="44" height="62" rx="16" fill="#ca875d"/><ellipse cy="66" rx="72" ry="86" fill="#e7ac7f"/><path d="M-72 56Q-86 -42 9 -28Q84 -26 73 50L42 17Q4 43 -46 19Z" fill="#26313c"/><circle cx="-25" cy="64" r="5" fill="${ink}"/><circle cx="25" cy="64" r="5" fill="${ink}"/><path d="${happy?'M-22 99 Q0 124 23 99':'M-20 112 Q0 97 20 112'}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M-85 207 L-140 290M85 207L149 260" fill="none" stroke="#e7ac7f" stroke-width="35" stroke-linecap="round"/></g>`;
 let v=`<rect width="1080" height="1920" fill="${paper}"/><path d="M0 1250 Q540 1160 1080 1320 V1920H0Z" fill="#e8dfcc"/><circle cx="${920+Math.sin(t)*12}" cy="790" r="290" fill="${a}" opacity=".12"/>`;
 v+=txt(b.name||'GCODE',80,225,36,blue,900)+txt('SOFTWARE PARA TU EMPRESA',80,273,20,ink,700);
 v+=`<path d="M80 315 L1000 300L985 332L83 346Z" fill="${a}"/>`;
 v+=block(scene.titulo,80,370,910,240,80,ink,900)+block(scene.texto,84,615,895,110,34,'#4c596b',600);
 if(phase==='problem'){
  v+=person(270,990);
  const notes=scene.software_notes||(k==='automation'?['Copiar la solicitud','Avisar al responsable','¿Ya le dieron seguimiento?']:k==='app'?['Pedido por chat','Foto del papel','¿Cuál es el estado?']:k==='erp'?['Ventas en Excel','Inventario aparte','Compras sin conciliar']:['Solo por mensajes','¿Dónde los encuentro?','¿Qué servicios tienen?']);
  notes.forEach((s,i)=>{const en=enter(i*.23),x=430+Math.sin(t*1.4+i)*12,y=790+i*160;v+=`<g opacity="${en}" transform="translate(${(1-en)*300},0) rotate(${i%2?3:-3} ${x+240} ${y+65})">`+card(x,y,485,128,i===1?'#fff1be':'#fff')+txt(s,x+25,y+72,29)+'</g>'});
  v+=card(70,1320,940,95,blue)+txt(k==='automation'?'Menos tareas repetidas. Más control.':k==='web'?'Haz fácil que te conozcan.':k==='erp'?'Menos archivos desconectados.':'Tu equipo hace el trabajo dos veces.',103,1380,34,'#fff');
 }else if(phase==='solution'||phase==='detail'){
  const en=enter();v+=`<g opacity="${en}" transform="translate(0,${(1-en)*100})">`;
  if(k==='automation'){
   const labels=scene.software_steps||['Solicitud recibida','Registro organizado','Responsable asignado','Estado actualizado'];
   const position=Math.min(3,t/Math.max(.8,(scene.dur-onset)/4)),step=Math.floor(position),progress=position-step;
   v+=card(100,770,880,680,'#fff')+txt('UN FLUJO A TU MEDIDA',145,832,30,blue);
   v+=`<path d="M180 906V1355" stroke="#dde5f4" stroke-width="12" stroke-linecap="round"/>`;
   labels.forEach((label,i)=>{const y=872+i*135,active=i<=step;v+=`<circle cx="180" cy="${y+47}" r="28" fill="${active?blue:'#dfe5ef'}"/>`+txt(active?'✓':String(i+1),165,y+59,29,active?'#fff':ink)+card(241,y,665,99,i===step?'#d8f7f1':'#eef2fb',16)+txt(label,270,y+61,31);});
   v+=`<circle cx="180" cy="${919+Math.min(3,step+progress)*135}" r="13" fill="${a}" stroke="#fff" stroke-width="4"/>`;
  }else if(k==='app'){
   v+=card(290,760,500,655,ink,48)+`<rect x="312" y="783" width="456" height="609" rx="32" fill="#fff"/><rect x="447" y="800" width="185" height="22" rx="12" fill="${ink}"/>`+txt('MI OPERACIÓN',347,893,29,blue);
   (scene.software_steps||['Solicitudes','En proceso','Completadas']).forEach((s,i)=>{let fill=i===Math.min(2,Math.floor(t/Math.max(.8,(scene.dur-onset)/3)))?a:'#edf1fa';v+=card(340,932+i*113,400,85,fill,15)+txt(s,369,985+i*113,27)});
   v+=`<circle cx="${680+Math.sin(t*2)*10}" cy="${1040+Math.sin(t)*50}" r="29" fill="${blue}" opacity=".8"/>`;
  }else if(k==='erp'){
   v+=card(120,800,840,565,ink)+`<rect x="142" y="825" width="796" height="510" rx="12" fill="#fff"/>`+txt('UNA MISMA OPERACIÓN',184,880,30,blue);
   (scene.software_steps||['Ventas','Inventario','Compras','Reportes']).forEach((s,i)=>{const x=180+(i%2)*365,y=926+Math.floor(i/2)*178;v+=card(x,y,335,145,i===Math.min(3,Math.floor(t/Math.max(.8,(scene.dur-onset)/4)))?'#dcf8f4':'#edf1fa',14)+txt(s,x+25,y+52,27)+`<rect x="${x+25}" y="${y+87}" width="${70+150*enter(i*.18)}" height="16" rx="8" fill="${i%2?a:blue}"/>`});
   v+=`<path d="M80 1395H1000L940 1440H140Z" fill="#8897ae"/>`;
  }else{
   v+=card(90,800,900,615,'#fff')+`<path d="M110 820H970V880H110Z" fill="${blue}"/>`+txt('tuempresa.com',154,859,23,'#fff');
   v+=card(135,914,810,184,'#eaf0fe',10)+txt('Tu negocio, bien presentado.',163,983,37)+txt('Servicios claros. Contacto fácil.',163,1042,27);
   (scene.software_steps||['Quiénes somos','Servicios','Contacto']).forEach((s,i)=>{const x=140+i*273;v+=card(x,1130,250,155,i===Math.min(2,Math.floor(t/Math.max(.8,(scene.dur-onset)/3)))?'#dcf8f4':'#f1f3f8',12)+txt(s,x+18,1207,23)});
   v+=`<rect x="590" y="1320" width="350" height="59" rx="16" fill="${blue}"/>`+txt('Hablemos',671,1360,27,'#fff');
  }v+='</g>'+txt('CONCEPTO ILUSTRATIVO · SE DISEÑA SEGÚN TU PROYECTO',100,1490,19,'#536175',600);
 }else if(phase==='process'){
  (k==='automation'?['Detectamos lo repetitivo','Definimos reglas y accesos','Probamos antes de activar']:['Entendemos tu negocio','Definimos el alcance','Diseñamos la solución']).forEach((s,i)=>{const e=enter(i*.3),y=815+i*190;v+=`<g opacity="${e}" transform="translate(${(1-e)*100},0)">`+card(100,y,880,150,'#fff')+`<circle cx="170" cy="${y+75}" r="40" fill="${blue}"/>`+txt(String(i+1),157,y+87,33,'#fff')+txt(s,239,y+88,34)+'</g>'});v+=person(890,1210,true);
 }else{
  v+=person(260,930,true)+card(437,845,550,433,blue)+txt('TU IDEA',484,932,46,'#fff')+txt('+ NUESTRO EQUIPO',481,995,30,'#fff')+`<path d="M485 1040H935" stroke="${a}" stroke-width="8"/>`+txt('Hablemos del proyecto.',480,1125,31,'#fff')+txt('gcoderd.com',480,1205,30,a);
  v+=card(85,1340,910,110,'#fff')+`<g data-role="whatsapp-contact"><circle cx="152" cy="1394" r="35" fill="#25d366"/><path d="M134 1417L137 1407A24 24 0 1 1 150 1418Z" fill="none" stroke="white" stroke-width="3"/><path d="M144 1380Q140 1394 160 1405L165 1399L157 1395L154 1399Q147 1395 147 1388L150 1386Z" fill="white"/>`+txt(b.contact||'+1 849 540 6093',210,1410,46,blue)+'</g>';
 }
 v+=txt(phase==='closing'?'CUÉNTANOS QUÉ NECESITAS':'ESCENARIO ILUSTRATIVO',80,1715,24,ink,700);
 let out=`<rect width="${W}" height="${H}" fill="${paper}"/><g transform="translate(${ox} ${oy}) scale(${z})">${v}</g>`;
 if(story.subtitulos)out+=window.studioCaption(scene.palabras||[],sceneTime-(scene.voz_inicio??.35),story,W,H,H-300*z);
 return out;
}

window.preparar=async sb=>{story=sb;
 if(sb.editorial?.identity_version===2){
  if(sb.editorial.art)for(const url of [sb.editorial.art.hero,sb.editorial.art.alternate]){if(!/^assets\/(pos[BC]?|biz|tech|gc|ops)14[0-3]\.jpg$/.test(url))throw Error('Foto no válida');const pic=new Image();pic.src=url;await pic.decode()}
  if(!document.fonts.check('700 40px InterStudio')||!window.interStudioReady){
   for(const [weight,path] of [[400,'assets/Inter400.ttf'],[600,'assets/Inter600.ttf'],[700,'assets/Inter700.ttf']]){
    const face=new FontFace('InterStudio','url('+path+')',{weight:String(weight)});await face.load();document.fonts.add(face);
   }
   window.interStudioReady=true;
  }
  for(const path of ['assets/v2-ComandPOS-respaldo-color.png','assets/v2-ComandPOS-horizontal-color.png','assets/v2-GCODE-horizontal-color.png','assets/v2-GCODE-horizontal-blanco.png']){const logo=new Image();logo.src=path;await logo.decode()}
 }
 if((sb.editorial?.identity_version===2||sb.editorial?.business_feed===11)&&['mesas','cocina','cuenta','cuentaxcobrar','reporteBI'].some(id=>sb.demo_file==='assets/gcode-'+id+'.webp')){const demo=new Image();demo.src=sb.demo_file;await demo.decode();}await previousPrepare(sb);for(const v of players.values())v.remove();players.clear();const logo=sb.brand?.logo_url||(sb.brand?.logo_resource_id?'/api/library/'+sb.brand.logo_resource_id:null);if(logo){const img=new Image();img.src=logo;await img.decode()}
 for(const scene of sb.escenas){if(scene.tipo!=='media')continue;const url=scene.media_url||(scene.resource_id?'/api/library/'+scene.resource_id:null);if(!url)continue;if(scene.media_kind==='video'){const video=document.createElement('video');video.src=url;video.muted=true;video.preload='auto';video.playsInline=true;video.style.cssText='position:absolute;display:none;pointer-events:none;object-fit:contain;border-radius:24px';document.body.insertBefore(video,document.body.firstChild);await new Promise((ok,no)=>{video.onloadedmetadata=ok;video.onerror=()=>no(Error('No se pudo cargar el clip'));if(video.readyState>=1)ok()});players.set(url,video)}else{const img=new Image();img.src=url;await img.decode()}}
 return true};
window.seek=async t=>{previousSeek(t);let start=0,scene,index=0;for(const [i,e]of (story.escenas||[]).entries()){if(t<start+e.dur){scene=e;index=i;break}start+=e.dur}scene||=story.escenas?.at(-1);for(const video of players.values())video.style.display='none';if(!scene)return;
 const stage=document.querySelector('#stage'),W=stage.viewBox.baseVal.width,H=stage.viewBox.baseVal.height;
 if(scene.tipo==='media'&&scene.factory_scene){stage.innerHTML=factoryStory(scene,Math.max(0,t-start),W,H);return;}
 if(scene.tipo==='media'&&scene.software_story){stage.innerHTML=softwareStory(scene,Math.max(0,t-start),W,H);return;}
 if(scene.tipo==='media'){
 const brand=story.brand||{name:'ComandPOS',primary:'#14233b',accent:'#ff6b35'},wide=W>H,short=H<=1350,margin=wide?100:80,design=window.studioDesign(brand,W,H,story.template?.params),top=design.top+(design.modern?90:0),bottom=design.bottom+(design.modern?120:0);
 const elapsed=Math.max(0,t-start),enter=1-Math.pow(1-Math.min(1,elapsed/.6),3),last=scene.role==='closing'||index===story.escenas.length-1;
 const family=scene.family||story.template?.params?.family||story.design_family||design.family||(scene.layout==='cards'||scene.layout==='split'?'paper':'editorial');
 const paper=family==='paper',bg=paper?'#f6f0e4':brand.primary,ink=paper?'#17283d':'#ffffff',muted=paper?'#485568':'#ccd5df',accent=brand.accent;
 const url=scene.media_url||(scene.resource_id?'/api/library/'+scene.resource_id:null),video=players.get(url),hasMedia=!!url;
 const tx=margin,ty=top+65,tw=wide?W*.43:W-margin*2,th=design.modern?Math.max(90,Math.min(wide?H*.34:hasMedia?H*.19:short?H*.20:H*.23,(H-top-bottom)*(wide?.34:.25))):wide?H*.34:hasMedia?H*.19:short?H*.20:H*.23;
 const visual={x:wide?W*.54:margin,y:wide?top+45:ty+th+45,w:wide?W*.40:W-margin*2,h:wide?H-top-bottom-120:Math.max(170,H-bottom-ty-th-270)};
 let html=`<rect width="${W}" height="${H}" fill="${esc(bg)}"/>`;
 if(paper)html+=`<path d="M0 ${H*.52} L${W*.35} ${H*.48} L${W} ${H*.54} V${H} H0Z" fill="#ece2d0"/><rect x="${W-110}" y="${top-25}" width="35" height="180" rx="7" fill="${esc(accent)}" transform="rotate(12 ${W-95} ${top})" opacity=".5"/>`;
 else html+=`<circle cx="${W*.85+Math.sin(elapsed*.6)*18}" cy="${H*.25}" r="${W*.42}" fill="${esc(accent)}" opacity=".09"/><path d="M0 ${H*.8} Q${W*.5} ${H*.55} ${W} ${H*.7}" fill="none" stroke="white" stroke-width="2" opacity=".07"/>`;
 const logo=brand.logo_url||(brand.logo_resource_id?'/api/library/'+brand.logo_resource_id:null);
 if(logo)html+=`<rect x="${margin-12}" y="${top-85}" width="360" height="90" rx="14" fill="${esc(brand.primary)}"/><image href="${esc(logo)}" x="${margin}" y="${top-75}" width="325" height="65" preserveAspectRatio="xMinYMid meet"/>`;
 else html+=block(brand.name,margin,top-75,W*.65,65,30,ink);
 const label=scene.tutorial_shot?'EN EL SISTEMA · '+(scene.step||index):last?'CONOCE MÁS':scene.layout==='steps'?'PASO '+(scene.step||index+1):scene.layout==='question'&&index===0?'UNA PREGUNTA':scene.layout==='cards'?'IDEA '+(index+1):'PARA TU NEGOCIO';
 html+=`<rect x="${margin}" y="${top+10}" width="${Math.min(tw,360)}" height="6" rx="3" fill="${esc(accent)}"/>`+block(label,margin,top+22,tw,40,21,muted,700);
 html+=`<g opacity="${enter}" transform="translate(0 ${(1-enter)*25})">`+block(scene.titulo,tx,ty,tw,th,wide?72:short?66:80,ink,900)+'</g>';
 if(hasMedia){
 html+=`<rect x="${visual.x-10}" y="${visual.y-10}" width="${visual.w+20}" height="${visual.h+20}" rx="30" fill="${paper?'#ffffff':'#ffffff12'}" stroke="${paper?'#ded2bf':'#ffffff25'}" stroke-width="2"/>`;
 if(video){video.style.display='block';video.style.backgroundColor=paper?'#ffffff':'#edf2f7';Object.assign(video.style,{left:visual.x+'px',top:visual.y+'px',width:visual.w+'px',height:visual.h+'px',objectFit:scene.fit||'contain',objectPosition:`${scene.focus_x??50}% ${scene.focus_y??50}%`});const target=window.studioClipTime(scene,elapsed,video.duration);if(Math.abs(video.currentTime-target)>.005)await new Promise((ok,no)=>{const timer=setTimeout(()=>{video.removeEventListener('seeked',done);no(Error('El clip no pudo posicionarse'))},5000);function done(){clearTimeout(timer);ok()}video.addEventListener('seeked',done,{once:true});video.currentTime=target});
 // The SVG background needs an aperture over the underlying HTML video.
 html=`<defs><mask id="clip-window"><rect width="${W}" height="${H}" fill="white"/><rect x="${visual.x}" y="${visual.y}" width="${visual.w}" height="${visual.h}" rx="24" fill="black"/></mask></defs><g mask="url(#clip-window)">${html}</g>`;
 }else html+=`<image href="${esc(url)}" x="${visual.x}" y="${visual.y}" width="${visual.w}" height="${visual.h}" preserveAspectRatio="${scene.fit==='cover'?'xMidYMid slice':'xMidYMid meet'}"/>`;
 }else if(wide){html+=`<rect x="${visual.x}" y="${visual.y}" width="${visual.w}" height="${visual.h}" rx="26" fill="${paper?'#ffffff':'#ffffff09'}"/>`+block(last?(brand.cta||'Conversemos'):scene.layout==='question'&&index===0?'?':String(index+1).padStart(2,'0'),visual.x+40,visual.y+35,visual.w-80,visual.h-70,last?54:160,accent,900)}
 if(!hasMedia&&!wide&&!last){const dy=ty+th+210,dh=Math.max(200,H-bottom-150-dy);html+=diagram(story.editorial_topic||scene.titulo+' '+scene.texto,margin,dy,W-2*margin,dh,accent,ink,elapsed,paper)}
 const bodyY=wide?ty+th+45:hasMedia?visual.y+visual.h+24:ty+th+50;
 html+=block(scene.texto,margin,bodyY,wide?tw:W-2*margin,design.modern?Math.max(40,Math.min(wide?155:140,H-bottom-95-bodyY)):wide?155:140,wide?36:short?36:44,muted,600);
 const captionY=H-bottom-65,voiceTime=elapsed-(scene.voz_inicio??.35),words=scene.palabras||[],active=words.findIndex(w=>voiceTime>=w.start&&voiceTime<=w.end);
 if(story.subtitulos)html+=window.studioCaption(words,voiceTime,story,W,H,captionY);
 const footerY=H-bottom+45;html+=`<rect x="${margin}" y="${footerY-40}" width="${W-2*margin}" height="2" fill="${esc(accent)}" opacity=".6"/>`+block(last?(brand.contact||scene.cta||brand.cta):(scene.cta||brand.cta),margin,footerY-20,W-2*margin,70,30,ink,700);
 html+=`<rect x="${margin}" y="${H-bottom+110}" width="${(W-2*margin)*Math.min(1,elapsed/scene.dur)}" height="4" fill="${esc(accent)}"/>`;
 stage.innerHTML=html;
 }else if(scene.design){for(const el of stage.querySelectorAll('text'))if(Number(el.getAttribute('font-size'))>=64&&Number(el.getAttribute('y'))<650)el.setAttribute('transform',`translate(${scene.design.dx||0} ${scene.design.dy||0}) scale(${scene.design.scale||1})`)}
 if(scene.overlay){const o=scene.overlay,el=document.createElementNS('http://www.w3.org/2000/svg','text');for(const [key,value]of Object.entries({x:o.x,y:o.y,fill:o.color||'#ffffff','font-size':o.size||48,'font-family':'Montserrat','font-weight':800}))el.setAttribute(key,value);el.textContent=o.text;stage.append(el)}
};
})();

