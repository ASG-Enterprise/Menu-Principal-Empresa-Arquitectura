# Cambios respecto a `origin/main` (ASG-Enterprise)

Fecha: 2026-12-09  
Rama local: `objetivo5-rediseno-claro`  
Repositorio destino: `https://github.com/ASG-Enterprise/Menu-Principal-Empresa-Arquitectura.git`

## 1) Alcance de la comparacion

Esta comparacion toma como base el estado actual de `origin/main` y contrasta todo el avance local pendiente de commit en esta carpeta de trabajo.

## 2) Resumen cuantitativo (archivos ya versionados)

Resultado de `git diff origin/main` sobre archivos rastreados:

- 9 archivos modificados
- 2063 inserciones
- 1359 eliminaciones
- 1 archivo eliminado (`servicios/abogados.html`)

Detalle por archivo:

- `casosdeexito.html`: +46 / -20
- `contacto.html`: +68 / -17
- `css/index.css`: +1380 / -125
- `galeria.html`: +50 / -26
- `index.html`: +332 / -631
- `javascript/main.js`: +94 / -3
- `logo.png`: reemplazado (binario)
- `servicios/abogados.html`: eliminado
- `servicios/arquitectura.html`: +93 / -68

## 3) Archivos nuevos (no existian en `origin/main`)

- `.assetsignore`
- `.gitignore`
- `_redirects`
- `imagenes/portada-edificio.webp`
- `inmuebles.html`
- `nosotros.html`
- `servicios/area-legal.html`
- `servicios/declaratoria-de-fabrica.html`
- `servicios/independizacion-y-subdivision.html`
- `servicios/saneamiento-fisico-legal.html`

## 4) Cambios funcionales principales

- Reorientacion del sitio a captacion de clientes para declaratoria de fabrica.
- Reestructuracion de navegacion y servicios con nuevas paginas dedicadas.
- Incorporacion de pagina de inmuebles y pagina "Nosotros".
- Nueva configuracion de despliegue y exclusiones (`_redirects`, `.assetsignore`, `.gitignore`).
- Actualizacion de estilo visual global (paleta clara, componentes, responsive y animaciones).

## 5) Notas para auditoria

- Existe documentacion interna extensa en `Docs/cambios-objetivo-5.md` (no se versiona por politica local de `.gitignore`).
- Este archivo SI se versiona para dejar trazabilidad directa en GitHub del delta frente al estado publico anterior.
