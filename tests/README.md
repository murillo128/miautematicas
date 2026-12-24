# Pruebas de Miautemáticas

## Resultados en el navegador

Con la edición web generada en `docs/`, ejecuta `node tests/results-web.cjs` con Playwright y Chromium. La prueba termina rondas de Dividir y Aprender y cambia el tamaño de la pantalla con el resultado abierto. Comprueba los premios de uno y dos gatitos, que los textos y los retratos están a la vista y que se pueden tocar los tres botones sin desplazarse.

## Descripciones de la pandilla

Con la web generada, ejecuta `node tests/cat-reader.cjs`. La prueba revisa el árbol de accesibilidad de Chromium en `web/` y `docs/`. Comprueba qué información conserva cada botón, las tarjetas bloqueadas, la selección, los sueños y la ausencia de presentaciones en los cuatro modos de práctica. Al terminar una ronda con cero, uno o dos gatos nuevos, se comprueban las etiquetas de los retratos y que las descripciones queden fuera del texto seleccionable. La experiencia auditiva con TalkBack y VoiceOver se verifica en dispositivos reales.

## Estrellas dobles y repaso en 1.7.0

Ejecuta `node tests/adaptive-1.7.cjs` para comprobar los pesos, el saneamiento de partidas y las probabilidades en 75.000 rondas simuladas con una semilla fija. El motor conserva una prioridad de 0, 1 o 2 por operación. Una respuesta incorrecta la sube un nivel y un acierto la reduce. Los pesos de selección son 1, 2 y 4. Las operaciones relacionadas sin fallos propios reciben un peso de hasta 1,5. Solo se ponderan las dos preguntas adicionales.

Genera antes la edición web en `docs/` como se indica en el README del proyecto. Ejecuta `node tests/division-1.7.cjs` con Playwright y Chromium para comprobar ambas interfaces en nueve tamaños. La prueba verifica el distintivo del inicio, los colores, la recompensa de seis estrellas, los desbloqueos simultáneos de Pixel y Nube, la recuperación de dos felicitaciones al recargar la app y el borrado del historial de repaso. Los datos son ficticios.

El [informe de juego](report-web-1.7.0.json) cubre los umbrales de 4, 5, 7 y 8 aciertos en Dividir, además de las tablas, las mezclas y las transiciones. El [informe de sueños](report-dreams-1.7.0.json) registra los 48 hitos y 294 comprobaciones de pantalla. Se probaron también la [galería](report-gallery-1.7.0.json), su [pie fijo](report-gallery-footer-1.7.0.json) y el [lector de privacidad](report-privacy-1.7.0.json).

## Expresiones de Ponyo en 1.6.2

Ejecuta `node tests/art-check.cjs` con Playwright y Chromium. La prueba pausa el saludo de Inicio en tres momentos para ver a Ponyo y a Shamsa en reposo, con los ojos cerrados y con la patita levantada. Después comprueba la foto de bienvenida, los cuatro retratos de Ponyo en Inicio y en la galería, sus cuatro felicitaciones y la escafandra de Nube. Guarda las capturas en `tests/screenshots/` y las medidas en `art-report-1.6.2.json`. Revisa en las capturas la expresión de Ponyo, el ajuste del parpadeo y el contorno de las dos escafandras.

Para esta versión, `ponyo-art.cjs` compara los dibujos con la revisión `44e3c86` de 1.6.1. Busca cambios en los ojos y el hocico de Ponyo en las doce imágenes. En la hoja compartida exige que los píxeles de Shamsa coincidan y compara sus doce archivos de profesión byte a byte. En la foto de grupo comprueba que todos los píxeles fuera de la cara de Ponyo son idénticos. Si falta esa revisión en el historial local, la consola y el campo `comparison.skipped` indican que se omitió la comparación.

