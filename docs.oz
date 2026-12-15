// Onza portal, API and mobile reader. The local compiler bridge uses docs/playground.mjs.
// Compiles to:
//   - Reactive Web SPA (dist/web/ -> static copy at repo root)
//   - Backend REST API + OpenAPI 3.1 + /_aether/docs (dist/server/server.mjs)
//   - React Native / Expo Mobile Docs Reader (dist/mobile/App.tsx)

import "./docs/models"
import "./docs/content"
import "./docs/api"
import "./docs/spanish"

extern fn run_wasm_demo(kernel: String, arg: Int) -> String from "./docs/wasm_runner.mjs" uses [ui]

view SectionHighlights(items: List<String>) uses [ui] {
  render {
    Grid(columns: 2, gap: 12) {
      for item in items {
        Card(padding: 14, radius: "md") {
          Text("✦ {item}")
        }
      }
    }
  }
}

fn moon_height(t: Float) -> Float {
  244 - 184 * 4 * t * (1 - t)
}

view MoonLesson(spanish: Bool) uses [ui] {
  state paused: Bool = false
  fn toggle() uses [ui] { paused = !paused }
  render {
    Column(gap: 12) {
      Canvas(width: 800, height: 320, duration: 6000, fps: 30, paused: paused,
        alt: if spanish { "Una luna sobre las montañas" } else { "A moon above the mountains" }) {
        Shader(field: v + 0.8 * progress * (1 - progress),
          color: "#081238", accent: "#179BAD")
        for i in 0..60 {
          Circle(x: (i * 197) % 800, y: (i * i * 113) % 220, radius: 1, fill: "#AFDEFF")
        }
        Circle(x: 400, y: moon_height(progress), radius: 54, fill: "#8BCBFF", opacity: 19)
        Circle(x: 400, y: moon_height(progress), radius: 36, fill: "#FFFCE3", end: "#B7FCFF")
        Shape(path: "M0 230L146 127L224 211L268 191L406 300L544 160L650 232L758 131L800 159V320H0Z", fill: "#346087", end: "#0E2040")
        Shape(path: "M0 204L140 269L205 225L331 273L425 291L540 246L586 255L692 200L800 252V320H0Z", fill: "#0D1C3A")
      }
      Button(label: if paused {
        if spanish { "Reanudar" } else { "Resume" }
      } else { if spanish { "Pausar" } else { "Pause" } }, on_click: toggle)
      Text(if spanish { "Cada fotograma recibe progress, seconds y frame_ms. Duplica duration para que la luna tarde el doble." } else { "Each frame receives progress, seconds and frame_ms. Double duration to slow the moon to half speed." })
      CodeBlock(title: "luna.oz", lang: "oz", code: r##"view Moon() {
  render {
    Canvas(width: 800, height: 320, duration: 6000) {
      Shader(field: v + 0.8 * progress * (1 - progress),
        color: "#081238", accent: "#179BAD")
      Circle(x: 400, y: 244 - 184 * 4 * progress * (1 - progress),
        radius: 36, fill: "#FFFCE3", end: "#B7FCFF")
    }
  }
}
route "/" -> Moon"##)
      CodeBlock(title: "Terminal", lang: "sh", code: if spanish { "onza new animation luna --es\ncd luna\nonza verify" } else { "onza new animation moon\ncd moon\nonza verify" })
      Text(if spanish { "Abre dist/html/index.html. El ejemplo examples/pulso.oz del kit añade gravedad y colisiones. Para grabar tu proyecto usa onza help video --es." } else { "Open dist/html/index.html. The kit example examples/pulso.oz adds gravity and collisions. See onza help video for recording." })
    }
  }
}

