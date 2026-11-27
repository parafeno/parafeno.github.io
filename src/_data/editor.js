// true solo cuando el sitio se genera para el editor local (npm run editor).
// Las plantillas lo usan para marcar que partes se pueden editar. En la
// web publicada siempre es false y no deja ningun rastro.
module.exports = process.env.PARAFENO_EDITOR === "1";
