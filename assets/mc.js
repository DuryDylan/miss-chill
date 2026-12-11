/* ═══════════════════════════════════════════════════════
   MISS CHILL · shared behaviour (all pages)
   Load after page scripts, before i18n-init.js.
   ═══════════════════════════════════════════════════════ */
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');

  /* ── Nav colour: satin over [data-dark] sections, bordeaux elsewhere ── */
  if (nav && !document.body.hasAttribute('data-nav-manual')) {
    const darks = () => document.querySelectorAll('[data-dark]');
    const check = () => {
      const y = nav.offsetHeight / 2;
      let dark = false;
      darks().forEach(el => { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) dark = true; });
      nav.classList.toggle('on-light', !dark);
    };
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
  }

  /* ── Mobile menu ── */
  const btn = document.getElementById('nav-hamburger');
  const menu = document.getElementById('mob-menu');
  if (btn && menu) {
    const set = open => {
      menu.classList.toggle('is-open', open);
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', e => { e.stopPropagation(); set(!menu.classList.contains('is-open')); });
    menu.querySelectorAll('.mob-menu-links a').forEach(a => a.addEventListener('click', () => set(false)));
    menu.querySelectorAll('.mob-lang-btn').forEach(b => b.addEventListener('click', () => {
      if (typeof setLanguage === 'function') setLanguage(b.dataset.lang);
      set(false);
    }));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  function updateMobLang() {
    if (!menu) return;
    const lang = (typeof i18next !== 'undefined' && i18next.isInitialized)
      ? i18next.language.split('-')[0]
      : (localStorage.getItem('miss-chill-lang') || 'en');
    menu.querySelectorAll('.mob-lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  }

  /* ── Reveal on scroll ── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ── Marquee: duplicate the track so the loop is seamless ── */
  function buildMarquees() {
    document.querySelectorAll('.marquee').forEach(m => {
      const src = m.querySelector('.marquee-track');
      m.querySelectorAll('.marquee-track.clone').forEach(c => c.remove());
      const clone = src.cloneNode(true);
      clone.classList.add('clone'); clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[data-i18n]').forEach(n => n.removeAttribute('data-i18n'));
      m.appendChild(clone);
    });
  }

  /* ── Number ticker (21st.dev "stats" pattern) ── */
  const tickIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      tickIO.unobserve(e.target);
      const el = e.target, to = +el.dataset.ticker, dur = 1600, t0 = performance.now();
      if (reduced) { el.textContent = to; return; }
      const step = t => {
        const k = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(to * eased);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: .5 });
  document.querySelectorAll('[data-ticker]').forEach(el => { el.textContent = reduced ? el.dataset.ticker : 0; tickIO.observe(el); });

  /* ── Scroll text reveal: words light up as you read (opacity only) ── */
  let revealWords = [];
  function splitWords() {
    revealWords = [];
    document.querySelectorAll('[data-word-reveal]').forEach(el => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(' ').map(w => `<span class="wr" aria-hidden="true">${w}</span>`).join(' ');
      revealWords.push({ el, words: [...el.querySelectorAll('.wr')] });
    });
    paintWords();
  }
  function paintWords() {
    const vh = innerHeight;
    revealWords.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = reduced ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const lit = p * words.length;
      words.forEach((w, i) => { w.style.opacity = (.18 + .82 * Math.min(1, Math.max(0, lit - i))).toFixed(3); });
    });
  }
  addEventListener('scroll', paintWords, { passive: true });

  /* ── Tilt card (21st.dev "3D card" pattern), transform only ── */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const inner = card.querySelector('[data-tilt-inner]') || card;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        inner.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
      });
      card.addEventListener('pointerleave', () => { inner.style.transform = ''; });
    });
  }

  /* ── i18n hook chain ── */
  /* Interactive hover buttons (21st.dev pattern, vanilla).
     The hover copy of the label keeps its data-i18n, so language
     changes update both. */
  const ARROW = '<svg viewBox="0 0 20 10" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M0 5h18M14 1l4 4-4 4"/></svg>';
  document.querySelectorAll('.btn:not([data-btn])').forEach(b => {
    b.dataset.btn = '';
    const svg = [...b.children].find(n => n.tagName === 'svg');
    const text = [...b.children].find(n => n.tagName === 'SPAN' && !n.classList.contains('spinner'));
    const label = document.createElement('span'); label.className = 'btn-label';
    [...b.childNodes].forEach(n => { if (n !== svg) label.appendChild(n); });
    const dot = document.createElement('span'); dot.className = 'btn-dot'; dot.setAttribute('aria-hidden', 'true');
    const hover = document.createElement('span'); hover.className = 'btn-hover'; hover.setAttribute('aria-hidden', 'true');
    if (text) hover.appendChild(text.cloneNode(true));
    if (svg) hover.appendChild(svg); else hover.insertAdjacentHTML('beforeend', ARROW);
    b.append(dot, label, hover);
  });

  const prev = window._onI18nUpdate;
  window._onI18nUpdate = function () {
    if (typeof prev === 'function') prev();
    updateMobLang();
    buildMarquees();
    splitWords();
  };
  buildMarquees();
  splitWords();
  setTimeout(updateMobLang, 300);
})();
