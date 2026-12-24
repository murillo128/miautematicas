# Miautemáticas 1.7.1 para Android

La entrega para Play Console es el Android App Bundle firmado `Miautematicas-1.7.1.aab`. El APK universal derivado sirve para instalar y probar el juego en Android. La aplicación conserva `com.murillo.miautematicas` y usa `versionName="1.7.1"`, `versionCode="15"`, SDK mínimo 24 y SDK de destino y compilación 36. Requiere Android 7.0 o posterior con Android System WebView actualizado.

## Lectores de pantalla en 1.7.1

El código compartido incluye breves descripciones de los gatitos desbloqueados. Para comprobarlas con TalkBack, recorre la galería antes y después de abrir los sueños. Comprueba también un desbloqueo doble en Dividir y que las descripciones no se repitan durante las preguntas.

## Repaso y estrellas dobles

Las rondas de división otorgan 2, 4 o 6 estrellas violetas. Al alcanzar dos hitos se guarda primero la pareja de felicitaciones y luego la segunda, para poder continuar tras una interrupción. Los aciertos y fallos de rondas terminadas ajustan la probabilidad de dos preguntas de Todas revueltas y Dividir. Los contadores se almacenan en la partida local.

Después de conocer a los doce gatitos se abren las profesiones. Las nuevas estrellas ayudan al compañero elegido. Cada michi tiene cuatro hitos y conserva su avance cuando se elige a otro. La aplicación incluye las ilustraciones y los sonidos para jugar sin conexión, sin permisos de red ni herramientas de seguimiento.

La versión 1.7.1 conserva el certificado, el origen local del WebView y la clave `miautematicas.progress.v1`. Al actualizar desde 1.4.x, 1.5.0, 1.6.x o 1.7.0 por el mismo canal de instalación se conservan los gatos, las estrellas, el compañero, los ajustes y los avances de cada profesión. Las partidas de la antigua aplicación `com.miaumaticas.app`, usada hasta 1.3.3, siguen separadas.

## Compilar

El repositorio público excluye `signing/`. Restaura previamente el almacén de claves original y su contraseña desde la copia privada. Si no están disponibles, ambos scripts deben fallar al principio, sin crear una clave sustitutiva. No cambies la huella del certificado esperada para superar una comprobación fallida. Véase `../README.md`.

En Linux o WSL, con Java 17 o posterior (con el módulo `jdk.compiler`), Python 3, `curl` y `unzip`, ejecuta desde la carpeta principal del proyecto:

```bash
chmod +x build-android.sh build-bundle.sh
./build-bundle.sh
```

Las herramientas fijadas son la plataforma Android 36, revisión 2; Build Tools 35.0.0 para D8, `apksigner` y `zipalign`; AAPT2 8.13.2-14304508 de Google Maven; y bundletool 1.18.3. Si ya tienes un SDK compatible puedes definir `MIAU_ANDROID_SDK` apuntando a su carpeta. `build-bundle.sh` llama a `build-android.sh --bundle` y genera `dist/Miautematicas-1.7.1.aab`, junto con el APK universal derivado `dist/Miautematicas-1.7.1.apk`. Para preparar solo un APK puedes ejecutar `./build-android.sh`.

El AAB está destinado a Play Console y no es un archivo instalable directamente en Android. Se reutiliza la clave de subida original recuperada en 1.4.0. El [recibo de 1.7.1](release-1.7.1.json) registra las comprobaciones y las huellas de ambos archivos. La firma de subida del AAB y la firma aplicada por Google Play a los APK distribuidos dependen de la configuración de Play App Signing.

Antes de empaquetar, `python3 scripts/prepare-dreams.py --check` comprueba que el catálogo y las ilustraciones de los 48 hitos coinciden con los originales y que está incluida la foto de la pandilla. Si cambias el catálogo o el arte de las profesiones, ejecuta `python3 scripts/prepare-dreams.py` desde la raíz para sincronizar los recursos del juego.

Para el APK, `verify-android.py` comprueba la identidad vigente, versión y SDK, el certificado, las firmas, la alineación y los recursos web incluidos, y escribe `dist/build-info.json`. Puede invocarse con `python3 verify-android.py`. La verificación del AAB queda registrada por `verify-bundle.py` en `dist/bundle-info.json`. Ambos scripts comprueban los archivos sin ejecutar la aplicación en Android.

## Verificación de la entrega 1.7.1

El AAB firmado ocupa 30.383.787 bytes y el APK universal derivado, 30.369.773. Bundletool validó la estructura. Las comprobaciones confirmaron la firma de subida original, la identidad de la aplicación y la coincidencia de los 167 recursos con sus originales en ambos paquetes.

