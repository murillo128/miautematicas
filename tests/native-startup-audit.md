# Auditoría del cierre al iniciar — versión 1.0.0

## Defecto encontrado

La actividad consulta `getWindow().getInsetsController()` antes de crear la vista de la ventana mediante `setContentView()` o `getDecorView()`. Este camino se ejecuta en Android 11 (API 30) y posteriores. La comprobación posterior `c != null` no protege la llamada que obtiene el controlador.

En la implementación oficial `PhoneWindow` de Android 15, `getInsetsController()` accede directamente a `mDecor`. Si la vista no existe todavía, la llamada lanza `NullPointerException`. `getDecorView()` y `setContentView()` sí inicializan esa vista. Los ajustes de color, contraste y ajuste de barras que aparecen antes de la llamada no la crean. La implementación base de `Activity.onCreate()` tampoco crea la vista en este inicio.

El defecto se comprobó también en el APK entregado: `dexdump` muestra la llamada a `Window.getInsetsController` en la posición `0x004c` de `MainActivity.onCreate`, mientras que `setContentView` aparece después, en `0x00f5`. No hay captura de excepciones en ese método. La evidencia desensamblada se conserva en `native-original-dex.txt`.

El fallo se reprodujo al instalar y abrir el APK original en un emulador Android 15 (API 35). El registro muestra `FATAL EXCEPTION: main`, una `NullPointerException` en `PhoneWindow.getInsetsController(4092)` y la llamada desde `MainActivity.onCreate(44)`. El registro íntegro está en `android-runtime/original-crash-logcat.txt`. Esta ejecución confirma la causa identificada en el código y en el DEX. No es un registro extraído del teléfono del usuario.

## Corrección propuesta

Crear el contenido de la ventana antes de pedir el controlador de barras. Aplicar su apariencia tras `setContentView()` o desde una devolución de llamada de vista adjuntada, y mantener la comprobación por versión de Android. No hace falta añadir permisos de red para resolver este problema.

La versión 1.1.0 aplica la corrección: el DEX de `MainActivity.onCreate` llama a `setContentView` en `0x00e6` y publica la configuración de barras en `0x00f2`. El código publicado obtiene primero `getDecorView()` y después el controlador, con comprobación de nulo. La inspección del binario corregido está en `native-fixed-dex.txt`; la validación de ejecución del APK corregido se registra por separado en `android-runtime/runtime-report.json`.

## Otras comprobaciones

El manifiesto y el DEX coinciden en el paquete y la actividad de inicio. No hay bibliotecas nativas dependientes de ABI. El código utiliza APIs recientes dentro de comprobaciones de versión. `setBlockNetworkLoads(true)` es compatible con no solicitar permiso de Internet; según la documentación oficial, el caso que lanza `SecurityException` es intentar habilitar cargas de red mediante `false` sin dicho permiso. No se encontró evidencia de que ese ajuste sea la causa del cierre.

## Fuentes primarias

- [PhoneWindow de Android 15](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r5/core/java/com/android/internal/policy/PhoneWindow.java): `getInsetsController()`, `getDecorView()`, `setContentView()` y `setDecorFitsSystemWindows()`.
- [Activity de Android 15](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r5/core/java/android/app/Activity.java): implementación de `onCreate()`.
- [WebSettings](https://developer.android.com/reference/android/webkit/WebSettings#setBlockNetworkLoads(boolean)): permiso de red y comportamiento de `setBlockNetworkLoads()`.
