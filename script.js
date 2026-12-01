'use strict';

// Activa los estilos de animación solo cuando JavaScript está disponible.
document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Animaciones de entrada con Intersection Observer.
const revealElements = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Menú accesible para pantallas pequeñas.
const menuToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('#nav-menu');
if (menuToggle && navMenu) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    navMenu.classList.remove('is-open');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
    navMenu.classList.toggle('is-open', !isOpen);
  });

  navMenu.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

// Desplazamiento suave para enlaces internos.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    if (targetId !== '#inicio') target.setAttribute('tabindex', '-1');
  });
});

// Efecto Matrix Canvas: densidad adaptativa, DPR limitado y pausa al ocultar pestaña.
(() => {
  const canvas = document.querySelector('#matrix-canvas');
  const header = document.querySelector('.site-header');
  if (!canvas || !header || prefersReducedMotion.matches) return;

  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  const glyphs = 'アァカサタナハマヤャラワン012345789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}[]';
  const fontSize = 15;
  let columns = [];
  let width = 0;
  let height = 0;
  let animationId = 0;
  let lastFrame = 0;

  const resize = () => {
    const rect = header.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    columns = Array.from({ length: Math.ceil(width / fontSize) }, () => Math.random() * (height / fontSize));
  };

  const draw = (timestamp) => {
    if (document.hidden) { animationId = 0; return; }
    if (timestamp - lastFrame < 55) { animationId = requestAnimationFrame(draw); return; }
    lastFrame = timestamp;
    context.fillStyle = 'rgba(8, 12, 17, 0.085)';
    context.fillRect(0, 0, width, height);
    context.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`;
    columns.forEach((position, index) => {
      const glyph = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      const x = index * fontSize;
      const y = position * fontSize;
      context.fillStyle = Math.random() > 0.985 ? 'rgba(205,255,225,.9)' : 'rgba(86, 221, 145, .62)';
      context.fillText(glyph, x, y);
      if (y > height && Math.random() > 0.975) columns[index] = 0;
      else columns[index] += 0.42 + Math.random() * 0.35;
    });
    animationId = requestAnimationFrame(draw);
  };

  const start = () => { if (!animationId && !document.hidden) animationId = requestAnimationFrame(draw); };
  const stop = () => { if (animationId) cancelAnimationFrame(animationId); animationId = 0; };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(header);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  window.addEventListener('pagehide', stop, { once: true });
  resize();
  start();
})();

// Año automático.
const yearElement = document.querySelector('#current-year');
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

console.info('Fundamentos Web: interfaz inicializada.');
