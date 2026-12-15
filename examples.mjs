// Fictional cases, not performance claims or records from the customer.
const stories={
 PROYECTO:['Ventas copia cada pedido del chat a una hoja.','Si falta un dato, almacén tiene que llamar a ventas.','Probamos con tu equipo si un pedido llega completo al almacén.'],
 MESAS:['Llega una familia y hay dos mesas por recoger.','Una mesa vacía aún puede estar pendiente de limpieza.','Confirma con el equipo cuál está lista antes de sentar a la familia.'],
 COCINA:['Hay dos pedidos parecidos para mesas distintas.','Solo uno de los clientes pidió el plato sin cebolla.','Confirma el número de la orden y la indicación antes de servir.'],
 INTEGRAR:['Ventas registra el pedido y almacén lo vuelve a escribir.','Comprueba qué datos puede recibir el sistema de almacén.','Envía un pedido de prueba y compara el código y la cantidad.'],
 TURNO:['La habitación 204 queda pendiente de limpieza.','El siguiente turno necesita saber quién la revisará.','Recepción espera la confirmación antes de entregar la llave.'],
 MIGRAR:['Un mismo producto figura como CAF-1 y CAFE01.','Revisa la unidad de venta antes de unir las fichas.','Compara el inventario y el precio antes y después de la prueba.'],
 DEMO:['Pide registrar una venta de dos artículos.','Devuelve uno de los artículos durante la demostración.','Comprueba que el saldo y el recibo reflejen la devolución.'],
 CAPACITAR:['La cajera necesita corregir una venta.','Ensayen juntos cómo cambiar la cantidad de un artículo.','Pídele repetir la operación sin ayuda y revisar el total.'],
 CASOS:['Un cliente escribió ayer y volvió a llamar hoy.','Comprueba si alguien asumió su consulta.','Asigna la respuesta y deja visible cuándo debe recibirla.'],
 MONEDA:['Una compra en dólares se liquidó en pesos.','El pago se hizo al día siguiente y la tasa cambió.','Revisa la tasa registrada al pagar antes de comparar importes.'],
 PRUEBA:['La conexión tarda y el cliente pulsa dos veces.','Muestra que el primer pedido sigue en proceso.','Verifica que exista una sola orden y entrega su referencia.'],
 FORMATO:['Una fecha llega escrita como 05/04.','Un equipo entiende abril y otro entiende mayo.','Envía 2027-04-05 y verifica que aparezca el 5 de abril.'],
 ALERTA:['Vendes cuatro cajas por día.','El proveedor tarda tres días en entregar.','Necesitas doce cajas para esos tres días, más la reserva que definas.'],
 PORTAL:['El cliente llama para saber si aceptaron su documento.','El expediente sigue abierto porque falta una firma.','Indica qué debe firmar y dónde entregar el documento.'],
 PLAN:['Una tienda prueba el sistema durante un turno.','El equipo detecta un retraso al imprimir recibos.','Corrige el problema y repite la prueba antes de ampliar el cambio.'],
 FICHA:['Un cliente compra con su nombre y con sus iniciales.','Dos nombres similares pueden pertenecer a personas distintas.','Comprueba el identificador antes de reunir los historiales.'],
 SOPORTETI:['La aplicación falla al adjuntar una foto.','Anota el modelo del celular y el tamaño del archivo.','Tras el ajuste, intenta subir esa misma foto desde el mismo equipo.'],
 REPORTE:['Una tienda incluye las devoluciones y otra las excluye.','Los dos equipos también cierran a horas distintas.','Usa el mismo corte y rastrea una devolución en ambos reportes.'],
 MOVIL:['Para pedir una llamada, el formulario exige una dirección.','Prueba a dejar solo el nombre, el contacto y la consulta.','Envía la solicitud desde el celular y comprueba la confirmación.'],
 HABITACION:['Una habitación tiene una fuga de agua.','Mantenimiento terminó, pero recepción aún no lo sabe.','Confirma la revisión antes de volver a ofrecer esa habitación.'],
 ARCHIVO:['La fila 18 llegó sin código de producto.','Señala la columna incompleta para que puedan corregirla.','Al cargar de nuevo, verifica que las otras filas no se duplicaron.'],
 ALCANCE:['Ambas propuestas incluyen el sistema de ventas.','Solo una incluye la migración del catálogo.','Pregunta quién cargará los productos y cuánto costará esa tarea.'],
 PRODUCCION:['Dos lotes de harina llegaron el mismo día.','Una orden de producción usó solo el segundo lote.','Desde el producto terminado, comprueba qué lote se consumió.'],
 FILA:['Dos personas llegan para trámites diferentes.','Una espera para pagar y otra para retirar un pedido.','Indica a cada persona su turno y el módulo que debe visitar.'],
 COTIZAR:['El cliente recibió dos cotizaciones por correo.','La segunda incluye transporte y cambia el precio.','Guarda la versión aceptada junto con el pedido.'],
 TIEMPO:['Preparar una solicitud toma diez minutos.','La solicitud espera dos días por una firma.','Prueba un aviso a quien firma y vuelve a medir la espera.'],
 ENTREGA:['El equipo pidió exportar las ventas por sucursal.','Elige una tienda y descarga las ventas de ayer.','Comprueba que el archivo incluya solo esa tienda y ese día.'],
 RESERVA:['Un cliente cancela su cita de las cuatro.','El horario podría seguir bloqueado en la web.','Revisa la agenda y comprueba si se puede volver a reservar.']
};
export function exampleFor(p){
 if(!p.business_feed)return null;
 const row=stories[p.case_key];
 if(!row||new Set(row).size!==3||row.some(x=>x.length<20||p.points.includes(x)))throw Error('Falta un ejemplo concreto para '+p.case_key);
 return [...row];
}
export const focus={
 mesas:'Revisa el estado de cada mesa antes de asignarla.',
 cocina:'Busca el número de la orden y lee los platos que incluye.',
 cuenta:'Compara las cantidades y el total con el pedido.',
 reporteBI:'Confirma el período antes de comparar los totales.',
 cuentaxcobrar:'Comprueba el saldo pendiente antes de contactar al cliente.'
};
