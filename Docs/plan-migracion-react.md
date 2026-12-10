# Migración del frontend a React y pendientes

> **Actualización 10-12-2026:** el frontend se migró a **Astro** (HTML por página, con islas de React para el 3D, Proyectos y Galería). La estructura vigente está en `migracion-astro.md`. Este documento queda como historial de la versión React de una sola página.


Documento interno (no se sube a GitHub). Rama de trabajo: `objetivo6-react`, creada a partir de `objetivo5-rediseno-claro`.

## 1. Decisión

- **Frontend:** React, creado con Vite, en la carpeta `frontend/`.
- **Backend:** NestJS, más adelante. Hoy no existe y la web no lo necesita, porque no hay formularios ni base de datos. Se creará cuando llegue el catálogo de inmuebles y el sistema de asistencias, en una carpeta `backend/` hermana de `frontend/`.
- La web debe verse y comportarse **igual que la versión HTML** (diseño, textos, animaciones, telón, menú). Cambia la forma en que está construida, no lo que ve el cliente.

## 2. Qué cambia en la estructura

| Antes (HTML) | Ahora (React) |
|---|---|
| 11 archivos `.html` con cabecera y pie repetidos | Un `Layout` con cabecera, pie y botones flotantes, más un componente por página |
| `javascript/main.js` (ondas, menú, aparición, parallax, telón) | Ganchos y componentes de React (`useAparicion`, `useParallax`, `OndasFondo`, `Layout`) |
| `css/index.css` | `frontend/src/styles/index.css` (el mismo archivo) |
| Imágenes en la raíz (`proyectos de empresa/`, `imagenes/`, `logo.png`) | `frontend/public/` (se movieron, no se duplicaron) |
| Direcciones con `.html` | Direcciones limpias (`/servicios/declaratoria-de-fabrica`). Las antiguas `.html` redirigen a las nuevas con `_redirects` |
| Cloudflare publica la carpeta raíz | Cloudflare publica `frontend/dist`, el resultado de `npm run build` |

### Rutas

| Ruta nueva | Página anterior |
|---|---|
| `/` | `index.html` |
| `/servicios/declaratoria-de-fabrica` | `servicios/declaratoria-de-fabrica.html` |
| `/servicios/saneamiento-fisico-legal` | `servicios/saneamiento-fisico-legal.html` |
| `/servicios/independizacion-y-subdivision` | `servicios/independizacion-y-subdivision.html` |
| `/servicios/area-legal` | `servicios/area-legal.html` |
| `/servicios/arquitectura` | `servicios/arquitectura.html` |
| `/inmuebles` | `inmuebles.html` |
| `/proyectos` | `casosdeexito.html` |
| `/galeria` | `galeria.html` |
| `/nosotros` | `nosotros.html` |
| `/contacto` | `contacto.html` |

## 3. Movimiento del modelo 3D: opción elegida

Se implementa la **opción A: sección que se expande al bajar**. En el inicio aparece el modelo 3D en una tarjeta. Al bajar, la tarjeta crece hasta ocupar casi toda la pantalla y queda fija mientras pasan tres mensajes cortos. Al terminar, el visitante puede girar el modelo o abrirlo en pantalla completa.

- **Por qué esta opción:** no necesita archivos nuevos del arquitecto ni herramientas externas, y usa el modelo de Sketchfab que ya existe.
- **En celular:** el modelo no atrapa el scroll mientras crece. Solo se puede tocar al final, y hay un botón para abrirlo en pantalla completa.

## 3b. Estado al 10-12-2026 (hecho)

- **React:** las 11 páginas están en React (React 19, React Router 7 y Vite). Una herramienta pasó los textos y la estructura de cada página; luego se revisó todo a mano.
- **Reescrito como componentes:**
  - Proyectos: los álbumes salen de `src/data/proyectos.js` y el visor de fotos es un componente.
  - Galería: botón de pantalla completa.
  - Cabecera, menú móvil, pie, ondas, telón, aparición al bajar y parallax.
- **Sección 3D (opción A):** está en el inicio (`src/components/Recorrido3D.jsx`).
  - Mientras el modelo crece, el scroll pasa por encima del visor sin trabarse.
  - Al terminar aparecen los botones "Explorar aquí" y "Pantalla completa".
  - Mientras se explora, el botón "Seguir bajando ↓" devuelve el scroll a la página. Es clave en celular.
  - El visor de Sketchfab solo se descarga cuando la sección está cerca, para ahorrar datos.
  - Con "reducir movimiento" activado se muestra fija y grande.
- **Verificado:**
  - Compila sin errores y sin mensajes de error en la consola.
  - Las 11 rutas en 1440, 1024, 768, 375 y 320 px: sin desborde lateral, sin textos encimados y sin imágenes rotas.
  - El visor de Proyectos abre desde `#proyecto`, avanza y se cierra con Esc.