El [informe de arte](art-report-1.6.2.json) de 1.6.2 registra cero píxeles modificados fuera de la cara de Ponyo en la foto y cero en la mitad de la hoja de Shamsa. El [informe de los sueños](report-dreams-1.6.2.json) recoge 48 hitos y 294 comprobaciones de pantalla. El [informe de la galería](report-gallery-1.6.2.json) incluye los desbloqueos, el desplazamiento de la lista y seis respuestas de práctica. Las tres pruebas se ejecutaron en Chromium con partidas simuladas.

## Escafandras de Nube y Ponyo en 1.6.1

Ejecuta `node tests/art-check.cjs` para comprobar los dos retratos finales en Inicio y en la galería y las dos escenas de felicitación. La prueba restaura el cuarto logro de cada michi, comprueba los archivos WebP de 608 × 608 y verifica que el dibujo de 512 × 512 queda dentro del retrato, con margen transparente al aplicar un umbral de alfa de 128. El [informe de arte](art-report-1.6.1.json) registra estas medidas. En `tests/screenshots/` quedan las seis capturas para revisar visualmente que el cristal rodea ambas orejas.

La [prueba de los sueños](report-dreams-1.6.1.json) recorre los 48 hitos. La [prueba de galería](report-gallery-1.6.1.json) revisa la presentación en seis tamaños. Los scripts de arte, sueños, galería y privacidad contrastan la versión de la interfaz con `android:versionName` y guardan sus informes por versión para conservar los anteriores. Estas pruebas utilizan Chromium con datos locales.

## Probar los desbloqueos en la web

El enlace de pruebas abre una partida separada en cada navegador y dirección web. Desde Inicio o Tu pandilla se pueden sumar tres o cinco estrellas sin completar rondas. Si se cruzan dos umbrales, se presentan ambos gatitos en orden. Tras la bienvenida, las estrellas ayudan al compañero seleccionado. Desde Ajustes en esa misma partida se pueden reiniciar las pruebas sin borrar el progreso habitual.

Con el identificador del enlace en la variable de entorno `MIAU_DEBUG_UID` (sin el signo de interrogación), ejecuta `node tests/debug-web.cjs` y `node tests/pwa-update.cjs` sobre la web generada en `docs/`. La segunda prueba también comprueba el enlace sin conexión. Mantén el identificador fuera de Git. Esta función local no concede permisos en ningún servicio y no forma parte del paquete Android.

## Sueños de la pandilla en 1.6.0

Ejecuta `python3 scripts/prepare-dreams.py --check` y `node tests/dreams-1.6.cjs`. La prueba simula partidas de Android y de la web en Chromium. Incluye la transición con once y doce gatos, el caso de una partida web que ya tenía a Ponyo sin Shamsa, la bienvenida, la elección de compañero y la persistencia tras cerrar una felicitación a medias. Comprueba los cuatro hitos de cada michi en 96 rondas, la continuidad al terminar un sueño y el borrado voluntario de la partida.

El [informe](report-dreams-1.6.0.json) registra también 294 comprobaciones de la bienvenida y las 48 escenas en seis tamaños. Para las galerías usa `node tests/gallery-1.3.cjs` y `node tests/gallery-footer-1.3.2.cjs`. La primera revisa además la última tarjeta y la legibilidad de nombres y profesiones en horizontal.

## Actualización de la web instalable

Ejecuta `node tests/pwa-update.cjs` en Chromium con Playwright. La prueba sirve la web de diez gatitos de `5d7359f` y después la copia actual de `docs/` en el mismo origen local. En un clon sin esa revisión usa una simulación e indica el cambio en la consola. Con la pestaña antigua abierta, comprueba el enlace de actualización, Pipa y las 60 estrellas, las doce tarjetas y el dibujo de los dos últimos michis también sin conexión. Simula otra actualización durante una ronda y exige que la recarga se produzca una sola vez al regresar al inicio. Después corta la conexión y comprueba la foto de grupo, las doce profesiones y la decodificación de las 144 imágenes de los pasos.

