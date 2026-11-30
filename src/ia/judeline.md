---
titulo: "Judeline"
cliente: "Judeline"
anio: 2023
# Ficha original en /work/judeline/. Si se borra esta linea, no se enlaza.
proyecto: judeline
orden: 20
# Sin "datos": lo dicen ya las lineas de "ia".
ia:
  - area: imagen
    uso: "Cover artwork for the single 2+1."
  - area: video
    uso: "Visuals for the live tour."
# Sin "miniatura" se usa la de la ficha original.
media:
  - tipo: comparar
    ratio: "1 / 1"
    # Al cargar se ve primero "despues" (AI) y luego rota como siempre.
    empieza: despues
    antes:
      src: /media/ia/judeline/init
      etiqueta: "3D"
    despues:
      src: /media/ia/judeline/5
      etiqueta: "AI"
  - tipo: video
    src: /media/ia/judeline/tour-isla.mp4
    poster: /media/ia/judeline/tour-isla-poster-1200.webp
    ratio: "1376 / 768"
  - tipo: video
    src: /media/ia/judeline/tour-piercing.mp4
    poster: /media/ia/judeline/tour-piercing-poster-1200.webp
    ratio: "1728 / 960"
---
