# CAT&L — Sitio web

Sitio público de Construcciones, Asesoramiento Técnico & Legal S.A.C.

## Tecnologías

- Astro genera una página HTML estática por ruta.
- React se conserva únicamente en las islas interactivas (modelo 3D, galerías y visor de fotos).
- Cloudflare Pages/Workers publica el resultado de `frontend/dist`.

## Ejecutar localmente

Desde `frontend/`:

```powershell
npm install
npm run dev
```

Astro iniciará el sitio normalmente en `http://localhost:4321`.

## Compilar

```powershell
cd frontend
npm ci
npm run build
npm run preview
```

## Publicación

La configuración de despliegue está en `wrangler.json` y publica `frontend/dist`.

Sitio: https://arquitecturaserviciosgenerales.com

## Contenido actualizado

El sitio incluye las siguientes páginas de servicios:

- Declaratoria de fábrica
- Saneamiento físico-legal
- Independización y subdivisión
- Área legal
- Arquitectura y diseño
- Levantamiento topográfico

Las novedades visuales están en `frontend/public/imagenes/servicios/`:

- Imágenes WebP de independización, levantamiento topográfico y guía de declaratoria.
- Video `arq-planos-3d.mp4` y póster `arq-planos-3d.jpg` para la sección de planos 3D de Arquitectura.
- El logotipo vigente se encuentra en `frontend/public/logo.png`.

La documentación técnica de la implementación está en `Docs/migracion-astro.md`. Los cambios de texto e imágenes comerciales deben revisarse con el arquitecto responsable antes de publicar.
