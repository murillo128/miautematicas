# Miautemáticas · 1.4.1

Una pequeña aplicación de Android para aprender las tablas de multiplicar jugando con gatitos. Está en español y funciona completamente sin conexión: las ilustraciones, las animaciones, la tipografía y los efectos de sonido están incluidos en la aplicación. No tiene publicidad, compras, cuentas, analítica ni permisos de red, cámara o micrófono.

## Formato de entrega e instalación

La entrega principal de 1.4.1 es `Miautematicas-1.4.1.aab`, un Android App Bundle firmado para subirlo a Play Console. Un AAB no se instala directamente al abrirlo en el teléfono. El proyecto genera también `Miautematicas-1.4.1.apk` para validación local, que puede instalarse como archivo APK; su generación no significa que se haya publicado la aplicación en Google Play.

Desde 1.4.0, el identificador es **`com.murillo.miautematicas`**, solicitado por el usuario. La versión 1.4.1 mantiene ese identificador y la firma original, y puede actualizar 1.4.0 conservando el progreso. La antigua `com.miaumaticas.app`, utilizada hasta 1.3.3, sigue siendo una aplicación separada: ambas pueden coexistir, pero sus estrellas, gatos y ajustes no se trasladan automáticamente. La aplicación conserva el nombre **Miautemáticas** y el icono de la gatita tricolor con «2 × 3».

La configuración de 1.4.1 utiliza código de versión 9, Android mínimo API 24 (Android 7.0), destino API 36 y compilación con la plataforma Android 36. La interfaz necesita una versión actualizada de Android System WebView. Admite teléfonos y tabletas, en vertical y horizontal. El volumen se controla con el volumen multimedia del teléfono; también puedes silenciar la aplicación desde el botón de altavoz o desde Ajustes.

El inicio se adapta al alto disponible para mostrar los cuatro modos, el gato y los accesos a la colección y a los ajustes sin desplazamiento vertical. En horizontal reorganiza esos elementos para aprovechar el ancho. El círculo lila junto al gato muestra un ovillo de lana coral; el cartel «2 × 3» permanece visible. La tarjeta Tu pandilla de gatitos tiene una miniatura circular ampliada que muestra el personaje completo, y más altura para leer cómodamente el progreso hacia el siguiente gato.

## Los cuatro modos

**Aprender.** Elige una tabla del 1 al 10. Las operaciones aparecen en orden, desde ×1 hasta ×10. La respuesta se oculta durante cinco segundos; al terminar ese tiempo, o al tocar al gatito, se muestra el resultado. Cuando la respuesta está visible, puedes tocar otra vez al gatito o pulsar Siguiente para avanzar. El último toque completa la tabla. También puedes volver a la operación anterior. La cuenta atrás se pausa al abrir el diálogo para salir o al mandar la aplicación al fondo.

**Una tabla.** Elige una tabla del 1 al 10. Sus diez operaciones, desde ×1 hasta ×10, aparecen en orden aleatorio y cada pregunta ofrece tres opciones distintas, con una sola respuesta correcta. No hay límite de tiempo para elegir.

**Todas revueltas.** Diez preguntas por ronda, en orden aleatorio. Los dos factores están entre 2 y 9: no aparecen multiplicaciones por 1 ni por 10, en ninguno de los dos lados. Cada ronda incluye una pregunta de cada tabla del 2 al 9 y otras dos parejas distintas. Las respuestas incorrectas también se toman de productos de esa misma tabla dentro del rango ×2 a ×9.

**Dividir.** Las mismas multiplicaciones se practican al revés: por ejemplo, 24 ÷ 6 = ?. Se ofrecen tres opciones distintas para elegir el cociente. Divisores, cocientes y opciones se mantienen entre 2 y 9; todas las divisiones son exactas y cada ronda tiene diez preguntas.

En los tres modos con opciones hay una sola elección por pregunta. Después de responder se muestra la solución correcta y se bloquean las opciones. Si fallas, tu elección se marca en rojo y la correcta en verde; la solución permanece visible sin límite hasta pulsar Siguiente. Si aciertas, el botón Siguiente contiene una barra de cuatro píxeles integrada en el borde inferior, que se vacía de derecha a izquierda durante dos segundos y después avanza automáticamente. Puedes pulsar el botón para avanzar antes. Tras la décima pregunta indica Ver resultados. La cuenta atrás de los aciertos se pausa al abrir la confirmación para salir o al mandar la aplicación al fondo; al volver continúa desde donde estaba. Salir cancela el avance pendiente. La revelación utiliza un brillo suave, manteniendo fijas las posiciones y los tamaños de la operación, las respuestas y los controles.

