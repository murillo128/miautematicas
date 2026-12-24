# Miautemáticas · 1.7.0

Una pequeña aplicación de Android para aprender las tablas de multiplicar jugando con gatitos. Está en español y funciona completamente sin conexión: las ilustraciones, las animaciones, la tipografía y los efectos de sonido están incluidos en la aplicación. No tiene publicidad, compras, cuentas, analítica ni permisos de red, cámara o micrófono.

La web y el código posterior a la entrega Android 1.7.0 incluyen presentaciones breves para lectores de pantalla. Al explorar la galería puedes conocer a los michis desbloqueados sin tener que seleccionarlos.

## Formato de entrega e instalación

La entrega principal de 1.7.0 es `Miautematicas-1.7.0.aab`, un Android App Bundle firmado para subirlo a Play Console. Un AAB no se instala directamente al abrirlo en el teléfono. El proyecto genera también `Miautematicas-1.7.0.apk` para validación local, que puede instalarse como archivo APK; su generación no significa que se haya publicado la aplicación en Google Play.

Desde 1.4.0, el identificador es **`com.murillo.miautematicas`**, solicitado por el usuario. La versión 1.7.0 mantiene ese identificador y la firma original, y puede actualizar 1.4.x, 1.5.0 y 1.6.x conservando el progreso. La antigua `com.miaumaticas.app`, utilizada hasta 1.3.3, sigue siendo una aplicación separada: ambas pueden coexistir, pero sus estrellas, gatos y ajustes no se trasladan automáticamente. La aplicación conserva el nombre **Miautemáticas** y el icono de la gatita tricolor con «2 × 3».

La configuración de 1.7.0 utiliza código de versión 14, Android mínimo API 24 (Android 7.0), destino API 36 y compilación con la plataforma Android 36. La interfaz necesita una versión actualizada de Android System WebView. Admite teléfonos y tabletas, en vertical y horizontal. El volumen se controla con el volumen multimedia del teléfono; también puedes silenciar la aplicación desde el botón de altavoz o desde Ajustes.

El inicio se adapta al alto disponible para mostrar los cuatro modos, el gato y los accesos a la colección y a los ajustes sin desplazamiento vertical. En horizontal reorganiza esos elementos para aprovechar el ancho. Mientras completas la colección, el círculo lila junto al gato muestra un ovillo de lana coral. El cartel «2 × 3» permanece visible. La tarjeta Tu pandilla de gatitos tiene una miniatura circular ampliada que muestra el personaje completo, y más altura para leer cómodamente el progreso hacia el siguiente gato.

## Los cuatro modos

**Aprender.** Elige una tabla del 1 al 10. Las operaciones aparecen en orden, desde ×1 hasta ×10. La respuesta se oculta durante cinco segundos; al terminar ese tiempo, o al tocar al gatito, se muestra el resultado. Cuando la respuesta está visible, puedes tocar otra vez al gatito o pulsar Siguiente para avanzar. El último toque completa la tabla. También puedes volver a la operación anterior. La cuenta atrás se pausa al abrir el diálogo para salir o al mandar la aplicación al fondo.

**Una tabla.** Elige una tabla del 1 al 10. Sus diez operaciones, desde ×1 hasta ×10, aparecen en orden aleatorio y cada pregunta ofrece tres opciones distintas, con una sola respuesta correcta. No hay límite de tiempo para elegir.

**Todas revueltas.** Diez preguntas por ronda, en orden aleatorio. Los dos factores están entre 2 y 9: no aparecen multiplicaciones por 1 ni por 10, en ninguno de los dos lados. Cada ronda incluye una pregunta de cada tabla del 2 al 9 y otras dos parejas distintas. Las respuestas incorrectas también se toman de productos de esa misma tabla dentro del rango ×2 a ×9.

**Dividir.** Las mismas multiplicaciones se practican al revés: por ejemplo, 24 ÷ 6 = ?. Se ofrecen tres opciones distintas para elegir el cociente. Divisores, cocientes y opciones se mantienen entre 2 y 9; todas las divisiones son exactas y cada ronda tiene diez preguntas.

En los tres modos con opciones hay una sola elección por pregunta. Después de responder se muestra la solución correcta y se bloquean las opciones. Si fallas, tu elección se marca en rojo y la correcta en verde; la solución permanece visible sin límite hasta pulsar Siguiente. Si aciertas, el botón Siguiente contiene una barra de cuatro píxeles integrada en el borde inferior, que se vacía de derecha a izquierda durante dos segundos y después avanza automáticamente. Puedes pulsar el botón para avanzar antes. Tras la décima pregunta indica Ver resultados. La cuenta atrás de los aciertos se pausa al abrir la confirmación para salir o al mandar la aplicación al fondo; al volver continúa desde donde estaba. Salir cancela el avance pendiente. La revelación utiliza un brillo suave, manteniendo fijas las posiciones y los tamaños de la operación, las respuestas y los controles.

## Gatitos y estrellas

