# Android: Miautemáticas 1.3.3

El APK instala una aplicación local para Android 7.0 o posterior, con Android System WebView actualizado. El paquete es `com.miaumaticas.app`; no requiere permisos ni acceso a Internet. Incluye la interfaz, las ilustraciones y los sonidos dentro del APK y conserva el progreso en el almacenamiento privado del WebView. No utiliza servicios de analítica ni SDK externos.

## Compilar

El repositorio público excluye `signing/`. Para compilar una actualización compatible, restaura previamente el almacén de claves y su contraseña desde la copia privada. El verificador fija el certificado original: una clave creada de nuevo no permite actualizar la app instalada y será rechazada al final de la compilación. Véase `../README.md`.

En Linux o WSL, con Java 17 o posterior (con el módulo `jdk.compiler`), Python 3, `curl` y `unzip`, ejecuta desde la carpeta principal del proyecto:

```bash
chmod +x build-android.sh
./build-android.sh
```

La primera vez se descargan Android Build Tools 35.0.0 y la plataforma Android 35 desde Google; se verifican sus sumas SHA-256. Si ya tienes un SDK compatible puedes definir `MIAU_ANDROID_SDK` apuntando a su carpeta. No se necesita Gradle. El resultado firmado se crea en `dist/Miautematicas-1.3.3.apk`. La aplicación funciona sin red una vez instalada.

La versión 1.3.3 utiliza `versionCode="7"`, conserva el mismo paquete, certificado e icono e incorpora el ovillo decorativo de Inicio. El código de la actividad Android permanece igual que en 1.3.2, donde se corrigió la reserva duplicada de espacio para las barras del sistema. Se mantienen los comportamientos anteriores de los juegos y la galería.

Al terminar, `verify-android.py` comprueba la identidad del paquete y del certificado original, las firmas v2/v3, la alineación y la coincidencia exacta de cada archivo de `web/` con su copia dentro del APK. Guarda el resultado en `dist/build-info.json`. Puedes repetir esta comprobación con `python3 verify-android.py`; no ejecuta la aplicación en Android. `dist/build-info-1.1.0.json` y `dist/build-info-1.2.0.json` conservan los informes anteriores como histórico.

## Corrección de arranque en 1.1.0

La versión 1.0.0 consultaba el controlador de las barras del sistema antes de crear la vista de la ventana, lo que provocaba un `NullPointerException` al abrir la aplicación en Android 11 o posterior. La versión 1.1.0 instala primero la vista y configura las barras cuando ya está conectada a la ventana. Conserva el mismo paquete y clave de firma para instalarse como actualización sin borrar el progreso.

En Android 8 o posterior también se gestiona expresamente la pérdida del proceso de renderizado de WebView: se retira y destruye la vista afectada y aparece una pantalla nativa con un botón para volver a abrir el juego. No hay reintentos automáticos ni captura general de excepciones. El progreso que ya estaba guardado permanece en el almacenamiento local; la sesión en curso puede reiniciarse.

## Archivos

La interfaz está en `../web/`. La actividad Android está en `src/com/miaumaticas/app/MainActivity.java`, el manifiesto en `AndroidManifest.xml` y los iconos en `res/mipmap-*/` y `res/drawable/ic_launcher_foreground.png`. Para una actualización, aumenta `versionCode` y `versionName` en el manifiesto; el script lee la versión de ese archivo. Los tiempos de los archivos DEX se normalizan para obtener un resultado reproducible con el mismo código, SDK y clave de firma.

El maestro transparente del icono está en `art/icon-calico-math.png`, conservado sin modificar. El exportador `export-icons.cjs` redimensiona y centra la imagen, coloca el fondo menta y genera el primer plano adaptativo de 432 × 432 píxeles y los iconos clásicos de 48, 72, 96, 144 y 192 píxeles. La cara y la operación `2×3` permanecen dentro del círculo seguro del icono adaptativo. `art/icon-export.json` registra la geometría y la huella del maestro; `art/icon-preview.png` muestra máscaras circulares y squircle a varios tamaños. Para repetir esta exportación, instala `sharp` para Node.js y ejecuta `node android/export-icons.cjs` desde la carpeta principal; también se admite `MIAU_SHARP_MODULE` para indicar una instalación existente. Compilar el APK no requiere Node.js, porque los PNG exportados ya están incluidos.

La carpeta `signing/` contiene la clave privada y su contraseña para firmar las actualizaciones de esta aplicación. Consérvalas juntas y no las publiques. Si se pierde la clave, las nuevas versiones no podrán instalarse como actualización sobre la anterior. La primera compilación las crea si no existen.

## Comportamiento nativo

La actividad reserva espacio para las barras del sistema y los recortes de pantalla, y permite orientación vertical y horizontal. Desde 1.3.2 devuelve al WebView los márgenes ya atendidos a cero para evitar que se añadan una segunda vez; la revisión figura en `../tests/native-insets-audit-1.3.2.md`. El botón Atrás llama a `window.MiauApp.handleBack()`; si devuelve `true`, la interfaz ha gestionado la navegación. Si devuelve `false`, se cierra la actividad. Al pasar al fondo o volver, se emiten los eventos `app-paused` y `app-resumed`, respectivamente. Los temporizadores del WebView se pausan mientras la aplicación está en segundo plano.

Los recursos locales se sirven con un origen HTTPS interno mediante `shouldInterceptRequest`. No hay servidor ni solicitudes a la red: los archivos se leen de los recursos del APK. Se desactiva el acceso a archivos del dispositivo, contenido externo, ventanas emergentes y conexiones de red. No existe un puente JavaScript con acceso a APIs nativas.

La compilación valida los recursos, compila Java y DEX, alinea el APK y comprueba su firma con `apksigner`. La prueba funcional del contenido web se realiza por separado. Durante el desarrollo de 1.1.0, un emulador Android 15 reprodujo el fallo original de arranque y confirmó que el código corregido llega a crear la actividad y genera eventos `Displayed`; no se verificó visualmente la interfaz completa del juego. El WebView de ese entorno sufrió después un fallo nativo al comprobar su snapshot V8, antes de ejecutar el JavaScript del juego. La recuperación de ese proceso se compiló y revisó estáticamente, pero no se ejecutó en el emulador. La versión 1.3.3 no añade una prueba nativa nueva: las interacciones completas en Android siguen pendientes de validación. Véase `../tests/android-runtime/runtime-report.json` y la auditoría nativa. No se ha probado en un teléfono físico.