## Gatitos y estrellas

Miso acompaña desde el principio. Al completar una tabla en Aprender se gana una estrella. Al terminar una ronda de preguntas se gana siempre al menos una; cinco aciertos dan dos estrellas y ocho dan tres. Los errores muestran la solución con un mensaje amable y no restan estrellas.

Pixel se desbloquea con 3 estrellas, Nube con 7, Mochi con 12, Chispa con 18 y Cacao con 25. La colección llega ahora a diez gatos: Luna, negra, se desbloquea con 32; Copito, blanco, con 40; Canela, siamés, con 49; y Pipa, atigrada, con 60. Toca un gatito desbloqueado en Tu pandilla para elegirlo como compañero. Las estrellas, los gatitos, las tablas recorridas y los ajustes se guardan automáticamente en el dispositivo. Desinstalar la aplicación borra esos datos. Desde Ajustes se puede borrar el progreso mediante una confirmación.

En la galería solo se desplaza la cuadrícula de gatitos. La cabecera con navegación y contador, y el pie con las recompensas, permanecen visibles. El pie se ajusta a la altura de su texto y queda junto al borde inferior del contenido, con un pequeño margen sobre la navegación de Android. Se corrige el espacio que algunas versiones de WebView añadían por segunda vez para la barra del sistema. Al elegir un compañero se conserva la posición de la galería: aparece el tick y el gato celebra inmediatamente con un saludo alegre y dos pequeños saltitos dentro de su tarjeta. La celebración dura 900 milisegundos, vuelve después a su animación habitual y respeta el ajuste de movimiento reducido.

Los personajes tienen ilustraciones de estilo peluche, con textura suave, ojos grandes y tres expresiones. Parpadean, respiran suavemente, saludan y dan saltitos al acertar. Los sonidos son maullidos sintetizados y pequeñas melodías originales. Los ajustes permiten desactivar sonidos y movimiento; también se respeta la preferencia del dispositivo de reducir animaciones.

## Privacidad

Abre **Ajustes → Política de privacidad** para leer el texto completo sin conexión. La cabecera y el botón Volver a Ajustes permanecen visibles mientras desplazas el texto. Ese botón, Atrás y Escape regresan a Ajustes, con su foco y desplazamiento conservados. Consultar la política no cambia las estrellas, los gatos, las tablas ni las preferencias.

La [política pública de Miautemáticas](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) ofrece la misma información en una página de lectura de GitHub: datos guardados localmente, uso, conservación y borrado, menores y contacto del desarrollador. La aplicación no abre GitHub automáticamente; las direcciones incluidas en su lector son texto seleccionable para consultarlas fuera de la app.

## Estructura del proyecto

`web/` contiene la aplicación completa: `index.html`, el comportamiento en `app.js`, los estilos en `styles.css`, el componente de personajes en `cats.js`, sus animaciones en `cat-assets.css` y el sonido Web Audio en `sounds.js`. Las ilustraciones originales generadas para los diez gatitos están en `web/art/`: tres atlas PNG para los seis personajes iniciales y otros tres para los cuatro nuevos, con transparencia real y estados de ojos abiertos, parpadeo y celebración. La tipografía Nunito y su licencia OFL se incluyen en `web/fonts/`.

La política tiene una única fuente, `privacy/policy.json`. `python3 scripts/render-privacy.py` genera `web/privacy.js`, `PRIVACY.md` y `docs/privacidad/index.html`; este último queda preparado para un alojamiento opcional, sin activar GitHub Pages. La compilación ejecuta `python3 scripts/render-privacy.py --check` y se detiene si las copias no coinciden con la fuente.

`android/` contiene la actividad Java, el manifiesto y los iconos. La actividad de la nueva identidad está en `android/src/com/murillo/miautematicas/MainActivity.java` y carga únicamente los recursos incluidos en la aplicación mediante el mismo origen local interceptado; no necesita servidor ni conexión. No expone un puente JavaScript con acceso a funciones nativas ni utiliza dependencias de interfaz externas.

Para compilar en Linux o WSL se necesitan Java 17+, Python 3, `curl` y `unzip`. Ejecuta `./build-bundle.sh` para producir el AAB destinado a Play Console y su APK universal de validación; `./build-android.sh` permite preparar únicamente un APK. Los resultados se escriben en `dist/`; los scripts fijan las herramientas y utilizan la plataforma Android 36. Encontrarás los detalles en `android/README-ANDROID.md`.

