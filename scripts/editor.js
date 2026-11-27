/* =====================================================================
   Editor local de la web.

   Se lanza con:   npm run editor
   Y se abre en:   http://localhost:8090

   Que hace:
   1. Genera el sitio en modo editor (carpeta _editor/, excluida de git)
      y lo regenera solo cada vez que cambia un archivo.
   2. Sirve ese sitio en tu ordenador y le anade la barra de edicion.
   3. Cuando pulsas "Guardar", escribe los cambios en los .md de src/,
      respetando los comentarios y el resto del archivo.

   Solo escucha en tu propio ordenador (127.0.0.1): nadie de fuera puede
   entrar. No toca la web publicada: para publicar, se commitea y se sube
   como siempre.
   ===================================================================== */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const YAML = require("yaml");

const PUERTO = Number(process.env.PUERTO) || 8090;
const RAIZ = path.resolve(__dirname, "..");
const SALIDA = path.join(RAIZ, "_editor");
const SRC = path.join(RAIZ, "src");
const RECURSOS = path.join(__dirname, "editor");

// --- 1. Eleventy en modo vigilancia ----------------------------------------

let version = 0;      // sube cada vez que Eleventy termina de generar
let errorBuild = "";  // ultimo error de Eleventy, para ensenarlo en la barra

fs.rmSync(SALIDA, { recursive: true, force: true });

const eleventy = spawn(
  process.execPath,
  [path.join(RAIZ, "node_modules", "@11ty", "eleventy", "cmd.cjs"), "--watch", "--quiet", "--output=_editor"],
  { cwd: RAIZ, env: { ...process.env, PARAFENO_EDITOR: "1", NO_COLOR: "1", FORCE_COLOR: "0" } }
);

