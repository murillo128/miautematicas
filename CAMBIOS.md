# Cambios de Miautemáticas

## Web · Resultados en una pantalla

Al terminar una ronda, el retrato y los márgenes se adaptan al espacio que dejan las barras del navegador. Así se ven el premio y los botones juntos, incluso si se desbloquean dos gatitos. En horizontal, cuando hay poca altura, los botones se colocan en una fila.

## 1.7.1 · Los gatitos se presentan con TalkBack

Los doce gatitos se presentan en primera persona. Cada uno cuenta cómo es, con detalles de su pelaje, sus rasgos y una pequeña anécdota. Al desbloquear un gato, su presentación se asocia al retrato para que no se copie al seleccionar el mensaje. También se puede escuchar al recorrer la galería, incluso durante los sueños. Las presentaciones quedan fuera de las preguntas y de las tarjetas bloqueadas. Se mantienen los gráficos, los botones y los tiempos del juego.

Android conserva el paquete `com.murillo.miautematicas` y la firma de subida original. El código de versión es 15. [Novedades para Play Console](android/release-notes-1.7.1-es-ES.txt).

## 1.7.0 · ¡Doble de estrellas!

La tarjeta Dividir indica la recompensa doble con una estrella violeta y el distintivo ×2. Las estrellas aparecen por parejas al terminar la ronda. Se ganan 2 con hasta 4 aciertos, 4 con 5 a 7 aciertos y 6 con 8 a 10 aciertos. Si una ronda desbloquea dos gatitos, aparecen juntos. Si alcanza dos hitos de una profesión, se muestran ambas escenas en orden, incluso al cerrar y volver a abrir el juego entre las dos.

Todas revueltas y Dividir siguen pasando por las ocho tablas del 2 al 9. Las dos preguntas restantes se eligen con una ligera preferencia por las operaciones que más cuestan. Cada acierto reduce esa preferencia. Los contadores se guardan solo en el dispositivo y se restablecen al borrar el progreso.

Android conserva el paquete `com.murillo.miautematicas` y la firma de subida, con código de versión 14. La edición web actualiza su copia sin conexión. Se mantienen los desbloqueos, las estrellas y los avances anteriores.

## 1.6.2 · La nueva mirada de Ponyo

Ponyo conserva su nariz chata y sus ojos color miel, ahora con una expresión más tranquila. La nueva carita aparece en el saludo, el parpadeo, el retrato en reposo y la foto de los doce gatitos. También se han renovado los cuatro retratos, las escenas y las tarjetas de su sueño «El océano de Ponyo». La escafandra sigue cubriendo las dos orejas.

Android conserva el paquete `com.murillo.miautematicas` y la firma de subida original, con código de versión 13. La web actualiza las imágenes sin conexión. Se mantienen los gatos desbloqueados, las estrellas, el progreso de cada sueño y los ajustes.

La [ficha de Google Play](store-listing/README.md) mantiene la portada «Multiplica la diversión» y presenta los cuatro modos de práctica antes de la colección. Se actualizan la descripción completa, las 20 capturas, los textos alternativos y las notas de versión. El paquete de la tienda se distribuye por separado.

## 1.6.1 · Dos cascos a medida

Nube y Ponyo ya pueden llevar las orejas dentro de sus escafandras. El cristal se adapta a la forma de cada oreja en el retrato y en la escena del cuarto paso. Se actualizan también las láminas de la colección. Se conservan las partidas, los desbloqueos y las reglas de las estrellas.

La edición Android mantiene el paquete `com.murillo.miautematicas` y la firma de subida original, con código 12. La edición web mantiene el enlace de pruebas y su partida independiente.

## Pruebas de la edición web de 1.6.0

Se pueden recorrer los descubrimientos de la pandilla y las felicitaciones de cada profesión desde una partida web de pruebas independiente. El enlace normal, los datos de juego existentes y los paquetes de Android se mantienen.

## 1.6.0 · Los sueños de la pandilla

