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
  const url = (ruta) => encodeURI(ruta);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Contadores en la página de inicio
  document.querySelectorAll("[data-count]").forEach((el) => {
    const n = (DOCS[el.dataset.count] || []).length;
    el.textContent = n === 1 ? "1 documento" : `${n} documentos`;
  });

  // Tarjetas en cada sección
  document.querySelectorAll("[data-section]").forEach((grid) => {
    const items = DOCS[grid.dataset.section] || [];
    if (!items.length) {
      grid.outerHTML = '<div class="empty">📂 Aún no hay documentos en esta sección.</div>';
      return;
    }
    grid.innerHTML = items.map((d, i) => {
      const thumb = d.portada
        ? `<img src="${url(d.portada)}" alt="Primera página de ${esc(d.etiqueta)}" loading="lazy">`
        : '<div class="no-thumb">📄</div>';
      const files = d.archivos.map((f) => {
        const isPdf = f.tipo === "PDF";
        return `<a class="file-chip" href="${url(f.ruta)}" ${isPdf ? 'target="_blank" rel="noopener"' : "download"} title="${esc(f.nombre)}">${isPdf ? "Ver" : "⬇"} ${esc(f.tipo)}</a>`;
      }).join("");
      return `
        <article class="doc-card${i === 0 && items.length > 1 ? " featured" : ""}">
          <a class="doc-thumb" href="${url(d.principal)}" target="_blank" rel="noopener">
            ${thumb}
            <span class="doc-badge">${esc(d.etiqueta)}</span>
          </a>
          <div class="doc-body">
            <div class="doc-meta"><span>${esc(d.etiqueta)}</span>${d.fecha ? `<span>· ${esc(d.fecha)}</span>` : ""}</div>
            <a class="doc-title" href="${url(d.principal)}" target="_blank" rel="noopener">${esc(d.titulo)}</a>
            <div class="doc-files">${files}</div>
          </div>
        </article>`;
    }).join("");
  });
})();