Miso te acompaña desde el principio. En Aprender ganas una estrella al completar la tabla. En Una tabla y Todas revueltas ganas una estrella al terminar, dos a partir de cinco aciertos y tres a partir de ocho. Al dividir ganas el doble, es decir, 2, 4 o 6 estrellas. Verás el distintivo ×2 en Inicio y las estrellas violetas al terminar. Todas se suman al mismo contador. Los errores nunca restan estrellas.

Si consigues dos gatitos a la vez, los verás juntos. Si alcanzas dos pasos de un sueño en una ronda, verás las dos escenas seguidas. Puedes continuar aunque cierres la aplicación entre ellas.

Al completar las rondas se guardan en el dispositivo pequeños contadores para repasar las operaciones que más te cuestan. Solo influyen en dos preguntas de Todas revueltas y Dividir. Los aciertos reducen esos contadores. Borrar el progreso en Ajustes también los elimina.

Pixel se desbloquea con 3 estrellas, Nube con 7, Mochi con 12, Chispa con 18, Cacao con 25 y Luna con 32. Después vienen Copito con 42, Canela con 54, Pipa con 69, Shamsa con 88 y Ponyo con 112. Toca cualquier gatito que hayas conseguido en Tu pandilla para elegirlo como compañero.

Si ya habías conseguido un gatito, puedes seguir eligiéndolo aunque ahora se pida un número mayor de estrellas. Las estrellas, los gatitos, las tablas y los ajustes se guardan automáticamente en el dispositivo. Para conservarlos, actualiza desde el mismo canal sin desinstalar. Borrar el progreso desde Ajustes restablece también la colección.

En la galería solo se desplaza la cuadrícula de gatitos. La cabecera con navegación y contador, y el pie con las recompensas, permanecen visibles. El pie se ajusta a la altura de su texto y queda junto al borde inferior del contenido, con un pequeño margen sobre la navegación de Android. Se corrige el espacio que algunas versiones de WebView añadían por segunda vez para la barra del sistema. Al elegir un compañero se conserva la posición de la galería: aparece el tick y el gato celebra inmediatamente con un saludo alegre y dos pequeños saltitos dentro de su tarjeta. La celebración dura 900 milisegundos, vuelve después a su animación habitual y respeta el ajuste de movimiento reducido.

Los personajes tienen ilustraciones de estilo peluche, con textura suave, ojos grandes y tres expresiones. Parpadean, respiran suavemente, saludan y dan saltitos al acertar. Los sonidos son maullidos sintetizados y pequeñas melodías originales. Los ajustes permiten desactivar sonidos y movimiento; también se respeta la preferencia del dispositivo de reducir animaciones.

## Los sueños de la pandilla

Desde la versión 1.6.2, Ponyo tiene la mirada más suave. La verás parpadear, levantar la patita para saludarte y posar en la foto de familia. Su nueva carita la acompaña en cada paso de su aventura como oceanógrafa, desde la orilla hasta el fondo del mar.

Al reunir a los doce gatitos verás primero al último que has descubierto y después una foto de toda la pandilla. Si ya tenías la colección completa y aún no has empezado los sueños, la foto aparecerá al abrir la actualización. Pulsa **Continuar** para descubrir qué sueña cada michi. Hasta ese momento se mantienen los retratos originales y el ovillo.

Elige un michi en la galería. Las estrellas de las rondas que termines a partir de ahora se suman a su camino y a tu total de siempre. Cada compañero tiene cuatro metas, con **3, 8, 15 y 24 estrellas acumuladas**. Por ejemplo, si Miso tiene dos y gana tres, celebra su primer paso y ya tiene cinco de las ocho que necesita para el segundo. Puedes cambiar de compañero sin perder el progreso de ninguno.

La galería muestra la profesión, el paso actual y cuántas estrellas faltan. Cada paso tiene un retrato, un objeto y una escena ilustrada. Cuando se completa el cuarto, puedes elegir a otro michi o seguir jugando con el mismo y sumar estrellas al total.

## Privacidad

Abre **Ajustes → Política de privacidad** para leer el texto completo sin conexión. La cabecera y el botón Volver a Ajustes permanecen visibles mientras desplazas el texto. Ese botón, Atrás y Escape regresan a Ajustes, con su foco y desplazamiento conservados. Consultar la política no cambia las estrellas, los gatos, las tablas ni las preferencias.

La [política pública de Miautemáticas](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) ofrece la misma información en una página de lectura de GitHub: datos guardados localmente, uso, conservación y borrado, menores y contacto del desarrollador. La aplicación no abre GitHub automáticamente; las direcciones incluidas en su lector son texto seleccionable para consultarlas fuera de la app.

## Estructura del proyecto

`web/` contiene la aplicación completa: `index.html`, el comportamiento en `app.js`, los estilos en `styles.css`, el componente de personajes en `cats.js`, sus animaciones en `cat-assets.css` y el sonido Web Audio en `sounds.js`. Los doce gatitos originales están en siete atlas PNG de `web/art/`. El código de los sueños vive en `dreams.js` y `dreams.css`. El script `scripts/prepare-dreams.py` genera `dream-catalog.js` y copia los recursos de cada paso a `web/art/dreams/`. La tipografía Nunito y su licencia OFL se incluyen en `web/fonts/`.