Se conservan los doce gatitos, los umbrales de 1.5.0, las rondas y las partidas guardadas. Los sueños se presentan después del último gatito y de una foto de los doce. En las partidas que ya tenían la colección completa, la bienvenida aparece al abrir la actualización. Al pulsar Continuar, la galería muestra las profesiones y el progreso individual.

Cada camino tiene cuatro pasos ilustrados a las 3, 8, 15 y 24 estrellas. Solo cuentan las nuevas rondas con el compañero elegido. La ronda en la que se consigue el último gatito se reserva para la colección. Se puede cambiar de michi o recuperar una felicitación interrumpida sin duplicar la recompensa.

Android mantiene `com.murillo.miautematicas` y el certificado original, con código 11. El AAB y el APK incluyen 166 archivos web. En Chromium se comprobaron los 48 hitos, 294 diseños de bienvenida y felicitación en seis tamaños, la migración de partidas, las 180 preguntas de regresión y la disponibilidad de las imágenes sin conexión en la web instalable.

## Actualización de la web de 1.5.0

Las dos direcciones públicas comparten la colección de doce gatitos. La nueva página `actualizar.html` permite renovar una copia de diez incluso con otra pestaña abierta. Las siguientes actualizaciones se preparan en segundo plano y la pantalla se recarga al regresar al inicio. Se conserva el progreso guardado en cada instalación.

## 1.5.0

Shamsa y Ponyo completan la colección de doce gatitos en Android y en la web. Ponyo recupera el gesto serio de su primera versión publicada. Se mantienen los siete primeros umbrales. Para los cinco últimos hacen falta 42, 54, 69, 88 y 112 estrellas respectivamente. Las recompensas de las rondas se mantienen.

La partida conserva cada gatito conseguido, incluso si cambia de posición. Las partidas de Android 1.4.x incluyen hasta Pipa. La web anterior también permitía desbloquear a Ponyo con 70 estrellas y a Shamsa con 82. Ambas ediciones conservan la selección, las estrellas, las tablas y las preferencias. La política de privacidad explica el guardado local de la colección.

El AAB y el APK derivado usan el identificador `com.murillo.miautematicas`, el código 10 y el certificado de subida original. Se verificaron los paquetes y se probaron las dos rutas de migración en Chromium. No se ha ejecutado el APK en un dispositivo Android.

## 1.4.1

Ajustes incorpora la política de privacidad completa, disponible sin conexión. Solo se desplaza el texto; la cabecera y el pie con Volver a Ajustes permanecen fijos. El botón, Atrás y Escape regresan a Ajustes y restauran su foco y desplazamiento, conservando el progreso y las preferencias.

La política se mantiene en `privacy/policy.json`. `python3 scripts/render-privacy.py` genera la copia local `web/privacy.js`, la [página pública de lectura en GitHub](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) y el HTML `docs/privacidad/index.html`, preparado para alojamiento opcional. GitHub Pages no está activado. La compilación ejecuta `--check` para impedir que estas copias queden desincronizadas.

La versión pasa a `1.4.1`, código `9`, con el mismo identificador `com.murillo.miautematicas`, certificado original y almacenamiento de 1.4.0; puede actualizar esa versión conservando sus datos. Se mantienen Android mínimo API 24 y destino y compilación API 36. La prueba web dirigida supera seis grupos y cuatro tamaños de pantalla; el AAB y su APK derivado superan las verificaciones de estructura, firma y contenido, con 17 recursos web idénticos a la fuente. La evidencia está en `tests/report-privacy-1.4.1.json` y `android/release-1.4.1.json`. No se ha ejecutado esta versión en Android ni se ha enviado a Play Console.

## 1.4.0

Se incorpora un Android App Bundle firmado para Play Console, con `versionName="1.4.0"`, `versionCode="8"`, Android mínimo API 24 y SDK de destino y compilación API 36. `./build-bundle.sh` genera el AAB como entrega principal y un APK universal derivado para validación; `./build-android.sh` permite generar únicamente el APK.

