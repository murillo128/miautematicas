# Android: Miautemáticas 1.4.0

La entrega principal es `Miautematicas-1.4.0.aab`, un Android App Bundle firmado para Play Console; el APK se genera para validación local. La configuración es `applicationId="com.murillo.miautematicas"`, `versionName="1.4.0"`, `versionCode="8"`, `minSdkVersion="24"`, `targetSdkVersion="36"` y compilación con la plataforma Android 36. La aplicación necesita Android 7.0 o posterior y Android System WebView actualizado; incluye interfaz, ilustraciones y sonidos locales, sin permisos de red, analítica ni SDK externos.

El cambio desde `com.miaumaticas.app` ha sido solicitado expresamente por el usuario. Android considera la nueva identidad una aplicación separada: puede coexistir con la antigua y no accede automáticamente a sus datos, aunque se reutilice el certificado original. Se conservan el origen local del WebView, las claves y el esquema del progreso dentro de la nueva aplicación. La interfaz mantiene el ovillo y los comportamientos de 1.3.3.

## Compilar

El repositorio público excluye `signing/`. Restaura previamente el almacén de claves original y su contraseña desde la copia privada. Si no están disponibles, ambos scripts deben fallar al principio, sin crear una clave sustitutiva. No cambies la huella del certificado esperada para superar una comprobación fallida. Véase `../README.md`.

En Linux o WSL, con Java 17 o posterior (con el módulo `jdk.compiler`), Python 3, `curl` y `unzip`, ejecuta desde la carpeta principal del proyecto:

```bash
chmod +x build-android.sh build-bundle.sh
./build-bundle.sh
```

Las herramientas fijadas son la plataforma Android 36, revisión 2; Build Tools 35.0.0 para D8, `apksigner` y `zipalign`; AAPT2 8.13.2-14304508 de Google Maven; y bundletool 1.18.3. Si ya tienes un SDK compatible puedes definir `MIAU_ANDROID_SDK` apuntando a su carpeta. `build-bundle.sh` llama a `build-android.sh --bundle` y genera `dist/Miautematicas-1.4.0.aab`, junto con el APK universal derivado `dist/Miautematicas-1.4.0.apk`. Para preparar solo un APK puedes ejecutar `./build-android.sh`.

El AAB está destinado a Play Console y no es un archivo instalable directamente en Android. Para 1.4.0 se recuperó la clave original y se verificó su certificado; el [recibo versionado](release-1.4.0.json) conserva la evidencia. La firma de subida del AAB y la firma aplicada por Google Play a los APK distribuidos dependen de la configuración de Play App Signing.

Para el APK, `verify-android.py` comprueba la nueva identidad, versión y SDK, el certificado, las firmas, la alineación y los recursos web incluidos, y escribe `dist/build-info.json`. Puede invocarse con `python3 verify-android.py`; no ejecuta la aplicación en Android. `verify-bundle.py` registra la comprobación del AAB en `dist/bundle-info.json`.

La compilación de 1.4.0 terminó correctamente: bundletool validó la estructura del AAB y `jarsigner` verificó estrictamente su firma. Se confirmó el certificado original, la nueva identidad, los SDK y la coincidencia exacta de los 16 recursos web. El APK derivado superó la comprobación de firma, alineación y presencia de la actividad de arranque en DEX. El AAB ocupa 16.134.310 bytes y su SHA-256 es `6c37c05f354d46a2c050e539cae07a51060a0b7e63afe1136b11d57e917a5153`. No se ha ejecutado esta versión en Android ni se ha enviado a Play Console.

## Corrección de arranque en 1.1.0

La versión 1.0.0 consultaba el controlador de las barras del sistema antes de crear la vista de la ventana, lo que provocaba un `NullPointerException` al abrir la aplicación en Android 11 o posterior. La versión 1.1.0 instala primero la vista y configura las barras cuando ya está conectada a la ventana. Conserva el mismo paquete y clave de firma para instalarse como actualización sin borrar el progreso.

