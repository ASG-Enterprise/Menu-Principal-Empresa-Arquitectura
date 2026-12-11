# Migración del frontend a Astro (HTML) con islas de React

Documento interno (no se sube a GitHub). Rama: `objetivo6-react`. Fecha: 11-12-2026.
Reemplaza a la versión React de una sola página (SPA) descrita en `plan-migracion-react.md`.

## 1. Por qué Astro

La web es una **landing page**: lo importante es que Google la lea bien, que cargue rápido y que el texto sea fácil de cambiar. Con React de una sola página, el texto se armaba en el navegador.

Astro genera **HTML puro por cada página** al compilar:

| Tema | React SPA (antes) | Astro (ahora) |
|---|---|---|
| Lo que recibe Google | Una página vacía que se llena con JavaScript | El HTML completo con todos los textos |
| JavaScript que descarga el visitante | Unos 390 KB en todas las páginas | Solo el de los efectos, más React en las páginas que lo usan |
| Cabecera y pie | Un componente | **Un solo archivo** (`src/layouts/Base.astro`), copiado a cada página al compilar |
| Direcciones | `/servicios/area-legal` (React) | `/servicios/area-legal.html`, y Cloudflare también la sirve sin `.html` |
| React | Toda la web | **Solo en las "islas"**: el modelo 3D, los álbumes de Proyectos y el visor de la Galería |

El visitante ve **lo mismo que antes**: la cabecera de vidrio, las animaciones, el telón, las ondas, las fotos nuevas, los precios y la sección 3D.

## 2. Estructura de `frontend/`

```
frontend/
├── astro.config.mjs        Configuración (sitio estático + integración de React)
├── public/                 Imágenes, logo y _redirects (se copian tal cual)
└── src/
    ├── layouts/Base.astro  Cabecera, pie, botones flotantes, ondas y <head> de todas las páginas
    ├── pages/              Una página .astro = una página .html
    │   ├── index.astro
    │   ├── proyectos.astro, galeria.astro, inmuebles.astro, nosotros.astro, contacto.astro, 404.astro
    │   └── servicios/      declaratoria-de-fabrica, saneamiento-fisico-legal,
    │                       independizacion-y-subdivision, area-legal, arquitectura,
    │                       levantamiento-topografico
    ├── islas/              Componentes React (solo se cargan donde se usan)
    │   ├── Recorrido3D.jsx       Modelo 3D que se expande al bajar (inicio)
    │   ├── GaleriaProyectos.jsx  Grilla de álbumes y visor de fotos (Proyectos)
    │   └── Visor3D.jsx           Visor con pantalla completa (Galería)
    ├── scripts/efectos.js  Animaciones en JavaScript simple
    ├── data/               proyectos.js (álbumes) y modelo3d.js (dirección del modelo)
    ├── components/astro/   Íconos de WhatsApp y teléfono
    └── styles/             index.css (general) y estilos de Proyectos, Galería y Arquitectura
```

## 3. Qué hace cada parte

### Plantilla común (`Base.astro`)
- **Cabecera:** menú de vidrio, desplegable de Servicios y botón ☰ para celular. La pestaña activa se marca sola según la página.
- **Pie:** el pie con la marca "CAT&L" gigante de fondo.
- **Botones flotantes:** Llamar y WhatsApp.
- **Fondo:** el canvas de las ondas.
- **Para agregar una pestaña al menú,** se edita solo este archivo, en las listas `SERVICIOS` y `MENU`.

### Animaciones (`scripts/efectos.js`, sin React)
1. **Cabecera:** se adelgaza al bajar, y en celular el menú se abre y se cierra con el botón, con Esc o al tocar un enlace.
2. **Ondas:** fondo animado.
3. **Telón:** el pie aparece debajo al llegar al final. Solo se activa si el pie cabe en pantalla.
4. **Aparición al bajar:** bloques que suben, títulos palabra por palabra y fotos con cortina.
5. **Parallax:** las fotos se desplazan más lento que la página.
6. **Scroll suave (Lenis):** solo en pantallas de 1024 px o más.

Las animaciones **no tocan el interior de las islas de React**: cada isla maneja su contenido, para evitar choques cuando React se activa.

### Islas de React
- **Cómo se insertan:** una isla se pone en una página con `client:load` (se activa al cargar) o `client:visible` (se activa al acercarse).
- **Qué ve Google:** Astro envía su HTML ya armado, así que Google también lee esos textos.
- **Islas actuales:**
  - **Recorrido3D** (`client:visible`): solo descarga el visor de Sketchfab cuando el visitante llega cerca.
  - **GaleriaProyectos** (`client:load`): abre el álbum automáticamente si se llega con `#proyecto` (por ejemplo, `/proyectos#olinda-campos`).
  - **Visor3D:** es el lugar indicado para cambiar Sketchfab por el **modelo GLB propio**. Se instala `three`, `@react-three/fiber` y `@react-three/drei`, y se cambia solo este componente.

## 4. Publicación (Cloudflare)