- **Archivos antiguos:** se quitaron de esta rama los `.html`, `javascript/main.js` y `.assetsignore`. Siguen en la rama `objetivo5-rediseno-claro` y en el historial.
- **Carpetas vacías por borrar a mano:** `proyectos de empresa/` (y su subcarpeta `Madrid 2/`) y `css/` quedaron vacías en la raíz. Windows las tenía en uso al momento de moverlas; se pueden borrar al cerrar VS Code o el Explorador.
- **Cambio menor:** la animación de rebote del botón de WhatsApp, que antes solo estaba en Proyectos, ahora se ve en todas las páginas.
- **Para revisar con el arquitecto:** el visor de Sketchfab muestra como título "VIVIENDA EN PENDIENTE" y el nombre de otra cuenta. Hay que confirmar que el modelo es de la empresa, o subirlo a su propia cuenta.

## 3c. Animaciones al bajar, tomadas de una referencia con REA (10-12-2026)

Se analizó con REA la página de proyectos de axusanalytics.com. **No se copiaron textos, imágenes ni datos.** Usa Next.js con Framer Motion (`whileInView`), GSAP ScrollTrigger y Lenis. Lo que se replicó en `src/efectos.js` y en la sección 18 de `index.css`:

| En la referencia | En CAT&L |
|---|---|
| Bloques: opacidad 0→1 y subida de 16–30 px, 0,8–1 s, curva `[.22,1,.36,1]`, una sola vez, escalonado de 0,08 s | Igual: tarjetas, pasos, preguntas, listas, pie, etc. (bloques que suben 30 px) |
| Títulos que suben letra a letra o palabra a palabra desde una máscara, con desenfoque de 5 px | Cada palabra de los títulos de sección sube desde su "ventana" y se enfoca |
| Imágenes: recorte `inset(100% 0 0 0)` → `inset(0)` y zoom 1,3 → 1 | Fotos de proyectos del inicio y foto principal de Arquitectura |
| Parallax ligado al scroll (GSAP `scrub`) | Ya existía (fotos que se desplazan más lento) |
| Scroll suave con inercia (Lenis, 1,2 s), solo en pantallas de 1024 px o más | Igual, con la librería `lenis`. En celular se deja el scroll nativo, como hace la referencia |

- **Por qué parecía que la animación "se perdió":** el Windows donde se probó tiene activado "reducir movimiento". Antes, la web apagaba todo con ese ajuste. Ahora, con ese ajuste, los bloques y fotos aparecen con un fundido suave, sin desplazamiento ni parallax. Con el ajuste apagado (lo normal en la mayoría de visitantes) se ve la animación completa.
- **Nueva dependencia:** `lenis` (scroll suave).

## 4. Pendientes (por hacer)

### Del modelo 3D y los recorridos
- [ ] **Opción B:** cámara que gira con el scroll, usando la herramienta oficial de Sketchfab para controlar su visor. Falta comprobar que este modelo lo permita.
- [ ] **Opción C:** "película" del edificio que avanza con el scroll. Necesita de 80 a 150 renders del modelo, en orden.
- [ ] **Recorrido por ambientes:** fotos 360° de cada ambiente (proporción 2:1, por ejemplo 6000 × 3000), sacadas desde Revit con Enscape, Twinmotion o D5 Render. Si no se consiguen, se hace un recorrido por paradas con capturas mejoradas con IA, aprobadas por el arquitecto y marcadas como "imagen referencial".
- [ ] **Modelo 3D en tiempo real (más adelante):** exportar desde Revit a FBX o glTF; el DWG pierde materiales y no sirve para esto. Luego mostrarlo con React Three Fiber.

### De la web
- [ ] **Catálogo de inmuebles con panel de carga:** área, distrito, planos (PDF) y fotos. Aquí entra NestJS, con almacenamiento en un bucket separado del sistema interno, inicio de sesión verificado en el servidor y límites de tipo y tamaño de archivo.
- [ ] **Buscadores:** como React arma la página en el navegador, conviene generar HTML previo de cada ruta (prerender) para que Google lea los textos igual que antes.
- [ ] **Publicación:** `wrangler.json` ya apunta a `frontend/dist` y redirige las rutas a `index.html`. Antes de publicar hay que compilar: en Cloudflare, poner como comando de compilación `cd frontend && npm ci && npm run build`, o ejecutarlo a mano antes de `wrangler deploy`. Publicar también cierra la exposición de `.git` en el sitio actual.
- [ ] **Página propia de topografía**, cuando el arquitecto diga qué incluye.
- [ ] **Fuente:** decidir si los párrafos también van en Bold.

### Datos que debe dar el Arq. Alejandro
Los marcadores [PENDIENTE] siguen visibles en la web:
- cifras
- plazos
- precios
- costo de la cita
- quién firma (colegiatura)
- texto institucional
- respuestas de las preguntas frecuentes
- logo en alta resolución
- IDs de YouTube de Miguelon y Molina
- formato del modelo (Revit), renders o fotos 360°

## 5. Cómo trabajar con la versión vigente

La migración React/Vite terminó como base histórica. La versión publicada y vigente usa Astro, conservando React en islas interactivas. Comandos dentro de `frontend/`:

```
npm install      # solo la primera vez
npm run dev      # web en http://localhost:4321 con recarga automática
npm run build    # genera frontend/dist para publicar
npm run preview  # prueba local de lo que se publicaría
```

La estructura y los detalles actuales están documentados en `migracion-astro.md`.
