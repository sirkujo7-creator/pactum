# Música del juego: indicaciones para generarla (Suno, Udio u otra herramienta)

**Estado (0.184.0):** las seis piezas ya existen, compuestas y grabadas por Claude con `herramientas/componer-musica.py` e instrumentos reales de dominio público (ver `src/musica/LEEME.txt`). Estas indicaciones quedan por si Juan quiere reemplazar alguna por una hecha con IA.

Referencia de Juan: «Experience» de Ludovico Einaudi. Las herramientas no aceptan nombres de artistas, así que se describe el estilo: piano minimalista con arpegios que se repiten, cuerdas que crecen poco a poco y un clímax emotivo que vuelve a la calma. Cada época le suma un instrumento o un ritmo del Tolima, sin perder ese estilo.

**Para todas:** instrumental (sin voz), de 2 a 3 minutos, que el final se pueda unir con el principio (para repetirla sin corte), MP3. Guarda cada archivo con su nombre exacto y pásamelo:

| Archivo | Época | Indicación para la herramienta (en inglés funciona mejor) |
| --- | --- | --- |
| `fundacion.mp3` | Fundación y tierras baldías | Minimalist neoclassical piano, slow repeating arpeggios in a major key, soft string ensemble slowly building, gentle Andean wooden flute, sense of beginning and open land, warm, instrumental, no vocals, seamless loop |
| `cafe.mp3` | El café y los arrieros | Minimalist neoclassical piano with repeating arpeggios in 6/8, light Andean tiple guitar strumming, strings swelling, hopeful and pastoral, coffee mountains at dawn, instrumental, no vocals, seamless loop |
| `violencia.mp3` | La Violencia | Minimalist neoclassical piano in a minor key, slow repeating arpeggios, sorrowful cello and violin rising to an emotional climax and fading, restrained and grieving, instrumental, no vocals, seamless loop |
| `modernizacion.mp3` | Modernización y migración | Minimalist neoclassical piano, faster repeating arpeggios in 3/4 like a Colombian pasillo, strings and soft bandola mandolin, movement and change, bittersweet, instrumental, no vocals, seamless loop |
| `paz.mp3` | Conflicto y acuerdos de paz | Minimalist neoclassical piano, repeating arpeggios that start fragile and slowly open, string orchestra building to a cathartic, hopeful climax, reconciliation, instrumental, no vocals, seamless loop |
| `digital.mp3` | Era digital y cambio climático | Minimalist neoclassical piano with subtle ambient textures, repeating arpeggios, airy strings, calm and reflective, nature and the future, instrumental, no vocals, seamless loop |

**Dónde van:** `src/musica/<nombre>.mp3`. Al agregar un archivo, su nombre (sin «.mp3») se anota en `src/musica/lista.json`. Si una época no tiene archivo, suena la música de cuerdas que hace el juego.

**Revisar:** que las condiciones de la herramienta permitan usar la música en el juego (y si piden mencionarla).
