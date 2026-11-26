# SENATI 360° · Sede Río Negro — Recorrido virtual (v1)

Página estática (HTML + CSS + JavaScript puro) con visor panorámico Pannellum 2.5.6 (incluido en `js/vendor/`, no necesita CDN para funcionar; solo la tipografía Montserrat usa Google Fonts, con fuente de respaldo).

Flujo: Bienvenida con mapa → «INICIAR RECORRIDO» → video a pantalla completa → panorama 1 → navegación con flechas entre 3 ubicaciones.

## Abrir localmente
**No abras `index.html` con doble clic**: los navegadores bloquean WebGL con imágenes de `file://`. Usa un servidor local:

    cd senati-360
    python -m http.server 8000

y abre http://localhost:8000 (o usa la extensión «Live Server» de VS Code).

## Publicar en GitHub Pages
1. Crea un repositorio y sube **el contenido** de esta carpeta (que `index.html` quede en la raíz).
2. Settings → Pages → Source: *Deploy from a branch* → rama `main`, carpeta `/ (root)` → Save.
3. Tu recorrido quedará en `https://TU-USUARIO.github.io/NOMBRE-REPO/`.

## Agregar una nueva fotografía
1. Copia la imagen equirectangular (proporción 2:1) a `assets/images/`.
2. En `js/locations.js` agrega un objeto a `SENATI.LOCATIONS` (id, name, image, view inicial, links).
3. En la ubicación vecina agrega un `link` hacia el nuevo `id` (y uno de regreso). No hay que tocar nada más.

Ángulos: `yaw` 0 = centro de la imagen, positivo a la derecha; `pitch` 0 = horizonte, positivo hacia arriba.

**Calibrar flechas y orientaciones:** abre la página con `?debug=1` (ej. `http://localhost:8000/?debug=1`), haz clic sobre el punto deseado del panorama y la consola del navegador (F12) mostrará su `pitch` y `yaw`.

## Estructura
    index.html · css/ (main, welcome, transition, panorama) · js/ (main, welcome, transition, panorama, navigation, locations, vendor/pannellum)
    assets/images (mapa + 3 panoramas) · assets/videos/transicion.mp4 · assets/images/pendientes/ (foto sin conectar)
