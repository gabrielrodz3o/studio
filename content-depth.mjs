// Editorial guidance, not promises of existing features or customer outcomes.
const details={
 mesas:['Abre el salón y localiza las mesas con actividad.','Consulta el estado antes de tomar otra decisión.','Revisa la mesa pendiente con el responsable del servicio.'],
 comandas:['Comprueba que el producto coincide con lo solicitado.','Revisa la indicación antes de enviarla a cocina.','Confirma el destino del pedido con tu equipo.'],
 cuentas:['Compara los productos de la cuenta con el pedido.','Revisa el importe mostrado antes de cobrar.','Comprueba la forma de pago elegida antes de confirmar.'],
 reportes:['Selecciona el periodo que quieres revisar.','Comprueba qué información incluye el reporte.','Anota las diferencias que necesitan investigación.'],
 cobros:['Localiza la cuenta que necesita seguimiento.','Comprueba el pendiente antes de contactar al cliente.','Acuerda con el encargado quién continuará la gestión.'],
 turno:['Identifica las cuentas que requieren revisión.','Consulta los pedidos pendientes antes de salir.','Comunica al siguiente encargado qué necesita atención.'],
 pedido:['Compara los productos seleccionados con lo pedido.','Verifica las cantidades antes de continuar.','Revisa el destino antes de enviar la comanda.'],
 metodos:['Revisa los cobros registrados en efectivo.','Consulta los cobros registrados con tarjeta.','Documenta cualquier diferencia para revisarla con el encargado.'],
 ventas:['Selecciona las fechas antes de leer el total.','Comprueba qué operaciones componen el reporte.','Revisa los pendientes que puedan explicar una diferencia.'],
 salon:['Localiza la mesa que quieres revisar.','Consulta la cuenta vinculada a esa mesa.','Confirma con el equipo qué atención necesita.'],
 cocina:['Revisa producto y cantidad antes del envío.','Confirma que las indicaciones sean claras para cocina.','Comprueba el centro de producción correspondiente.'],
 revision:['Consulta los importes registrados durante el turno.','Anota la diferencia y la operación relacionada.','Comparte el pendiente con quien revisará el cierre.'],
 cotizaciones:['Registra la consulta y el contacto en el mismo lugar.','Asigna una persona y una fecha para responder.','Antes de cerrar el día, filtra las cotizaciones sin próxima acción.'],
 compras:['Registra producto, cantidad, costo estimado y motivo: el encargado necesita ese contexto para decidir.','Revisa la cotización y el presupuesto. Si falta información, devuelve la solicitud indicando qué completar.','Conserva responsable, fecha, monto autorizado y condiciones junto a la solicitud para que compras pueda consultarlos.'],
 duplicados:['Sigue un dato desde que llega hasta que aparece en un reporte.','Marca cada lugar donde alguien vuelve a escribirlo.','Elige una fuente principal y valida el dato antes de conectarla.'],
 excepciones:['Escribe qué condición permite continuar automáticamente.','Prueba un caso que quede fuera de esa condición.','Asigna quién revisa la excepción y cómo recibe el aviso.'],
 solicitudes:['Convierte cada mensaje en una solicitud identificable.','Asigna prioridad y una persona responsable de responder.','Define qué significa pendiente, en curso y resuelto.'],
 'app-tarea':['Elige un usuario concreto: por ejemplo, el técnico en ruta.','Dibuja cómo abre una visita y registra el trabajo realizado.','Muestra la confirmación que verá al terminar la visita.'],
 'app-campo':['Permite consultar dirección y contacto antes de salir.','Deja visible el trabajo solicitado y sus indicaciones.','Define qué evidencia necesita registrar al terminar.'],
 'app-version':['Ordena las funciones por la tarea que resuelven.','Incluye el recorrido desde el inicio hasta la confirmación.','Pide a una persona que complete la tarea sin explicaciones.'],
 'app-permisos':['Lista las funciones reales del equipo, no solo sus cargos.','Separa los datos que cada persona consulta de los que modifica.','Prueba el recorrido con una cuenta de cada función.'],
 'app-conexion':['Prueba el recorrido con el teléfono en modo avión.','Distingue lo guardado en el dispositivo de lo enviado.','Al reconectar, comprueba que no se duplique la operación.'],
 'crm-pendiente':['Busca la última conversación antes de responder otra vez.','Deja una persona a cargo de la siguiente respuesta.','Anota una acción y su fecha, no solo «dar seguimiento».'],
 'erp-stock':['Elige un producto y sigue una entrada y una salida.','Comprueba cuándo cambia la disponibilidad para ventas.','Si no coincide, revisa el movimiento antes de ajustar el saldo.'],
 'erp-compra':['Ten a mano el pedido y las cantidades acordadas.','Compara cada cantidad recibida con la del pedido.','Documenta faltantes o sobrantes antes de cerrar la recepción.'],
 'erp-proyecto':['Relaciona cada pendiente con el proyecto correspondiente.','Asigna una persona que pueda responder por su avance.','Acuerda una fecha y qué evidencia confirma la entrega.'],
 'erp-migracion':['Detecta registros repetidos antes de exportar.','Revisa los campos necesarios con quien usa esos datos.','Migra una muestra y compárala con el origen antes de continuar.'],
 'web-servicios':['Abre la página y comprueba si el servicio se entiende sin bajar.','Explica para quién es y qué necesidad resuelve.','Deja visible una acción concreta para iniciar la consulta.'],
 'web-formulario':['Elimina preguntas que no cambien la primera respuesta.','Pide un medio de contacto y explica para qué se usará.','Envía una prueba y confirma que llega al responsable.'],
 'web-catalogo':['Agrupa las opciones como las buscaría un cliente.','Usa los mismos campos para comparar productos similares.','Prueba si la consulta conserva el producto seleccionado.'],
 'web-movil':['Lee el texto sin ampliar la pantalla con los dedos.','Comprueba que el botón principal se toque sin errores.','Completa el formulario desde tu propio teléfono.'],
 'web-objetivo':['Escribe qué debería entender una persona al entrar.','Elige una acción principal: consultar, reservar o solicitar.','Comprueba que esa acción termina y registra su resultado.'],
 'datos-pregunta':['Escribe una decisión concreta que necesitas tomar.','Identifica el dato y el periodo necesarios para responder.','Acuerda qué harás si el resultado cambia.'],
 'datos-definicion':['Aclara qué operaciones incluye y cuáles excluye la cifra.','Comprueba que ambos reportes usan el mismo periodo.','Asigna quién valida la definición cuando haya dudas.'],
 respaldo:['Selecciona un archivo de prueba sin datos sensibles.','Restaura una copia en un entorno separado del original.','Ábrela y verifica su contenido; registra el resultado.'],
 'seguridad-acceso':['Identifica a la persona responsable de cada cuenta.','Retira permisos que no necesita para su tarea actual.','Incluye la baja de acceso cuando alguien sale del equipo.'],
 'soporte-ticket':['Registra el problema y cómo reproducirlo.','Asigna el caso a quien puede investigarlo.','Informa el siguiente paso antes de marcarlo como resuelto.'],
 pruebas:['Intenta enviar el formulario sin el dato de contacto.','Pulsa dos veces y revisa que no se duplique la operación.','Interrumpe la conexión y comprueba qué mensaje recibe el usuario.'],
 prototipo:['Dibuja la pantalla inicial y la acción principal.','Pide a alguien que complete la tarea sin que lo guíes.','Anota dónde se detuvo y ajusta antes de programar.'],
 alcance:['Escribe el problema que resolverá la primera entrega.','Lista qué funciones entran y cuáles quedan para después.','Define una prueba observable para aceptar cada función.'],
 'rent-cars':['Registra fechas, vehículo solicitado y contacto.','Confirma disponibilidad antes de prometer la reserva.','Deja claros los requisitos y la coordinación de la entrega.'],
 'equipo-proceso':['Pide a quien hace la tarea que te muestre un caso real.','Anota en qué paso espera, repite datos o pide ayuda.','Elige un solo obstáculo para revisar primero.']
};
const overrides={
 compras:{title:'¿Quién aprobó esta compra?',body:'Solicitud, responsable y decisión en un mismo registro.',points:['Una solicitud con contexto','Revisa antes de aprobar','Una decisión con respaldo'],cta:'Cuéntanos cómo aprueban tus compras'},
 cotizaciones:{title:'Cotizaste. ¿Qué sigue?',body:'Un responsable. Una fecha. Un próximo paso.',points:['Consulta recibida','Responsable + fecha','Próxima acción']},
 'app-tarea':{title:'Registra cada visita desde el celular.',body:'Ejemplo de app: consulta la tarea, registra el trabajo y confirma el cierre.',points:['Abrir la visita','Registrar el trabajo','Confirmar el cierre']},
 'web-servicios':{title:'Que tu web explique lo que haces.',body:'Tu servicio claro. El contacto a un clic.',points:['Qué servicio ofreces','A quién ayudas','Cómo contactarte']},
 prototipo:{title:'Prueba la pantalla antes de programarla.',body:'Pide a alguien que complete una tarea sin explicaciones.',points:['Dibuja el recorrido','Observa sin ayudar','Corrige el bloqueo']},
 respaldo:{title:'Una copia no basta. Prueba recuperarla.',body:'Usa un archivo de prueba y un entorno separado.',points:['Elige un archivo','Restaura una copia','Abre y verifica']},
 'equipo-proceso':{title:'Antes del software, observa una tarea.',body:'Encuentra dónde el equipo espera, repite datos o pide ayuda.',points:['Mira un caso real','Encuentra el obstáculo','Prioriza una mejora']}
};
const restaurantActions = [
 [
  "Dos mesas ocupadas",
  "Una sigue esperando",
  "Asigna la atención",
  "Ubica a la familia que acaba de llegar.",
  "Pregunta qué mesa ya pidió la cuenta y cuál espera el menú.",
  "Acuerda quién lleva el menú y quién entrega la cuenta."
 ],
 [
  "Cambio de ingrediente",
  "Nota en la comanda",
  "Confirmación de cocina",
  "Repite con el cliente qué plato va sin cebolla.",
  "Antes de enviarlo, comprueba que la nota esté en ese plato.",
  "Pide a cocina que confirme el cambio antes de preparar la orden."
 ],
 [
  "Pedidos parecidos",
  "Consumo de la mesa",
  "Revisión antes del pago",
  "Dos mesas pidieron lo mismo. Confirma cuál pidió la cuenta.",
  "Compara el detalle de los platos con lo que recibió el grupo.",
  "Lee el total al cliente antes de registrar el cobro."
 ],
 [
  "Elige el turno",
  "Compara los pedidos",
  "Explica la diferencia",
  "Toma el almuerzo de ambos días a la misma hora de corte.",
  "Cuenta las órdenes cerradas y compara el total vendido.",
  "Revisa si cambió la cantidad de pedidos o el valor por cuenta."
 ],
 [
  "Identifica la cuenta",
  "Comprueba el abono",
  "Confirma el saldo",
  "Busca el consumo pendiente del cliente correcto.",
  "Contrasta la fecha y el importe del abono con su comprobante.",
  "Resta el pago confirmado y acuerda cuándo revisar el saldo."
 ],
 [
  "Entrega de turno",
  "Pendiente de servir",
  "Responsable del relevo",
  "Antes de salir, revisa las mesas que siguen abiertas.",
  "En la mesa que espera el postre, confirma si cocina ya lo preparó.",
  "Indica al camarero entrante qué falta llevar y a qué mesa."
 ],
 [
  "Tres platos pedidos",
  "Dos platos recibidos",
  "Verifica el faltante",
  "Lee los tres platos de la orden con el camarero.",
  "Compara la comanda con los platos que cocina recibió.",
  "Antes de repetir el envío, confirma cuál falta para evitar duplicados."
 ],
 [
  "Corte de la terminal",
  "Pagos con tarjeta",
  "Busca la diferencia",
  "Usa el mismo horario de cierre en la caja y la terminal.",
  "Separa los cobros con tarjeta de los pagos en efectivo.",
  "Revisa cada comprobante hasta encontrar el importe que falta."
 ],
 [
  "Mismo intervalo",
  "Una venta grande",
  "Compara por cuenta",
  "Compara dos turnos con la misma duración.",
  "Ubica el pedido de mayor importe en cada turno.",
  "Revisa el promedio por cuenta antes de atribuir el cambio al horario."
 ],
 [
  "La mesa está vacía",
  "El salón se prepara",
  "Recibe al grupo",
  "Consulta qué mesa acaba de quedar libre.",
  "Confirma con el camarero que ya retiraron el servicio anterior.",
  "Antes de sentar al grupo, verifica que haya suficientes cubiertos."
 ],
 [
  "Dos órdenes similares",
  "Hora de entrada",
  "Salida al salón",
  "Lee el número de cada orden antes de retirar los platos.",
  "Comprueba cuál llegó primero y si hay alguna indicación especial.",
  "Confirma con cocina el orden de salida y la mesa de destino."
 ],
 [
  "Pago sin identificar",
  "Comprobante de caja",
  "Pendiente documentado",
  "Separa el pago dudoso de los importes ya confirmados.",
  "Compara la referencia del pago con el comprobante de la terminal.",
  "Deja anotados el monto y el responsable de verificarlo en el relevo."
 ],
 [
  "Cambio de guarnición",
  "Plato correcto",
  "Valida la salida",
  "Pregunta si el cliente pidió ensalada en lugar de papas.",
  "Comprueba a qué plato se agregó la indicación.",
  "Al retirar el plato, verifica la guarnición antes de servirlo."
 ],
 [
  "Dos pedidos iguales",
  "Destino de la orden",
  "Entrega sin confusión",
  "Separa la orden de salón de la que se recoge en el local.",
  "Verifica el número de cada comanda antes de empacar.",
  "Lee la referencia con quien retira el pedido y confirma el contenido."
 ],
 [
  "Llegan dos grupos",
  "Uno espera el menú",
  "Atención del salón",
  "Ubica las dos mesas recién ocupadas.",
  "Confirma con el equipo cuál de los grupos aún no ha pedido.",
  "Asigna un camarero para llevar el menú y tomar la orden pendiente."
 ],
 [
  "Cambio de mesa",
  "Consumos del grupo",
  "Cuenta verificada",
  "Pregunta en qué mesa se sentó el grupo al llegar.",
  "Revisa si los platos corresponden al pedido que hicieron antes de moverse.",
  "Confirma el consumo con el cliente antes de cobrar en la nueva mesa."
 ]
];
export function deepenPlan(plan){
 if(plan.brand_id==='comandpos' && plan.date>='2026-12-15' && Number.isInteger(plan.pos_index)){
   const actions=restaurantActions[plan.pos_index];
   if(!actions)throw Error('Falta el recorrido para este caso de restaurante');
   return {...plan,points:actions.slice(0,3),step_details:actions.slice(3),semantic_visual:false,content_revision:9};
 }
 if(!details[plan.topic])return plan;
 return {...plan,...(plan.brand_id==='gcode'?overrides[plan.topic]:{}),step_details:details[plan.topic],semantic_visual:plan.brand_id==='gcode',content_revision:9};
}
