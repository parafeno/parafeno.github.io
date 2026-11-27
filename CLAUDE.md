# Contexto del proyecto

Portfolio de Pablo Aragón (marca: Parafeno), artista visual y generalista CGI
en Madrid. Sustituye al parafeno.com actual, hecho en WordPress con el tema
Semplice y alojado en EasyWP.

## Decisiones tomadas

- Primero los datos y las páginas de proyecto. La portada, al final: es solo
  una vista sobre los datos y se puede cambiar sin tocar los proyectos.
- Dirección visual: bariscavusoglu.info. Tipografía serif sin adornos,
  acento magenta, cero decoración, e índice lateral permanente con todos los
  proyectos siempre a la vista. Sustituye a la rejilla sobria de mivides.com
  que se probó primero (queda en el historial de git, commit dd817f9).
- El diagrama de nodos conectados por líneas para la portada se explora
  después, sobre el mismo modelo de datos.
- La obra propia va primero en el índice y se llama "Art". Los encargos van
  debajo y se llaman "Commissions". La palabra "Personal" quedaba fuera:
  restaba peso a la obra y la hacía parecer un pasatiempo.
- Títulos de proyecto: en Commissions manda la marca (Desigual, Dior,
  Hyundai x Buldak), no el nombre de la pieza, que baja a la primera línea
  de `datos`. La excepción son los encargos de marcas poco conocidas, donde
  se usa el nombre de la pieza (VISION, de Charlie Smits). En Art siempre se
  usa el nombre de la obra (Límite, In the flesh).
- Cuando `cliente` coincide con `titulo` no se escribe dos veces: la ficha y
  la rejilla se lo saltan.
- Direcciones en inglés: `/art/`, `/commissions/`, `/bio/`, `/press/`,
  `/contact/` y `/work/<proyecto>/`. Las fichas van todas bajo `/work/`
  porque hay proyectos que son Art y Commission a la vez y no pueden vivir
  en dos direcciones.
- Ninguna pieza de media puede pasar de `--alto-max` (76vh). Un vertical a lo
  ancho de la columna mide tres pantallas de alto y obliga a hacer scroll para
  verlo entero.
- Vídeo fuera del repositorio, en Vimeo. Imágenes en webp dentro de `media/`.
  Motivo: GitHub Pages tiene un límite de 100 MB por archivo, ~1 GB de repo y
  100 GB/mes de tráfico, y Git conserva los binarios en el historial para
  siempre aunque se borren.
- El blog (hoy en el repo `parafeno.github.io`) se migrará dentro de este
  sitio, en `/blog`, cuando el portfolio esté terminado. Hasta entonces no se
  toca.
- El índice lateral muestra solo los primeros 5 proyectos de Art y de
  Commissions (variable `limiteIndice` en `base.njk`) según el orden ya
  existente (`orden` y luego `anio`), con un "+" al final que lleva a
  `/art/` o `/commissions/`, donde está la rejilla completa sin límite.
  Los títulos "Art" y "Commissions" del índice son texto estático, no
  enlaces: la única puerta a la rejilla completa es el "+". No es un
  recorte aleatorio de verdad: en un sitio estático eso cambiaría en cada
  build sin control. Subir un proyecto en el recorte es cambiar su `orden`.
- Se quitó "Other projects" del final de la ficha de proyecto: es
  redundante con el índice lateral, que ya los tiene todos a la vista.
- Exposiciones conjuntas: un archivo en `src/exposiciones/` (mismas reglas
  de nombre que `src/work/`) con su propia página en `/work/<expo>/`, texto
  curatorial, foto de grupo opcional y la rejilla de las piezas. Cada
  proyecto que participó lleva el campo `exposicion: <slug>` apuntando a
  ese archivo. En Art/Commissions las piezas de una misma exposición se
  colapsan en una sola tarjeta (con un icono ⊞); en el índice lateral es un
  `<details>` nativo: el título enlaza a la ficha de la expo, la flecha
  despliega las piezas sin salir de la página. Primer caso real: "Las
  estrellas dicen No" (`src/exposiciones/las-estrellas-dicen-no.md`).
- Apartado oculto de IA en `/ai/` para clientes que piden trabajo con IA.
  No sale en el índice ni en ninguna rejilla y lleva `noindex`, pero no es
  privado: lo ve quien tenga el enlace. Cada entrada es un `.md` propio en
  `src/ia/` con su página en `/ai/<entrada>/`, con su making of y su media
  aparte de la ficha pública, que no cambia. `proyecto: <slug>` enlaza a la
  ficha de `src/work/` y presta su miniatura. Las áreas (imagen, video,
  vfx, 3d, concepto) están en `src/_data/areasIa.js`. "Concept" separa las
  previsualizaciones que no llegan a la pieza final, para que el cliente
  no las confunda con el resultado.
- Pablo edita textos, orden y tamaños con el editor local
  (`npm run editor`, `scripts/editor.js`): genera el sitio en `_editor/`
  con `editor = true` (marca `data-campo` en las plantillas, invisible en
  la web publicada) y escribe en los `.md` con la librería `yaml`, que
  conserva los comentarios. Cuando se añada un campo editable a una
  plantilla, hay que marcarlo con `data-campo` y que `aplicar()` de
  `scripts/editor.js` sepa escribirlo. A Claude le toca la organización,
  la resolución, lo responsive y lo nuevo.
- Tamaño de cada pieza de media: campo `tamano` (grande por defecto,
  medio = dos por fila, pequeno = tres por fila). En móvil todo a ancho
  completo.
- El WordPress de EasyWP sigue vivo hasta que este sitio esté terminado y
  convenza. No se cancela nada antes.

## Cómo trabajar con Pablo

Es experto en CGI y cómodo con la terminal, pero nuevo en desarrollo web.
Explicaciones en lenguaje accesible, archivos completos listos para copiar y
pegar en vez de fragmentos sueltos, y valoraciones profesionales honestas por
delante cuando algo sea mala idea o más trabajo del que parece. En español y
sin em dashes.

- Idioma: el contenido visible está en inglés, igual que el parafeno.com
  actual, porque los clientes son internacionales. Los nombres de campos y
  de clases CSS siguen en español, son código.
- Los SVG no se convierten: se copian tal cual a `media/` y en el proyecto se
  enlazan con su extensión. Rasterizar un logo vectorial solo empeora.
- Pipeline de media: los originales pesados van en `originales/`, que está
  excluido de git. `npm run imagenes` los convierte a webp en tres anchos
  dentro de `media/`, que sí se sube. Los vídeos se recomprimen con ffmpeg
  sin pista de audio antes de entrar en `media/`.

## Convenciones del código

- Nombres de campos y de clases CSS en español, sin acentos en los nombres de
  archivo ni en los identificadores.
- Un archivo `.md` por proyecto en `src/work/`. El nombre del archivo es
  la dirección de la página.
- Los campos fijos de un proyecto son solo los que necesita la maquinaria:
  `titulo`, `cliente`, `anio`, `tipo` y `orden`. Todo lo demás va en `datos`,
  una lista de líneas libres, porque cada proyecto tiene datos distintos.
- `tipo` admite un valor suelto o una lista: hay proyectos que son comerciales
  y personales a la vez.
- Las rutas de imagen van sin extensión: el atajo `{% imagen %}` monta el
  srcset a partir del manifiesto `src/_data/imagenes.json`.
- Toda la apariencia se controla desde las variables de `:root` en
  `src/assets/css/estilo.css`.
