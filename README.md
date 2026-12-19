# Miautemáticas

Aplicación para Android, en español, para practicar multiplicaciones y divisiones con gatitos de peluche, animaciones, sonidos y estrellas. Funciona sin conexión y no incluye publicidad, cuentas, compras, analítica ni permisos de red.

**Versión actual: 1.3.0.** Requiere Android 7.0 o posterior y Android System WebView actualizado. El APK firmado se entrega por separado y conserva el paquete y la firma de las versiones anteriores para actualizar sin borrar el progreso. Este repositorio contiene el código, las ilustraciones y las pruebas; no almacena los APK ni las claves privadas.

## 1. Cómo se juega

- **Aprender:** tablas del 1 al 10, en orden ascendente. La respuesta aparece después de cinco segundos o al tocar al gatito; Siguiente permite avanzar al propio ritmo.
- **Una tabla:** diez operaciones aleatorias de la tabla elegida, con tres opciones por pregunta.
- **Todas revueltas:** diez preguntas por ronda con ambos factores entre 2 y 9.
- **Dividir:** divisiones exactas, con divisor, cociente y opciones entre 2 y 9.

En los tres modos con opciones, la solución se muestra tras cada elección y una barra de dos segundos indica el avance automático. Los temporizadores se pausan al pasar al fondo o abrir la confirmación de salida. Las estrellas desbloquean una colección de **diez gatos**; el progreso y los ajustes se guardan en el dispositivo.

La versión 1.3.0 añade cuatro compañeros, mantiene visibles la cabecera y el pie de la galería mientras se desplazan los gatos, y estrena el icono de la gatita tricolor con «2 × 3». La interfaz admite orientación vertical y horizontal, sonidos opcionales y movimiento reducido.

## 2. Compilar el APK

En Linux o WSL se necesitan Java 17+ con el módulo `jdk.compiler`, Python 3, `curl` y `unzip`. **Para firmar actualizaciones, restaura previamente y por un canal privado** `android/signing/miaumaticas.keystore` y `android/signing/password.txt`. Estos archivos están excluidos del repositorio y nunca deben publicarse.

```bash
chmod +x build-android.sh
./build-android.sh
```

El script descarga las herramientas oficiales de Android 35, verifica sus sumas SHA-256 y genera `dist/Miautematicas-1.3.0.apk`. `verify-android.py` comprueba paquete, versión, certificado original, firmas, alineación, iconos y coincidencia de los recursos web; escribe `dist/build-info.json`. Puedes repetirlo con `python3 verify-android.py`.

**Un clon público no contiene la firma privada.** Si falta, el script actual genera otra clave y puede dejar un APK creado, pero la verificación falla porque exige el certificado original. Ese archivo no actualiza la aplicación existente. Crear una aplicación independiente con otra identidad requiere cambiar expresamente el paquete y la configuración de firma/verificación. Los detalles de compilación y exportación del icono están en [android/README-ANDROID.md](android/README-ANDROID.md).

## 3. Ejecutar las pruebas

Las pruebas web utilizan Node.js, Playwright y Chromium; cada script crea su servidor local.

```bash
npm install --no-save playwright
npx playwright install chromium
node tests/gallery-1.3.cjs
```

La regresión amplia se ejecuta con `node tests/e2e.cjs`. [tests/README.md](tests/README.md) describe la cobertura, las comprobaciones gráficas y de sonido y los informes. La comprobación de 1.3.0 pasó sus [ocho grupos de pruebas web](tests/report-web-1.3.0.json). La verificación del APK comprueba el empaquetado; **no se ha realizado una ejecución nativa de 1.3.0 en emulador ni en teléfono**.

## 4. Documentación y mantenimiento

[LEEME.md](LEEME.md) contiene la guía de instalación, las reglas de juego y los límites de validación. [CAMBIOS.md](CAMBIOS.md) recoge el historial de versiones. `web/` contiene la interfaz y `android/` el contenedor local; [AGENTS.md](AGENTS.md) registra las instrucciones de mantenimiento, incluida la publicación mediante commit y push de cada actualización solicitada.