// La salida llega en trozos que pueden cortar una linea por la mitad:
// se acumula y se mira linea a linea. Se quitan los codigos de color por
// si alguna terminal los fuerza.
let pendiente = "";
eleventy.stdout.on("data", (trozo) => {
  pendiente += trozo.toString().replace(/\x1b\[[0-9;]*m/g, "");
  const lineas = pendiente.split(/\r?\n/);
  pendiente = lineas.pop();
  if (process.env.EDITOR_DEBUG) lineas.forEach((l) => console.log("  [11ty] " + JSON.stringify(l)));
  if (lineas.some((l) => /Wrote \d+ files?/.test(l))) {
    version++;
    errorBuild = "";
    if (version === 1) console.log(`\n  Editor listo: http://localhost:${PUERTO}/ai/\n`);
    else console.log(`  Regenerado (${new Date().toLocaleTimeString()})`);
  }
});
eleventy.stderr.on("data", (trozo) => {
  const texto = trozo.toString();
  errorBuild = texto.slice(0, 600);
  process.stderr.write(texto);
});
process.on("exit", () => eleventy.kill());
process.on("SIGINT", () => process.exit());

// --- 2. Leer y escribir un .md conservando comentarios ---------------------

function rutaSegura(archivo) {
  // Solo archivos .md o .njk dentro de src/. Cualquier otra cosa se rechaza.
  const ruta = path.resolve(RAIZ, archivo || "");
  if (!ruta.startsWith(SRC + path.sep)) throw new Error("Ruta fuera de src/");
  if (!/\.(md|njk)$/.test(ruta)) throw new Error("Solo se editan .md y .njk");
  if (!fs.existsSync(ruta)) throw new Error("No existe " + archivo);
  return ruta;
}

function leer(ruta) {
  const crudo = fs.readFileSync(ruta, "utf8");
  const crlf = crudo.includes("\r\n");
  const texto = crudo.replace(/\r\n/g, "\n");
  const m = texto.match(/^---\n([\s\S]*?\n)?---(\n|$)([\s\S]*)$/);
  if (!m) throw new Error("El archivo no tiene frontmatter");
  return { crlf, yaml: m[1] || "", cuerpo: m[3] };
}

function escribir(ruta, { crlf, doc, cuerpo }) {
  let yamlTexto = doc.toString({ lineWidth: 0, minContentWidth: 0 });
  let texto = `---\n${yamlTexto}---\n${cuerpo}`;
  if (crlf) texto = texto.replace(/\n/g, "\r\n");
  const antes = fs.readFileSync(ruta, "utf8");
  if (antes !== texto) fs.writeFileSync(ruta, texto);
  return antes !== texto;
}

// Cadena nueva: entre comillas dobles como el resto de los archivos, o
// como bloque "|" si tiene varias lineas (los creditos).
function cadena(doc, valor) {
  const nodo = doc.createNode(String(valor));
  nodo.type = String(valor).includes("\n") ? "BLOCK_LITERAL" : "QUOTE_DOUBLE";
  return nodo;
}

function lista(doc, valores) {
  const seq = new YAML.YAMLSeq();
  for (const v of valores) seq.items.push(cadena(doc, v));
  return seq;
}

// Pone un texto, o borra el campo si queda vacio.
function ponerOBorrar(doc, mapa, clave, valor) {
  if (valor === undefined) return;
  const limpio = String(valor).trim();
  if (limpio === "") mapa.delete(clave);
  else mapa.set(clave, cadena(doc, limpio));
}

function aplicar(ruta, c) {
  const archivo = leer(ruta);
  const doc = YAML.parseDocument(archivo.yaml);
  if (doc.errors.length) throw new Error("YAML con errores: " + doc.errors[0].message);
  let cuerpo = archivo.cuerpo;

  if (c.titulo !== undefined) doc.set("titulo", cadena(doc, c.titulo.trim()));
  if (c.cliente !== undefined) doc.set("cliente", cadena(doc, c.cliente.trim()));
  if (c.intro !== undefined) doc.set("intro", cadena(doc, c.intro.trim()));
  if (c.anio !== undefined) {
    const n = parseInt(c.anio, 10);
    doc.set("anio", Number.isFinite(n) ? n : null);
  }
  if (c.datos) doc.set("datos", lista(doc, c.datos.map((d) => d.trim()).filter(Boolean)));
  if (c.creditos) doc.set("creditos", lista(doc, c.creditos.map((d) => d.trim()).filter(Boolean)));

  if (c.ia) {
    const seq = doc.get("ia", true);
    c.ia.forEach((u, i) => {
      const item = seq && seq.items[i];
      if (!item) return;
      ponerOBorrar(doc, item, "uso", u.uso);
      ponerOBorrar(doc, item, "herramientas", u.herramientas);
    });
  }

  if (c.media) {
    // c.media es la lista final, en orden: { indice, tamano, caption }.
    // "indice" es la posicion que tenia en el archivo. Las que no vienen
    // se han quitado (los archivos de media/ no se borran).
    const seq = doc.get("media", true);
    if (seq) {
      const originales = seq.items.slice();
      seq.items = c.media
        .filter((m) => originales[m.indice])
        .map((m) => {
          const item = originales[m.indice];
          if (m.tamano && m.tamano !== "grande") item.set("tamano", m.tamano);
          else item.delete("tamano");
          ponerOBorrar(doc, item, "caption", m.caption);
          return item;
        });
    }
  }

  if (c.cuerpo !== undefined) {
    const texto = c.cuerpo.trim();
    cuerpo = texto ? `\n${texto}\n` : "";
  }

  return escribir(ruta, { crlf: archivo.crlf, doc, cuerpo });
}

// Orden de las entradas de una lista: la primera recibe el "orden" mas
// alto. Se reparten de 10 en 10 para que quede sitio entre medias.
function ordenar(archivos) {
  let cambiados = 0;
  archivos.forEach((archivo, i) => {
    const ruta = rutaSegura(archivo);
    const a = leer(ruta);
    const doc = YAML.parseDocument(a.yaml);
    doc.set("orden", (archivos.length - i) * 10);
    if (escribir(ruta, { crlf: a.crlf, doc, cuerpo: a.cuerpo })) cambiados++;
  });
  return cambiados;
}

// --- 3. Servidor -----------------------------------------------------------

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".mp4": "video/mp4", ".webm": "video/webm", ".woff2": "font/woff2"
};

