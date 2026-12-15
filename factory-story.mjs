export const factoryScenes=[
['arrival','Un pedido no debería\nser un corre-corre.','Imagina una fábrica de muebles.','En esta fábrica, un pedido mueve a todo el equipo.'],
['chaos','Tres áreas.\nDemasiados mensajes.','Ventas, producción y almacén trabajando separados.','Pero los mensajes se cruzan y el trabajo se tranca.'],
['connect','El pedido entra\nuna sola vez.','La misma información conecta a todo el equipo.','Con software a medida, el pedido entra una sola vez.'],
['stock','Primero, los materiales.','Un paso antes de poner el trabajo en marcha.','Se consultan materiales antes de pasar a producción.'],
['approval','El encargado aprueba.','Automatización con control humano.','El encargado revisa y aprueba. El equipo recibe la orden.'],
['production','El avance se ve.','Preparación → armado → revisión','Cada etapa actualiza el avance del pedido.'],
['dispatch','Listo para despachar.','Almacén y ventas ven el mismo estado.','Al terminar, almacén prepara el despacho. Ventas ya lo sabe.'],
['closing','¿Qué proceso\nquieres simplificar?','Diseñemos una solución para tu empresa.','¿Qué proceso quieres simplificar? Diseñémoslo contigo, en GCODE.']];
export function factoryStoryboard(){return {nombre:'gcode-fabrica-automatizada-ejemplo',brand_id:'gcode',formato:'historia',voz:true,subtitulos:true,perfil_voz:'n8n',cover_time:1.4,music_volume:.15,music_duck:.055,brand:{name:'GCODE',primary:'#2e4fe0',accent:'#18c9e8',contact:'+1 849 540 6093',cta:'Cuéntanos tu proceso'},escenas:factoryScenes.map(([factory_scene,titulo,texto,voz])=>({tipo:'media',layout:'minimal',factory_scene,role:factory_scene==='closing'?'closing':'story',dur:factory_scene==='closing'?4.5:3.6,titulo:titulo.replaceAll('\n',' '),texto,voz,voz_inicio:0}))}}
