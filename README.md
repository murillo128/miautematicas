# Miautemáticas

Aplicación para Android, en español, para practicar multiplicaciones y divisiones con gatitos de peluche, animaciones, sonidos y estrellas. Funciona sin conexión y no incluye publicidad, cuentas, compras, analítica ni permisos de red.

**Versión 1.4.0 · versionCode 8.** La entrega principal es un Android App Bundle firmado (`.aab`) para Play Console. La configuración utiliza `applicationId="com.murillo.miautematicas"`, `minSdkVersion=24`, `targetSdkVersion=36` y compilación con la plataforma Android 36. Requiere Android 7.0 o posterior y Android System WebView actualizado.

**[Descargar Miautematicas-1.4.0.aab](https://github.com/murillo128/miautematicas/releases/download/v1.4.0/Miautematicas-1.4.0.aab)** · [Página de la versión 1.4.0](https://github.com/murillo128/miautematicas/releases/tag/v1.4.0).

El usuario ha solicitado expresamente el nuevo identificador. **1.4.0 es una aplicación separada** de las versiones 1.0.0–1.3.3, cuyo paquete era `com.miaumaticas.app`: puede coexistir con ellas y no recibe automáticamente sus estrellas, gatos ni ajustes, aunque se reutilice el certificado original. El AAB se entrega para subirlo a Play Console; no se instala directamente al abrir el archivo en Android. Se genera también un APK para validación local, que no es el artefacto principal de esta entrega.

La descarga histórica [Miautematicas-1.3.3.apk](https://github.com/murillo128/miautematicas/releases/download/v1.3.3/Miautematicas-1.3.3.apk) y su [página de versión](https://github.com/murillo128/miautematicas/releases/tag/v1.3.3) corresponden a la identidad anterior. El historial Git contiene código, ilustraciones y pruebas; los APK y AAB se entregan por separado y las claves privadas permanecen fuera del repositorio.

Se mantiene la interfaz de 1.3.3: el círculo lila junto al gato de Inicio muestra el ovillo de lana coral aprobado, y se conservan el cartel «2 × 3», los cuatro modos y la galería de diez gatos.

## 1. Cómo se juega

- **Aprender:** tablas del 1 al 10, en orden ascendente. La respuesta aparece después de cinco segundos o al tocar al gatito; otro toque al gato o el botón Siguiente permiten avanzar al propio ritmo.
- **Una tabla:** diez operaciones aleatorias de la tabla elegida, con tres opciones por pregunta.
- **Todas revueltas:** diez preguntas por ronda con ambos factores entre 2 y 9.
- **Dividir:** divisiones exactas, con divisor, cociente y opciones entre 2 y 9.

En los tres modos con opciones, la solución se muestra tras cada elección. Si hay un error, la opción elegida se marca en rojo y la correcta en verde, y la pantalla espera hasta pulsar **Siguiente**. Al acertar aparece el mismo botón con una barra de cuatro píxeles integrada en su borde inferior: se vacía durante dos segundos y avanza, o puedes pulsarlo antes. Tras la décima pregunta el botón indica **Ver resultados**. La cuenta atrás se pausa al pasar al fondo o abrir la confirmación de salida. Al responder aparece un brillo suave, sin cambiar el tamaño de los números ni desplazar los controles. Las estrellas desbloquean una colección de **diez gatos**; el progreso y los ajustes se guardan en el dispositivo.

La colección reúne diez compañeros y mantiene visibles la cabecera y el pie de la galería mientras se desplazan los gatos. El pie se ajusta al texto y queda abajo; Android reserva una sola vez el espacio de sus barras, evitando el hueco duplicado. Al elegir un gato aparece el tick y una celebración inmediata de menos de un segundo, sin mover su tarjeta. El icono muestra a la gatita tricolor con «2 × 3». La tarjeta de la colección en Inicio y su círculo muestran el gatito completo. La interfaz admite orientación vertical y horizontal, sonidos opcionales y movimiento reducido.

## 2. Compilar el AAB y el APK de validación

En Linux o WSL se necesitan Java 17+ con el módulo `jdk.compiler`, Python 3, `curl` y `unzip`. **Restaura previamente y por un canal privado** `android/signing/miaumaticas.keystore` y `android/signing/password.txt` para reutilizar la clave y el certificado originales. Ambos archivos están excluidos del repositorio. Si falta la clave original, la compilación debe detenerse al principio, sin generar otra identidad de firma.

```bash
chmod +x build-android.sh build-bundle.sh
./build-bundle.sh
```

`build-bundle.sh` llama a `build-android.sh --bundle` y genera tanto `dist/Miautematicas-1.4.0.aab` como el APK universal derivado `dist/Miautematicas-1.4.0.apk` para validación local. Si solo necesitas preparar un APK, utiliza `./build-android.sh`. El flujo emplea la plataforma Android 36 y las herramientas fijadas por los scripts; `verify-bundle.py` registra la comprobación del AAB en `dist/bundle-info.json` y `verify-android.py` la del APK en `dist/build-info.json`.

**Un clon público no contiene la firma privada.** El cambio de paquete no permite sustituir silenciosamente el certificado ni modificar la huella esperada para superar una comprobación fallida. Para 1.4.0 se recuperó la clave original y se completó la validación del AAB y del APK derivado; el [recibo de la entrega](android/release-1.4.0.json) conserva el resultado. Los detalles están en [android/README-ANDROID.md](android/README-ANDROID.md).

## 3. Ejecutar las pruebas

Las pruebas web utilizan Node.js, Playwright y Chromium; cada script crea su servidor local.

```bash
npm install --no-save playwright
npx playwright install chromium
node tests/e2e.cjs
```

[tests/README.md](tests/README.md) describe la cobertura y los informes. La [revisión del ovillo en Inicio](tests/home-yarn-review.md) registra su comprobación web anterior a 1.3.3. La comprobación dirigida de 1.3.2 se recoge en [el informe de la galería](tests/report-gallery-footer-1.3.2.json); la regresión de los juegos de 1.3.1 se conserva como antecedente. La [revisión de los márgenes de Android](tests/native-insets-audit-1.3.2.md) documenta la corrección del hueco y su alcance. Estos informes no constituyen una prueba funcional nueva de 1.4.0. El AAB y su APK derivado están verificados como artefactos, pero **1.4.0 no se ha ejecutado en Android ni se ha enviado a Play Console**.

## 4. Documentación y mantenimiento

[LEEME.md](LEEME.md) contiene la guía de instalación, las reglas de juego y los límites de validación. [CAMBIOS.md](CAMBIOS.md) recoge el historial de versiones. `web/` contiene la interfaz y `android/` el contenedor local; [AGENTS.md](AGENTS.md) registra las instrucciones de mantenimiento, incluida la publicación mediante commit y push de cada actualización solicitada.

El publicador admite APK y AAB ya firmados mediante `.github/apk-release.json` y el workflow `publish-apk.yml`: comprueba el tipo de artefacto, la versión, las partes y el archivo completo antes de crear el tag y la Release. La entrega 1.4.0 publica el AAB como archivo principal. Este proceso distribuye los artefactos en GitHub sin compilar ni incorporar claves de firma; la subida a Play Console es un paso distinto.
