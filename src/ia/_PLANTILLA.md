---
# ==========================================================================
# PLANTILLA DE ENTRADA DE IA (apartado oculto, parafeno.com/ai/)
# Duplica este archivo, renombralo y borra las dos lineas de abajo
# (permalink y eleventyExcludeFromCollections) para que se publique.
# El nombre del archivo es la direccion: "dior.md" da parafeno.com/ai/dior/
# Usa solo minusculas, sin acentos y con guiones en vez de espacios.
#
# Una entrada de IA es una pagina aparte: aunque hable de un proyecto que
# ya esta en /work/, aqui va su propio contenido (making of, pruebas,
# previs...). La ficha publica del proyecto no cambia.
# ==========================================================================
permalink: false
eleventyExcludeFromCollections: true

titulo: "Nombre de la marca o la pieza"
cliente: "Cliente"
anio: 2026
orden: 0                  # subelo (10, 20...) para fijarlo arriba en /ai/

# OPCIONAL. Nombre de archivo de la ficha original en src/work/, sin .md.
# Si esta, la entrada enlaza a ella y, si no tiene miniatura propia, usa
# la de la ficha original. Si no hay ficha original, borra la linea.
proyecto: dior

datos:
  - "Sauvage"
  - "Animation for social media"

# Que hizo la IA. Una linea por uso; un mismo proyecto puede tener varias
# areas. "area" es una de: imagen, video, vfx, 3d, concepto (lista en
# src/_data/areasIa.js). "herramientas" es opcional.
ia:
  - area: imagen
    uso: "Product backgrounds generated and relit to match the CGI render."
    herramientas: "ComfyUI, Flux"
  - area: concepto
    uso: "AI previs during the concept phase. Not part of the final piece."

# OPCIONAL. Miniatura propia para la lista de /ai/.
miniatura:
  src: /media/ia/dior/miniatura
  alt: "Descripcion corta"

# El making of: mismas piezas que en un proyecto normal (imagen, video,
# vimeo, youtube). Ver src/work/_PLANTILLA.md. Un "caption" debajo de
# cada pieza ayuda a explicar que es (render final, pase de IA, previs...).
media:
  - tipo: imagen
    src: /media/ia/dior/01
    alt: "Descripcion"
  - tipo: vimeo
    id: "123456789"
    ratio: "16 / 9"
    caption: "Breakdown"
# Sin "creditos": esta pagina no los ensena, ya estan en la ficha original.
---

Texto del making of. Puede ser un parrafo o veinte, o ninguno.
