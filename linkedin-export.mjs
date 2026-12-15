import {demo} from './linkedin.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {crc32} from 'node:zlib'
import sharp from 'sharp'
import opentype from 'opentype.js'
const B=v=>Buffer.isBuffer(v)?v:Buffer.from(v)
const cat=chunks=>Buffer.concat(chunks.map(B))
const fonts=new Map()
function font(root,w){
 const file=join(root,'assets','Inter'+w+'.ttf')
 if(!fonts.has(file)){
  const b=readFileSync(file)
  // Inter uses an unsupported contextual substitution in opentype.js. Render the Spanish glyphs directly.
  const f=opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
  delete f.tables.gsub
  fonts.set(file,f)
 }
 return fonts.get(file)
}
function block(f,text,x,y,width,height,size,color){
 let lines
 while(size>=24){
  lines=['']
  for(const word of text.split(/\s+/)){
   const t=(lines.at(-1)+' '+word).trim()
   if(f.getAdvanceWidth(t,size)>width)lines.push(word)
   else lines[lines.length-1]=t
  }
  if(lines.length*size*1.19<=height&&lines.every(t=>f.getAdvanceWidth(t,size)<=width))break
  size-=2
 }
 if(size<24)throw Error('Acorta el texto del diseño para mantener la legibilidad')
 return lines.map((t,i)=>'<path fill="'+color+'" d="'+f.getPath(t,x,y+size+i*size*1.19,size).toPathData(1)+'"/>').join('')
}
export function artwork(root,x,n=0){
 const navy='#0E2A47',blue='#2E4FE0',white='#FFFFFF',dark=!!x.style,ink=dark?white:navy,accent=dark?'#AFC8FF':blue
 const pdf=x.format==='pdf',num=pdf?n+1:1
 const logo=readFileSync(join(root,'assets',dark?'GCODE-blanco.svg':'GCODE-color.svg'),'utf8').replace(/<svg[^>]*>/,'<svg x="64" y="60" width="250" height="61" viewBox="0 0 544.42 132">')
 const label=(text,x,y,w,h,size,color=ink,weight=700)=>block(font(root,weight),text,x,y,w,h,size,color)
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 let body=rect(0,0,1080,1350,dark?navy:'#F1F5FF')+logo+label('EJEMPLO    /    '+x.product,620,68,405,56,28,accent)
 body+=rect(72,165,936,3,accent)
 if(pdf){
  const [h,...copy]=x.lines[n].split('|')
  body+=label(h,72,220,935,320,90)+rect(72,610,936,503,blue,32)
  body+=label(copy.join(' '),126,680,820,366,55,white,600)
  body+=rect(72,1170,936*num/x.lines.length,10,accent,5)
 }else{
  body+=label(x.title,72,218,936,275,76)
  const arr=x.format==='video'?[x.lines[0]]:x.lines
  if(!arr.length||arr.length>3)throw Error('La imagen admite entre una y tres secciones')
  const h=650/arr.length
  arr.forEach((l,i)=>{
   const [head,...copy]=l.split('|'),top=530+i*h
   body+=rect(72,top,936,h-20,white,25)+rect(102,top+34,12,h-88,blue,6)
   body+=label(head,145,top+14,815,58,38,blue)+label(copy.join(' '),145,top+73,810,h-108,44,navy,600)
  })
 }
 body+=label(x.product==='GCODE'?'gcoderd.com':'comandpos.com',72,1236,620,70,34)+label(pdf?String(num).padStart(2,'0')+' / 0'+x.lines.length:x.format==='video'?'GUION':'GCODE',836,1236,180,65,30,accent)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">'+body+'</svg>'
}
// PDF 1.4, one full-bleed JPEG per page. The accompanying text file is the transcript.
export function document(images){
 const parts=['%PDF-1.4\n'],offsets=[0]
 function add(value){const i=offsets.length;offsets.push(parts.reduce((a,b)=>a+B(b).length,0));parts.push(i+' 0 obj\n',value,'\nendobj\n')}
 add('<< /Type /Catalog /Pages 2 0 R >>')
 add('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>3+i*3+' 0 R').join(' ')+'] >>')
 images.forEach((img,i)=>{
  const a=4+3*i,cmd='q 540 0 0 675 0 0 cm /Im Do Q'
  add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 540 675] /Resources << /XObject << /Im '+a+' 0 R >> >> /Contents '+(a+1)+' 0 R >>')
  add(cat(['<< /Type /XObject /Subtype /Image /Width 1080 /Height 1350 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n',img,'\nendstream']))
  add('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')
 })
 const start=cat(parts).length
 return cat([...parts,'xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n'])
}
function zip(files){
 const chunks=[],index=[]
 let pos=0
 for(const [name,raw] of files){
  const data=B(raw),header=Buffer.alloc(30)
  header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(0x5e21,12)
  header.writeUInt32LE(crc32(data),14);header.writeUInt32LE(data.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(name.length,26)
  const entry=Buffer.alloc(46)
  entry.writeUInt32LE(0x02014b50);entry.writeUInt16LE(20,4);header.copy(entry,6,4);entry.writeUInt32LE(pos,42)
  chunks.push(header,name,data);index.push(entry,name);pos+=30+name.length+data.length
 }
 const central=cat(index),end=Buffer.alloc(22)
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(pos,16)
 return cat([...chunks,central,end])
}
const quote=v=>'"'+String(v??'').replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"'
const stamp=s=>s.replace(/[-:]/g,'').replace('.000','')
export async function exportFiles(root,rows,ext){
 const data=rows.map(({approval,brief,metrics,...rest})=>rest)
 const keys=['id','rd','utc','original','product','audience','title','format','objective','status','owner','text','alt','source','alerts']
 const csv='\uFEFF'+[keys,...data.map(x=>keys.map(k=>x[k]))].map(r=>r.map(quote).join(',')).join('\r\n')
 const json=JSON.stringify(data,null,2)
 if(ext==='csv')return B(csv)
 if(ext==='json')return B(json)
 if(ext==='ics')return B(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//GCODE//Studio//ES',...data.filter(x=>x.status!=='cancelado').flatMap(x=>['BEGIN:VEVENT','UID:'+x.id+'@gcoderd.com','DTSTAMP:'+stamp(new Date().toISOString()),'DTSTART:'+stamp(x.utc),'SUMMARY:LinkedIn · '+x.title.replace(/[\\;,]/g,'\\$&').replace(/[\r\n]/g,' '),'STATUS:TENTATIVE','END:VEVENT']),'END:VCALENDAR',''].join('\r\n'))
 if(ext!=='zip'||data.length>31)throw Error('Exporta un mes a la vez')
 const files=[['calendario.csv',csv],['calendario.json',json]],todo=[]
 for(const x of data){
  const prefix=x.id+'/'
  if(x.status==='cancelado'||!x.text){todo.push(x.id+' · '+x.status);continue}
  files.push([prefix+'texto.txt',x.text],[prefix+'fuente.json',JSON.stringify(x,null,2)])
  if(!['pdf','imagen','video'].includes(x.format))continue
  files.push([prefix+'descripcion.txt',x.alt+'\n\n'+x.lines.join('\n')])
  if(x.format==='video'){
   const day=demo(x)
   if(day){
    for(const ext of ['mp4','srt'])files.push([prefix+(ext==='mp4'?'simulacion.mp4':'subtitulos.srt'),readFileSync(join(root,'linkedin-media',day+'.'+ext))])
   }
   todo.push(x.id+(day?' · validar la simulación sin audio y sus subtítulos':' · grabar y revisar subtítulos'))
   files.push([prefix+'guion.txt',x.lines.join('\n')])
  }
  const images=[]
  for(let n=0;n<(x.format==='pdf'?x.lines.length:1);n++){
   const svg=artwork(root,x,n),im=sharp(B(svg))
   files.push([prefix+'arte-'+(n+1)+'.svg',svg])
   if(x.format==='pdf')images.push(await im.jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer())
   else files.push([prefix+(x.format==='video'?'miniatura':'imagen')+'.png',await im.png().toBuffer()])
  }
  if(images.length)files.push([prefix+'documento.pdf',document(images)])
 }
 return zip([...files,['pendientes.txt',todo.join('\n')]])
}
