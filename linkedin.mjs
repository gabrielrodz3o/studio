import {readFileSync,existsSync,mkdirSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {january} from './linkedin-january.mjs'
import {assertEditorial,editorialIssues,similarity} from './editorial.mjs'
import {teachingKey} from './content-policy.mjs'
const topics=JSON.parse(readFileSync(new URL('./linkedin-topics.json',import.meta.url)))
export const page='urn:li:organization:146541963'
export const holidays={'01-01':'Año Nuevo','01-04':'Reyes · traslado por verificar','01-21':'La Altagracia','01-25':'Duarte · traslado por verificar','02-27':'Independencia','03-26':'Viernes Santo','05-01':'Trabajo','05-27':'Corpus Christi','08-16':'Restauración','09-24':'Las Mercedes','11-06':'Constitución','12-25':'Navidad'}
const fail=(ok,msg,status=422)=>{if(!ok)throw Object.assign(Error(msg),{status})}
export function utc(rd){
 fail(/^2027-\d\d-\d\dT\d\d:\d\d$/.test(rd)&&!isNaN(Date.parse(rd+'Z'))&&new Date(rd+'Z').toISOString().slice(0,16)===rd,'Fecha de 2027 inválida')
 return new Date(rd+':00-04:00').toISOString()
}
const formats=['texto','imagen','pdf','video','enlace']
const ranges={texto:[500,1100],imagen:[250,650],pdf:[180,450],video:[150,400],enlace:[250,600]}
export function demo(x){
 const day=x.id.slice(-2)
 return x.format==='video'&&['13','27'].includes(day)&&x.id==='li-2027-01-'+day&&x.version===1&&x.title===january[day][1]&&JSON.stringify(x.lines)===JSON.stringify(january[day][4])?day:null
}
export function warnings(x){
 const [a,b]=ranges[x.format],n=[...x.text].length,out=[]
 if(holidays[x.rd.slice(5,10)])out.push(holidays[x.rd.slice(5,10)]+' · evaluar cambio de fecha')
 if(n&&(n<a||n>b))out.push('Extensión recomendada '+a+'–'+b)
 if(x.format==='video')out.push(demo(x)?'Simulación sin audio · revisar antes de publicar':'Guion · falta grabar y revisar el vídeo')
 if(x.remoteId)out.push('Verificar en el proveedor')
 return out
}
export function calendar(){
 const rows=[],counts=[0,0,0,0,0,0,0]
 let g=0,c=0
 const pool=topics.g.filter((_,i)=>![0,2,7,9,10,11,3].includes(i))
 for(let i=0;i<365;i++){
  const dt=new Date(Date.UTC(2027,0,1+i)),w=dt.getUTCDay()
  if(![1,3,5].includes(w))continue
  const date=dt.toISOString().slice(0,10),rd=date+(w===3?'T10:00':'T09:00'),pos=w===3,n=counts[w]++
  const jan=date.startsWith('2027-01')?january[date.slice(-2)]:null
  const source=jan?null:pos?topics.c[c++%16]:pool[g++]
  const focus=['Durante el turno','Control al cierre','Capacitación del equipo'][Math.floor((c-1)/16)]
  const [format,title,audience,text='',lines=[]]=jan||[
    (pos?['pdf','video']:w===1?['texto','imagen']:['texto','imagen','pdf'])[n%(w===5?3:2)],
    pos?focus+' · '+source[0]:source[0],
    pos?(/caja|cuenta|tarjeta/.test(source[0])?'Caja':'Restaurantes'):w===1?'Operaciones':n%2?'Tecnología':'Gerencia']
  rows.push({id:'li-'+date,version:1,channel:'linkedin',page,brand:'GCODE',product:pos?'ComandPOS':'GCODE',
   original:rd,rd,utc:utc(rd),audience,format,title,text,lines,alt:lines.join('. ').replaceAll('|',' · '),
   objective:/solicita una demostración|gcoderd.com/i.test(text)||(!jan&&w===5&&n%2===0)?'Conversación comercial':pos?'Evaluar producto':w===1?'Detectar un problema':'Tomar una decisión',
   source:jan?'Guion editorial GCODE · ejemplo · 2026-12-15':'programa2027.csv · '+source[5],brief:source?.slice(1,5)||[],
   owner:'Marketing',status:jan?'borrador':'idea',approval:null,provider:null,remoteId:null,style:0,metrics:{}})
 }
 return rows
}
function generate(x,variant=0){
 const [caseText,step,test,end]=x.brief
 const title=x.title
 const close=x.objective==='Conversación comercial'?'Cuéntanos tu caso en https://gcoderd.com/contacto?utm_source=linkedin&utm_medium=organic&utm_campaign=gcode2027':'¿Qué comprobarías primero con tu equipo?'
 const lead=x.title.split(' · ')[0]
 const angle=lead==='Control al cierre'?'Al cerrar el turno, revisa un caso que quedó abierto.':lead==='Capacitación del equipo'?'Para entrenar a alguien nuevo, ensaya esta situación.':lead==='Durante el turno'?'Durante el servicio, haz una pausa para comprobar el recorrido.':''
 const opening=variant?'En una revisión con tu equipo, plantea este caso.\n\n'+title:angle?title.split(' · ').at(-1)+'\n\n'+angle:title
 const body=caseText?[caseText,step,test,end]:x.lines.map(l=>l.split('|').at(-1))
 const lesson=body.length?body.join(' '):'Elige un ejemplo de trabajo y sigue el recorrido desde la solicitud hasta que la persona responsable confirme el resultado.'
 const text=x.format==='texto'?[opening,lesson,'En GCODE proponemos repetir el recorrido con un cambio de última hora. Pide a quien recibe la información que indique qué dato utilizó y a quién avisaría si encuentra una diferencia. Esa respuesta ayuda a decidir dónde hace falta una comprobación antes de automatizar el proceso.',close].join('\n\n'):[opening,lesson,close].join('\n\n')
 const lines=x.format==='pdf'?[title+'|Ejercicio para '+x.audience.toLowerCase(),...body.map((v,i)=>['Situación','Primera acción','Comprobación','Decisión'][i]+'|'+v),'Tu siguiente paso|'+close.replace(/https:.+$/,'gcoderd.com')]:
 x.format==='video'?body.map((v,i)=>['00–07','07–14','14–21','21–28'][i]+'|'+v):
 x.format==='imagen'?body.slice(-3).map((v,i)=>['Inicio','Revisión','Resultado'][i]+'|'+v):[]
 return {text,lines,alt:lines.join('. ').replaceAll('|',' · ')}
}
export function digest(x){return createHash('sha256').update(JSON.stringify([x.page,x.id,x.version,x.rd,x.utc,x.title,x.format,x.text,x.lines,x.alt,x.style,x.product,x.source,'corte03-v1'])).digest('hex')}
const open=x=>!['cancelado','en cola local'].includes(x.status)
export class LinkedIn{
 constructor(root){
  this.dir=join(root,'.studio-state','linkedin');this.file=join(this.dir,'2027.json')
  this.state=existsSync(this.file)?JSON.parse(readFileSync(this.file)):{paused:true,rows:calendar(),audit:[]}
 }
 snapshot(weekly=[]){
  const {rows,paused}=this.state
  const texts=new Map(),drafts=[...new Set([...topics.drafts,...weekly])]
  for(const x of rows)if(x.text&&x.status!=='cancelado'){const k=teachingKey([x.text]);texts.set(k,(texts.get(k)||0)+1)}
  return {paused,connected:false,base:topics.base,page,rows:rows.map(x=>({...x,demo:demo(x),alerts:[...warnings(x),...editorialIssues([x.text,x.lines]),...(x.text&&drafts.some(t=>similarity(t,x.text)>=0.165)?['Tema similar a un borrador previo']:[]),...(texts.get(teachingKey([x.text]))>1?['Texto repetido']:[])],cta:x.text.trim().split('\n').at(-1),tags:x.text.match(/#[\p{L}\d_]+/gu)||[]})),drafts,holidays}
 }
 change(input,actor,now=new Date()){
  const {action,id,version}=input
  fail(['admin','editor'].includes(actor.role),'Sin permiso',403)
  if(['approve','queue','pauseAll','resume','cancel','metrics'].includes(action))fail(actor.role==='admin','Requiere administrador',403)
  const state=structuredClone(this.state),rows=state.rows
  let x=rows.find(t=>t.id===id)
  if(action==='pauseAll'||action==='resume')state.paused=action==='pauseAll'
  else if(action==='batch'){
   fail(/^2027-(0[1-9]|1[012])$/.test(input.month),'Mes inválido')
   for(const row of rows)if(row.rd.startsWith(input.month)&&row.status==='idea'&&!row.text&&!row.manual){
    Object.assign(row,generate(row),{status:'borrador',version:row.version+1})
   }
  }else{
   fail(x&&x.version===version,'La pieza cambió. Actualiza antes de continuar.',409)
   fail(!x.attempt&&!x.remoteId,'Comprueba la cancelación remota antes de continuar')
   const was=x.status
   if(input.expectedStatus)fail(was===input.expectedStatus,'El estado cambió. Actualiza la vista.',409)
   if(action==='duplicate'){
    x={...structuredClone(x),id:'li-'+randomUUID(),version:1,status:'borrador',approval:null,metrics:{},manual:true}
    rows.push(x)
   }else if(action==='save'||action==='rewrite'||action==='design'){
    fail(open(x),'Pausa la pieza antes de editarla')
    if(action==='save'){
     const v=input.values
     for(const k of ['title','text','owner','rd','format','alt','audience','objective','source']){
      fail(typeof v[k]==='string'&&v[k].length<6500,'Campo inválido '+k);x[k]=v[k].trim()
     }
     fail(x.title.length<=145&&x.owner.length<=80&&x.audience.length<=110&&x.objective.length<=120,'Reduce los campos de clasificación')
     fail(x.title&&x.owner&&x.audience&&x.objective&&formats.includes(x.format),'Faltan datos editoriales')
     fail(Array.isArray(v.lines)&&v.lines.length<=8&&v.lines.every(t=>typeof t==='string'&&t.length<=350),'Revisa las láminas')
     x.lines=v.lines;x.utc=utc(x.rd)
     if(x.rd!==this.state.rows.find(t=>t.id===id).rd)fail(new Date(x.utc)>now&&!rows.some(t=>t!==x&&t.utc===x.utc&&t.status!=='cancelado'),'Fecha pasada u horario ocupado')
     x.manual=true
    }else if(action==='design')x.style=1-x.style
    else{
     fail(!x.manual||input.confirm===true,'Confirma antes de sustituir tu texto')
     const original=january[x.original.slice(-2)]
     if(was==='idea'){Object.assign(x,generate(x))}
     x.variant=1-(x.variant||0)
     x.text=x.original.startsWith('2027-01')?(x.variant?x.title+'\n\n'+original[3]:original[3]):generate(x,x.variant).text
    }
    fail([...x.text].length<=3000,'El texto supera 3,000 caracteres')
    x.approval=null;x.status='borrador';x.version++
   }else if(action==='review'||action==='approve'){
    assertEditorial([x.text,x.lines,x.alt])
    fail(action==='review'?was==='borrador':was==='revisión','Transición no válida')
    fail(x.text&&x.source&&x.page===page&&x.brand==='GCODE'&&x.utc===utc(x.rd),'Revisa el contenido, la fuente y la página')
    fail(!rows.some(t=>t!==x&&t.status!=='cancelado'&&(t.utc===x.utc||teachingKey([t.text])===teachingKey([x.text]))),'Texto u horario duplicado')
    fail(!/\*\*/.test(x.text)&&(x.text.match(/#[\p{L}\d_]+/gu)||[]).length<=3,'Revisa Markdown y etiquetas')
    if(['imagen','pdf','video'].includes(x.format))fail(x.alt&&x.lines.length>0&&x.lines.every(t=>t.includes('|')&&t.split('|').every(v=>v.trim())),'Falta descripción o recurso')
    if(x.format==='pdf')fail(x.lines.length>=5,'El PDF necesita entre 5 y 8 láminas')
    if(x.format==='enlace')fail((x.text.match(/https?:\/\//g)||[]).length===1,'Incluye un único enlace')
    x.status=action==='review'?'revisión':'aprobado'
    if(action==='approve')x.approval={by:actor.username,at:now.toISOString(),hash:digest(x)}
   }else if(action==='queue'){
    fail(!state.paused&&was==='aprobado'&&digest(x)===x.approval?.hash&&x.page===page,'Verifica la aprobación o la pausa global')
    fail(x.format!=='video'&&new Date(x.utc)>now,'Falta vídeo final o la fecha ya pasó')
    x.status='en cola local'
   }else if(action==='pause'||action==='cancel'){
    fail(was!=='cancelado','Pieza cancelada')
    x.status=action==='pause'?'pausado':'cancelado';x.approval=null;x.version++
   }else fail(false,'Acción no admitida')
  }
  state.audit.push({id:x?.id,action,by:actor.username,at:now.toISOString(),version:x?.version})
  this.persist(state)
  return {ok:true,id:x?.id}
 }
 remote(x,patch,actor){
  const state=structuredClone(this.state)
  const row=state.rows.find(t=>t.id===x.id)
  fail(row&&row.version===x.version,'Actualiza la pieza antes de enviar',409)
  Object.assign(row,patch)
  state.audit.push({id:x.id,action:row.status,by:actor.username,at:new Date().toISOString(),version:row.version})
  this.persist(state)
  return {ok:true,id:x.id,status:row.status}
 }
 persist(state){
  mkdirSync(this.dir,{recursive:true})
  writeFileSync(this.file+'.tmp',JSON.stringify(state),{mode:0o600});renameSync(this.file+'.tmp',this.file)
  this.state=state
 }
}