view NorthernLights(spanish: Bool) uses [ui] {
  state sky: String = "aurora"
  state stopped: Bool = false

  fn select_sky(name: String) uses [ui] { sky = name }
  fn toggle_sky() uses [ui] { stopped = !stopped }

  render {
    Column(gap: 12) {
      Landscape(sky: sky, terrain: "fjord", wind: 42, paused: stopped,
        alt: if spanish { "Cielo sobre un fiordo nevado" } else { "Sky over a snowy fjord" })
      Row(gap: 10, align: "center") {
        Tabs(items: ["aurora", "night", "dawn"], active: sky, on_change: select_sky)
        Button(label: if stopped {
          if spanish { "Reanudar" } else { "Resume" }
        } else {
          if spanish { "Pausar" } else { "Pause" }
        }, on_click: toggle_sky)
      }
      CodeBlock(title: "Landscape", lang: "oz", code: "Landscape(sky: \"{sky}\", terrain: \"fjord\", wind: 42, paused: {stopped})")
      Text(if spanish { "Prueba wind: 8 para calmar el mar. Con time: 8000 puedes fijar el fotograma de los ocho segundos." } else { "Try wind: 8 for calmer water. Add time: 8000 to freeze the scene at eight seconds." }, muted: true)
    }
  }
}

view StarterGuide(spanish: Bool) uses [ui] {
  render {
    Column(gap: 12) {
      Text(if spanish { "Elige un comando y cambia demo por el nombre de tu carpeta. Con un solo nombre, onza new demo crea la app completa de notas." } else { "Choose one command and replace demo with your folder name. With a single name, onza new demo creates the full notes app." })
      Table(
        columns: if spanish { ["Proyecto", "Comando", "Primer archivo"] } else { ["Project", "Command", "First file to edit"] },
        rows: starter_commands(spanish).map((c) => [c.summary, c.example, c.cmd])
      )
      Text(if spanish { "Usa --dry-run para ver los archivos antes de crear el proyecto." } else { "Use --dry-run to preview the files before creating a project." })
      CodeBlock(code: if spanish { "onza new --list --es\nonza new api tienda --dry-run" } else { "onza new --list\nonza new api catalog --dry-run" }, lang: "sh", title: "Terminal")
      Text(if spanish { "Entra en la carpeta y usa onza run para la consola u onza dev para la web. Compila con onza build. Para bibliotecas usa onza pkg pack. La plantilla worker guarda las tareas en un archivo de SQLite." } else { "In the new folder, use onza run for console programs or onza dev for the web. Compile with onza build. Use onza pkg pack for libraries. The worker starter keeps jobs in a local SQLite file." }, muted: true)
    }
  }
}

view BenchmarkPanel(spanish: Bool) uses [ui] {
  render {
    Card(padding: 20, radius: "lg") {
      Column(gap: 14) {
        Row(justify: "between", align: "center") {
          Column(gap: 2) {
            Subheading(if spanish { "Resultados históricos de apps/shop.ae" } else { "Historical results for apps/shop.ae" })
            Text(if spanish { "Estas cifras corresponden a versiones anteriores. Usa onza bench para medir la compilación de tu proyecto." } else { "These figures describe an earlier build. Run onza bench in your own project for current timings." }, muted: true)
          }
          Badge("v0.8.1 + v0.9.1", tone: "success")
        }
        for b in all_benchmarks() {
          ProgressBar(
            value: b.savings_pct,
            max: 100,
            label: "{b.asset}  ({b.before_label} -> {b.after_label} · {b.wire_label})"
          )
        }
      }
    }
  }
}

