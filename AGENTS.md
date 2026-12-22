# Instrucciones de mantenimiento de Miautemáticas

Estas instrucciones se aplican al repositorio público `https://github.com/murillo128/miautematicas`. El usuario ha pedido subir la aplicación a este repositorio y realizar **commit y push después de cada actualización futura**. Esta autorización cubre la publicación de los cambios solicitados en este proyecto; no autoriza publicar secretos ni modificar otros repositorios.

## 1. Completar y publicar cada actualización

Implementa el cambio solicitado, realiza las comprobaciones pertinentes y actualiza la documentación afectada. Después revisa los archivos que se van a incluir, crea un commit que explique el cambio y haz push a la rama de trabajo del remoto de este repositorio, sin pedir otra confirmación rutinaria. Verifica que el remoto contiene el commit antes de comunicar que la actualización está publicada.

Conserva el trabajo ajeno y sincroniza los cambios remotos sin sobrescribirlos. No utilices push forzado ni reescribas el historial publicado. Si una restricción de acceso, protección de rama o error de red impide terminar, conserva el trabajo local y comunica exactamente qué quedó pendiente; no declares completado el push.

## 2. Identidad autorizada y conservación del progreso

Desde **1.4.0**, mantén el identificador `com.murillo.miautematicas`. El usuario ha solicitado expresamente este cambio desde `com.miaumaticas.app` para la entrega de un Android App Bundle destinado a Play Console; esta autorización sustituye la regla anterior de conservar el paquete antiguo. Las versiones 1.0.0–1.3.3 mantienen su identidad histórica. La nueva aplicación es independiente: no actualiza las instalaciones anteriores ni migra automáticamente sus datos, aunque se reutilice el certificado. Explica esta diferencia al entregar 1.4.0 y no presentes el nuevo paquete como una actualización compatible de la app antigua.

Conserva el origen local del WebView, las claves y el esquema de almacenamiento del progreso y los identificadores de los gatos. Dentro de la identidad utilizada desde 1.4.0, las actualizaciones posteriores deben seguir siendo compatibles con sus datos; 1.4.1 mantiene esa compatibilidad. Realiza migraciones cuando un cambio de esquema lo requiera. No borres el progreso para resolver un problema de implementación o de pruebas.

Para 1.4.0 se recuperó la clave original y se verificó la conservación de su certificado. En futuras compilaciones, restaura la clave y su contraseña por una vía privada en `android/signing/`. **Nunca publiques ese directorio, claves privadas, contraseñas, tokens ni archivos ZIP que los contengan.** Comprueba las exclusiones y los archivos preparados para el commit; conserva herramientas descargadas, intermediarios de compilación y dependencias de pruebas fuera de Git. El certificado público y su huella pueden publicarse.

Un clon público carece de las claves originales. Los scripts deben fallar al principio si no están disponibles, sin generar automáticamente otra clave. No sustituyas silenciosamente el certificado ni cambies la huella esperada para esquivar una verificación.

## 3. Versiones, APK y Android App Bundle

La configuración actual de 1.4.1 es `versionCode=9`, `versionName=1.4.1`, `minSdkVersion=24`, `targetSdkVersion=36` y compilación con la plataforma Android 36. Cuando una actualización produzca un APK o AAB nuevo, incrementa la versión en `android/AndroidManifest.xml` y sincroniza la interfaz y la documentación. Conserva el nombre visible **Miautemáticas** y usa nombres como `Miautematicas-1.4.1.aab` y `Miautematicas-1.4.1.apk`. No reutilices el número de una versión distribuida para un artefacto diferente.

Utiliza `./build-bundle.sh` para generar el Android App Bundle y su APK universal de validación; el script llama a `build-android.sh --bundle`. `./build-android.sh` permite preparar únicamente un APK. Exige que terminen las verificaciones de firma y certificado, identidad, versiones y SDK, estructura y recursos incluidos; en el APK, también la alineación. Conserva `dist/bundle-info.json`, escrito por `verify-bundle.py`, y `dist/build-info.json`, escrito por `verify-android.py`. Guarda el resumen versionado de esta entrega en `android/release-1.4.1.json`, conservando los recibos históricos. La entrega principal de 1.4.1 es el **AAB firmado para Play Console**; el APK universal se utiliza para validación local.

Entrega el formato solicitado como archivo descargable, por separado del código. Documenta los cambios y la versión en `README.md`, `CAMBIOS.md`, `LEEME.md` y `android/README-ANDROID.md` según corresponda. Los binarios APK y AAB no se incluyen en el historial Git; pueden distribuirse por un canal de artefactos autorizado sin incorporar claves privadas. Conserva los informes anteriores como históricos, sin atribuirles comprobaciones de una versión nueva.

## 4. Pruebas y alcance de las afirmaciones

Selecciona las pruebas según el cambio, siguiendo `tests/README.md`. Para aritmética, opciones, recompensas o temporizadores, utiliza la regresión amplia `node tests/e2e.cjs`. Para colección, desbloqueos, persistencia o disposición de la galería, utiliza la suite específica; comprueba también los recursos gráficos o el audio si cambian. Para el lector de privacidad, utiliza `python3 scripts/render-privacy.py --check` y la prueba dirigida `node tests/privacy-1.4.1.cjs`; no repitas la regresión aritmética si ese comportamiento no cambia. Las modificaciones exclusivas de documentación no requieren repetir pruebas del juego.

Registra el resultado real y distingue pruebas web, verificación del APK o AAB, aceptación por Play Console y ejecución en Android. Los informes nativos históricos documentan un emulador inestable; no prueban una versión nueva. Si cambia el contenedor Android, verifica el comportamiento afectado en un entorno disponible y explica cualquier límite concreto. No presentes una compilación correcta como prueba de que se han recorrido las pantallas en un teléfono ni como aceptación de una publicación en Google Play.

## 5. Mantener la política de privacidad

La fuente revisada es `privacy/policy.json`. Edita ese archivo y ejecuta `python3 scripts/render-privacy.py` para generar `web/privacy.js`, `PRIVACY.md` y `docs/privacidad/index.html`; evita modificar las copias por separado. La compilación ejecuta `--check` y debe detenerse si no coinciden. Conserva el lector íntegro offline en Ajustes, su navegación de vuelta y el progreso existente.

La URL principal es `https://github.com/murillo128/miautematicas/blob/main/PRIVACY.md`, una página de lectura de GitHub. El HTML se conserva para un alojamiento opcional; no anuncies GitHub Pages como activo sin publicarlo y verificarlo. Mantén reales y actualizados la identificación y el mecanismo de contacto del desarrollador, sin inventar datos. Verificar el acceso a la página y el texto de la app no permite afirmar que Google Play haya aceptado la política o la aplicación.