El repositorio público excluye `android/signing/`: restaura la clave original y su contraseña desde la copia privada antes de compilar. Si no están disponibles, los scripts se detienen al principio sin generar otra clave. Conserva esos archivos para futuras actualizaciones de la nueva identidad y no publiques su contenido. La versión 1.4.1 utiliza el certificado original recuperado en 1.4.0; el resultado de esta entrega figura en `android/release-1.4.1.json`.

## Comprobaciones y límites

El proyecto incluye pruebas de interacción para la cuenta atrás, los modos de juego, la aritmética, las respuestas, el avance automático o por botón al acertar, la espera manual después de fallar, las recompensas, la persistencia, la pausa al pasar al fondo y los tamaños de pantalla. El informe funcional amplio de 1.3.1 se conserva en `tests/report.json`; la comprobación de la galería de 1.3.2 se encuentra en `tests/report-gallery-footer-1.3.2.json`. La revisión web del ovillo de Inicio, anterior a 1.3.3, se documenta en `tests/home-yarn-review.md`. Estos resultados conservan su alcance histórico y no se presentan como una nueva ejecución completa para 1.4.1.

La prueba dirigida `tests/privacy-1.4.1.cjs` supera seis grupos en Chromium: lectura íntegra offline, desplazamiento exclusivo del texto en cuatro tamaños, navegación y foco, conservación del progreso, tratamiento literal del texto y pausa del temporizador. También comprueba que no haya solicitudes externas ni errores de carga. El informe es `tests/report-privacy-1.4.1.json`; la ruta de Atrás se comprueba invocando el manejador JavaScript, sin ejecutar Android.

La compilación de 1.4.1 verificó la estructura y firma del AAB, el certificado original, la identidad y los niveles de SDK. También comprobó el APK universal derivado, su actividad de arranque en DEX y la coincidencia de los 17 recursos web incluidos. Los recibos son `dist/bundle-info.json`, `dist/build-info.json` y el resumen versionado `android/release-1.4.1.json`. La versión 1.4.1 no se ha ejecutado en Android ni se ha enviado a Play Console; estas comprobaciones no acreditan su aceptación en Google Play.

Las pruebas de interfaz se ejecutan con Chrome for Testing, sobre los mismos archivos que incluye el APK. El informe funcional de la 1.2.0 conserva las pruebas de 180 preguntas, los factores del 2 al 9, las tres opciones, el avance de dos segundos tras ambas clases de respuesta, la pausa y cancelación del temporizador y que Inicio quepa sin scroll. Las comprobaciones específicas de la 1.3.0 revisan los diez gatos, sus desbloqueos, la selección y el progreso existentes, el desplazamiento exclusivo de la galería y una regresión breve de los juegos. La regresión de la 1.3.1 vuelve a comprobar las operaciones y añade la espera manual tras los errores, el botón con barra integrada, el avance anticipado y la ausencia de preguntas saltadas o recompensas duplicadas. Los informes de las versiones anteriores se conservan como antecedentes, sin atribuirles pruebas nuevas.

Durante el desarrollo de la versión 1.1.0 también se instaló la 1.0.0 en un emulador Android 15 y se reprodujo el cierre original: una excepción al solicitar el controlador de barras antes de crear la vista de la ventana. Ese orden está corregido desde la 1.1.0. Se comprobó la actualización con la misma identidad y firma. La prueba completa del juego dentro de Android no pudo completarse: el WebView del emulador falló posteriormente en la comprobación de su snapshot V8, antes de ejecutar el JavaScript del juego, y el sistema emulado sufrió tiempos de espera. Los informes `tests/native-startup-audit.md` y `tests/native-renderer-audit.md` conservan esa evidencia histórica. La versión 1.3.2 corrigió el tratamiento de los márgenes de las barras en el contenedor nativo, con la revisión documentada en `tests/native-insets-audit-1.3.2.md`. La 1.3.3 conservó ese código sin una nueva ejecución nativa.

En Android 8 o posterior, la aplicación también gestiona explícitamente una interrupción del proceso de WebView: retira la vista dañada y muestra una pantalla nativa con un gatito y el botón «Volver a abrir». No hay un bucle de reintentos automáticos; volver a abrir requiere pulsar el botón. El progreso guardado permanece en el dispositivo. Esta recuperación se revisó y compiló en versiones anteriores; su interacción visual no se verificó en aquel entorno Android.