La prueba de lectores de pantalla en Chromium cubrió la galería, los sueños y los retratos al terminar una ronda. En 30 estados de la interfaz de Android, los controles, el texto seleccionable, la disposición y el progreso coincidieron con la 1.7.0. Las 19 capturas comparadas en 393 × 852, 320 × 568 y 740 × 360 coincidieron píxel a píxel. Estas pruebas usaron el contenido web en Chromium. Queda pendiente la prueba de TalkBack en Android.

## Verificación de la entrega 1.7.0

El AAB firmado ocupa 30.382.190 bytes y el APK derivado, 30.369.773. Se verificaron la estructura, el certificado original, las firmas, la actividad de arranque y la coincidencia de los 167 recursos de ambos paquetes con la carpeta de origen. Se conserva la configuración sin permisos.

En Chromium se cargaron los recursos extraídos de los APK 1.6.2 y 1.7.0 con el mismo origen. Una partida de demostración conservó los doce gatitos, los ajustes, el progreso de las tablas y una felicitación de Ponyo. Tras la actualización, una ronda perfecta de divisiones sumó seis estrellas al total y al sueño de Ponyo. La prueba terminó con 150 estrellas y 51 rondas. No se ejecutó el APK en un dispositivo Android ni se envió a Play Console.

## Verificación de la entrega 1.6.2

El AAB firmado ocupa 30.379.888 bytes y el APK universal derivado, 30.365.613 bytes. Se comprobaron la estructura del AAB, el certificado de subida original, las firmas v2 y v3 del APK, la alineación del ZIP y la actividad de arranque en DEX. Ambos paquetes contienen los mismos 166 recursos que la carpeta de origen y carecen de permisos. Respecto a 1.6.1 cambian el atlas compartido de Ponyo y Shamsa, la foto de la pandilla, los cuatro retratos y las cuatro escenas de Ponyo y el número de versión de la interfaz.

En Chromium se cargaron los recursos extraídos de los APK 1.6.1 y 1.6.2 con el mismo origen local. Una partida de prueba conservó 160 estrellas, 59 rondas y los dos sueños completos. La felicitación pendiente de Ponyo se abrió tras actualizar la versión. También se comprobó la carga de la foto de la pandilla, del atlas de Ponyo y Shamsa, de los ocho dibujos de los hitos de Ponyo y de la última escena de Nube. La ejecución en un dispositivo Android y el envío a Play Console quedan fuera de esta prueba.

## Verificación de la entrega 1.6.1

El AAB firmado ocupa 28.138.797 bytes y el APK universal derivado, 28.125.101 bytes. Se comprobaron la estructura del AAB, el certificado de subida original, las firmas v2 y v3 del APK, la alineación del ZIP y la actividad de arranque en DEX. Ambos paquetes contienen los mismos 166 recursos que la carpeta de origen y carecen de permisos. Respecto a 1.6.0 solo cambian los dos retratos, las dos escenas finales y el número de versión de la interfaz.

En Chromium se cargaron los recursos extraídos de los APK 1.6.0 y 1.6.1 con el mismo origen local. Una partida de prueba conservó 160 estrellas, 59 rondas y los dos sueños completos. La felicitación pendiente de Ponyo se abrió tras actualizar la versión. También se comprobó que los retratos y las escenas finales de Nube y Ponyo se abren correctamente. La ejecución en un dispositivo Android y el envío a Play Console quedan fuera de esta prueba.

## Verificación de la entrega 1.6.0

El AAB ocupa 28.096.565 bytes. Bundletool validó la estructura y `jarsigner` verificó la firma con el certificado original. El APK universal derivado ocupa 28.084.141 bytes. Se comprobaron sus firmas v2 y v3, la alineación del ZIP y la presencia de la actividad de arranque en DEX. Ambos paquetes contienen los mismos 166 recursos web que la carpeta de origen y carecen de permisos. El [recibo](release-1.6.0.json) incluye el SHA-256 de cada archivo.

La prueba de migración en Chromium utilizó los recursos extraídos de los APK 1.5.0 y 1.6.0 bajo el mismo origen local del WebView. Una partida de prueba conservó a Ponyo como compañera, sus 112 estrellas, los doce gatos, los ajustes y los resultados por tabla. Tras la bienvenida y una ronda perfecta en Todas revueltas, la partida llegó a 115 estrellas y Ponyo recibió sus tres primeras estrellas de profesión. Se comprobó la ilustración del hito y se recuperó la felicitación al recargar. Esta prueba evalúa los recursos empaquetados en Chromium. La verificación en el dispositivo y la revisión de Play Console son independientes.

## Política de privacidad incluida

El acceso **Ajustes → Política de privacidad** muestra el texto completo desde los recursos locales. Solo se desplaza el cuerpo; la cabecera y el pie permanecen fijos. Volver a Ajustes, Atrás y Escape restauran el diálogo anterior y su foco sin alterar el progreso. Las direcciones del texto son seleccionables; no se abre una conexión externa automáticamente ni se añade un permiso de red.

