# Pruebas de Miautemáticas

Las comprobaciones funcionales utilizan Chromium y Playwright sobre los archivos web incluidos en la aplicación. Cada script inicia y cierra su propio servidor local; no es necesario publicar la aplicación. La instalación y el audio en un teléfono Android se verifican por separado.

## Ejecutar la comprobación de la versión 1.3.0

Desde la carpeta del proyecto, con Node.js instalado:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/gallery-1.3.cjs
```

El paquete `playwright` se resuelve desde el proyecto. Opcionalmente, `PLAYWRIGHT_MODULE` permite indicar otra instalación del módulo y `QA_CHROME` otro ejecutable de Chromium o Chrome. El navegador y sus dependencias son herramientas de prueba y no forman parte del APK.

## Cobertura de la galería y los diez gatitos

`gallery-1.3.cjs` contiene **ocho grupos de comprobaciones** centrados en los cambios de esta versión. Carga un progreso válido de la versión anterior y comprueba que se conserven sus estrellas, tablas, preferencias y gato seleccionado. Verifica las diez tarjetas y los cuatro nuevos límites de desbloqueo: Luna a las 32 estrellas, Copito a las 40, Canela a las 49 y Pipa a las 60. Para cada uno comprueba el estado bloqueado una estrella antes, el desbloqueo exacto y la conservación de la elección al recargar. Además, completa Aprender para pasar de 31 a 32 estrellas y confirmar el desbloqueo natural de Luna.

La prueba decodifica los tres PNG adicionales y revisa sus doce celdas, que deben contener imágenes distintas y zonas transparentes. Comprueba que cada tarjeta use su personaje y que los diez identificadores estén disponibles. Los valores de estrellas utilizados para examinar los umbrales y mostrar todos los gatos son estados de prueba explícitos, no progreso obtenido por una persona.

La disposición se comprueba a 320 × 568, 393 × 852, 740 × 360, 568 × 320, 768 × 1024 y 1024 × 768 píxeles. La rueda del navegador desplaza la cuadrícula; se exige que cabecera y pie mantengan su posición y que la página no se desplace. La última tarjeta debe verse completa, recibir el toque y mantener el desplazamiento y el foco tras seleccionarla. Inicio debe seguir mostrando todos sus controles sin desplazamiento. Se guardan capturas de la parte superior e inferior de la galería en esos tamaños.

La regresión breve de los juegos realiza **seis elecciones**, una correcta y otra incorrecta por modo. Comprueba los rangos, las opciones, la solución y el bloqueo de los botones; mide cinco avances con reloj real y sale de la última pregunta durante la respuesta para comprobar que su temporizador no sustituya la galería. No repite las 180 preguntas de la comprobación anterior.

Los resultados actuales están en `report.json` y `report-web-1.3.0.json`. El informe declara su alcance, los estados de prueba, los tiempos observados y los resultados de cada grupo. Las capturas se generan en `screenshots/` y no se incluyen en el paquete del proyecto.

## Regresión completa y recursos gráficos

La suite amplia sigue disponible para cambios en la lógica de los ejercicios:

```sh
node tests/e2e.cjs
```

Comprueba once grupos y 180 preguntas: los cien productos de las tablas individuales, cuarenta preguntas mezcladas y cuarenta divisiones. Incluye la barra de cuatro píxeles, los dos segundos de avance automático, la puntuación y las recompensas, las pausas de los dos temporizadores, la navegación y la persistencia. El resultado previo está conservado en `report-web-1.2.0.json`; ejecutar el script de nuevo genera el informe para la versión activa.

Los recursos pueden comprobarse por separado si se modifican:

```sh
node tests/art-check.cjs
node tests/cat-sound-check.cjs
```

`art-check.cjs` examina los seis atlas locales y sus treinta celdas, además de las pantallas con gatos y la colección. `cat-sound-check.cjs` revisa movimiento, parpadeos, activación y pausa del audio, y renderiza los siete efectos con `OfflineAudioContext` para comprobar que contienen señal sin clipping. Sus resultados en navegador no equivalen a escuchar los efectos en un teléfono.

## Alcance e informes históricos

Los informes `report-web-1.1.0.json`, `art-report-1.1.0.json` y `report-web-1.2.0.json` conservan la evidencia de sus respectivas versiones. Las auditorías `native-startup-audit.md` y `native-renderer-audit.md` documentan el trabajo anterior sobre el contenedor Android. Ni esos documentos históricos ni las pruebas web acreditan una nueva ejecución nativa de la versión 1.3.0.
