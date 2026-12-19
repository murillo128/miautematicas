# Miautemáticas — aceptación de la versión 1.3.0

## Modos y rangos

Aprender y Una tabla permiten seleccionar cualquiera de las tablas del 1 al 10 y utilizan factores del 1 al 10. Aprender presenta esos factores en orden ascendente, oculta la respuesta durante cinco segundos y permite revelarla antes al tocar el gato. La respuesta permanece visible hasta pulsar Siguiente.

Todas revueltas utiliza exclusivamente factores del 2 al 9 en ambos lados. Dividir presenta divisiones exactas cuyo divisor y cociente están entre 2 y 9. Los tres juegos con opciones contienen diez preguntas por ronda y cada pregunta ofrece tres valores distintos, con una única solución. Los distractores respetan el rango del modo. No se incluyen tablas del 11 ni del 12.

## Respuestas y avance

Elegir cualquier respuesta muestra el resultado y bloquea las tres opciones. Cuando se falla, se señala la opción elegida y se muestra claramente la solución correcta. Una barra de cuatro píxeles se reduce desde su borde derecho durante dos segundos; después aparece automáticamente la siguiente pregunta o el resumen. No se exige otro toque para continuar ni se permite cambiar la elección. Antes de responder se puede pensar sin límite de tiempo.

El resumen cuenta los aciertos y concede una sola recompensa al terminar: una estrella, dos a partir de cinco aciertos y tres a partir de ocho. Los fallos no suman aciertos y una pausa o un evento duplicado no debe conceder recompensas adicionales. Aprender continúa dando una estrella al completar la tabla.

## Colección y progreso

La colección contiene diez gatos diferentes. Miso, Pixel, Nube, Mochi, Chispa y Cacao conservan sus identificadores y sus umbrales anteriores de 0, 3, 7, 12, 18 y 25 estrellas. Se añaden Luna a las 32, Copito a las 40, Canela a las 49 y Pipa a las 60. Un gato bloqueado no puede seleccionarse; al alcanzar su umbral puede elegirse y debe seguir seleccionado al volver a abrir la aplicación.

Actualizar la aplicación conserva las estrellas, el número de rondas, los datos de las tablas, las preferencias y cualquier selección válida anterior. Los contadores se adaptan a un total de diez gatos. Al completar una ronda o una tabla que alcance un nuevo umbral, se muestra el nuevo compañero desbloqueado.

## Navegación y disposición

Enviar la app al fondo o abrir la confirmación de salida congela el tiempo restante, tanto al aprender como durante la respuesta de los juegos. Reanudar conserva ese tiempo; cerrar la confirmación mientras la app sigue en pausa no inicia el reloj. Salir cancela todos los avances pendientes, de modo que nunca salten preguntas en una ronda nueva ni se sustituya una pantalla visitada después.

Inicio muestra los cuatro modos y todos sus controles sin desplazamiento vertical ni horizontal en los tamaños móviles y tabletas comprobados. En la galería, solo se desplaza la cuadrícula de gatos: la cabecera y el pie permanecen visibles e inmóviles. El último gato se puede alcanzar y seleccionar incluso en horizontal con 320 píxeles de alto. Seleccionar una tarjeta mantiene la posición de la galería y el foco, y al volver a Inicio no quedan restricciones de desplazamiento de la pantalla anterior.

## Límites de validación

La prueba específica de la versión 1.3.0 utiliza Chromium mediante Playwright y comprende los cambios del catálogo y la galería, además de una regresión breve de los juegos. La suite amplia de 180 preguntas se conserva para cambios en la lógica de los ejercicios. La compilación, firma, contenido e icono del APK se comprueban por separado. Estas pruebas web no acreditan por sí solas la instalación, la interacción o el audio en un dispositivo Android.
