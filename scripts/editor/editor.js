/* =====================================================================
   Barra de edicion. Solo se carga dentro de "npm run editor", nunca en
   la web publicada.

   - Los textos marcados con data-campo se editan haciendo clic.
   - Cada pieza de media lleva controles: arrastrar, tamano y quitar.
   - En /ai/ las entradas se reordenan arrastrandolas.
   - "Guardar" (o Ctrl+S) escribe en el .md y la pagina se recarga sola
     cuando el sitio se ha regenerado.
   ===================================================================== */
(function () {
  const meta = document.querySelector('meta[name="editor-archivo"]');
  const archivo = meta && meta.content;
  const campos = [...document.querySelectorAll("[data-campo]")];
  const contenedorMedia = document.querySelector(".proyecto-media");
  const filas = [...document.querySelectorAll(".ia-fila[data-archivo]")];
  if (!archivo || (!campos.length && !contenedorMedia && !filas.length)) return;

  document.body.classList.add("editor");

  // Lo que ha cambiado: grupos de campos (titulo, datos, media...).
  const sucios = new Set();
  let versionVista = null;

  // ---- Barra -----------------------------------------------------------
  const barra = document.createElement("div");
  barra.className = "ed-barra";
  barra.innerHTML =
    '<span class="ed-estado">Editing</span>' +
    '<button type="button" class="ed-guardar" disabled>Save</button>';
  document.body.appendChild(barra);
  const estado = barra.querySelector(".ed-estado");
  const botonGuardar = barra.querySelector(".ed-guardar");

  function marcar(grupo) {
    sucios.add(grupo);
    estado.textContent = "Unsaved changes";
    barra.classList.add("ed-pendiente");
    botonGuardar.disabled = false;
  }

  // ---- Textos ----------------------------------------------------------
  const grupoDe = (el) => el.dataset.campo.split(".")[0];
  const multilinea = (el) => ["cuerpo", "creditos"].includes(el.dataset.campo);

  function prepararCampo(el) {
    // En el texto largo se permite negrita y cursiva; en el resto, solo texto.
    el.contentEditable = el.dataset.campo === "cuerpo" ? "true" : "plaintext-only";
    el.spellcheck = true;
    el.addEventListener("input", () => marcar(grupoDe(el)));
    el.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); });
    el.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || multilinea(el)) return;
      e.preventDefault();
      // En "datos", Intro crea una linea nueva debajo. En el resto, termina.
      if (el.dataset.campo === "datos") {
        const nueva = el.cloneNode(false);
        nueva.textContent = "";
        el.after(nueva);
        prepararCampo(nueva);
        nueva.focus();
        marcar("datos");
      } else el.blur();
    });
    el.addEventListener("paste", (e) => {
      e.preventDefault();
      const texto = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, multilinea(el) ? texto : texto.replace(/\s*\n\s*/g, " "));
    });
  }
  campos.forEach(prepararCampo);
  // Que Intro en el texto largo cree parrafos de verdad, no <div>.
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}

  // HTML del texto largo -> markdown. Solo lo basico: parrafos, titulos,
  // listas, negrita, cursiva y enlaces.
  function nodoEnLinea(n) {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return "";
    const t = n.tagName;
    const dentro = enLinea(n);
    if (t === "STRONG" || t === "B") return dentro.trim() ? `**${dentro}**` : dentro;
    if (t === "EM" || t === "I") return dentro.trim() ? `*${dentro}*` : dentro;
    if (t === "A") return `[${dentro}](${n.getAttribute("href")})`;
    if (t === "BR") return "\n";
    return dentro;
  }
  const enLinea = (nodo) => [...nodo.childNodes].map(nodoEnLinea).join("");
  function aMarkdown(el) {
    const bloques = [];
    let suelto = "";
    const cerrarSuelto = () => { if (suelto.trim()) bloques.push(suelto.trim()); suelto = ""; };
    el.childNodes.forEach((n) => {
      if (n.nodeType === 1 && /^(P|DIV|H[1-6]|UL|OL|BLOCKQUOTE)$/.test(n.tagName)) {
        cerrarSuelto();
        const t = n.tagName;
        if (t === "UL" || t === "OL") {
          bloques.push([...n.children].map((li, i) => (t === "OL" ? `${i + 1}. ` : "- ") + enLinea(li).trim()).join("\n"));
        } else {
          const texto = enLinea(n).trim();
          if (!texto) return;
          bloques.push(/^H/.test(t) ? "## " + texto : texto);
        }
      } else {
        suelto += nodoEnLinea(n);
      }
    });
    cerrarSuelto();
    return bloques.join("\n\n");
  }

  const texto = (el) => (el.innerText || "").replace(/ /g, " ").trim();

  // ---- Media -----------------------------------------------------------
  const TAMANOS = [["grande", "L"], ["medio", "M"], ["pequeno", "S"]];
  let figuras = contenedorMedia ? [...contenedorMedia.querySelectorAll(":scope > figure")] : [];
  figuras.forEach((fig, i) => {
    fig.dataset.indice = i;
    const actual = TAMANOS.find(([t]) => fig.classList.contains("media--" + t));
    fig.dataset.tamano = actual ? actual[0] : "grande";

    const controles = document.createElement("div");
    controles.className = "ed-controles";
    controles.innerHTML =
      '<span class="ed-asa" title="Drag to reorder">⠿</span>' +
      TAMANOS.map(([t, l]) => `<button type="button" data-tamano="${t}" title="Size: ${t}">${l}</button>`).join("") +
      '<button type="button" class="ed-quitar" title="Remove from this page (the file is kept)">×</button>';
    fig.prepend(controles);

    controles.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("ed-quitar")) {
        fig.remove();
        marcar("media");
        return;
      }
      fig.dataset.tamano = b.dataset.tamano;
      TAMANOS.forEach(([t]) => fig.classList.toggle("media--" + t, t === b.dataset.tamano && t !== "grande"));
      pintarTamanos(fig);
      marcar("media");
    });
    pintarTamanos(fig);
    arrastrable(fig, controles.querySelector(".ed-asa"), contenedorMedia, () => marcar("media"));
  });

  function pintarTamanos(fig) {
    fig.querySelectorAll("[data-tamano]").forEach((b) =>
      b.classList.toggle("activo", b.dataset.tamano === fig.dataset.tamano));
  }

  // Arrastrar con el raton (o el dedo) desde el asa. Funciona en filas y
  // en rejillas: la pieza se coloca antes o despues de la que hay debajo.
  function arrastrable(el, asa, padre, alCambiar) {
    asa.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      // Se escucha en la ventana y no en el asa: al mover la pieza dentro
      // de la pagina, el asa pierde el puntero y no se enteraria al soltar.
      document.body.classList.add("ed-arrastrando");
      el.classList.add("ed-movido");
      const mover = (ev) => {
        const debajo = document.elementFromPoint(ev.clientX, ev.clientY);
        const destino = debajo && [...padre.children].find((c) => c !== el && c.contains(debajo));
        if (!destino) return;
        const r = destino.getBoundingClientRect();
        const despues = r.width < padre.clientWidth * 0.9
          ? ev.clientX > r.left + r.width / 2 || ev.clientY > r.bottom - 4
          : ev.clientY > r.top + r.height / 2;
        const antes = el.nextElementSibling;
        despues ? destino.after(el) : destino.before(el);
        if (el.nextElementSibling !== antes) alCambiar();
      };
      const soltar = () => {
        window.removeEventListener("pointermove", mover);
        window.removeEventListener("pointerup", soltar);
        window.removeEventListener("pointercancel", soltar);
        document.body.classList.remove("ed-arrastrando");
        el.classList.remove("ed-movido");
      };
      window.addEventListener("pointermove", mover);
      window.addEventListener("pointerup", soltar);
      window.addEventListener("pointercancel", soltar);
    });
  }

  // ---- Orden de las entradas en /ai/ -----------------------------------
  const lista = filas.length && filas[0].parentElement;
  filas.forEach((fila) => {
    const asa = document.createElement("span");
    asa.className = "ed-asa ed-asa-fila";
    asa.title = "Drag to reorder";
    asa.textContent = "⠿";
    fila.prepend(asa);
    arrastrable(fila, asa, lista, () => marcar("orden"));
  });

  // ---- Guardar ---------------------------------------------------------
  function recoger() {
    const c = {};
    const de = (nombre) => [...document.querySelectorAll(`[data-campo="${nombre}"]`)];
    ["titulo", "cliente", "anio", "intro"].forEach((n) => {
      if (sucios.has(n) && de(n)[0]) c[n] = texto(de(n)[0]);
    });
    if (sucios.has("datos")) c.datos = de("datos").map(texto);
    if (sucios.has("creditos")) c.creditos = de("creditos").map(texto);
    if (sucios.has("cuerpo")) c.cuerpo = aMarkdown(de("cuerpo")[0]);
    if (sucios.has("ia")) {
      c.ia = [...document.querySelectorAll(".ia-usos-ficha > li")].map((li) => {
        const uso = li.querySelector('[data-campo="ia.uso"]');
        const herr = li.querySelector('[data-campo="ia.herramientas"]');
        return { uso: uso ? texto(uso) : undefined, herramientas: herr ? texto(herr) : undefined };
      });
    }
    if (sucios.has("media") && contenedorMedia) {
      c.media = [...contenedorMedia.querySelectorAll(":scope > figure")].map((fig) => {
        const cap = fig.querySelector('[data-campo="caption"]');
        return { indice: Number(fig.dataset.indice), tamano: fig.dataset.tamano, caption: cap ? texto(cap) : undefined };
      });
    }
    return c;
  }
  // Una caption cuenta como cambio de "media" (vive dentro de cada pieza).
  campos.forEach((el) => {
    if (el.dataset.campo === "caption") el.addEventListener("input", () => marcar("media"));
  });

  async function enviar(url, datos) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "Error");
    return j;
  }

  async function guardar() {
    if (!sucios.size) return;
    botonGuardar.disabled = true;
    estado.textContent = "Saving...";
    try {
      let cambiado = false;
      if (sucios.has("orden")) {
        cambiado = (await enviar("/__editor/ordenar", { archivos: [...lista.querySelectorAll(".ia-fila")].map((f) => f.dataset.archivo) })).cambiado || cambiado;
      }
      const cambios = recoger();
      if (Object.keys(cambios).length) {
        cambiado = (await enviar("/__editor/guardar", { archivo, cambios })).cambiado || cambiado;
      }
      sucios.clear();
      barra.classList.remove("ed-pendiente");
      if (cambiado) {
        estado.textContent = "Saved, rebuilding...";
        sessionStorage.setItem("ed-scroll", String(window.scrollY));
        esperarRecarga = true;
      } else estado.textContent = "Saved (nothing changed)";
    } catch (e) {
      estado.textContent = "Not saved: " + e.message;
      barra.classList.add("ed-error");
      botonGuardar.disabled = false;
    }
  }
  botonGuardar.addEventListener("click", guardar);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); guardar(); }
  });
  window.addEventListener("beforeunload", (e) => { if (sucios.size) { e.preventDefault(); e.returnValue = ""; } });

  // ---- Recarga automatica -----------------------------------------------
  // Cuando Eleventy termina de regenerar, se recarga la pagina, salvo que
  // haya cambios sin guardar (para no perderlos).
  let esperarRecarga = false;
  const scroll = sessionStorage.getItem("ed-scroll");
  if (scroll) { sessionStorage.removeItem("ed-scroll"); window.scrollTo(0, Number(scroll)); }

  setInterval(async () => {
    try {
      const { version, error } = await (await fetch("/__editor/version", { cache: "no-store" })).json();
      if (error) { estado.textContent = "Build error, see the terminal"; barra.classList.add("ed-error"); }
      if (versionVista === null) versionVista = version;
      if (version !== versionVista && !sucios.size) {
        sessionStorage.setItem("ed-scroll", String(window.scrollY));
        location.reload();
      }
    } catch (e) { /* el servidor se esta reiniciando */ }
  }, 1000);
})();