En Android 8 o posterior también se gestiona expresamente la pérdida del proceso de renderizado de WebView: se retira y destruye la vista afectada y aparece una pantalla nativa con un botón para volver a abrir el juego. No hay reintentos automáticos ni captura general de excepciones. El progreso que ya estaba guardado permanece en el almacenamiento local; la sesión en curso puede reiniciarse.

## Archivos

La interfaz está en `../web/`. La actividad Android de la nueva identidad está en `src/com/murillo/miautematicas/MainActivity.java`, el manifiesto en `AndroidManifest.xml` y los iconos en `res/mipmap-*/` y `res/drawable/ic_launcher_foreground.png`. Para una actualización, aumenta `versionCode` y `versionName` en el manifiesto y sincroniza la interfaz; los scripts leen la versión de ese archivo. Los tiempos de los archivos DEX se normalizan para facilitar compilaciones reproducibles con el mismo código, SDK y clave de firma.

El maestro transparente del icono está en `art/icon-calico-math.png`, conservado sin modificar. El exportador `export-icons.cjs` redimensiona y centra la imagen, coloca el fondo menta y genera el primer plano adaptativo de 432 × 432 píxeles y los iconos clásicos de 48, 72, 96, 144 y 192 píxeles. La cara y la operación `2×3` permanecen dentro del círculo seguro del icono adaptativo. `art/icon-export.json` registra la geometría y la huella del maestro; `art/icon-preview.png` muestra máscaras circulares y squircle a varios tamaños. Para repetir esta exportación, instala `sharp` para Node.js y ejecuta `node android/export-icons.cjs` desde la carpeta principal; también se admite `MIAU_SHARP_MODULE` para indicar una instalación existente. Compilar el APK no requiere Node.js, porque los PNG exportados ya están incluidos.

La carpeta privada `signing/` contiene el almacén de claves y su contraseña. Consérvalos juntos para firmar futuras actualizaciones y no los publiques. La compilación no los crea si faltan: exige restaurarlos antes de empezar. La solicitud del nuevo identificador no autoriza a sustituir silenciosamente la firma.

## Comportamiento nativo

La actividad reserva espacio para las barras del sistema y los recortes de pantalla, y permite orientación vertical y horizontal. Desde 1.3.2 devuelve al WebView los márgenes ya atendidos a cero para evitar que se añadan una segunda vez; la revisión figura en `../tests/native-insets-audit-1.3.2.md`. El botón Atrás llama a `window.MiauApp.handleBack()`; si devuelve `true`, la interfaz ha gestionado la navegación. Si devuelve `false`, se cierra la actividad. Al pasar al fondo o volver, se emiten los eventos `app-paused` y `app-resumed`, respectivamente. Los temporizadores del WebView se pausan mientras la aplicación está en segundo plano.

Los recursos locales se sirven con un origen HTTPS interno mediante `shouldInterceptRequest`. No hay servidor ni solicitudes a la red: los archivos se leen de los recursos del APK. Se desactiva el acceso a archivos del dispositivo, contenido externo, ventanas emergentes y conexiones de red. No existe un puente JavaScript con acceso a APIs nativas.

La validación de recursos, Java y DEX, la firma y el empaquetado se realizan por separado de las pruebas funcionales. Durante el desarrollo de 1.1.0, un emulador Android 15 reprodujo el fallo original de arranque y confirmó que el código corregido llega a crear la actividad y genera eventos `Displayed`; no se verificó visualmente la interfaz completa del juego. El WebView de ese entorno sufrió después un fallo nativo al comprobar su snapshot V8, antes de ejecutar el JavaScript del juego. La recuperación del proceso se compiló y revisó estáticamente, pero no se ejecutó en el emulador. Véase `../tests/android-runtime/runtime-report.json` y la auditoría nativa, conservados como antecedentes históricos.