Por petición expresa del usuario, el identificador cambia de `com.miaumaticas.app` a **`com.murillo.miautematicas`**. Android lo considera una aplicación separada: no actualiza las instalaciones anteriores y sus datos no se migran automáticamente. Se mantienen el origen local del WebView, las claves de almacenamiento y el esquema del progreso dentro de la nueva aplicación, así como la interfaz y el ovillo de 1.3.3.

Se recuperó la clave original y se conservó su certificado. Los scripts se detienen al principio si falta: se elimina la generación automática de una clave distinta. La compilación de 1.4.0 superó la validación de estructura con bundletool, la comprobación estricta de firma del AAB y la verificación del APK derivado, incluida la actividad de arranque en DEX y la coincidencia de los 16 recursos web. Los recibos se guardan en `dist/bundle-info.json` y `dist/build-info.json`. No se ha ejecutado esta versión en Android ni se ha enviado a Play Console; los informes funcionales anteriores mantienen su alcance histórico.

## 1.3.3

El círculo lila junto al gato de Inicio contiene un ovillo de lana coral, con el diseño aprobado en la vista previa. Sustituye la cruz decorativa que podía parecer un botón de cerrar, sin repetir la huella de la cabecera. Se conservan el cartel «2 × 3», las posiciones y las animaciones del gato. El nuevo APK incluye el ovillo como recurso local y conserva el paquete, la firma y el progreso de las versiones anteriores. Se mantienen los ajustes de la galería y las celebraciones al seleccionar un gato de 1.3.2.

## 1.3.2

El pie de la galería se ajusta a su texto, queda alineado abajo y utiliza márgenes más pequeños. La zona de gatos aprovecha el espacio restante; la cabecera y el pie permanecen fijos. El contenedor Android deja de reenviar al WebView los márgenes de las barras del sistema que ya ha aplicado como padding, evitando una segunda reserva de espacio y el hueco inferior en WebView recientes. Los cambios de orientación reciben los valores actualizados; en Android 11 o posterior se conservan los demás tipos de margen, incluido el teclado.

Al seleccionar un gato desbloqueado, el tick aparece junto a una celebración inmediata de 900 milisegundos: una expresión alegre y dos pequeños saltitos. La tarjeta conserva su tamaño y su posición, la galería mantiene el desplazamiento y el gato vuelve después a su saludo habitual. Volver a tocarlo repite la celebración. Se respetan la pausa y las preferencias de movimiento reducido; los gatos bloqueados siguen indicando las estrellas necesarias.

Se mantienen el paquete, la firma original, los diez compañeros, las reglas de juego y el progreso de las versiones anteriores. Las pruebas web de la galería y la revisión del cambio nativo se documentan por separado; no se atribuye a esta versión una ejecución en un dispositivo Android.

## 1.3.1

En Aprender, tocar al michi muestra la respuesta; volver a tocarlo pasa a la siguiente operación. Si la respuesta ya apareció al cumplirse los cinco segundos, el toque avanza directamente. El botón Siguiente y la vuelta a la operación anterior siguen disponibles. El último toque completa la tabla.

Después de un error, la respuesta elegida aparece en rojo y la correcta en verde. La solución permanece visible hasta pulsar Siguiente, sin cuenta atrás. Al acertar también aparece Siguiente, con una barra de cuatro píxeles integrada en el borde inferior: se vacía de derecha a izquierda durante dos segundos y avanza automáticamente, o permite avanzar antes al pulsar el botón. Tras la última pregunta el botón muestra Ver resultados.

En Inicio, la tarjeta Tu pandilla de gatitos gana altura y la miniatura circular es más grande. El personaje se centra completo dentro del círculo, sin recortar las orejas, las patas ni la cola. Se adapta a los formatos compactos y horizontales para mantener la pantalla principal sin scroll.

Al revelar una respuesta, la pantalla de juego conserva su posición y sus espacios. El resultado y las opciones reciben un brillo suave que aparece y se desvanece, sin escalado ni desplazamiento. La transición de entrada se reserva para los cambios de pantalla, y el gatito conserva sus animaciones de celebración. Se respeta la opción de reducir el movimiento.

