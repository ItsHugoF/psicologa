# Web psicóloga accesible (demo)

Web de una psicóloga ciega, pensada para cualquier público y adaptada a personas ciegas, con baja visión, sordas o con movilidad reducida. Funciona con lectores de pantalla (NVDA, JAWS, VoiceOver, TalkBack) y con teclado.

HTML, CSS y JavaScript sin dependencias ni proceso de compilación. Para verla, abrir `index.html` con conexión a internet: las fotos se cargan desde Unsplash.

## Estructura
- `index.html`: la página
- `css/styles.css`: estilos, temas (claro, más contraste, oscuro) y tamaños de texto
- `js/main.js`: panel de accesibilidad, titulares e ilustraciones animados, lectura en voz alta, ejercicio de respiración y validación del formulario
- `enviar.php`: envío del formulario de cita (necesita PHP con `mail()`)
- `fonts/`: Atkinson Hyperlegible Next y Gabarito, alojadas en local

Los datos inventados para la demo, lo que hay que cambiar y lo pendiente están en `LEEME.md`.