La fuente `../privacy/policy.json` genera `../web/privacy.js`, `../PRIVACY.md` y `../docs/privacidad/index.html` mediante `python3 scripts/render-privacy.py`, ejecutado desde la raíz. El build invoca `--check` para exigir que las salidas coincidan. La política se publica [en el repositorio](https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md) y [en GitHub Pages](https://murillo128.github.io/miautematicas/privacidad/). La prueba web está documentada en `../tests/README.md` y no equivale a una ejecución Android ni a la aceptación de Play Console.

## Corrección de arranque en 1.1.0

La versión 1.0.0 consultaba el controlador de las barras del sistema antes de crear la vista de la ventana, lo que provocaba un `NullPointerException` al abrir la aplicación en Android 11 o posterior. La versión 1.1.0 instala primero la vista y configura las barras cuando ya está conectada a la ventana. Conserva el mismo paquete y clave de firma para instalarse como actualización sin borrar el progreso.

En Android 8 o posterior también se gestiona expresamente la pérdida del proceso de renderizado de WebView: se retira y destruye la vista afectada y aparece una pantalla nativa con un botón para volver a abrir el juego. No hay reintentos automáticos ni captura general de excepciones. El progreso que ya estaba guardado permanece en el almacenamiento local; la sesión en curso puede reiniciarse.

## Archivos

La interfaz está en `../web/`. La actividad Android de la nueva identidad está en `src/com/murillo/miautematicas/MainActivity.java`, el manifiesto en `AndroidManifest.xml` y los iconos en `res/mipmap-*/` y `res/drawable/ic_launcher_foreground.png`. Para una actualización, aumenta `versionCode` y `versionName` en el manifiesto y sincroniza la interfaz; los scripts leen la versión de ese archivo. Los tiempos de los archivos DEX se normalizan para facilitar compilaciones reproducibles con el mismo código, SDK y clave de firma.

El maestro transparente del icono está en `art/icon-calico-math.png`, conservado sin modificar. El exportador `export-icons.cjs` redimensiona y centra la imagen, coloca el fondo menta y genera el primer plano adaptativo de 432 × 432 píxeles y los iconos clásicos de 48, 72, 96, 144 y 192 píxeles. La cara y la operación `2×3` permanecen dentro del círculo seguro del icono adaptativo. `art/icon-export.json` registra la geometría y la huella del maestro; `art/icon-preview.png` muestra máscaras circulares y squircle a varios tamaños. Para repetir esta exportación, instala `sharp` para Node.js y ejecuta `node android/export-icons.cjs` desde la carpeta principal; también se admite `MIAU_SHARP_MODULE` para indicar una instalación existente. Compilar el APK no requiere Node.js, porque los PNG exportados ya están incluidos.

La carpeta privada `signing/` contiene el almacén de claves y su contraseña. Consérvalos juntos para firmar futuras actualizaciones y no los publiques. La compilación no los crea si faltan: exige restaurarlos antes de empezar. La solicitud del nuevo identificador no autoriza a sustituir silenciosamente la firma.

## Comportamiento nativo

La actividad reserva espacio para las barras del sistema y los recortes de pantalla, y permite orientación vertical y horizontal. Desde 1.3.2 devuelve al WebView los márgenes ya atendidos a cero para evitar que se añadan una segunda vez; la revisión figura en `../tests/native-insets-audit-1.3.2.md`. El botón Atrás llama a `window.MiauApp.handleBack()`; si devuelve `true`, la interfaz ha gestionado la navegación. Si devuelve `false`, se cierra la actividad. Al pasar al fondo o volver, se emiten los eventos `app-paused` y `app-resumed`, respectivamente. Los temporizadores del WebView se pausan mientras la aplicación está en segundo plano.

Los recursos locales se sirven con un origen HTTPS interno mediante `shouldInterceptRequest`. La actividad sirve los recursos incluidos en el APK, también las ilustraciones WebP de los sueños, sin solicitar archivos a la red. Se desactiva el acceso a archivos del dispositivo, contenido externo, ventanas emergentes y conexiones de red. No existe un puente JavaScript con acceso a APIs nativas.

La validación de recursos, Java y DEX, la firma y el empaquetado se realizan por separado de las pruebas funcionales. Durante el desarrollo de 1.1.0, un emulador Android 15 reprodujo el fallo original de arranque y confirmó que el código corregido llega a crear la actividad y genera eventos `Displayed`; no se verificó visualmente la interfaz completa del juego. El WebView de ese entorno sufrió después un fallo nativo al comprobar su snapshot V8, antes de ejecutar el JavaScript del juego. La recuperación del proceso se compiló y revisó estáticamente, pero no se ejecutó en el emulador. Véase `../tests/android-runtime/runtime-report.json` y la auditoría nativa, conservados como antecedentes históricos.
