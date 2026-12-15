import {contact,auditCopy} from './brand-voice.mjs';
import {planArt,checkArt} from './art-direction.mjs';
import {exampleFor} from './examples.mjs';
import {posPlan} from './seasonal.mjs';
import {businessStart,businessPlan,checkBusinessPlan} from './business-program.mjs';
import {deepenPlan} from './content-depth.mjs';
import {createHash} from 'node:crypto';
export const PROGRAM_START='2026-11-25';
export const SHARED_START='2026-12-15';
const feedOwners=['comandpos','gcode','comandpos','gcode','comandpos','gcode','gcode'];
const storyOwners=['comandpos','gcode','gcode','gcode','comandpos','gcode','comandpos'];
const formats=['imagen','video','carrusel','imagen','video','carrusel','video'];
export const programPolicy={version:2,story_visual_version:9,feed_visual_version:9,effective_date:SHARED_START,week:formats.map((format,i)=>({format,feed:feedOwners[i],stories:storyOwners[i]})),timezone:'America/Santo_Domingo',feed:{gcode:4,comandpos:3,total:7},stories:{gcode:8,comandpos:6,times:['13:00','18:00']},publication_time:'10:30',layouts:['flow','checklist','focus'],voice_budget_unchanged:true};
const at=(d,t)=>new Date(d+'T'+t+':00-04:00').toISOString();
export function programCalendar(day,brand){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||new Date(day+'T12:00Z').toISOString().slice(0,10)!==day)throw Error('Fecha inválida');
 const weekday=new Date(day+'T12:00Z').getUTCDay(),owner=[0,4].includes(weekday)?'comandpos':'gcode';const shared=day>=SHARED_START;
 const kind=formats[weekday];
 const prefix=brand==='gcode'?'gcode-software:':'';
 return [{key:kind==='video'?'video':'feed',kind,hour:null,time:'10:30',production:'06:30'},...['13','18'].map(h=>({key:'story-'+h,kind:'historia_social',hour:Number(h),time:h+':00',production:h==='13'?'09:00':'14:00'}))].filter(s=>brand===(shared?(s.hour?storyOwners:feedOwners)[weekday]:owner)).map(s=>({...(shared?{sharedWeek:weekday}:{}),id:prefix+day+':'+s.key,date:day,key:s.key,kind:s.kind,hour:s.hour,program_version:2,daily_instagram:s.key==='video',production_at:at(day,s.production),deadline:at(day,s.time),request_key:'studio-v2:'+brand+':'+day+':'+s.key,targets:(s.hour?['instagram','facebook']:['instagram','facebook','tiktok']).map(channel=>({channel,at:at(day,s.time)}))}));
}
// Educational guidance and explicitly illustrative workflows; no invented clients or results.
const entries=[
 ['cotizaciones','automation','Tu cotización no debería perderse','Un seguimiento útil deja claro quién responde y qué sigue.',['Consulta recibida','Responsable asignado','Seguimiento pendiente'],'¿Dónde se queda tu seguimiento?'],
 ['compras','automation','¿Quién aprobó esta compra?','Define responsables antes de automatizar una solicitud.',['Solicitud registrada','Revisión del encargado','Decisión documentada'],'¿Cómo aprueban las compras?'],
 ['duplicados','automation','Copiar el dato dos veces cuesta','Localiza dónde tu equipo vuelve a escribir la misma información.',['Identifica el origen','Define quién lo valida','Conecta el siguiente paso'],'¿Qué dato copias todos los días?'],
 ['excepciones','automation','No todo se debe automatizar','Reserva una revisión para los casos que necesitan criterio.',['Regla habitual','Caso excepcional','Revisión humana'],'¿Qué decisión debe revisar alguien?'],
 ['solicitudes','automation','El mensaje necesita un siguiente paso','Una solicitud necesita responsable, prioridad y estado.',['Registra la solicitud','Asigna responsable','Actualiza el estado'],'¿Quién responde cada solicitud?'],
 ['app-tarea','app','Antes de crear una app, dibuja esto','Empieza por una persona, una tarea y el resultado que espera.',['Quién la utilizará','Qué necesita hacer','Qué resultado verá'],'Guarda esta guía para tu proyecto'],
 ['app-campo','app','El técnico necesita la información','Diseña la visita para que el equipo encuentre lo necesario.',['Dirección y contacto','Trabajo por realizar','Registro de la visita'],'¿Qué consulta tu equipo en ruta?'],
 ['app-version','app','Tu primera versión necesita foco','Elige el proceso principal antes de añadir más pantallas.',['Una tarea importante','Un recorrido completo','Una prueba con usuarios'],'¿Qué debe resolver tu primera app?'],
 ['app-permisos','app','No todos necesitan ver lo mismo','Define accesos según las tareas de cada persona.',['Persona y función','Datos necesarios','Acciones permitidas'],'Revisa los accesos con tu equipo'],
 ['app-conexion','app','¿Qué pasa si se pierde la señal?','Incluye la conectividad en la definición de tu aplicación.',['Detectar la desconexión','Explicar qué se guardó','Confirmar al reconectar'],'Anota este caso antes de desarrollar'],
 ['crm-pendiente','erp','El cliente volvió a preguntar','Un historial claro ayuda a continuar una conversación.',['Consulta anterior','Responsable actual','Próxima acción'],'¿Dónde guardas el seguimiento?'],
 ['erp-stock','erp','Ventas y almacén deben conversar','Revisa cómo se actualizan las existencias entre áreas.',['Movimiento registrado','Disponibilidad revisada','Diferencia investigada'],'¿Trabajan con la misma información?'],
 ['erp-compra','erp','Llegó la mercancía. ¿Era lo pedido?','Relaciona lo solicitado con lo que se recibió.',['Pedido al proveedor','Recepción registrada','Diferencias revisadas'],'Revisa este flujo con almacén'],
 ['erp-proyecto','erp','Cada pendiente necesita un dueño','Organiza tareas y responsables antes de pedir más reportes.',['Proyecto identificado','Responsable visible','Fecha acordada'],'¿Qué pendiente no tiene responsable?'],
 ['erp-migracion','erp','Antes de migrar, limpia tus datos','Revisa el contenido que llevará el nuevo sistema.',['Duplicados detectados','Campos completos','Muestra comprobada'],'Guarda esta lista para tu migración'],
 ['web-servicios','web','Te buscan. ¿Entienden qué haces?','Tu web debe explicar el servicio y facilitar el contacto.',['Qué problema atiendes','Cómo puedes ayudar','Cómo iniciar la consulta'],'Revisa tu página desde un celular'],
 ['web-formulario','web','Tu formulario también conversa','Pregunta solo lo necesario para dar el siguiente paso.',['Necesidad del cliente','Dato de contacto','Confirmación del envío'],'¿Qué pregunta sobra en tu formulario?'],
 ['web-catalogo','web','Tu catálogo merece orden','Ayuda a encontrar opciones sin enviar fotos una por una.',['Categorías claras','Información comparable','Vía de consulta'],'¿Se encuentra fácil lo que vendes?'],
 ['web-movil','web','Prueba tu web con una sola mano','Revisa la experiencia desde el teléfono de tu cliente.',['Texto legible','Acción fácil de tocar','Formulario sencillo'],'Haz esta prueba en tu celular'],
 ['web-objetivo','web','Una página necesita un objetivo','Define la acción principal que esperas de una visita.',['Una propuesta clara','Una acción principal','Un resultado medible'],'¿Qué debe hacer quien entra?'],
 ['datos-pregunta','erp','El reporte empieza con una pregunta','Elige la decisión antes de llenar una pantalla de gráficos.',['Pregunta del negocio','Dato necesario','Acción al revisar'],'¿Qué decisión debe ayudar a tomar?'],
 ['datos-definicion','erp','¿Todos entienden igual esta cifra?','Acordar una definición evita comparar datos distintos.',['Qué incluye el dato','Qué periodo utiliza','Quién lo valida'],'Define el indicador con tu equipo'],
 ['respaldo','automation','Guardar una copia no termina la tarea','Incluye una prueba de recuperación en tu plan de respaldo.',['Qué se respalda','Dónde se conserva','Cómo se recupera'],'¿Cuándo probaron la recuperación?'],
 ['seguridad-acceso','app','Un acceso compartido pierde claridad','Revisa quién entra y qué puede modificar en el sistema.',['Cuenta identificable','Permiso necesario','Acceso que se retira'],'Revisa las cuentas de tu equipo'],
 ['soporte-ticket','automation','¿Quién está resolviendo este caso?','El seguimiento necesita algo más que un mensaje.',['Solicitud recibida','Equipo asignado','Estado actualizado'],'¿Cómo organizan las solicitudes?'],
 ['pruebas','app','La función también debe fallar bien','Prueba qué ocurre cuando faltan datos o algo no responde.',['Dato incompleto','Acción repetida','Respuesta interrumpida'],'Incluye estos casos en tu revisión'],
 ['prototipo','web','Una pantalla puede evitar confusiones','Revisa el recorrido antes de construir todas las funciones.',['Necesidad explicada','Prototipo revisado','Cambios acordados'],'¿Qué probarías antes de desarrollar?'],
 ['alcance','automation','Tu proyecto necesita acuerdos claros','Deja visibles las funciones que entran en la primera entrega.',['Objetivo definido','Alcance acordado','Criterio de aceptación'],'Guarda esta guía para tu proyecto'],
 ['rent-cars','app','Una reserva necesita información clara','Ejemplo de proceso para una empresa de alquiler de vehículos.',['Solicitud de reserva','Disponibilidad revisada','Entrega coordinada'],'¿Cómo coordinan las reservas?'],
 ['equipo-proceso','erp','Explica el proceso antes de la herramienta','Una conversación con quienes hacen el trabajo revela lo importante.',['Quién hace la tarea','Qué le impide avanzar','Qué necesita consultar'],'Pregunta esto a tu equipo']
];
const pos=[
 ['mesas','erp','¿Qué mesas necesitan atención?','Revisa el estado de las mesas antes de tomar otra decisión.',['Consulta el salón','Revisa cada estado','Atiende los pendientes'],'¿Cómo revisas el salón?','mesas'],
 ['comandas','automation','El pedido debe llegar claro','Comprueba la información que recibe cocina antes de continuar.',['Producto seleccionado','Indicación revisada','Comanda enviada'],'Revisa el pedido con tu equipo','cocina'],
 ['cuentas','erp','Antes de cerrar, revisa la cuenta','Comprueba productos, cargos y forma de pago.',['Productos de la cuenta','Importe por cobrar','Forma de pago'],'Haz esta revisión antes de cobrar','cuenta'],
 ['reportes','erp','Mira el periodo antes de comparar','Un reporte se entiende mejor cuando revisas sus filtros.',['Periodo seleccionado','Datos del reporte','Diferencias a revisar'],'¿Qué revisas al terminar el turno?','reporteBI'],
 ['cobros','automation','Cada cobro necesita seguimiento','Consulta las cuentas pendientes y acuerda el próximo paso.',['Cuenta identificada','Pendiente revisado','Seguimiento acordado'],'Organiza los pendientes del día','cuentaxcobrar'],
 ['turno','erp','El siguiente turno necesita contexto','Deja claros los pendientes al cambiar de equipo.',['Cuentas por revisar','Pedidos pendientes','Encargado informado'],'¿Qué entregas al cerrar tu turno?','mesas'],
 ['pedido','automation','Confirma antes de enviar','Revisar el pedido ayuda a detectar una selección incorrecta.',['Productos correctos','Cantidad revisada','Destino confirmado'],'Revisa estos tres puntos','cocina'],
 ['metodos','erp','No mezcles las formas de pago','Revisa cómo se registró cada cobro en el turno.',['Efectivo registrado','Tarjeta revisada','Diferencia documentada'],'Revisa el cierre con tu equipo','cuenta'],
 ['ventas','erp','Un total necesita contexto','Consulta el periodo y la información que compone el reporte.',['Fechas del reporte','Operaciones incluidas','Pendientes por revisar'],'¿Qué explica la cifra del día?','reporteBI'],
 ['salon','app','Cada mesa cuenta una parte del servicio','Consulta las mesas y prioriza lo que necesita atención.',['Mesa identificada','Cuenta consultada','Siguiente acción'],'Consulta el estado antes de actuar','mesas'],
 ['cocina','automation','Una indicación debe verse a tiempo','Revisa la información del pedido que se envía a producción.',['Producto y cantidad','Indicaciones claras','Centro de producción'],'¿Qué necesita saber cocina?','cocina'],
 ['revision','erp','Un cierre merece una revisión','Documenta las diferencias para poder investigarlas.',['Importes revisados','Diferencias anotadas','Responsable informado'],'Guarda esta revisión para el cierre','cuenta']
];
export const programCatalog=[...entries.map(e=>['gcode',...e]),...pos.map(e=>['comandpos',...e])].map(([brand,id,topic,title,body,points,cta,asset])=>({brand,id,topic,title,body,points,cta,asset:asset||null}));
export function selectProgram(slot,history,brand,ledger){
 if(brand==='comandpos'&&slot.date>=businessStart)return planArt(posPlan(slot,history,programCatalog.filter(c=>c.brand===brand)),history);
 if(brand==='gcode'&&slot.date>=businessStart)return planArt(businessPlan(slot,history,ledger),history);
 const past=history.filter(s=>s.editorial?.studio_v2&&s.date<=slot.date).map(s=>s.editorial),pool=programCatalog.filter(p=>p.brand===brand),recent=past.slice(-12);
 const seed=createHash('sha256').update(slot.id).digest().readUInt32BE(0);
 const score=p=>past.filter(h=>h.topic===p.id).length*100+recent.filter(h=>h.topic===p.id).length*1000+(recent.at(-1)?.category===p.topic?20:0);
 const ordered=[...pool].sort((a,b)=>score(a)-score(b)||((pool.indexOf(a)+seed)%pool.length)-((pool.indexOf(b)+seed)%pool.length));
 const p=ordered[0],layout=['flow','checklist','focus'].find(x=>x!==past.at(-1)?.layout&&x!==past.at(-2)?.layout)||'flow';
 return {studio_v2:true,version:2,brand_id:brand,date:slot.date,story:!!slot.hour,hour:slot.hour,topic:p.id,scenario_id:p.id,category:p.topic,title:p.title,body:p.body,points:p.points,cta:p.cta,asset:p.asset,layout,commercial:false,source:brand==='gcode'?'https://gcoderd.com':'https://comandpos.com',example:brand==='gcode'};
}
export function programScript(plan,kind,key,brand={}){
 const business=plan.content_revision===10;
 if(business)checkBusinessPlan(plan);else plan=deepenPlan(plan);
 const identity=plan.date>='2026-12-15';
 const product=plan.brand_id==='comandpos'||['MESAS','COCINA'].includes(plan.case_key);
 if(identity){if(!plan.art)plan=planArt(plan);checkArt(plan)}
 if(identity)plan={...plan,...contact(plan),caseExample:exampleFor(plan),identity_version:2,signature:product?'ComandPOS':'GCODE',sector:plan.sector||'Restaurantes',subject:plan.subject||'Servicio en el restaurante'};
 const name='studio-v2-'+createHash('sha256').update(key).digest('hex').slice(0,18),label=plan.brand_id==='gcode'?'GCODE':'ComandPOS by GCODE';
 let caption=business?[plan.title,plan.body,...(plan.hour===13?[]:plan.step_details),plan.hour===18||plan.hour===13?'':plan.service,'Ejemplo ilustrativo de GCode.',plan.cta,'#GCODE #SoftwareAMedida #EmpresasRD'].filter(Boolean).join('\n\n'):[plan.title,plan.body,...plan.points.map((p,i)=>`${i+1}. ${p}${plan.step_details ? ": " + plan.step_details[i] : ""}`),plan.example?'Ejemplo de proceso; el alcance de una solución se define según tu empresa.':'Funciones según plan y configuración.',plan.brand_id==='gcode'?'Cuéntanos qué proceso quieres resolver por mensaje directo.':plan.cta,plan.brand_id==='gcode'?'#GCODE #SoftwareAMedida #EmpresasRD':'#ComandPOS #RestaurantesRD #GCODE'].join('\n\n');
 if(identity)caption=caption.replace(/GCode/g,'GCODE').replace('ComandPOS by GCODE','ComandPOS').replace('Ejemplo ilustrativo de GCODE.',product?'ComandPOS · Un producto de GCODE.':'Ejemplo ilustrativo de GCODE.');
 if(identity&&product&&Number.isInteger(plan.pos_index)){
   const detail=plan.points.map((label,i)=>label+' · '+plan.step_details[i]);
   caption=[plan.title,plan.body,...(plan.hour===13?[]:detail),'Escena ilustrativa. Datos de prueba de ComandPOS.',plan.cta,'#ComandPOS #RestaurantesRD #GCODE'].join('\n\n');
 }
 if(identity&&product)caption=caption.replace('Funciones según plan y configuración.','Datos de prueba. Funciones según plan y configuración.').replace('ComandPOS · Un producto de GCODE.','Datos de prueba de ComandPOS.');
 if(plan.caseExample)caption=caption.replace(plan.body,plan.body+"\n\nEjemplo: "+plan.caseExample.join(" "));
 if(identity)caption=caption.replace('Ejemplo ilustrativo de GCODE.','Escena ilustrativa de GCODE.').replace('Datos de prueba. Funciones según plan y configuración.','Escena ilustrativa. Datos de prueba de ComandPOS.').replace('Ejemplo: Ventas','Ejemplo: ventas');
 if(identity){
   caption=caption.replace(/GCode/g,'GCODE');
   if(product)caption=caption.replace('#GCODE #SoftwareAMedida #EmpresasRD','#ComandPOS #RestaurantesRD #GCODE');
   const issues=auditCopy(caption);
   if(issues.length)throw Error(issues.join(' '));
 }
 const common={...(identity&&kind==='video'?{identity_logo:product?'assets/v2-ComandPOS-respaldo-color.png':'assets/v2-GCODE-horizontal-blanco.png'}:{}),...((identity||plan.business_feed===11)&&kind==='video'&&['mesas','cocina','cuenta','cuentaxcobrar','reporteBI'].includes(plan.asset)?{demo_file:'assets/gcode-'+plan.asset+'.webp'}:{}),nombre:name,brand_id:plan.brand_id,caption,editorial:plan};
 if(kind==='video')return {...common,formato:'historia',voz:true,subtitulos:true,perfil_voz:'n8n',cover_time:1,brand:{name:identity?plan.signature:label,primary:product?'#0E2A47':'#2E4FE0',accent:product?'#FF6B35':'#2E4FE0'},escenas:[
  {titulo:plan.title,texto:plan.body,voz:(identity||plan.business_feed)?plan.title:plan.title+' '+plan.body,software_beat:'problem',dur:identity?4:6},
  ...((plan.business_feed||identity)?[{titulo:plan.subject,texto:plan.body,voz:plan.body,software_beat:'solution',dur:identity?5:7}]:[]),
  ...plan.points.map((p,i)=>({titulo:p,texto:plan.step_details?.[i]||plan.points[(i+1)%3],voz:business||(identity&&Number.isInteger(plan.pos_index))?plan.step_details[i]:['Comienza por: ','Después, revisa: ','Por último: '][i]+p+'.',software_beat:'detail',studio_step:i,dur:identity&&Number.isInteger(plan.pos_index)?Math.max(5,plan.step_details[i].split(/\s+/).length*.42):4.5})),
  {titulo:plan.cta,texto:business?plan.service:plan.example?'Conversemos sobre tu proceso.':'Revisa esta operación con tu equipo.',voz:plan.business_feed?plan.service+' '+plan.cta:plan.cta,software_beat:'closing',role:'closing',dur:plan.business_feed?(identity?6:9):4.5}
 ].map(e=>({tipo:'media',layout:'minimal',studio_v2:true,software_story:plan.category,software_steps:plan.points,voz_inicio:0,...e,...(identity?{titulo:e.titulo.replace(/GCode/g,'GCODE'),texto:e.texto.replace(/GCode/g,'GCODE')}:{} )}))};
 return {...common,...(business&&plan.visual==='context'?{visual_scene_style:'photo',ejemplo:plan.scene}:{}),layout:'brand',tipo:kind,titular:plan.title,subtitulo:plan.body,cta:plan.cta,slides:kind==='carrusel'?[{titulo:plan.title,texto:plan.body},...plan.points.map((p,i)=>({titulo:p,texto:plan.step_details?.[i]||['Identifica qué necesita tu equipo para comenzar.','Define quién debe revisar este paso.','Deja claro cómo continúa el proceso.'][i]})),...(plan.business_feed?[{titulo:plan.cta,texto:plan.service}]:plan.brand_id==='gcode'?[]:[{titulo:plan.cta,texto:'Guarda esta guía para revisarla con tu equipo.'}])]:[]};
}
