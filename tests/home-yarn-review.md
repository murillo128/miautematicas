# Revisión de Inicio con el ovillo

Fecha: **19 de diciembre de 2026**. Este documento resume el registro temporal de la comprobación web del cambio publicado en el commit [86e053b52870aa8eee1b55b629c235d1d3b2d698](https://github.com/murillo128/miautematicas/commit/86e053b52870aa8eee1b55b629c235d1d3b2d698), que sustituyó la cruz decorativa de Inicio por el ovillo aprobado. El chequeo original se realizó antes del mero incremento de versión a **1.3.3**; no se ha repetido para redactar este resumen.

La comprobación en Chromium sobre los archivos web locales pasó en **320 × 568, 393 × 852 y 740 × 360 píxeles**. El recurso `art/yarn-coral.png` se cargó y decodificó con sus dimensiones de 1254 × 1254 píxeles, y su imagen quedó contenida dentro del círculo existente. La placa «2 × 3» se conservó. En los tres tamaños, el documento coincidió con el tamaño de la ventana, sin scroll ni controles fuera de pantalla; tampoco se registraron errores de ejecución ni respuestas fallidas de recursos.

Al comparar el ovillo con la cruz anterior dentro del mismo círculo, la variación máxima de posición y tamaño de los bloques medidos fue **0 píxeles**. Se revisó visualmente una captura real de Inicio a 393 × 852 y se comprobó que la galería abría con **sus diez gatos** en los tres tamaños.

Esta evidencia corresponde al código de interfaz anterior al incremento de versión. **No acredita una prueba del APK 1.3.3 ni una ejecución en Android**, y no incluye una nueva comprobación de los juegos o de la lógica aritmética. La compilación, firma y verificación del APK se documentan por separado.
