/* ============================================================
   Адвокатский кабинет Шевченко Ольги Станиславовны
   main.js — современный vanilla JS (ES6+)
   ============================================================ */
(() => {
  "use strict";

  /* ---------- Хелперы ---------- */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const on = (el, type, handler, opts) => {
    if (el) el.addEventListener(type, handler, opts || false);
  };

  const supportsIO = "IntersectionObserver" in window;

  /* ============================================================
     1. Шапка: фон при скролле
     ============================================================ */
  const header = $("#header");

  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.pageYOffset > 40);
  };

  /* ============================================================
     2. Мобильное меню
     ============================================================ */
  const burger = $("#burger");
  const nav = $("#nav");

  const closeMenu = () => {
    if (!burger || !nav) return;
    burger.classList.remove("is-active");
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    burger.setAttribute("aria-expanded", "false");
  };

  const toggleMenu = () => {
    if (!burger || !nav) return;
    const isOpen = nav.classList.toggle("is-open");
    burger.classList.toggle("is-active", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
    burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  };

  on(burger, "click", toggleMenu);
  $$(".header__link").forEach((link) => on(link, "click", closeMenu));

  /* ============================================================
     3. Модальные окна
     ============================================================ */
  let lastFocused = null;

  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    const closeBtn = $(".modal__close", modal);
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.hidden = true;
    if (!$$(".modal:not([hidden])").length) {
      document.body.classList.remove("modal-open");
    }
    // возвращаем фокус без прокрутки (иначе сбивается переход по якорю)
    if (lastFocused && typeof lastFocused.focus === "function") {
      try {
        lastFocused.focus({ preventScroll: true });
      } catch (err) {
        lastFocused.focus();
      }
    }
  };

  const closeAllModals = () => $$(".modal:not([hidden])").forEach(closeModal);

  $$("[data-modal]").forEach((trigger) =>
    on(trigger, "click", () => openModal(trigger.getAttribute("data-modal")))
  );

  document.addEventListener("click", (e) => {
    const closer = e.target.closest ? e.target.closest("[data-close]") : null;
    if (closer) closeModal(closer.closest(".modal"));

    // закрываем мобильное меню кликом вне его
    if (
      document.body.classList.contains("nav-open") &&
      nav && !nav.contains(e.target) &&
      burger && !burger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.keyCode === 27) {
      closeAllModals();
      closeMenu();
    }
  });

  /* ============================================================
     4. FAQ-аккордеон
     ============================================================ */
  $$(".faq__q").forEach((btn) => {
    on(btn, "click", () => {
      const item = btn.parentNode;
      const panel = $(".faq__a", item);
      const isOpen = item.classList.contains("is-open");

      $$(".faq__item").forEach((other) => {
        if (other !== item && other.classList.contains("is-open")) {
          other.classList.remove("is-open");
          const p = $(".faq__a", other);
          const q = $(".faq__q", other);
          if (p) p.style.maxHeight = "0px";
          if (q) q.setAttribute("aria-expanded", "false");
        }
      });

      if (isOpen) {
        item.classList.remove("is-open");
        panel.style.maxHeight = "0px";
        btn.setAttribute("aria-expanded", "false");
      } else {
        item.classList.add("is-open");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // пересчёт высоты открытого ответа при изменении размера окна
  let faqTimer;
  on(window, "resize", () => {
    clearTimeout(faqTimer);
    faqTimer = setTimeout(() => {
      $$(".faq__item.is-open").forEach((item) => {
        const panel = $(".faq__a", item);
        if (panel) panel.style.maxHeight = `${panel.scrollHeight}px`;
      });
    }, 150);
  });

  /* ============================================================
     5. Плавная прокрутка к якорям
     ============================================================ */
  $$('a[href^="#"]').forEach((link) => {
    on(link, "click", (e) => {
      const href = link.getAttribute("href");
      if (href === "#" || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerH + 1;
      try {
        window.scrollTo({ top, behavior: "smooth" });
      } catch (err) {
        window.scrollTo(0, top);
      }
      closeMenu();
    });
  });

  /* ============================================================
     6. Кнопка "Наверх"
     ============================================================ */
  const toTop = $("#toTop");

  const onScrollTop = () => {
    if (!toTop) return;
    toTop.hidden = !(window.pageYOffset > 600);
  };

  on(toTop, "click", () => {
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      window.scrollTo(0, 0);
    }
  });

  /* ============================================================
     7. Слайдеры (сертификаты, дела) — единый механизм
     ============================================================ */
  (() => {
    const sliders = $$(".slider");
    if (!sliders.length) return;

    // сколько слайдов показывать в зависимости от ширины экрана
    const perView = () => {
      const w = window.innerWidth;
      if (w <= 576) return 1;
      if (w <= 768) return 2;
      return 3;
    };

    const instances = [];

    sliders.forEach((slider) => {
      const track = $(".slider__track", slider);
      if (!track) return;

      const slides = $$(".slider__slide", track);
      const prev = $(".slider__arrow--prev", slider);
      const next = $(".slider__arrow--next", slider);
      let index = 0;

      const maxIndex = () => Math.max(0, slides.length - perView());

      const update = () => {
        const step = 100 / perView();
        index = Math.min(index, maxIndex());
        track.style.transform = `translateX(${-index * step}%)`;
        if (prev) prev.disabled = index <= 0;
        if (next) next.disabled = index >= maxIndex();
      };

      const go = (dir) => {
        index += dir;
        if (index < 0) index = 0;
        if (index > maxIndex()) index = maxIndex();
        update();
      };

      on(prev, "click", () => go(-1));
      on(next, "click", () => go(1));

      // свайп для тач-устройств
      let startX = 0, dragging = false;
      on(track, "touchstart", (e) => {
        startX = e.touches[0].clientX;
        dragging = true;
      }, false);
      on(track, "touchend", (e) => {
        if (!dragging) return;
        dragging = false;
        const dx = e.changedTouches[0].clientX - startX;
        if (dx < -40) go(1);
        else if (dx > 40) go(-1);
      }, false);

      update();
      instances.push(update);
    });

    let rt;
    on(window, "resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => instances.forEach((fn) => fn()), 150);
    });
  })();

  /* ============================================================
     8. Анимация появления (reveal)
     ============================================================ */
  const initReveal = () => {
    const targets = $$(
      ".section__head, .timeline__item, .feature, .service-card, .pricelist__row, " +
      ".about__media, .about__content, .audience__title, .audience__text, " +
      ".audience__cta, .stat, .faq__item"
    );

    if (!supportsIO) {
      targets.forEach((el) => el.classList.add("reveal", "is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");
          observer.unobserve(el);
          // убираем классы анимации, чтобы не блокировать hover-эффекты
          setTimeout(() => {
            el.classList.remove("reveal", "is-visible");
            el.style.transitionDelay = "";
          }, 900);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => {
      el.classList.add("reveal");
      // задержка по позиции внутри своей группы — элементы появляются поочерёдно
      const parent = el.parentElement;
      const siblings = parent ? Array.from(parent.children) : [el];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(idx, 8) * 90}ms`;
      observer.observe(el);
    });
  };

  /* ============================================================
     8.1 Галерея сертификатов (лайтбокс + увеличение)
     ============================================================ */
  (() => {
    const box = $("#lightbox");
    const triggers = $$("[data-lightbox]");
    if (!box || !triggers.length) return;

    const stage = $("#lightboxStage", box);
    const imgEl = $("#lightboxImg", box);
    const counter = $("#lightboxCounter", box);
    const prevBtn = $("[data-lb-prev]", box);
    const nextBtn = $("[data-lb-next]", box);
    const items = triggers.map((t) => {
      const inner = t.querySelector("img");
      return { src: t.getAttribute("data-lightbox"), alt: inner ? inner.alt : "" };
    });

    const MAX = 4;
    let current = 0;
    let scale = 1;
    let fitW = 0;

    const setFit = () => {
      imgEl.style.width = "";
      imgEl.style.height = "";
      imgEl.style.maxWidth = "100%";
      imgEl.style.maxHeight = "100%";
      imgEl.classList.remove("is-zoomed");
    };

    const applyScale = () => {
      if (scale <= 1) { setFit(); return; }
      imgEl.style.maxWidth = "none";
      imgEl.style.maxHeight = "none";
      imgEl.style.height = "auto";
      imgEl.style.width = Math.round(fitW * scale) + "px";
      imgEl.classList.add("is-zoomed");
    };

    const setScale = (next) => {
      if (scale <= 1 && !fitW) fitW = imgEl.clientWidth || imgEl.naturalWidth || 600;
      scale = Math.min(MAX, Math.max(1, next));
      applyScale();
    };

    const render = () => {
      const item = items[current];
      if (!item) return;
      scale = 1;
      fitW = 0;
      setFit();
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      if (counter) counter.textContent = `${current + 1} / ${items.length}`;
      // ограничение пролистывания: стрелки гаснут на краях
      if (prevBtn) prevBtn.disabled = current <= 0;
      if (nextBtn) nextBtn.disabled = current >= items.length - 1;
    };

    const openAt = (i) => {
      current = i;
      box.hidden = false;
      document.body.classList.add("modal-open");
      render();
    };

    const close = () => {
      box.hidden = true;
      imgEl.removeAttribute("src");
      scale = 1;
      fitW = 0;
      setFit();
      document.body.classList.remove("modal-open");
    };

    const go = (dir) => {
      const next = current + dir;
      if (next < 0 || next >= items.length) return; // без бесконечного цикла
      current = next;
      render();
    };

    triggers.forEach((t, i) => on(t, "click", () => openAt(i)));
    on($("[data-lb-close]", box), "click", close);
    on($("[data-lb-prev]", box), "click", () => go(-1));
    on($("[data-lb-next]", box), "click", () => go(1));
    on($("[data-lb-zoom-in]", box), "click", () => setScale(scale + 0.5));
    on($("[data-lb-zoom-out]", box), "click", () => setScale(scale - 0.5));

    // зум колесом — только с зажатым Ctrl, обычное колесо прокручивает фото
    on(box, "wheel", (e) => {
      if (box.hidden || !e.ctrlKey) return;
      e.preventDefault();
      setScale(scale + (e.deltaY < 0 ? 0.3 : -0.3));
    }, { passive: false });

    // свайп-переключение (без зума) и перетаскивание фото рукой (в зуме)
    let sx = 0, sy = 0, sl = 0, st = 0, dragging = false, moved = false;
    on(imgEl, "pointerdown", (e) => {
      dragging = true;
      moved = false;
      sx = e.clientX;
      sy = e.clientY;
      sl = stage.scrollLeft;
      st = stage.scrollTop;
      if (scale > 1) {
        imgEl.style.cursor = "grabbing";
        if (imgEl.setPointerCapture) {
          try { imgEl.setPointerCapture(e.pointerId); } catch (err) {}
        }
      }
    });
    on(imgEl, "pointermove", (e) => {
      if (!dragging) return;
      if (scale > 1) {
        stage.scrollLeft = sl - (e.clientX - sx);
        stage.scrollTop = st - (e.clientY - sy);
        moved = true;
      } else if (Math.abs(e.clientX - sx) > 5) {
        moved = true;
      }
    });
    on(imgEl, "pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      if (scale > 1) { imgEl.style.cursor = ""; return; }
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); moved = true; }
    });
    on(imgEl, "pointercancel", () => { dragging = false; imgEl.style.cursor = ""; });
    on(imgEl, "click", () => {
      if (moved) { moved = false; return; }
      setScale(scale > 1 ? 1 : 2);
    });

    on(document, "keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape" || e.keyCode === 27) close();
      else if (e.key === "ArrowLeft" || e.keyCode === 37) go(-1);
      else if (e.key === "ArrowRight" || e.keyCode === 39) go(1);
      else if (e.key === "+" || e.key === "=") setScale(scale + 0.5);
      else if (e.key === "-" || e.key === "_") setScale(scale - 0.5);
    });

    // клик по фону — закрыть
    on(box, "click", (e) => {
      if (e.target === box || e.target === stage) close();
    });
  })();

  /* ============================================================
     8.2 Печатная машинка (подзаголовок героя)
     ============================================================ */
  (() => {
    const el = $(".hero__type");
    if (!el) return;
    const full = el.getAttribute("data-text") || "";
    if (!full) return;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.textContent = full; return; }

    const TYPE = 75, DEL = 38, HOLD_END = 2600, HOLD_START = 900;
    let i = 0, typing = true;

    const tick = () => {
      if (typing) {
        i += 1;
        el.textContent = full.slice(0, i);
        if (i >= full.length) { typing = false; window.setTimeout(tick, HOLD_END); return; }
        window.setTimeout(tick, TYPE);
      } else {
        i -= 1;
        el.textContent = full.slice(0, i);
        if (i <= 0) { typing = true; window.setTimeout(tick, HOLD_START); return; }
        window.setTimeout(tick, DEL);
      }
    };
    window.setTimeout(tick, 500);
  })();

  /* ============================================================
     8.3 Cookie-баннер
     ============================================================ */
  (() => {
    const KEY = "cookie-consent";
    const banner = $("#cookie");
    if (!banner) return;

    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch (err) {}
    if (stored) return;

    window.setTimeout(() => banner.classList.add("is-visible"), 900);

    on($("#cookieAccept"), "click", () => {
      try { localStorage.setItem(KEY, "1"); } catch (err) {}
      banner.classList.remove("is-visible");
      window.setTimeout(() => banner.remove(), 500);
    });
  })();

  /* ============================================================
     9. Единый обработчик скролла
     ============================================================ */
  let ticking = false;
  on(window, "scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      onScrollHeader();
      onScrollTop();
      ticking = false;
    });
  });

  /* ============================================================
     10. Инициализация
     ============================================================ */
  const init = () => {
    onScrollHeader();
    onScrollTop();
    initReveal();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
