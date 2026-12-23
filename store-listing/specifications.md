# Especificaciones de la ficha de Google Play

Preparación para Miautemáticas 1.6.2, `com.murillo.miautematicas`, idioma `es-ES`. Los textos describen el comportamiento de `README.md` y `web/app.js`; no incluyen afirmaciones de clasificación, premios ni ofertas.

## 1. Textos

El [límite oficial de los campos][fields] es 30 caracteres para el nombre, 80 para la descripción breve y 4000 para la completa. Se entregan `es-ES/short-description.txt` con **71 caracteres** y `es-ES/full-description.txt` con **2168**, contando espacios y saltos interiores. Son UTF-8, sin Markdown ni salto añadido al final; la descripción breve ocupa una sola línea. El paquete incluye 22 textos alternativos de hasta 140 caracteres y las [notas de la versión][notes] con 398 caracteres, sin contar las etiquetas de idioma.

## 2. Imágenes

| Recurso | Formato, dimensiones y cantidad |
| --- | --- |
| Icono obligatorio | PNG RGBA de 32 bits, sRGB, 512 × 512; máximo 1024 KB. Cuadrado completo, sin redondeo ni sombra exterior incorporados. [Icono][icon] |
| Gráfico de funciones obligatorio | JPEG o PNG RGB de 24 bits sin alfa; 1024 × 500. [Recursos][assets-en] |
| Capturas generales | JPEG o PNG de 24 bits sin alfa; mínimo 2, hasta 8 por tipo compatible. [Recursos][assets-en] |
| Teléfono | 8 capturas, dentro del intervalo de 2 a 8; máximo 8 MB cada una; cada lado 320–3840 px. Orientaciones indicadas: 9:16 y 16:9. [Recursos][assets-en] |
| Tablets de 7 y 10 pulgadas | Secciones separadas; guía específica: 4–8, 1080–7680 px, 9:16 o 16:9. Véase el matiz siguiente. [Recursos][assets-en] |
| Plegables | 3–8; máximo 8 MB; cada lado 960–3840 px. Apps: 1:1 + 4:3 horizontal + 10:16 vertical. Juegos: 1:1 + 4:3/3:4 + 16:10/10:16. [Recursos][assets-en] |

## 3. Requisitos y recomendaciones

EN incorpora plegables y permite lados estándar hasta 2,3:1; ES mantiene 2:1. Tablets admite 7680 px, frente a 3840 generales. Los archivos preparados usan 1080×1920 en teléfono, 1440×2560 en tableta de 7 pulgadas y 2560×1440 en la de 10; todos quedan por debajo de 3840 y en 9:16/16:9. Los plegables cubren 1:1, 4:3, 3:4 y 10:16, entre 1200 y 1920 px por lado. [EN][assets-en] · [ES][assets-es]

Para promoción se recomiendan 4 capturas de apps o 3 de juegos, ≥1080 y 16:9/9:16. Tablets usa «you can add a minimum of 4»: objetivo de preparación, sin exigirlo a toda ficha. [Recursos][assets-en]

Estas medidas propuestas son una decisión de preparación, no una confirmación de subida. Las imágenes deben corresponder a la interfaz real; no describir capturas de navegador como pruebas ejecutadas en Android.

[fields]: https://support.google.com/googleplay/android-developer/answer/9859152?hl=es
[assets-en]: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en
[assets-es]: https://support.google.com/googleplay/android-developer/answer/9866151?hl=es
[icon]: https://developer.android.com/distribute/google-play/resources/icon-design-specifications
[notes]: https://support.google.com/googleplay/android-developer/answer/9859348?hl=es
