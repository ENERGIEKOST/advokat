/* ============================================================
   Адвокатский кабинет Шевченко Ольги Станиславовны
   main.js — v1.0.9
   Восстановлена печать текста в Hero (потерялась при прежних правках)
   Исправлено: reveal при прокрутке получали только 8 элементов из ~85
   (объект-словарь вместо Set при отсечении дублей). Служебные классы
   теперь снимаются после анимации — не перебивают hover-эффекты.
   синхронизированная печать в Hero, лайтбокс с drag/wheel/zoom
   ============================================================ */
(function () {
  'use strict';

  /* Флаг: JS работает (для CSS-фолбэков, напр. подзаголовка в Hero) */
  document.documentElement.classList.add('js-on');

  /* ---------- Шапка при скролле ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Бургер / мобильное меню ---------- */
  (function () {
    var burger = document.getElementById('burger');
    var nav = document.getElementById('nav');
    if (!burger || !nav) return;

    var backdrop = document.querySelector('.nav-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      document.body.appendChild(backdrop);
    }

    function openNav() {
      nav.classList.add('is-open');
      burger.classList.add('is-active');
      burger.setAttribute('aria-expanded', 'true');
      backdrop.classList.add('is-visible');
      document.body.classList.add('nav-open');
    }
    function closeNav() {
      nav.classList.remove('is-open');
      burger.classList.remove('is-active');
      burger.setAttribute('aria-expanded', 'false');
      backdrop.classList.remove('is-visible');
      document.body.classList.remove('nav-open');
    }

    burger.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) closeNav();
      else openNav();
    });

    backdrop.addEventListener('click', closeNav);

    nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function () {
        closeNav();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });
  })();

  /* ---------- Печать текста в Hero (после появления подзаголовка) ---------- */
  (function () {
    var el = document.querySelector('.hero__type');
    if (!el) return;

    var text = el.dataset.text || '';
    var reduced = window.matchMedia &&
                  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      el.textContent = text;
      return;
    }

    var i = 0;
    var SPEED = 20; /* мс на символ */
    function tick() {
      el.textContent = text.slice(0, i);
      i++;
      if (i <= text.length) setTimeout(tick, SPEED);
    }
    /* Старт после каскада меню и появления подзаголовка (~0.7 c) */
    setTimeout(tick, 700);
  })();

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq__item').forEach(function (item) {
    var q = item.querySelector('.faq__q');
    var a = item.querySelector('.faq__a');
    if (!q || !a) return;

    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.faq__item.is-open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('is-open');
        var oq = other.querySelector('.faq__q');
        var oa = other.querySelector('.faq__a');
        if (oq) oq.setAttribute('aria-expanded', 'false');
        if (oa) oa.style.maxHeight = '';
      });

      if (isOpen) {
        item.classList.remove('is-open');
        q.setAttribute('aria-expanded', 'false');
        a.style.maxHeight = '';
      } else {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Слайдеры ---------- */
  function initSlider(rootId) {
    var root = document.getElementById(rootId);
    if (!root) return;

    var track = root.querySelector('.slider__track');
    var slides = root.querySelectorAll('.slider__slide');
    var prev = root.querySelector('.slider__arrow--prev');
    var next = root.querySelector('.slider__arrow--next');
    if (!track || !slides.length) return;

    var index = 0;

    function perView() {
      var w = window.innerWidth;
      if (w <= 576) return 1;
      if (w <= 992) return 2;
      return 3;
    }
    function maxIndex() {
      return Math.max(0, slides.length - perView());
    }
    function step() {
      return slides[0].getBoundingClientRect().width;
    }
    function goTo(n) {
      index = Math.max(0, Math.min(n, maxIndex()));
      track.style.transform = 'translateX(' + (-index * step()) + 'px)';
      if (prev) prev.disabled = index <= 0;
      if (next) next.disabled = index >= maxIndex();
    }

    if (prev) prev.addEventListener('click', function () { goTo(index - 1); });
    if (next) next.addEventListener('click', function () { goTo(index + 1); });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        index = Math.min(index, maxIndex());
        goTo(index);
      }, 120);
    });

    goTo(0);
  }
  initSlider('casesSlider');
  initSlider('certSlider');

  /* ---------- Модалки ---------- */
  document.querySelectorAll('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.dataset.modal;
      var modal = id && document.getElementById(id);
      if (!modal) return;
      modal.hidden = false;
      document.body.classList.add('modal-open');
    });
  });

  document.querySelectorAll('.modal').forEach(function (modal) {
    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        modal.hidden = true;
        document.body.classList.remove('modal-open');
      });
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openModal = document.querySelector('.modal:not([hidden])');
    if (openModal) {
      openModal.hidden = true;
      document.body.classList.remove('modal-open');
    }
  });

  /* ---------- Лайтбокс ---------- */
  (function () {
    var lb = document.getElementById('lightbox');
    var stage = document.getElementById('lightboxStage');
    var img = document.getElementById('lightboxImg');
    var counter = document.getElementById('lightboxCounter');
    if (!lb || !stage || !img) return;

    var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
    if (!thumbs.length) return;

    var current = 0;
    var scale = 1;
    var baseW = 0;
    var baseH = 0;
    var imgLoaded = false;
    var loadToken = 0;

    var MIN = 1;
    var MAX = 4;

    function updateLayout() {
      if (!imgLoaded || !img.naturalWidth || !img.naturalHeight) return;
      var sw = stage.clientWidth;
      var sh = stage.clientHeight;
      if (!sw || !sh) return;

      if (!baseW || !baseH) {
        var pad = 24;
        var aw = Math.max(50, sw - pad * 2);
        var ah = Math.max(50, sh - pad * 2);
        var k = Math.min(aw / img.naturalWidth, ah / img.naturalHeight, 1);
        baseW = Math.round(img.naturalWidth * k);
        baseH = Math.round(img.naturalHeight * k);
      }

      var w = Math.max(1, Math.round(baseW * scale));
      var h = Math.max(1, Math.round(baseH * scale));

      img.style.width = w + 'px';
      img.style.height = h + 'px';
      img.style.maxWidth = 'none';
      img.style.maxHeight = 'none';

      stage.classList.remove('is-loading');

      var overX = w > sw + 1;
      var overY = h > sh + 1;
      stage.classList.toggle('is-overflow-x', overX);
      stage.classList.toggle('is-overflow-y', overY);
      stage.classList.toggle('is-pannable', overX || overY);
    }

    function onImageReady() {
      if (lb.hidden) return;
      imgLoaded = true;
      baseW = 0;
      baseH = 0;
      updateLayout();
    }

    function loadImage(src, alt) {
      var token = ++loadToken;
      imgLoaded = false;
      baseW = 0;
      baseH = 0;
      stage.classList.add('is-loading');
      stage.classList.remove('is-overflow-x', 'is-overflow-y', 'is-pannable', 'is-dragging');
      stage.scrollLeft = 0;
      stage.scrollTop = 0;

      img.src = src;
      img.alt = alt;

      if (img.complete && img.naturalWidth) {
        requestAnimationFrame(function () {
          if (token === loadToken) onImageReady();
        });
      }
    }

    function setScale(newScale, pivotX, pivotY) {
      if (!imgLoaded || !baseW) return;
      newScale = Math.min(MAX, Math.max(MIN, newScale));
      if (Math.abs(newScale - scale) < 0.001) return;

      var stageRect = stage.getBoundingClientRect();
      var imgRect = img.getBoundingClientRect();
      var sw = stage.clientWidth;
      var sh = stage.clientHeight;

      var vx = (typeof pivotX === 'number') ? pivotX : sw / 2;
      var vy = (typeof pivotY === 'number') ? pivotY : sh / 2;

      var imgLeft = imgRect.left - stageRect.left;
      var imgTop = imgRect.top - stageRect.top;

      var relX = (vx - imgLeft) / imgRect.width;
      var relY = (vy - imgTop) / imgRect.height;
      relX = Math.min(1, Math.max(0, relX));
      relY = Math.min(1, Math.max(0, relY));

      scale = newScale;
      updateLayout();

      stage.scrollLeft = 0;
      stage.scrollTop = 0;

      var newStageRect = stage.getBoundingClientRect();
      var newImgRect = img.getBoundingClientRect();
      var newLeft = newImgRect.left - newStageRect.left;
      var newTop = newImgRect.top - newStageRect.top;

      if (scale > 1) {
        var targetLeft = newLeft + relX * newImgRect.width - vx;
        var targetTop = newTop + relY * newImgRect.height - vy;
        stage.scrollLeft = Math.max(0, targetLeft);
        stage.scrollTop = Math.max(0, targetTop);
      } else {
        stage.scrollLeft = 0;
        stage.scrollTop = 0;
      }
    }

    function resetVisual() {
      scale = 1;
      baseW = 0;
      baseH = 0;
      imgLoaded = false;
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
      stage.classList.remove('is-overflow-x', 'is-overflow-y', 'is-pannable', 'is-dragging', 'is-loading');
      img.style.width = '';
      img.style.height = '';
    }

    function show(i) {
      current = ((i % thumbs.length) + thumbs.length) % thumbs.length;
      var btn = thumbs[current];
      if (counter) counter.textContent = (current + 1) + ' / ' + thumbs.length;
      loadImage(btn.dataset.lightbox, btn.getAttribute('aria-label') || '');
    }

    function open(i) {
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      show(i);
    }

    function close() {
      lb.hidden = true;
      document.body.style.overflow = '';
      resetVisual();
    }

    img.addEventListener('load', function () {
      if (!lb.hidden) onImageReady();
    });

    img.addEventListener('dragstart', function (e) {
      e.preventDefault();
    });

    thumbs.forEach(function (btn, i) {
      btn.addEventListener('click', function () { open(i); });
    });

    var closeBtn = lb.querySelector('[data-lb-close]');
    var prevBtn = lb.querySelector('[data-lb-prev]');
    var nextBtn = lb.querySelector('[data-lb-next]');
    var zoomIn = lb.querySelector('[data-lb-zoom-in]');
    var zoomOut = lb.querySelector('[data-lb-zoom-out]');

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });
    if (zoomIn) zoomIn.addEventListener('click', function () {
      if (!imgLoaded) return;
      setScale(scale + 0.25);
    });
    if (zoomOut) zoomOut.addEventListener('click', function () {
      if (!imgLoaded) return;
      setScale(scale - 0.25);
    });

    stage.addEventListener('wheel', function (e) {
      if (lb.hidden) return;

      if (e.ctrlKey) {
        e.preventDefault();
        if (!imgLoaded) return;
        var rect = stage.getBoundingClientRect();
        var px = e.clientX - rect.left;
        var py = e.clientY - rect.top;
        var factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        setScale(scale * factor, px, py);
        return;
      }

      if (scale > 1 && stage.classList.contains('is-pannable')) {
        e.preventDefault();
        var dx = e.deltaX;
        var dy = e.deltaY;
        if (e.shiftKey) { dx = dy; dy = 0; }
        stage.scrollLeft += dx;
        stage.scrollTop += dy;
      }
    }, { passive: false });

    var dragging = false;
    var moved = false;
    var suppressClick = false;
    var startX = 0, startY = 0;
    var startScrollLeft = 0, startScrollTop = 0;

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (!stage.classList.contains('is-pannable')) return;

      dragging = true;
      moved = false;
      suppressClick = false;
      startX = e.clientX;
      startY = e.clientY;
      startScrollLeft = stage.scrollLeft;
      startScrollTop = stage.scrollTop;

      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      stage.scrollLeft = startScrollLeft - dx;
      stage.scrollTop = startScrollTop - dy;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (moved) suppressClick = true;
      try {
        if (stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId)) {
          stage.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    stage.addEventListener('dblclick', function (e) {
      if (!imgLoaded) return;
      var rect = stage.getBoundingClientRect();
      var px = e.clientX - rect.left;
      var py = e.clientY - rect.top;
      if (scale > 1) setScale(1, px, py);
      else setScale(2, px, py);
    });

    stage.addEventListener('click', function (e) {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      if (e.target === stage) close();
    });

    var pinchStartDist = 0;
    var pinchStartScale = 1;

    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        pinchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        pinchStartScale = scale;
      }
    }, { passive: true });

    stage.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinchStartDist > 0 && imgLoaded) {
        e.preventDefault();
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        var dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        var rect = stage.getBoundingClientRect();
        var midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        var midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        var newScale = pinchStartScale * (dist / pinchStartDist);
        setScale(newScale, midX, midY);
      }
    }, { passive: false });

    stage.addEventListener('touchend', function (e) {
      if (e.touches.length < 2) pinchStartDist = 0;
    });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;

      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === '+' || e.key === '=') {
        if (!imgLoaded) return;
        setScale(scale + 0.25);
      } else if (e.key === '-' || e.key === '_') {
        if (!imgLoaded) return;
        setScale(scale - 0.25);
      }
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      if (lb.hidden) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!imgLoaded) return;
        baseW = 0;
        baseH = 0;
        updateLayout();
      }, 100);
    });
  })();

  /* ---------- Reveal при прокрутке ---------- */
  (function () {
    /* Уважаем настройку системы об уменьшении движения */
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (e) {}

    document.documentElement.classList.add('js-reveal');

    var selectors = [
      '.section__head', '.lead',
      '.timeline__item',
      '.feature',
      '.service-card',
      '.consequences__col',
      '.pricelist__row',
      '.case',
      '.about__media', '.about__content',
      '.audience__title', '.audience__text', '.audience__cta',
      '.stat',
      '.cert__thumb',
      '.faq__item',
      '.contact__head',
      '.contact__label', '.contact__phone', '.contact__address', '.contact__actions',
      '.footer__legal-links', '.footer__legal-note', '.footer__copyright', '.footer__credit'
    ];

    /* Собираем элементы в порядке их появления в документе.
       ВАЖНО: дубли отсекаем через Set. Обычный объект-словарь превращал
       элемент в строковый ключ «[object HTMLDivElement]», из-за чего после
       первого div пропускались все остальные — анимация получали лишь 8
       элементов из ~85. */
    var items = [];
    var seen = new Set();
    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (seen.has(el)) return;
        seen.add(el);
        items.push(el);
      });
    });
    if (!items.length) return;

    items.sort(function (a, b) {
      var p = a.compareDocumentPosition(b);
      return (p & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });

    /* Каскадная задержка внутри каждой секции: блоки появляются друг за другом */
    var sectionOrder = {};
    items.forEach(function (el) {
      var sec = el.closest('section') || document.body;
      var idx = sectionOrder[sec] || 0;
      sectionOrder[sec] = idx + 1;
      el.classList.add('reveal');
      el.style.setProperty('--d', Math.min(idx * 70, 420) + 'ms');
    });

    /* Показ элемента. После завершения анимации снимаем служебные классы
       и inline-переменную: правило html.js-reveal .reveal перебивало
       hover-переходы карточек, пока класс .reveal оставался на элементе. */
    function show(el) {
      el.classList.add('is-visible');
      var d = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
      setTimeout(function () {
        el.classList.remove('reveal');
        el.classList.remove('is-visible');
        el.style.removeProperty('--d');
      }, d + 700);
    }

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { show(el); });
      return;
    }

    var vh = window.innerHeight;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      /* Уже виден при загрузке (например, после восстановления прокрутки
         по Ctrl+F5) — показываем сразу, без каскада: это защита от мерцания */
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        show(el);
      } else {
        observer.observe(el);
      }
    });

    /* Страховка: наблюдатель сужает зону отслеживания снизу на 8% экрана
       (rootMargin «0px 0px -8% 0px»), поэтому нижняя строка подвала
       (копирайт и подпись о разработке), которая покоится в последних
       ~50px документа, никогда не пересекается с этой зоной и остаётся
       скрытой. Когда страница прокручена до конца, показываем всё,
       что ещё не проявилось. */
    var revealRemaining = function () {
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY < doc.scrollHeight - 4) return;
      items.forEach(function (el) {
        if (el.classList.contains('reveal')) show(el);
      });
      window.removeEventListener('scroll', revealRemaining);
    };
    window.addEventListener('scroll', revealRemaining, { passive: true });
    revealRemaining();
  })();

    /* ---------- Cookie ---------- */
  (function () {
    var cookie = document.getElementById('cookie');
    var accept = document.getElementById('cookieAccept');
    if (!cookie || !accept) return;

    var accepted = false;
    try { accepted = !!localStorage.getItem('cookieAccepted'); } catch (e) {}
    if (accepted) return;

    setTimeout(function () { cookie.classList.add('is-visible'); }, 1200);

    accept.addEventListener('click', function () {
      cookie.classList.remove('is-visible');
      try { localStorage.setItem('cookieAccepted', '1'); } catch (e) {}
    });
  })();

})();
