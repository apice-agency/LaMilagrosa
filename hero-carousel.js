(() => {
  const hero = document.getElementById('inicio');
  if (!hero) return;
  const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
  const controls = hero.querySelector('.hero-carousel-controls');
  if (slides.length !== 2 || !controls) return;
  const pages = Array.from(controls.querySelectorAll('[data-hero-page]'));
  const toggle = controls.querySelector('.hero-toggle');
  const photo = slides[1].querySelector('img');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let timer = null;
  let paused = motion.matches;
  let visible = true;
  let ready = false;
  function show(index) {
    active = (index + slides.length) % slides.length;
    hero.dataset.activeHero = String(active);
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== active)));
    pages.forEach((page, i) => page.setAttribute('aria-pressed', String(i === active)));
  }
  function schedule() {
    window.clearTimeout(timer);
    if (!ready || paused || !visible || document.hidden) return;
    timer = window.setTimeout(() => { show(active + 1); schedule(); }, 6000);
  }
  function updateToggle() {
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Reproducir carrusel' : 'Pausar carrusel');
  }
  function start() {
    if (ready || !photo.naturalWidth) return;
    ready = true;
    slides[1].hidden = false;
    controls.hidden = false;
    hero.classList.add('hero-carousel-ready');
    show(0);
    updateToggle();
    schedule();
  }
  pages.forEach((page, i) => page.addEventListener('click', () => { show(i); schedule(); }));
  toggle.addEventListener('click', () => { paused = !paused; updateToggle(); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener?.('change', event => { if (event.matches) paused = true; updateToggle(); schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: .15 }).observe(hero);
  }
  if (photo.complete) start();
  else photo.addEventListener('load', start, { once: true });
})();
