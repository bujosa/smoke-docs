// Snippets and routes are shared. Translate only the explanations.
import "./content"

fn section_es(s: DocSection) -> DocSection {
  match s.slug {
    "overview" => first_app_es()
    "store" => s.with(
      title: "Crea una API", eyebrow: "GUÍA PRÁCTICA",
      lead: "Crea una tienda con SQLite. Añade los productos, comprueba las rutas y consulta la lista desde otra terminal.",
      snippet_title: "1. Abre una carpeta de trabajo y ejecuta",
      snippet_code: r#"onza new api tienda --es
cd tienda
onza generate crud Product --dry-run
onza generate crud Product
onza verify --minify
onza dev"#,
      callout: "La primera generación con --dry-run muestra el módulo y la importación. La segunda los escribe. Usa un nombre de carpeta nuevo.",
      highlights: [
        "2. Verás cuatro pruebas correctas. Revisa src/product.oz y la importación en app.oz.",
        "3. Abre http://localhost:3000/_onza/docs. Las rutas de ejemplo son públicas. Añade permisos antes de exponer el servicio."
      ])
    "syntax" => s.with(
      title: "Sintaxis y funciones", eyebrow: "LENGUAJE",
      lead: "Define un estado con enum. Usa match para cubrir todos los casos y comprueba el resultado con una prueba.",
      snippet_title: "syntax.oz · Estados, funciones y pruebas",
      callout: "Guarda el ejemplo como syntax.oz. Ejecuta onza test syntax.oz en la misma carpeta.",
      highlights: [
        "Guarda print(\"Hello, world!\") en hola.oz y ejecuta onza run hola.oz en la terminal.",
        "Las sentencias sueltas de un archivo se ejecutan en orden, sin fn main. Puedes escribir let, for, while, if y match junto a tus funciones.",
        "Las funciones genéricas infieren el tipo de cada llamada. Por ejemplo, fn identidad<T>(x: T) -> T \{ x \} acepta texto o números.",
        "Caja<T> conserva el tipo de su contenido. Usa T: Number en funciones numéricas. Ejecuta onza run examples/cajas.oz.",
        "Crea un lote con onza new routines demo --es. Entra en demo y ejecuta onza run. Verás 20.",
        "Con spawn puedes enviar un mensaje por un canal tipado. Prueba onza run examples/canales.oz. Con parallel.select recibes un solo mensaje de varias fuentes.",
        "parallel.map(ids, tarea) ejecuta hasta ocho tareas a la vez y da treinta segundos al lote. Con parallel.map(ids, 2, 1000, tarea) eliges dos tareas y un segundo. parallel.settle conserva los errores de cada posición.",
        "Guarda una función asíncrona con let buscar = consultar y usa buscar(1). Con parallel.any, un error devuelto con ? termina solo esa tarea.",
        "let crea un valor inmutable. Usa let mut si quieres reasignarlo.",
        "Option representa un valor que puede faltar. Result permite devolver un valor o un error.",
        "Cuando una función puede fallar, decide si vas a propagar el error con ? o a tratarlo con match.",
        "Importa otros archivos con una ruta relativa, por ejemplo import \"./src/models\"."
      ])
    "models" => s.with(
      title: "Modelos y SQLite", eyebrow: "DATOS",
      lead: "Product define existencias y precio. Review pertenece a un producto. Inventory.buy descuenta existencias dentro de una transacción.",
      snippet_title: "models.oz · Inventario y reseñas",
      callout: "Con @ref(Product, cascade), borrar un producto elimina también sus reseñas. Elige restrict si necesitas impedir ese borrado.",
      highlights: [
        "Usa @unique para evitar valores repetidos y @index para consultas frecuentes.",
        "db.find devuelve Option. Convierte la ausencia en un error explícito con ok_or.",
        "Para usar PostgreSQL compila con onza build --target postgres. Revisa dist/postgres/schema.sql antes de instalarlo.",
        "db.patch actualiza solo los campos indicados.",
        "Un error devuelto por la transacción revierte sus cambios."
      ])
    "api" => s.with(
      title: "Tu primer endpoint HTTP", eyebrow: "SERVIDOR",
      lead: "Ejecuta onza new endpoint saludo --es y entra con cd saludo. El archivo app.oz ya incluye el ejemplo. Un endpoint combina un método HTTP y una ruta.",
      snippet_title: "app.oz · GET /hello",
      snippet_code: r#"service Saludos {
  @get "/hello"
  fn saludar() -> String {
    "Hello, world!"
  }
}

test "devuelve el saludo" {
  assert Saludos.saludar() == "Hello, world!"
}"#,
      callout: "Ejecuta onza test y después onza dev. Abre http://localhost:3000/hello o usa curl -i http://localhost:3000/hello en otra terminal.",
      highlights: [
        "service Saludos agrupa las funciones del servidor. @get conecta /hello con la función que aparece debajo.",
        "fn saludar() no necesita argumentos. La flecha indica que devuelve texto. La última expresión es el resultado.",
        "test llama a la función y assert comprueba el saludo. La petición real debe responder 200 OK con una cadena JSON entre comillas.",
        "Para ver el contrato visita http://localhost:3000/_onza/docs. Para detener el servidor pulsa Ctrl+C.",
        "@cache 30 reutiliza la respuesta durante 30 segundos. @rate_limit 120 limita la frecuencia de las solicitudes.",
        "@every programa intervalos. @cron ejecuta tareas según un horario.",
        "La plantilla worker guarda las tareas en SQLite. Usa queue.retry(id) para reactivar una tarea agotada.",
        "Declara la autorización que corresponda antes de compartir una ruta de escritura."
      ])
    "effects" => s.with(
      title: "Permisos y efectos", eyebrow: "LÍMITES",
      lead: "La firma de cada función declara sus efectos en uses. Mantén los datos sensibles en el servidor y llama al servicio desde la vista.",
      snippet_title: "interop.oz · Permisos de un servicio",
      callout: "Si falta un permiso, revisa el diagnóstico E0201 antes de ejecutar onza fix. Este comando modifica archivos.",
      highlights: [
        "Distingue entre lectura y escritura de datos con db.read y db.write.",
        "Usa net cuando una vista llama a un servicio.",
        "Las pruebas pueden simular la red y la respuesta de un modelo de IA.",
        "Los permisos del compilador no reemplazan los controles de acceso de tu aplicación."
      ])
    "ui" => s.with(
      title: "Web y móvil", eyebrow: "INTERFAZ",
      lead: "Combina una vista de pedidos, estado local y una tarjeta reutilizable. Comprueba qué componentes admite cada pantalla.",
      snippet_title: "views.oz · Vista de pedidos",
      callout: "Consulta onza help ui Button --es para ver las propiedades de un botón. El editor también ofrece sugerencias.",
      highlights: [
        "Para compartir colores y tipografía entre web y móvil, declara un theme y selecciónalo en Page. Ejecuta onza dev examples/aurora.oz desde el kit.",
        "En web puedes importar un archivo CSS local y aplicar class a tus componentes. Mira examples/luna/app.oz y examples/luna/tema.css.",
        "Crea una web con onza new web portal y compílala con onza verify desde portal.",
        "Para móvil usa onza new mobile pulso --es. En pulso, ejecuta onza verify y entra en dist/mobile.",
        "En dist/mobile ejecuta npm install, npm run typecheck y npm start con Expo Go para SDK 52. La vibración depende del dispositivo.",
        "Con onza new notas --es, deja onza dev activo. Guarda una nota en la web y búscala en el móvil. Para cambiar de servidor define EXPO_PUBLIC_ONZA_API_URL antes de iniciar Expo.",
        "Agrupa trazados Shape en un Scene y envuélvelos en Motion. Prueba el ejemplo de la orca en examples/marea.oz.",
        "Crea una animación con onza new animation luna --es. Canvas recibe el tiempo de cada fotograma. Usa onza video --out luna.mp4 y añade --audio pista.mp3 para incluir sonido.",
        "En examples/ondas.oz prueba Shader(field: u) para mezclar dos colores de izquierda a derecha. Sustituye u por v para cambiar de eje.",
        "Abre Norte.html para cambiar el cielo y el oleaje. Prueba Landscape en examples/norte/app.oz y exporta tu pantalla con onza build --target html --minify.",
        "Solid permite arrastrar y girar figuras en tres dimensiones. Prueba examples/orbita.oz y consulta onza help ui Solid --es.",
        "FileUpload abre el selector de documentos. Al subir, on_upload recibe la ruta del servidor. Si falla, on_error recibe el mensaje.",
        "Edita los archivos .oz de origen. La compilación vuelve a generar dist/."
      ])
    "agents" => s.with(
      title: "Agentes de IA y MCP", eyebrow: "AUTOMATIZACIÓN",
      lead: "Da al agente las reglas del lenguaje y un resumen del proyecto antes de pedirle un cambio.",
      snippet_title: "Consulta el proyecto desde la terminal",
      callout: "Tu cliente MCP inicia onza mcp por stdio en una carpeta de confianza. Descubre los esquemas con tools/list. La verificación ejecuta pruebas locales.",
      highlights: [
        "onza_context resume rutas, vistas, archivos y diagnósticos. Indica el archivo en file.",
        "Usa es: true en onza_examples, onza_plan y onza_new para ver las plantillas de notas y móvil en español.",
        "onza_plan permite revisar el proyecto o el módulo sin escribir.",
        "onza_new y onza_generate escriben los cambios. Revisa antes la carpeta de destino.",
        "En test --json cada prueba conserva sus mensajes en logs. Con verify --json, revisa tests_passed y los destinos de artifacts.",
        "Usa onza check o envía strict como booleano en onza_check para comprobar conversiones numéricas, colecciones y parámetros de eventos.",
        "onza_verify analiza, prueba y compila. Si falla una etapa, se detiene."
      ])
    "cli" => s.with(
      title: "Comandos y errores", eyebrow: "REFERENCIA",
      lead: "Ejecuta los comandos en la carpeta con onza.json. Sin manifiesto, la CLI busca app.oz. Puedes elegir otro archivo de forma explícita.",
      snippet_title: "Verifica tu app y consulta la ayuda",
      callout: "Usa onza help --es y onza help new --es. Para herramientas automáticas, elige --json cuando aparezca en la ayuda.",
      highlights: [
        "Si el puerto está ocupado, prueba onza dev --port 4000.",
        "onza check revisa el código. onza test ejecuta las pruebas.",
        "onza build usa el destino del proyecto. El argumento --target tiene prioridad.",
        "Si falla un comando, empieza por el primer archivo y la primera línea del diagnóstico."
      ])
    "releases" => s.with(
      title: "Historial y versiones", eyebrow: "VERSIONES",
      lead: "Esta guía corresponde a la edición local de Onza. Las notas históricas conservan los nombres de versiones anteriores.",
      snippet_title: "Identifica el compilador instalado",
      callout: "Comprueba las opciones con onza help. Las cifras de versiones anteriores describen ejemplos concretos.",
      highlights: [
        "Para proyectos nuevos usa archivos .oz y onza.json. Los proyectos .ae y .toco se pueden abrir sin renombrarlos.",
        "Ejecuta onza bench en tu proyecto para medir tu propia compilación."
      ])
    "packages" => s.with(
      title: "Paquetes y migraciones", eyebrow: "REUTILIZACIÓN",
      lead: "Crea una biblioteca y agrégala a una aplicación vecina. Revisa sus permisos y genera el esquema SQL de la app.",
      snippet_title: "Ejecuta en una carpeta vacía",
      callout: "La biblioteca exporta slugify y clamp desde src/lib.oz. Añade import \"utils\" en app.oz para usar ambas funciones.",
      highlights: [
        "El kit incluye scripts/registro.mjs para firmar y descargar versiones exactas con una clave pública de confianza.",
        "Usa onza pkg pack desde la biblioteca para crear un archivo distribuible.",
        "Revisa onza.json y onza.lock. Ejecuta onza install para restaurar dependencias.",
        "E0309 indica el uso de una capacidad fuera de los permisos declarados.",
        "onza migrate genera SQL. Revisa el plan antes de aplicarlo a una base de datos."
      ])
    "playground" => s.with(
      title: "Prueba el compilador", eyebrow: "LABORATORIO",
      lead: "Elige un ejemplo o pega tu propio código. Usa Check para revisarlo y Context para inspeccionar sus símbolos.",
      snippet_title: "chat.oz · Mensajes y actualizaciones optimistas",
      callout: "En el portal local usa onza dev desde la carpeta de documentación. La versión estática permite leer y copiar los ejemplos.",
      highlights: [
        "El editor acepta un archivo a la vez. Guarda un proyecto local si necesitas importar otros módulos.",
        "Check analiza el ejemplo sin ejecutar la aplicación. OpenAPI produce el contrato de sus servicios.",
        "No pegues datos privados ni credenciales en los ejemplos.",
        "Para ejecutar pruebas, guarda el código como demo.oz y ejecuta onza test demo.oz."
      ])
    "middleware" => s.with(
      title: "Middleware y módulos", eyebrow: "PIPELINE HTTP Y CARPETAS",
      lead: "Divide proyectos grandes en carpetas models/, middleware/, services/ y views/ y compone filtros declarativos @before, @after, @middleware, @use y @on_error.",
      snippet_title: "middleware.oz · @before, @after, @middleware, @use, @on_error y http.ctx",
      callout: "Importa carpetas enteras sin escribir la extensión (import \"./middleware\" as mw). Consulta la guía completa en guides/10-middleware-and-modules.md.",
      highlights: [
        "Las carpetas con index.oz, mod.oz o lib.oz se importan directamente por ruta.",
        "@before, @after, @middleware y @use(...) eliminan errores de next() en cadenas HTTP.",
        "Contexto por petición con http.set_ctx / http.ctx, encabezados y cookies HttpOnly.",
        "Funciona igual en Servidor Node/Bun, Edge Workers y binario nativo C11 (--target c)."
      ])
    "mobile" => s.with(
      title: "Apps móviles (iOS y Android)", eyebrow: "REACT NATIVE Y EXPO SDK 52",
      lead: "Compila los mismos modelos, servicios y vistas .oz en una app Expo SDK 52 tipada para iOS y Android con hápticos, cámara, GPS, biometría y cargas de archivos.",
      snippet_title: "mobile.oz · Modelos compartidos, Tabs, device.haptics y Expo SDK 52",
      callout: "Ejecuta onza new mobile tracker y onza build --target mobile, luego entra en dist/mobile y corre npm install && npm run typecheck && npm start.",
      highlights: [
        "Genera un proyecto Expo SDK 52 listo para iOS Simulator, Android Emulator y Expo Go.",
        "Capacidades móviles verificadas al compilar: device.haptics, camera, gps, biometrics y push.",
        "Comparte modelos, validaciones y API tipada entre Web, Móvil y Servidor.",
        "Configura EXPO_PUBLIC_ONZA_API_URL para probar en teléfonos físicos."
      ])
    "native" => s.with(
      title: "Nativo C11, WASM y Multi-DB", eyebrow: "RENDIMIENTO Y DESPLIEGUE",
      lead: "Compila un mismo archivo .oz a binario nativo C11 (6.9 ms de arranque, 35k–308k req/s), WebSockets RFC 6455, @cron, ai.*, código máquina sin toolchain (--target bin), WebAssembly (--target wasm) o PostgreSQL, MariaDB y MongoDB.",
      snippet_title: "native_api.oz · SQL tipado, @cache, @timestamps y contratos Multi-DB",
      callout: "Compila a un solo binario nativo con onza build app.oz --target c --minify o genera un contenedor Alpine de ~10 MB con onza deploy app.oz --native.",
      highlights: [
        "Nativo C11 (--target c): kqueue/epoll + SO_REUSEPORT, SQLite WAL sin locks, @cache en 64 shards, WebSockets RFC 6455 (on_channel/realtime.*), @cron y ai.*.",
        "Binario directo (--target bin): Mach-O ARM64 / ELF64 / PE32+ sin clang ni rustc (~16 KB).",
        "Multi-base de datos: SQLite WAL, PostgreSQL con pool, MariaDB/MySQL 8+ y MongoDB.",
        "Observabilidad incluida: /_onza/health?deep=1, /_onza/metrics, /_onza/ws/stats, X-Request-Id y ONZA_LOG=json."
      ])
    "traits" => s.with(
      title: "Traits, impl y polimorfismo", eyebrow: "ABSTRACCIONES SIN COSTE",
      lead: "Adjunta métodos a modelos y enums con impl, define contratos reutilizables con trait (incluyendo métodos por defecto) y restringe funciones genéricas con <T: TraitA + TraitB> con monomorfización estática en JS y C11 nativo.",
      snippet_title: "traits.oz · trait con métodos por defecto, impl Trait for Type y bounds múltiples",
      callout: "Los traits se especializan al compilar sin sobrecoste en ejecución en JS, WASM, Rust, Zig y C11 nativo (consulta guides/13-traits-and-abstractions.md).",
      highlights: [
        "Declara firmas requeridas y cuerpos por defecto dentro de trait Nombre \{ ... \}.",
        "Implementa traits en modelos y enums con impl Trait for Tipo (verificación estática E0152-E0155).",
        "Restringe funciones genéricas con <T: Trait> o <T: A + B>, incluso entre módulos importados.",
        "Soporte completo en LSP: hover, esquema, ir a definición, referencias, renombrado y autocompletado."
      ])
    "ecosystem" => s.with(
      title: "Paquetes, registro y comunidad", eyebrow: "ECOSISTEMA AUDITADO",
      lead: "Sin scripts postinstall, permisos de capacidades verificados al compilar (E0309), registros locales y HTTP/HTTPS con SHA-256, 6 paquetes oficiales onza-* y un registro completo escrito en .oz.",
      snippet_title: "registry_pkg.oz · Biblioteca pura auditada con pruebas",
      callout: "Busca paquetes con onza pkg search --registry packages, revisa permisos con onza pkg info onza-money e instala desde HTTP/HTTPS con verificación SHA-256 automática (guides/14-packages-and-registry.md).",
      highlights: [
        "6 paquetes oficiales en packages/: onza-validate, onza-money, onza-datetime, onza-http, onza-auth (puros []) y onza-ui ([ui]).",
        "Los registros HTTP/HTTPS verifican el resumen SHA-256 antes de descomprimir en caché.",
        "Registro web y API autohospedable (apps/onza-registry/app.oz) compilable a un solo binario C11.",
        "Listo para comunidad: CONTRIBUTING.md, SECURITY.md, ROADMAP.md, fórmula Homebrew y extensión VS Code v1.8.0."
      ])
    _ => s
  }
}