## Colección y migración en 1.5.0

Ejecuta `node tests/progression-1.5.cjs` para comprobar los dos orígenes de almacenamiento en Chromium. La prueba parte de perfiles reales en cuanto al formato, con datos ficticios. Incluye la selección de un gatito anterior al cambio de umbral, el orden Shamsa y Ponyo, la conservación de Ponyo si aún falta Shamsa y el paso por umbrales sin repetir premios. No requiere un teléfono.

La regresión de juego (`node tests/e2e.cjs`) abarca 180 preguntas. Las pruebas de galería son `node tests/gallery-1.3.cjs` y `node tests/gallery-footer-1.3.2.cjs`. Verifica también los gráficos con `node tests/art-check.cjs` y la política local con `node tests/privacy-1.4.1.cjs`. Los números en los nombres de los scripts indican en qué versión se introdujeron.

Las comprobaciones funcionales utilizan Chromium y Playwright sobre los archivos web incluidos en la aplicación. Cada script inicia y cierra su propio servidor local; no es necesario publicar la aplicación. La instalación y el audio en un teléfono Android se verifican por separado.

## Privacidad offline de 1.4.1

Con Node.js, Playwright y Chromium disponibles, ejecuta desde la raíz:

```sh
python3 scripts/render-privacy.py --check
node tests/privacy-1.4.1.cjs
```

La prueba usa la política local real de `web/privacy.js`, generada desde `privacy/policy.json`; no sustituye su contenido por una política de ejemplo. Sus seis grupos comprueban la lectura íntegra sin conexión, el desplazamiento exclusivo del texto con cabecera y pie fijos, y que Inicio siga sin scroll a 320 × 568, 393 × 852, 740 × 360 y 568 × 320. Revisa también la vuelta a Ajustes mediante el botón, Escape y `MiauApp.handleBack()`, la restauración del foco y del desplazamiento, y la conservación de estrellas, gato, tablas y preferencias después de recargar.

Las cadenas con aspecto de HTML deben mostrarse como texto, sin crear elementos ni activar solicitudes. La prueba comprueba la ausencia de errores de carga y peticiones externas, y verifica que una cuenta atrás de Aprender siga pausada mientras Ajustes o Privacidad permanezcan abiertos. Para este último caso inserta un control temporal en el DOM de prueba que invoca el manejador existente de Ajustes; ese control no forma parte del producto. La llamada JavaScript de Atrás no equivale a probar el botón del sistema en Android.

`report-privacy-1.4.1.json` registra seis grupos aprobados, los cuatro tamaños, capturas y hashes de los archivos examinados. La ejecución se limita a este cambio; no repite las 180 preguntas históricas. `--check`, también integrado en el build, verifica la igualdad de las salidas `web/privacy.js`, `PRIVACY.md` y `docs/privacidad/index.html` con su fuente. La URL pública principal es la [página de lectura en GitHub](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md); el HTML no implica una publicación en GitHub Pages.

La compilación de 1.4.1, código 9, verifica por separado el AAB y su APK derivado: misma identidad `com.murillo.miautematicas` y certificado de 1.4.0, SDK mínimo 24 y destino/compilación 36, estructura, firma y 17 recursos web idénticos. `../android/release-1.4.1.json` conserva el resultado. No hay una ejecución nueva en Android ni un envío a Play Console.

## Ejecutar la comprobación de la versión 1.3.1

