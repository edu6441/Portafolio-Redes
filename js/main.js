/* =========================================================
   Portafolio – Redes Informáticas
   Menú, tema claro/oscuro y tarjetas de documentos
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const setIcon = () => {
    if (themeBtn) themeBtn.textContent = root.getAttribute("data-theme") === "light" ? "🌙" : "☀️";
  };
  setIcon();
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    setIcon();
  });

  /* ---------- Menú móvil ---------- */
  const menuBtn = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  menuBtn?.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", links.classList.toggle("open"));
  });

  /* ---------- Enlace activo ---------- */
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.getAttribute("href") === current) a.classList.add("active");
  });

  /* ---------- Año ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Documentos ---------- */
  const DOCS = window.DOCUMENTOS || {};
  const url = (ruta) => encodeURI(ruta).replace(/#/g, "%23").replace(/\?/g, "%3F");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Contadores en la página de inicio
  document.querySelectorAll("[data-count]").forEach((el) => {
    const n = (DOCS[el.dataset.count] || []).length;
    const [uno, varios] = el.dataset.count === "temas" ? ["módulo", "módulos"] : ["asignación", "asignaciones"];
    el.textContent = `${n} ${n === 1 ? uno : varios}`;
  });

  const INTEGRANTES = ["Ana Guerra", "Eduardo Samudio", "Edwin Santos"];
  const SECCIONES = { temas: "Temas", proyectos: "Proyectos", laboratorios: "Laboratorios", parciales: "Parciales", semestral: "Semestral" };
  const enlace = (s, d) => `asignacion.html?s=${encodeURIComponent(s)}&id=${encodeURIComponent(d.id)}`;

  const tarjeta = (s, d, featured) => {
    const href = enlace(s, d);
    const thumb = d.portada
      ? `<img src="${url(d.portada)}" alt="Primera página de ${esc(d.titulo)}" loading="lazy">`
      : '<div class="no-thumb">📄</div>';
    const tipos = d.archivos.map((f) => `<span class="file-chip">${esc(f.tipo)}</span>`).join("");
    return `
      <article class="doc-card${featured ? " featured" : ""}">
        <a class="doc-thumb" href="${href}">
          ${thumb}
          <span class="doc-badge">${esc(d.etiqueta)}</span>
        </a>
        <div class="doc-body">
          <div class="doc-meta"><span>${esc(d.etiqueta)}</span>${d.fecha ? `<span>· ${esc(d.fecha)}</span>` : ""}</div>
          <a class="doc-title" href="${href}">${esc(d.titulo)}</a>
          <div class="doc-files">${tipos}</div>
        </div>
      </article>`;
  };

  // Tarjetas en cada sección
  document.querySelectorAll("[data-section]").forEach((grid) => {
    const s = grid.dataset.section;
    const items = DOCS[s] || [];

    // Parciales: un grupo por integrante
    if (s === "parciales") {
      grid.outerHTML = INTEGRANTES.map((nombre) => {
        const propios = items.filter((d) => d.autor === nombre);
        return `
          <h2 class="group-title">${esc(nombre)}</h2>
          ${propios.length
            ? `<div class="doc-grid">${propios.map((d) => tarjeta(s, d, false)).join("")}</div>`
            : '<div class="empty small">Pendiente de subir.</div>'}`;
      }).join("");
      return;
    }

    if (!items.length) {
      grid.outerHTML = '<div class="empty">📂 Aún no hay documentos en esta sección.</div>';
      return;
    }
    grid.innerHTML = items.map((d, i) => tarjeta(s, d, i === 0 && items.length > 1)).join("");
  });

  /* ---------- Página de una asignación ---------- */
  const detalle = document.getElementById("asignacion");
  if (detalle) {
    const params = new URLSearchParams(location.search);
    const s = params.get("s");
    const lista = DOCS[s] || [];
    const idx = lista.findIndex((d) => d.id === params.get("id"));
    const d = lista[idx];

    if (!d) {
      detalle.innerHTML = `
        <div class="page-header"><div class="container">
          <h1>Asignación no encontrada</h1>
          <p><a href="index.html">Volver al inicio</a></p>
        </div></div>`;
    } else {
      document.title = `${d.titulo} | Portafolio Redes Informáticas`;
      document.querySelectorAll(".nav-links a").forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `${s}.html`);
      });

      const tamano = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
      const icono = { PDF: "📕", PPTX: "📙", PPT: "📙", DOCX: "📘", DOC: "📘", PKT: "🖧", XLSX: "📗", ZIP: "🗜️" };
      const OFFICE = ["PPTX", "PPT", "DOCX", "DOC", "XLSX", "XLS"];
      const LIMITE_OFFICE = 10 * 1048576; // límite del visor de Microsoft
      const publicado = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
      const visibles = d.archivos.filter((f) => f.tipo === "PDF" || OFFICE.includes(f.tipo)).sort((a, b) => (b.tipo === "PDF") - (a.tipo === "PDF"));
      const porNombre = new Set(visibles.map((f) => f.tipo)).size < visibles.length;
      const absoluta = (f) => new URL(url(f.ruta), location.href).href;

      const visor = (f) => {
        if (f.tipo === "PDF") {
          return `<iframe src="${url(f.ruta)}#navpanes=0&view=FitH" title="${esc(f.nombre)}"></iframe>`;
        }
        if (!publicado) {
          return aviso(f, "La vista previa de archivos de Office funciona cuando el sitio está publicado en GitHub Pages.");
        }
        if (f.tamano > LIMITE_OFFICE) {
          return aviso(f, `Este archivo pesa ${tamano(f.tamano)} y supera el límite de 10 MB del visor en línea.`);
        }
        return `<iframe src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(absoluta(f))}" title="${esc(f.nombre)}" allowfullscreen></iframe>`;
      };
      const aviso = (f, texto) => `
        <div class="viewer-msg">
          <div class="ico">${icono[f.tipo] || "📄"}</div>
          <p>${esc(texto)}</p>
          <a class="btn btn-primary" href="${url(f.ruta)}" download>⬇ Descargar ${esc(f.tipo)}</a>
        </div>`;

      const prev = lista[idx - 1];
      const next = lista[idx + 1];

      detalle.innerHTML = `
        <div class="page-header">
          <div class="container">
            <div class="breadcrumb"><a href="index.html">inicio</a> / <a href="${s}.html">${esc(SECCIONES[s].toLowerCase())}</a> / ${esc(d.etiqueta)}</div>
            <span class="doc-badge static">${esc(d.etiqueta)}</span>
            <h1>${esc(d.titulo)}</h1>
            <p>${[d.fecha && `📅 ${esc(d.fecha)}`, s === "temas" ? "👩‍🏫 Ing. Yarisol Castillo" : `👥 ${esc(d.autor || INTEGRANTES.join(", "))}`].filter(Boolean).join(" &nbsp;·&nbsp; ")}</p>
          </div>
        </div>

        <section>
          <div class="container detail-grid">
            <div>
              ${visibles.length ? `
                ${visibles.length > 1 ? `<div class="tabs" role="tablist">
                  ${visibles.map((f, i) => `<button class="tab${i === 0 ? " active" : ""}" data-i="${i}" role="tab" title="${esc(f.nombre)}">${icono[f.tipo] || "📄"} ${esc(porNombre ? f.titulo || f.nombre : f.tipo)}</button>`).join("")}
                </div>` : ""}
                <div class="viewer">${visor(visibles[0])}</div>
                <p class="viewer-help">¿No se ve bien? <a id="abrir" href="${url(visibles[0].ruta)}" target="_blank" rel="noopener">Abrir en una pestaña nueva</a></p>
              ` : '<div class="empty">Esta asignación no tiene archivos con vista previa. Descárgalos desde la lista.</div>'}
            </div>

            <aside class="files-panel">
              <h3>Archivos</h3>
              <ul>
                ${d.archivos.map((f) => `
                  <li>
                    <span class="f-ico">${icono[f.tipo] || "📄"}</span>
                    <span class="f-info"><strong title="${esc(f.nombre)}">${esc(f.nombre)}</strong><small>${esc(f.tipo)} · ${tamano(f.tamano)}</small></span>
                    <a class="icon-btn" href="${url(f.ruta)}" download title="Descargar ${esc(f.nombre)}" aria-label="Descargar ${esc(f.nombre)}">⬇</a>
                  </li>`).join("")}
              </ul>
              ${d.archivos.some((f) => f.tipo === "PKT") ? '<p class="hint">Los archivos .pkt se abren con Cisco Packet Tracer.</p>' : ""}
            </aside>
          </div>

          <div class="container pager">
            ${prev ? `<a href="${enlace(s, prev)}">← ${esc(prev.etiqueta)}</a>` : "<span></span>"}
            <a href="${s}.html">Ver todos</a>
            ${next ? `<a href="${enlace(s, next)}">${esc(next.etiqueta)} →</a>` : "<span></span>"}
          </div>
        </section>`;

      // Cambiar de archivo en el visor
      const caja = detalle.querySelector(".viewer");
      const abrir = detalle.querySelector("#abrir");
      detalle.querySelectorAll(".tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          detalle.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
          tab.classList.add("active");
          const f = visibles[+tab.dataset.i];
          caja.innerHTML = visor(f);
          abrir.href = url(f.ruta);
        });
      });
    }
  }
})();
