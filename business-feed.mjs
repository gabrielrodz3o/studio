// Verified product names, capabilities and illustrative workflows. No client outcomes.
export const feedCases=[
 {"key":"MESAS","category":"erp","sector":"Restaurantes","subject":"ComandPOS","title":"¿Qué mesa está libre ahora?","problem":"Llega un grupo al salón y el anfitrión busca dónde sentarlo.","steps":[["Vista del salón","Abre el mapa de mesas de ComandPOS."],["Estado de la mesa","Compara las mesas libres con las ocupadas."],["Asignación del grupo","Confirma la mesa antes de llevar al grupo."]],"service":"ComandPOS es el sistema de GCode para gestionar tu restaurante.","asset":"mesas"},
 {"key":"PROYECTO","category":"app","sector":"Equipo GCode","subject":"Definición de alcance","title":"¿Cómo empieza un proyecto en GCode?","problem":"Antes de escribir código, revisamos una tarea con la persona que la realiza.","steps":[["Trabajo actual","Muéstranos cómo empieza y termina la tarea."],["Punto de espera","Identifica dónde se detiene la operación."],["Primera entrega","Acuerda qué resultado se probará primero."]],"service":"El equipo de GCode puede ayudarte a definir el alcance de tu proyecto.","asset":null},
 {"key":"COCINA","category":"erp","sector":"Restaurantes","subject":"ComandPOS","title":"¿Qué orden sigue en cocina?","problem":"En hora pico llegan varios pedidos a la vez. ¿Cuál está en preparación?","steps":[["Entrada de órdenes","Ubica el número del pedido en ComandPOS."],["Preparación","Revisa los platos de esa orden en el tablero."],["Coordinación de salida","Contrasta la orden con lo que va a salir."]],"service":"ComandPOS permite ver qué órdenes están en preparación.","asset":"cocina"},
 {"key":"INTEGRAR","category":"automation","sector":"Integraciones","subject":"Viabilidad técnica","title":"¿Se pueden conectar tus dos sistemas?","problem":"Antes de prometer una integración, hay que comprobar qué permite cada aplicación.","steps":[["Dato de origen","Elige un dato que hoy escribes dos veces."],["Acceso disponible","Revisa la documentación con tu proveedor."],["Prueba controlada","Envía un registro de prueba y verifica su destino."]],"service":"En GCode evaluamos las interfaces disponibles y sus límites.","asset":null},
 {"key":"TURNO","category":"app","sector":"Hotelería","subject":"G-Hotel","title":"¿Qué recibe el próximo turno del hotel?","problem":"Una habitación quedó pendiente de revisión y el nuevo turno empieza a recibir huéspedes.","steps":[["Estado de habitación","Confirma qué habitaciones siguen pendientes."],["Responsable de piso","Identifica quién debe revisar cada una."],["Aviso a recepción","Comunica cuándo se puede asignar la habitación."]],"service":"Conoce G-Hotel y revisa con GCode los procesos de tu hotel.","asset":null},
 {"key":"MIGRAR","category":"erp","sector":"Implementación","subject":"Migración de datos","title":"¿Tu catálogo tiene dos códigos para el mismo artículo?","problem":"Un cambio de sistema puede arrastrar errores que ya existen en tu archivo de productos.","steps":[["Muestra de datos","Compara referencias de una familia de artículos."],["Código principal","Elige el que conservará el historial correcto."],["Carga de prueba","Verifica precios y cantidades antes de migrar."]],"service":"GCode puede acompañar la implementación y la revisión de datos.","asset":null},
 {"key":"DEMO","category":"web","sector":"Equipo GCode","subject":"Demostración","title":"¿Qué pedir en una demo de software?","problem":"Ver una lista de funciones sirve de poco si tu equipo no puede probar una tarea concreta.","steps":[["Caso de prueba","Lleva un ejemplo sin datos personales."],["Excepción frecuente","Pide ver qué ocurre cuando algo sale mal."],["Resultado esperado","Comprueba si obtienes el documento que usas."]],"service":"En GCode coordinamos demostraciones según el proceso que quieras revisar.","asset":null},
 {"key":"CAPACITAR","category":"app","sector":"Equipo GCode","subject":"Capacitación","title":"¿El equipo puede operar sin el instructor?","problem":"Una capacitación se pone a prueba cuando la primera persona intenta trabajar por su cuenta.","steps":[["Tarea por función","Elige una operación frecuente de cada puesto."],["Práctica guiada","Deja que el usuario complete los pasos."],["Prueba individual","Observa qué dudas persisten al repetir la tarea."]],"service":"GCode puede incluir capacitación en el plan de implementación.","asset":null},
 {"key":"CASOS","category":"automation","sector":"Atención","subject":"Help Desk","title":"¿Qué consulta lleva más tiempo esperando?","problem":"Tres personas escribieron por vías distintas y el equipo empezó por el mensaje más reciente.","steps":[["Registro de entrada","Reúne las consultas con su hora de llegada."],["Orden de atención","Combina antigüedad e impacto al priorizar."],["Revisión de pendientes","Detecta los casos que siguen sin respuesta."]],"service":"Solicita a GCode una demostración de Help Desk para tu equipo.","asset":null},
 {"key":"MONEDA","category":"erp","sector":"Casas de cambio","subject":"Cambio","title":"¿Qué tasa se usó en esta operación?","problem":"La tasa cambió durante el turno y el encargado revisa una transacción de la mañana.","steps":[["Hora de operación","Ubica el movimiento por fecha y hora."],["Tasa aplicada","Consulta el valor usado en ese momento."],["Importe de referencia","Contrasta el cálculo con el comprobante."]],"service":"Consulta con GCode el alcance de Cambio para casas de cambio.","asset":null},
 {"key":"PRUEBA","category":"app","sector":"Calidad","subject":"Pruebas de software","title":"¿Qué ocurre si el usuario toca enviar dos veces?","problem":"En una pantalla lenta, una segunda pulsación puede iniciar la misma operación otra vez.","steps":[["Primer toque","Muestra que la solicitud está en curso."],["Espera visible","Evita aceptar otra orden mientras se procesa."],["Respuesta al usuario","Confirma el resultado o explica cómo reintentar."]],"service":"En GCode podemos diseñar estas validaciones con tu equipo.","asset":null},
 {"key":"FORMATO","category":"automation","sector":"Contabilidad","subject":"Intercambio de datos","title":"¿Por qué tu sistema invierte el día y el mes?","problem":"Dos aplicaciones interpretan la misma fecha de forma distinta al importar un archivo.","steps":[["Fecha de muestra","Elige el 5 de abril para la prueba."],["Formato acordado","Define el orden de año, mes y día."],["Lectura en destino","Comprueba que el destino conserva el 5 de abril."]],"service":"GCode estudia cómo validar datos entre aplicaciones.","asset":null},
 {"key":"ALERTA","category":"erp","sector":"Abastecimiento","subject":"Reposición","title":"¿Cuándo pedir más mercancía?","problem":"Un artículo se vende todos los días y el proveedor tarda una semana en entregar.","steps":[["Consumo habitual","Calcula cuántas unidades salen por día."],["Plazo de entrega","Revisa cuánto tarda el proveedor en reponer."],["Punto de pedido","Incluye la demanda prevista y una reserva prudente."]],"service":"En GCode diseñamos alertas según las reglas de tu operación.","asset":null},
 {"key":"PORTAL","category":"web","sector":"Instituciones","subject":"Servicios digitales","title":"¿En qué etapa quedó el expediente?","problem":"Un solicitante visita la oficina solo para averiguar quién está revisando su trámite.","steps":[["Referencia de consulta","Entrega un identificador al recibir el expediente."],["Etapa pública","Define qué avance puede consultar el solicitante."],["Próximo requisito","Indica si hace falta otra acción del interesado."]],"service":"GCode desarrolla portales a la medida para empresas e instituciones.","asset":null},
 {"key":"PLAN","category":"app","sector":"Equipo GCode","subject":"Puesta en marcha","title":"¿Conviene activar todas las sucursales el lunes?","problem":"Una prueba en una sola tienda puede revelar ajustes antes de extender el sistema.","steps":[["Sucursal piloto","Elige una tienda con operaciones representativas."],["Turno de prueba","Acompaña al equipo durante una jornada."],["Decisión de expansión","Resuelve incidencias antes de pasar a otra tienda."]],"service":"GCode puede organizar contigo una implementación por etapas.","asset":null},
 {"key":"FICHA","category":"automation","sector":"Ventas","subject":"Datos de clientes","title":"¿El mismo cliente aparece con tres nombres?","problem":"Compras y ventas escribieron el nombre de la empresa de maneras diferentes.","steps":[["Registro principal","Define qué área mantiene la ficha oficial."],["Identificador común","Relaciona las fichas con una clave estable."],["Historial reunido","Revisa las coincidencias antes de unir registros."]],"service":"En GCode evaluamos cómo conectar los datos sin perder historial.","asset":null},
 {"key":"SOPORTETI","category":"app","sector":"Equipo GCode","subject":"Soporte técnico","title":"Un error intermitente también se puede documentar","problem":"Una pantalla se cierra de vez en cuando y soporte no consigue repetir el problema.","steps":[["Acción anterior","Describe el último paso que funcionó."],["Contexto del fallo","Anota hora, dispositivo y versión de la aplicación."],["Prueba de corrección","Repite la operación después del ajuste."]],"service":"Acuerda con GCode los canales y horarios de soporte de tu proyecto.","asset":null},
 {"key":"REPORTE","category":"erp","sector":"Dirección","subject":"Indicadores","title":"Dos reportes de ventas y dos totales distintos","problem":"Una sucursal cuenta facturas emitidas y otra cuenta únicamente las cobradas.","steps":[["Definición del indicador","Especifica qué operación suma al total."],["Periodo de corte","Usa la misma hora de cierre para ambas tiendas."],["Validación en detalle","Sigue una factura desde el origen hasta el reporte."]],"service":"GCode diseña reportes alrededor de decisiones concretas.","asset":null},
 {"key":"MOVIL","category":"web","sector":"Ventas digitales","subject":"Experiencia móvil","title":"¿Tu formulario se puede llenar desde un celular?","problem":"El comprador intenta pedir precio desde la calle y abandona al buscar un dato innecesario.","steps":[["Campos imprescindibles","Pide solo los datos para iniciar la conversación."],["Prueba en pantalla pequeña","Completa el formulario con una mano."],["Mensaje de recepción","Explica por qué medio llegará la respuesta."]],"service":"GCode desarrolla experiencias web para procesos comerciales.","asset":null},
 {"key":"HABITACION","category":"erp","sector":"Hotelería","subject":"Habitaciones","title":"¿Se puede reservar un cuarto en mantenimiento?","problem":"La habitación está vacía, pero el equipo técnico aún trabaja en ella.","steps":[["Bloqueo temporal","Anota el motivo y la duración prevista."],["Revisión de mantenimiento","Verifica que terminó el trabajo pendiente."],["Retorno al inventario","Confirma el estado antes de ofrecer la habitación."]],"service":"Pide una demo de G-Hotel y revisa con GCode este escenario.","asset":null},
 {"key":"ARCHIVO","category":"automation","sector":"Operaciones","subject":"Importación","title":"¿Qué sucede si falla una fila del archivo?","problem":"Un archivo trae cien registros y uno carece del código de producto.","steps":[["Validación inicial","Comprueba los campos antes de guardar el lote."],["Fila con error","Indica qué registro falta corregir y por qué."],["Revisión del lote","Verifica cuántas filas quedaron procesadas."]],"service":"En GCode podemos diseñar reglas para manejar excepciones al importar.","asset":null},
 {"key":"ALCANCE","category":"app","sector":"Equipo GCode","subject":"Propuestas","title":"¿Por qué dos cotizaciones de software difieren tanto?","problem":"Una propuesta incluye migración y entrenamiento. La otra solo contempla desarrollo.","steps":[["Entregables incluidos","Compara los módulos y las tareas de instalación."],["Trabajo del cliente","Identifica quién prepara los datos iniciales."],["Acompañamiento","Aclara la cobertura después de la entrega."]],"service":"En GCode revisamos alcance, etapas y condiciones antes de cotizar.","asset":null},
 {"key":"PRODUCCION","category":"erp","sector":"Manufactura","subject":"Materia prima","title":"¿Qué lote se usó en esta producción?","problem":"Aparece una diferencia en el producto terminado y hay que rastrear los materiales usados.","steps":[["Lote recibido","Relaciona cada entrada con su referencia."],["Consumo de material","Vincula la cantidad usada a la orden de trabajo."],["Salida terminada","Conserva la relación con los insumos originales."]],"service":"GCode puede diseñar un registro de producción según tu proceso.","asset":null},
 {"key":"FILA","category":"web","sector":"Atención presencial","subject":"Turnos","title":"¿Por qué la fila avanza sin llamar tu número?","problem":"Algunas personas esperan caja y otras vinieron a retirar documentos.","steps":[["Tipo de servicio","Pregunta el motivo de la visita al llegar."],["Fila asignada","Dirige cada turno al área correspondiente."],["Llamada visible","Muestra el número y el módulo de atención."]],"service":"En GCode desarrollamos sistemas para organizar la atención.","asset":null},
 {"key":"COTIZAR","category":"web","sector":"Ventas","subject":"Propuesta comercial","title":"¿El cliente aceptó la última versión del precio?","problem":"Ventas actualizó la cotización después de que el comprador descargara el primer documento.","steps":[["Versión identificada","Numera cada cambio de la propuesta."],["Envío actualizado","Indica cuál documento reemplaza al anterior."],["Aceptación registrada","Guarda la versión que confirmó el comprador."]],"service":"GCode puede adaptar el seguimiento de cotizaciones a tu empresa.","asset":null},
 {"key":"TIEMPO","category":"automation","sector":"Operaciones","subject":"Análisis de procesos","title":"¿Dónde se va el tiempo de una solicitud?","problem":"La tarea toma cinco minutos, pero el documento pasa dos días esperando una firma.","steps":[["Inicio de la gestión","Registra cuándo llega la solicitud."],["Espera de aprobación","Separa el tiempo en cola del tiempo de trabajo."],["Cambio propuesto","Prueba un aviso al responsable y mide la diferencia."]],"service":"El equipo de GCode analiza procesos antes de proponer automatizaciones.","asset":null},
 {"key":"ENTREGA","category":"app","sector":"Proyectos","subject":"Recepción de software","title":"¿Quién decide si una función está lista?","problem":"El desarrollador terminó la pantalla. El usuario todavía no ha comprobado el resultado.","steps":[["Condición de aceptación","Escribe qué debe poder hacer el usuario."],["Prueba con el equipo","Completa un caso de principio a fin."],["Resultado documentado","Registra pendientes y confirma lo aceptado."]],"service":"En GCode puedes acordar entregas y criterios de revisión por etapa.","asset":null},
 {"key":"RESERVA","category":"web","sector":"Servicios","subject":"Capacidad","title":"¿Se liberó el cupo del cliente que canceló?","problem":"La cita se canceló por teléfono, pero en el portal aún figura como ocupada.","steps":[["Cancelación registrada","Identifica la reserva y confirma la solicitud."],["Revisión de la regla","Determina si el turno se puede volver a ofrecer."],["Cupo publicado","Comprueba que el horario refleja la decisión."]],"service":"En GCode diseñamos flujos de reserva para tu tipo de servicio.","asset":null}
];
export const challenges={
 "MESAS": "Dos grupos llegan juntos. ¿Quién confirma la mesa antes de sentarlos?",
 "PROYECTO": "Una tarea cruza tres departamentos. ¿Cuál de ellos debe validar la primera entrega?",
 "COCINA": "Entran dos órdenes con platos parecidos. ¿Cómo reconoce cocina la que debe salir primero?",
 "INTEGRAR": "Un proveedor solo entrega archivos. ¿Qué intercambio se puede probar sin conexión directa?",
 "TURNO": "Un huésped llega antes de tiempo. ¿Quién confirma que ya puede subir a la habitación?",
 "MIGRAR": "Una referencia aparece con y sin guion. ¿Cómo evitar que termine como dos productos?",
 "DEMO": "Pide que el equipo muestre qué pasa si alguien corrige un dato después de guardar.",
 "CAPACITAR": "La persona que recibió el entrenamiento está de vacaciones. Prueba el proceso con su relevo.",
 "CASOS": "Dos casos llevan el mismo tiempo abiertos. ¿Cuál tiene mayor impacto en la operación?",
 "MONEDA": "Al revisar el cierre aparece una diferencia. ¿Qué valor se usó al registrar el movimiento?",
 "PRUEBA": "Simula una conexión lenta y comprueba qué recibe el usuario cuando vuelve a pulsar.",
 "FORMATO": "Prueba con una fecha cuyo mes y día se puedan invertir. ¿Qué aparece al importar?",
 "ALERTA": "Tu proveedor tarda dos días más esta semana. ¿Cuándo cambiarías el próximo pedido?",
 "PORTAL": "Un solicitante pierde su referencia. ¿Cómo consulta el avance sin exponer datos de otros?",
 "PLAN": "La tienda piloto cierra más temprano que las demás. Incluye una prueba del turno extendido.",
 "FICHA": "Un cliente actualizó su razón social. ¿Cómo conservas la relación con compras anteriores?",
 "SOPORTETI": "El fallo ocurre solo al cerrar el turno. Captura el contexto antes de volver a abrir la app.",
 "REPORTE": "Una factura se cobró al día siguiente. ¿En qué fecha aparece en cada indicador?",
 "MOVIL": "Intenta pedir una cotización desde el teléfono sin buscar documentos en otro dispositivo.",
 "HABITACION": "El técnico pide otro día para terminar. ¿Quién comprueba que el cuarto siga bloqueado?",
 "ARCHIVO": "Una fila trae el código equivocado. ¿Puedes localizarla sin abrir todos los registros?",
 "ALCANCE": "El presupuesto deja fuera el traslado de datos. ¿Quién asume esa parte del proyecto?",
 "PRODUCCION": "Dos lotes de materia prima entraron el mismo día. ¿Puedes identificar cuál se utilizó?",
 "FILA": "Una persona requiere dos servicios. ¿Qué turno debe tomar cuando termina el primero?",
 "COTIZAR": "Un comprador envía la aprobación por chat. ¿A qué versión del documento corresponde?",
 "TIEMPO": "Antes de automatizar una tarea, mide cuánto tiempo pasa detenida entre dos personas.",
 "ENTREGA": "La función trabaja en la oficina. Falta probar si el personal de campo puede usarla.",
 "RESERVA": "Un usuario cancela a última hora. ¿Todavía conviene volver a publicar ese espacio?"
};
function angleCopy(c,angle){
 const label=c.subject,action=c.steps[angle===1?1:2][0];
 const title=[c.title,label+' | '+action,label+' en tres pasos',c.sector+' | '+c.steps[0][0]][angle];
 const body=[c.problem,challenges[c.key],c.title,challenges[c.key]][angle];
 return {title,body};
}
const DAY=86400000;
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function performance(history,slot,ledger){
 const result=new Map();
 if(!ledger?.metrics?.length)return result;
 const start=Date.parse(slot.date);
 const topics=new Map(history.filter(s=>s.kind===slot.kind&&s.job_id&&s.editorial?.category).map(s=>[s.job_id,s.editorial.category]));
 const byId=new Map();
 for(const d of ledger.deliveries){
  const age=start-Date.parse(d.published_at||d.confirmed_at);
  if(d.status==='published'&&d.channel==='instagram'&&d.brand_id==='gcode'&&topics.has(d.job_id)&&age>=3*DAY&&age<=90*DAY)
   byId.set(d.id,{category:topics.get(d.job_id)});
 }
 const rows=ledger.metrics.filter(m=>byId.has(m.delivery_id)&&Date.parse(m.at)<start).sort((a,b)=>a.at.localeCompare(b.at));
 for(const m of rows)for(const key of ['reach','qualified','crm_qualified','crm_sales','crm_meetings','saves','shares'])if(Number.isFinite(m[key]))byId.get(m.delivery_id)[key]=m[key];
 const eligible=[...byId.values()].filter(m=>m.reach>0);
 // Use one outcome for all categories. Never count an unknown conversion as zero.
 for(const k of ['crm_sales','crm_meetings','qualified','engagement']){
  const totals=new Map();
  for(const m of eligible){
   const value=k==='qualified'?(m.qualified??m.crm_qualified):k==='engagement'?m.saves+m.shares:m[k];
   if(!Number.isFinite(value))continue;
   const t=totals.get(m.category)||{count:0,total:0,reach:0};
   t.count++;t.reach+=m.reach;t.total+=value;totals.set(m.category,t);
  }
  const comparable=[...totals].filter(([,t])=>t.count>=3&&t.reach>=100);
  if(k.startsWith('crm_')&&!comparable.some(([,t])=>t.total>0))continue;
   if(comparable.length<2)continue;
  for(const [cat,t] of comparable)result.set(cat,{signal:k,rate:t.total/t.reach,samples:t.count});
  break;
 }
 return result;
}
export function feedPlan(slot,history,ledger,n){
 const date=slot.date, recent=history.filter(s=>s.editorial&&s.id!==slot.id&&Math.abs(Date.parse(date)-Date.parse(s.date))<30*DAY);
 const used=new Set(recent.flatMap(s=>[s.editorial.title,s.editorial.body,s.editorial.cta]).map(norm));
 const signals=performance(history,slot,ledger);
 const lanes={
  1:['INTEGRAR','FORMATO','ALERTA','FICHA','ARCHIVO','TIEMPO'],
  3:['PROYECTO','PLAN','ALCANCE','PRUEBA','ENTREGA','MOVIL'],
  5:['TURNO','MIGRAR','MONEDA','REPORTE','HABITACION','PRODUCCION','COTIZAR'],
  6:['DEMO','CAPACITAR','CASOS','PORTAL','SOPORTETI','FILA','RESERVA']
 };
 const candidates=feedCases.map((c,i)=>{
  const prior=history.filter(s=>s.editorial?.case_key===c.key&&s.date<date);
  const offset=(i-n%feedCases.length+feedCases.length)%feedCases.length;
  const monthly=['PORTAL PROYECTO ARCHIVO','PEDIDO MARGEN CIERRE','ALERTA SOLICITUD ESTADO','HOTEL HABITACION RESERVA','STOCK CONTEO TRASLADO','ALCANCE ENTREGA PROYECTO','CASOS PRUEBA SOPORTETI','WEB MOVIL PORTAL','MIGRAR REPORTE ACCESO','INTEGRAR ARCHIVO FORMATO','PRECIO TURNO PEDIDO','CIERRE PLAN MARGEN'];
  const seasonal=date.startsWith('2027-')&&monthly[Number(date.slice(5,7))-1].split(' ').includes(c.key)?4:0;
  const rank=signals.get(c.category);
  const boost=rank?Math.min(3,rank.rate*100):0;
  return {c,round:prior.length,score:prior.length*10+offset/8-boost-seasonal+(prior.at(-1)?.kind===slot.kind?1:0)};
 }).sort((a,b)=>a.score-b.score);
 for(const {c,round} of candidates){
  if(slot.sharedWeek!=null&&!lanes[slot.sharedWeek]?.includes(c.key))continue;
  if(recent.some(s=>s.editorial.case_key===c.key))continue;
  const points=c.steps.map(x=>x[0]),step_details=c.steps.map(x=>x[1]);
  const angle=round%4;
  const {title,body}=angleCopy(c,angle);
  const cta=(c.asset?'Pide una demo. Escribe ':['Para revisar tu proceso, escribe ','Cuéntanos tu caso. Escribe ','Envía la palabra ','Conversemos. Escribe '][(n+round)%4])+c.key+'.';
  if([title,body,cta].some(v=>used.has(norm(v))))continue;
  const topic='empresa-'+c.key.toLowerCase()+'-guia';
  return {studio_v2:true,version:2,content_revision:10,business_feed:11,brand_id:'gcode',date,story:false,hour:null,topic,scenario_id:topic,
    case_key:c.key,category:c.category,sector:c.sector,subject:c.subject,angle,title,body,points,step_details,service:c.service,cta,
    asset:c.asset,visual:'diagram',layout:'flow',commercial:false,example:true,source:'https://gcoderd.com/',selection:signals.get(c.category)||{signal:'rotation'}};
 }
 throw Error('No quedan temas de GCode sin repetir en 30 días');
}
export function checkFeed(p){
 const c=feedCases.find(c=>c.key===p.case_key);
 if(!c||!Number.isInteger(p.angle)||p.angle<0||p.angle>3||p.title!==angleCopy(c,p.angle).title||p.body!==angleCopy(c,p.angle).body||c.category!==p.category||c.asset!==p.asset||c.service!==p.service||p.sector!==c.sector||p.subject!==c.subject||
 !c.steps.every(([a,b],i)=>a===p.points[i]&&b===p.step_details[i]))throw Error('Revisa el caso empresarial del feed');
}
