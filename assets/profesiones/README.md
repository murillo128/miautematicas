# Los sueños de la pandilla

Doce michis, doce profesiones y cuatro hitos por camino. En cada etapa cambian el atuendo del michi y el objeto del ovillo. La felicitación muestra qué ha aprendido el personaje y cómo lo pone en práctica.

![Los doce michis al completar su profesión](muestras/pandilla.webp)

## Los cuatro hitos de cada michi

Pulsa el nombre para ver la lámina con los cuatro retratos, sus objetos y las pantallas de logro.

| Michi | Profesión | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| [Miso](muestras/miso.webp) | Chef | Manos a la masa | Una vuelta en el aire | La tarta de fresas | El gran banquete |
| [Pixel](muestras/pixel.webp) | Inventor | Una idea en papel | Todo encaja | El primer parpadeo | ¡Hola, robot! |
| [Nube](muestras/nube.webp) | Astronauta | La Luna de cerca | Prueba de vuelo | Rumbo a la Luna | Huellas en la Luna |
| [Mochi](muestras/mochi.webp) | Bailarín | El primer paso | Giro completo | El ensayo general | Noche de estreno |
| [Chispa](muestras/chispa.webp) | Bombera | La primera alerta | Puntería de agua | Rescate en lo alto | Al frente del equipo |
| [Cacao](muestras/cacao.webp) | Jardinero | Una semilla al sol | Dos hojitas | Más alto que Cacao | Un jardín para todos |
| [Luna](muestras/luna.webp) | Pintora | El primer boceto | Un color nuevo | Un mural enorme | La exposición |
| [Copito](muestras/copito.webp) | Veterinario | Una nueva amistad | La primera revisión | Una pata vendada | La clínica abre hoy |
| [Canela](muestras/canela.webp) | Arquitecta | A la medida | El plano secreto | Una casa diminuta | Libros en las ramas |
| [Pipa](muestras/pipa.webp) | Paleontóloga | Una pisada gigante | Un mar escondido | Huesos a la vista | El gigante del museo |
| [Shamsa](muestras/shamsa.webp) | Compositor | El primer compás | Una melodía | La partitura | El gran concierto |
| [Ponyo](muestras/ponyo.webp) | Oceanógrafa | Tesoros de la orilla | Mar adentro | El mapa de coral | Una luz en el fondo |

## Archivos de cada hito

Cada una de las 48 carpetas contiene cuatro imágenes WebP. La carpeta de ejemplo [miso/1](miso/1) corresponde a la primera receta de Miso.

| Archivo | Tamaño en píxeles | Uso |
|---|---|---|
| [michi.webp](miso/1/michi.webp) | 512 × 512 | Retrato de cuerpo entero con fondo transparente |
| [objeto.webp](miso/1/objeto.webp) | 256 × 256 | Objeto transparente para el espacio del ovillo |
| [escena.webp](miso/1/escena.webp) | 608 × 608 | Ilustración de la historia con fondo, sin texto ni interfaz |
| [logro.webp](miso/1/logro.webp) | 1080 × 2160 | Maqueta estática de la felicitación en español |

El [catálogo](catalogo.json) recoge los colores, los textos y las rutas relativas de los 192 recursos y las 13 láminas de [muestras](muestras). El campo `key` corresponde al identificador del michi en el juego. El campo `id` es el nombre de su carpeta.

Las pantallas muestran el progreso y el botón «Continuar» como referencia visual. Los objetos son ilustraciones. Desde 1.6.0, [prepare-dreams.py](../../scripts/prepare-dreams.py) copia los tres recursos de cada paso y genera los textos para el juego. La pantalla se dibuja en la aplicación con controles reales. Los cuatro hitos requieren 3, 8, 15 y 24 estrellas acumuladas con cada michi, después de reunir a la pandilla.
