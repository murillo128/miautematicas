# Miautemáticas

**Miautemáticas 1.7.1**. Con TalkBack puedes escuchar cómo se presenta cada gatito al descubrirlo y volver a escucharlo en la galería. [Jugar en la web](https://murillo128.github.io/miautematicas/).

Aplicación para Android, en español, para practicar multiplicaciones y divisiones con gatitos de peluche, animaciones, sonidos y estrellas. Funciona sin conexión y no incluye publicidad, cuentas, compras, analítica ni permisos de red.

**Versión 1.7.1 · versionCode 15.** La entrega principal es un Android App Bundle firmado (`.aab`) para Play Console. La configuración utiliza `applicationId="com.murillo.miautematicas"`, `minSdkVersion=24`, `targetSdkVersion=36` y compilación con la plataforma Android 36. Requiere Android 7.0 o posterior y Android System WebView actualizado.

**[Descargar Miautematicas-1.7.1.aab](https://github.com/murillo128/miautematicas/releases/download/v1.7.1/Miautematicas-1.7.1.aab)** · [Página de la versión 1.7.1](https://github.com/murillo128/miautematicas/releases/tag/v1.7.1) · [Novedades para Play Console](android/release-notes-1.7.1-es-ES.txt).

Desde 1.4.0 se utiliza el identificador solicitado `com.murillo.miautematicas`. **1.7.1 conserva la identidad, la firma y los datos de 1.4.x, 1.5.0, 1.6.x y 1.7.0.** Las versiones 1.0.0–1.3.3 usaban `com.miaumaticas.app` y siguen siendo una aplicación separada: pueden coexistir con la actual, pero sus estrellas, gatos y ajustes no se trasladan automáticamente. El AAB se entrega para subirlo a Play Console; no se instala directamente al abrir el archivo en Android. Se genera también un APK para validación local.

La descarga histórica [Miautematicas-1.3.3.apk](https://github.com/murillo128/miautematicas/releases/download/v1.3.3/Miautematicas-1.3.3.apk) y su [página de versión](https://github.com/murillo128/miautematicas/releases/tag/v1.3.3) corresponden a la identidad anterior. El historial Git contiene código, ilustraciones y pruebas; los APK y AAB se entregan por separado y las claves privadas permanecen fuera del repositorio.

## 1. Cómo se juega

- **Aprender:** tablas del 1 al 10, en orden ascendente. La respuesta aparece después de cinco segundos o al tocar al gatito; otro toque al gato o el botón Siguiente permiten avanzar al propio ritmo.
- **Una tabla:** diez operaciones aleatorias de la tabla elegida, con tres opciones por pregunta.
- **Todas revueltas:** diez preguntas por ronda con ambos factores entre 2 y 9.
- **Dividir:** divisiones exactas, con divisor, cociente y opciones entre 2 y 9.

En **Una tabla** y **Todas revueltas**, acabar la ronda da una estrella, con 5 aciertos se ganan dos y con 8 se ganan tres. **Dividir** aplica los mismos umbrales y entrega 2, 4 o 6 estrellas violetas. Cuentan para el total habitual y, después de la bienvenida de los doce gatitos, para el sueño del compañero seleccionado. **Aprender** sigue dando una estrella.

En **Todas revueltas** y **Dividir** se incluye una pregunta aleatoria de cada tabla del 2 al 9. Para las otras dos se da algo más de probabilidad a las operaciones que han costado más, sin repetir preguntas dentro de una ronda. Los aciertos reducen esa preferencia. También cuentan los resultados de **Una tabla**, que sigue recorriendo las diez operaciones. Los contadores se actualizan al terminar la ronda, se guardan en el dispositivo y se borran junto con el progreso.

En los tres modos con opciones, la solución se muestra tras cada elección. Si hay un error, la opción elegida se marca en rojo y la correcta en verde, y la pantalla espera hasta pulsar **Siguiente**. Al acertar aparece el mismo botón con una barra de cuatro píxeles integrada en su borde inferior: se vacía durante dos segundos y avanza, o puedes pulsarlo antes. Tras la décima pregunta el botón indica **Ver resultados**. La cuenta atrás se pausa al pasar al fondo o abrir la confirmación de salida. Al responder aparece un brillo suave, sin cambiar el tamaño de los números ni desplazar los controles. Las estrellas desbloquean una colección de **doce gatos**; el progreso y los ajustes se guardan en el dispositivo.

La colección reúne doce compañeros y mantiene visibles la cabecera y el pie de la galería mientras se desplazan los gatos. El pie se ajusta al texto y queda abajo; Android reserva una sola vez el espacio de sus barras, evitando el hueco duplicado. Al elegir un gato aparece el tick y una celebración inmediata de menos de un segundo, sin mover su tarjeta. El icono muestra a la gatita tricolor con «2 × 3». La tarjeta de la colección en Inicio y su círculo muestran el gatito completo. La interfaz admite orientación vertical y horizontal, sonidos opcionales y movimiento reducido.

Al reunir a los doce gatitos verás primero al último que has descubierto y después una foto de toda la pandilla. Si ya tenías la colección completa y aún no has empezado los sueños, la foto aparecerá al abrir la actualización. Pulsa **Continuar** para descubrir qué sueña cada michi. Hasta ese momento se mantienen los retratos originales y el ovillo.

Elige un michi en la galería. Las estrellas de las rondas que termines a partir de ahora se suman a su camino y a tu total de siempre. Cada compañero tiene cuatro metas, con **3, 8, 15 y 24 estrellas acumuladas**. Por ejemplo, si Miso tiene dos y gana tres, celebra su primer paso y ya tiene cinco de las ocho que necesita para el segundo. Puedes cambiar de compañero sin perder el progreso de ninguno.

La galería muestra la profesión, el paso actual y cuántas estrellas faltan. Cada paso tiene un retrato, un objeto y una escena ilustrada. Cuando se completa el cuarto, puedes elegir a otro michi o seguir jugando con el mismo y sumar estrellas al total.

En Android y en la web, cada gatito tiene una breve presentación en primera persona para el lector de pantalla. Se puede leer al descubrirlo y en las dos etapas de la galería. Las operaciones y los botones de respuesta conservan sus indicaciones breves.

## 2. Privacidad

En **Ajustes → Política de privacidad** se puede leer el texto completo sin conexión. Solo se desplaza el cuerpo de la política; la cabecera y el botón Volver a Ajustes permanecen visibles. Atrás y Escape regresan también a Ajustes, conservando el foco, el desplazamiento y el progreso.

La [política pública de Miautemáticas](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) es una página de lectura de GitHub. La app incluye su propia copia y no abre GitHub automáticamente. El texto explica los datos locales, su uso y borrado, menores y contacto del desarrollador.

La fuente es `privacy/policy.json`. Tras modificarla, ejecuta `python3 scripts/render-privacy.py`: genera `web/privacy.js`, `PRIVACY.md` y `docs/privacidad/index.html`. El HTML se incluye con la edición web de GitHub Pages. `python3 scripts/render-privacy.py --check` comprueba que las copias coincidan y forma parte de la compilación.

## 3. Compilar el AAB y el APK de validación

En Linux o WSL se necesitan Java 17+ con el módulo `jdk.compiler`, Python 3, `curl` y `unzip`. **Restaura previamente y por un canal privado** `android/signing/miaumaticas.keystore` y `android/signing/password.txt` para reutilizar la clave y el certificado originales. Ambos archivos están excluidos del repositorio. Si falta la clave original, la compilación debe detenerse al principio, sin generar otra identidad de firma.

```bash
chmod +x build-android.sh build-bundle.sh
./build-bundle.sh
```

`build-bundle.sh` llama a `build-android.sh --bundle` y genera tanto `dist/Miautematicas-1.7.1.aab` como el APK universal derivado `dist/Miautematicas-1.7.1.apk` para validación local. Si solo necesitas preparar un APK, utiliza `./build-android.sh`. El flujo emplea la plataforma Android 36 y las herramientas fijadas por los scripts; `verify-bundle.py` registra la comprobación del AAB en `dist/bundle-info.json` y `verify-android.py` la del APK en `dist/build-info.json`.

**Un clon público no contiene la firma privada.** El cambio de paquete no permite sustituir silenciosamente el certificado ni modificar la huella esperada para superar una comprobación fallida. La entrega 1.7.1 conserva el certificado original y supera la validación del AAB y del APK derivado; el [recibo de la entrega](android/release-1.7.1.json) conserva el resultado. Los detalles están en [android/README-ANDROID.md](android/README-ANDROID.md).

## 4. Ejecutar las pruebas

Las pruebas web utilizan Node.js, Playwright y Chromium; cada script crea su servidor local.

```bash
npm install --no-save playwright
npx playwright install chromium
python3 scripts/render-privacy.py --check
node tests/privacy-1.4.1.cjs
node tests/progression-1.5.cjs
node tests/adaptive-1.7.cjs
node tests/division-1.7.cjs
python3 scripts/prepare-dreams.py --check
node tests/dreams-1.6.cjs
node tests/e2e.cjs
node tests/gallery-1.3.cjs
node tests/gallery-footer-1.3.2.cjs
node tests/art-check.cjs
node tests/pwa-update.cjs
```

En la 1.7.1 se comprobaron las presentaciones de los doce gatitos en el árbol de accesibilidad de Chromium. Las 19 comparaciones de capturas de la interfaz incluida en Android coincidieron píxel a píxel con la 1.7.0. Queda pendiente escuchar TalkBack en un dispositivo real.

La regresión de la 1.7.0 cubre 180 preguntas, los 48 hitos de los sueños, el repaso adaptativo y las recompensas dobles. La [guía de pruebas](tests/README.md) explica cómo comprobar la recuperación de dos felicitaciones seguidas y la actualización de la web sin perder la partida.

Se verificaron la estructura del AAB y el APK, sus firmas, el certificado original, la identidad, los niveles de SDK, la actividad de arranque y los 167 recursos web. Las pruebas de juego en Chromium se documentan aparte de las comprobaciones en Android. La publicación en Google Play se gestiona desde Play Console.

## 5. Documentación y mantenimiento

[LEEME.md](LEEME.md) contiene la guía de instalación, las reglas de juego y los límites de validación. [CAMBIOS.md](CAMBIOS.md) recoge el historial de versiones. `web/` contiene la interfaz y `android/` el contenedor local; [AGENTS.md](AGENTS.md) registra las instrucciones de mantenimiento, incluida la publicación mediante commit y push de cada actualización solicitada.

El publicador admite APK y AAB ya firmados mediante `.github/apk-release.json` y el workflow `publish-apk.yml`: comprueba el tipo de artefacto, la versión, las partes y el archivo completo antes de crear el tag y la Release. La entrega 1.7.1 publica el AAB como archivo principal. Este proceso distribuye los artefactos en GitHub sin compilar ni incorporar claves de firma; la subida a Play Console es un paso distinto.

La [ficha de Google Play en español](store-listing/README.md) conserva el icono y la portada «Multiplica la diversión». Incluye las descripciones, 20 capturas para móvil, plegable y tabletas de 7 y 10 pulgadas, los textos alternativos y las notas de versión. [Descarga Miautematicas-1.6.2-Google-Play-es-ES.zip](https://github.com/murillo128/miautematicas/releases/download/v1.6.2/Miautematicas-1.6.2-Google-Play-es-ES.zip). Las capturas muestran la interfaz incluida en el AAB de la 1.6.2, renderizada en Chromium con partidas de demostración.

## 6. Web instalable para iPhone y iPad

Abre [Miautemáticas en GitHub Pages](https://murillo128.github.io/miautematicas/) o [Miautemáticas en ChatGPT Sites](https://miautematicas.aridblimp64.chatgpt.site/). Cada dirección, navegador e instalación guarda su propia partida. Para conservar las estrellas, vuelve al mismo sitio desde el que juegas habitualmente.

En Safari, abre Compartir, elige Añadir a pantalla de inicio y activa Abrir como app web si aparece. Abre el icono con conexión y espera a que Ajustes indique «¡Listo para jugar sin conexión!».

Si aún ves una versión anterior, usa el enlace de actualización de [GitHub Pages](https://murillo128.github.io/miautematicas/actualizar.html) o [ChatGPT Sites](https://miautematicas.aridblimp64.chatgpt.site/actualizar.html) en tu navegador habitual. Si juegas desde un icono instalado, abre el juego con conexión, espera a que descargue la nueva versión y vuelve a abrirlo desde ese mismo icono. Conserva los datos del sitio. Puedes consultar el número de versión en Ajustes.

La pantalla de resultados se adapta al espacio que dejan las barras del navegador. Sus ajustes de tamaño se mantienen en `pwa/results.css` y se añaden al generar la web. Para comprobarlos ejecuta `node tests/results-web.cjs` con Playwright y Chromium.

La edición web comparte la interfaz y los recursos de `web/`. Actualiza las ilustraciones y el catálogo desde `assets/profesiones/` con `python3 scripts/prepare-dreams.py`. Para generar la web ejecuta `python3 pwa/build.py` y copia el contenido de `dist/pwa/` en `docs/` sin borrar `docs/privacidad/`. GitHub Pages publica `main` desde `/docs`. La otra dirección se actualiza por separado con el mismo contenido de `dist/pwa/`. La web prepara cada actualización completa antes de activarla y espera a que vuelvas al inicio para recargar una partida en curso.
