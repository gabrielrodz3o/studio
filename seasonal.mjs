import {posCopy} from './art-direction.mjs';
// Operational topics, not claims about official holidays or legal deadlines.
const events={
 '01-01':['Inicio de año','¿Qué quedó pendiente del cierre de diciembre?','Antes de abrir, revisa los saldos pendientes y el primer turno de enero.'],
 '01-06':['Día de Reyes','¿Qué pidió más la gente en Reyes?','Separa las ventas de la temporada antes de decidir qué reponer.'],
 '02-14':['San Valentín','¿Dos reservas para la misma mesa?','Revisa el horario y el estado de cada mesa antes del servicio especial.'],
 '02-27':['Independencia dominicana','¿Qué cambia en la operación de hoy?','Confirma el horario de servicio y quién recibe los pedidos del día.'],
 '08-16':['Restauración','¿Quién atiende el próximo turno?','Organiza los pendientes antes de entregar la operación al siguiente equipo.'],
 '12-24':['Nochebuena','¿Cómo atender los pedidos de Nochebuena?','Un pedido es para recoger y otro para el salón. ¿Cómo los distingue cocina?'],
 '12-25':['Navidad','¿Qué quedó pendiente de Nochebuena?','Compara lo vendido con las existencias antes de preparar la próxima compra.'],
 '12-31':['Fin de año','¿Está lista la última caja del año?','Revisa los importes por forma de pago y documenta las diferencias antes del cierre.']
};
export function season(date){
 const d=new Date(date+'T12:00Z'),month=d.getUTCMonth(),day=d.getUTCDate(),wd=d.getUTCDay();
 if(month===4&&wd===0&&day+7>31)return ['Madres en RD','¿Cuántas mesas faltan por confirmar?','Revisa la disponibilidad del salón antes del servicio del Día de las Madres.'];
 if(month===6&&wd===0&&day+7>31)return ['Padres en RD','¿Qué platos siguen en preparación?','Coordina la salida de cocina para el servicio del Día de los Padres.'];
 if(month===10&&wd===5&&day+7>30)return ['Fin de noviembre','¿Qué pasa si se agota una oferta?','Confirma el inventario antes de publicar una promoción para el viernes negro.'];
 return events[date.slice(5)]||null;
}
const posCases=[
 ['¿Qué mesa sigue esperando?','Una familia acaba de sentarse y otra mesa espera la cuenta.','Organiza el salón antes de tomar otro pedido','¿Cómo ubican una mesa que pide atención?','SALA'],
 ['¿Llegó la nota a cocina?','Un cliente pidió el plato sin cebolla. El equipo debe verlo al prepararlo.','De la mesa a cocina sin perder la indicación','¿Dónde anotan los cambios del plato?','ORDEN'],
 ['¿Hay un plato de más en la cuenta?','Dos mesas pidieron lo mismo y el cliente pidió revisar el detalle.','Comprueba la cuenta antes de cobrar','¿Quién verifica los consumos?','CUENTA'],
 ['¿Por qué cambió la venta del día?','Comparar el almuerzo de hoy con todo el día de ayer puede confundirte.','Compara periodos equivalentes','¿Qué periodo revisas al cerrar?','DATOS'],
 ['¿A quién le toca dar seguimiento al cobro?','La cuenta sigue pendiente y nadie recuerda cuál fue el último acuerdo.','Un próximo paso para cada cuenta pendiente','¿Cuándo revisas lo pendiente?','CARTERA'],
 ['¿Qué debe saber el próximo camarero?','Cambió el turno mientras una mesa esperaba el postre.','Entrega el turno con los pendientes claros','¿Cómo pasan las mesas al relevo?','RELEVO'],
 ['¿Salió el pedido con la cantidad correcta?','Una mesa ordenó tres platos y solo llegaron dos a cocina.','Confirma las cantidades con el cliente','¿Cuándo verifican las unidades?','PLATOS'],
 ['¿Efectivo o tarjeta?','El cliente pagó con tarjeta y al cerrar aparece una diferencia en efectivo.','Separa los medios de pago en el cierre','¿Con qué comparas el total de tarjeta?','PAGOS'],
 ['¿Qué turno vendió más?','El encargado quiere comparar las ventas del salón usando los mismos horarios.','Pon cada cifra en su contexto','¿Qué revisas en tu reporte de ventas?','CIFRAS'],
 ['¿Está disponible esa mesa de la esquina?','Llega otro grupo mientras el personal termina de preparar el salón.','Confirma el estado antes de sentar al grupo','¿Cómo coordinan recepción y salón?','MESA'],
 ['¿Cuál comanda debe salir primero?','En plena hora pico hay dos órdenes parecidas en preparación.','Coordina la salida desde el tablero de cocina','¿Cómo identifican cada comanda?','COMANDA'],
 ['¿El cierre cuadra con los comprobantes?','El encargado detectó una diferencia justo antes del cambio de turno.','Documenta la diferencia antes del relevo','¿Dónde registras las diferencias?','CIERRE']
];
const operations=[
 'Compara el mapa del salón con las mesas que aún esperan atención.',
 'Pide al camarero que confirme con cocina el cambio antes de preparar el plato.',
 'Revisa cantidades y productos con el cliente antes de seleccionar el pago.',
 'Usa el mismo horario en ambos reportes para comparar la venta.',
 'Busca el saldo pendiente y acuerda con el cliente el próximo contacto.',
 'Indica a tu relevo qué falta por servir en cada mesa y quién lo llevará.',
 'Comprueba las unidades con el cliente y verifica qué recibió cocina.',
 'Contrasta los pagos con tarjeta con los comprobantes de la terminal.',
 'Compara las ventas del mismo turno y revisa los pedidos que explican la diferencia.',
 'Consulta qué mesa está disponible y confirma que ya está preparada.',
 'Sigue el número de la comanda desde la entrada hasta la salida del plato.',
 'Comprueba los cobros uno por uno y deja anotada la diferencia para el encargado.'
];
function eventTopic(day){
 const info=season(day);if(!info)return null;
 return ({'12-24':1,'12-25':8,'12-31':7,'01-01':11,'01-06':3,'02-14':9,'02-27':0,'08-16':5}[day.slice(5)]??(info[0].includes('Madres')?9:info[0].includes('Padres')?10:8));
}
// Additional editorial angles share the original, verified product screens and instructions.
const extras=[
 [1,'¿Se anotó la guarnición correcta?','La mesa cambió el acompañamiento cuando el camarero tomó la orden.','Confirma el cambio antes de enviar','¿Cómo anotan las sustituciones?','CAMBIO','Comprueba el acompañamiento y lee la indicación al cliente antes de enviar.'],
 [10,'¿Qué platos van para llevar?','Cocina acaba de recibir un pedido para recoger y otro para el salón.','Distingue el destino de cada comanda','¿Quién verifica el destino de la comanda?','DESTINO','Revisa los platos y confirma qué orden se empaca y cuál se lleva a la mesa.'],
 [0,'¿Qué mesa acaba de llegar?','Dos grupos entraron seguidos y uno todavía no ha pedido.','Identifica las mesas que esperan servicio','¿Quién recibe al segundo grupo?','RECIBIR','Comprueba el estado del salón y acuerda quién atiende a cada grupo.'],
 [9,'¿La cuenta corresponde a esta mesa?','Un grupo cambió de lugar después de ordenar.','Revisa la mesa antes de llevar la cuenta','¿Cómo verifican un cambio de mesa?','GRUPO','Confirma el número de mesa y revisa sus consumos con el camarero.']
];
for(const [base,q,problem,answer,ask,key,operation] of extras){
 posCases.push([q,problem,answer,ask,key]);operations.push(operation);
}
export function posPlan(slot,history,pool){
 const day=slot.date,story=!!slot.hour;
 const prev=history.filter(x=>x.editorial?.pos_index!=null&&x.date<day);
 const sibling=history.find(x=>x.date===day&&x.editorial?.pos_index!=null&&x.editorial.story);
 const n=new Set(prev.map(x=>x.date)).size;
 const seasonInfo=season(day);
 const favored=eventTopic(day);
 const reserved=new Set();
 if(story)for(let i=1;i<30;i++){
  const d=new Date(Date.parse(day)+i*86400000);
  if([0,4,6].includes(d.getUTCDay()))reserved.add(eventTopic(d.toISOString().slice(0,10)));
 }
 const groups=story?{4:[1,6,10,12,13],6:[0,5,9,14,15],0:[2,7,11,3,8,4]}:{2:[0,1,2,5,6,4],4:[9,10,12,13,14,15],0:[3,7,8,11,4,2]};
 const bucket=groups[slot.sharedWeek];
 const used=new Set(prev.filter(s=>s.editorial.story===story&&Date.parse(day)-Date.parse(s.date)<30*86400000).map(s=>s.editorial.pos_index));
 let index=story?sibling?.editorial.pos_index:undefined;
 if(index==null){
  const poolIds=bucket||pool.map((_,i)=>i);
  const other=history.find(h=>h.date===day&&h.editorial?.pos_index!=null)?.editorial;
  const score=i=>prev.filter(s=>s.editorial.story===story&&s.editorial.pos_index===i).length*10+(other?.pos_index===i?500:other?.asset===pool[extras[i-12]?.[0]??i].asset?3:0)+(story&&reserved.has(i)?100:0)+(i+n)%3/10;
  const choices=poolIds.filter(i=>!used.has(i)).sort((a,b)=>score(a)-score(b));
  index=story&&favored!=null?favored:choices.find(i=>!story||!reserved.has(i));
  if(index==null)index=posCases.map((_,i)=>i).filter(i=>!used.has(i)).sort((a,b)=>score(a)-score(b))[0];
 }
 if(index==null)throw Error('Revisa la rotación de ComandPOS');
 const item=pool[extras[index-12]?.[0]??index],c=posCases[index],intro=slot.hour===13;
 const copy=posCopy[index];
 const title=intro?(seasonInfo?.[1]||c[0]):story?(day.endsWith('12-24')?'Distingue cada pedido en cocina':c[2]):copy[0];
 const body=intro?(seasonInfo?.[2]||c[1]):story?(day.endsWith('12-24')?'Confirma con cocina qué orden va para llevar y cuál se sirve en la mesa.':operations[index]):copy[1];
 const cta=intro?(day.endsWith('12-24')?'¿Cómo identifican los pedidos para recoger?':c[3]):story?'Responde '+c[4]+' para ver una demo.':'Pide una demo. Escribe POS'+c[4]+'.';
 return {studio_v2:true,version:2,brand_id:'comandpos',date:day,story,hour:slot.hour,topic:item.id,scenario_id:item.id,category:item.topic,case_key:(story?'':'POS')+c[4],pos_index:index,title,body,cta,points:item.points,asset:item.asset,layout:story?'flow':'checklist',commercial:false,source:'https://comandpos.com/',example:false,sector:'Restaurantes',subject:'Servicio en el restaurante',season:story?seasonInfo?.[0]:undefined};
}
