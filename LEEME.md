# Demo web psicóloga (Marta Lois es un nombre inventado)

HTML, CSS y JS sin dependencias. Abrir `index.html`.

## Inventado para la demo (cambiar por lo real)
- Nombre «Marta Lois», correo hola@martalois.es, teléfono 600 000 000
- Dirección «Rúa Exemplo, 12», Vigo, horario
- «Más de diez años», «desde 2019 en mi propia consulta», «primero en una asociación»
- Formación y especialización, nº de colegiada G-0000, registro sanitario C.00.0000
- Precio 55 € y sesiones de 50 minutos
- Accesibilidad de la consulta: sin escalones, ascensor, perro guía, braille, LSE
- El logo es la letra «m» en braille (puntos 1, 3 y 4): si se llama de otra forma, cambiar la letra en `.logo-dots` y en el favicon

## Fotos
- Son de Unsplash (licencia libre, uso comercial permitido, sin atribución obligatoria). Ahora se cargan desde images.unsplash.com.
- Para publicar, descargarlas a una carpeta `img/` y cambiar las rutas en index.html. IDs usados:
  - photo-1604881988758-f76ad2f7aac1 (manos con tazas, portada)
  - photo-1574887427561-d3d5d58c9273 (línea braille, portada)
  - photo-1581597359121-0f69057e2fb1 (perro guía)
  - photo-1637245048732-adf1a547835e (sala con sillones)
  - photo-1628645339131-0c39c7527856 (videollamada)
  - photo-1699720213476-0e63f5a4d21c (mujer con auriculares)
  - photo-1633945984522-a19268cc75ad (taza de té junto a la ventana)
- Todas tienen texto alternativo descriptivo para lectores de pantalla. Si se cambia una foto, cambiar también su `alt`.

## Huecos para fotos
- «Sobre mí»: sustituir el SVG dentro de `<figure class="photo">` por `<img src="img/foto.jpg" alt="…">`. El texto alternativo tiene que describir la foto de verdad.

## Accesibilidad
- Funciona entera con lector de pantalla (NVDA, JAWS, VoiceOver, TalkBack) y teclado
- Los titulares animados guardan el texto original oculto para el lector; las palabras animadas están ocultas para él
- Ilustraciones decorativas ocultas al lector
- Panel: tamaño de texto, colores (claro, más contraste, oscuro), lectura fácil, espaciado, guía de lectura, marcar enlaces, cursor grande, quitar animaciones, leer en voz alta
- Si el sistema tiene «reducir movimiento», no hay animaciones
- axe-core: 0 errores; sin scroll horizontal con texto al doble en móvil

## Pendiente
- Páginas legales (accesibilidad, aviso legal, privacidad, cookies)
- `enviar.php` necesita PHP con mail(); cambiar `$DESTINO` y `$REMITENTE`
