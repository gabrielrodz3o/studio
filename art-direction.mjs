// Only reviewed artwork. The order is also the tie breaker between equally recent scenes.
const byAsset={mesas:[0,8,4,11,5],cocina:[1,9,5,7],cuenta:[2,10,6,3],reporteBI:[3,11,7,6],cuentaxcobrar:[6,10,3,2]};
const sectors=[
 ['PROYECTO DEMO ENTREGA ALCANCE PLAN TIEMPO COMPRA SOLICITUD ACCESO', [0,12,6,3]],
 ['STOCK CONTEO PRODUCCION ALERTA MIGRAR CATALOGO PROVEEDOR TRASLADO',[1,14,11,3]],
 ['HOTEL HABITACION TURNO',[2,13,7]],
 ['MONEDA REPORTE ARCHIVO MARGEN COBRO CIERRE COTIZAR FORMATO',[3,0,5]],
 ['MOVIL WEB PRUEBA PORTAL ESTADO RESERVA',[4,15,7,0]],
 ['INTEGRAR SOPORTETI SOPORTE FICHA',[5,15,7,0]],
 ['CAPACITAR',[6,0]],
 ['CASOS FILA',[7,4]],
 ['CITA',[8,7]],
 ['CAMPO INSPECCION VISITA EQUIPO',[9,5]],
 ['RUTA PEDIDO DEVOLUCION',[10,1]],
 ['PRECIO',[11,3]]
];
const file=(n,product)=>'assets/'+(product?['pos14','posB14','posC14']:['gc14','tech14','ops14','biz14'])[Math.floor(n/4)]+(n%4)+'.jpg';
function historyKind(p){return p.hour?'historia_social':['imagen','video','carrusel','imagen','video','carrusel','video'][new Date(p.date+'T12:00Z').getUTCDay()]}
export function planArt(p,history=[]){
 if(p.date<'2026-12-15')return p;
 const product=!!byAsset[p.asset];
 const pool=product?byAsset[p.asset]:sectors.find(([keys])=>keys.split(' ').includes(p.case_key))?.[1];
 if(!pool)throw Error('Falta dirección visual para '+p.case_key);
 const recent=history.filter(h=>h.editorial?.art&&h.date<=p.date&&h.editorial.visual!=='context').slice(-28);
 const used=recent.map(h=>h.editorial.art.hero);
 const options=pool.map(n=>file(n,product));
 const cost=f=>{const age=used.length-used.lastIndexOf(f);return (used.includes(f)?Math.max(0,7-age)*6+5/age:0)+pool.map(n=>file(n,product)).indexOf(f)};
 options.sort((a,b)=>cost(a)-cost(b));
 const layouts=history.filter(h=>h.editorial?.art&&h.date<=p.date&&h.kind===historyKind(p)&&(!p.hour||h.hour===p.hour)).slice(-5).map(h=>h.editorial.art.layout);
 const cycle=Math.floor(Date.parse(p.date)/604800000)%2;
 const layout=(p.hour===18?[2,1,4,3,0]:[0,1,2,3,4]).sort((a,b)=>layouts.lastIndexOf(a)-layouts.lastIndexOf(b))[0];
 const test=p.date>='2026-12-15'&&!p.hour&&historyKind(p)==='imagen';
 const pick=test?(cycle?3:0):layout;
 return {...p,art:{hero:options[0],alternate:options[1],layout:pick,...(test?{experiment:cycle?'B':'A'}:{})}};
}
export function checkArt(p){
 const {hero,alternate,layout}=p.art;
 const available=byAsset[p.asset]||sectors.find(([keys])=>keys.split(' ').includes(p.case_key))?.[1];
 const files=available?.map(n=>file(n,!!byAsset[p.asset]));
 if(!files||![hero,alternate].every(f=>files.includes(f))||hero===alternate||!Number.isInteger(layout)||layout<0||layout>4)
  throw Error('La escena no corresponde al tema');
 if(p.pos_index!=null&&p.asset!==['mesas','cocina','cuenta','reporteBI','cuentaxcobrar','mesas','cocina','cuenta','reporteBI','mesas','cocina','cuenta','cocina','cocina','mesas','mesas'][p.pos_index])throw Error('La captura no corresponde al tema');
}
export const posCopy=[
 ['¿Qué mesa espera atención?','Una familia acaba de llegar y otra ya pidió la cuenta.','Consulta el salón y confirma con cada camarero qué mesa sigue esperando.'],
 ['¿Llegó a cocina el cambio del cliente?','Un cliente pidió su plato sin cebolla.','Revisa la indicación en la comanda antes de enviar el pedido a cocina.'],
 ['¿Cargaste el plato a la mesa correcta?','Dos mesas pidieron lo mismo. Una quiere pagar.','Confirma los productos y las cantidades con el cliente antes de cobrar.'],
 ['¿Bajaron las ventas o cambió el horario?','Hoy miras el almuerzo y ayer contaste todo el día.','Compara el mismo turno en ambos reportes antes de sacar conclusiones.'],
 ['¿Qué cuenta sigue pendiente?','El cliente hizo un abono y falta verificar el saldo.','Revisa el último pago antes de acordar el próximo cobro.'],
 ['¿Qué queda por servir al cambiar de turno?','El próximo camarero recibe una mesa que aún espera el postre.','Identifica la mesa y confirma quién llevará el pedido pendiente.'],
 ['¿Salieron todos los platos de la mesa?','La mesa pidió tres platos. Cocina recibió dos.','Compara la cantidad de la comanda con la que confirmó el cliente.'],
 ['¿Cuánto cobraste con tarjeta?','Al cerrar el turno, la caja y la terminal muestran cifras distintas.','Separa efectivo y tarjeta. Compara cada pago con su comprobante.'],
 ['¿Vendiste más al mediodía o en la noche?','Una venta grande puede cambiar el total de la noche.','Compara turnos equivalentes y busca qué pedidos explican la diferencia.'],
 ['¿La mesa vacía ya está lista?','Entra un grupo mientras el equipo prepara el salón.','Consulta el mapa y confirma con el camarero antes de sentar al grupo.'],
 ['¿Qué comanda debe salir primero?','Dos mesas pidieron el mismo plato con pocos minutos de diferencia.','Comprueba el número de la orden y la mesa antes de servir.'],
 ['¿Por qué no cuadra la caja?','Faltan unos minutos para el relevo y hay un cobro sin identificar.','Busca el comprobante y deja la diferencia registrada para el próximo turno.']
, 
 ['¿Qué guarnición pidió el cliente?','Cambió las papas por ensalada al tomar la orden.','Lee el cambio con el cliente y confirma que cocina recibió la indicación.'],
 ['¿Para llevar o para la mesa?','Dos pedidos iguales tienen destinos distintos.','Comprueba el número de la orden antes de empacar el plato.'],
 ['¿Qué grupo sigue sin pedir?','Dos familias entraron al mismo tiempo. Una aún espera al camarero.','Revisa el salón y asigna a alguien para recibir al grupo pendiente.'],
 ['¿La mesa cambió después de ordenar?','El grupo se movió a la terraza y ya pidió la cuenta.','Confirma el número de mesa y los consumos antes de cobrar.']
];