view DocsPortal() uses [ui, net] {
  state menu_open: Bool = false
  state spanish: Bool = false
  state active_slug: String = "overview"
  state search_query: String = ""
  state ui_cat: String = "Display (20)"
  state err_filter: String = ""
  state spec_copies: Int = 0
  state play_mode: String = "Check"
  state play_code: String = playground_preset("Task REST")
  state play_output: String = ""
  state play_running: Bool = false
  state wasm_kernel: String = "dotF64"
  state wasm_output: String = ""

  derived sections = if spanish { all_sections().map((s) => section_es(s)) } else { all_sections() }
  derived search_hits = search_in(sections, search_query, spanish)
  derived current = sections.find((s) => s.slug == active_slug).unwrap_or(sections[0])
  derived cur_idx = section_index(active_slug)
  derived filtered_errs = filter_errors(err_filter)

  fn go(slug: String) uses [ui] {
    menu_open = false
    active_slug = slug
    search_query = ""
    ui.focus("section-title")
  }

  fn go_prev() uses [ui] {
    let idx = section_index(active_slug)
    if idx > 0 {
      go(all_sections()[idx - 1].slug)
    }
  }

  fn go_next() uses [ui] {
    let all = all_sections()
    let idx = section_index(active_slug)
    if idx + 1 < all.len() {
      go(all[idx + 1].slug)
    }
  }

  fn copy_ai_spec() uses [ui] {
    ui.copy(ai_spec())
    spec_copies += 1
    ui.toast(if spanish { "Referencia para agentes copiada" } else { "Copied the agent reference" })
    ui.celebrate()
  }

  fn clear_search() uses [ui] {
    search_query = ""
  }

  fn set_ui_cat(tab: String) uses [ui] {
    ui_cat = tab
  }

  fn set_play_mode(tab: String) uses [ui] {
    play_mode = tab
  }

  fn set_wasm_kernel(tab: String) uses [ui] {
    wasm_kernel = tab
  }

  fn run_wasm_live() uses [ui] {
    let arg = if wasm_kernel == "fib" { 34 } else if wasm_kernel == "sum_mod" { 5000000 } else { 500000 }
    wasm_output = run_wasm_demo(wasm_kernel, arg)
    ui.toast(if spanish { "WebAssembly ejecutado en el navegador" } else { "Executed real Onza WASM in browser!" })
  }

  fn load_preset(name: String) uses [ui] {
    play_code = playground_preset(name)
    ui.toast(if spanish { "Ejemplo cargado · {name}" } else { "Loaded preset: {name}" })
  }

  fn run_play() uses [ui, net] {
    play_running = true
    let mode_lc = play_mode.to_lower()
    match DocsApi.playground(mode_lc, play_code) {
      Ok(res_text) => {
        play_output = res_text
        ui.toast(if spanish { "Finalizó onza {mode_lc}" } else { "onza {mode_lc} finished!" })
      }
      Err(err_msg) => {
        play_output = if spanish { "Ejecuta onza dev en la carpeta del portal y abre la dirección local.\n{err_msg}" } else { "Run onza dev in the portal folder and open its local URL.\n{err_msg}" }
        ui.toast(if spanish { "Comprueba el servidor local" } else { "Run local server for live playground" })
      }
    }
    play_running = false
  }

  render {
    Page(title: "Onza · Docs & Playground", theme: "docs") {
      Split(gap: 28) {
        // Sticky Left Navigation Sidebar
        Card(variant: "sidebar", padding: 18) {
          Column(gap: 14) {
            Row(justify: "between", align: "center") {
              Row(gap: 8, align: "center") {
                Avatar(name: "O", src: onza_icon(), size: "md", tone: "neutral")
                Column(gap: 0) {
                  Text("Onza")
                  Subheading(if spanish { "Documentación · .oz" } else { "Documentation · .oz" })
                }
              }
              Column(hide_on: "desktop") {
                Button(label: if menu_open { if spanish { "Cerrar" } else { "Close" } } else { if spanish { "Menú" } else { "Menu" } }, variant: "secondary", size: "sm", on_click: () => { menu_open = !menu_open })
              }
            }

            Input(
              value: bind search_query,
              kind: "search",
              placeholder: if spanish { "Buscar en la guía" } else { "Search docs" },
              label: if spanish { "Buscar en la documentación de Onza" } else { "Search Onza documentation" },
              control_id: "docs-search",
              on_cancel: clear_search
            )

            Column(gap: 12, hide_on: if menu_open { "none" } else { "mobile" }) {
              Divider()

              Column(gap: 4) {
                for sec in sections {
                  Button(
                    label: "{sec.num}  {sec.title}",
                    variant: "nav",
                    active: active_slug == sec.slug && search_query.trim().is_empty(),
                    on_click: () => { go(sec.slug) },
                    key: sec.slug
                  )
                }
              }

              Divider()

              Column(gap: 8) {
                Button(
                  label: if spanish { "Copiar guía para IA" } else { "Copy agent reference" },
                  variant: "primary",
                  on_click: copy_ai_spec
                )
                Row(gap: 8) {
                  Button(label: if spanish { "Guía MCP" } else { "MCP guide" }, variant: "secondary", size: "sm", on_click: () => { go("agents") })
                  Button(label: if spanish { "Comandos" } else { "Commands" }, variant: "secondary", size: "sm", on_click: () => { go("cli") })
                }
                if spec_copies > 0 {
                  Subheading(if spanish { "Copias en esta sesión · {spec_copies}" } else { "Spec copied {spec_copies}x this session" })
                }
              }
            }
          }
        }

        // Main Documentation Canvas
        Column(gap: 20) {
          if !search_query.trim().is_empty() {
            Card(padding: 18, radius: "lg", tone: "accent") {
              Column(gap: 12) {
                Row(justify: "between", align: "center") {
                  Subheading(if spanish { "Resultados para «{search_query}» ({search_hits.len()})" } else { "Results for \"{search_query}\" ({search_hits.len()})" })
                  Button(label: if spanish { "Limpiar" } else { "Clear" }, variant: "ghost", size: "sm", on_click: clear_search)
                }
                if search_hits.is_empty() {
                  EmptyState(
                    title: if spanish { "Sin resultados" } else { "No matching sections" },
                    subtitle: if spanish { "Prueba con permisos, openapi, @ref, CodeBlock, onza_context, E0301 o SQLite." } else { "Try openapi, @ref, @cache, CodeBlock, onza_context, E0301 or SQLite." }
                  )
                } else {
                  Grid(columns: 2, gap: 10) {
                    for hit in search_hits {
                      Card(padding: 14, radius: "md", key: hit.id) {
                        Column(gap: 8) {
                          Row(justify: "between", align: "center") {
                            Badge("{hit.num} · {hit.title}", tone: "accent")
                            Button(label: if spanish { "Abrir →" } else { "Open ->" }, variant: "secondary", size: "sm", on_click: () => { go(hit.slug) })
                          }
                          Text(hit.lead, muted: true)
                        }
                      }
                    }
                  }
                }
              }
            }
          }

          Column(gap: 8) {
            Row(justify: "between", align: "center") {
              Badge(current.eyebrow, tone: "success")
              Button(label: if spanish { "English" } else { "Español" }, variant: "secondary", size: "sm", on_click: () => { spanish = !spanish })
            }
            Heading(current.title, control_id: "section-title")
            Subheading(current.lead)
          }

          if active_slug == "playground" {
            Card(padding: 20, radius: "lg", tone: "accent") {
              Column(gap: 14) {
                Row(justify: "between", align: "center") {
                  Column(gap: 2) {
                    Subheading(if spanish { "WebAssembly en vivo (--target wasm · 375 B)" } else { "Live Browser WebAssembly (--target wasm · 375 B)" })
                    Text(if spanish { "Ejecuta un binario WebAssembly 1.0 compilado directamente por Onza en tu navegador (sin servidor) y compáralo con JavaScript." } else { "Execute a real WebAssembly 1.0 binary compiled directly by Onza right inside your browser (zero server required) and benchmark it live against JavaScript." }, muted: true)
                  }
                  Tabs(
                    items: ["dotF64", "sum_mod", "fib"],
                    active: wasm_kernel,
                    on_change: set_wasm_kernel
                  )
                }
                Row(justify: "between", align: "center") {
                  Button(
                    label: if spanish { "Ejecutar WASM ({wasm_kernel})" } else { "Run Real WASM ({wasm_kernel})" },
                    variant: "primary",
                    on_click: run_wasm_live
                  )
                  Badge("375 bytes .wasm · 0 deps · Browser Native", tone: "success")
                }
                CodeBlock(
                  title: if spanish { "Resultado en vivo (--target wasm vs JS)" } else { "Live Browser Benchmark (--target wasm vs JS)" },
                  lang: "sh",
                  code: if wasm_output.is_empty() {
                    if spanish { "// Pulsa 'Ejecutar WASM' para correr código Onza compilado a WebAssembly 1.0 aquí mismo." } else { "// Click 'Run Real WASM' to execute Onza-compiled WebAssembly 1.0 right in your browser." }
                  } else { wasm_output }
                )
              }
            }

            Card(padding: 20, radius: "lg") {
              Column(gap: 14) {
                Row(justify: "between", align: "center") {
                  Column(gap: 2) {
                    Subheading(if spanish { "Prueba el compilador" } else { "Try the compiler" })
                    Text(if spanish { "Edita el ejemplo, elige un comando y ejecútalo en el servidor local. En la versión estática puedes leer y copiar el código." } else { "Edit the sample, choose a command and run it on the local docs server. Static hosting supports reading the samples only." }, muted: true)
                  }
                  Tabs(
                    items: ["Check", "Context", "Migrate", "OpenAPI", "Bench"],
                    active: play_mode,
                    on_change: set_play_mode
                  )
                }
                Row(gap: 8, align: "center") {
                  Subheading(if spanish { "Ejemplos" } else { "Samples" })
                  Button(label: "Task REST", variant: "secondary", size: "sm", on_click: () => { load_preset("Task REST") })
                  Button(label: "AI Extract", variant: "secondary", size: "sm", on_click: () => { load_preset("AI Extract") })
                  Button(label: "WebSocket Chat", variant: "secondary", size: "sm", on_click: () => { load_preset("WebSocket Chat") })
                  Button(label: "FK + Optimistic", variant: "secondary", size: "sm", on_click: () => { load_preset("FK + Optimistic") })
                }
                Textarea(
                  value: bind play_code,
                  rows: 12,
                  max_length: 16000,
                  placeholder: if spanish { "Escribe código Onza (.oz)…" } else { "Write Onza (.oz) code here..." },
                  label: if spanish { "Editor de Onza" } else { "Onza playground editor" }
                )
                Row(justify: "between", align: "center") {
                  Button(
                    label: if spanish { "Ejecutar onza {play_mode.to_lower()}" } else { "Run onza {play_mode.to_lower()}" },
                    variant: "primary",
                    disabled: play_running,
                    on_click: run_play
                  )
                  if play_running {
                    Spinner(label: if spanish { "Ejecutando el compilador…" } else { "Running Rust compiler..." }, size: "sm")
                  } else {
                    Badge("Local · 16 KB · 3 s", tone: "accent")
                  }
                }
                CodeBlock(
                  title: if spanish { "Resultado de onza {play_mode.to_lower()}" } else { "Compiler Output (onza {play_mode.to_lower()})" },
                  lang: "sh",
                  code: if play_output.is_empty() { if spanish { "// Elige un ejemplo y ejecuta el compilador local." } else { "// Choose a sample and run the local compiler." } } else { play_output }
                )
              }
            }
          }

          if active_slug == "overview" {
            Accordion(title: if spanish { "¿Cómo instalo Onza?" } else { "How do I install Onza?" }) {
              Text(current.callout)
              Text(if spanish { "Desde el código fuente del compilador, con Rust y Cargo instalados, ejecuta estos comandos." } else { "From the compiler source folder, with Rust and Cargo installed, run these commands." })
              CodeBlock(code: "cargo install --path . --bin onza\nonza doctor", lang: "sh", title: "Terminal")
              Text(if spanish { "Si usas el ZIP, abre la carpeta descomprimida y ejecuta export PATH=\"$PWD/bin:$PATH\" en la terminal." } else { "From the unpacked ZIP folder, run export PATH=\"$PWD/bin:$PATH\" in your terminal." }, muted: true)
            }
          } else {
            Banner(current.callout, tone: "info")
          }

          // Native Syntax-Highlighted CodeBlock with 1-Click Copy!
          CodeBlock(
            title: current.snippet_title,
            lang: current.snippet_lang,
            code: current.snippet_code
          )

          if active_slug == "overview" {
            Accordion(title: if spanish { "Archivos .oz e importaciones" } else { "Files and imports" }) {
              Text(if spanish { "Abre app.oz en la raíz. El manifiesto onza.json indica el archivo de entrada y el destino de compilación. El ejemplo importa los módulos de src sin escribir la extensión." } else { "Open app.oz at the root. The manifest onza.json records the entry file and the target. These imports refer to .oz files under src." })
              CodeBlock(code: r#"import "./src/models"
import "./src/services"
import "./src/views""#, lang: "oz", title: "app.oz")
              Text(if spanish { "Al importar sin extensión, se busca primero la extensión del archivo actual. En proyectos mixtos usa la extensión explícita si dos archivos comparten nombre." } else { "The importing file’s extension is tried first. Use an explicit extension to distinguish modules with the same name." })
            }
            Accordion(title: if spanish { "VS Code y Cursor" } else { "VS Code and Cursor" }) {
              Text(if spanish { "Instala el VSIX desde el menú Extensiones. Si hace falta, configura onza.binaryPath con la ruta absoluta del compilador y recarga la ventana. Abre el proyecto en una carpeta de confianza." } else { "Install the VSIX from Extensions. If needed, set onza.binaryPath to the absolute compiler path and reload the editor. Open a trusted project folder." })
              Text("Onza: New Project · Onza: Generate Module · Onza: Verify Project", muted: true)
            }
            Accordion(title: if spanish { "Otras plantillas para API, web, móvil y más" } else { "More starters for API, web, mobile and other projects" }) {
              StarterGuide(spanish: spanish)
            }
            Column(gap: 10) {
              Subheading(if spanish { "2. Prueba un cambio" } else { "2. Make a change" })
              for step in current.highlights {
                Text(step)
              }
            }
            Column(gap: 10) {
              Subheading(if spanish { "3. Verifica tu app" } else { "3. Check your app" })
              Text(if spanish { "Detén el servidor con Ctrl+C y ejecuta estos comandos en la misma carpeta." } else { "Stop the server with Ctrl+C and run these commands in the same folder." })
              CodeBlock(code: "onza verify --minify", lang: "sh", title: "Terminal")
              Text(if spanish { "Verás los resultados de las pruebas y los archivos compilados en dist/." } else { "Look for the test results in your terminal and the compiled files in dist/." }, muted: true)
            }
            Row(gap: 10) {
              Button(label: if spanish { "Ver comandos" } else { "Explore commands" }, variant: "primary", on_click: () => { go("cli") })
              Button(label: if spanish { "Abrir playground" } else { "Open playground" }, variant: "secondary", on_click: () => { go("playground") })
            }
          } else {
            SectionHighlights(items: current.highlights)
          }

          if active_slug == "store" {
            Subheading(if spanish { "4. Añade un producto en otra terminal" } else { "4. Create a product in another terminal" })
            CodeBlock(title: "HTTP", lang: "sh", code: r#"curl -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{"name":"Café"}'
curl http://localhost:3000/api/products"#)
            Text(if spanish { "Busca Café en la lista. Para detener el servidor, vuelve a la primera terminal y pulsa Ctrl+C." } else { "Look for Café in the list. Return to the first terminal and press Ctrl+C to stop the server." })
          }

          if active_slug == "api" {
            Column(gap: 10) {
              Subheading(if spanish { "Procesa tareas en segundo plano" } else { "Run a background worker" })
              Text(if spanish { "Guarda un artículo y procesa su título en segundo plano. Crea la plantilla y deja el servidor en ejecución." } else { "Save an article and process its title in the background. Create the starter and leave the server running." })
              CodeBlock(title: "Terminal 1", lang: "sh", code: if spanish { "onza new worker articulos --es\ncd articulos\nonza dev" } else { "onza new worker articles\ncd articles\nonza dev" })
              CodeBlock(title: "Terminal 2", lang: "sh", code: r#"curl -X POST http://localhost:3000/api/articles -H 'Content-Type: application/json' -d '{"title":"Hello World"}'
curl http://localhost:3000/_onza/queues"#)
              Text(if spanish { "Consulta GET /api/articles/:id con el ID devuelto. El slug pasará a hello-world. La cola conserva los trabajos al reiniciar si storage indica sqlite y reutilizas el mismo archivo." } else { "Use the returned ID in GET /api/articles/:id. The slug changes to hello-world. If storage is sqlite, jobs survive restarts with the same database file." })
              Text(if spanish { "Una tarea puede llegar dos veces. Comprueba primero si el artículo ya tiene slug. @retries 2 permite dos intentos en total. Usa queue.retry(id) con el ID de una tarea agotada para reactivarla." } else { "Delivery can repeat. Check for a slug before saving. @retries 2 allows two attempts in total. Use queue.retry(id) with the ID of a dead job to replay it." }, muted: true)
            }
          }

          // Interactive Section-Specific Panels
          if active_slug == "ui" {
            Card(padding: 18, radius: "lg") {
              Column(gap: 14) {
                Row(justify: "between", align: "center") {
                  Subheading(if spanish { "46 componentes para web y móvil" } else { "46 components for web and mobile" })
                  Tabs(
                    items: ["Layout (8)", "Display (20)", "Controls (7)", "Motion (5)", "Canvas (6)"],
                    active: ui_cat,
                    on_change: set_ui_cat
                  )
                }
                if ui_cat == "Canvas (6)" {
                  MoonLesson(spanish: spanish)
                }
                if ui_cat == "Motion (5)" {
                  NorthernLights(spanish: spanish)
                }
                Table(
                  columns: if spanish { ["Componente", "Propiedades", "Comportamiento por plataforma"] } else { ["Primitive(s)", "Key Props", "Cross-Platform Behavior"] },
                  rows: ui_catalog_rows(ui_cat)
                )
              }
            }
          }

          if active_slug == "agents" {
            Column(gap: 10) {
              Subheading(if spanish { "Crea una API desde tu agente" } else { "Create an API from your agent" })
              Text(if spanish { "Configura tu cliente para iniciar onza mcp por stdio en la carpeta de trabajo. Revisa el plan antes de crear cada archivo. Añade es con valor true a onza_plan y onza_new para recibir la guía del proyecto en español." } else { "Configure your client to launch onza mcp over stdio in your workspace. Inspect each plan before applying it. Set es to true on onza_plan and onza_new for Spanish starter guides." })
              Text(if spanish { "El archivo llms.txt de la carpeta del portal contiene la referencia para modelos. En la terminal puedes consultarla con onza spec." } else { "Find the agent reference in llms.txt in the portal folder, or run onza spec." }, muted: true)
              CodeBlock(title: "MCP", lang: "json", code: r##"[
  { "name": "onza_plan", "arguments": { "template": "api", "name": "shop" } },
  { "name": "onza_new", "arguments": { "template": "api", "name": "shop" } },
  { "name": "onza_plan", "arguments": { "dir": "shop", "kind": "crud", "name": "Product" } },
  { "name": "onza_generate", "arguments": { "dir": "shop", "kind": "crud", "name": "Product" } },
  { "name": "onza_verify", "arguments": { "dir": "shop", "minify": true } }
]"##)
              Text(if spanish { "Usa cada objeto como parámetros de una llamada tools/call. Verás cuatro pruebas aprobadas y el servidor en shop/dist/server." } else { "Send each object as the params of one tools/call request. Expect four tests and a server in shop/dist/server." }, muted: true)
            }
            Card(padding: 18, radius: "lg") {
              Column(gap: 14) {
                Subheading(if spanish { "Herramientas MCP" } else { "MCP tools" })
                Table(
                  columns: if spanish { ["Herramienta", "Función"] } else { ["Tool", "Purpose"] },
                  rows: all_mcp_tools().map((t) => [t.name, t.summary])
                )
              }
            }
          }

          if active_slug == "cli" {
            Accordion(title: if spanish { "Agrega productos a una API" } else { "Add products to an API" }) {
              CodeBlock(title: "Terminal", lang: "sh", code: "onza new api shop\ncd shop\nonza generate crud Product --dry-run\nonza generate crud Product\nonza verify --minify")
              Text(if spanish { "Abre src/product.oz y revisa las rutas públicas antes de compartir el servidor." } else { "Inspect the public routes in src/product.oz before sharing the server." })
            }
            Accordion(title: if spanish { "Crear un proyecto con onza new" } else { "Start a project with onza new" }) {
              StarterGuide(spanish: spanish)
            }
            Card(padding: 18, radius: "lg") {
              Column(gap: 14) {
                Subheading(if spanish { "Ejemplos de comandos" } else { "Command examples" })
                Table(
                  columns: if spanish { ["Comando", "Ejemplo", "Función"] } else { ["Command", "Example", "Purpose"] },
                  rows: all_cli_commands(spanish).map((c) => [c.cmd, c.example, c.summary])
                )
              }
            }
            Card(padding: 18, radius: "lg") {
              Column(gap: 14) {
                Row(justify: "between", align: "center") {
                  Subheading(if spanish { "Códigos de diagnóstico" } else { "Diagnostic codes" })
                  Input(
                    value: bind err_filter,
                    kind: "search",
                    placeholder: if spanish { "Filtra por E0301, FK, match…" } else { "Filter error code (e.g. E0301, FK, match)..." },
                    grow: false
                  )
                }
                Table(
                  columns: if spanish { ["Códigos", "Categoría", "Comprobaciones del compilador"] } else { ["Code Range", "Category", "Compile-Time Checks"] },
                  rows: filtered_errs.map((e) => [e.range, e.category, e.details]),
                  empty_text: if spanish { "Ningún código coincide con el filtro." } else { "No error codes matched your filter." }
                )
              }
            }
          }

          if active_slug == "releases" {
            Accordion(title: if spanish { "Mediciones de versiones anteriores" } else { "Historical build measurements" }) {
              BenchmarkPanel(spanish: spanish)
            }
            Grid(columns: 2, gap: 12) {
              for rel in all_releases() {
                Card(padding: 16, radius: "md", key: rel.id) {
                  Column(gap: 8) {
                    Row(gap: 8, align: "center") {
                      Badge(rel.version, tone: rel.tone)
                      Text(rel.title)
                    }
                    Text(rel.summary, muted: true)
                  }
                }
              }
            }
          }

          // Previous / Next Section Footer Pager
          Divider()
          Row(justify: "between", align: "center") {
            if cur_idx > 0 {
              Button(
                label: "<- {sections[cur_idx - 1].title}",
                variant: "secondary",
                on_click: go_prev
              )
            } else {
              Subheading(if spanish { "Onza · Versión de desarrollo" } else { "Onza Docs · Development build" })
            }
            if cur_idx + 1 < sections.len() {
              Button(
                label: "{sections[cur_idx + 1].title} ->",
                variant: "primary",
                on_click: go_next
              )
            } else {
              Button(
                label: if spanish { "Volver al inicio" } else { "Back to the start" },
                variant: "primary",
                on_click: () => { go("overview") }
              )
            }
          }
        }
      }
    }
  }
}

route "/" -> DocsPortal
