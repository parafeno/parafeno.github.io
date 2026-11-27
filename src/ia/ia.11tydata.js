// Valores por defecto para TODOS los archivos dentro de src/ia/.
// Cada entrada tiene su propia pagina en /ai/<nombre-del-archivo>/ y
// lleva "noindex" para que Google no la indexe.
module.exports = {
  layout: "layouts/ia.njk",
  tags: ["ia"],
  permalink: "/ai/{{ page.fileSlug }}/index.html",
  noindex: true,
  orden: 0
};
