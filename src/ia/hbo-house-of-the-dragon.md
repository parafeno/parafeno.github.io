---
titulo: "HBO - House of the Dragon"
cliente: ""
anio: 2026
# Ficha original en /work/hbo-house-of-the-dragon/. Si se borra esta linea, no se enlaza.
proyecto: hbo-house-of-the-dragon
orden: 30
# Todas las piezas al mismo alto, unas dos por fila (ver --alto-fila en estilo.css).
altoIgual: 2
datos:
  - "Post Odyssey"
  - "Animation for social media"
ia:
  - area: 3d
    uso: "AI assisted 3D assets from photos."
# Sin "miniatura" se usa la de la ficha original.
media:
  # Antes / despues animado: "despues" se desvela de izquierda a derecha.
  # Recortadas a 2/3 por los lados (centradas) para tener el ancho de azul.
  - tipo: comparar
    ratio: "2 / 3"
    antes:
      src: /media/ia/hbo-house-of-the-dragon/patio-2x3
      etiqueta: "Photo"
    despues:
      src: /media/ia/hbo-house-of-the-dragon/comfy-01-2x3
      etiqueta: "AI 3D model"
  - tipo: comparar
    ratio: "4 / 5"
    antes:
      src: /media/ia/hbo-house-of-the-dragon/video-01.mp4
      poster: /media/ia/hbo-house-of-the-dragon/video-01-poster-1200.webp
      etiqueta: "Viewport"
    despues:
      src: /media/ia/hbo-house-of-the-dragon/video-03.mp4
      poster: /media/ia/hbo-house-of-the-dragon/video-03-poster-1200.webp
      etiqueta: "Render"
  - tipo: comparar
    ratio: "2 / 3"
    antes:
      src: /media/ia/hbo-house-of-the-dragon/azul
      etiqueta: "Photo"
    despues:
      src: /media/ia/hbo-house-of-the-dragon/comfy-03
      etiqueta: "AI 3D model"
  - tipo: video
    src: /media/ia/hbo-house-of-the-dragon/video-02.mp4
    poster: /media/ia/hbo-house-of-the-dragon/video-02-poster-1200.webp
    ratio: "1536 / 1920"
---
