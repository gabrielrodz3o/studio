// Series metadata. Runtime activation and authorization live in software-automation/state.json.
export const softwareSeries=Object.freeze({id:'gcode-software',brand_id:'gcode',timezone:'America/Santo_Domingo',weekdays:[1,3,5],publish_time:'10:30',channels:['instagram','facebook','tiktok'],status:'available',production_time:'06:30',enabled_by_default:false});
export function pickSoftwareTopic(history=[],random=Math.random){const recent=history.filter(x=>x.series_id===softwareSeries.id).slice(-2).map(x=>x.topic);const pool=['app','erp','web','automation'].filter(x=>!recent.includes(x));const options=pool.length?pool:['app','erp','web','automation'];return options[Math.max(0,Math.min(options.length-1,Math.floor(random()*options.length)))];}
export const softwareExamples={
automation:[
['problem','¿Otra vez la misma tarea?','Copiar datos. Avisar. Volver a revisar.','¿Tu equipo pasa el día copiando datos y persiguiendo pendientes?'],
['solution','Automatiza a tu manera.','Un flujo diseñado para cómo trabaja tu empresa.','En GCODE podemos diseñar una solución a medida para tu proceso.'],
['detail','Llega una solicitud. El flujo sigue.','Registro → responsable → seguimiento','Por ejemplo: llega una solicitud, se registra, se asigna un responsable y se actualiza su estado.'],
['process','Tu equipo decide lo importante.','Automatizar también necesita reglas y revisión.','Definimos contigo qué se puede automatizar y qué necesita aprobación humana.'],
['closing','¿Qué tarea repites cada día?','Cuéntanos tu proceso. Diseñemos una solución.','Cuéntanos qué tarea quieres simplificar. Hablemos con GCODE.']],
app:[
['problem','¿Tu negocio vive entre chats?','Pedidos, fotos y pendientes por todos lados.','¿Tu equipo recibe solicitudes por chat y luego las copia a mano?'],
['solution','Una app para tu forma de trabajar.','No todas las empresas necesitan lo mismo.','En GCODE desarrollamos aplicaciones a medida, según lo que necesita tu empresa.'],
['detail','Del pedido al seguimiento.','Un concepto que se adapta a tu proceso.','Imagina registrar una solicitud y consultar su avance desde una misma aplicación.'],
['process','Primero, entendemos tu negocio.','El alcance se define contigo.','Antes de construir, revisamos tu proceso y definimos qué funciones hacen falta.'],
['closing','¿Qué debería hacer tu app?','Conversemos sobre tu proyecto.','Cuéntanos tu idea. Somos GCODE.']],
erp:[
['problem','Ventas por un lado. Inventario por otro.','Y tú, tratando de unirlo todo.','¿Tus ventas, compras e inventario están en archivos separados?'],
['solution','Tu operación necesita conexión.','Un sistema de gestión pensado para tu empresa.','En GCODE desarrollamos sistemas empresariales para conectar tus procesos.'],
['detail','Información que trabaja en equipo.','Ventas · inventario · compras · reportes','Un ERP puede reunir áreas de tu negocio. Los módulos se eligen según tu operación.'],
['process','No empieces por comprar módulos.','Empieza por lo que necesitas resolver.','Primero entendemos cómo trabajas. Después definimos una solución y su alcance.'],
['closing','Hablemos de tu empresa.','Software a medida, con GCODE.','Cuéntanos qué necesitas organizar. Hablemos con GCODE.']],
web:[
['problem','Te buscan. ¿Qué encuentran?','Tu empresa merece una presentación clara.','Cuando alguien busca tu negocio, ¿encuentra tus servicios y cómo contactarte?'],
['solution','Una web que explique tu negocio.','Tu propuesta, clara desde el primer vistazo.','En GCODE desarrollamos sitios y aplicaciones web para empresas.'],
['detail','Servicios claros. Contacto fácil.','Una propuesta visual para tu marca.','Presenta lo que ofreces y facilita que una persona interesada te contacte.'],
['process','La web empieza por tu objetivo.','Diseño y funciones según tu proyecto.','Definimos contigo qué debe comunicar tu web y qué funciones necesita.'],
['closing','Hagamos visible tu negocio.','Cuéntanos tu proyecto web.','Conversemos sobre tu próxima web. Somos GCODE.']]};
export function softwareStoryboard(topic){if(!softwareExamples[topic])throw Error('Tema de software inválido');return {nombre:'gcode-software-'+topic+'-ejemplo',brand_id:'gcode',formato:'historia',voz:true,subtitulos:true,perfil_voz:'n8n',cover_time:1.4,music_volume:.12,music_duck:.06,series_id:softwareSeries.id,software_topic:topic,brand:{name:'GCODE',primary:'#2e4fe0',accent:'#18c9e8',contact:'+1 849 540 6093',cta:'Conversemos sobre tu proyecto'},escenas:softwareExamples[topic].map(([beat,titulo,texto,voz])=>({tipo:'media',layout:'minimal',software_story:topic,software_beat:beat,role:beat==='closing'?'closing':'story',dur:beat==='closing'?4.5:5.5,titulo,texto,voz:topic==='automation'?voz:beat==='problem'?voz:beat==='detail'?softwareExamples[topic][1][3]+' '+voz:'',voz_inicio:.35,cta:'Conversemos sobre tu proyecto'}))};}