Desde la carpeta del proyecto, con Node.js instalado:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/e2e.cjs
```

El paquete `playwright` se resuelve desde el proyecto. Opcionalmente, `PLAYWRIGHT_MODULE` permite indicar otra instalación del módulo y `QA_CHROME` otro ejecutable de Chromium o Chrome. El navegador y sus dependencias son herramientas de prueba y no forman parte del APK.

## Cobertura del avance y la lógica de los ejercicios

`e2e.cjs` contiene **catorce grupos de comprobaciones** y muestrea 180 preguntas: los cien productos de las tablas individuales, cuarenta preguntas mezcladas y cuarenta divisiones. Conserva los rangos del 1 al 10 en las tablas individuales y del 2 al 9 en mezcla y división; comprueba tres opciones únicas, exactamente una respuesta correcta, puntuación y recompensas. Aprender sigue mostrando diez factores ascendentes y revela la solución a los cinco segundos o al tocar el gato. Cuando la respuesta ya está visible, otro toque al gato avanza; el botón Siguiente conserva esa misma función.

Las comprobaciones con reloj real miden el avance automático de dos segundos después de acertar y la contracción de la barra de cuatro píxeles desde la derecha. La barra debe estar dentro de «Siguiente», junto a su borde inferior. Tras un error, la respuesta equivocada debe mostrarse en rojo y la correcta en verde; la solución permanece visible más allá del tiempo del avance automático y no continúa hasta pulsar el botón.

El reloj controlado permite probar los reintentos de navegación sin retrasos innecesarios. Se comprueba que pulsar «Siguiente» antes de que acabe la barra cancela el temporizador, que una segunda pulsación no salta la pregunta nueva y que la última pregunta no duplica las recompensas. Al pasar la app al fondo o abrir la confirmación de salida se pausa la cuenta atrás de los aciertos y se conserva el tiempo restante. Los fallos siguen esperando una pulsación al volver a la app o cerrar el diálogo; Aprender mantiene su propia pausa.

Se guardan capturas de acierto y fallo a 360 × 780, 390 × 844, 740 × 360 y 568 × 320 píxeles. La prueba exige que «Siguiente» sea accesible, que la barra permanezca dentro de su botón y que no haya desbordamiento horizontal. Inicio se comprueba por separado en siete tamaños de móvil y tableta: todos sus controles deben verse sin desplazamiento. También se conserva la comprobación de estrellas, gato elegido y sonido después de recargar.

Los resultados de la ejecución actual se escriben en `report.json` y `report-web-1.3.1.json`. El informe distingue las 180 preguntas muestreadas de las interacciones adicionales para tiempos, navegación y disposición. Las capturas se generan en `screenshots/` y no se incluyen en el historial Git.

## Comprobación dirigida de los toques en Aprender

```sh
node tests/learn-tap-1.3.1.cjs
```

Esta comprobación dirigida cubre el último cambio de Aprender sin repetir las 180 preguntas de la ejecución amplia. Sus ocho grupos revisan el primer toque para revelar, el segundo para avanzar, el avance tras revelarse automáticamente a los cinco segundos, el botón Siguiente como alternativa y la vuelta a la operación anterior. Los toques al gato se ignoran mientras la app está pausada o hay un diálogo; al volver, el temporizador conserva el tiempo restante. La décima operación termina la tabla y entrega una sola recompensa, que se conserva al recargar.

También comprueba que 10 × 10 = 100 quepa en una pantalla de 320 píxeles de ancho y que revelar la respuesta no desplace la cabecera, la operación ni los controles inferiores. `report-learn-1.3.1.json` registra los resultados y los hashes del código y del CSS examinados. La sección Aprender de `e2e.cjs` queda adaptada para futuras ejecuciones; su informe amplio anterior no se presenta como una repetición posterior a este último cambio.

## Pie de galería y saludo al elegir en 1.3.2

```sh
node tests/gallery-footer-1.3.2.cjs
```

Esta prueba dirigida comprueba que el pie ocupe solo la altura de su contenido y quede junto al borde inferior, con un margen de 6 píxeles en móvil y 8 en tableta. Recorre 320 × 568, 360 × 780, 390 × 844, 393 × 852, 568 × 320, 740 × 360, 768 × 1024 y 1024 × 768: solo se desplazan los gatos, la cabecera y el pie permanecen fijos, Pipa resulta accesible y seleccionarla conserva los demás campos del progreso. Al regresar a Inicio, sus controles siguen visibles sin scroll. Una reserva web simulada de 48 píxeles comprueba que un área segura real siga respetándose.

La selección de Pixel a 320 píxeles de ancho conserva la altura de todas las filas gracias al espacio reservado para dos líneas de subtítulo. El saludo de 900 milisegundos se activa inmediatamente, puede repetirse sobre el mismo gato y vuelve después a la animación habitual. Se comprueban su pausa y reanudación, los gatos bloqueados, ambas preferencias de movimiento reducido y la geometría fija de tarjeta, SVG exterior, cabecera, pie y cuadrícula durante la animación. El scroll se compara al entrar en el evento `click` y después de actualizar la tarjeta, para distinguir la restauración de la app del ajuste previo que puede efectuar el navegador al enfocar un botón.

`report-gallery-footer-1.3.2.json` guarda el resultado y los hashes del código y de ambos archivos CSS examinados. La variable opcional `QA_BASELINE_CSS` permite proporcionar el CSS de 1.3.1 para comparar sus reglas, con un inset simulado de 48 píxeles, frente al diseño actual sin esa reserva duplicada. Esta comparación y el resto de la prueba se ejecutan en Chromium; no acreditan una ejecución nativa de la entrega de insets de Android. No se repite la suite aritmética de 180 preguntas para estos cambios de galería.

## Galería e informes anteriores

`gallery-1.3.cjs` y `report-web-1.3.0.json` conservan la comprobación de la versión 1.3.0: diez tarjetas, desbloqueos de Luna a las 32 estrellas, Copito a las 40, Canela a las 49 y Pipa a las 60; conservación del progreso y selección; y desplazamiento exclusivo de la cuadrícula con cabecera y pie fijos. Los estados de estrellas utilizados para examinar los umbrales son datos de prueba explícitos.

Su regresión breve de los juegos esperaba avance automático tras fallar, que era el comportamiento de 1.3.0. Esa parte del script histórico debe adaptarse antes de reutilizarlo sobre versiones posteriores. Para el comportamiento actual del avance se usa `e2e.cjs`; no se atribuyen los resultados antiguos a la versión nueva.

## Recursos gráficos y sonido

Los recursos pueden comprobarse por separado si se modifican:

```sh
node tests/art-check.cjs
node tests/cat-sound-check.cjs
```

`art-check.cjs` examina los siete atlas locales y sus treinta y seis celdas, además de las pantallas con gatos y la colección. `cat-sound-check.cjs` revisa movimiento, parpadeos, activación y pausa del audio, y renderiza los siete efectos con `OfflineAudioContext` para comprobar que contienen señal sin clipping. Sus resultados en navegador no equivalen a escuchar los efectos en un teléfono.

## Alcance e informes históricos

Los informes `report-web-1.1.0.json`, `art-report-1.1.0.json`, `report-web-1.2.0.json` y `report-web-1.3.0.json` conservan la evidencia de sus respectivas versiones. Las auditorías `native-startup-audit.md` y `native-renderer-audit.md` documentan el trabajo anterior sobre el contenedor Android. Ni esos documentos históricos ni las pruebas web acreditan una nueva ejecución nativa de la versión 1.3.1.

## Estabilidad visual de 1.3.1

`report-home-1.3.1.json` comprueba la tarjeta ampliada y su miniatura en siete tamaños de pantalla, manteniendo Inicio sin scroll. `report-layout-1.3.1.json` registra la corrección posterior de los saltos: 24 combinaciones de tamaño, modo y respuesta, con 601 muestras de geometría, sin variaciones de posición ni tamaño de los elementos medidos. Incluye el brillo suave, pausa, movimiento reducido y el caso 10 × 10 = 100. Estas comprobaciones dirigidas completan la suite aritmética anterior; el último cambio de Aprender se recoge por separado en `report-learn-1.3.1.json`.
