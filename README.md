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
