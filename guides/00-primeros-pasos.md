# Tu primera app en Smoke

Vas a crear una app de notas, guardar una nota y modificar la pantalla. Al final podrás crear una API independiente con rutas para productos.

## Prepara la terminal

Instala el compilador. Es un solo archivo, `smoke`, en `~/.local/bin`.

```sh
curl -fsSL https://raw.githubusercontent.com/bujosa/smoke/main/install.sh | bash
```

Si tu terminal no lo encuentra, añade esa carpeta al PATH. También puedes clonar [`bujosa/smoke`](https://github.com/bujosa/smoke) y ejecutar `cargo install --path . --bin smoke` en su carpeta.

Para el servidor y las pruebas usa [Bun](https://bun.sh/docs/runtime/sqlite) o [Node.js con SQLite](https://nodejs.org/api/sqlite.html). Si usas Node 22, elige 22.13 o posterior. Comprueba el entorno con `smoke doctor`.

## Hello, world!

Guarda una línea en `hola.smoke` y ejecuta `smoke run hola.smoke` desde esa carpeta.

```smoke
print("Hello, world!")
```

La terminal muestra `Hello, world!` y vuelve al prompt. Para un ejemplo con una función y una prueba, ejecuta `smoke new console saludo --es`, entra en `saludo` y usa `smoke run`. `smoke verify` comprueba el programa, ejecuta la prueba y genera `dist/console/main.mjs`.

## Tu primer endpoint HTTP

Un endpoint es una combinación de método y ruta. Al abrir `/hello` en el navegador, este envía una petición `GET`. El servidor ejecuta una función y devuelve el saludo como texto JSON. Solo necesitas el compilador y Node.js o Bun.

### La forma rápida

Con `smoke` en el PATH y desde una carpeta de trabajo, ejecuta

```sh
smoke new endpoint saludo --es
cd saludo
smoke test
smoke dev
```

El primer comando crea `saludo`. Entra en esa carpeta y verás el código en `app.smoke` y la configuración en `smoke.json`. La prueba llama a la función y el último comando inicia el servidor. Abre [el saludo](http://localhost:3000/hello) o ejecuta `curl -i http://localhost:3000/hello` en otra terminal. Recibirás `200 OK` y `"Hello, world!"`.

Con la plantilla lista, puedes ir directamente al paso 3 y editar `app.smoke`. Para construirlo a mano en una carpeta vacía, sigue los pasos desde el principio.

### 1. Crea el archivo

En una carpeta vacía, guarda este código en `hello.smoke`. También puedes usar la copia incluida en `examples/hello.smoke` desde la raíz del kit.

```smoke
service Saludos {
  @get "/hello"
  fn saludar() -> String {
    "Hello, world!"
  }
}

test "devuelve el saludo" {
  assert Saludos.saludar() == "Hello, world!"
}
```

| Parte | Qué hace |
|---|---|
| `service Saludos` | Agrupa las funciones del servidor. El nombre del servicio no se añade a la URL. |
| `@get "/hello"` | Conecta las peticiones GET a esa ruta con la función que aparece justo debajo. |
| `fn saludar()` | Declara la función. Los paréntesis vacíos indican que no necesita argumentos. |
| `-> String` | Indica que el resultado es texto. Smoke lo convierte a JSON al responder por HTTP. |
| `"Hello, world!"` | Es el resultado de la función. La última expresión se devuelve automáticamente. |
| `test` y `assert` | Llaman a la función y comprueban el saludo. El bloque de prueba es opcional y no crea una ruta adicional. |

### 2. Comprueba el código e inicia el servidor

Ejecuta estos comandos en la carpeta de `hello.smoke`. El primero comprueba la función. El segundo mantiene el servidor activo y recarga tus cambios al guardar.

```sh
smoke test hello.smoke
smoke dev hello.smoke
```

### 3. Llama al endpoint

Abre [http://localhost:3000/hello](http://localhost:3000/hello) o usa una segunda terminal. `curl` hace un GET por defecto. La opción `-i` incluye las cabeceras de la respuesta.

```sh
curl -i http://localhost:3000/hello
```

Entre las cabeceras verás el estado y el tipo de contenido. Después de una línea en blanco aparece el cuerpo.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

"Hello, world!"
```

`200 OK` confirma que la petición funcionó. Las comillas forman parte de la representación JSON de una cadena. Puedes inspeccionar la ruta en [la documentación automática](http://localhost:3000/_smoke/docs). Para guardar el contrato ejecuta `smoke openapi hello.smoke --out openapi.json`.

### 4. Personaliza el saludo

Reemplaza el contenido de `hello.smoke` (o `app.smoke` si usaste la plantilla) por este ejemplo. El nombre después de `:` en la ruta coincide con el argumento de la función.

```smoke
service Saludos {
  @get "/hello/:nombre"
  fn saludar(nombre: String) -> String {
    "Hola, {nombre}!"
  }
}

test "saludo con nombre" {
  assert Saludos.saludar("David") == "Hola, David!"
}
```

Guarda el archivo y abre [http://localhost:3000/hello/David](http://localhost:3000/hello/David). Verás `"Hola, David!"`. Ahora debes incluir el nombre en la URL.

- Si ves `404`, revisa que el archivo abierto y la ruta coincidan con la variante que estás probando.
- Si el puerto está ocupado, ejecuta `smoke dev hello.smoke --port 4000` y cambia el puerto de la URL a `4000`.
- Para apagar el servidor pulsa **Ctrl+C** en la primera terminal. Las dos rutas de ejemplo son públicas. Úsalas en local.

## Anima una aurora sobre el mar

Guarda este ejemplo en `mar.smoke`.

```smoke
view Norte() {
  render {
    Landscape(sky: "aurora", terrain: "fjord", wind: 42, alt: "Aurora sobre el mar")
  }
}

route "/" -> Norte
```

Ejecuta `smoke build mar.smoke --target html --minify`. Abre `dist/html/index.html` directamente en el navegador. Prueba `wind: 8` para calmar el mar o `sky: "dawn"` para ver el amanecer. El kit incluye la escena con controles en `Norte.html` y su código en `examples/norte/app.smoke`.

## Programa el movimiento

Usa `smoke new animation luna --es`, entra en `luna` y ejecuta `smoke verify`. Abre `dist/html/index.html`. En `app.smoke` cambia `duration` a 4000 para que la luna complete el recorrido en cuatro segundos.

Este ejemplo mueve un círculo desde la izquierda. El cuerpo de `Canvas` recibe `progress`, `seconds` y `frame_ms`.

```smoke
view Viaje() {
  render {
    Canvas(duration: 4000, alt: "Un punto atraviesa el cielo") {
      Circle(x: 40 + 880 * progress, y: 270, radius: 24)
    }
  }
}
route "/" -> Viaje
```

Para grabar un dibujo local de confianza instala Node y FFmpeg con libx264. En la carpeta del proyecto ejecuta `npm install --prefix target/render --no-save @napi-rs/canvas@0.1.100` y luego `smoke video --out luna.mp4`. La grabación usa el estado inicial del lienzo y omite los botones. El nombre de salida debe estar libre.

## Guarda tu primera nota

En una carpeta de trabajo que aún no tenga un proyecto llamado `notas`, ejecuta

```sh
smoke new notas --es
cd notas
smoke dev
```

Abre [localhost:3000](http://localhost:3000). Escribe un título y guarda una nota. Si el puerto está ocupado, inicia el servidor con `smoke dev --port 4000` y abre [localhost:4000](http://localhost:4000).

Cambia `Heading("notas")` por `Heading("Mis notas")` en `src/views.smoke` y guarda. Comprueba que el título cambió. Para detener el servidor pulsa **Ctrl+C**.

| Si quieres modificar… | Abre |
|---|---|
| Las rutas o las importaciones | `app.smoke` |
| Los campos de una nota | `src/models.smoke` |
| Las operaciones de lectura y escritura | `src/services.smoke` |
| Los botones, el formulario y la lista | `src/views.smoke` |
| El archivo de entrada o el destino de compilación | `smoke.json` |

Ejecuta `smoke verify --minify`. Deberías ver una prueba aprobada y tres carpetas dentro de `dist`. El servidor está en `server`, la web en `web` y el proyecto de Expo en `mobile`. Para probar la app móvil, entra en `dist/mobile`, ejecuta `npm install`, `npm run typecheck` y luego `npm start`. Consulta [cómo abrir el proyecto en un dispositivo](https://docs.expo.dev/get-started/start-developing/).

## Comprueba que la web y el móvil comparten las notas

Deja `smoke dev` en marcha en la carpeta `notas`. En otra terminal inicia Expo desde `dist/mobile` con los pasos anteriores. Usa Expo Go para SDK 52. En desarrollo, el simulador de iOS usa `http://localhost:3000` y el emulador de Android, `http://10.0.2.2:3000`. Si cambias de puerto o usas un teléfono físico, define `EXPO_PUBLIC_SMOKE_API_URL` antes de `npm start` con una URL accesible desde el dispositivo y sin credenciales.

Empieza a escribir en el móvil y guarda otra nota desde la web. La lista debe cambiar sin borrar tu texto. La vista usa `on_live [Note]`. En móvil, sin `EventSource`, consulta el servidor cada cuatro segundos. Si pierdes la conexión, mantén esta pantalla abierta y revisa la lista antes de volver a guardar.

## Revisa los tipos antes de compilar

Ejecuta `smoke check` para detectar conversiones de decimales a enteros, elementos incompatibles en listas y mapas, y errores en las funciones que reciben eventos. `smoke verify` ejecuta además las pruebas y la compilación si la comprobación pasa. El modo se activa solo para el comando en curso.

Por ejemplo, `7 / 2` devuelve un `Float`. Usa `ceil(7 / 2)` si necesitas contar cuatro páginas de dos elementos para siete resultados.

## Prueba una función sin crear una app

Guarda el bloque en `cantidad.smoke` y ejecuta `smoke test cantidad.smoke` en la misma carpeta. Si cambias el resultado esperado de 6 a 5, verás el nombre de la prueba que falla.

```smoke
fn total(unidades: Int, precio: Int) -> Int {
  unidades * precio
}

test "dos unidades a tres" {
  assert total(2, 3) == 6
}
```

## Crea una API

Abre una carpeta de trabajo vacía. El comando con `--dry-run` muestra qué archivo se añadirá y cómo se importará. Revisa la propuesta antes de ejecutar el comando siguiente.

```sh
smoke new api tienda --es
cd tienda
smoke generate crud Product --dry-run
smoke generate crud Product
smoke verify --minify
smoke dev
```

Deberías ver cuatro pruebas aprobadas. Abre [la referencia HTTP](http://localhost:3000/_smoke/docs) y busca `/api/products`. Desde otra terminal, crea un producto y consulta la lista.

```sh
curl -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{"name":"Café"}'
curl http://localhost:3000/api/products
```

Busca **Café** en la respuesta. En `src/product.smoke` encontrarás el modelo, las rutas y sus pruebas. Las rutas del ejemplo son públicas. Define los permisos antes de compartir el servicio.

## Continúa por tu cuenta

- `smoke new --list --es` muestra las nueve plantillas. Para consultar opciones usa `smoke help new --es`.
- Instala el VSIX desde el menú Extensiones de VS Code o Cursor. Si el editor no encuentra el compilador, configura `smoke.binaryPath` con la ruta absoluta del ejecutable.
- Para [crear una API con un agente](05-ai-agent-protocol.md), configura el cliente para iniciar `smoke mcp` por stdio en una carpeta de confianza.
- Los archivos nuevos usan `.smoke`. También puedes abrir `.toco` y `.ae`. Elige la extensión explícita si dos módulos se llaman igual.

## Una lista con diseño propio

Guarda esta aplicación en `app.smoke` y ejecuta `smoke verify --minify`. Después, `smoke dev` abre el servidor de desarrollo. Añade una tarea con **Enter**, márcala y recarga la página para comprobar que se guardó. El CRUD de esta demo es público.

```smoke
theme Lago {
  background: "#F5F9F8"
  primary: "#076052"
  text: "#142E29"
  radius: 14
}

model Task {
  title: String
  done: Bool = false
}
api Task { crud }

page Home(theme: "Lago") {
  title "Mis tareas"
  input "Nueva tarea" -> Task.create
  for task in Task.all {
    checkbox task.done
    text task.title
  }
}
```

El tema se comparte entre web y Expo. Para añadir estilos exclusivos de la web, guarda `.tareas { max-width: 44rem; margin-inline: auto; }` en `tema.css`. Escribe `import "./tema.css"` al principio de la aplicación y cambia la primera línea de la página a `page Home(theme: "Lago", class: "tareas") {`.

## Verifica también la lógica

La lista original conserva su orden. El compilador comprueba que la función de filtro devuelve un booleano y que los argumentos de la transformación coinciden con el tipo de los elementos.

```smoke
fn par(n: Int) -> Bool { n % 2 == 0 }
fn doble<T: Number>(n: T) -> T { n * 2 }

test "filtra y ordena una copia" {
  let valores = [10, 3, 2]
  let transformar = doble
  let pares = valores.filter(par).map(transformar).sorted()
  assert [[1], [2]].flat().concat([3]) == [1, 2, 3]
  print(pares)
  assert pares == [4, 20]
  assert valores[0] == 10
}
```

Ejecuta `smoke test --json` para ver los mensajes de cada prueba en `results[].logs`. En una integración automática, usa `smoke verify --json` y comprueba el código de salida.
