<img src="docs/orkalio-wordmark.svg" width="300" alt="Orkalio">

# Documentación de Orkalio

Empieza con [tu primera app en español](guides/00-primeros-pasos.md) o [la guía en inglés](guides/01-getting-started.md). El portal abre en español. Pulsa **English** para cambiar de idioma. Las firmas técnicas, los nombres de las herramientas y el historial de versiones conservan el inglés.

## Elige una guía

| Quiero… | Recurso |
|---|---|
| Guardar una nota y cambiar su pantalla | [Primeros pasos](guides/00-primeros-pasos.md) |
| Añadir rutas HTTP y probarlas | [API de productos](guides/00-primeros-pasos.md#crea-una-api) |
| Entender tipos, módulos y SQLite | [Lenguaje](guides/02-language-guide.md) |
| Saber dónde usar `db.read` o `net` | [Efectos y límites](guides/03-effects-and-boundaries.md) |
| Encontrar los atributos de un componente | [Catálogo de interfaz](guides/04-ui-components.md) |
| Conectar un agente al compilador | [MCP](guides/05-ai-agent-protocol.md) y [referencia para modelos](llms.txt) |
| Consultar una opción o un error | [CLI y diagnósticos](guides/06-cli-reference.md) |

Las guías 07 a 19 son el [archivo histórico](guides/07-roadmap.md). Algunas usan los nombres originales de Aether. Para el comportamiento actual consulta `orkalio help --es`.

## Usa el portal local

En la carpeta que contiene `orkalio.json`, con el compilador de desarrollo en el PATH y Bun o Node.js con SQLite, ejecuta

```sh
orkalio doctor
orkalio dev --port 3125
```

Abre [el portal](http://localhost:3125). Busca «permisos», selecciona una sección y prueba el cambio de idioma. En **Prueba el compilador**, elige **Check** y ejecuta el ejemplo. El servidor local usa `orkalio` en el PATH o el ejecutable indicado por `ORKALIO_BIN`. Pulsa **Ctrl+C** al terminar.

El portal estático permite leer, buscar y copiar. Si tienes el paquete portátil, abre `leer.html`. La ejecución del playground necesita el servidor local. Usa código de confianza y mantén el servidor de desarrollo en tu equipo.

## Modifica la documentación

- [docs.oki](docs.oki) define las pantallas y su estado. [docs/content.oki](docs/content.oki) contiene los ejemplos, las rutas de navegación y la referencia generada. [docs/spanish.oki](docs/spanish.oki) adapta el texto de cada sección.
- [docs/api.oki](docs/api.oki) contiene las pruebas y los servicios REST. `GET /api/docs/sections` y `GET /api/docs/search?q=openapi` devuelven la referencia en inglés. La búsqueda en pantalla usa el idioma activo.
- [docs/playground.mjs](docs/playground.mjs) es el adaptador local entre el servicio y el ejecutable. Acepta `check`, `context`, `migrate`, `openapi` y `bench`, con un límite de 16 KiB y tres segundos.
- Los tutoriales y la referencia se mantienen separados siguiendo [Diátaxis](https://diataxis.fr/). En las guías activas, marca los ejemplos independientes con un bloque `oki` para incluirlos en las pruebas.

Para regenerar los datos, usa Node.js y el compilador de esta versión. El primer comando actualiza las tablas y `llms.txt`. El segundo comprueba que la referencia está al día, prueba los ejemplos y compila los tres destinos.

```sh
node scripts/sync-reference.mjs
bash scripts/build.sh
```

El script escribe `dist/web`, `dist/server`, `dist/mobile` y los archivos estáticos de la raíz. Para distribuir la versión estática, conserva la carpeta `dist/web` completa, incluidas las guías enlazadas desde `llms.txt`. El código fuente para Expo se genera en `dist/mobile`. Sigue [la guía de Expo](https://docs.expo.dev/get-started/start-developing/) para usar un dispositivo.