La política tiene una única fuente, `privacy/policy.json`. `python3 scripts/render-privacy.py` genera `web/privacy.js`, `PRIVACY.md` y `docs/privacidad/index.html`; el HTML también está disponible en GitHub Pages. La compilación ejecuta `python3 scripts/render-privacy.py --check` y se detiene si las copias no coinciden con la fuente.

`android/` contiene la actividad Java, el manifiesto y los iconos. La actividad de la nueva identidad está en `android/src/com/murillo/miautematicas/MainActivity.java` y carga únicamente los recursos incluidos en la aplicación mediante el mismo origen local interceptado; no necesita servidor ni conexión. No expone un puente JavaScript con acceso a funciones nativas ni utiliza dependencias de interfaz externas.

Para compilar en Linux o WSL se necesitan Java 17+, Python 3, `curl` y `unzip`. Ejecuta `./build-bundle.sh` para producir el AAB destinado a Play Console y su APK universal de validación; `./build-android.sh` permite preparar únicamente un APK. Los resultados se escriben en `dist/`; los scripts fijan las herramientas y utilizan la plataforma Android 36. Encontrarás los detalles en `android/README-ANDROID.md`.

El repositorio público excluye `android/signing/`: restaura la clave original y su contraseña desde la copia privada antes de compilar. Si no están disponibles, los scripts se detienen al principio sin generar otra clave. Conserva esos archivos para futuras actualizaciones de la nueva identidad y no publiques su contenido. La versión 1.7.0 utiliza el certificado original recuperado en 1.4.0; el resultado de esta entrega figura en `android/release-1.7.0.json`.

## Comprobaciones y límites

Las pruebas de 1.7.0 cubren las 180 preguntas de la prueba de juego, los 48 hitos, la galería, los recursos sin conexión y la migración de partidas antiguas en Chromium. Los informes anteriores conservan su alcance histórico.

La prueba dirigida `tests/privacy-1.4.1.cjs` supera seis grupos en Chromium: lectura íntegra offline, desplazamiento exclusivo del texto en cuatro tamaños, navegación y foco, conservación del progreso, tratamiento literal del texto y pausa del temporizador. También comprueba que no haya solicitudes externas ni errores de carga. El informe es `tests/report-privacy-1.7.0.json`; la ruta de Atrás se comprueba invocando el manejador JavaScript, sin ejecutar Android.

La compilación de 1.7.0 verificó la estructura y firma del AAB, el certificado original, la identidad y los niveles de SDK. También comprobó el APK universal derivado, su actividad de arranque en DEX y la coincidencia de los 167 recursos web incluidos. Los recibos son `dist/bundle-info.json`, `dist/build-info.json` y el resumen versionado `android/release-1.7.0.json`. Las comprobaciones de empaquetado son independientes de la revisión de Google Play.

Las pruebas de interfaz se ejecutan con Chrome for Testing, sobre los mismos archivos que incluye el APK. El informe funcional de la 1.2.0 conserva las pruebas de 180 preguntas, los factores del 2 al 9, las tres opciones, el avance de dos segundos tras ambas clases de respuesta, la pausa y cancelación del temporizador y que Inicio quepa sin scroll. Las comprobaciones específicas de la 1.3.0 revisan los diez gatos, sus desbloqueos, la selección y el progreso existentes, el desplazamiento exclusivo de la galería y una regresión breve de los juegos. La regresión de la 1.3.1 vuelve a comprobar las operaciones y añade la espera manual tras los errores, el botón con barra integrada, el avance anticipado y la ausencia de preguntas saltadas o recompensas duplicadas. Los informes de las versiones anteriores se conservan como antecedentes, sin atribuirles pruebas nuevas.

Durante el desarrollo de la versión 1.1.0 también se instaló la 1.0.0 en un emulador Android 15 y se reprodujo el cierre original: una excepción al solicitar el controlador de barras antes de crear la vista de la ventana. Ese orden está corregido desde la 1.1.0. Se comprobó la actualización con la misma identidad y firma. La prueba completa del juego dentro de Android no pudo completarse: el WebView del emulador falló posteriormente en la comprobación de su snapshot V8, antes de ejecutar el JavaScript del juego, y el sistema emulado sufrió tiempos de espera. Los informes `tests/native-startup-audit.md` y `tests/native-renderer-audit.md` conservan esa evidencia histórica. La versión 1.3.2 corrigió el tratamiento de los márgenes de las barras en el contenedor nativo, con la revisión documentada en `tests/native-insets-audit-1.3.2.md`. La 1.3.3 conservó ese código sin una nueva ejecución nativa.

En Android 8 o posterior, la aplicación también gestiona explícitamente una interrupción del proceso de WebView: retira la vista dañada y muestra una pantalla nativa con un gatito y el botón «Volver a abrir». No hay un bucle de reintentos automáticos; volver a abrir requiere pulsar el botón. El progreso guardado permanece en el dispositivo. Esta recuperación se revisó y compiló en versiones anteriores; su interacción visual no se verificó en aquel entorno Android.
