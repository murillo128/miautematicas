# Ficha de Google Play · Miautemáticas

Material de la ficha en **español de España (`es-ES`)**, preparado para la app **1.4.1**, paquete `com.murillo.miautematicas`. Esta entrega añade textos e imágenes de la tienda; el AAB y el número de versión de la aplicación se conservan.

## 1. Qué subir en Default store listing

Descomprime `Miautematicas-1.4.1-Google-Play-es-ES.zip`. Copia el contenido de los dos TXT en sus campos, sin incluir el nombre del archivo. Sube las imágenes de cada carpeta a la categoría correspondiente y conserva el orden numérico de sus nombres. El ZIP organiza los recursos; las imágenes se suben individualmente a Play Console.

| Campo de Play Console | Archivo o carpeta dentro del ZIP | Contenido |
| --- | --- | --- |
| Short description | `es-ES/short-description.txt` | 71 caracteres; máximo 80 |
| Full description | `es-ES/full-description.txt` | 2105 caracteres; máximo 4000 |
| App icon | `es-ES/graphics/app-icon-512.png` | 512 × 512, PNG RGBA sRGB |
| Feature graphic | `es-ES/graphics/feature-graphic-1024x500.png` | 1024 × 500, PNG RGB sin transparencia |
| Phone screenshots | `es-ES/graphics/phone/` | 6 capturas de 1080 × 1920 |
| Foldable screenshots | `es-ES/graphics/foldable/` | 4 capturas: 1440 × 1440, 1920 × 1440, 1440 × 1920 y 1200 × 1920 |
| 7-inch tablet screenshots | `es-ES/graphics/tablet-7/` | 4 capturas de 1440 × 2560 |
| 10-inch tablet screenshots | `es-ES/graphics/tablet-10/` | 4 capturas de 2560 × 1440 |

El nombre de la aplicación es **Miautemáticas**. La política de privacidad pública está en <https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md> y su copia completa se lee desde Ajustes, sin conexión.

## 2. Diseño y procedencia

El icono conserva el original de la gatita tricolor con «2 × 3», exportado sobre un fondo menta cuadrado. Google Play aplica su propia máscara y sombra exterior. El gráfico destacado es una ilustración promocional generada para esta ficha, basada en los mismos gatitos de peluche y la paleta de la app; el archivo preparado para subir es la exportación exacta de 1024 × 500.

Las 18 capturas muestran la interfaz real del código web que utiliza la app, renderizada en Chromium con los tamaños y densidades indicados. Se han usado datos de demostración locales para mostrar operaciones y gatos desbloqueados; no son datos de una niña. No se han inventado pantallas ni añadido marcos de teléfono. Estas capturas no constituyen una prueba de ejecución en dispositivos Android físicos ni en emuladores. `capture-manifest.json` documenta los estados y las comprobaciones.

Las capturas son PNG RGB sin transparencia y pesan menos de 8 MB cada una. Los plegables incluyen pantalla interior cuadrada, interior horizontal 4:3, interior vertical 3:4 y exterior vertical 10:16. El manifiesto de entrega enumera los archivos, dimensiones, tamaños y huellas SHA-256.

## 3. Mantenimiento

Los requisitos oficiales y sus matices están documentados en `specifications.md`. Para regenerar los recursos técnicos se utilizan `scripts/export-store-art.cjs` y `scripts/capture-store-listing.cjs`, con Sharp y Playwright/Chromium disponibles. La exportación del icono y el gráfico no redibuja sus originales. `scripts/package-store-listing.py` valida los archivos finales y genera el ZIP en `dist/`.

El gráfico maestro de `art/` se conserva en Git para futuras exportaciones, pero no se incluye en el paquete de subida. Los archivos PNG de `es-ES/graphics/` son las versiones finales para Play Console. El workflow `publish-store-listing.yml` añade el ZIP verificado a la Release existente `v1.4.1`, sin cambiar su tag, su AAB ni los demás archivos publicados. La aceptación de la ficha corresponde a la revisión de Google Play.
