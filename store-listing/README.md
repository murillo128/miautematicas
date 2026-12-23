# Ficha de Google Play · Miautemáticas 1.6.2

Material en español de España para `com.murillo.miautematicas`. [Descarga el ZIP](https://github.com/murillo128/miautematicas/releases/download/v1.6.2/Miautematicas-1.6.2-Google-Play-es-ES.zip) y sigue [las instrucciones de subida](LEEME.txt). La ficha conserva el icono de la gatita tricolor, la portada «Multiplica la diversión» y la descripción corta. Los primeros cinco pantallazos de móvil enseñan el inicio y los cuatro modos de práctica. A continuación aparecen la galería y dos ejemplos de lo que se descubre al avanzar.

## 1. Archivos de la ficha

| Campo de Play Console | Archivo o carpeta | Contenido |
| --- | --- | --- |
| App name | [app-name.txt](es-ES/app-name.txt) | Miautemáticas |
| Short description | [short-description.txt](es-ES/short-description.txt) | 71 caracteres |
| Full description | [full-description.txt](es-ES/full-description.txt) | 2168 caracteres |
| App icon | [app-icon-512.png](es-ES/graphics/app-icon-512.png) | 512 × 512 |
| Feature graphic | [feature-graphic-1024x500.png](es-ES/graphics/feature-graphic-1024x500.png) | 1024 × 500 |
| Phone screenshots | [phone/](es-ES/graphics/phone/) | 8 de 1080 × 1920 |
| Foldable screenshots | [foldable/](es-ES/graphics/foldable/) | 1440 × 1440, 1440 × 1920, 1200 × 1920 y 1920 × 1440 |
| 7-inch tablet screenshots | [tablet-7/](es-ES/graphics/tablet-7/) | 4 de 1440 × 2560 |
| 10-inch tablet screenshots | [tablet-10/](es-ES/graphics/tablet-10/) | 4 de 2560 × 1440 |

Los [textos alternativos](es-ES/alt-text.txt) se corresponden con los 22 gráficos. Las [notas de versión](es-ES/release-notes.txt) sirven para el campo de novedades del lanzamiento. La [política de privacidad](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) también se puede consultar desde Ajustes.

## 2. Procedencia y verificación

Las capturas se generaron en Chromium a partir de la interfaz de la app, con partidas de demostración locales, sin añadir texto comercial, marcos ni elementos externos. Se comprobó que los 166 archivos de `base/assets/` del AAB de la 1.6.2 coinciden con los archivos de la interfaz web utilizada. No se usaron dispositivos Android físicos ni emuladores. El [registro de capturas](capture-manifest.json) conserva estados, escalas y comprobaciones. El [manifiesto](manifest.json) recoge las dimensiones, los tamaños y las huellas SHA-256.

Para regenerar los gráficos de marca se utiliza `node scripts/export-store-art.cjs` con Sharp. Las capturas se actualizan con `node scripts/capture-store-listing.cjs` y Playwright con Chromium. El comando `python3 scripts/package-store-listing.py` verifica los textos, los PNG y su correspondencia con los originales. El ZIP de `dist/` incluye solo el material de subida y la guía de uso. Consulta las [especificaciones](specifications.md) para los formatos.

El flujo `publish-store-listing.yml` añade el ZIP a la publicación existente `v1.6.2` en GitHub. La ficha de Play Console se actualiza manualmente. El AAB se conserva.