const INYECCION =
  '<link rel="stylesheet" href="/__editor/editor.css">\n' +
  '<script src="/__editor/editor.js" defer></script>\n';

function responderJson(res, codigo, datos) {
  res.writeHead(codigo, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(datos));
}

function leerCuerpo(req) {
  return new Promise((ok, mal) => {
    let datos = "";
    req.on("data", (t) => { datos += t; if (datos.length > 2e6) mal(new Error("Demasiado grande")); });
    req.on("end", () => { try { ok(JSON.parse(datos || "{}")); } catch (e) { mal(e); } });
  });
}

function servirArchivo(req, res, ruta) {
  const ext = path.extname(ruta).toLowerCase();
  const tipo = TIPOS[ext] || "application/octet-stream";

  if (ext === ".html") {
    let html = fs.readFileSync(ruta, "utf8");
    html = html.includes("</head>") ? html.replace("</head>", INYECCION + "</head>") : INYECCION + html;
    res.writeHead(200, { "Content-Type": tipo, "Cache-Control": "no-store" });
    return res.end(html);
  }

  // Los videos se piden por trozos (Range). Sin esto, el bucle falla.
  const tamano = fs.statSync(ruta).size;
  const rango = req.headers.range && req.headers.range.match(/bytes=(\d*)-(\d*)/);
  if (rango) {
    const inicio = rango[1] ? parseInt(rango[1], 10) : 0;
    const fin = rango[2] ? parseInt(rango[2], 10) : tamano - 1;
    res.writeHead(206, {
      "Content-Type": tipo, "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${inicio}-${fin}/${tamano}`, "Content-Length": fin - inicio + 1
    });
    return fs.createReadStream(ruta, { start: inicio, end: fin }).pipe(res);
  }
  res.writeHead(200, { "Content-Type": tipo, "Content-Length": tamano, "Accept-Ranges": "bytes" });
  fs.createReadStream(ruta).pipe(res);
}

const servidor = http.createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);

  try {
    if (url === "/__editor/version") return responderJson(res, 200, { version, error: errorBuild });

    if (url === "/__editor/guardar" && req.method === "POST") {
      const { archivo, cambios } = await leerCuerpo(req);
      const cambiado = aplicar(rutaSegura(archivo), cambios || {});
      console.log(`  Guardado ${archivo}${cambiado ? "" : " (sin cambios)"}`);
      return responderJson(res, 200, { ok: true, cambiado, version });
    }

    if (url === "/__editor/ordenar" && req.method === "POST") {
      const { archivos } = await leerCuerpo(req);
      const cambiados = ordenar(archivos || []);
      console.log(`  Nuevo orden guardado (${cambiados} archivos)`);
      return responderJson(res, 200, { ok: true, cambiado: cambiados > 0, version });
    }

    if (url.startsWith("/__editor/")) {
      const ruta = path.join(RECURSOS, path.basename(url));
      if (fs.existsSync(ruta)) return servirArchivo(req, res, ruta);
    }

    // Archivos del sitio generado
    let ruta = path.join(SALIDA, url);
    if (!ruta.startsWith(SALIDA)) throw new Error("Ruta no valida");
    if (fs.existsSync(ruta) && fs.statSync(ruta).isDirectory()) ruta = path.join(ruta, "index.html");
    if (fs.existsSync(ruta)) return servirArchivo(req, res, ruta);

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(version === 0 ? "Generando el sitio, recarga en unos segundos..." : "No encontrado");
  } catch (e) {
    console.error("  ! " + e.message);
    responderJson(res, 400, { ok: false, error: e.message });
  }
});

servidor.listen(PUERTO, "127.0.0.1", () => {
  console.log(`  Generando el sitio para el editor...`);
});
