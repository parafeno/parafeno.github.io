---
titulo: "Fuji Seal"
cliente: "Fuji Seal"
anio: 2025 # REVISAR: sale de la fecha de los frames (abril 2025)
orden: 50
datos:
  - "Concept phase"
ia:
  - area: concepto
    uso: "AI previs during the concept phase, to explore look, lighting and camera before production. Not part of the final piece."
  - area: video
    uso: "Concept frames animated with image-to-video to test camera moves and how the film behaves in motion."
    herramientas: "ComfyUI, MiniMax"
# No hay ficha original en /work/, asi que la miniatura va aqui: el poster
# del primer video. Cambiala por otra imagen si prefieres.
miniatura:
  src: /media/ia/fuji-seal/01-poster
  alt: "Fuji Seal, transparent blue film concept"
# Los 6 videos son la variante elegida de cada frame (carpeta "finales").
media:
  - tipo: video
    src: /media/ia/fuji-seal/06.mp4
    poster: /media/ia/fuji-seal/06-poster-1200.webp
    ratio: "1472 / 704"
  - tipo: video
    src: /media/ia/fuji-seal/03.mp4
    poster: /media/ia/fuji-seal/03-poster-1200.webp
    ratio: "1472 / 704"
  - tipo: video
    src: /media/ia/fuji-seal/02.mp4
    poster: /media/ia/fuji-seal/02-poster-1200.webp
    ratio: "1472 / 704"
  - tipo: video
    src: /media/ia/fuji-seal/05.mp4
    poster: /media/ia/fuji-seal/05-poster-1200.webp
    ratio: "1472 / 704"
  - tipo: video
    src: /media/ia/fuji-seal/04.mp4
    poster: /media/ia/fuji-seal/04-poster-1200.webp
    ratio: "1472 / 704"
  - tipo: video
    src: /media/ia/fuji-seal/01.mp4
    poster: /media/ia/fuji-seal/01-poster-1200.webp
    ratio: "1472 / 704"
---
