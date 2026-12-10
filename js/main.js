/* =========================================================
   Portafolio – Redes Informáticas
   Script compartido: menú, tema, copiar código, filtros
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Tema claro / oscuro ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);

  const themeBtn = document.querySelector("[data-theme-toggle]");
  const setIcon = () => {
    if (themeBtn) themeBtn.textContent = root.getAttribute("data-theme") === "light" ? "🌙" : "☀️";
  };
  setIcon();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      setIcon();
    });
  }

  /* ---------- Menú móvil ---------- */
  const menuBtn = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
  }

  /* ---------- Marcar enlace activo ---------- */
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.getAttribute("href") === current) a.classList.add("active");
  });

  /* ---------- Año en el pie ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Botón copiar en bloques de código ---------- */
  document.querySelectorAll("pre").forEach((pre) => {
    const btn = document.createElement("button");
    btn.className = "copy-btn";
    btn.type = "button";
    btn.textContent = "Copiar";
    btn.addEventListener("click", async () => {
      const text = pre.querySelector("code")?.innerText ?? pre.innerText;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "¡Copiado!";
      } catch {
        btn.textContent = "Error";
      }
      setTimeout(() => (btn.textContent = "Copiar"), 1500);
    });
    pre.appendChild(btn);
  });

  /* ---------- Filtros de laboratorios ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      document.querySelectorAll("[data-category]").forEach((item) => {
        const cats = item.dataset.category.split(" ");
        item.style.display = f === "all" || cats.includes(f) ? "" : "none";
      });
    });
  });

  /* ---------- Expandir / contraer todos ---------- */
  const expandAll = document.querySelector("[data-expand-all]");
  if (expandAll) {
    expandAll.addEventListener("click", () => {
      const labs = document.querySelectorAll("details.lab");
      const anyClosed = [...labs].some((d) => !d.open);
      labs.forEach((d) => (d.open = anyClosed));
      expandAll.textContent = anyClosed ? "Contraer todos" : "Expandir todos";
    });
  }

  /* ---------- Volver arriba ---------- */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", () => {
      toTop.classList.toggle("show", window.scrollY > 500);
    });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
  }

  /* ---------- Animación al hacer scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }
})();
