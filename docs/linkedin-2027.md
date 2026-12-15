# LinkedIn empresarial en Studio

Abre Marketing → LinkedIn o /marketing.html#linkedin. El calendario general ofrece el mismo panel bajo «Incluir LinkedIn empresarial». Los dos borradores del informe semanal y los tres de Borradores.md son referencias de consulta. No se convierten en entregas automáticamente.

## Operación

- El calendario inicial es determinista. Hay 157 espacios en hora RD y 13 borradores de enero. Las fechas de posible feriado proceden de https://date.nager.at/api/v3/PublicHolidays/2027/DO y requieren revisión de los traslados. La base se identifica con el SHA-256 de programa2027.csv y nunca se escribe desde este módulo.
- «Preparar ideas» actúa solo sobre las ideas vacías del mes indicado. La primera modificación persiste en .studio-state/linkedin/2027.json. El proceso actual de Studio es de una sola instancia. No levantar réplicas escritoras sobre el mismo archivo.
- El editor conserva texto, fuente y fecha, líneas de diseño y descripción accesible. Para una imagen usa de una a tres líneas. Para PDF usa de cinco a ocho. Separa título y detalle con una barra vertical. Para video coloca tiempo e instrucción de escena. Los días 13 y 27 de enero incluyen simulaciones MP4 sin audio con subtítulos SRT. No representan pantallas reales. Al editar la pieza o duplicarla, el vídeo anterior queda fuera de la nueva versión para evitar incoherencias. Los vídeos requieren revisión y exportación manual.
- Editores y administradores pueden guardar y pasar a revisión. La aprobación, cancelación y cola requieren administrador. Una edición invalida la aprobación. La marca es GCODE y el producto puede ser ComandPOS.
- El ZIP de cada mes contiene los archivos editables, textos, transcripciones y recursos. Revisa el arte, las fuentes y la fecha antes de cualquier publicación manual. Los ICS son eventos tentativos. No contienen credenciales.
- Para pausar abre LinkedIn → Pausar cola. Se inicia en pausa. La aprobación y la entrada en la cola local no envían nada. Con la cola habilitada, un administrador puede confirmar Publicar ahora o Programar en Buffer sobre una pieza aprobada. Consultar estado actualiza la confirmación por ID. Cancelar una programación remota se hace en Buffer. Las métricas aún no se importan automáticamente.

## Verificación de Buffer

Ejecutar deploy/linkedin-check.cjs desde n8n con la configuración privada existente. Solo realiza una consulta de canales. No copia claves a Studio. El resultado de la verificación se muestra como una instantánea con fecha, leyendo .studio-state/linkedin/buffer.json. Repetir la consulta tras autorizar una cuenta y sustituir la instantánea solo por el JSON de estado del verificador.

Una página candidata debe pertenecer a la organización esperada, tener enlace de empresa de GCODE y estar activa. Verificar además que el destino corresponda a urn:li:organization:146541963 antes de habilitar cualquier envío futuro. El identificador de organización de Buffer es distinto del de LinkedIn. Evitar sustituir la cuenta de los otros canales. Validar autorización del superadministrador, plan, compatibilidad de formatos de la API y conciliación remota antes de cada puesta en marcha.

## Pruebas

Ejecutar node --test linkedin.test.mjs, npm test y npm run test:editorial en una copia aislada. La generación gráfica requiere los recursos de marca y las fuentes Inter de Studio. Los fixtures de evaluación editorial usan el proveedor local. Ninguna de las pruebas necesita publicar.

## Cuenta independiente de LinkedIn

La organización anterior conserva Facebook y TikTok. El canal de la cuenta separada se comprueba mediante linkedin-buffer.mjs. La consulta utiliza el identificador exacto de Buffer, el nombre GCODE, la red y el enlace de empresa. La clave dedicada se suministra como archivo privado de solo lectura en /run/secrets/studio-linkedin. No se expone al navegador. Sin clave propia se muestra el último diagnóstico local. El administrador puede solicitar la comprobación desde LinkedIn → Conexiones y capacidades. La consulta se conserva una hora, o un minuto al pulsar Verificar conexión. El servidor habilita los controles de envío con STUDIO_LINKEDIN_WRITES=1 y una clave con posts:write y assets:write. La pausa local es independiente. Los intentos sin acuse quedan bloqueados para revisión manual en Buffer. No se reintentan automáticamente.