La pausa al pasar al fondo o abrir la confirmación de salida conserva el tiempo de los aciertos. El avance manual cancela el temporizador pendiente para no saltarse preguntas ni repetir recompensas. Se conservan las tablas, las divisiones, los diez gatos, la firma y el progreso de las versiones anteriores.

Los APK se distribuyen en GitHub Releases. El publicador recibe la versión desde un manifest, verifica el archivo firmado antes de publicarlo y conserva los assets existentes sin reemplazarlos.

## 1.3.0

El icono utiliza una gatita tricolor con el estilo de peluche de la referencia aportada por el usuario y un cartel amarillo con «2 × 3». La ilustración se exporta como icono adaptativo y en las cinco densidades clásicas, con el contenido dentro de la zona segura para conservar orejas y multiplicación bajo las máscaras habituales de Android.

La galería mantiene fijas la cabecera y la información de recompensas del pie. Solo se desplaza la cuadrícula de gatos, también en horizontal. Seleccionar un compañero conserva la posición de desplazamiento y el foco.

Se añaden Luna (32 estrellas), Copito (40), Canela (49) y Pipa (60), con ilustraciones propias y expresiones de parpadeo y celebración. La pandilla pasa de seis a diez gatos. Los identificadores y umbrales de los personajes originales, el compañero elegido y el progreso anterior se conservan. Los contadores se calculan a partir de la colección completa.

## 1.2.0

Todas revueltas y Dividir utilizan únicamente multiplicaciones con ambos factores entre 2 y 9. Se excluyen ×1 y ×10 en cualquiera de los lados; en las divisiones, tanto el divisor como el cociente y las opciones están entre 2 y 9. Se mantienen diez preguntas por ronda con variedad entre las ocho tablas disponibles. Aprender y Una tabla conservan todas las tablas del 1 al 10.

En los tres modos con opciones, acertar o fallar revela la solución y bloquea la elección. Una barra de cuatro píxeles se vacía de derecha a izquierda durante dos segundos y después avanza automáticamente a la siguiente pregunta o a los resultados. El temporizador se pausa al pasar al fondo o abrir el diálogo para salir, y se cancela al abandonar la ronda. El resultado cuenta los aciertos de las diez elecciones, sin reintentos en una misma pregunta.

La pantalla principal se ajusta al alto disponible sin scroll y reorganiza sus elementos en horizontal. Conserva los cuatro modos, el gato y los accesos a la colección y a los ajustes. El APK mantiene la firma y el almacenamiento de las versiones anteriores para actualizar conservando el progreso.

## 1.1.0

Se corrige el cierre al iniciar en Android 11 y posteriores. La actividad pedía el controlador de las barras del sistema antes de crear la vista de la ventana; ahora configura esas barras después de instalar el contenido. Se conserva el identificador de paquete y la clave de firma de la versión 1.0.0 para permitir actualizar sin borrar el progreso.

En Android 8 y posteriores se gestiona además la pérdida del proceso de WebView. La aplicación retira y destruye esa vista y muestra una pantalla nativa con un gatito y un botón para volver a abrir, sin reintentos automáticos continuos ni borrado del progreso.

Los seis gatitos se han rediseñado con ilustraciones de aspecto de peluche, ojos grandes, textura suave y tres expresiones. El parpadeo cambia únicamente los ojos; el inicio alterna un saludo con la patita y los aciertos muestran una expresión alegre con pequeños saltos. El fondo decorativo y el bocadillo acompañan al gato también en pantallas altas. El icono de Android utiliza el nuevo Miso.

Los cuatro modos de juego y el rango de tablas se mantienen: del 1 al 10, hasta ×10. La versión incluye pruebas del contenido web, carga del arte, animación y sonido; las comprobaciones del APK y la ejecución Android se documentan en `tests/` y `dist/build-info.json`.

## 1.0.0

Primera versión con aprendizaje secuencial, práctica de una tabla, preguntas de todas las tablas y divisiones inversas; cuenta atrás de cinco segundos, respuesta al tocar el gato, tres opciones por pregunta, pistas, estrellas, colección de gatos y progreso local.
