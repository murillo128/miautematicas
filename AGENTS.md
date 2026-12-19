# Instrucciones de mantenimiento de Miautemáticas

Estas instrucciones se aplican al repositorio público `https://github.com/murillo128/miautematicas`. El usuario ha pedido subir la aplicación a este repositorio y realizar **commit y push después de cada actualización futura**. Esta autorización cubre la publicación de los cambios solicitados en este proyecto; no autoriza publicar secretos ni modificar otros repositorios.

## 1. Completar y publicar cada actualización

Implementa el cambio solicitado, realiza las comprobaciones pertinentes y actualiza la documentación afectada. Después revisa los archivos que se van a incluir, crea un commit que explique el cambio y haz push a la rama de trabajo del remoto de este repositorio, sin pedir otra confirmación rutinaria. Verifica que el remoto contiene el commit antes de comunicar que la actualización está publicada.

Conserva el trabajo ajeno y sincroniza los cambios remotos sin sobrescribirlos. No utilices push forzado ni reescribas el historial publicado. Si una restricción de acceso, protección de rama o error de red impide terminar, conserva el trabajo local y comunica exactamente qué quedó pendiente; no declares completado el push.

## 2. Conservar identidad y progreso

Mantén el paquete `com.miaumaticas.app`, el certificado original, el origen local del WebView y las claves y el esquema de almacenamiento del progreso. Conserva los identificadores de los gatos existentes y realiza migraciones compatibles cuando un cambio de datos lo requiera. No borres el progreso para resolver un problema de implementación o de pruebas.

La clave de firma y su contraseña se restauran por una vía privada en `android/signing/`. **Nunca publiques ese directorio, claves privadas, contraseñas, tokens ni archivos ZIP que los contengan.** Comprueba las exclusiones y los archivos preparados para el commit; conserva las herramientas descargadas, intermediarios de compilación y dependencias de pruebas fuera de Git. El certificado público del APK y su huella pueden publicarse.

Un clon público carece de las claves originales. El script actual genera una clave si no la encuentra, pero `verify-android.py` exige el certificado original y falla, aunque haya quedado un APK generado. No publiques ese APK como actualización oficial y no cambies la huella esperada para esquivar el fallo. Una identidad distinta solo corresponde a una bifurcación expresamente solicitada y no puede actualizar las instalaciones originales.

## 3. Versiones y APK

Cuando una actualización produzca un APK nuevo, incrementa `versionCode` y `versionName` en `android/AndroidManifest.xml` y sincroniza la versión de la interfaz y la documentación. Conserva el nombre visible **Miautemáticas** y usa nombres de archivo como `Miautematicas-1.3.0.apk`. No reutilices el número de una versión ya distribuida para un APK diferente.

Compila con `./build-android.sh` y exige que termine correctamente, incluida la ejecución de `verify-android.py`. Revisa la firma original, los metadatos, la alineación, la inclusión de recursos y el recibo de compilación. Entrega el APK firmado y verificado al usuario como archivo descargable, por separado del repositorio. Documenta los cambios y la versión en `README.md`, `CAMBIOS.md` y, cuando corresponda, `LEEME.md`. Los binarios APK no se incluyen en el historial Git; cuando haya un canal de publicación de artefactos disponible, puede utilizarse sin incorporar claves privadas. Conserva los informes anteriores como históricos, sin atribuirles comprobaciones de una versión nueva.

## 4. Pruebas y alcance de las afirmaciones

Selecciona las pruebas según el cambio, siguiendo `tests/README.md`. Para aritmética, opciones, recompensas o temporizadores, utiliza la regresión amplia `node tests/e2e.cjs`. Para colección, desbloqueos, persistencia o disposición de la galería, utiliza la suite específica; comprueba también los recursos gráficos o el audio si cambian. Las modificaciones exclusivas de documentación no requieren repetir pruebas del juego.

Registra el resultado real y distingue pruebas web, verificación del APK y ejecución en Android. Los informes nativos históricos documentan un emulador inestable; no prueban una versión nueva. Si cambia el contenedor Android, verifica el comportamiento afectado en un entorno disponible y explica cualquier límite concreto. No presentes una compilación correcta como prueba de que se han recorrido las pantallas en un teléfono.
