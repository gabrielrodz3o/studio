import {createHash} from 'node:crypto';
import {factoryStoryboard} from './factory-story.mjs';
import {softwareStoryboard} from './software-series.mjs';
// Reviewed illustrative scenarios, not promises of installed integrations or client results.
export const scenarios=[
 {id:'fabrica-pedido',topic:'automation',title:'Un pedido conecta la fábrica',factory:true},
 {id:'solicitud-aprobacion',topic:'automation',title:'Una compra con aprobación',problem:'¿Quién aprobó esta compra?',context:'Imagina las solicitudes internas de una empresa.',voice:'Una compra llega por chat. Nadie sabe quién debe aprobarla.',steps:['Solicitud registrada','Encargado revisa','Decisión registrada','Compras recibe aviso'],detail:'La solicitud se registra, el encargado revisa y compras recibe la decisión.',notes:['¿Quién la pidió?','Falta aprobación','¿Ya se compró?']},
 {id:'seguimiento-cotizacion',topic:'automation',title:'La cotización no se queda olvidada',problem:'La cotización quedó en el chat.',context:'Un ejemplo para equipos comerciales.',voice:'Un cliente pide una cotización. El mensaje se pierde entre otros pendientes.',steps:['Consulta recibida','Responsable asignado','Cotización preparada','Seguimiento pendiente'],detail:'La consulta se registra, se asigna un responsable y queda un seguimiento pendiente.',notes:['¿Quién responde?','Falta la propuesta','Se perdió el mensaje']},
 {id:'app-visitas',topic:'app',title:'Visitas técnicas desde una app',problem:'El técnico llegó. ¿Y los datos?',context:'Imagina un equipo de mantenimiento.',voice:'El técnico llega al cliente, pero la dirección y el trabajo están en chats distintos.',steps:['Visita asignada','Trabajo en curso','Revisión pendiente'],detail:'Una app a medida puede reunir la visita asignada, el trabajo en curso y su revisión.',notes:['¿Cuál dirección?','¿Qué hay que revisar?','Falta el reporte']},
 {id:'app-pedidos',topic:'app',title:'Pedidos de vendedores en ruta',problem:'El pedido viaja en un papel.',context:'Un ejemplo para vendedores que visitan clientes.',voice:'Tu vendedor anota el pedido en papel. Después alguien vuelve a digitarlo.',steps:['Pedido registrado','En preparación','Listo para revisar'],detail:'Imagina registrar el pedido desde la app y consultar cuándo pasa a preparación.',notes:['Pedido en papel','Volver a digitar','¿Ya lo prepararon?']},
 {id:'app-servicio',topic:'app',title:'Solicitudes con un estado claro',problem:'¿Cómo va mi solicitud?',context:'Una app pensada para una empresa de servicios.',voice:'El cliente pregunta por su solicitud. Tu equipo busca la respuesta en varios chats.',steps:['Solicitud recibida','En atención','Revisión final'],detail:'Una aplicación puede mostrar la solicitud recibida, su atención y la revisión final.',notes:['¿Quién lo atiende?','Buscar el mensaje','¿En qué quedó?']},
 {id:'erp-inventario',topic:'erp',title:'Ventas y existencias conectadas',problem:'Lo vendiste. ¿Queda disponible?',context:'Imagina una distribuidora.',voice:'Ventas ofrece un producto, pero almacén trabaja con otra lista de existencias.',steps:['Ventas','Existencias','Compras','Consulta'],detail:'Un sistema empresarial puede reunir ventas, existencias y compras bajo reglas comunes.',notes:['Lista de ventas','Otra lista de stock','¿Qué debo comprar?']},
 {id:'erp-compras',topic:'erp',title:'De la compra a la recepción',problem:'Llegó la mercancía. ¿Era lo pedido?',context:'Un caso ilustrativo de compras y almacén.',voice:'Llega una entrega y el almacén busca qué se había pedido al proveedor.',steps:['Solicitud','Compra','Recepción','Revisión'],detail:'Imagina conectar la solicitud, la compra, la recepción y la revisión de diferencias.',notes:['Buscar la orden','Contar lo recibido','Revisar diferencias']},
 {id:'erp-proyectos',topic:'erp',title:'Cada proyecto con sus pendientes',problem:'Muchos proyectos. Datos separados.',context:'Un ejemplo para una empresa que trabaja por proyectos.',voice:'Tu empresa tiene varios proyectos. Cada equipo lleva los pendientes en su propio archivo.',steps:['Proyectos','Responsables','Pendientes','Avances'],detail:'Un sistema a medida puede reunir proyectos, responsables, pendientes y avances.',notes:['Otro archivo','¿Quién responde?','Falta el avance']},
 {id:'web-cotizaciones',topic:'web',title:'Una web que prepara la consulta',problem:'Te preguntan lo mismo cada día.',context:'Imagina una empresa de servicios.',voice:'Cada cliente pregunta qué haces y cómo pedir una cotización. Tu equipo repite la explicación.',steps:['Servicios','Tu necesidad','Contacto'],detail:'Una web puede explicar tus servicios y recoger lo necesario para solicitar una cotización.',notes:['¿Qué ofrecen?','¿Cómo lo solicito?','¿Dónde les escribo?']},
 {id:'web-catalogo',topic:'web',title:'Un catálogo fácil de consultar',problem:'Tu catálogo se pierde en el chat.',context:'Un concepto para una empresa que vende por catálogo.',voice:'Envías fotos de productos una por una. El cliente no encuentra lo que necesita.',steps:['Categorías','Productos','Consultar'],detail:'Imagina un catálogo web por categorías, con información clara y una vía de consulta.',notes:['Otra foto','¿Qué opciones hay?','No veo el catálogo']},
 {id:'web-empresa',topic:'web',title:'Una presentación que explica tu empresa',problem:'Te buscan y no entienden qué haces.',context:'Una web para presentar tu empresa con claridad.',voice:'Alguien quiere conocer tu empresa, pero no encuentra una explicación clara de tus servicios.',steps:['La empresa','Servicios','Hablemos'],detail:'Tu web puede presentar la empresa, explicar sus servicios y facilitar el contacto.',notes:['¿A qué se dedican?','¿Atienden mi negocio?','¿Cómo los contacto?']}
];
export function selectScenario(history=[],seed=''){
 const past=history.filter(s=>s.editorial?.scenario_id),recent=past.slice(-2).map(s=>s.editorial.topic);
 let pool=scenarios.filter(s=>!recent.includes(s.topic));if(!pool.length)pool=scenarios;
 const topicCount=topic=>past.filter(s=>s.editorial.topic===topic).length,minTopic=Math.min(...pool.map(s=>topicCount(s.topic)));
 pool=pool.filter(s=>topicCount(s.topic)===minTopic);
 const count=id=>past.filter(s=>s.editorial.scenario_id===id).length,min=Math.min(...pool.map(s=>count(s.id)));
 pool=pool.filter(s=>count(s.id)===min);
 const n=createHash('sha256').update(seed).digest().readUInt32BE(0);return structuredClone(pool[n%pool.length]);
}
export function scenarioStoryboard(s,day,brand){
 let script;
 if(s.factory)script=factoryStoryboard();
 else{
  script=softwareStoryboard(s.topic);
  const lines=[
   [s.problem,s.context,s.voice],
   ['Software para este proceso.','Una propuesta a medida, con GCODE.','En GCODE diseñamos software según el proceso que necesitas organizar.'],
   [s.title,'Escenario ilustrativo; alcance por definir.',s.detail],
   ['Las reglas se definen contigo.','Accesos, responsables y revisión.','Definimos contigo los accesos y qué pasos necesitan aprobación.'],
   ['¿Te pasa en tu empresa?','Cuéntanos tu proceso por WhatsApp.','Cuéntanos qué necesitas organizar. Hablemos con GCODE.']
  ];
  script.escenas.forEach((e,i)=>Object.assign(e,{titulo:lines[i][0],texto:lines[i][1],voz:lines[i][2],voz_inicio:0,software_notes:s.notes,software_steps:s.steps}));
 }
 Object.assign(script,{nombre:`gcode-${s.id}-${day}`,series_id:'gcode-software',scenario_id:s.id,software_topic:s.topic,brand_id:'gcode',brand:{...script.brand,...brand},caption:`${s.title}. ${s.factory?'Imagina cómo un pedido puede conectar ventas, producción y almacén.':s.context+' '+s.detail}\n\nEscenario ilustrativo de una solución a medida; definimos el alcance contigo. Cuéntanos tu proceso: ${brand?.contact||'+1 849 540 6093'}.\n#GCODE #SoftwareAMedida #Empresas`});
 return script;
}