- **`wrangler.json`** publica `frontend/dist` con dos ajustes:
  - `html_handling: auto-trailing-slash`: sirve `/contacto` y `/contacto.html`.
  - `not_found_handling: 404-page`: muestra la página 404 propia.
- **`_redirects`:** solo redirige las páginas que cambiaron de nombre (`casosdeexito` → `/proyectos`, `abogados` → saneamiento). Las demás `.html` antiguas siguen existiendo con el mismo nombre.
- **Antes de publicar:** compilar con `cd frontend && npm ci && npm run build`. Se puede poner como comando de compilación en Cloudflare.

## 5. Comandos (dentro de `frontend/`)

```
npm install      # primera vez
npm run dev      # web en http://localhost:4321 con recarga automática
npm run build    # genera frontend/dist
npm run preview  # prueba local de lo que se publicaría
```

## 6. Notas

- **Respaldo:** la versión React de una sola página está en `Docs/respaldo-frontend-react-spa.zip` (solo el código; las imágenes no cambiaron).
- **Avisos de seguridad:** `npm audit` muestra 4 avisos moderados en `css-what`/`svgo`. Son herramientas que Astro usa **solo al compilar** para optimizar SVG y no llegan a la web publicada. La "solución" que propone npm es bajar a Astro 5, lo que rompería cosas; mejor esperar la actualización de Astro.
- **Dependencias quitadas:** `react-router-dom`, `vite` y `@vitejs/plugin-react` (Astro trae su propio Vite).
- **Dependencias agregadas:** `astro` y `@astrojs/react`. `react`, `react-dom` y `lenis` se mantienen.
- **Verificación:** la compilación genera las 12 páginas sin errores. La revisión visual de páginas, animaciones e islas queda a cargo del equipo.
- **Pendientes:** se mantienen los de `plan-migracion-react.md`, sección 4:
  - logo SGSG en las fotos de LoLi;
  - IDs de YouTube de Miguelon y Molina;
  - datos del arquitecto;
  - modelo GLB;
  - catálogo con NestJS.

## 7. Contenido de los afiches de la empresa (11-12-2026)

Fuente: 13 afiches de Arquitectura & Servicios Generales SAC, misma empresa y mismo dueño, con autorización del jefe.

- **Guía de declaratoria por tarjetas** (`src/components/astro/GuiaDeclaratoria.astro`, en la página de declaratoria). Son 10 tarjetas que avanzan al presionarlas, con los botones, con las flechas del teclado o deslizando el dedo. Para cambiar un texto se edita la lista `TARJETAS`. El inicio enlaza a ella.
- **Página nueva `/servicios/levantamiento-topografico`**, con el topógrafo del afiche en la portada y dos fotos de campo alternadas (izquierda y derecha) junto a los servicios. Está en el menú, en el pie y en las tarjetas del inicio.
- **Independización:** para qué sirve, cuatro beneficios, el edificio con sus unidades y la ruta Planos → Declaratoria → Independización.
- **Facebook** agregado al pie y a la última tarjeta (el mismo enlace que ya estaba en Contacto). No se incluyó Instagram ni el teléfono fijo.
- **Imágenes** en `public/imagenes/servicios/`: sin los textos ni el logo SGSG, con el tono del logo CAT&L en las de la guía. Los textos van en HTML.
- **Referencia de diseño:** técnica "depth carousel" de la skill MotionSites (licencia MIT en sus técnicas). Se leyó desde una carpeta temporal; no quedó instalada.

**Por confirmar con el arquitecto**
- La pregunta "¿Puedo regularizar si construí sin licencia?" dejó de estar pendiente: ahora responde con la Ley 27157. La ley cubre construcciones hasta cierta fecha (31-12-2016 según la Ley 30830); conviene que revise el texto.
- El afiche ofrece "evaluación gratuita". No se publicó: falta saber si sigue vigente. Si lo está, se reemplaza también `[PENDIENTE: ¿sin costo?]` del inicio.
- Los afiches muestran otros celulares (993 214 521, 945 444 269, 945 225 281, 925 397 213) y el correo arqshuan@yahoo.es. Se mantuvo solo el 981 173 251 y el correo actual.
- **Topografía, segunda entrega de textos:** los errores comunes, los servicios específicos y las frases de venta se repartieron en la portada, los cuatro servicios y el cierre. Por confirmar, porque son afirmaciones que un cliente podría exigir: "la mayoría de propiedades tienen errores en sus medidas", "precisión milimétrica" y "protegemos tu inversión de por vida".

## 8. Novedades (11-12-2026)

- **Arquitectura:** la página incluye un bloque de planos 3D con video (`/imagenes/servicios/arq-planos-3d.mp4`) y póster (`arq-planos-3d.jpg`). El medio usa reproducción silenciosa, repetida y controles visibles.
- **Inventario visual de servicios:** `guia-01.webp` a `guia-09.webp` corresponden a la guía de declaratoria; `indep-*` corresponden a independización; `topo-*` corresponden a levantamiento topográfico; `arq-*` corresponden a la sección de Arquitectura.
