/* =============================================================
   Portfolio Valentin Le Marie — scripts
   Le site fonctionne sans JavaScript ; ce fichier ajoute :
     1. le menu mobile
     2. l'apparition douce des blocs au défilement
     3. le filtre des compétences par source
     4. le bouton « Copier l'adresse » de la page Contact
   ============================================================= */
(function () {
  "use strict";

  /* 1. Menu mobile ------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 760px)").addEventListener("change", function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* 2. Apparition au défilement ------------------------------ */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + "ms";
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* 3. Filtre des compétences -------------------------------- */
  var filter = document.querySelector(".filter");
  if (filter) {
    filter.hidden = false;
    var buttons = filter.querySelectorAll(".filter__btn");
    var skills = document.querySelectorAll(".skill");
    filter.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter__btn");
      if (!btn) return;
      var value = btn.getAttribute("data-filter");
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      skills.forEach(function (s) {
        var sources = (s.getAttribute("data-sources") || "").split(" ");
        s.classList.toggle("is-dimmed", value !== "tout" && sources.indexOf(value) === -1);
      });
    });
  }

  /* 4. Copier l'adresse e-mail ------------------------------- */
  document.querySelectorAll(".js-copy").forEach(function (btn) {
    if (!navigator.clipboard) return;
    btn.hidden = false;
    var label = btn.querySelector(".js-copy__label");
    var initial = label ? label.textContent : "";
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(function () {
        if (label) label.textContent = "Adresse copiée";
        setTimeout(function () { if (label) label.textContent = initial; }, 2000);
      });
    });
  });
})();
