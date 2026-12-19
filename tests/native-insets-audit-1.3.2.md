# Auditoría nativa de Insets · Miautemáticas 1.3.2

Fecha de revisión: **2026-12-19**. Esta auditoría cubre el cambio de `MainActivity.onApplyWindowInsets`, con `minSdkVersion=24` y `targetSdkVersion=35`. Es una revisión del código y del contrato documentado de Android/WebView; no acredita una ejecución de 1.3.2 en Android.

## 1. Origen del espacio duplicado y cambio revisado

En la versión anterior del repositorio, el listener del contenedor obtenía los insets de las barras y el recorte de pantalla, aplicaba esas distancias como padding y devolvía el mismo objeto `WindowInsets` sin modificar. El WebView es un hijo del contenedor. Ese patrón coincide con el escenario que Chromium documenta: si la aplicación reserva el espacio nativamente y vuelve a transmitir los mismos insets, WebView puede comunicar otra vez ese espacio mediante las áreas seguras CSS y producir separación adicional.

La corrección conserva el padding nativo y devuelve a los hijos valores cero para los tipos ya atendidos. Chromium recomienda los ceros frente al consumo total cuando deben notificarse cambios posteriores: así WebView recibe la actualización y puede limpiar un valor anterior. El código evita devolver `WindowInsets.CONSUMED` en la rama moderna. Esta coincidencia entre el código anterior y la documentación sustenta la causa propuesta; el efecto visual definitivo en el teléfono todavía requiere comprobación nativa.

## 2. Compatibilidad desde API 24 hasta API 35

En **API 30–35**, el listener calcula `systemBars() | displayCutout()`, aplica su máximo por cada lado al contenedor y construye el resultado mediante `new WindowInsets.Builder(insets)`. La copia se modifica con `setInsets(safeTypes, Insets.NONE)`, `setInsetsIgnoringVisibility(safeTypes, Insets.NONE)` y `setDisplayCutout(null)`. Los dos setters por máscara existen desde API 30; el constructor y `setDisplayCutout` existen desde API 29. Todas esas llamadas quedan dentro de la condición `SDK_INT >= 30`.

La máscara modificada no incluye `ime()`. Al partir de una copia de los insets originales, **IME y los otros tipos no seleccionados se conservan en API 30+**. También se evita la excepción documentada de `setInsetsIgnoringVisibility` cuando la máscara incluye IME. Poner el recorte a `null` es un argumento admitido por el contrato de Android. No se altera el identificador de paquete, el origen local del WebView ni el almacenamiento del progreso.

En **API 24–29**, se conserva la forma anterior de calcular el padding mediante los getters de system-window insets. El objeto devuelto sustituye esos cuatro valores por cero y consume los stable insets; en **API 28–29** consume además el display cutout. `replaceSystemWindowInsets(int,int,int,int)` existe desde API 20, `consumeStableInsets()` desde API 21 y `consumeDisplayCutout()` desde API 28. La última llamada está protegida por su comprobación de versión. Las APIs anteriores a 30 no ofrecen aquí la separación por tipos utilizada por la rama moderna; la afirmación de preservación específica de IME no se extiende a esta rama antigua.

## 3. Verificación realizada y límites

Se revisaron el listener anterior conservado en Git, el listener corregido y los niveles de API documentados de sus llamadas. No se detectó una llamada nueva sin la condición de versión correspondiente. **La compilación de la implementación nativa de 1.3.2 y la verificación del APK han terminado correctamente**: compilación Java con API 35, conversión a DEX, certificado original, firmas v2/v3, alineación y recursos incluidos. Esto verifica el empaquetado y la resolución de las APIs al compilar; no constituye una ejecución de la aplicación en Android. La huella definitiva del APK se registra en el recibo de compilación y en la publicación de GitHub Releases.

No existe un entorno Android ejecutable disponible en este workspace: no se localizaron `adb`, Android Emulator, QEMU, una imagen de sistema o un AVD en PATH ni en las ubicaciones de trabajo y herramientas examinadas. Tampoco están `/dev/kvm` o `/dev/dri`. Solo quedan las herramientas de compilación y el SDK de API 35; la carpeta del emulador anterior ya no está. No se descargaron dependencias grandes ni se instalaron herramientas.

El [informe nativo histórico](android-runtime/runtime-report.json) describe una prueba de una versión anterior con un emulador inestable; no verifica este cambio. Las comprobaciones de diseño y animación de la interfaz web se registran en informes separados y tampoco prueban el reparto de insets entre Android y WebView. No se han creado stubs JVM que reproduzcan las llamadas de la implementación, porque no aportarían evidencia sobre ese reparto real.

La comprobación nativa pendiente debe observar el contenedor y el WebView reales: introducir barras y recorte no nulos, comprobar el padding del contenedor y los ceros remitidos al hijo, mantener un valor IME no nulo en API 30+ y después cambiar los insets a cero. La rotación y la navegación del sistema deben comprobarse visualmente para confirmar que no quedan áreas seguras anteriores ni un espacio adicional. Este es un plan de comprobación, no una prueba ejecutada.

## 4. Fuentes oficiales

- [Chromium: Android WebView & Insets](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/insets.md): comportamiento de WebView, propagación a CSS y tratamiento de los insets ya reservados por la aplicación.
- [Android: WindowInsets.Builder](https://developer.android.com/reference/android/view/WindowInsets.Builder): constructor de copia, niveles de API, modificación por tipos y excepción relacionada con IME.
- [Android: WindowInsets](https://developer.android.com/reference/android/view/WindowInsets): contrato y disponibilidad de los métodos utilizados en la rama anterior a API 30.
