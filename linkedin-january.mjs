// Las líneas de imagen son pares etiqueta | detalle. Los vídeos son guiones para grabación.
export const january = {
 '01':['texto','El primer pendiente del año','Gerencia',
 `El último pedido de diciembre puede ser el primer problema de enero. Pensemos en un pedido despachado el día 31 que sigue pendiente de facturación.

En GCODE proponemos empezar el año con una revisión corta. Toma un caso abierto, busca el último movimiento registrado y comprueba si la próxima persona sabe qué le toca hacer. Una fecha sin responsable deja al equipo adivinando a quién llamar.

Para el primer turno, deja juntos el número del pedido, el comprobante de entrega y el nombre de quien verificará la factura.

¿Qué pendiente de diciembre necesita un responsable antes de retomar la operación?`],
 '04':['texto','Una fila inválida en la importación','Tecnología',
 `Un archivo de ejemplo trae 500 filas. Una tiene un código de producto que no existe. ¿Qué pasó con las otras 499?

Antes de automatizar una importación acordamos qué hacer cuando falla un registro. Si las filas son independientes, puede tener sentido guardar las válidas y devolver un informe con las rechazadas. Si forman parte de un mismo asiento que debe cuadrar, conviene revisar el conjunto antes de aceptarlo.

Queda otra prueba. Corrige la fila y vuelve a enviar el archivo. Comprueba que ningún registro aparezca dos veces.

¿Cómo sabe tu equipo qué puede volver a cargar?`],
 '06':['pdf','Dos hamburguesas, una sin cebolla','Restaurantes',
 `Dos hamburguesas para la misma mesa. Solo una va sin cebolla.

Esa diferencia sirve para evaluar cómo viaja una indicación desde el salón hasta cocina. Preparamos una prueba para la próxima demostración de ComandPOS.

¿En qué paso suele perderse esa información en tu negocio?`,
 ['Dos platos, una excepción|Solo la segunda hamburguesa va sin cebolla.','En el salón|Registra dos hamburguesas en la misma mesa.','La indicación|Asigna la nota «sin cebolla» únicamente al segundo plato.','En cocina|Pide a quien prepara el pedido que identifique el plato especial sin preguntar al salón.','Antes del cobro|Añade una bebida. Comprueba que la cuenta reúne dos hamburguesas y una bebida.','Prueba en equipo|Repite el recorrido con el cambio que más te piden. Identifica dónde se pierde la nota.']],
 '08':['imagen','Ventas del viernes, cobros del lunes','Gerencia',
 `Una sucursal cuenta las facturas emitidas. Otra suma lo cobrado. Los dos reportes pueden estar bien calculados y responder preguntas distintas.

Prueba con una factura emitida el viernes y cobrada el lunes. Para evaluar las ventas del viernes interesa la emisión. Para revisar el dinero que entró el lunes interesa el pago.

¿Qué fecha usa tu equipo al hablar de las ventas del día?`,
 ['Viernes|Se emite la factura. Cuenta como venta.','Lunes|Se recibe el pago. Entra el dinero.']],
 '11':['imagen','Un pedido, dos cantidades','Operaciones',
 `Ventas cambió un pedido de ocho a seis cajas cuando almacén ya tenía la lista impresa. El camión salió con ocho.

Al revisar este ejemplo, buscamos el momento exacto en que alguien debió recibir el cambio. Una opción es pedir que despacho confirme la última versión antes de cargar.

¿Dónde consulta tu equipo la cantidad definitiva?`,
 ['Pedido inicial|Almacén recibe una lista de ocho cajas.','Cambio en ventas|El cliente reduce el pedido a seis.','Antes de cargar|Despacho verifica la última versión.']],
 '13':['video','¿Qué queda pendiente en la mesa 8?','Restaurantes',
 `En un cambio de turno se pueden perder dos bebidas aunque la comida ya esté en la mesa. Para una demostración de ComandPOS, prepara un pedido de prueba y sigue lo que falta por servir.

¿Qué dato necesita quien recibe el turno?`,
 ['00–06|Enfoca una mesa de prueba. La mesa ocho ya recibió los platos.','06–14|Muestra la comanda de prueba. Quedan dos bebidas por entregar.','14–22|Compara el pedido con la mesa. Quien entra al turno verifica las bebidas pendientes.','22–30|Cierra con ambas bebidas servidas. Confirma la entrega antes de pasar a otra mesa.']],
 '15':['pdf','Qué pedir en una cotización de software','Gerencia',
 `Dos propuestas dicen «incluye inventario». Una contempla el traslado entre almacenes y la otra termina al registrar la salida.

En esta guía usamos una transferencia de ejemplo para comparar el alcance antes de elegir.

¿Qué parte de tu operación pedirías ver en una demostración?`,
 ['Comparar dos cotizaciones|Usa el mismo traslado de mercancía en ambas propuestas.','Punto de partida|Una sucursal envía diez unidades a otra. ¿Quién registra la salida?','En tránsito|Comprueba dónde se ven las unidades antes de la recepción.','Una diferencia|Llegan nueve unidades. Pide que te enseñen cómo se documenta la que falta.','Quién responde|Identifica a la persona que puede cerrar la diferencia y qué evidencia conserva.','Antes de elegir|Pide por escrito qué pasos están incluidos y cuáles requieren trabajo adicional.']],
 '18':['texto','La solicitud que llegó durante las vacaciones','Operaciones',
 `El formulario funcionó. El cliente recibió su confirmación. La solicitud llegó a la bandeja de alguien que vuelve en ocho días.

Para revisar el recorrido de una consulta, en GCODE empezamos por una prueba con el responsable ausente. Enviamos una solicitud identificada como prueba y seguimos su rastro hasta que otra persona pueda atenderla.

Vale la pena acordar cuánto puede esperar, quién la recibe al vencer ese plazo y dónde se ve si alguien ya respondió. Así evitamos que dos vendedores llamen al mismo cliente.

¿Quién se enteraría hoy si una solicitud queda sin atender?`],
 '20':['pdf','Cierre de caja con un pago dividido','Caja',
 `Una cuenta de RD$1,500 se paga con RD$500 en efectivo y RD$1,000 con tarjeta. ¿Qué esperas encontrar al cerrar el turno?

Preparamos un ejercicio para revisar con el equipo de caja durante una demo de ComandPOS.

Solicita una demostración en comandpos.com.`,
 ['Una cuenta, dos pagos|Ejemplo de cierre por RD$1,500.','El efectivo|Se reciben RD$500 en caja. Anota el monto que debe quedar en la gaveta por esta venta.','La tarjeta|El comprobante del terminal debe indicar RD$1,000.','El total|Suma ambos medios una sola vez. La cuenta completa es de RD$1,500.','Si hay diferencia|Compara el comprobante con la forma de pago registrada antes de ajustar el cierre.','Prueba en la demo|Pide ver cómo se verifica cada medio de pago en la configuración que estás evaluando.']],
 '22':['texto','Cuándo vale la pena conectar dos sistemas','Tecnología',
 `«Necesitamos conectar ventas con despacho». La primera pregunta que hacemos es qué decisión está esperando despacho.

Si el equipo solo prepara rutas a las cinco de la tarde, un archivo validado a las cuatro podría ser suficiente. Si un cambio de dirección debe llegar antes de que salga cada vehículo, ese mismo archivo puede llegar tarde.

Para escoger una solución, toma el último cambio de dirección, anota la hora en que se hizo y la hora en que salió el vehículo. La diferencia ayuda a definir cuánto puede esperar el dato.

Cuéntanos qué dos sistemas quieres conectar en gcoderd.com.`],
 '25':['imagen','La reserva que nadie liberó','Operaciones',
 `Un cliente cancela su cita. La agenda todavía aparece llena y recepción rechaza otra solicitud.

Cuando revisamos un flujo de reservas, probamos la cancelación desde los dos lados. Primero verificamos que la cita deje de estar activa. Después intentamos reservar el mismo horario como otro cliente.

¿Quién comprueba que el cupo vuelva a estar disponible?`,
 ['Antes|Una cita ocupa el turno de las 10 a. m.','Cancelación|Recepción confirma que la cita quedó anulada.','Después|Otra persona intenta tomar ese turno.']],
 '27':['video','Un pedido para llevar en hora pico','Restaurantes',
 `Dos clientes piden el mismo plato. Uno come en el salón y el otro se lo lleva. En una demo de ComandPOS conviene seguir el pedido hasta el empaque.

¿En qué momento confirma tu equipo cuál plato va para llevar?`,
 ['00–06|Muestra dos platos iguales. Uno va a la mesa y el otro sale para llevar.','06–13|Enseña los pedidos de ejemplo. Identifica el destino de cada plato.','13–21|Enfoca el empaque. Antes de cerrar la funda, compara el identificador con la comanda.','21–28|Muestra la entrega. Verifica el destino con quien recibe el pedido.']],
 '29':['imagen','¿Está lista la primera entrega?','Gerencia',
 `Una pantalla de pedidos se ve terminada. Falta saber si almacén puede usarla cuando cambia una cantidad.

En GCODE proponemos cerrar la primera entrega con una prueba completa, desde el pedido inicial hasta la confirmación de despacho. Quien hace ese trabajo a diario debe poder repetirla.

Conversa con nuestro equipo sobre tu primera entrega en gcoderd.com.`,
 ['Crear|Ventas registra un pedido de prueba.','Modificar|El cliente cambia la cantidad antes de salir.','Comprobar|Almacén confirma la cantidad actualizada.']]
}
