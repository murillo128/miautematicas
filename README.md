# Miautemáticas

Aplicación para Android, en español, para practicar multiplicaciones y divisiones con gatitos de peluche, animaciones, sonidos y estrellas. Funciona sin conexión y no incluye publicidad, cuentas, compras, analítica ni permisos de red.

**Versión actual: 1.3.3.** Requiere Android 7.0 o posterior y Android System WebView actualizado. El APK firmado conserva el paquete y la firma de las versiones anteriores para actualizar sin borrar el progreso.

**[Descargar Miautematicas-1.3.3.apk](https://github.com/murillo128/miautematicas/releases/download/v1.3.3/Miautematicas-1.3.3.apk)** · [Página de la versión](https://github.com/murillo128/miautematicas/releases/tag/v1.3.3). Descarga el archivo desde Android y ábrelo para instalar o actualizar. Esta descarga contiene el APK firmado con el certificado original; la versión de GitHub incluye su SHA-256.

El historial Git contiene el código, las ilustraciones y las pruebas. Los APK se distribuyen como archivos de GitHub Releases; las claves privadas permanecen fuera del repositorio.

**Novedad de 1.3.3:** el círculo lila junto al gato de Inicio muestra un ovillo de lana coral, con el diseño aprobado en la vista previa. Se conserva el cartel «2 × 3» y la huella de la cabecera.

## 1. Cómo se juega

- **Aprender:** tablas del 1 al 10, en orden ascendente. La respuesta aparece después de cinco segundos o al tocar al gatito; otro toque al gato o el botón Siguiente permiten avanzar al propio ritmo.
- **Una tabla:** diez operaciones aleatorias de la tabla elegida, con tres opciones por pregunta.
- **Todas revueltas:** diez preguntas por ronda con ambos factores entre 2 y 9.
- **Dividir:** divisiones exactas, con divisor, cociente y opciones entre 2 y 9.

En los tres modos con opciones, la solución se muestra tras cada elección. Si hay un error, la opción elegida se marca en rojo y la correcta en verde, y la pantalla espera hasta pulsar **Siguiente**. Al acertar aparece el mismo botón con una barra de cuatro píxeles integrada en su borde inferior: se vacía durante dos segundos y avanza, o puedes pulsarlo antes. Tras la décima pregunta el botón indica **Ver resultados**. La cuenta atrás se pausa al pasar al fondo o abrir la confirmación de salida. Al responder aparece un brillo suave, sin cambiar el tamaño de los números ni desplazar los controles. Las estrellas desbloquean una colección de **diez gatos**; el progreso y los ajustes se guardan en el dispositivo.

La colección reúne diez compañeros y mantiene visibles la cabecera y el pie de la galería mientras se desplazan los gatos. El pie se ajusta al texto y queda abajo; Android reserva una sola vez el espacio de sus barras, evitando el hueco duplicado. Al elegir un gato aparece el tick y una celebración inmediata de menos de un segundo, sin mover su tarjeta. El icono muestra a la gatita tricolor con «2 × 3». La tarjeta de la colección en Inicio y su círculo muestran el gatito completo. La interfaz admite orientación vertical y horizontal, sonidos opcionales y movimiento reducido.

## 2. Compilar el APK

En Linux o WSL se necesitan Java 17+ con el módulo `jdk.compiler`, Python 3, `curl` y `unzip`. **Para firmar actualizaciones, restaura previamente y por un canal privado** `android/signing/miaumaticas.keystore` y `android/signing/password.txt`. Estos archivos están excluidos del repositorio y nunca deben publicarse.

```bash
chmod +x build-android.sh
./build-android.sh
```

El script descarga las herramientas oficiales de Android 35, verifica sus sumas SHA-256 y genera `dist/Miautematicas-1.3.3.apk`. `verify-android.py` comprueba paquete, versión, certificado original, firmas, alineación, iconos y coincidencia de los recursos web; escribe `dist/build-info.json`. Puedes repetirlo con `python3 verify-android.py`.

**Un clon público no contiene la firma privada.** Si falta, el script actual genera otra clave y puede dejar un APK creado, pero la verificación falla porque exige el certificado original. Ese archivo no actualiza la aplicación existente. Crear una aplicación independiente con otra identidad requiere cambiar expresamente el paquete y la configuración de firma/verificación. Los detalles de compilación y exportación del icono están en [android/README-ANDROID.md](android/README-ANDROID.md).

## 3. Ejecutar las pruebas

Las pruebas web utilizan Node.js, Playwright y Chromium; cada script crea su servidor local.

```bash
npm install --no-save playwright
npx playwright install chromium
node tests/e2e.cjs
```

[tests/README.md](tests/README.md) describe la cobertura y los informes. La [revisión del ovillo en Inicio](tests/home-yarn-review.md) registra su comprobación web previa al incremento de versión. La comprobación dirigida de 1.3.2 se recoge en [el informe de la galería](tests/report-gallery-footer-1.3.2.json); la regresión de los juegos de 1.3.1 se conserva como antecedente. La [revisión de los márgenes de Android](tests/native-insets-audit-1.3.2.md) documenta la corrección del hueco y su alcance. La verificación del APK comprueba el empaquetado; **no se ha realizado una ejecución nativa de 1.3.3 en emulador ni en teléfono**.

## 4. Documentación y mantenimiento

[LEEME.md](LEEME.md) contiene la guía de instalación, las reglas de juego y los límites de validación. [CAMBIOS.md](CAMBIOS.md) recoge el historial de versiones. `web/` contiene la interfaz y `android/` el contenedor local; [AGENTS.md](AGENTS.md) registra las instrucciones de mantenimiento, incluida la publicación mediante commit y push de cada actualización solicitada.

Los APK ya firmados se publican mediante `.github/apk-release.json` y el workflow `publish-apk.yml`. El publicador verifica la versión, las partes y el archivo completo, crea el tag y la Release, y confirma el archivo descargable. La publicación no compila ni necesita las claves de firma.
