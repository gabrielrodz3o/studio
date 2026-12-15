# GCODE Studio

Centro privado de contenido para GCODE y ComandPOS: editor de video con narración y
subtítulos, imágenes y carruseles, marcas, campañas, biblioteca y publicación aprobada
mediante n8n.

- Aplicación: https://studio.gcoderd.com (requiere acceso).
- Guía de uso y despliegue: [LEEME.md](LEEME.md).
- Integración de producción y entrega: [API](integraciones/API.md).
- Estado y comprobaciones de la ampliación: [plan ejecutado](implementation-plan.json).

La versión del 1-oct-2026 añade aprobación de archivo/texto/cuenta como una versión
concreta, propuestas por campaña, render por escenas con caché, edición de voz y formato 4:5.
n8n prepara un borrador diario; una persona conserva la aprobación y programación.

## Imágenes de GCODE · versión visual 9

La creación manual permite elegir proceso 3D o fotografía realista. Cada página
recibe una escena específica; Studio compone el titular, el CTA y el logotipo
original. Las historias se exportan a 1080×1920 con zonas seguras, y el feed a
1080×1350. Las fichas de texto anteriores siguen disponibles para proyectos guardados.

El calendario de GCODE usa cuatro láminas en carruseles (problema y tres pasos),
3D en historias de las 13:00 y fotografía a las 18:00. Las reservas de imágenes
son US$0.75 por escena, dentro del límite diario existente de US$5. La generación
conserva claves de idempotencia y no repite automáticamente resultados inciertos.
El texto dentro de una ilustración generada debe revisarse antes de aprobarla.

Las líneas `gcode-contexto-3d-v9` y `gcode-contexto-photo-v9` conservan las referencias
revisadas. El registro de despliegue está en `docs/visual-v9-deployment.json`.
Las referencias y logotipos siguen siendo recursos privados de la instalación;
no se sustituyen por una carpeta vacía al desplegar.

## Desarrollo

Requiere Node.js 22, FFmpeg/ffprobe, Chrome o Chromium, Python y Tesseract.
La alineación de voces nuevas utiliza Whisper. Las dependencias del contenedor están
especificadas en `Dockerfile`.

```sh
npm ci
node --test *.test.mjs
node local.mjs
```

Al iniciar se genera el acceso inicial dentro de `.studio-state/`. Los proveedores se
configuran mediante variables de entorno; el archivo de ejemplo no contiene credenciales.

## Código y contenido privado

Este repositorio versiona el código, pruebas, plantillas base y documentación.
**No incluye contraseñas, claves, estado de usuarios, campañas privadas, exportaciones,
modelos, grabaciones, fotografías ni capturas del negocio.**

Los recursos necesarios para producir las plantillas existentes se mantienen en la
instalación privada y sus respaldos: `assets/`, `feed/brand/` y `feed/photos/`.
Para una instalación nueva, restaura esos recursos aprobados desde tu respaldo antes de
renderizar o ejecutar las pruebas audiovisuales. No copies credenciales al repositorio ni sustituyas el estado del servidor
con una carpeta vacía al desplegar. Las plantillas con voces originales requieren sus
archivos de audio locales; las voces generadas se conservan fuera de Git.

GitHub guarda el código; los respaldos privados guardan el contenido y la operación.
